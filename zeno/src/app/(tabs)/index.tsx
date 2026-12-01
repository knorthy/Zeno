import { router } from 'expo-router';
import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';

import { Button } from '@/components/button';
import { PostCard } from '@/components/post-card';
import { ScreenHeader } from '@/components/screen-header';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { usePosts } from '@/data/posts';
import { useTheme } from '@/hooks/use-theme';

const FILTERS = ['Open', 'Solved', 'All'] as const;

export default function FeedScreen() {
  const theme = useTheme();
  const { posts } = usePosts();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('Open');
  const shown = posts.filter((p) => filter === 'All' || p.solved === (filter === 'Solved'));

  return (
    <ThemedView style={styles.flex}>
      <ScreenHeader title="Zeno" action={<Button kind="primary" label="New post" onPress={() => router.push('/new')} />} />
      <View style={[styles.tabs, { borderColor: theme.border }]}>
        {FILTERS.map((f) => (
          <Pressable key={f} onPress={() => setFilter(f)} style={[styles.tab, filter === f && { borderColor: theme.accent }]}>
            <ThemedText type={filter === f ? 'smallBold' : 'small'} themeColor={filter === f ? 'text' : 'textSecondary'}>
              {f}
            </ThemedText>
          </Pressable>
        ))}
      </View>
      <FlatList
        data={shown}
        keyExtractor={(p) => p.id}
        renderItem={({ item }) => <PostCard post={item} />}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <ThemedText themeColor="textSecondary" style={styles.empty}>No posts here yet.</ThemedText>
        }
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  tabs: { flexDirection: 'row', paddingHorizontal: Spacing.three, borderBottomWidth: 1, gap: Spacing.three },
  tab: { paddingVertical: Spacing.two + 2, borderBottomWidth: 2, borderColor: 'transparent' },
  list: { paddingBottom: BottomTabInset + Spacing.three, maxWidth: MaxContentWidth, width: '100%', alignSelf: 'center' },
  empty: { padding: Spacing.five, textAlign: 'center' },
});
