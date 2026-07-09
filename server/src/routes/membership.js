const express = require('express')
const { db } = require('../db')
const { requireAuth } = require('../auth')
const { publicUser } = require('../serializers')

const router = express.Router()

// 會員方案（會員制核心）
const PLANS = {
  vip: {
    id: 'vip',
    name: '藍鑽 VIP',
    tier: 'vip',
    price: 90,
    months: 1,
    perks: ['解鎖會員專屬貼文', '專屬 VIP 徽章', '無廣告瀏覽'],
  },
  vip_year: {
    id: 'vip_year',
    name: '藍鑽 VIP 年繳',
    tier: 'vip',
    price: 880,
    months: 12,
    perks: ['解鎖會員專屬貼文', '專屬 VIP 徽章', '無廣告瀏覽', '年繳省 18%'],
  },
  svip: {
    id: 'svip',
    name: '藍鑽 SVIP',
    tier: 'svip',
    price: 220,
    months: 1,
    perks: ['VIP 全部權益', '專屬 SVIP 徽章', '發文優先曝光', '搶先體驗新功能'],
  },
}

router.get('/plans', (_req, res) => {
  res.json({ plans: Object.values(PLANS) })
})

// 訂閱 / 續訂（示範用，模擬付款成功）
router.post('/subscribe', requireAuth, (req, res) => {
  const plan = PLANS[req.body?.planId]
  if (!plan) return res.status(400).json({ error: '方案不存在' })

  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.userId)
  // 若同等級仍有效則續期疊加，否則從現在起算
  const base =
    user.tier === plan.tier && user.tier_expires_at && user.tier_expires_at > Date.now()
      ? user.tier_expires_at
      : Date.now()
  const expires = base + plan.months * 30 * 24 * 60 * 60 * 1000

  db.prepare('UPDATE users SET tier = ?, tier_expires_at = ? WHERE id = ?').run(
    plan.tier,
    expires,
    user.id,
  )
  const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(user.id)
  res.json({ user: publicUser(updated), plan: plan.id, expiresAt: expires })
})

module.exports = router
