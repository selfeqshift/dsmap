const doc = app.open(new File("C:/k/frags/AIAUTO/empty_min.ai"));
const ri = doc.rasterItems.add();
ri.file = new File("I:/tr/GAME2/DragonSlayer/min/ds_phase_A_map_min.png");
ri.resize(300.0, 300.0);
ri.translate(220.0, 502.0);
doc.saveAs(new File("I:/tr/GAME2/DragonSlayer/min/ds_phase_A_map_min2.ai"));
alert('done');
