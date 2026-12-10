@echo off
chcp 65001 >nul
setlocal
cd /d "%~dp0"

set "PORT=%~1"
if "%PORT%"=="" set "PORT=8080"

where node >nul 2>nul
if %ERRORLEVEL% EQU 0 (
  node scripts\server.js %PORT%
  goto :end
)

where python >nul 2>nul
if %ERRORLEVEL% EQU 0 (
  echo ==============================================================
  echo   Sessione Prep — запуск через Python ^(0.0.0.0:%PORT%^)
  echo ==============================================================
  echo   Локально:   http://localhost:%PORT%
  for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr /R /C:"IPv4"') do (
    echo   По сети/VPN: http://%%a:%PORT%
  )
  echo   Нажмите Ctrl+C для остановки сервера.
  echo ==============================================================
  start "" "http://localhost:%PORT%"
  python -m http.server %PORT% --bind 0.0.0.0
  goto :end
)

echo [ОШИБКА] Не найден Node.js или Python для запуска локального сервера.
echo Установите Node.js ^(https://nodejs.org^) или Python ^(https://python.org^),
echo либо запустите через Docker: start-docker.bat
pause

:end
endlocal
