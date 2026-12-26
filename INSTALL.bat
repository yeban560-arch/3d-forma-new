@echo off
setlocal
cd /d "%~dp0"

echo ==========================================
echo  FORMA website - installation of packages
echo ==========================================
echo.

where node >nul 2>nul
if errorlevel 1 goto NO_NODE

node -e "var v=Number(process.versions.node.split('.')[0]);process.exit(v>=20?0:1)"
if errorlevel 1 goto OLD_NODE

echo Running npm install inside this project folder...
echo It does not need administrator rights.
echo.

call npm.cmd install
if errorlevel 1 goto INSTALL_FAIL

echo.
echo ==========================================
echo  OK! Packages installed.
echo  Now run START.bat to start the site.
echo ==========================================
echo.
pause
exit /b 0

:NO_NODE
echo [ERROR] Node.js is not installed on this PC.
echo Please install free Node.js LTS (version 20 or newer):
echo https://nodejs.org/
echo Then run INSTALL.bat again.
echo.
pause
exit /b 1

:OLD_NODE
echo [ERROR] Your Node.js version is too old (need version 20 or newer).
echo Please download and install Node.js LTS from https://nodejs.org/
echo Then run INSTALL.bat again.
echo.
pause
exit /b 1

:INSTALL_FAIL
echo.
echo [ERROR] npm install failed.
echo Check your internet connection and try running INSTALL.bat again.
echo More details for a beginner are in README-RU.md
echo.
pause
exit /b 1
