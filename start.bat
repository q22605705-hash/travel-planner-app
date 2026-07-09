@echo off
REM 大藍本 一鍵啟動（Windows）
REM 用法：在專案根目錄雙擊此檔，或在 PowerShell/cmd 執行  start.bat
setlocal

where node >nul 2>nul
if errorlevel 1 (
  echo ! 找不到 Node.js，請先到 https://nodejs.org 安裝 LTS 版後再執行。
  pause
  exit /b 1
)

echo ==^> 安裝後端依賴並灌示範資料...
cd /d "%~dp0server"
call npm install
call npm run seed

echo ==^> 啟動後端（會另開一個視窗）...
start "大藍本後端" cmd /k "npm start"

echo ==^> 安裝 App 依賴...
cd /d "%~dp0mobile"
call npm install

echo ==^> 開啟網頁版 App（瀏覽器會自動打開，或手動開 http://localhost:8081）...
echo    要結束：關掉這個視窗和「大藍本後端」視窗即可。
call npm run web

endlocal
