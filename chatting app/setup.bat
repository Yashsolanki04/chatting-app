@echo off
echo ========================================
echo Chat Application Setup Script
echo ========================================
echo.

echo [1/6] Setting up Backend...
cd backend
echo Installing backend dependencies...
call npm install
if %ERRORLEVEL% neq 0 (
    echo ERROR: Failed to install backend dependencies
    pause
    exit /b 1
)

echo [2/6] Creating backend scripts directory...
if not exist "scripts" mkdir scripts

echo [3/6] Setting up Frontend...
cd ..\frontend
echo Installing frontend dependencies...
call npm install
if %ERRORLEVEL% neq 0 (
    echo ERROR: Failed to install frontend dependencies
    pause
    exit /b 1
)

echo [4/6] Creating frontend public directory structure...
if not exist "public" mkdir public

echo [5/6] Running backend setup check...
cd ..\backend
call npm run setup-check
if %ERRORLEVEL% neq 0 (
    echo WARNING: Setup check found some issues. Please review the output above.
    echo You may need to:
    echo - Start MongoDB service
    echo - Update environment variables in .env file
    echo.
)

echo [6/6] Setup Complete!
echo.
echo ========================================
echo Next Steps:
echo ========================================
echo 1. Make sure MongoDB is running
echo 2. Open two terminals:
echo    Terminal 1: cd backend ^&^& npm run dev
echo    Terminal 2: cd frontend ^&^& npm start
echo.
echo 3. Access your application:
echo    Frontend: http://localhost:3000
echo    Backend API: http://localhost:5000
echo ========================================
echo.
pause
