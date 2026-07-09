const { db } = require('./db')

// 會員等級是否仍有效（過期則視為 free）
function effectiveTier(user) {
  if (!user) return 'free'
  if (user.tier === 'free') return 'free'
  if (user.tier_expires_at && user.tier_expires_at < Date.now()) return 'free'
  return user.tier
}

function publicUser(user) {
  if (!user) return null
  const followers = db
    .prepare('SELECT COUNT(*) AS n FROM follows WHERE followee_id = ?')
    .get(user.id).n
  const following = db
    .prepare('SELECT COUNT(*) AS n FROM follows WHERE follower_id = ?')
    .get(user.id).n
  const posts = db.prepare('SELECT COUNT(*) AS n FROM posts WHERE author_id = ?').get(user.id).n
  return {
    id: user.id,
    handle: user.handle,
    nickname: user.nickname,
    avatar: user.avatar,
    bio: user.bio,
    tier: effectiveTier(user),
    tierExpiresAt: user.tier_expires_at || null,
    stats: { followers, following, posts },
    createdAt: user.created_at,
  }
}

function serializePost(post, viewerId) {
  const author = db.prepare('SELECT * FROM users WHERE id = ?').get(post.author_id)
  const likes = db.prepare('SELECT COUNT(*) AS n FROM likes WHERE post_id = ?').get(post.id).n
  const favorites = db
    .prepare('SELECT COUNT(*) AS n FROM favorites WHERE post_id = ?')
    .get(post.id).n
  const comments = db.prepare('SELECT COUNT(*) AS n FROM comments WHERE post_id = ?').get(post.id).n

  let liked = false
  let favorited = false
  if (viewerId) {
    liked = !!db.prepare('SELECT 1 FROM likes WHERE post_id = ? AND user_id = ?').get(post.id, viewerId)
    favorited = !!db
      .prepare('SELECT 1 FROM favorites WHERE post_id = ? AND user_id = ?')
      .get(post.id, viewerId)
  }

  const memberOnly = !!post.member_only
  const viewer = viewerId ? db.prepare('SELECT * FROM users WHERE id = ?').get(viewerId) : null
  const locked = memberOnly && effectiveTier(viewer) === 'free'

  return {
    id: post.id,
    title: post.title,
    body: locked ? '' : post.body,
    images: JSON.parse(post.images || '[]'),
    tags: JSON.parse(post.tags || '[]'),
    category: post.category,
    memberOnly,
    locked, // true = 需升級會員才能看內文
    createdAt: post.created_at,
    author: publicUser(author),
    counts: { likes, favorites, comments },
    liked,
    favorited,
  }
}

module.exports = { publicUser, serializePost, effectiveTier }
