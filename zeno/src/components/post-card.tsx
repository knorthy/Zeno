import { Link } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { Chip } from '@/components/chip';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import type { Post } from '@/data/posts';
import { useTheme } from '@/hooks/use-theme';

// One row of the feed, styled like a GitHub issue list item.
export function PostCard({ post }: { post: Post }) {
  const theme = useTheme();

  return (
    <Link href={{ pathname: '/post/[id]', params: { id: post.id } }} asChild>
      <Pressable style={StyleSheet.flatten([styles.row, { borderColor: theme.border }])} accessibilityRole="link">
        <View style={[styles.dot, { backgroundColor: post.solved ? theme.purple : theme.success }]} />
        <View style={styles.body}>
          <ThemedText style={styles.title}>{post.title}</ThemedText>
          {(post.tags.length > 0 || post.components.length > 0) && (
            <View style={styles.chips}>
              {post.components.map((c) => <Chip key={c} label={c} kind="component" />)}
              {post.tags.map((t) => <Chip key={t} label={t} />)}
            </View>
          )}
          <ThemedText type="small" themeColor="textSecondary">
            #{post.id} opened {post.age} by {post.author} · ▲ {post.votes} · {post.answers.length} answers
          </ThemedText>
        </View>
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: Spacing.two + 4, padding: Spacing.three, borderBottomWidth: 1 },
  dot: { width: 12, height: 12, borderRadius: 6, marginTop: 6 },
  body: { flex: 1, gap: Spacing.two },
  title: { fontSize: 16, lineHeight: 22, fontWeight: 600 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.one + 2 },
});
