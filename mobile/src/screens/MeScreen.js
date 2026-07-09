import { useState, useCallback } from 'react'
import {
  View,
  Text,
  Image,
  ScrollView,
  StyleSheet,
  Pressable,
  RefreshControl,
} from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useFocusEffect } from '@react-navigation/native'
import { Ionicons } from '@expo/vector-icons'

import { api } from '../api'
import { colors, tierMeta, radius } from '../theme'
import { useAuth } from '../context/AuthContext'
import TierBadge from '../components/TierBadge'
import MasonryFeed from '../components/MasonryFeed'
import LoginPrompt from '../components/LoginPrompt'
import { EmptyState } from '../components/Loading'

export default function MeScreen({ navigation }) {
  const insets = useSafeAreaInsets()
  const { isLoggedIn, user, logout, refreshUser } = useAuth()
  const [tab, setTab] = useState('posts')
  const [myPosts, setMyPosts] = useState([])
  const [favorites, setFavorites] = useState([])
  const [refreshing, setRefreshing] = useState(false)

  const loadData = useCallback(async () => {
    if (!user) return
    try {
      const [prof, favs] = await Promise.all([api.profile(user.id), api.myFavorites()])
      setMyPosts(prof.posts)
      setFavorites(favs.items)
    } catch {
      /* ignore */
    }
  }, [user])

  useFocusEffect(
    useCallback(() => {
      refreshUser()
      loadData()
    }, [refreshUser, loadData]),
  )

  if (!isLoggedIn) {
    return <LoginPrompt icon="person-circle-outline" text="登入以查看你的個人主頁與會員權益" onPress={() => navigation.navigate('Auth')} />
  }

  const onRefresh = async () => {
    setRefreshing(true)
    await Promise.all([refreshUser(), loadData()])
    setRefreshing(false)
  }

  const meta = tierMeta[user.tier]
  const list = tab === 'posts' ? myPosts : favorites

  return (
    <ScrollView
      style={[styles.flex, { paddingTop: insets.top }]}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.brand} />}
      contentContainerStyle={{ paddingBottom: 30 }}
    >
      {/* 頂部工具列 */}
      <View style={styles.topBar}>
        <Text style={styles.brand}>我的</Text>
        <View style={styles.topActions}>
          <Pressable onPress={() => navigation.navigate('EditProfile')} hitSlop={8}>
            <Ionicons name="create-outline" size={22} color={colors.text} />
          </Pressable>
          <Pressable onPress={logout} hitSlop={8}>
            <Ionicons name="log-out-outline" size={22} color={colors.text} />
          </Pressable>
        </View>
      </View>

      {/* 個人資訊 */}
      <View style={styles.profile}>
        <Image source={{ uri: user.avatar }} style={styles.avatar} />
        <View style={styles.nameRow}>
          <Text style={styles.nickname}>{user.nickname}</Text>
          <TierBadge tier={user.tier} size="md" />
        </View>
        <Text style={styles.handle}>@{user.handle}</Text>
        {user.bio ? <Text style={styles.bio}>{user.bio}</Text> : null}

        <View style={styles.stats}>
          <Stat n={user.stats.posts} label="筆記" />
          <Stat n={user.stats.followers} label="粉絲" />
          <Stat n={user.stats.following} label="追蹤中" />
        </View>
      </View>

      {/* 會員卡 */}
      <Pressable style={styles.memberCard} onPress={() => navigation.navigate('Membership')}>
        <View style={styles.memberLeft}>
          <Ionicons name="diamond" size={20} color="#ffe08a" />
          <View>
            <Text style={styles.memberTier}>{meta.label}</Text>
            <Text style={styles.memberSub}>
              {user.tier === 'free'
                ? '升級解鎖會員專屬內容'
                : user.tierExpiresAt
                  ? `有效期至 ${new Date(user.tierExpiresAt).toLocaleDateString()}`
                  : '會員生效中'}
            </Text>
          </View>
        </View>
        <View style={styles.memberBtn}>
          <Text style={styles.memberBtnText}>{user.tier === 'free' ? '開通' : '續訂'}</Text>
        </View>
      </Pressable>

      {/* 分頁 */}
      <View style={styles.tabs}>
        <TabBtn active={tab === 'posts'} label="筆記" onPress={() => setTab('posts')} />
        <TabBtn active={tab === 'favorites'} label="收藏" onPress={() => setTab('favorites')} />
      </View>

      {list.length === 0 ? (
        <EmptyState
          title={tab === 'posts' ? '還沒有筆記' : '還沒有收藏'}
          subtitle={tab === 'posts' ? '點下方＋發佈第一篇' : '看到喜歡的就收藏起來吧'}
        />
      ) : (
        <View style={{ marginTop: 8 }}>
          <MasonryFeed
            posts={list}
            onPressPost={(p) => navigation.navigate('PostDetail', { id: p.id })}
            onPressAuthor={(a) => navigation.navigate('UserProfile', { idOrHandle: a.id })}
          />
        </View>
      )}
    </ScrollView>
  )
}

function Stat({ n, label }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statNum}>{n}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  )
}

function TabBtn({ active, label, onPress }) {
  return (
    <Pressable style={styles.tabBtn} onPress={onPress}>
      <Text style={[styles.tabText, active && styles.tabTextActive]}>{label}</Text>
      {active ? <View style={styles.tabUnderline} /> : null}
    </Pressable>
  )
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.bg },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  brand: { fontSize: 18, fontWeight: '800', color: colors.text },
  topActions: { flexDirection: 'row', gap: 18 },
  profile: { alignItems: 'center', paddingHorizontal: 16, gap: 4 },
  avatar: { width: 76, height: 76, borderRadius: 38, backgroundColor: colors.surface },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 },
  nickname: { fontSize: 20, fontWeight: '800', color: colors.text },
  handle: { fontSize: 13, color: colors.textFaint },
  bio: { fontSize: 13, color: colors.textSoft, textAlign: 'center', marginTop: 4, paddingHorizontal: 20 },
  stats: { flexDirection: 'row', gap: 32, marginTop: 14 },
  stat: { alignItems: 'center' },
  statNum: { fontSize: 17, fontWeight: '800', color: colors.text },
  statLabel: { fontSize: 12, color: colors.textSoft, marginTop: 2 },
  memberCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginHorizontal: 16,
    marginTop: 18,
    padding: 14,
    borderRadius: radius.lg,
    backgroundColor: '#1a2340',
  },
  memberLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  memberTier: { fontSize: 15, fontWeight: '800', color: '#ffe08a' },
  memberSub: { fontSize: 12, color: '#c7cede', marginTop: 2 },
  memberBtn: {
    backgroundColor: '#ffe08a',
    paddingHorizontal: 18,
    paddingVertical: 7,
    borderRadius: 16,
  },
  memberBtnText: { fontSize: 13, fontWeight: '800', color: '#5a4300' },
  tabs: { flexDirection: 'row', justifyContent: 'center', gap: 40, marginTop: 20 },
  tabBtn: { alignItems: 'center', paddingVertical: 8 },
  tabText: { fontSize: 15, color: colors.textSoft },
  tabTextActive: { color: colors.text, fontWeight: '800' },
  tabUnderline: { marginTop: 6, height: 3, width: 22, borderRadius: 2, backgroundColor: colors.brand },
})
