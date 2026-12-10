@echo off
chcp 65001 >nul
setlocal
cd /d "%~dp0"

echo Остановка контейнера Sessione Prep...
docker compose down
echo Готово.
pause
endlocal
