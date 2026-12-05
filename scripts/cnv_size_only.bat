setlocal
set MAGICK=C:\USR\im\magick.exe

call :generate_min ds_phase_1_map.png min\ds_phase_1_map_min.png
call :generate_min ds_phase_2_map.png min\ds_phase_2_map_min.png
call :generate_min ds_phase_3_map.png min\ds_phase_3_map_min.png
call :generate_min ds_phase_4_map.png min\ds_phase_4_map_min.png
call :generate_min ds_phase_5_map.png min\ds_phase_5_map_min.png
call :generate_min ds_phase_6_map.png min\ds_phase_6_map_min.png
call :generate_min ds_phase_7_map.png min\ds_phase_7_map_min.png
call :generate_min ds_phase_8_map.png min\ds_phase_8_map_min.png
call :generate_min ds_phase_9_map.png min\ds_phase_9_map_min.png
call :generate_min ds_phase_A_map.png min\ds_phase_A_map_min.png
call :generate_min ds_phase_B_map.png min\ds_phase_B_map_min.png
call :generate_min ds_phase_C_map.png min\ds_phase_C_map_min.png
call :generate_min ds_phase_D_map.png min\ds_phase_D_map_min.png
call :generate_min ds_phase_E_map.png min\ds_phase_E_map_min.png
call :generate_min ds_phase_F_map.png min\ds_phase_F_map_min.png
call :generate_min ds_phase_G_map.png min\ds_phase_G_map_min.png
call :generate_min ds_phase_H_map.png min\ds_phase_H_map_min.png
call :generate_min ds_phase_I_map.png min\ds_phase_I_map_min.png
call :generate_min ds_phase_J_map.png min\ds_phase_J_map_min.png
call :generate_min ds_phase_K_map.png min\ds_phase_K_map_min.png
call :generate_min ds_phase_K_final_map.png min\ds_phase_K_final_map_min.png

goto :EOF

:generate_min

%MAGICK% %1 -crop +0+2 -sample "6.25%%x6.25%%" -strip -define png:exclude-chunks=all,date,time +set date:create +set date:modify %2
