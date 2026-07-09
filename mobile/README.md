# 大藍本 App（Expo / React Native）

小紅書風格的圖文分享 App，含會員制。畫面：瀑布流首頁、貼文詳情與互動、發佈筆記、個人頁、會員中心、登入註冊。

## 需求

- Node.js 18+
- 手機安裝 **Expo Go**（App Store / Google Play），或使用 iOS 模擬器 / Android 模擬器
- 先啟動後端（見 `../server/README.md`）

## 設定後端位置（重要）

App 需要連到後端 API。用實機測試時 `localhost` 不會通，要改成你電腦的區網 IP。

編輯 `app.json` 的 `extra.apiBase`：

```json
"extra": { "apiBase": "http://192.168.1.23:4000" }
```

把 `192.168.1.23` 換成你電腦的區網 IP（Mac 用 `ipconfig getifaddr en0`，Windows 用 `ipconfig`）。手機與電腦要連同一個 Wi-Fi。

## 啟動

```bash
npm install
npm start
```

- 手機用 Expo Go 掃描終端機的 QR Code。
- 或按 `i` 開 iOS 模擬器、`a` 開 Android 模擬器。

## 示範帳號

| 帳號 | 密碼 | 會員等級 |
| --- | --- | --- |
| bluebook | password | SVIP |
| coco | password | VIP |
| chef_lin | password | 一般 |
| fitgirl | password | VIP |
| techboy | password | 一般 |

也可以在 App 內直接註冊新帳號。

## 功能對應

- **首頁**：雙欄瀑布流、分類切換、搜尋、下拉刷新、無限捲動。
- **貼文詳情**：多圖瀏覽、按讚、收藏、留言、追蹤作者；會員專屬貼文對一般會員上鎖。
- **發佈**：從相簿選圖上傳、標題內文標籤分類、可設為會員專屬（需 VIP 以上）。
- **我**：個人主頁、我的筆記 / 收藏、編輯資料、登出、會員卡入口。
- **會員中心**：藍鑽 VIP / SVIP 方案、模擬開通、解鎖會員內容。

## 打包成正式 App

用 [EAS Build](https://docs.expo.dev/build/introduction/)：

```bash
npm install -g eas-cli
eas build --platform ios      # 或 android
```
