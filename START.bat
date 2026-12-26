@echo off
setlocal
cd /d "%~dp0"

echo ==========================================
echo  FORMA website - starting local server
echo ==========================================
echo.

where node >nul 2>nul
if errorlevel 1 goto NO_NODE

if not exist "node_modules\vite" goto NEED_INSTALL
goto RUN_SERVER

:NEED_INSTALL
echo Packages are not installed yet. Running npm install first...
echo.

call npm.cmd install
if errorlevel 1 goto INSTALL_FAIL

:RUN_SERVER
echo Starting website... The browser will open automatically.
echo If it did not open, go to: http://localhost:5173
echo To stop the website, close this window or press Ctrl+C.
echo.

call npm.cmd run dev -- --open --port 5173
goto END

:NO_NODE
echo [ERROR] Node.js is not installed. Run INSTALL.bat first.
echo Download Node.js LTS from https://nodejs.org/
pause
exit /b 1

:INSTALL_FAIL
echo [ERROR] Could not install packages. Check internet and run INSTALL.bat.
pause
exit /b 1

:END
echo Server stopped.
pause
