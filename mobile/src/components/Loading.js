import { View, ActivityIndicator, Text, StyleSheet } from 'react-native'
import { colors } from '../theme'

export function Loading({ text }) {
  return (
    <View style={styles.center}>
      <ActivityIndicator color={colors.brand} />
      {text ? <Text style={styles.text}>{text}</Text> : null}
    </View>
  )
}

export function EmptyState({ title, subtitle }) {
  return (
    <View style={styles.center}>
      <Text style={styles.title}>{title}</Text>
      {subtitle ? <Text style={styles.text}>{subtitle}</Text> : null}
    </View>
  )
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40, gap: 8 },
  title: { fontSize: 15, fontWeight: '700', color: colors.text },
  text: { fontSize: 13, color: colors.textSoft, textAlign: 'center' },
})
