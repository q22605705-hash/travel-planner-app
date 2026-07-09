// 種子資料：建立示範會員與貼文，方便一開 App 就有內容
const { nanoid } = require('nanoid')
const { db } = require('./db')
const { hashPassword } = require('./auth')

const now = Date.now()
const DAY = 24 * 60 * 60 * 1000

function img(seed, w = 640, h = 800) {
  return `https://picsum.photos/seed/${encodeURIComponent(seed)}/${w}/${h}`
}

const users = [
  { handle: 'bluebook', nickname: '大藍本官方', tier: 'svip', bio: '歡迎來到大藍本，分享你的藍色生活。' },
  { handle: 'coco', nickname: '可可旅遊日記', tier: 'vip', bio: '走遍世界的女孩 ✈️' },
  { handle: 'chef_lin', nickname: '林大廚', tier: 'free', bio: '家常菜 / 烘焙 / 深夜食堂' },
  { handle: 'fitgirl', nickname: '健身女孩 Amy', tier: 'vip', bio: '一起變強壯 💪' },
  { handle: 'techboy', nickname: '科技宅阿哲', tier: 'free', bio: '3C 開箱 / 效率工具控' },
]

const posts = [
  { author: 'coco', title: '京都三天兩夜這樣走最順', category: '旅遊', tags: ['京都', '日本', '自由行'], imgs: ['kyoto1', 'kyoto2', 'kyoto3'], body: '第一天先去清水寺與二年坂，穿和服拍照超美。第二天嵐山竹林＋渡月橋，第三天伏見稻荷千本鳥居。交通建議買一日券。', memberOnly: 0 },
  { author: 'chef_lin', title: '30 分鐘上桌的番茄牛肉麵', category: '美食', tags: ['料理', '晚餐', '牛肉麵'], imgs: ['beef1', 'beef2'], body: '關鍵是先把番茄炒到出沙，湯頭才會濃。牛腩先汆燙去血水，燉煮 20 分鐘就很入味。', memberOnly: 0 },
  { author: 'fitgirl', title: '在家徒手練核心的 7 個動作', category: '運動', tags: ['健身', '核心', '居家運動'], imgs: ['fit1', 'fit2'], body: '棒式、登山者、死蟲、捲腹…每個動作 40 秒休息 20 秒，兩輪就很有感。', memberOnly: 1 },
  { author: 'techboy', title: 'iPhone 攝影構圖 5 個小技巧', category: '攝影', tags: ['攝影', '手機拍照', '構圖'], imgs: ['photo1', 'photo2'], body: '善用三分法格線、找前景、等光線。最重要的是多拍多刪。', memberOnly: 0 },
  { author: 'coco', title: '峇里島網美咖啡廳清單', category: '旅遊', tags: ['峇里島', '咖啡廳', '打卡'], imgs: ['bali1', 'bali2', 'bali3'], body: '這幾間的叢林景觀早午餐真的絕，記得先訂位。會員版附上完整地圖與預算表。', memberOnly: 1 },
  { author: 'chef_lin', title: '免烤箱！電鍋就能做的乳酪蛋糕', category: '美食', tags: ['甜點', '烘焙', '電鍋'], imgs: ['cake1', 'cake2'], body: '只要奶油乳酪、蛋、糖與少許檸檬汁，電鍋蒸出來綿密不失敗。', memberOnly: 0 },
  { author: 'fitgirl', title: '增肌期我的一天吃什麼', category: '生活', tags: ['飲食', '增肌', '備餐'], imgs: ['meal1', 'meal2'], body: '早餐燕麥＋蛋白，午餐雞胸糙米，加餐希臘優格，晚餐鮭魚。一天約 130g 蛋白質。', memberOnly: 0 },
  { author: 'techboy', title: '我桌面上的 6 個效率好物', category: '生活', tags: ['開箱', '生產力', '好物'], imgs: ['desk1', 'desk2'], body: '機械鍵盤、螢幕掛燈、無線充、降噪耳機…每天都會用到的才推薦。', memberOnly: 0 },
  { author: 'bluebook', title: '大藍本使用指南：如何被更多人看到', category: '推薦', tags: ['教學', '官方'], imgs: ['guide1'], body: '封面清晰、標題具體、善用標籤。加入會員可解鎖專屬曝光。', memberOnly: 0 },
]

const seed = db.transaction(() => {
  // 清空重建（僅示範用）
  db.exec('DELETE FROM comments; DELETE FROM favorites; DELETE FROM likes; DELETE FROM follows; DELETE FROM posts; DELETE FROM users;')

  const userIds = {}
  users.forEach((u, i) => {
    const id = nanoid()
    userIds[u.handle] = id
    db.prepare(
      `INSERT INTO users (id, handle, nickname, password_hash, avatar, bio, tier, tier_expires_at, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    ).run(
      id,
      u.handle,
      u.nickname,
      hashPassword('password'),
      `https://api.dicebear.com/7.x/thumbs/png?seed=${u.handle}`,
      u.bio,
      u.tier,
      u.tier === 'free' ? null : now + 300 * DAY,
      now - (users.length - i) * DAY,
    )
  })

  const postIds = []
  posts.forEach((p, i) => {
    const id = nanoid()
    postIds.push({ id, author: userIds[p.author] })
    db.prepare(
      `INSERT INTO posts (id, author_id, title, body, images, tags, category, member_only, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    ).run(
      id,
      userIds[p.author],
      p.title,
      p.body,
      JSON.stringify(p.imgs.map((s) => img(s))),
      JSON.stringify(p.tags),
      p.category,
      p.memberOnly,
      now - i * (DAY / 3),
    )
  })

  // 隨機一些讚 / 收藏 / 追蹤
  const allUserIds = Object.values(userIds)
  postIds.forEach((post, idx) => {
    allUserIds.forEach((uid, j) => {
      if ((idx + j) % 2 === 0 && uid !== post.author) {
        db.prepare('INSERT OR IGNORE INTO likes (user_id, post_id, created_at) VALUES (?, ?, ?)').run(uid, post.id, now)
      }
      if ((idx + j) % 3 === 0 && uid !== post.author) {
        db.prepare('INSERT OR IGNORE INTO favorites (user_id, post_id, created_at) VALUES (?, ?, ?)').run(uid, post.id, now)
      }
    })
  })
  allUserIds.forEach((a, i) => {
    allUserIds.forEach((b, j) => {
      if (i !== j && (i + j) % 2 === 0) {
        db.prepare('INSERT OR IGNORE INTO follows (follower_id, followee_id, created_at) VALUES (?, ?, ?)').run(a, b, now)
      }
    })
  })

  // 幾則留言
  const commentSamples = ['太實用了，收藏！', '請問預算大概多少？', '照片好美 😍', '已跟著做，成功！', '推推～']
  postIds.slice(0, 5).forEach((post, i) => {
    db.prepare('INSERT INTO comments (id, post_id, author_id, body, created_at) VALUES (?, ?, ?, ?, ?)').run(
      nanoid(),
      post.id,
      allUserIds[(i + 1) % allUserIds.length],
      commentSamples[i % commentSamples.length],
      now - i * 3600 * 1000,
    )
  })
})

seed()
console.log('種子資料建立完成。示範帳號： bluebook / coco / chef_lin / fitgirl / techboy（密碼皆為 password）')
