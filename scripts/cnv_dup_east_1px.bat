setlocal
set MAGICK=C:\USR\im\magick.exe

call :extend_east_1px ds_phase_1_map.png
call :extend_east_1px ds_phase_2_map.png
call :extend_east_1px ds_phase_3_map.png
call :extend_east_1px ds_phase_4_map.png
call :extend_east_1px ds_phase_5_map.png
call :extend_east_1px ds_phase_6_map.png
call :extend_east_1px ds_phase_7_map.png
call :extend_east_1px ds_phase_8_map.png
call :extend_east_1px ds_phase_9_map.png
call :extend_east_1px ds_phase_A_map.png
call :extend_east_1px ds_phase_B_map.png
call :extend_east_1px ds_phase_C_map.png
call :extend_east_1px ds_phase_D_map.png
call :extend_east_1px ds_phase_E_map.png
call :extend_east_1px ds_phase_F_map.png
call :extend_east_1px ds_phase_G_map.png
call :extend_east_1px ds_phase_H_map.png
call :extend_east_1px ds_phase_I_map.png
call :extend_east_1px ds_phase_J_map.png
call :extend_east_1px ds_phase_K_final_map.png
call :extend_east_1px ds_phase_K_map.png

goto :EOF

:extend_east_1px
copy /y %1 input.png
%MAGICK% input.png ^( +clone -gravity east -crop 1x+0+0 +repage ^) +append -strip -define png:exclude-chunks=all,date,time +set date:create +set date:modify %1
del input.png
