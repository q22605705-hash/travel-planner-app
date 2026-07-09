import { View, Text, StyleSheet } from 'react-native'
import { tierMeta } from '../theme'

export default function TierBadge({ tier, size = 'sm' }) {
  const meta = tierMeta[tier]
  if (!meta?.badge) return null
  const small = size === 'sm'
  return (
    <View style={[styles.badge, { backgroundColor: meta.color }, small ? styles.sm : styles.md]}>
      <Text style={[styles.text, small ? styles.textSm : styles.textMd]}>{meta.badge}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  badge: { borderRadius: 6, alignItems: 'center', justifyContent: 'center' },
  sm: { paddingHorizontal: 5, paddingVertical: 1 },
  md: { paddingHorizontal: 8, paddingVertical: 3 },
  text: { color: '#fff', fontWeight: '800', letterSpacing: 0.5 },
  textSm: { fontSize: 9 },
  textMd: { fontSize: 12 },
})
