@echo off
echo ========================================
echo AI Setup Verification Script
echo ========================================
echo.

echo [1/6] Checking Ollama installation...
where ollama >nul 2>&1
if %errorlevel% equ 0 (
    echo [OK] Ollama is installed
    ollama --version
) else (
    echo [FAIL] Ollama not found. Install from https://ollama.com/download/windows
)
echo.

echo [2/6] Checking if Ollama is running...
curl -s http://localhost:11434/api/tags >nul 2>&1
if %errorlevel% equ 0 (
    echo [OK] Ollama service is running
) else (
    echo [FAIL] Ollama not running. Run: ollama serve
)
echo.

echo [3/6] Checking downloaded models...
ollama list 2>nul
if %errorlevel% equ 0 (
    echo [OK] Models listed above
) else (
    echo [FAIL] Cannot list models. Run: ollama pull llama3.2
)
echo.

echo [4/6] Checking uploads/ocr directory...
if exist "uploads\ocr" (
    echo [OK] uploads/ocr directory exists
) else (
    echo [FAIL] uploads/ocr missing. Creating...
    mkdir uploads\ocr
    echo [OK] Created uploads/ocr
)
echo.

echo [5/6] Checking .env configuration...
if exist ".env" (
    echo [OK] .env file exists
    findstr /C:"AI_PROVIDER=ollama" .env >nul
    if %errorlevel% equ 0 (
        echo [OK] AI_PROVIDER is set to ollama
    ) else (
        echo [WARN] AI_PROVIDER not set to ollama
    )
    findstr /C:"AI_ENABLED=true" .env >nul
    if %errorlevel% equ 0 (
        echo [OK] AI_ENABLED is true
    ) else (
        echo [WARN] AI_ENABLED not set to true
    )
) else (
    echo [FAIL] .env file not found
)
echo.

echo [6/6] Checking backend server...
curl -s http://localhost:5000/api/health >nul 2>&1
if %errorlevel% equ 0 (
    echo [OK] Backend server is running
) else (
    echo [FAIL] Backend not running. Run: npm run server
)
echo.

echo ========================================
echo Verification Complete
echo ========================================
echo.
echo Next steps:
echo 1. If Ollama not running: ollama serve
echo 2. If model not downloaded: ollama pull llama3.2
echo 3. If backend not running: npm run server
echo 4. Run database migration: psql -U postgres -d bhagwati_creation -f server/database/migration_ai_features.sql
echo 5. Test AI chat in the app!
echo.
pause
