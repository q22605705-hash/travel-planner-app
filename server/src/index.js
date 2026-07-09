const express = require('express')
const cors = require('cors')
const { UPLOAD_DIR } = require('./db')

const app = express()
app.use(cors())
app.use(express.json({ limit: '1mb' }))

// 靜態圖片
app.use('/uploads', express.static(UPLOAD_DIR))

app.get('/api/health', (_req, res) => res.json({ ok: true, app: '大藍本', ts: Date.now() }))

app.use('/api/auth', require('./routes/auth'))
app.use('/api/posts', require('./routes/posts'))
app.use('/api/users', require('./routes/users'))
app.use('/api/membership', require('./routes/membership'))
app.use('/api/upload', require('./routes/upload'))

// 統一錯誤處理
app.use((err, _req, res, _next) => {
  console.error(err)
  res.status(err.status || 500).json({ error: err.message || '伺服器錯誤' })
})

const PORT = process.env.PORT || 4000
app.listen(PORT, '0.0.0.0', () => {
  console.log(`大藍本 API 執行中： http://0.0.0.0:${PORT}`)
})
