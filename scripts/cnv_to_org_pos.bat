setlocal
set MAGICK=C:\USR\im\magick.exe

call :reset_origin ds_phase_1_map.png 34
call :reset_origin ds_phase_2_map.png 34
call :reset_origin ds_phase_3_map.png 34
call :reset_origin ds_phase_4_map.png 35
call :reset_origin ds_phase_5_map.png 34
call :reset_origin ds_phase_6_map.png 34
call :reset_origin ds_phase_7_map.png 34
call :reset_origin ds_phase_8_map.png 34
call :reset_origin ds_phase_9_map.png 35
call :reset_origin ds_phase_A_map.png 34
call :reset_origin ds_phase_B_map.png 34
call :reset_origin ds_phase_C_map.png 34
call :reset_origin ds_phase_D_map.png 34
call :reset_origin ds_phase_E_map.png 34
call :reset_origin ds_phase_F_map.png 34
call :reset_origin ds_phase_G_map.png 34
call :reset_origin ds_phase_H_map.png 34
call :reset_origin ds_phase_I_map.png 34
call :reset_origin ds_phase_J_map.png 34
call :reset_origin ds_phase_K_map.png 34
call :reset_origin ds_phase_K_final_map.png 34

goto :EOF

:reset_origin
set src=%1
set dest=min\%src:_map=_map_min%
set hshift=%2

%MAGICK% %1 -crop +0+2 -sample "6.25%%x6.25%%" -crop +0+3 +repage -crop 80x1 +repage +append -crop 8000x1+%hshift%+0 +repage -crop 80x1 +repage -append -strip -define png:exclude-chunks=all,date,time +set date:create +set date:modify %dest%
