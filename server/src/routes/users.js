const express = require('express')
const { db } = require('../db')
const { requireAuth, optionalAuth } = require('../auth')
const { publicUser, serializePost } = require('../serializers')

const router = express.Router()

// 使用者主頁（可用 id 或 handle）
router.get('/:idOrHandle', optionalAuth, (req, res) => {
  const key = req.params.idOrHandle
  const user =
    db.prepare('SELECT * FROM users WHERE id = ?').get(key) ||
    db.prepare('SELECT * FROM users WHERE handle = ?').get(key)
  if (!user) return res.status(404).json({ error: '使用者不存在' })

  const posts = db
    .prepare('SELECT * FROM posts WHERE author_id = ? ORDER BY created_at DESC LIMIT 50')
    .all(user.id)
  let isFollowing = false
  if (req.userId) {
    isFollowing = !!db
      .prepare('SELECT 1 FROM follows WHERE follower_id = ? AND followee_id = ?')
      .get(req.userId, user.id)
  }
  res.json({
    user: publicUser(user),
    isFollowing,
    isSelf: req.userId === user.id,
    posts: posts.map((p) => serializePost(p, req.userId)),
  })
})

// 追蹤 / 取消追蹤
router.post('/:id/follow', requireAuth, (req, res) => {
  const target = db.prepare('SELECT id FROM users WHERE id = ?').get(req.params.id)
  if (!target) return res.status(404).json({ error: '使用者不存在' })
  if (target.id === req.userId) return res.status(400).json({ error: '不能追蹤自己' })
  const existing = db
    .prepare('SELECT 1 FROM follows WHERE follower_id = ? AND followee_id = ?')
    .get(req.userId, target.id)
  if (existing) {
    db.prepare('DELETE FROM follows WHERE follower_id = ? AND followee_id = ?').run(
      req.userId,
      target.id,
    )
  } else {
    db.prepare(
      'INSERT INTO follows (follower_id, followee_id, created_at) VALUES (?, ?, ?)',
    ).run(req.userId, target.id, Date.now())
  }
  res.json({ isFollowing: !existing })
})

module.exports = router
