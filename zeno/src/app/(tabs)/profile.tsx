import { ScrollView, StyleSheet, View } from 'react-native';

import { Chip } from '@/components/chip';
import { PostCard } from '@/components/post-card';
import { ScreenHeader } from '@/components/screen-header';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { ME, OWNED_COMPONENTS, usePosts } from '@/data/posts';
import { useTheme } from '@/hooks/use-theme';

export default function ProfileScreen() {
  const theme = useTheme();
  const { posts } = usePosts();
  const mine = posts.filter((p) => p.author === ME);
  const answered = posts.reduce((n, p) => n + p.answers.filter((a) => a.author === ME).length, 0);
  const stats: [string, number][] = [['Posts', mine.length], ['Answers', answered], ['Parts', OWNED_COMPONENTS.length]];

  return (
    <ThemedView style={styles.flex}>
      <ScreenHeader title="Profile" />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.top}>
          <View style={[styles.avatar, { backgroundColor: theme.accent }]}>
            <ThemedText style={styles.initial}>{ME[0].toUpperCase()}</ThemedText>
          </View>
          <View>
            <ThemedText style={styles.name}>{ME}</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">Embedded tinkerer</ThemedText>
          </View>
        </View>

        <View style={[styles.stats, { borderColor: theme.border, backgroundColor: theme.backgroundElement }]}>
          {stats.map(([k, v]) => (
            <View key={k} style={styles.stat}>
              <ThemedText style={styles.statNum}>{v}</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">{k}</ThemedText>
            </View>
          ))}
        </View>

        <ThemedText type="smallBold">My parts</ThemedText>
        <View style={styles.chips}>
          {OWNED_COMPONENTS.map((c) => <Chip key={c} label={c} kind="component" />)}
        </View>

        <ThemedText type="smallBold">My posts</ThemedText>
        <View style={[styles.box, { borderColor: theme.border }]}>
          {mine.length ? (
            mine.map((p) => <PostCard key={p.id} post={p} />)
          ) : (
            <ThemedText themeColor="textSecondary" style={styles.empty}>You have not posted yet.</ThemedText>
          )}
        </View>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: {
    padding: Spacing.three, gap: Spacing.three, paddingBottom: BottomTabInset + Spacing.four,
    maxWidth: MaxContentWidth, width: '100%', alignSelf: 'center',
  },
  top: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three },
  avatar: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center' },
  initial: { color: '#ffffff', fontSize: 28, lineHeight: 34, fontWeight: 700 },
  name: { fontSize: 20, lineHeight: 28, fontWeight: 700 },
  stats: { flexDirection: 'row', borderWidth: 1, borderRadius: 6, paddingVertical: Spacing.three },
  stat: { flex: 1, alignItems: 'center' },
  statNum: { fontSize: 20, lineHeight: 28, fontWeight: 700 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
  box: { borderWidth: 1, borderRadius: 6, overflow: 'hidden' },
  empty: { padding: Spacing.four, textAlign: 'center' },
});
