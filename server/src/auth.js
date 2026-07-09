const jwt = require('jsonwebtoken')
const bcrypt = require('bcryptjs')

const JWT_SECRET = process.env.JWT_SECRET || 'dalanben-dev-secret-change-me'
const TOKEN_TTL = '30d'

function hashPassword(plain) {
  return bcrypt.hashSync(plain, 10)
}

function verifyPassword(plain, hash) {
  return bcrypt.compareSync(plain, hash)
}

function signToken(user) {
  return jwt.sign({ uid: user.id, handle: user.handle }, JWT_SECRET, { expiresIn: TOKEN_TTL })
}

// 必須登入
function requireAuth(req, res, next) {
  const token = extractToken(req)
  if (!token) return res.status(401).json({ error: '需要登入' })
  try {
    req.userId = jwt.verify(token, JWT_SECRET).uid
    next()
  } catch {
    res.status(401).json({ error: '登入已失效，請重新登入' })
  }
}

// 可有可無登入（有 token 就解析，沒有也放行）
function optionalAuth(req, _res, next) {
  const token = extractToken(req)
  if (token) {
    try {
      req.userId = jwt.verify(token, JWT_SECRET).uid
    } catch {
      /* 忽略無效 token */
    }
  }
  next()
}

function extractToken(req) {
  const header = req.headers.authorization || ''
  return header.startsWith('Bearer ') ? header.slice(7) : null
}

module.exports = { hashPassword, verifyPassword, signToken, requireAuth, optionalAuth }
