@echo off
chcp 65001 >nul 2>&1
title Push to GitHub

echo ============================================
echo   Git Push - dingtalk-ai-image-field
echo ============================================
echo.

cd /d "%~dp0"

echo [1/3] Current commit:
git log --oneline -3
echo.

echo [2/3] Pushing to GitHub...
echo --------------------------------------------
echo  if prompted for credentials:
echo    Username = your GitHub username
echo    Password = your PAT (starts with ghp_)
echo  GitHub does NOT accept account passwords.
echo  Create PAT: https://github.com/settings/tokens/new
echo  (check "repo" scope, then Generate token)
echo --------------------------------------------
echo.

git push origin main

echo.
echo ============================================
echo  git push exit code: %errorlevel%
echo ============================================
echo  0 = success, anything else = failed
echo.
echo  If failed with auth error, run this instead:
echo    git remote set-url origin https://USERNAME:PAT@github.com/qq843956598-netizen/dingtalk-ai-image-field.git
echo    git push origin main
echo.
echo  Window will stay open. Close manually when done.
echo.
cmd /k
