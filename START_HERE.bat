@echo off
echo ============================================
echo   Greyscale Store - Starting everything...
echo ============================================
echo.

echo [1/4] Installing backend dependencies...
cd backend
call npm install
if errorlevel 1 (
    echo.
    echo ERROR: npm not found or install failed.
    echo Make sure Node.js is installed from https://nodejs.org
    echo and that you closed/reopened VS Code or your terminal after installing.
    pause
    exit /b 1
)

echo [2/4] Seeding sample products and admin account...
call npm run seed

echo [3/4] Starting backend server in a new window...
start "Greyscale Backend" cmd /k "npm start"

cd ..\frontend
echo [4/4] Installing frontend dependencies and starting site...
call npm install
start "Greyscale Frontend" cmd /k "npm run dev"

echo.
echo ============================================
echo Both servers are starting in new windows.
echo Wait a few seconds, then open this in your browser:
echo.
echo    http://localhost:5173
echo.
echo ============================================
pause
