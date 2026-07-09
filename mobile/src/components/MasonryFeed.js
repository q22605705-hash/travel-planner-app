import { useMemo } from 'react'
import { View, StyleSheet } from 'react-native'
import PostCard from './PostCard'

// 把貼文平均分到左右兩欄，做出瀑布流效果
export default function MasonryFeed({ posts, onPressPost, onPressAuthor }) {
  const [left, right] = useMemo(() => {
    const l = []
    const r = []
    posts.forEach((p, i) => (i % 2 === 0 ? l : r).push(p))
    return [l, r]
  }, [posts])

  return (
    <View style={styles.row}>
      <View style={styles.col}>
        {left.map((p) => (
          <PostCard key={p.id} post={p} onPress={onPressPost} onAuthorPress={onPressAuthor} />
        ))}
      </View>
      <View style={styles.col}>
        {right.map((p) => (
          <PostCard key={p.id} post={p} onPress={onPressPost} onAuthorPress={onPressAuthor} />
        ))}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', paddingHorizontal: 8, gap: 8 },
  col: { flex: 1 },
})
