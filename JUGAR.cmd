@echo off
title La Ultima Ficha
cd /d "%~dp0"
set "WEB=https://javigomez1911.github.io/ultima-ficha/"
set "NAV="
for %%N in ("%ProgramFiles%\Google\Chrome\Application\chrome.exe" "%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe" "%LocalAppData%\Google\Chrome\Application\chrome.exe" "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe" "%ProgramFiles%\Microsoft\Edge\Application\msedge.exe") do if not defined NAV if exist %%N set "NAV=%%~N"
if not defined NAV (echo No encontre Chrome ni Edge. Abre %WEB% en tu navegador. & pause & exit /b 1)
rem Ventana aparte, sin barras, con la tarjeta grafica potente encendida. No cambia nada de tu navegador normal.
set "OPC=--user-data-dir="%LocalAppData%\UltimaFicha" --force_high_performance_gpu --no-first-run --no-default-browser-check --start-fullscreen"
curl -s -f -o nul -m 6 "%WEB%manifest.webmanifest"
if errorlevel 1 goto local
if defined UF_PRUEBA (echo "%NAV%" %OPC% --app=%WEB% & exit /b 0)
start "" "%NAV%" %OPC% --app=%WEB%
exit /b 0
:local
where node >nul 2>nul || (echo No hay internet. Conectate y vuelve a abrir este archivo. & pause & exit /b 1)
echo.
echo   Sin internet: puedes jugar solo. Deja esta ventana abierta mientras juegas.
echo.
start "" "%NAV%" %OPC% --app=http://localhost:8141/
node herramientas\servidor.mjs 8141 publico
pause
