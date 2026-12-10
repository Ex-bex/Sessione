@echo off
chcp 65001 >nul
setlocal

set "PORT=%~1"
if "%PORT%"=="" set "PORT=8080"
set "UDP_PORT=48080"

net session >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
  echo Запрос прав администратора для открытия портов в Брандмауэре Windows...
  powershell -NoProfile -Command "Start-Process -FilePath '%~f0' -ArgumentList '%PORT%' -Verb RunAs"
  exit /b
)

echo Настраиваем Брандмауэр Windows для работы и автообнаружения в Radmin VPN и LAN...
netsh advfirewall firewall delete rule name="Sessione Prep (TCP %PORT%)" >nul 2>&1
netsh advfirewall firewall delete rule name="Sessione Prep Discovery (UDP %UDP_PORT%)" >nul 2>&1

netsh advfirewall firewall add rule name="Sessione Prep (TCP %PORT%)" dir=in action=allow protocol=TCP localport=%PORT% profile=any
netsh advfirewall firewall add rule name="Sessione Prep Discovery (UDP %UDP_PORT%)" dir=in action=allow protocol=UDP localport=%UDP_PORT% profile=any

if %ERRORLEVEL% EQU 0 (
  echo.
  echo [OK] Порты TCP %PORT% ^(сайт^) и UDP %UDP_PORT% ^(автообнаружение Radmin VPN^) успешно открыты!
  echo Теперь любые устройства в вашей сети Radmin VPN смогут автоматически находить этот сервер.
) else (
  echo [ОШИБКА] Не удалось добавить правила брандмауэра.
)
echo.
pause
endlocal
