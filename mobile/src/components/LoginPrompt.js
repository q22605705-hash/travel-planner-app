import { View, Text, Pressable, StyleSheet } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { colors } from '../theme'

export default function LoginPrompt({ icon = 'person-outline', text, onPress }) {
  const insets = useSafeAreaInsets()
  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <Text style={styles.brand}>大藍本</Text>
      <View style={styles.center}>
        <Ionicons name={icon} size={54} color={colors.brand} />
        <Text style={styles.text}>{text}</Text>
        <Pressable style={styles.btn} onPress={onPress}>
          <Text style={styles.btnText}>登入 / 註冊</Text>
        </Pressable>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  brand: { fontSize: 22, fontWeight: '900', color: colors.brand, letterSpacing: 1, padding: 16 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, padding: 32, marginTop: -60 },
  text: { fontSize: 15, color: colors.textSoft, textAlign: 'center' },
  btn: {
    backgroundColor: colors.brand,
    paddingHorizontal: 40,
    paddingVertical: 13,
    borderRadius: 25,
  },
  btnText: { color: '#fff', fontSize: 16, fontWeight: '800' },
})
