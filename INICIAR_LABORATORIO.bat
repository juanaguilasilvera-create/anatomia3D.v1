@echo off
setlocal
cd /d "%~dp0"
where py >nul 2>&1
if %errorlevel%==0 (
  start "Tutor anatomico local" cmd /k py -3 herramientas\servidor_medico.py
) else (
  start "Tutor anatomico local" cmd /k python herramientas\servidor_medico.py
)
timeout /t 3 /nobreak >nul
start "" http://127.0.0.1:8765/
endlocal
