import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import * as SecureStore from 'expo-secure-store'
import { api, setAuthToken } from '../api'

const AuthContext = createContext(null)
const TOKEN_KEY = 'dalanben_token'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  // 開 App 時還原登入狀態
  useEffect(() => {
    ;(async () => {
      try {
        const token = await SecureStore.getItemAsync(TOKEN_KEY)
        if (token) {
          setAuthToken(token)
          const { user: me } = await api.me()
          setUser(me)
        }
      } catch {
        await SecureStore.deleteItemAsync(TOKEN_KEY)
        setAuthToken(null)
      } finally {
        setLoading(false)
      }
    })()
  }, [])

  const persist = useCallback(async (token, me) => {
    await SecureStore.setItemAsync(TOKEN_KEY, token)
    setAuthToken(token)
    setUser(me)
  }, [])

  const login = useCallback(
    async (handle, password) => {
      const { token, user: me } = await api.login({ handle, password })
      await persist(token, me)
    },
    [persist],
  )

  const register = useCallback(
    async (handle, nickname, password) => {
      const { token, user: me } = await api.register({ handle, nickname, password })
      await persist(token, me)
    },
    [persist],
  )

  const logout = useCallback(async () => {
    await SecureStore.deleteItemAsync(TOKEN_KEY)
    setAuthToken(null)
    setUser(null)
  }, [])

  // 供訂閱會員、編輯資料後更新本地使用者
  const refreshUser = useCallback(async () => {
    try {
      const { user: me } = await api.me()
      setUser(me)
      return me
    } catch {
      return null
    }
  }, [])

  return (
    <AuthContext.Provider
      value={{ user, setUser, loading, login, register, logout, refreshUser, isLoggedIn: !!user }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth 必須在 AuthProvider 內使用')
  return ctx
}
