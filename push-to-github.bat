@echo off
chcp 65001 >nul 2>&1
title Push to GitHub

set "PATH=C:\Users\Administrator\.workbuddy\vendor\PortableGit\mingw64\bin;%PATH%"
cd /d "%~dp0"

echo ============================================
echo   One-Click Commit + Push to GitHub
echo   dingtalk-ai-image-field
echo ============================================
echo.

echo [1/4] Checking for changes...
git status --short
echo.

:: Check if there are any changes or untracked files
set HAS_CHANGES=0
git diff --quiet --cached --exit-code 2>nul
if %errorlevel% neq 0 set HAS_CHANGES=1
git diff --quiet --exit-code 2>nul
if %errorlevel% neq 0 set HAS_CHANGES=1
git ls-files --others --exclude-standard --quiet 2>nul
if %errorlevel% neq 0 set HAS_CHANGES=1
git diff --quiet --cached --exit-code origin/main 2>nul
set HAS_PUSH=%errorlevel%

if %HAS_CHANGES% equ 1 (
    echo Changes detected! Proceeding with commit...
    echo.

    echo [2/4] Committing changes...
    set /p MSG="  Enter commit message (or press Enter for default): "

    if "%MSG%"=="" (
        set MSG=update: code changes
    )

    git add -A
    git commit -m "!MSG!"

    if %errorlevel% neq 0 (
        echo.
        echo ERROR: Commit failed.
        cmd /k
        exit /b 1
    )
    echo.
) else (
    echo [2/4] No local changes to commit.
    echo.
)

:: Compare local and remote
git log origin/main..HEAD --oneline --quiet 2>nul
if %errorlevel% neq 0 (
    set HAS_PUSH=1
) else (
    :: try fallback
    set HAS_PUSH=0
    for /f %%i in ('git rev-list --count origin/main..HEAD 2^>nul') do (
        if %%i gtr 0 set HAS_PUSH=1
    )
)

if %HAS_PUSH% equ 0 (
    echo [3/4] Already up-to-date. Nothing to push.
    echo.
    echo ============================================
    echo   DONE - Repo is synced!
    echo ============================================
    echo   https://github.com/qq843956598-netizen/dingtalk-ai-image-field
    echo.
    cmd /k
    exit /b 0
)

echo [3/4] Commits to push:
git log origin/main..HEAD --oneline
echo.

echo [4/4] Pushing to GitHub...
echo.
git push origin main

if %errorlevel% equ 0 (
    echo.
    echo ============================================
    echo   PUSH SUCCESS!
    echo ============================================
    echo   https://github.com/qq843956598-netizen/dingtalk-ai-image-field
    echo ============================================
) else (
    echo.
    echo ============================================
    echo   PUSH FAILED (exit code: %errorlevel%)
    echo ============================================
    echo.
    echo   Troubleshooting:
    echo   1. Create PAT: https://github.com/settings/tokens/new
    echo      (check "repo" scope, copy the ghp_ token)
    echo   2. Then run in CMD:
    echo      git push origin main
    echo      Username = your GitHub username
    echo      Password = paste your PAT
)

echo.
echo Window will stay open. Close manually when done.
cmd /k
