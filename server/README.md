# 大藍本 後端 API

Express + SQLite（better-sqlite3）+ JWT 的 REST API，提供帳號、貼文、互動與會員制。

## 啟動

```bash
cd server
npm install
npm run seed     # 建立示範帳號與貼文（可重複執行，會清空重建）
npm start        # 預設 http://0.0.0.0:4000
```

環境變數（可選，複製 `.env.example` 成 `.env`）：

- `PORT`：埠號，預設 `4000`
- `JWT_SECRET`：JWT 簽章密鑰，正式環境務必改
- `DATA_DIR`：資料庫與上傳圖片存放目錄，預設 `./data`

資料庫檔與上傳圖片放在 `data/`（已被 gitignore）。

## API 一覽

| 方法 | 路徑 | 說明 | 需登入 |
| --- | --- | --- | --- |
| GET | `/api/health` | 健康檢查 | |
| POST | `/api/auth/register` | 註冊 | |
| POST | `/api/auth/login` | 登入 | |
| GET | `/api/auth/me` | 取得自己資料 | ✓ |
| PATCH | `/api/auth/me` | 更新暱稱 / 簡介 / 頭像 | ✓ |
| GET | `/api/posts` | 瀑布流（支援 `category`、`q`、`before`、`author`） | |
| GET | `/api/posts/:id` | 貼文詳情（會員專屬對非會員上鎖） | |
| POST | `/api/posts` | 發佈貼文 | ✓ |
| DELETE | `/api/posts/:id` | 刪除自己的貼文 | ✓ |
| POST | `/api/posts/:id/like` | 按讚 / 取消 | ✓ |
| POST | `/api/posts/:id/favorite` | 收藏 / 取消 | ✓ |
| GET | `/api/posts/favorites/mine` | 我的收藏 | ✓ |
| GET | `/api/posts/:id/comments` | 留言列表 | |
| POST | `/api/posts/:id/comments` | 新增留言 | ✓ |
| GET | `/api/users/:idOrHandle` | 使用者主頁 | |
| POST | `/api/users/:id/follow` | 追蹤 / 取消 | ✓ |
| GET | `/api/membership/plans` | 會員方案 | |
| POST | `/api/membership/subscribe` | 訂閱 / 續訂（模擬付款） | ✓ |
| POST | `/api/upload` | 上傳圖片（multipart，最多 9 張） | ✓ |

認證方式：登入後取得 `token`，之後帶 `Authorization: Bearer <token>`。

## 會員制

使用者有三種等級：`free` / `vip` / `svip`，`tier_expires_at` 到期後自動視為 `free`。標記 `memberOnly` 的貼文，非有效會員只會拿到標題與封面，內文為空並帶 `locked: true`，前端引導升級。
