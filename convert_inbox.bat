@echo off
chcp 65001 > nul
cd /d "%~dp0"

echo ========================================
echo   assets/img_inbox -^> WebP 変換ツール
echo ========================================
echo.

if not exist "convert_inbox.mjs" (
    echo [ERROR] convert_inbox.mjs が見つかりません。
    echo プロジェクトルートに配置して再実行してください。
    pause
    exit /b 1
)

node convert_inbox.mjs

echo.
pause
