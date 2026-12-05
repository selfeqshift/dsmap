const COLORS = {};
const PXSIZE = 6;

function getRgbColor(name, r, g, b) {
    if (!COLORS[name]) {
        const newRgbColor = new RGBColor();
        newRgbColor.red = r;
        newRgbColor.green = g;
        newRgbColor.blue = b;
        COLORS[name] = newRgbColor;
    }
    return COLORS[name];
}

function getDim(firstLine) {
    const FLF = /# ImageMagick pixel enumeration: (\d+),(\d+),.*/; // width, height
    const mat = firstLine.match(FLF);
    if (mat) {
        return [parseInt(mat[1], 10), parseInt(mat[2], 10)];
    } else {
        return undefined;
    }
}

/**
 * 連結したピクセル群から外周・内周（穴）の閉ループを抽出し、
 * 直線上の不要な頂点を省いた最小アンカーポイントの座標配列リストを返す
 */
function traceComponentLoops(pixels, grid, width, height, targetCol) {
    // 方向定義: 0=右(+x), 1=下(+y), 2=左(-x), 3=上(-y) ※画像座標系
    var edgeMap = {}; // key: "vx,vy" -> 配列 [{ toX, toY, dir, used }]
    var allEdges = [];

    function addEdge(x1, y1, x2, y2, dir) {
        var key = x1 + ',' + y1;
        if (!edgeMap[key]) {
            edgeMap[key] = [];
        }
        var edge = {
            fromX: x1, fromY: y1,
            toX: x2, toY: y2,
            dir: dir,
            used: false
        };
        edgeMap[key].push(edge);
        allEdges.push(edge);
    }

    // 1. 境界エッジ（異なる色または画像端と接する辺）を時計回りで列挙
    for (var i = 0; i < pixels.length; i++) {
        var px = pixels[i][0];
        var py = pixels[i][1];

        // 上辺 (y - 1)
        if (py === 0 || grid[py - 1][px] !== targetCol) {
            addEdge(px, py, px + 1, py, 0);
        }
        // 右辺 (x + 1)
        if (px === width - 1 || grid[py][px + 1] !== targetCol) {
            addEdge(px + 1, py, px + 1, py + 1, 1);
        }
        // 下辺 (y + 1)
        if (py === height - 1 || grid[py + 1][px] !== targetCol) {
            addEdge(px + 1, py + 1, px, py + 1, 2);
        }
        // 左辺 (x - 1)
        if (px === 0 || grid[py][px - 1] !== targetCol) {
            addEdge(px, py + 1, px, py, 3);
        }
    }

    // 2. エッジをつないで閉ループ化し、方向が変わる頂点（角）だけを残す
    var loops = [];
    for (var eIdx = 0; eIdx < allEdges.length; eIdx++) {
        var startEdge = allEdges[eIdx];
        if (startEdge.used) {
            continue;
        }

        var points = [];
        var curr = startEdge;

        while (curr && !curr.used) {
            curr.used = true;
            var nextKey = curr.toX + ',' + curr.toY;
            var candidates = edgeMap[nextKey];
            var nextEdge = null;

            if (candidates && candidates.length > 0) {
                // 斜め接点（ピンチ頂点）で自己交差しないよう、右折 -> 直進 -> 左折の順で探索
                var turnPriority = [
                    (curr.dir + 1) % 4, // 右折
                    curr.dir,           // 直進
                    (curr.dir + 3) % 4  // 左折
                ];
                for (var t = 0; t < turnPriority.length; t++) {
                    var desiredDir = turnPriority[t];
                    for (var c = 0; c < candidates.length; c++) {
                        if (!candidates[c].used && candidates[c].dir === desiredDir) {
                            nextEdge = candidates[c];
                            break;
                        }
                    }
                    if (nextEdge) {
                        break;
                    }
                }
                // ループ終端（startEdge に戻る場合）の判定
                if (!nextEdge) {
                    for (var c2 = 0; c2 < candidates.length; c2++) {
                        if (candidates[c2] === startEdge) {
                            nextEdge = startEdge;
                            break;
                        }
                    }
                }
            }

            if (!nextEdge) {
                break;
            }

            // 進行方向が変わる角の頂点のみを Illustrator 座標に変換して記録
            if (nextEdge.dir !== curr.dir) {
                points.push([
                    PXSIZE * curr.toX,
                    PXSIZE * (height - curr.toY)
                ]);
            }

            if (nextEdge === startEdge) {
                break;
            }
            curr = nextEdge;
        }

        if (points.length >= 3) {
            loops.push(points);
        }
    }

    return loops;
}

function txt2vect(doc, txtFile) {
    const LF = /(\d+),(\d+): \([,\d]+\)  (#([\dA-F]{2})([\dA-F]{2})([\dA-F]{2})) .+/;
    txtFile.open('r');
    const dim = getDim(txtFile.readln());
    if (!dim) {
        txtFile.close();
        alert('Invalid file header');
        return;
    }
    const width = dim[0], height = dim[1];

    // 背景の黒矩形
    const bg = doc.pathItems.rectangle(PXSIZE * height, 0, PXSIZE * width, PXSIZE * height);
    const black = new GrayColor();
    black.gray = 100.0;
    bg.fillColor = black;

    // 2次元配列（ピクセルマップ）と訪問管理配列を初期化
    var grid = [];
    var visited = [];
    for (var y = 0; y < height; y++) {
        grid[y] = [];
        visited[y] = [];
        for (var x = 0; x < width; x++) {
            grid[y][x] = '#000000';
            visited[y][x] = false;
        }
    }

    // 色ごとのグループ管理用
    var colorGroups = {};

    // 全ピクセルをメモリに読み込み
    while (!txtFile.eof) {
        var line = txtFile.readln();
        var mat = line.match(LF);
        if (mat) {
            var px = parseInt(mat[1], 10),
                py = parseInt(mat[2], 10),
                col = mat[3],
                r = parseInt(mat[4], 16),
                g = parseInt(mat[5], 16),
                b = parseInt(mat[6], 16);

            if (px >= 0 && px < width && py >= 0 && py < height) {
                grid[py][px] = col;
                if (col !== '#000000') {
                    getRgbColor(col, r, g, b);
                }
            }
        }
    }
    txtFile.close();

    // 4方向（上下左右）の連結成分ごとにパスを生成
    var dx = [1, 0, -1, 0];
    var dy = [0, 1, 0, -1];

    for (var sy = 0; sy < height; sy++) {
        for (var sx = 0; sx < width; sx++) {
            var targetCol = grid[sy][sx];
            if (targetCol === '#000000' || visited[sy][sx]) {
                continue;
            }

            // BFS で隣接する同色ピクセルを収集
            var pixels = [];
            var queue = [[sx, sy]];
            visited[sy][sx] = true;
            var head = 0;

            while (head < queue.length) {
                var currPx = queue[head++];
                var cx = currPx[0];
                var cy = currPx[1];
                pixels.push(currPx);

                for (var d = 0; d < 4; d++) {
                    var nx = cx + dx[d];
                    var ny = cy + dy[d];
                    if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
                        if (!visited[ny][nx] && grid[ny][nx] === targetCol) {
                            visited[ny][nx] = true;
                            queue.push([nx, ny]);
                        }
                    }
                }
            }

            // 輪郭トレースと直線上の頂点削減
            var loops = traceComponentLoops(pixels, grid, width, height, targetCol);
            if (loops.length === 0) {
                continue;
            }

            // 色ごとのグループを取得または作成
            if (!colorGroups[targetCol]) {
                var grp = doc.groupItems.add();
                grp.name = targetCol;
                colorGroups[targetCol] = grp;
            }
            var targetGroup = colorGroups[targetCol];
            var fillCol = COLORS[targetCol];

            if (loops.length === 1) {
                // 穴のない単一ポリゴン
                var pi = targetGroup.pathItems.add();
                pi.closed = true;
                pi.setEntirePath(loops[0]);
                pi.fillColor = fillCol;
                pi.stroked = false;
            } else {
                // 穴（中抜き）を含むポリゴンは複合パスとして生成
                var comp = targetGroup.compoundPathItems.add();
                for (var l = 0; l < loops.length; l++) {
                    var subPi = comp.pathItems.add();
                    subPi.closed = true;
                    subPi.setEntirePath(loops[l]);
                    subPi.fillColor = fillCol;
                    subPi.stroked = false;
                }
            }
        }
    }
}

const doc = app.documents.add(DocumentColorSpace.RGB, 595.2756, 841.8898);
doc.defaultStroked = false;
doc.defaultFilled = true;
const txtFile = File.openDialog('select a magick-text file');
if (txtFile) {
    txt2vect(doc, txtFile);
    alert('done');
} else {
    alert('canceled');
}
