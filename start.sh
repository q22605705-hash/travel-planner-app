#!/usr/bin/env bash
# 大藍本 一鍵啟動（Mac / Linux）
# 用法：在專案根目錄執行  bash start.sh
# 會自動安裝依賴、灌示範資料，並同時啟動後端與網頁版 App。
set -e

ROOT="$(cd "$(dirname "$0")" && pwd)"
echo "==> 專案位置：$ROOT"

if ! command -v node >/dev/null 2>&1; then
  echo "！找不到 Node.js，請先到 https://nodejs.org 安裝 LTS 版後再執行。"
  exit 1
fi

echo "==> 安裝後端依賴並灌示範資料…"
cd "$ROOT/server"
npm install
npm run seed

echo "==> 啟動後端（背景執行，log 在 server/server.log）…"
npm start > server.log 2>&1 &
SERVER_PID=$!
echo "   後端 PID=$SERVER_PID，位置 http://localhost:4000"

# 關閉腳本時一起關掉後端
trap "echo '==> 關閉後端…'; kill $SERVER_PID 2>/dev/null || true" EXIT

echo "==> 安裝 App 依賴…"
cd "$ROOT/mobile"
npm install

echo "==> 開啟網頁版 App（瀏覽器會自動打開）…"
echo "   若沒自動打開，手動開 http://localhost:8081"
echo "   要結束：在這個視窗按 Ctrl+C"
npm run web
