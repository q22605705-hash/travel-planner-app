const express = require('express')
const { nanoid } = require('nanoid')
const { db } = require('../db')
const { requireAuth, optionalAuth } = require('../auth')
const { serializePost } = require('../serializers')

const router = express.Router()

// 瀑布流首頁 / 分類 / 搜尋
router.get('/', optionalAuth, (req, res) => {
  const { category, q, author } = req.query
  const limit = Math.min(parseInt(req.query.limit, 10) || 20, 50)
  const before = parseInt(req.query.before, 10) || Date.now() + 1

  const where = ['created_at < ?']
  const params = [before]
  if (category && category !== '推薦') {
    where.push('category = ?')
    params.push(category)
  }
  if (author) {
    where.push('author_id = ?')
    params.push(author)
  }
  if (q) {
    where.push('(title LIKE ? OR body LIKE ? OR tags LIKE ?)')
    const like = `%${q}%`
    params.push(like, like, like)
  }

  const rows = db
    .prepare(
      `SELECT * FROM posts WHERE ${where.join(' AND ')} ORDER BY created_at DESC LIMIT ?`,
    )
    .all(...params, limit)

  const items = rows.map((p) => serializePost(p, req.userId))
  const nextCursor = rows.length === limit ? rows[rows.length - 1].created_at : null
  res.json({ items, nextCursor })
})

// 我收藏的貼文
router.get('/favorites/mine', requireAuth, (req, res) => {
  const rows = db
    .prepare(
      `SELECT p.* FROM favorites f JOIN posts p ON p.id = f.post_id
       WHERE f.user_id = ? ORDER BY f.created_at DESC`,
    )
    .all(req.userId)
  res.json({ items: rows.map((p) => serializePost(p, req.userId)) })
})

// 貼文詳情
router.get('/:id', optionalAuth, (req, res) => {
  const post = db.prepare('SELECT * FROM posts WHERE id = ?').get(req.params.id)
  if (!post) return res.status(404).json({ error: '貼文不存在' })
  res.json({ post: serializePost(post, req.userId) })
})

// 發佈貼文
router.post('/', requireAuth, (req, res) => {
  const { title, body, images, tags, category, memberOnly } = req.body || {}
  if (!title || !title.trim()) return res.status(400).json({ error: '請填標題' })
  const imgs = Array.isArray(images) ? images.slice(0, 9) : []
  if (imgs.length === 0) return res.status(400).json({ error: '請至少加入一張圖片' })

  const post = {
    id: nanoid(),
    author_id: req.userId,
    title: title.trim().slice(0, 60),
    body: (body || '').slice(0, 3000),
    images: JSON.stringify(imgs),
    tags: JSON.stringify(Array.isArray(tags) ? tags.slice(0, 10) : []),
    category: category || '推薦',
    member_only: memberOnly ? 1 : 0,
    created_at: Date.now(),
  }
  db.prepare(
    `INSERT INTO posts (id, author_id, title, body, images, tags, category, member_only, created_at)
     VALUES (@id, @author_id, @title, @body, @images, @tags, @category, @member_only, @created_at)`,
  ).run(post)
  res.status(201).json({ post: serializePost(post, req.userId) })
})

// 刪除自己的貼文
router.delete('/:id', requireAuth, (req, res) => {
  const post = db.prepare('SELECT * FROM posts WHERE id = ?').get(req.params.id)
  if (!post) return res.status(404).json({ error: '貼文不存在' })
  if (post.author_id !== req.userId) return res.status(403).json({ error: '只能刪除自己的貼文' })
  db.prepare('DELETE FROM posts WHERE id = ?').run(post.id)
  res.json({ ok: true })
})

// 按讚 / 取消讚
router.post('/:id/like', requireAuth, (req, res) => {
  const post = db.prepare('SELECT id FROM posts WHERE id = ?').get(req.params.id)
  if (!post) return res.status(404).json({ error: '貼文不存在' })
  const existing = db
    .prepare('SELECT 1 FROM likes WHERE post_id = ? AND user_id = ?')
    .get(post.id, req.userId)
  if (existing) {
    db.prepare('DELETE FROM likes WHERE post_id = ? AND user_id = ?').run(post.id, req.userId)
  } else {
    db.prepare('INSERT INTO likes (user_id, post_id, created_at) VALUES (?, ?, ?)').run(
      req.userId,
      post.id,
      Date.now(),
    )
  }
  res.json({ post: serializePost(db.prepare('SELECT * FROM posts WHERE id = ?').get(post.id), req.userId) })
})

// 收藏 / 取消收藏
router.post('/:id/favorite', requireAuth, (req, res) => {
  const post = db.prepare('SELECT id FROM posts WHERE id = ?').get(req.params.id)
  if (!post) return res.status(404).json({ error: '貼文不存在' })
  const existing = db
    .prepare('SELECT 1 FROM favorites WHERE post_id = ? AND user_id = ?')
    .get(post.id, req.userId)
  if (existing) {
    db.prepare('DELETE FROM favorites WHERE post_id = ? AND user_id = ?').run(post.id, req.userId)
  } else {
    db.prepare('INSERT INTO favorites (user_id, post_id, created_at) VALUES (?, ?, ?)').run(
      req.userId,
      post.id,
      Date.now(),
    )
  }
  res.json({ post: serializePost(db.prepare('SELECT * FROM posts WHERE id = ?').get(post.id), req.userId) })
})

// 留言列表
router.get('/:id/comments', optionalAuth, (req, res) => {
  const rows = db
    .prepare(
      `SELECT c.*, u.nickname, u.avatar, u.handle FROM comments c
       JOIN users u ON u.id = c.author_id
       WHERE c.post_id = ? ORDER BY c.created_at ASC`,
    )
    .all(req.params.id)
  const items = rows.map((c) => ({
    id: c.id,
    body: c.body,
    createdAt: c.created_at,
    author: { id: c.author_id, nickname: c.nickname, avatar: c.avatar, handle: c.handle },
  }))
  res.json({ items })
})

// 新增留言
router.post('/:id/comments', requireAuth, (req, res) => {
  const post = db.prepare('SELECT id FROM posts WHERE id = ?').get(req.params.id)
  if (!post) return res.status(404).json({ error: '貼文不存在' })
  const body = (req.body?.body || '').trim()
  if (!body) return res.status(400).json({ error: '留言不能空白' })
  const comment = {
    id: nanoid(),
    post_id: post.id,
    author_id: req.userId,
    body: body.slice(0, 500),
    created_at: Date.now(),
  }
  db.prepare(
    'INSERT INTO comments (id, post_id, author_id, body, created_at) VALUES (@id, @post_id, @author_id, @body, @created_at)',
  ).run(comment)
  const u = db.prepare('SELECT nickname, avatar, handle FROM users WHERE id = ?').get(req.userId)
  res.status(201).json({
    comment: {
      id: comment.id,
      body: comment.body,
      createdAt: comment.created_at,
      author: { id: req.userId, ...u },
    },
  })
})

module.exports = router
