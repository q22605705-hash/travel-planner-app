const express = require('express')
const path = require('path')
const multer = require('multer')
const { nanoid } = require('nanoid')
const { UPLOAD_DIR } = require('../db')
const { requireAuth } = require('../auth')

const router = express.Router()

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
  filename: (_req, file, cb) => {
    const ext = (path.extname(file.originalname || '') || '.jpg').toLowerCase()
    cb(null, `${Date.now()}-${nanoid(8)}${ext}`)
  },
})

const upload = multer({
  storage,
  limits: { fileSize: 8 * 1024 * 1024 }, // 8MB
  fileFilter: (_req, file, cb) => {
    if (/^image\//.test(file.mimetype)) cb(null, true)
    else cb(new Error('只接受圖片檔'))
  },
})

// 一次最多 9 張，回傳可存取的 URL
router.post('/', requireAuth, upload.array('images', 9), (req, res) => {
  const base = `${req.protocol}://${req.get('host')}`
  const urls = (req.files || []).map((f) => `${base}/uploads/${f.filename}`)
  res.status(201).json({ urls })
})

module.exports = router
