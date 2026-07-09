import { View, Text, Image, StyleSheet, Pressable } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { colors, radius } from '../theme'
import TierBadge from './TierBadge'

// 瀑布流卡片。用貼文 id 產生一個穩定的高度，讓版面錯落有致。
function coverHeight(id) {
  let sum = 0
  for (let i = 0; i < id.length; i++) sum += id.charCodeAt(i)
  const options = [150, 180, 200, 220, 240]
  return options[sum % options.length]
}

export default function PostCard({ post, onPress, onAuthorPress }) {
  const cover = post.images?.[0]
  return (
    <Pressable style={styles.card} onPress={() => onPress(post)}>
      <View style={[styles.coverWrap, { height: coverHeight(post.id) }]}>
        {cover ? (
          <Image source={{ uri: cover }} style={styles.cover} resizeMode="cover" />
        ) : (
          <View style={[styles.cover, styles.coverEmpty]} />
        )}
        {post.memberOnly && (
          <View style={styles.memberTag}>
            <Ionicons name="diamond" size={11} color="#fff" />
            <Text style={styles.memberTagText}>會員</Text>
          </View>
        )}
      </View>

      <View style={styles.body}>
        <Text style={styles.title} numberOfLines={2}>
          {post.title}
        </Text>
        <View style={styles.metaRow}>
          <Pressable style={styles.author} onPress={() => onAuthorPress?.(post.author)} hitSlop={6}>
            <Image source={{ uri: post.author?.avatar }} style={styles.avatar} />
            <Text style={styles.authorName} numberOfLines={1}>
              {post.author?.nickname}
            </Text>
            <TierBadge tier={post.author?.tier} />
          </Pressable>
          <View style={styles.likes}>
            <Ionicons
              name={post.liked ? 'heart' : 'heart-outline'}
              size={14}
              color={post.liked ? colors.like : colors.textFaint}
            />
            <Text style={styles.likeCount}>{post.counts?.likes ?? 0}</Text>
          </View>
        </View>
      </View>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    overflow: 'hidden',
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  coverWrap: { width: '100%', backgroundColor: colors.surface },
  cover: { width: '100%', height: '100%' },
  coverEmpty: { backgroundColor: colors.brandSoft },
  memberTag: {
    position: 'absolute',
    top: 8,
    left: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: colors.svip,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 20,
  },
  memberTagText: { color: '#fff', fontSize: 10, fontWeight: '700' },
  body: { padding: 10 },
  title: { fontSize: 14, fontWeight: '600', color: colors.text, lineHeight: 19 },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  author: { flexDirection: 'row', alignItems: 'center', gap: 5, flex: 1 },
  avatar: { width: 20, height: 20, borderRadius: 10, backgroundColor: colors.surface },
  authorName: { fontSize: 12, color: colors.textSoft, maxWidth: 90 },
  likes: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  likeCount: { fontSize: 12, color: colors.textFaint },
})
