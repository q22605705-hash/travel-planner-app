# 大藍本（Da Lan Ben）

一款小紅書風格的圖文分享手機 App，含**會員制**。使用 **React Native (Expo)** 打造原生 App，搭配 **Node.js + Express + SQLite** 後端。

> 這個 repo 也保留了先前的「全球旅行規劃 PWA」（根目錄的 Vite 專案，見文末）。大藍本 App 位於 `mobile/` 與 `server/` 兩個資料夾。

## 專案結構

```
server/   後端 API（Express + SQLite + JWT）
mobile/   手機 App（Expo / React Native）
```

## 主要功能

- 📱 **圖文瀑布流首頁**：雙欄錯落卡片、分類切換、搜尋、下拉刷新、無限捲動。
- 🖼️ **貼文詳情 + 互動**：多圖瀏覽、按讚、收藏、留言、追蹤作者。
- ✍️ **發佈貼文**：從相簿選圖上傳、標題／內文／標籤／分類、可設為會員專屬。
- 👤 **個人頁 + 會員中心**：個人主頁、我的筆記 / 收藏、編輯資料、登入註冊。
- 💎 **會員制**：藍鑽 VIP / SVIP 方案；會員專屬貼文對一般會員上鎖，升級後解鎖。

## 快速開始

**1. 啟動後端**

```bash
cd server
npm install
npm run seed     # 建立示範帳號與貼文
npm start        # http://0.0.0.0:4000
```

**2. 啟動 App**

```bash
cd mobile
npm install
# 編輯 app.json 的 extra.apiBase，改成你電腦的區網 IP（實機測試必須）
npm start        # 用 Expo Go 掃 QR Code，或按 i / a 開模擬器
```

**示範帳號**（密碼皆為 `password`）：`bluebook`(SVIP)、`coco`(VIP)、`chef_lin`、`fitgirl`(VIP)、`techboy`。也可在 App 內註冊。

詳細說明見 [`server/README.md`](server/README.md) 與 [`mobile/README.md`](mobile/README.md)。

## 技術重點

- 後端以 `tier` + `tier_expires_at` 實作會員等級與到期判定；會員專屬貼文在序列化階段就把非會員的內文濾掉並標記 `locked`。
- JWT 認證，密碼以 bcrypt 雜湊。
- 圖片以 multipart 上傳，存於後端並以靜態路徑提供。
- App 用 React Navigation（底部分頁 + Stack），登入狀態以 `expo-secure-store` 保存。

## 注意

會員訂閱為**示範版模擬付款**，點擊開通會直接把帳號升級，不串接真實金流。正式上線需接金流（如 Apple IAP / Google Play Billing / 第三方支付）並加上伺服器端憑證驗證。

---

## 附：原旅行規劃 PWA

根目錄仍保留先前的旅行規劃 Vite 專案（`src/`、`index.html`）。若要執行：

```bash
npm install
npm run dev
```
