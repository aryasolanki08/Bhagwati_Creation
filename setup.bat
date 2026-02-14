@echo off
echo ========================================
echo Bhagwati Creation - Setup Script
echo ========================================
echo.

REM Check Node.js
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Node.js is not installed
    echo Please install Node.js 18+ from https://nodejs.org
    pause
    exit /b 1
)

echo [OK] Node.js version:
node --version
echo.

REM Install server dependencies
echo Installing server dependencies...
call npm install
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Failed to install server dependencies
    pause
    exit /b 1
)
echo [OK] Server dependencies installed
echo.

REM Install client dependencies
echo Installing client dependencies...
cd client
call npm install
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Failed to install client dependencies
    pause
    exit /b 1
)
cd ..
echo [OK] Client dependencies installed
echo.

REM Create .env file
if not exist .env (
    echo Creating .env file...
    copy .env.example .env
    echo [OK] .env file created
    echo.
    echo [IMPORTANT] Please edit .env file with your configuration
    echo.
    pause
)

REM Create uploads directory
if not exist uploads (
    echo Creating uploads directory...
    mkdir uploads
    echo [OK] Uploads directory created
)

echo.
echo ========================================
echo Database Setup
echo ========================================
echo.
echo Please ensure PostgreSQL is installed and running
echo.

set /p DB_NAME="Enter database name (default: bhagwati_creation): "
if "%DB_NAME%"=="" set DB_NAME=bhagwati_creation

echo.
echo Creating database %DB_NAME%...
echo You may need to enter your PostgreSQL password
echo.

psql -U postgres -c "CREATE DATABASE %DB_NAME%;"

echo.
echo Running migrations...
node server/scripts/migrate.js
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Migration failed
    pause
    exit /b 1
)
echo [OK] Migrations completed
echo.

set /p SEED="Do you want to seed sample data? (y/n): "
if /i "%SEED%"=="y" (
    echo Seeding database...
    node server/scripts/seed.js
    echo.
    echo [OK] Database seeded
    echo.
    echo Default credentials:
    echo Admin: admin@bhagwati.com / Admin@123
    echo Staff: staff@bhagwati.com / Staff@123
)

echo.
echo ========================================
echo Setup Complete!
echo ========================================
echo.
echo You can now start the application:
echo.
echo Development mode:
echo   npm run dev
echo.
echo Production mode:
echo   npm run build
echo   npm start
echo.
echo Access points:
echo   Frontend: http://localhost:5173 (dev) or http://localhost:5000 (prod)
echo   Backend: http://localhost:5000/api
echo   API Docs: http://localhost:5000/api-docs
echo.
pause
