@echo off
chcp 65001 >nul
setlocal EnableDelayedExpansion
cd /d "%~dp0"

set "PORT=%~1"
if "%PORT%"=="" set "PORT=8080"
set "HOST_NAME=%COMPUTERNAME%"

where docker >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
  echo [ОШИБКА] Docker не установлен. Скачайте Docker Desktop: https://www.docker.com/products/docker-desktop/
  pause
  exit /b 1
)

docker info >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
  echo [ОШИБКА] Docker Desktop установлен, но сейчас не запущен.
  echo Запустите приложение Docker Desktop, дождитесь его готовности и повторите запуск.
  pause
  exit /b 1
)

:: Динамическое автообнаружение Radmin VPN и LAN адаптеров текущего ПК
for /f "usebackq delims=" %%i in (`powershell -NoProfile -Command "$ips = Get-NetIPAddress -AddressFamily IPv4 -ErrorAction SilentlyContinue | Where-Object { $_.IPAddress -ne '127.0.0.1' -and $_.IPAddress -notlike '169.254.*' }; ($ips | Where-Object { $_.InterfaceAlias -match 'Radmin' -or $_.IPAddress -like '26.*' } | Select-Object -ExpandProperty IPAddress) -join ','"`) do set "HOST_RADMIN_IPS=%%i"

for /f "usebackq delims=" %%i in (`powershell -NoProfile -Command "$ips = Get-NetIPAddress -AddressFamily IPv4 -ErrorAction SilentlyContinue | Where-Object { $_.IPAddress -ne '127.0.0.1' -and $_.IPAddress -notlike '169.254.*' -and $_.InterfaceAlias -notmatch 'Radmin|WSL|Hyper-V|vEthernet|Docker' -and $_.IPAddress -notlike '26.*' }; ($ips | Select-Object -ExpandProperty IPAddress) -join ','"`) do set "HOST_LAN_IPS=%%i"

echo ==============================================================
echo   Сборка и запуск Sessione Prep в Docker...
echo ==============================================================
docker compose up -d --build
if %ERRORLEVEL% NEQ 0 (
  echo [ОШИБКА] Не удалось запустить контейнер Docker.
  pause
  exit /b 1
)

echo.
echo ==============================================================
echo   Sessione Prep успешно запущен в Docker!
echo ==============================================================
echo   Локально:             http://localhost:%PORT%
echo   По имени ПК:          http://%HOST_NAME%:%PORT%
if defined HOST_RADMIN_IPS (
  for %%r in (%HOST_RADMIN_IPS:,= %) do (
    echo   Radmin VPN ^(авто-IP^): http://%%r:%PORT%
  )
) else (
  echo   Radmin VPN:           адаптер не активен ^(включите Radmin VPN при необходимости^)
)
if defined HOST_LAN_IPS (
  for %%l in (%HOST_LAN_IPS:,= %) do (
    echo   Локальная сеть LAN:   http://%%l:%PORT%
  )
)
echo --------------------------------------------------------------
echo   Остановить контейнер: stop-docker.bat  ^(или docker compose down^)
echo ==============================================================

start "" "http://localhost:%PORT%"
pause
endlocal
