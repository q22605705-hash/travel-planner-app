import { useState } from 'react'
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Pressable,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native'

import { colors, radius } from '../theme'
import { useAuth } from '../context/AuthContext'

export default function AuthScreen({ navigation }) {
  const { login, register } = useAuth()
  const [mode, setMode] = useState('login') // login | register
  const [handle, setHandle] = useState('')
  const [nickname, setNickname] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async () => {
    if (!handle.trim() || !password) {
      return Alert.alert('提醒', '請填寫帳號與密碼')
    }
    setBusy(true)
    try {
      if (mode === 'login') {
        await login(handle.trim(), password)
      } else {
        await register(handle.trim(), nickname.trim() || handle.trim(), password)
      }
      navigation.goBack()
    } catch (e) {
      Alert.alert(mode === 'login' ? '登入失敗' : '註冊失敗', e.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Text style={styles.brand}>大藍本</Text>
        <Text style={styles.slogan}>分享你的藍色生活</Text>

        <View style={styles.switcher}>
          <Pressable style={[styles.switchBtn, mode === 'login' && styles.switchActive]} onPress={() => setMode('login')}>
            <Text style={[styles.switchText, mode === 'login' && styles.switchTextActive]}>登入</Text>
          </Pressable>
          <Pressable style={[styles.switchBtn, mode === 'register' && styles.switchActive]} onPress={() => setMode('register')}>
            <Text style={[styles.switchText, mode === 'register' && styles.switchTextActive]}>註冊</Text>
          </Pressable>
        </View>

        <TextInput
          style={styles.input}
          placeholder="帳號（英數 3-20 字）"
          placeholderTextColor={colors.textFaint}
          autoCapitalize="none"
          value={handle}
          onChangeText={setHandle}
        />
        {mode === 'register' && (
          <TextInput
            style={styles.input}
            placeholder="暱稱（顯示名稱）"
            placeholderTextColor={colors.textFaint}
            value={nickname}
            onChangeText={setNickname}
          />
        )}
        <TextInput
          style={styles.input}
          placeholder="密碼（至少 6 字）"
          placeholderTextColor={colors.textFaint}
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />

        <Pressable style={styles.submit} onPress={submit} disabled={busy}>
          {busy ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitText}>{mode === 'login' ? '登入' : '註冊並登入'}</Text>}
        </Pressable>

        <Text style={styles.demo}>示範帳號：coco / password（也可用 bluebook、chef_lin…）</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.bg },
  container: { padding: 24, paddingTop: 40, gap: 14 },
  brand: { fontSize: 34, fontWeight: '900', color: colors.brand, textAlign: 'center', letterSpacing: 2 },
  slogan: { fontSize: 14, color: colors.textSoft, textAlign: 'center', marginBottom: 10 },
  switcher: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: 4,
    marginBottom: 6,
  },
  switchBtn: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: radius.sm },
  switchActive: { backgroundColor: colors.bg, shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 4, elevation: 1 },
  switchText: { fontSize: 15, color: colors.textSoft },
  switchTextActive: { color: colors.brand, fontWeight: '800' },
  input: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    paddingHorizontal: 16,
    height: 50,
    fontSize: 15,
    color: colors.text,
  },
  submit: {
    marginTop: 10,
    backgroundColor: colors.brand,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitText: { color: '#fff', fontSize: 16, fontWeight: '800' },
  demo: { fontSize: 12, color: colors.textFaint, textAlign: 'center', marginTop: 6 },
})
