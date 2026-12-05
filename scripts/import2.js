const minMapDir = "I:/tr/GAME2/DragonSlayer/min";
const doc = app.open(new File("C:/k/frags/AIAUTO/empty_min.ai"));
const ri = doc.rasterItems.add();
const LEFT = 60.0, BOTTOM = 78.0;

ri.file = new File(minMapDir + "/ds_phase_K_map_min.png");

var mat = app.getScaleMatrix(600.0, 600.0);
mat = app.concatenateTranslationMatrix(mat, -ri.width / 2, ri.height / 2);
mat = app.concatenateTranslationMatrix(mat, ri.width / 2 * 6, ri.height / 2 * 6);
mat = app.concatenateTranslationMatrix(mat, LEFT, BOTTOM + 6.0);

ri.transform(mat);

doc.defaultStroked = false;
doc.defaultFilled = true;
const gray33 = new GrayColor();
gray33.gray = 33.0;
doc.defaultFillColor = gray33;
doc.pathItems.rectangle(BOTTOM + 6.0, LEFT, 80 * 6, 6); // top, left, width, height
doc.pathItems.rectangle(BOTTOM + 6.0 + 600 + 6, LEFT, 80 * 6, 6);

//doc.saveAs(new File(minMapDir + "/ds_phase_C_min2.ai"));
alert('done');
