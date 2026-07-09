import { useState } from 'react'
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Pressable,
  Image,
  ScrollView,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'
import * as ImagePicker from 'expo-image-picker'

import { api } from '../api'
import { colors, categories, radius } from '../theme'
import { useAuth } from '../context/AuthContext'
import LoginPrompt from '../components/LoginPrompt'

const pubCategories = categories.filter((c) => c !== '推薦')

export default function PublishScreen({ navigation }) {
  const insets = useSafeAreaInsets()
  const { isLoggedIn, user } = useAuth()

  const [images, setImages] = useState([]) // 本地選到的 asset
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [tagText, setTagText] = useState('')
  const [category, setCategory] = useState('生活')
  const [memberOnly, setMemberOnly] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  if (!isLoggedIn) {
    return <LoginPrompt icon="create-outline" text="登入後即可發佈你的第一篇筆記" onPress={() => navigation.navigate('Auth')} />
  }

  const canMemberOnly = user?.tier !== 'free'

  const pickImages = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync()
    if (!perm.granted) {
      Alert.alert('沒有相簿權限', '請到系統設定開啟相簿存取權限')
      return
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
      selectionLimit: 9 - images.length,
      quality: 0.7,
    })
    if (!result.canceled) {
      setImages((prev) => [...prev, ...result.assets].slice(0, 9))
    }
  }

  const removeImage = (uri) => setImages((prev) => prev.filter((a) => a.uri !== uri))

  const submit = async () => {
    if (images.length === 0) return Alert.alert('提醒', '請至少選擇一張圖片')
    if (!title.trim()) return Alert.alert('提醒', '請填寫標題')
    setSubmitting(true)
    try {
      // 1. 上傳圖片
      const form = new FormData()
      images.forEach((a, i) => {
        const ext = (a.uri.split('.').pop() || 'jpg').toLowerCase()
        form.append('images', {
          uri: a.uri,
          name: `photo-${i}.${ext}`,
          type: a.mimeType || `image/${ext === 'jpg' ? 'jpeg' : ext}`,
        })
      })
      const { urls } = await api.upload(form)

      // 2. 建立貼文
      const tags = tagText
        .split(/[,，#\s]+/)
        .map((t) => t.trim())
        .filter(Boolean)
        .slice(0, 10)
      await api.createPost({
        title: title.trim(),
        body: body.trim(),
        images: urls,
        tags,
        category,
        memberOnly: canMemberOnly ? memberOnly : false,
      })

      Alert.alert('發佈成功', '你的筆記已上線！', [
        {
          text: '好',
          onPress: () => {
            setImages([])
            setTitle('')
            setBody('')
            setTagText('')
            setMemberOnly(false)
            navigation.navigate('首頁')
          },
        },
      ])
    } catch (e) {
      Alert.alert('發佈失敗', e.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        style={[styles.flex, { paddingTop: insets.top }]}
        contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.pageTitle}>發佈筆記</Text>

        {/* 圖片選擇 */}
        <View style={styles.imageGrid}>
          {images.map((a) => (
            <View key={a.uri} style={styles.thumbWrap}>
              <Image source={{ uri: a.uri }} style={styles.thumb} />
              <Pressable style={styles.removeBtn} onPress={() => removeImage(a.uri)} hitSlop={6}>
                <Ionicons name="close" size={13} color="#fff" />
              </Pressable>
            </View>
          ))}
          {images.length < 9 && (
            <Pressable style={styles.addImage} onPress={pickImages}>
              <Ionicons name="camera-outline" size={28} color={colors.textFaint} />
              <Text style={styles.addImageText}>{images.length}/9</Text>
            </Pressable>
          )}
        </View>

        <TextInput
          style={styles.titleInput}
          placeholder="加一個吸睛的標題"
          placeholderTextColor={colors.textFaint}
          value={title}
          onChangeText={setTitle}
          maxLength={60}
        />
        <View style={styles.divider} />
        <TextInput
          style={styles.bodyInput}
          placeholder="分享你的心得、攻略、故事…"
          placeholderTextColor={colors.textFaint}
          value={body}
          onChangeText={setBody}
          multiline
          maxLength={3000}
        />

        <View style={styles.field}>
          <Text style={styles.label}>標籤</Text>
          <TextInput
            style={styles.tagInput}
            placeholder="用空格或逗號分隔，例如：旅遊 京都 美食"
            placeholderTextColor={colors.textFaint}
            value={tagText}
            onChangeText={setTagText}
          />
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>分類</Text>
          <View style={styles.chips}>
            {pubCategories.map((c) => {
              const active = c === category
              return (
                <Pressable
                  key={c}
                  style={[styles.chip, active && styles.chipActive]}
                  onPress={() => setCategory(c)}
                >
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>{c}</Text>
                </Pressable>
              )
            })}
          </View>
        </View>

        {/* 會員專屬開關 */}
        <Pressable
          style={[styles.memberToggle, !canMemberOnly && styles.memberToggleDisabled]}
          onPress={() => canMemberOnly && setMemberOnly((v) => !v)}
        >
          <Ionicons name="diamond" size={18} color={colors.svip} />
          <View style={{ flex: 1 }}>
            <Text style={styles.memberToggleTitle}>設為會員專屬</Text>
            <Text style={styles.memberToggleSub}>
              {canMemberOnly ? '只有藍鑽會員能看完整內文' : '需成為藍鑽會員才能發佈專屬內容'}
            </Text>
          </View>
          <View style={[styles.switch, memberOnly && canMemberOnly && styles.switchOn]}>
            <View style={[styles.knob, memberOnly && canMemberOnly && styles.knobOn]} />
          </View>
        </Pressable>

        <Pressable style={styles.submit} onPress={submit} disabled={submitting}>
          {submitting ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.submitText}>發佈</Text>
          )}
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.bg },
  pageTitle: { fontSize: 20, fontWeight: '800', color: colors.text, marginBottom: 16 },
  imageGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 8 },
  thumbWrap: { width: 96, height: 96 },
  thumb: { width: 96, height: 96, borderRadius: radius.md, backgroundColor: colors.surface },
  removeBtn: {
    position: 'absolute',
    top: -6,
    right: -6,
    backgroundColor: 'rgba(0,0,0,0.65)',
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addImage: {
    width: 96,
    height: 96,
    borderRadius: radius.md,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  addImageText: { fontSize: 12, color: colors.textFaint },
  titleInput: { fontSize: 17, fontWeight: '600', color: colors.text, paddingVertical: 12 },
  divider: { height: 1, backgroundColor: colors.border },
  bodyInput: {
    fontSize: 15,
    color: colors.text,
    lineHeight: 22,
    minHeight: 120,
    paddingVertical: 12,
    textAlignVertical: 'top',
  },
  field: { marginTop: 8, gap: 8 },
  label: { fontSize: 14, fontWeight: '700', color: colors.text },
  tagInput: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    paddingHorizontal: 12,
    height: 42,
    fontSize: 14,
    color: colors.text,
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 18,
    backgroundColor: colors.surface,
  },
  chipActive: { backgroundColor: colors.brandSoft },
  chipText: { fontSize: 13, color: colors.textSoft },
  chipTextActive: { color: colors.brand, fontWeight: '700' },
  memberToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 20,
    padding: 14,
    borderRadius: radius.md,
    backgroundColor: '#f6f2ff',
  },
  memberToggleDisabled: { opacity: 0.55 },
  memberToggleTitle: { fontSize: 14, fontWeight: '700', color: colors.text },
  memberToggleSub: { fontSize: 12, color: colors.textSoft, marginTop: 2 },
  switch: {
    width: 46,
    height: 27,
    borderRadius: 14,
    backgroundColor: colors.border,
    padding: 3,
    justifyContent: 'center',
  },
  switchOn: { backgroundColor: colors.svip },
  knob: { width: 21, height: 21, borderRadius: 11, backgroundColor: '#fff' },
  knobOn: { alignSelf: 'flex-end' },
  submit: {
    marginTop: 26,
    backgroundColor: colors.brand,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitText: { color: '#fff', fontSize: 16, fontWeight: '800' },
})
