import { useState, useCallback, useLayoutEffect } from 'react'
import { View, Text, Image, ScrollView, StyleSheet, Pressable, Alert } from 'react-native'
import { useFocusEffect } from '@react-navigation/native'

import { api } from '../api'
import { colors, radius } from '../theme'
import { useAuth } from '../context/AuthContext'
import TierBadge from '../components/TierBadge'
import MasonryFeed from '../components/MasonryFeed'
import { Loading, EmptyState } from '../components/Loading'

export default function UserProfileScreen({ route, navigation }) {
  const { idOrHandle } = route.params
  const { isLoggedIn } = useAuth()
  const [data, setData] = useState(null)
  const [busy, setBusy] = useState(false)

  const load = useCallback(async () => {
    const res = await api.profile(idOrHandle)
    setData(res)
  }, [idOrHandle])

  useFocusEffect(
    useCallback(() => {
      load().catch((e) => Alert.alert('載入失敗', e.message))
    }, [load]),
  )

  useLayoutEffect(() => {
    navigation.setOptions({ title: data?.user?.nickname || '' })
  }, [navigation, data])

  if (!data) return <Loading text="載入中…" />

  const { user, isFollowing, isSelf, posts } = data

  const onFollow = async () => {
    if (!isLoggedIn) return navigation.navigate('Auth')
    setBusy(true)
    // 樂觀更新
    setData((d) => ({
      ...d,
      isFollowing: !d.isFollowing,
      user: {
        ...d.user,
        stats: { ...d.user.stats, followers: d.user.stats.followers + (d.isFollowing ? -1 : 1) },
      },
    }))
    try {
      await api.toggleFollow(user.id)
    } catch (e) {
      Alert.alert('操作失敗', e.message)
      load()
    } finally {
      setBusy(false)
    }
  }

  return (
    <ScrollView style={styles.flex} contentContainerStyle={{ paddingBottom: 30 }}>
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

        {!isSelf && (
          <Pressable
            style={[styles.followBtn, isFollowing && styles.followingBtn]}
            onPress={onFollow}
            disabled={busy}
          >
            <Text style={[styles.followText, isFollowing && styles.followingText]}>
              {isFollowing ? '已追蹤' : '＋ 追蹤'}
            </Text>
          </Pressable>
        )}
      </View>

      <View style={styles.sep} />

      {posts.length === 0 ? (
        <EmptyState title="還沒有筆記" />
      ) : (
        <View style={{ marginTop: 8 }}>
          <MasonryFeed
            posts={posts}
            onPressPost={(p) => navigation.navigate('PostDetail', { id: p.id })}
            onPressAuthor={(a) => navigation.push('UserProfile', { idOrHandle: a.id })}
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

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.bg },
  profile: { alignItems: 'center', paddingHorizontal: 16, gap: 4, paddingTop: 8 },
  avatar: { width: 76, height: 76, borderRadius: 38, backgroundColor: colors.surface },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 },
  nickname: { fontSize: 20, fontWeight: '800', color: colors.text },
  handle: { fontSize: 13, color: colors.textFaint },
  bio: { fontSize: 13, color: colors.textSoft, textAlign: 'center', marginTop: 4, paddingHorizontal: 20 },
  stats: { flexDirection: 'row', gap: 32, marginTop: 14 },
  stat: { alignItems: 'center' },
  statNum: { fontSize: 17, fontWeight: '800', color: colors.text },
  statLabel: { fontSize: 12, color: colors.textSoft, marginTop: 2 },
  followBtn: {
    marginTop: 16,
    backgroundColor: colors.brand,
    paddingHorizontal: 40,
    paddingVertical: 10,
    borderRadius: 22,
  },
  followingBtn: { backgroundColor: colors.surface },
  followText: { color: '#fff', fontWeight: '800', fontSize: 14 },
  followingText: { color: colors.textSoft },
  sep: { height: 8, backgroundColor: colors.surface, marginTop: 18 },
})
