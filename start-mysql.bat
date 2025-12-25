@echo off
echo Checking MySQL services...
echo.

REM Try to find and start MySQL service
sc query MySQL80 >nul 2>&1
if %errorlevel% == 0 (
    echo Found MySQL80 service
    echo Starting MySQL80...
    net start MySQL80
    if %errorlevel% == 0 (
        echo.
        echo ✅ MySQL service started successfully!
        echo You can now run: npm run setup-db
    ) else (
        echo.
        echo ⚠️  Could not start MySQL80. It might already be running.
        echo Checking status...
        sc query MySQL80
    )
    goto :end
)

sc query MySQL >nul 2>&1
if %errorlevel% == 0 (
    echo Found MySQL service
    echo Starting MySQL...
    net start MySQL
    if %errorlevel% == 0 (
        echo.
        echo ✅ MySQL service started successfully!
        echo You can now run: npm run setup-db
    ) else (
        echo.
        echo ⚠️  Could not start MySQL. It might already be running.
        echo Checking status...
        sc query MySQL
    )
    goto :end
)

echo.
echo ❌ Could not find MySQL service.
echo.
echo Please start MySQL manually:
echo 1. Press Win + R
echo 2. Type: services.msc
echo 3. Find MySQL or MySQL80
echo 4. Right-click and select Start
echo.
echo Or start MySQL from MySQL Workbench or command line.

:end
pause

