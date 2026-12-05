var COLORS = {};
var PXSIZE = 6;

function getRgbColor(name, r, g, b) {
    if (!COLORS[name]) {
        var newRgbColor = new RGBColor();
        newRgbColor.red = r;
        newRgbColor.green = g;
        newRgbColor.blue = b;
        COLORS[name] = newRgbColor;
    }
    return COLORS[name];
}

function getDim(firstLine) {
    var FLF = /# ImageMagick pixel enumeration: (\d+),(\d+),.*/; // width, height
    var mat = firstLine.match(FLF);
    if (mat) {
        return [parseInt(mat[1], 10), parseInt(mat[2], 10)];
    } else {
        return undefined;
    }
}

function isColor(grid, width, height, x, y, targetColor) {
    if (x < 0 || x >= width || y < 0 || y >= height) {
        return false;
    }
    return grid[y * width + x] === targetColor;
}

// 次の未訪問エッジを選択（斜め接点では右折を優先して自己交差を防ぐ）
function pickNextEdge(candidates, prevDx, prevDy) {
    var rightDx = -prevDy;
    var rightDy = prevDx;
    var fallback = null;
    var i, e;
    if (!candidates) {
        return null;
    }
    for (i = 0; i < candidates.length; i++) {
        e = candidates[i];
        if (e.used) {
            continue;
        }
        if (e.dx === rightDx && e.dy === rightDy) {
            return e;
        }
        if (!fallback) {
            fallback = e;
        }
    }
    return fallback;
}

// 閉ループから同一直線上の不要な頂点を削除し、Illustrator座標へ変換
function simplifyLoop(vertexIds, stride, height) {
    var n = vertexIds.length;
    var simplified = [];
    var i, prevId, currId, nextId;
    var px, py, cx, cy, nx, ny;
    var dx1, dy1, dx2, dy2;

    for (i = 0; i < n; i++) {
        prevId = vertexIds[(i - 1 + n) % n];
        currId = vertexIds[i];
        nextId = vertexIds[(i + 1) % n];

        px = prevId % stride;
        py = Math.floor(prevId / stride);
        cx = currId % stride;
        cy = Math.floor(currId / stride);
        nx = nextId % stride;
        ny = Math.floor(nextId / stride);

        dx1 = cx - px;
        dy1 = cy - py;
        dx2 = nx - cx;
        dy2 = ny - cy;

        // 進行方向が変わる角（外積 != 0）だけを残す
        if (dx1 * dy2 - dy1 * dx2 !== 0) {
            simplified.push([PXSIZE * cx, PXSIZE * (height - cy)]);
        }
    }
    return simplified;
}

// 指定した1色の領域から、最小アンカーポイントの閉ループ配列を抽出
function traceColorLoops(grid, width, height, targetColor) {
    var stride = width + 1;
    var outEdges = [];
    var allEdges = [];
    var x, y, vTL, vTR, vBL, vBR;

    function addEdge(from, to, dx, dy) {
        var edge = { from: from, to: to, dx: dx, dy: dy, used: false };
        if (!outEdges[from]) {
            outEdges[from] = [];
        }
        outEdges[from].push(edge);
        allEdges.push(edge);
    }

    // 境界エッジを抽出（画像座標系で内側が常に右側になる向き）
    for (y = 0; y < height; y++) {
        for (x = 0; x < width; x++) {
            if (grid[y * width + x] !== targetColor) {
                continue;
            }
            vTL = y * stride + x;
            vTR = vTL + 1;
            vBL = vTL + stride;
            vBR = vBL + 1;

            if (!isColor(grid, width, height, x, y - 1, targetColor)) {
                addEdge(vTL, vTR, 1, 0);   // 上辺（右向き）
            }
            if (!isColor(grid, width, height, x + 1, y, targetColor)) {
                addEdge(vTR, vBR, 0, 1);   // 右辺（下向き）
            }
            if (!isColor(grid, width, height, x, y + 1, targetColor)) {
                addEdge(vBR, vBL, -1, 0);  // 下辺（左向き）
            }
            if (!isColor(grid, width, height, x - 1, y, targetColor)) {
                addEdge(vBL, vTL, 0, -1);  // 左辺（上向き）
            }
        }
    }

    // エッジをたどって閉ループを構築
    var loops = [];
    var i, startEdge, startVid, currVid, dx, dy, vertexIds, nextEdge, pts;
    for (i = 0; i < allEdges.length; i++) {
        startEdge = allEdges[i];
        if (startEdge.used) {
            continue;
        }
        startEdge.used = true;
        startVid = startEdge.from;
        currVid = startEdge.to;
        dx = startEdge.dx;
        dy = startEdge.dy;
        vertexIds = [startVid];

        while (currVid !== startVid) {
            vertexIds.push(currVid);
            nextEdge = pickNextEdge(outEdges[currVid], dx, dy);
            if (!nextEdge) {
                break;
            }
            nextEdge.used = true;
            currVid = nextEdge.to;
            dx = nextEdge.dx;
            dy = nextEdge.dy;
        }

        pts = simplifyLoop(vertexIds, stride, height);
        if (pts.length >= 3) {
            loops.push(pts);
        }
    }

    return loops;
}

function txt2vect(doc, txtFile) {
    var LF = /(\d+),(\d+): \([,\d\s]+\)\s+(#([\dA-Fa-f]{2})([\dA-Fa-f]{2})([\dA-Fa-f]{2}))/;
    txtFile.open('r');
    var dim = getDim(txtFile.readln());
    if (!dim) {
        txtFile.close();
        alert('Invalid ImageMagick pixel enumeration file.');
        return;
    }

    var width = dim[0];
    var height = dim[1];

    // 背景の黒矩形
    var bg = doc.pathItems.rectangle(PXSIZE * height, 0, PXSIZE * width, PXSIZE * height); // top, left, width, height
    var black = new GrayColor();
    black.gray = 100.0;
    bg.filled = true;
    bg.stroked = false;
    bg.fillColor = black;

    // 1. 全ピクセルを配列に読み込み
    var grid = new Array(width * height);
    var colorList = [];
    var colorSeen = {};
    var line, mat, x, y, col, r, g, b;

    while (!txtFile.eof) {
        line = txtFile.readln();
        mat = line.match(LF);
        if (mat) {
            x = parseInt(mat[1], 10);
            y = parseInt(mat[2], 10);
            col = mat[3].toUpperCase();
            if (col === '#000000') {
                continue;
            }
            if (x >= 0 && x < width && y >= 0 && y < height) {
                grid[y * width + x] = col;
                if (!colorSeen[col]) {
                    r = parseInt(mat[4], 16);
                    g = parseInt(mat[5], 16);
                    b = parseInt(mat[6], 16);
                    getRgbColor(col, r, g, b);
                    colorSeen[col] = true;
                    colorList.push(col);
                }
            }
        }
    }
    txtFile.close();

    // 2. 色ごとに輪郭を抽出してパスを生成
    var c, k, loops, rgbColor, pi, cp, sub;
    for (c = 0; c < colorList.length; c++) {
        col = colorList[c];
        rgbColor = COLORS[col];
        loops = traceColorLoops(grid, width, height, col);

        if (loops.length === 1) {
            pi = doc.pathItems.add();
            pi.setEntirePath(loops[0]);
            pi.closed = true;
            pi.filled = true;
            pi.stroked = false;
            pi.fillColor = rgbColor;
        } else if (loops.length > 1) {
            cp = doc.compoundPathItems.add();
            for (k = 0; k < loops.length; k++) {
                sub = cp.pathItems.add();
                sub.setEntirePath(loops[k]);
                sub.closed = true;
                sub.filled = true;
                sub.stroked = false;
                sub.fillColor = rgbColor;
                sub.evenodd = true;
            }
        }
    }
}

var doc = app.documents.add(DocumentColorSpace.RGB, 595.2756, 841.8898);
doc.defaultStroked = false;
doc.defaultFilled = true;
var txtFile = File.openDialog('select a magick-text file');
if (txtFile) {
    txt2vect(doc, txtFile);
    alert('done');
} else {
    alert('canceled');
}
