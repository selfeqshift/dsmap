setlocal
set MAGICK=C:\USR\im\magick.exe

goto :st

%MAGICK% ds_phase_1_map.png -crop -0-3 -sample "12.5%%x12.5%%!" -strip -define png:exclude-chunks=all,date,time +set date:create +set date:modify -crop +0+8 -crop -0-8  min\ds_phase_1_map_min.png

%MAGICK% ds_phase_2_map.png -crop +0+2 -crop -0-0 -sample "12.5%%x12.5%%!" -strip -define png:exclude-chunks=all,date,time +set date:create +set date:modify -crop +0+5 -crop -0-12  min\ds_phase_2_map_min.png

%MAGICK% ds_phase_3_map.png -crop +0+0 -crop -0-0 -sample "12.5%%x12.5%%!" -strip -define png:exclude-chunks=all,date,time +set date:create +set date:modify -crop +0+5 -crop -0-12  min\ds_phase_3_map_min.png

%MAGICK% ds_phase_4_map.png -crop +0+1 -crop -0-0 -sample "12.5%%x12.5%%!" -strip -define png:exclude-chunks=all,date,time +set date:create +set date:modify -crop +0+4 -crop -0-2  min\ds_phase_4_map_min.png

%MAGICK% ds_phase_5_map.png -crop +0+0 -crop -0-4 -sample "12.5%%x12.5%%!" -strip -define png:exclude-chunks=all,date,time +set date:create +set date:modify -crop +0+12 -crop -0-9  min\ds_phase_5_map_min.png

%MAGICK% ds_phase_6_map.png -crop +0+0 -crop -0-0 -sample "12.5%%x12.5%%!" -strip -define png:exclude-chunks=all,date,time +set date:create  +set date:modify -crop +0+5 -crop -0-5  min\ds_phase_6_map_min.png

%MAGICK% ds_phase_7_map.png -crop +0+0 -crop -0-4 -sample "12.5%%x12.5%%!" -strip -define png:exclude-chunks=all,date,time +set date:create +set date:modify -crop +0+2 -crop -0-10  min\ds_phase_7_map_min.png

%MAGICK% ds_phase_8_map.png -crop +0+0 -crop -0-6 -sample "12.5%%x12.5%%!" -strip -define png:exclude-chunks=all,date,time +set date:create +set date:modify -crop +0+15 -crop -0-13  min\ds_phase_8_map_min.png

%MAGICK% ds_phase_9_map.png -crop +0+0 -crop -0-3 -sample "12.5%%x12.5%%!" -strip -define png:exclude-chunks=all,date,time +set date:create +set date:modify -crop +0+5 -crop -0-6  min\ds_phase_9_map_min.png

%MAGICK% ds_phase_A_map.png -crop +0+0 -crop -0-6 -sample "12.5%%x12.5%%!" -strip -define png:exclude-chunks=all,date,time +set date:create +set date:modify -crop +0+12 -crop -0-12  min\ds_phase_A_map_min.png

%MAGICK% ds_phase_B_map.png -crop +0+0 -crop -0-6 -sample "12.5%%x12.5%%!" -strip -define png:exclude-chunks=all,date,time +set date:create +set date:modify -crop +0+7 -crop -0-6  min\ds_phase_B_map_min.png

%MAGICK% ds_phase_C_map.png -crop +0+2 -crop -0-0 -sample "6.25%%x6.25%%!" -strip -define png:exclude-chunks=all,date,time +set date:create +set date:modify -crop +0+1 -crop -0-2  min\ds_phase_C_map_min.png

%MAGICK% ds_phase_D_map.png -crop +0+2 -crop -0-0 -sample "6.25%%x6.25%%!" -strip -define png:exclude-chunks=all,date,time +set date:create +set date:modify -crop +0+1 -crop -0-3  min\ds_phase_D_map_min.png

%MAGICK% ds_phase_E_map.png -crop +0+2 -crop -0-0 -sample "6.25%%x6.25%%!" -strip -define png:exclude-chunks=all,date,time +set date:create +set date:modify -crop +0+3 -crop -0-3  min\ds_phase_E_map_min.png

%MAGICK% ds_phase_F_map.png -crop +0+2 -crop -0-0 -sample "6.25%%x6.25%%!" -strip -define png:exclude-chunks=all,date,time +set date:create +set date:modify -crop +0+3 -crop -0-1  min\ds_phase_F_map_min.png

%MAGICK% ds_phase_G_map.png -crop +0+2 -crop -0-0 -sample "6.25%%x6.25%%!" -strip -define png:exclude-chunks=all,date,time +set date:create +set date:modify -crop +0+4 -crop -0-3  min\ds_phase_G_map_min.png

%MAGICK% ds_phase_H_map.png -crop +0+2 -crop -0-0 -sample "6.25%%x6.25%%!" -strip -define png:exclude-chunks=all,date,time +set date:create +set date:modify -crop +0+4 -crop -0-2  min\ds_phase_H_map_min.png

%MAGICK% ds_phase_I_map.png -crop +0+2 -crop -0-0 -sample "6.25%%x6.25%%!" -strip -define png:exclude-chunks=all,date,time +set date:create +set date:modify -crop +0+2 -crop -0-2  min\ds_phase_I_map_min.png

%MAGICK% ds_phase_J_map.png -crop +0+2 -crop -0-0 -sample "6.25%%x6.25%%!" -strip -define png:exclude-chunks=all,date,time +set date:create +set date:modify -crop +0+3 -crop -0-3  min\ds_phase_J_map_min.png

%MAGICK% ds_phase_K_map.png -crop +0+2 -crop -0-0 -sample "6.25%%x6.25%%!" -strip -define png:exclude-chunks=all,date,time +set date:create +set date:modify -crop +0+2 -crop -0-1  min\ds_phase_K_map_min.png

%MAGICK% ds_phase_K_final_map.png -crop +0+2 -crop -0-0 -sample "6.25%%x6.25%%!" -strip -define png:exclude-chunks=all,date,time +set date:create +set date:modify -crop +0+2 -crop -0-1  min\ds_phase_K_final_map_min.png

:st

goto :EOF
