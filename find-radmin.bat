@echo off
chcp 65001 >nul
setlocal
cd /d "%~dp0"

where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
  echo [ОШИБКА] Для автопоиска требуется Node.js ^(https://nodejs.org^).
  pause
  exit /b 1
)

node scripts\discover.js %*
echo.
pause
endlocal
