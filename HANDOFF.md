# 大藍本 App — 專案交接文件

> 這份文件給接手的新任務／新 session 看，讓你不必翻歷史對話就能完整了解現況並繼續開發。

## 一句話說明

「**大藍本**」是一款**小紅書風格的圖文分享手機 App，含會員制**。用 **Expo (React Native)** 做原生 App，搭配 **Node.js + Express + SQLite** 後端 API。目前是**可運作的完整雛形**（示範版）。

## Repo / 分支 / PR

- Repo：`q22605705-hash/travel-planner-app`
- 開發分支：`claude/da-lan-ben-app-membership-47r17q`
- Pull Request：**#1（draft）** https://github.com/q22605705-hash/travel-planner-app/pull/1
- 預設分支 `main` 上是「舊的旅行規劃 PWA」（保留未動）；大藍本的程式碼全部在上述分支的 `server/` 與 `mobile/` 兩個資料夾。

> 注意：repo 名稱雖然叫 travel-planner-app，但本專案的產物是「大藍本」。根目錄仍保留原本的 Vite 旅行規劃 PWA（`src/`、`index.html`），沒有刪除。

## 專案結構

```
travel-planner-app/
├── server/            後端 API（Express + SQLite + JWT）
│   ├── src/
│   │   ├── index.js        Express 入口、路由掛載、靜態圖片、錯誤處理
│   │   ├── db.js           better-sqlite3 連線 + 建表 schema
│   │   ├── auth.js         bcrypt 雜湊、JWT 簽發、requireAuth/optionalAuth middleware
│   │   ├── serializers.js  publicUser / serializePost（含會員上鎖邏輯）
│   │   ├── seed.js         示範帳號與貼文種子資料
│   │   └── routes/
│   │       ├── auth.js         註冊/登入/我的資料
│   │       ├── posts.js        貼文列表/詳情/發佈/刪除/讚/收藏/留言
│   │       ├── users.js        使用者主頁/追蹤
│   │       ├── membership.js   會員方案/訂閱
│   │       └── upload.js       圖片上傳（multer）
│   ├── .env.example
│   └── README.md
├── mobile/            手機 App（Expo / React Native）
│   ├── App.js             SafeArea + AuthProvider + Navigator
│   ├── app.json          Expo 設定（含 extra.apiBase 後端位置）
│   ├── src/
│   │   ├── api.js          fetch 封裝的 API client
│   │   ├── storage.js      跨平台儲存（原生 SecureStore / 網頁 localStorage）
│   │   ├── theme.js        顏色、會員等級、分類、圓角
│   │   ├── context/AuthContext.js   登入狀態管理
│   │   ├── navigation/RootNavigator.js  底部分頁 + Stack
│   │   ├── components/     PostCard / MasonryFeed / TierBadge / Loading / LoginPrompt
│   │   └── screens/        Feed / PostDetail / Publish / Me / UserProfile / Membership / Auth / EditProfile
│   └── README.md
├── start.sh / start.bat   一鍵啟動腳本（裝依賴 + 灌資料 + 開後端 + 開網頁版）
└── HANDOFF.md             （本檔）
```

## 技術棧與版本

**後端**（`server/package.json`）：
- express ^4、better-sqlite3 ^11、jsonwebtoken ^9、bcryptjs ^2、multer ^2、cors、nanoid ^3
- CommonJS，Node 18+

**App**（`mobile/package.json`）：
- Expo SDK **~51**、React 18.2、React Native 0.74.5
- React Navigation v6（native-stack + bottom-tabs）
- expo-image-picker、expo-secure-store、expo-constants、@expo/vector-icons
- 網頁支援：react-dom、react-native-web、@expo/metro-runtime

## 已完成功能

- **認證**：註冊 / 登入（JWT + bcrypt），登入狀態持久化（原生 SecureStore、網頁 localStorage）。
- **圖文瀑布流首頁**：雙欄錯落卡片、分類切換（推薦/旅遊/美食/運動/攝影/生活）、關鍵字搜尋、下拉刷新、無限捲動（cursor 分頁）。
- **貼文詳情 + 互動**：多圖水平瀏覽、按讚、收藏、留言、追蹤作者；樂觀更新。
- **發佈貼文**：expo-image-picker 從相簿多選圖 → multipart 上傳後端 → 建立貼文；標題／內文／標籤／分類；可設為「會員專屬」。
- **個人頁 / 他人主頁 / 編輯資料**：頭像、暱稱、簡介、粉絲/追蹤/筆記數、我的筆記 / 收藏分頁、登出。
- **會員制（核心）**：`free` / `vip` / `svip` 三級，`tier_expires_at` 到期自動降級為 free；會員專屬貼文對非會員在序列化階段就把內文濾掉並回傳 `locked: true`，前端引導升級；會員中心可選方案並「模擬開通」。

## 會員制設計細節

- users 表有 `tier`（free/vip/svip）與 `tier_expires_at`（epoch ms，null=永久/免費）。
- `serializers.js` 的 `effectiveTier()`：到期後視為 free。
- 貼文 `member_only=1` 時，`serializePost()` 對非有效會員回傳 `body=''` 且 `locked=true`（標題與封面仍可見）。
- 方案定義在 `routes/membership.js` 的 `PLANS`：vip 月繳、vip 年繳、svip 月繳。`/subscribe` 為**模擬付款**，直接更新 tier 與到期日（同級續訂會疊加時間）。

## API 一覽（base: `/api`）

| 方法 | 路徑 | 說明 | 需登入 |
| --- | --- | --- | --- |
| GET | `/health` | 健康檢查 | |
| POST | `/auth/register` | 註冊 | |
| POST | `/auth/login` | 登入 | |
| GET | `/auth/me` | 取得自己資料 | ✓ |
| PATCH | `/auth/me` | 更新暱稱/簡介/頭像 | ✓ |
| GET | `/posts` | 瀑布流（query: category, q, before, author, limit） | |
| GET | `/posts/:id` | 貼文詳情（會員專屬會上鎖） | |
| POST | `/posts` | 發佈 | ✓ |
| DELETE | `/posts/:id` | 刪除自己的貼文 | ✓ |
| POST | `/posts/:id/like` | 按讚/取消 | ✓ |
| POST | `/posts/:id/favorite` | 收藏/取消 | ✓ |
| GET | `/posts/favorites/mine` | 我的收藏 | ✓ |
| GET | `/posts/:id/comments` | 留言列表 | |
| POST | `/posts/:id/comments` | 新增留言 | ✓ |
| GET | `/users/:idOrHandle` | 使用者主頁 | |
| POST | `/users/:id/follow` | 追蹤/取消 | ✓ |
| GET | `/membership/plans` | 會員方案 | |
| POST | `/membership/subscribe` | 訂閱/續訂（模擬） | ✓ |
| POST | `/upload` | 圖片上傳 multipart，最多 9 張 | ✓ |

認證：登入取得 `token`，之後帶 header `Authorization: Bearer <token>`。

## 如何在本機執行

**最簡單（電腦瀏覽器，不用手機/模擬器）：**
```bash
git clone https://github.com/q22605705-hash/travel-planner-app.git
cd travel-planner-app
git checkout claude/da-lan-ben-app-membership-47r17q
bash start.sh          # Windows 改雙擊 start.bat
```
瀏覽器會開 `http://localhost:8081`，網頁版已設定自動連本機後端 `localhost:4000`。

**手動分開跑：**
```bash
cd server && npm install && npm run seed && npm start   # http://0.0.0.0:4000
cd mobile && npm install && npm start                   # 按 w 開網頁 / i iOS / a Android
```

**後端位置設定（`mobile/app.json` 的 `extra.apiBase`）：**
- 網頁版：`api.js` 會自動用 `localhost:4000`，不用改。
- **Android 模擬器**：目前預設 `http://10.0.2.2:4000`（模擬器連本機的特殊位址）。
- **真實手機（Expo Go）**：改成電腦的區網 IP，例如 `http://192.168.1.23:4000`，且手機與電腦同一 Wi-Fi。

## 示範帳號（密碼皆為 `password`）

| 帳號 | 會員等級 |
| --- | --- |
| bluebook | SVIP |
| coco | VIP |
| chef_lin | 一般 |
| fitgirl | VIP |
| techboy | 一般 |

也可在 App 內直接註冊。

## 驗證狀態

- 後端已跑過端對端測試：註冊/登入、瀑布流、詳情、上傳、發佈、留言、按讚、追蹤、訂閱會員皆正常。
- 會員上鎖實測：一般會員取貼文 `locked=true` 內文為空；升級 VIP 後 `locked=false` 內文解鎖。
- App 全部原始檔通過 JSX 語法檢查；後端全部檔案通過 `node --check`。
- 尚未跑過真實裝置／模擬器的手動 QA（需在本機環境操作）。

## 已知限制 / 建議的下一步

1. **金流是模擬的**：`/membership/subscribe` 直接改 tier，未接真實金流。正式上線需接 Apple IAP / Google Play Billing 或第三方支付，並加伺服器端憑證驗證。
2. **SQLite + 本機檔案儲存**：`data/` 存 DB 與上傳圖片，適合開發/示範，不適合正式多機部署。正式環境建議換 Postgres + 物件儲存（S3/R2）。
3. **JWT secret 用預設值**：正式環境務必用環境變數 `JWT_SECRET` 設強隨機字串。
4. **尚未實作**：私訊、通知、深色模式、貼文編輯、檢舉/封鎖、影片、關注動態頁（目前只有推薦流）、無限捲動的留言分頁。
5. **部署**：若要免安裝體驗，可把後端部署到 Render/Railway、網頁版部署到 Vercel/Netlify，並把 `apiBase` 指到後端公開網址。
6. **測試**：目前沒有自動化測試，建議補後端 API 的整合測試與 App 的元件測試。

## 給接手者的注意事項

- 所有開發都在分支 `claude/da-lan-ben-app-membership-47r17q`，PR #1 仍為 draft。
- `server/data/`、`node_modules/`、`.expo/` 已 gitignore，不要 commit。
- 改後端序列化或會員邏輯時，注意 `serializePost()` 的 `locked` 判斷是唯一的內容保護點。
- App 的 API 位置邏輯在 `mobile/src/api.js`（網頁 vs 原生分流），改連線位置從這裡與 `app.json` 下手。
