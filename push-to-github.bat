@echo off
set "PATH=C:\Users\Administrator\.workbuddy\vendor\PortableGit\mingw64\bin;%PATH%"
cd /d "%~dp0"

echo ===========================================
echo   Push to GitHub
echo   dingtalk-ai-image-field
echo ===========================================
echo.

git status --short
echo.

set PUSH_COUNT=0
git rev-list --count origin/main..HEAD >nul 2>&1
if %errorlevel% equ 0 (
    for /f %%i in ('git rev-list --count origin/main..HEAD 2^>nul') do set PUSH_COUNT=%%i
)

set HAS_CHANGES=0
git status --porcelain | findstr /r "." >nul 2>&1
if %errorlevel% equ 0 set HAS_CHANGES=1

if %HAS_CHANGES% equ 0 (
    if %PUSH_COUNT% equ 0 (
        echo All synced - nothing to do.
        echo.
        cmd /k
        exit /b 0
    )
    echo No local changes. Pushing existing commits...
    echo.
    goto :push
)

echo Committing changes...
set /p MSG="Commit message (press Enter for default): "
if "%MSG%"=="" set MSG=update: code changes

git add -A
git commit -m "%MSG%"
if %errorlevel% neq 0 (
    echo Commit failed.
    cmd /k
    exit /b 1
)
echo.

:push
set PUSH_COUNT=0
for /f %%i in ('git rev-list --count origin/main..HEAD 2^>nul') do set PUSH_COUNT=%%i
if %PUSH_COUNT% equ 0 (
    echo Nothing to push.
    cmd /k
    exit /b 0
)

echo Pushing %PUSH_COUNT% commit(s)...
git log origin/main..HEAD --oneline
echo.

git push origin main
if %errorlevel% equ 0 (
    echo.
    echo ========== PUSH SUCCESS ==========
    echo https://github.com/qq843956598-netizen/dingtalk-ai-image-field
) else (
    echo.
    echo ========== PUSH FAILED ==========
    echo.   Create PAT: https://github.com/settings/tokens/new
)

echo.
cmd /k
