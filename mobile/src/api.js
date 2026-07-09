import Constants from 'expo-constants'

// API 位置：優先讀 app.json 的 extra.apiBase。
// 實機測試時請把 app.json 的 apiBase 改成你電腦的區網 IP（例如 http://192.168.1.23:4000）。
export const API_BASE =
  Constants.expoConfig?.extra?.apiBase ||
  Constants.manifest?.extra?.apiBase ||
  'http://localhost:4000'

let authToken = null
export function setAuthToken(token) {
  authToken = token
}

async function request(path, { method = 'GET', body, headers, isForm } = {}) {
  const opts = { method, headers: { ...(headers || {}) } }
  if (authToken) opts.headers.Authorization = `Bearer ${authToken}`
  if (body != null) {
    if (isForm) {
      opts.body = body // FormData
    } else {
      opts.headers['Content-Type'] = 'application/json'
      opts.body = JSON.stringify(body)
    }
  }
  let res
  try {
    res = await fetch(`${API_BASE}${path}`, opts)
  } catch {
    throw new Error(`無法連線到伺服器（${API_BASE}），請確認後端已啟動且 IP 正確`)
  }
  const text = await res.text()
  const data = text ? JSON.parse(text) : {}
  if (!res.ok) throw new Error(data.error || `請求失敗（${res.status}）`)
  return data
}

export const api = {
  // 認證
  register: (payload) => request('/api/auth/register', { method: 'POST', body: payload }),
  login: (payload) => request('/api/auth/login', { method: 'POST', body: payload }),
  me: () => request('/api/auth/me'),
  updateMe: (payload) => request('/api/auth/me', { method: 'PATCH', body: payload }),

  // 貼文
  feed: ({ category, q, before, author } = {}) => {
    const params = new URLSearchParams()
    if (category) params.set('category', category)
    if (q) params.set('q', q)
    if (before) params.set('before', before)
    if (author) params.set('author', author)
    return request(`/api/posts?${params.toString()}`)
  },
  post: (id) => request(`/api/posts/${id}`),
  createPost: (payload) => request('/api/posts', { method: 'POST', body: payload }),
  deletePost: (id) => request(`/api/posts/${id}`, { method: 'DELETE' }),
  toggleLike: (id) => request(`/api/posts/${id}/like`, { method: 'POST' }),
  toggleFavorite: (id) => request(`/api/posts/${id}/favorite`, { method: 'POST' }),
  myFavorites: () => request('/api/posts/favorites/mine'),
  comments: (id) => request(`/api/posts/${id}/comments`),
  addComment: (id, bodyText) =>
    request(`/api/posts/${id}/comments`, { method: 'POST', body: { body: bodyText } }),

  // 使用者
  profile: (idOrHandle) => request(`/api/users/${idOrHandle}`),
  toggleFollow: (id) => request(`/api/users/${id}/follow`, { method: 'POST' }),

  // 會員
  plans: () => request('/api/membership/plans'),
  subscribe: (planId) => request('/api/membership/subscribe', { method: 'POST', body: { planId } }),

  // 上傳圖片
  upload: (formData) => request('/api/upload', { method: 'POST', body: formData, isForm: true }),
}
