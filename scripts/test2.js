const doc = app.documents.add(DocumentColorSpace.CMYK, 100, 100); // colorspace, docWidth, docHeight
doc.defaultStroked = false;
doc.defaultFilled = true;
const gray70 = new GrayColor();
gray70.gray = 70.0;
doc.defaultFillColor = gray70;

const pi = doc.pathItems.rectangle(0, 0, 10, 16); // top, left, width, height
const orgPiWidth = pi.width, orgPiHeight = pi.height;

var mat = app.getTranslationMatrix(-pi.width / 2, pi.height / 2); // deltaX, deltaY
mat = app.concatenateScaleMatrix(mat, 200.0, 200.0); // matrix, scaleX%, scaleY%

/*
var mat = app.getScaleMatrix(200.0, 200.0); 
mat = app.concatenateTranslationMatrix(mat, -pi.width / 2, pi.height / 2);
*/

pi.transform(mat, true, false, false, false, 1.0, Transformation.DOCUMENTORIGIN);



// add an black rectangle for position verifying
const black = new GrayColor();
black.gray = 100.0;
doc.defaultFillColor = black;
doc.pathItems.rectangle(0, 0, orgPiWidth / 2, orgPiHeight / 2); // top, left, width, height

alert('done');
