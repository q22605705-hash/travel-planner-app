const express = require('express')
const { nanoid } = require('nanoid')
const { db } = require('../db')
const { hashPassword, verifyPassword, signToken, requireAuth } = require('../auth')
const { publicUser } = require('../serializers')

const router = express.Router()

const HANDLE_RE = /^[a-zA-Z0-9_]{3,20}$/

// 註冊
router.post('/register', (req, res) => {
  const { handle, nickname, password } = req.body || {}
  if (!HANDLE_RE.test(handle || '')) {
    return res.status(400).json({ error: '帳號需為 3-20 字英數或底線' })
  }
  if (!password || password.length < 6) {
    return res.status(400).json({ error: '密碼至少 6 個字' })
  }
  const exists = db.prepare('SELECT 1 FROM users WHERE handle = ?').get(handle)
  if (exists) return res.status(409).json({ error: '這個帳號已被使用' })

  const user = {
    id: nanoid(),
    handle,
    nickname: (nickname || handle).slice(0, 30),
    password_hash: hashPassword(password),
    avatar: `https://api.dicebear.com/7.x/thumbs/png?seed=${encodeURIComponent(handle)}`,
    bio: '',
    tier: 'free',
    tier_expires_at: null,
    created_at: Date.now(),
  }
  db.prepare(
    `INSERT INTO users (id, handle, nickname, password_hash, avatar, bio, tier, tier_expires_at, created_at)
     VALUES (@id, @handle, @nickname, @password_hash, @avatar, @bio, @tier, @tier_expires_at, @created_at)`,
  ).run(user)

  res.status(201).json({ token: signToken(user), user: publicUser(user) })
})

// 登入
router.post('/login', (req, res) => {
  const { handle, password } = req.body || {}
  const user = db.prepare('SELECT * FROM users WHERE handle = ?').get(handle)
  if (!user || !verifyPassword(password || '', user.password_hash)) {
    return res.status(401).json({ error: '帳號或密碼錯誤' })
  }
  res.json({ token: signToken(user), user: publicUser(user) })
})

// 取得自己的資料
router.get('/me', requireAuth, (req, res) => {
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.userId)
  if (!user) return res.status(404).json({ error: '使用者不存在' })
  res.json({ user: publicUser(user) })
})

// 更新個人資料
router.patch('/me', requireAuth, (req, res) => {
  const { nickname, bio, avatar } = req.body || {}
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.userId)
  if (!user) return res.status(404).json({ error: '使用者不存在' })
  db.prepare('UPDATE users SET nickname = ?, bio = ?, avatar = ? WHERE id = ?').run(
    (nickname ?? user.nickname).slice(0, 30),
    (bio ?? user.bio).slice(0, 200),
    avatar ?? user.avatar,
    user.id,
  )
  const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(req.userId)
  res.json({ user: publicUser(updated) })
})

module.exports = router
