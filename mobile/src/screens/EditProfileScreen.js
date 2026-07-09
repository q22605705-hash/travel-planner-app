import { useState } from 'react'
import { View, Text, TextInput, StyleSheet, Pressable, Alert, ActivityIndicator, Image } from 'react-native'

import { api } from '../api'
import { colors, radius } from '../theme'
import { useAuth } from '../context/AuthContext'

export default function EditProfileScreen({ navigation }) {
  const { user, setUser } = useAuth()
  const [nickname, setNickname] = useState(user?.nickname || '')
  const [bio, setBio] = useState(user?.bio || '')
  const [busy, setBusy] = useState(false)

  const save = async () => {
    if (!nickname.trim()) return Alert.alert('提醒', '暱稱不能空白')
    setBusy(true)
    try {
      const { user: updated } = await api.updateMe({ nickname: nickname.trim(), bio: bio.trim() })
      setUser(updated)
      navigation.goBack()
    } catch (e) {
      Alert.alert('儲存失敗', e.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <View style={styles.container}>
      <View style={styles.avatarRow}>
        <Image source={{ uri: user?.avatar }} style={styles.avatar} />
        <Text style={styles.handle}>@{user?.handle}</Text>
      </View>

      <Text style={styles.label}>暱稱</Text>
      <TextInput style={styles.input} value={nickname} onChangeText={setNickname} maxLength={30} placeholder="暱稱" placeholderTextColor={colors.textFaint} />

      <Text style={styles.label}>簡介</Text>
      <TextInput
        style={[styles.input, styles.bio]}
        value={bio}
        onChangeText={setBio}
        maxLength={200}
        multiline
        placeholder="介紹一下自己吧"
        placeholderTextColor={colors.textFaint}
      />

      <Pressable style={styles.save} onPress={save} disabled={busy}>
        {busy ? <ActivityIndicator color="#fff" /> : <Text style={styles.saveText}>儲存</Text>}
      </Pressable>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg, padding: 20, gap: 8 },
  avatarRow: { alignItems: 'center', gap: 8, marginBottom: 12 },
  avatar: { width: 72, height: 72, borderRadius: 36, backgroundColor: colors.surface },
  handle: { fontSize: 13, color: colors.textFaint },
  label: { fontSize: 14, fontWeight: '700', color: colors.text, marginTop: 8 },
  input: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    paddingHorizontal: 14,
    height: 48,
    fontSize: 15,
    color: colors.text,
  },
  bio: { height: 110, paddingTop: 12, textAlignVertical: 'top' },
  save: {
    marginTop: 24,
    backgroundColor: colors.brand,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveText: { color: '#fff', fontSize: 16, fontWeight: '800' },
})
