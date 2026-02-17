@echo off
echo Stopping existing Node processes...
taskkill /F /IM node.exe 2>nul
timeout /t 2 /nobreak >nul

echo Installing dependencies...
call npm install

echo Starting server...
start cmd /k "npm run server"

echo.
echo Server restarted! Check the new window for server logs.
echo Press any key to exit...
pause >nul
