import { Platform } from 'react-native'
import * as SecureStore from 'expo-secure-store'

// 跨平台儲存：原生用 expo-secure-store，瀏覽器（Expo Web）用 localStorage。
// 這樣同一份程式碼在手機與電腦瀏覽器都能保存登入狀態。
export const storage = {
  async getItem(key) {
    if (Platform.OS === 'web') {
      try {
        return globalThis.localStorage?.getItem(key) ?? null
      } catch {
        return null
      }
    }
    return SecureStore.getItemAsync(key)
  },
  async setItem(key, value) {
    if (Platform.OS === 'web') {
      try {
        globalThis.localStorage?.setItem(key, value)
      } catch {
        /* ignore */
      }
      return
    }
    return SecureStore.setItemAsync(key, value)
  },
  async removeItem(key) {
    if (Platform.OS === 'web') {
      try {
        globalThis.localStorage?.removeItem(key)
      } catch {
        /* ignore */
      }
      return
    }
    return SecureStore.deleteItemAsync(key)
  },
}
