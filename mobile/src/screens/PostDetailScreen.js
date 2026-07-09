import { useEffect, useState, useCallback, useLayoutEffect } from 'react'
import {
  View,
  Text,
  Image,
  ScrollView,
  StyleSheet,
  Pressable,
  TextInput,
  Dimensions,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'

import { api } from '../api'
import { colors, radius } from '../theme'
import { useAuth } from '../context/AuthContext'
import TierBadge from '../components/TierBadge'
import { Loading } from '../components/Loading'

const { width } = Dimensions.get('window')

export default function PostDetailScreen({ route, navigation }) {
  const { id } = route.params
  const { isLoggedIn, user } = useAuth()
  const insets = useSafeAreaInsets()

  const [post, setPost] = useState(null)
  const [comments, setComments] = useState([])
  const [text, setText] = useState('')
  const [imgIndex, setImgIndex] = useState(0)
  const [sending, setSending] = useState(false)

  const load = useCallback(async () => {
    const [{ post: p }, { items }] = await Promise.all([api.post(id), api.comments(id)])
    setPost(p)
    setComments(items)
  }, [id])

  useEffect(() => {
    load().catch((e) => Alert.alert('載入失敗', e.message))
  }, [load])

  useLayoutEffect(() => {
    navigation.setOptions({ title: post?.author?.nickname ? '' : '貼文' })
  }, [navigation, post])

  const requireLogin = () => {
    Alert.alert('需要登入', '登入後就能互動囉', [
      { text: '取消', style: 'cancel' },
      { text: '去登入', onPress: () => navigation.navigate('Auth') },
    ])
  }

  const onLike = async () => {
    if (!isLoggedIn) return requireLogin()
    setPost((p) => ({
      ...p,
      liked: !p.liked,
      counts: { ...p.counts, likes: p.counts.likes + (p.liked ? -1 : 1) },
    }))
    try {
      const { post: p } = await api.toggleLike(id)
      setPost(p)
    } catch (e) {
      Alert.alert('操作失敗', e.message)
      load()
    }
  }

  const onFavorite = async () => {
    if (!isLoggedIn) return requireLogin()
    setPost((p) => ({
      ...p,
      favorited: !p.favorited,
      counts: { ...p.counts, favorites: p.counts.favorites + (p.favorited ? -1 : 1) },
    }))
    try {
      const { post: p } = await api.toggleFavorite(id)
      setPost(p)
    } catch (e) {
      Alert.alert('操作失敗', e.message)
      load()
    }
  }

  const onSend = async () => {
    if (!isLoggedIn) return requireLogin()
    const body = text.trim()
    if (!body) return
    setSending(true)
    try {
      const { comment } = await api.addComment(id, body)
      setComments((c) => [...c, comment])
      setText('')
      setPost((p) => ({ ...p, counts: { ...p.counts, comments: p.counts.comments + 1 } }))
    } catch (e) {
      Alert.alert('留言失敗', e.message)
    } finally {
      setSending(false)
    }
  }

  if (!post) return <Loading text="載入貼文…" />

  const isMe = user?.id === post.author?.id

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={90}
    >
      <ScrollView style={styles.flex} contentContainerStyle={{ paddingBottom: 20 }}>
        {/* 作者列 */}
        <Pressable
          style={styles.authorRow}
          onPress={() => navigation.navigate('UserProfile', { idOrHandle: post.author.id })}
        >
          <Image source={{ uri: post.author.avatar }} style={styles.avatar} />
          <View style={{ flex: 1 }}>
            <View style={styles.nameRow}>
              <Text style={styles.authorName}>{post.author.nickname}</Text>
              <TierBadge tier={post.author.tier} />
            </View>
            <Text style={styles.handle}>@{post.author.handle}</Text>
          </View>
        </Pressable>

        {/* 圖片 pager */}
        <View>
          <ScrollView
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={(e) => setImgIndex(Math.round(e.nativeEvent.contentOffset.x / width))}
          >
            {post.images.map((uri, i) => (
              <Image key={i} source={{ uri }} style={styles.hero} resizeMode="cover" />
            ))}
          </ScrollView>
          {post.images.length > 1 && (
            <View style={styles.dots}>
              {post.images.map((_, i) => (
                <View key={i} style={[styles.dot, i === imgIndex && styles.dotActive]} />
              ))}
            </View>
          )}
        </View>

        {/* 內文 */}
        <View style={styles.content}>
          <Text style={styles.title}>{post.title}</Text>

          {post.locked ? (
            <Pressable style={styles.lock} onPress={() => navigation.navigate('Membership')}>
              <Ionicons name="lock-closed" size={22} color={colors.svip} />
              <Text style={styles.lockTitle}>會員專屬內容</Text>
              <Text style={styles.lockSub}>升級藍鑽會員即可閱讀完整筆記</Text>
              <View style={styles.lockBtn}>
                <Text style={styles.lockBtnText}>前往會員中心</Text>
              </View>
            </Pressable>
          ) : (
            <Text style={styles.body}>{post.body}</Text>
          )}

          {post.tags.length > 0 && !post.locked && (
            <View style={styles.tags}>
              {post.tags.map((t) => (
                <Text key={t} style={styles.tag}>
                  #{t}
                </Text>
              ))}
            </View>
          )}

          <Text style={styles.time}>{formatTime(post.createdAt)}</Text>
        </View>

        {/* 留言 */}
        <View style={styles.commentsSection}>
          <Text style={styles.commentsTitle}>共 {post.counts.comments} 則留言</Text>
          {comments.length === 0 ? (
            <Text style={styles.noComment}>還沒有留言，來搶頭香</Text>
          ) : (
            comments.map((c) => (
              <View key={c.id} style={styles.comment}>
                <Image source={{ uri: c.author.avatar }} style={styles.commentAvatar} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.commentName}>{c.author.nickname}</Text>
                  <Text style={styles.commentBody}>{c.body}</Text>
                  <Text style={styles.commentTime}>{formatTime(c.createdAt)}</Text>
                </View>
              </View>
            ))
          )}
        </View>
      </ScrollView>

      {/* 底部互動列 */}
      <View style={[styles.bottomBar, { paddingBottom: Math.max(insets.bottom, 8) }]}>
        <View style={styles.inputWrap}>
          <TextInput
            style={styles.input}
            placeholder="說點什麼…"
            placeholderTextColor={colors.textFaint}
            value={text}
            onChangeText={setText}
          />
          {text.trim() ? (
            <Pressable onPress={onSend} disabled={sending} hitSlop={8}>
              {sending ? (
                <ActivityIndicator color={colors.brand} />
              ) : (
                <Ionicons name="send" size={20} color={colors.brand} />
              )}
            </Pressable>
          ) : null}
        </View>

        <Pressable style={styles.action} onPress={onLike} hitSlop={6}>
          <Ionicons
            name={post.liked ? 'heart' : 'heart-outline'}
            size={24}
            color={post.liked ? colors.like : colors.text}
          />
          <Text style={styles.actionCount}>{post.counts.likes}</Text>
        </Pressable>
        <Pressable style={styles.action} onPress={onFavorite} hitSlop={6}>
          <Ionicons
            name={post.favorited ? 'bookmark' : 'bookmark-outline'}
            size={22}
            color={post.favorited ? colors.vip : colors.text}
          />
          <Text style={styles.actionCount}>{post.counts.favorites}</Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  )
}

function formatTime(ts) {
  const d = new Date(ts)
  const diff = Date.now() - ts
  if (diff < 60000) return '剛剛'
  if (diff < 3600000) return `${Math.floor(diff / 60000)} 分鐘前`
  if (diff < 86400000) return `${Math.floor(diff / 3600000)} 小時前`
  return `${d.getMonth() + 1}/${d.getDate()}`
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.bg },
  authorRow: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12 },
  avatar: { width: 38, height: 38, borderRadius: 19, backgroundColor: colors.surface },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  authorName: { fontSize: 15, fontWeight: '700', color: colors.text },
  handle: { fontSize: 12, color: colors.textFaint },
  hero: { width, height: width },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 5, marginTop: 8 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.border },
  dotActive: { backgroundColor: colors.brand, width: 16 },
  content: { padding: 16, gap: 10 },
  title: { fontSize: 19, fontWeight: '800', color: colors.text, lineHeight: 26 },
  body: { fontSize: 15, color: colors.text, lineHeight: 24 },
  lock: {
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#f6f2ff',
    borderRadius: radius.lg,
    padding: 24,
  },
  lockTitle: { fontSize: 16, fontWeight: '800', color: colors.svip },
  lockSub: { fontSize: 13, color: colors.textSoft },
  lockBtn: {
    marginTop: 8,
    backgroundColor: colors.svip,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
  },
  lockBtnText: { color: '#fff', fontWeight: '700' },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 2 },
  tag: { color: colors.brand, fontSize: 14 },
  time: { fontSize: 12, color: colors.textFaint, marginTop: 4 },
  commentsSection: { paddingHorizontal: 16, paddingTop: 8, gap: 14, borderTopWidth: 8, borderTopColor: colors.surface, marginTop: 4 },
  commentsTitle: { fontSize: 14, fontWeight: '700', color: colors.text, marginTop: 12 },
  noComment: { fontSize: 13, color: colors.textFaint, paddingVertical: 8 },
  comment: { flexDirection: 'row', gap: 10 },
  commentAvatar: { width: 30, height: 30, borderRadius: 15, backgroundColor: colors.surface },
  commentName: { fontSize: 13, color: colors.textSoft, fontWeight: '600' },
  commentBody: { fontSize: 14, color: colors.text, marginTop: 2, lineHeight: 20 },
  commentTime: { fontSize: 11, color: colors.textFaint, marginTop: 3 },
  bottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 12,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.bg,
  },
  inputWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 20,
    paddingHorizontal: 14,
    height: 38,
    gap: 8,
  },
  input: { flex: 1, fontSize: 14, color: colors.text, paddingVertical: 0 },
  action: { alignItems: 'center' },
  actionCount: { fontSize: 11, color: colors.textSoft },
})
