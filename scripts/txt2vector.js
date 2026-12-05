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
        return [parseInt(mat[1]), parseInt(mat[2])];
    } else {
        return undefined;
    }
}

function txt2vect(doc, txtFile) {
    const LF = /(\d+),(\d+): \([,\d]+\)  (#([\dA-F]{2})([\dA-F]{2})([\dA-F]{2})) .+/;
    txtFile.open('r');
    const dim = getDim(txtFile.readln());
    const width = dim[0], height = dim[1];
    const bg = doc.pathItems.rectangle(PXSIZE * height, 0, PXSIZE * width, PXSIZE * height); // top, left, width, height
    const black = new GrayColor();
    black.gray = 100.0;
    bg.fillColor = black;

    while (!txtFile.eof) {
        var line = txtFile.readln();
        var mat = line.match(LF);
        if (mat) {
            var x = parseInt(mat[1]),
                y = parseInt(mat[2]),
                col = mat[3],
                r = parseInt(mat[4], 16),
                g = parseInt(mat[5], 16),
                b = parseInt(mat[6], 16);
            if (col === '#000000') {
                continue;
            }
            var pi = doc.pathItems.add();
            pi.fillColor = getRgbColor(col, r, g, b);
            pi.closed = true;
            pi.setEntirePath([
                [PXSIZE * x,       PXSIZE * (height - y - 1)], 
                [PXSIZE * x,       PXSIZE * (height - y)],
                [PXSIZE * (x + 1), PXSIZE * (height - y)],
                [PXSIZE * (x + 1), PXSIZE * (height - y - 1)]]);
        }
    }
    txtFile.close();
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
