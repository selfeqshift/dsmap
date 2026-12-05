const doc = app.documents.add(DocumentColorSpace.CMYK, 595.2756, 841.8898);
doc.defaultStroked = false;
doc.defaultFilled = true;
const recFillColor = new GrayColor();
recFillColor.gray = 70.0;
doc.defaultFillColor = recFillColor;

const pi = doc.pathItems.rectangle(0, 0, 80, 106); // top, left, width, height

var mat = app.getTranslationMatrix(-pi.width / 2, pi.height / 2);
mat = app.concatenateScaleMatrix(mat, 600.0, 600.0);
mat = app.concatenateTranslationMatrix(mat, -pi.width / 2, pi.height / 2);
mat = app.concatenateTranslationMatrix(mat, pi.width * 6, 0);
mat = app.concatenateTranslationMatrix(mat, 60.0, 78.0);
pi.transform(mat);
alert('done');
