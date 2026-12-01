import { useState } from 'react';
import { FlatList, ScrollView, StyleSheet, TextInput, View } from 'react-native';

import { Chip } from '@/components/chip';
import { PostCard } from '@/components/post-card';
import { ScreenHeader } from '@/components/screen-header';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { ALL_COMPONENTS, usePosts } from '@/data/posts';
import { useTheme } from '@/hooks/use-theme';

export default function ExploreScreen() {
  const theme = useTheme();
  const { posts } = usePosts();
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<string[]>([]);

  const q = query.trim().toLowerCase();
  const shown = posts.filter(
    (p) =>
      selected.every((c) => p.components.includes(c)) &&
      (!q || [p.title, ...p.tags, ...p.components].some((s) => s.toLowerCase().includes(q))),
  );
  const toggle = (c: string) => setSelected((s) => (s.includes(c) ? s.filter((x) => x !== c) : [...s, c]));

  return (
    <ThemedView style={styles.flex}>
      <ScreenHeader title="Explore" />
      <View style={styles.filters}>
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search projects, tags, components"
          placeholderTextColor={theme.textSecondary}
          style={[styles.input, { color: theme.text, borderColor: theme.border, backgroundColor: theme.backgroundElement }]}
        />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
          {ALL_COMPONENTS.map((c) => (
            <Chip key={c} label={c} kind="component" selected={selected.includes(c)} onPress={() => toggle(c)} />
          ))}
        </ScrollView>
      </View>
      <FlatList
        data={shown}
        keyExtractor={(p) => p.id}
        renderItem={({ item }) => <PostCard post={item} />}
        contentContainerStyle={styles.list}
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={
          <ThemedText themeColor="textSecondary" style={styles.empty}>No projects match.</ThemedText>
        }
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  filters: { padding: Spacing.three, gap: Spacing.two + 4 },
  input: { borderWidth: 1, borderRadius: 6, paddingHorizontal: 12, paddingVertical: 8, fontSize: 14 },
  chipRow: { gap: Spacing.two },
  list: { paddingBottom: BottomTabInset + Spacing.three, maxWidth: MaxContentWidth, width: '100%', alignSelf: 'center' },
  empty: { padding: Spacing.five, textAlign: 'center' },
});
