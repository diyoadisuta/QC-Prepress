@echo off
title PrepressQC Studio (Port 8050)
cd /d "c:\Users\user\Documents\QCPrepress"

set "PY_EXE=C:\Users\user\AppData\Local\Microsoft\WindowsApps\python.exe"
if not exist "%PY_EXE%" set "PY_EXE=python"

echo ==================================================
echo   PrepressQC Studio berjalan di http://localhost:8050
echo   Jangan tutup jendela ini selama aplikasi dipakai.
echo ==================================================
echo.

start "" /b cmd /c "timeout /t 2 /nobreak >nul & start http://localhost:8050"
"%PY_EXE%" -m uvicorn main:app --host 0.0.0.0 --port 8050
pause
