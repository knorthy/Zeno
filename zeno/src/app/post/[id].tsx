import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, TextInput, View } from 'react-native';

import { Button } from '@/components/button';
import { Chip } from '@/components/chip';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { usePosts } from '@/data/posts';
import { useTheme } from '@/hooks/use-theme';

// GitHub comment box: grey header bar with author, body below.
function Comment({ author, age, body, votes }: { author: string; age: string; body: string; votes?: number }) {
  const theme = useTheme();
  return (
    <View style={[styles.comment, { borderColor: theme.border }]}>
      <View style={[styles.commentHead, { backgroundColor: theme.backgroundElement, borderColor: theme.border }]}>
        <ThemedText type="small" themeColor="textSecondary">
          <ThemedText type="smallBold">{author}</ThemedText> {age}
        </ThemedText>
        {votes !== undefined && <ThemedText type="small" themeColor="textSecondary">▲ {votes}</ThemedText>}
      </View>
      <ThemedText style={styles.commentBody}>{body}</ThemedText>
    </View>
  );
}

export default function PostScreen() {
  const theme = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { posts, addAnswer } = usePosts();
  const [reply, setReply] = useState('');
  const post = posts.find((p) => p.id === id);

  if (!post) {
    return (
      <ThemedView style={styles.missing}>
        <ThemedText themeColor="textSecondary">Post not found.</ThemedText>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.flex}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <ThemedText style={styles.title}>
            {post.title} <ThemedText style={styles.num} themeColor="textSecondary">#{post.id}</ThemedText>
          </ThemedText>
          <View style={[styles.status, { backgroundColor: post.solved ? theme.purple : theme.success }]}>
            <ThemedText style={styles.statusText}>{post.solved ? 'Solved' : 'Open'}</ThemedText>
          </View>

          <Comment author={post.author} age={`asked ${post.age}`} body={post.body} votes={post.votes} />
          <View style={styles.chips}>
            {post.components.map((c) => <Chip key={c} label={c} kind="component" />)}
            {post.tags.map((t) => <Chip key={t} label={t} />)}
          </View>

          <ThemedText type="smallBold">{post.answers.length} answers</ThemedText>
          {post.answers.map((a) => <Comment key={a.id} {...a} />)}

          <TextInput
            value={reply}
            onChangeText={setReply}
            multiline
            placeholder="Write an answer"
            placeholderTextColor={theme.textSecondary}
            style={[styles.input, { color: theme.text, borderColor: theme.border, backgroundColor: theme.backgroundElement }]}
          />
          <View style={styles.right}>
            <Button
              kind="primary"
              label="Answer"
              disabled={!reply.trim()}
              onPress={() => { addAnswer(post.id, reply.trim()); setReply(''); }}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  missing: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  content: { padding: Spacing.three, gap: Spacing.three, maxWidth: MaxContentWidth, width: '100%', alignSelf: 'center' },
  title: { fontSize: 24, lineHeight: 32, fontWeight: 600 },
  num: { fontSize: 24, lineHeight: 32, fontWeight: 300 },
  status: { alignSelf: 'flex-start', borderRadius: 999, paddingHorizontal: 12, paddingVertical: 4 },
  statusText: { color: '#ffffff', fontSize: 13, lineHeight: 18, fontWeight: 600 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
  comment: { borderWidth: 1, borderRadius: 6, overflow: 'hidden' },
  commentHead: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: Spacing.three, paddingVertical: Spacing.two, borderBottomWidth: 1 },
  commentBody: { padding: Spacing.three },
  input: { borderWidth: 1, borderRadius: 6, padding: 12, minHeight: 96, textAlignVertical: 'top', fontSize: 14 },
  right: { alignItems: 'flex-end' },
});
