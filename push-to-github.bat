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

:: ── step 1: detect changes ──
echo [1/3] Checking for changes...
git status --short
echo.

:: git status --porcelain: empty = no changes
set CHANGES=
for /f "delims=" %%a in ('git status --porcelain 2^>nul') do set CHANGES=%%a

:: unpushed commits count
set PUSH_COUNT=0
for /f "delims=" %%a in ('git rev-list --count origin/main..HEAD 2^>nul') do set PUSH_COUNT=%%a

:: ── step 2: commit if there are changes ──
if defined CHANGES (
    echo Changes detected! Proceeding with commit...

    set /p MSG="  Enter commit message (or press Enter for default): "

    setlocal enabledelayedexpansion
    if "!MSG!"=="" set MSG=update: code changes
    git add -A
    git commit -m "!MSG!"
    endlocal

    if %errorlevel% neq 0 (
        echo.
        echo ERROR: Commit failed. Check the message above.
        cmd /k
        exit /b 1
    )
    echo Commit done.
    echo.
) else (
    echo [2/3] No local changes to commit.
    echo.
)

:: ── step 3: push if needed ──
if %PUSH_COUNT% equ 0 (
    echo ============================================
    echo   DONE - Repo is already synced!
    echo ============================================
    echo   https://github.com/qq843956598-netizen/dingtalk-ai-image-field
    echo.
    cmd /k
    exit /b 0
)

echo [3/3] Pushing %PUSH_COUNT% commit(s) to GitHub...
git log origin/main..HEAD --oneline
echo.

git push origin main

if %errorlevel% equ 0 (
    echo.
    echo ============================================
    echo   PUSH SUCCESS!
    echo ============================================
    echo   https://github.com/qq843956598-netizen/dingtalk-ai-image-field
) else (
    echo.
    echo ============================================
    echo   PUSH FAILED (exit code: %errorlevel%)
    echo ============================================
    echo   Create PAT: https://github.com/settings/tokens/new
    echo   (check "repo" scope, copy the ghp_ token)
)

echo.
echo Window will stay open. Close manually when done.
cmd /k
