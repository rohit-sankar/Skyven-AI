@echo off
title SKYVEN Voice Assistant Server
color 0A
echo ========================================
echo   SKYVEN Voice Assistant Server
echo ========================================
echo.

REM Check for Python
python --version >nul 2>&1
if %errorlevel% == 0 (
    echo [OK] Python found! Starting server...
    echo.
    echo Server URL: http://localhost:8000
    echo.
    echo Opening browser...
    timeout /t 2 /nobreak >nul
    start http://localhost:8000/showcase.html
    echo.
    echo Server is running. Press Ctrl+C to stop.
    echo.
    python -m http.server 8000
    goto :end
)

REM Check for Node.js
node --version >nul 2>&1
if %errorlevel% == 0 (
    echo [OK] Node.js found! Starting server...
    echo.
    echo Server URL: http://localhost:8000
    echo.
    echo Opening browser...
    timeout /t 2 /nobreak >nul
    start http://localhost:8000/showcase.html
    echo.
    echo Server is running. Press Ctrl+C to stop.
    echo.
    call npx http-server -p 8000 -o
    goto :end
)

REM Check for PHP
php --version >nul 2>&1
if %errorlevel% == 0 (
    echo [OK] PHP found! Starting server...
    echo.
    echo Server URL: http://localhost:8000
    echo.
    echo Opening browser...
    timeout /t 2 /nobreak >nul
    start http://localhost:8000/showcase.html
    echo.
    echo Server is running. Press Ctrl+C to stop.
    echo.
    php -S localhost:8000
    goto :end
)

REM No server found
color 0C
echo [ERROR] No web server software found!
echo.
echo You need to install ONE of the following:
echo.
echo 1. Python (Easiest):
echo    Download from: https://www.python.org/downloads/
echo    Make sure to check "Add Python to PATH" during install
echo.
echo 2. Node.js:
echo    Download from: https://nodejs.org/
echo.
echo 3. PHP:
echo    Download from: https://www.php.net/downloads
echo.
echo OR simply double-click showcase.html to open it directly!
echo.
pause
goto :end

:end
