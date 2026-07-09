import { useState, useCallback, useEffect } from 'react'
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  RefreshControl,
  Pressable,
  TextInput,
  ActivityIndicator,
} from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useFocusEffect } from '@react-navigation/native'
import { Ionicons } from '@expo/vector-icons'

import { api } from '../api'
import { colors, categories } from '../theme'
import MasonryFeed from '../components/MasonryFeed'
import { EmptyState } from '../components/Loading'

export default function FeedScreen({ navigation }) {
  const insets = useSafeAreaInsets()
  const [category, setCategory] = useState('推薦')
  const [query, setQuery] = useState('')
  const [activeQuery, setActiveQuery] = useState('')
  const [posts, setPosts] = useState([])
  const [cursor, setCursor] = useState(null)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [loadingMore, setLoadingMore] = useState(false)

  const load = useCallback(
    async ({ reset = false } = {}) => {
      try {
        const before = reset ? undefined : cursor
        const { items, nextCursor } = await api.feed({
          category,
          q: activeQuery || undefined,
          before: before || undefined,
        })
        setPosts((prev) => (reset ? items : [...prev, ...items]))
        setCursor(nextCursor)
      } catch (e) {
        if (reset) setPosts([])
        console.warn(e.message)
      }
    },
    [category, activeQuery, cursor],
  )

  // 分類或搜尋改變時重載
  useEffect(() => {
    setLoading(true)
    setCursor(null)
    api
      .feed({ category, q: activeQuery || undefined })
      .then(({ items, nextCursor }) => {
        setPosts(items)
        setCursor(nextCursor)
      })
      .catch(() => setPosts([]))
      .finally(() => setLoading(false))
  }, [category, activeQuery])

  // 從發佈/詳情返回時刷新
  useFocusEffect(
    useCallback(() => {
      let alive = true
      api
        .feed({ category, q: activeQuery || undefined })
        .then(({ items, nextCursor }) => {
          if (!alive) return
          setPosts(items)
          setCursor(nextCursor)
        })
        .catch(() => {})
      return () => {
        alive = false
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [category, activeQuery]),
  )

  const onRefresh = useCallback(async () => {
    setRefreshing(true)
    setCursor(null)
    await load({ reset: true })
    setRefreshing(false)
  }, [load])

  const onEndReached = useCallback(async () => {
    if (loadingMore || !cursor) return
    setLoadingMore(true)
    await load({ reset: false })
    setLoadingMore(false)
  }, [cursor, loadingMore, load])

  const openPost = (post) => navigation.navigate('PostDetail', { id: post.id })
  const openAuthor = (author) => navigation.navigate('UserProfile', { idOrHandle: author.id })

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* 頂部 品牌 + 搜尋 */}
      <View style={styles.header}>
        <Text style={styles.brand}>大藍本</Text>
        <View style={styles.searchBar}>
          <Ionicons name="search" size={16} color={colors.textFaint} />
          <TextInput
            style={styles.searchInput}
            placeholder="搜尋筆記、標籤"
            placeholderTextColor={colors.textFaint}
            value={query}
            onChangeText={setQuery}
            returnKeyType="search"
            onSubmitEditing={() => setActiveQuery(query.trim())}
          />
          {activeQuery ? (
            <Pressable
              onPress={() => {
                setQuery('')
                setActiveQuery('')
              }}
              hitSlop={8}
            >
              <Ionicons name="close-circle" size={16} color={colors.textFaint} />
            </Pressable>
          ) : null}
        </View>
      </View>

      {/* 分類列 */}
      <View style={styles.catBar}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.catRow}>
          {categories.map((c) => {
            const active = c === category
            return (
              <Pressable key={c} onPress={() => setCategory(c)} style={styles.catItem}>
                <Text style={[styles.catText, active && styles.catTextActive]}>{c}</Text>
                {active ? <View style={styles.catUnderline} /> : null}
              </Pressable>
            )
          })}
        </ScrollView>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator color={colors.brand} />
        </View>
      ) : (
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={{ paddingTop: 8, paddingBottom: 24 }}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.brand} />
          }
          onMomentumScrollEnd={({ nativeEvent }) => {
            const { layoutMeasurement, contentOffset, contentSize } = nativeEvent
            if (layoutMeasurement.height + contentOffset.y >= contentSize.height - 400) onEndReached()
          }}
          scrollEventThrottle={200}
        >
          {posts.length === 0 ? (
            <EmptyState title="還沒有內容" subtitle="下拉重新整理，或換個分類看看" />
          ) : (
            <MasonryFeed posts={posts} onPressPost={openPost} onPressAuthor={openAuthor} />
          )}
          {loadingMore ? <ActivityIndicator color={colors.brand} style={{ marginVertical: 16 }} /> : null}
        </ScrollView>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  header: { paddingHorizontal: 16, paddingBottom: 8, gap: 10 },
  brand: { fontSize: 24, fontWeight: '900', color: colors.brand, letterSpacing: 1 },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.surface,
    borderRadius: 20,
    paddingHorizontal: 14,
    height: 38,
  },
  searchInput: { flex: 1, fontSize: 14, color: colors.text, paddingVertical: 0 },
  catBar: { borderBottomWidth: 1, borderBottomColor: colors.border },
  catRow: { paddingHorizontal: 12, gap: 4 },
  catItem: { paddingHorizontal: 10, paddingVertical: 10, alignItems: 'center' },
  catText: { fontSize: 15, color: colors.textSoft },
  catTextActive: { color: colors.text, fontWeight: '700' },
  catUnderline: {
    marginTop: 5,
    height: 3,
    width: 18,
    borderRadius: 2,
    backgroundColor: colors.brand,
  },
  scroll: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
})
