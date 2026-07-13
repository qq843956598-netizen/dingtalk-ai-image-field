@echo off
chcp 65001 >nul 2>&1
title Push to GitHub

echo ============================================
echo   Git Push to GitHub - dingtalk-ai-image-field
echo ============================================
echo.

cd /d "%~dp0"

echo [1/4] Checking git status...
git status --short
if errorlevel 1 (
    echo ERROR: Git not available or not a git repo
    pause
    exit /b 1
)
echo OK
echo.

echo [2/4] Checking remote...
git remote -v
echo.

echo [3/4] Pushing to GitHub...
echo --------------------------------------------
echo When prompted:
echo   Username: your GitHub username
echo   Password: paste your Personal Access Token (NOT your account password)
echo --------------------------------------------
echo.

git push -u origin main

if errorlevel 1 (
    echo.
    echo ============================================
    echo PUSH FAILED
    echo ============================================
    echo.
    echo Common solutions:
    echo   1. Create a PAT at: https://github.com/settings/tokens/new
    echo      - Select "repo" scope
    echo      - Set expiration (e.g. 90 days)
    echo      - Copy the token (starts with ghp_)
    echo   2. When git asks for password, paste the PAT
    echo   3. If still failing, try:
    echo      git remote set-url origin https://USERNAME:TOKEN@github.com/qq843956598-netizen/dingtalk-ai-image-field.git
    echo.
    pause
    exit /b 1
)

echo.
echo ============================================
echo PUSH SUCCESS!
echo ============================================
echo Your repo: https://github.com/qq843956598-netizen/dingtalk-ai-image-field
echo.
pause
