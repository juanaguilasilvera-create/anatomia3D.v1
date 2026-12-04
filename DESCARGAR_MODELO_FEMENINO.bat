@echo off
cd /d "%~dp0"
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0DESCARGAR_MODELO_FEMENINO.ps1"
if errorlevel 1 (
 echo Error: comprueba la conexion y vuelve a ejecutar.
)
pause
