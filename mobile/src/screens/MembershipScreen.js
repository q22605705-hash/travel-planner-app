import { useEffect, useState } from 'react'
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Pressable,
  Alert,
  ActivityIndicator,
} from 'react-native'
import { Ionicons } from '@expo/vector-icons'

import { api } from '../api'
import { colors, radius, tierMeta } from '../theme'
import { useAuth } from '../context/AuthContext'
import { Loading } from '../components/Loading'

export default function MembershipScreen({ navigation }) {
  const { user, isLoggedIn, setUser, refreshUser } = useAuth()
  const [plans, setPlans] = useState(null)
  const [selected, setSelected] = useState('vip')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    api
      .plans()
      .then(({ plans }) => {
        setPlans(plans)
        setSelected(plans[0]?.id)
      })
      .catch((e) => Alert.alert('載入失敗', e.message))
  }, [])

  if (!plans) return <Loading text="載入方案…" />

  const subscribe = async () => {
    if (!isLoggedIn) return navigation.navigate('Auth')
    setBusy(true)
    try {
      const { user: updated } = await api.subscribe(selected)
      setUser(updated)
      await refreshUser()
      Alert.alert('開通成功 🎉', '你已成為藍鑽會員，會員專屬內容已解鎖！', [
        { text: '好的', onPress: () => navigation.goBack() },
      ])
    } catch (e) {
      Alert.alert('開通失敗', e.message)
    } finally {
      setBusy(false)
    }
  }

  const currentTier = user?.tier || 'free'

  return (
    <ScrollView style={styles.flex} contentContainerStyle={{ paddingBottom: 40 }}>
      {/* 頂部橫幅 */}
      <View style={styles.banner}>
        <Ionicons name="diamond" size={30} color="#ffe08a" />
        <Text style={styles.bannerTitle}>大藍本 藍鑽會員</Text>
        <Text style={styles.bannerSub}>
          目前身分：{tierMeta[currentTier].label}
          {user?.tierExpiresAt ? `（至 ${new Date(user.tierExpiresAt).toLocaleDateString()}）` : ''}
        </Text>
      </View>

      {/* 權益 */}
      <View style={styles.perksBox}>
        <Perk icon="lock-open" text="解鎖所有會員專屬筆記" />
        <Perk icon="sparkles" text="專屬會員徽章，個人頁更亮眼" />
        <Perk icon="megaphone" text="發文優先曝光（SVIP）" />
        <Perk icon="rocket" text="搶先體驗新功能（SVIP）" />
      </View>

      {/* 方案 */}
      <Text style={styles.sectionTitle}>選擇方案</Text>
      <View style={styles.plans}>
        {plans.map((p) => {
          const active = p.id === selected
          return (
            <Pressable
              key={p.id}
              style={[styles.plan, active && styles.planActive]}
              onPress={() => setSelected(p.id)}
            >
              <View style={styles.planHead}>
                <Text style={[styles.planName, active && styles.planNameActive]}>{p.name}</Text>
                {p.tier === 'svip' && (
                  <View style={styles.hotTag}>
                    <Text style={styles.hotTagText}>尊榮</Text>
                  </View>
                )}
              </View>
              <Text style={styles.planPrice}>
                NT$<Text style={styles.planPriceNum}>{p.price}</Text> / {p.months} 個月
              </Text>
              <View style={styles.planPerks}>
                {p.perks.map((perk) => (
                  <Text key={perk} style={styles.planPerk}>
                    • {perk}
                  </Text>
                ))}
              </View>
              {active && (
                <View style={styles.check}>
                  <Ionicons name="checkmark-circle" size={22} color={colors.brand} />
                </View>
              )}
            </Pressable>
          )
        })}
      </View>

      <Pressable style={styles.cta} onPress={subscribe} disabled={busy}>
        {busy ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.ctaText}>
            {currentTier === 'free' ? '立即開通' : '續訂 / 升級'}
          </Text>
        )}
      </Pressable>
      <Text style={styles.note}>* 此為示範版，點擊開通會直接模擬付款成功，不會真的扣款。</Text>
    </ScrollView>
  )
}

function Perk({ icon, text }) {
  return (
    <View style={styles.perk}>
      <Ionicons name={icon} size={18} color={colors.brand} />
      <Text style={styles.perkText}>{text}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.bg },
  banner: { alignItems: 'center', gap: 6, paddingVertical: 28, backgroundColor: '#1a2340' },
  bannerTitle: { fontSize: 20, fontWeight: '900', color: '#ffe08a' },
  bannerSub: { fontSize: 13, color: '#c7cede' },
  perksBox: { padding: 16, gap: 12 },
  perk: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  perkText: { fontSize: 14, color: colors.text },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: colors.text, paddingHorizontal: 16, marginTop: 6 },
  plans: { padding: 16, gap: 12 },
  plan: {
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: 16,
  },
  planActive: { borderColor: colors.brand, backgroundColor: colors.brandSoft },
  planHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  planName: { fontSize: 16, fontWeight: '800', color: colors.text },
  planNameActive: { color: colors.brandDark },
  hotTag: { backgroundColor: colors.svip, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8 },
  hotTagText: { color: '#fff', fontSize: 11, fontWeight: '700' },
  planPrice: { fontSize: 13, color: colors.textSoft, marginTop: 6 },
  planPriceNum: { fontSize: 24, fontWeight: '900', color: colors.text },
  planPerks: { marginTop: 10, gap: 4 },
  planPerk: { fontSize: 13, color: colors.textSoft },
  check: { position: 'absolute', top: 14, right: 14 },
  cta: {
    marginHorizontal: 16,
    marginTop: 8,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.brand,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctaText: { color: '#fff', fontSize: 17, fontWeight: '800' },
  note: { fontSize: 11, color: colors.textFaint, textAlign: 'center', marginTop: 14, paddingHorizontal: 24 },
})
