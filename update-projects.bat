@echo off
REM Update Projects Batch Script
REM Automatically pulls and manages GitHub repositories

setlocal enabledelayedexpansion

echo.
echo ========== Updating Projects ==========
echo.

REM Check if PowerShell is available
powershell -Command "& {$PSVersionTable.PSVersion}" >nul 2>&1
if errorlevel 1 (
    echo Error: PowerShell is not available
    pause
    exit /b 1
)

REM Run the PowerShell script
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0update-projects.ps1"

if errorlevel 1 (
    echo.
    echo Error occurred during project update
    pause
    exit /b 1
)

echo.
echo ========== Update Complete ==========
echo.
pause
