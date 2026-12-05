
if "x%1" == "x" goto :usage
if "x%2" == "x" goto :usage

setlocal
set MAGICK=C:\USR\im\magick.exe
set src=%1
set dest=%src:min=min_org%
set hshift=%2

%MAGICK% %1 -crop +0+3 +repage -crop 80x1 +repage +append -crop 8000x1+%hshift%+0 +repage -crop 80x1 +repage -append -strip -define png:exclude-chunks=all,date,time +set date:create +set date:modify %dest%

goto :EOF

:usage
echo usage: cnv_to_org_pos_min.bat min_map_png "shift-amount(usually 34)"
