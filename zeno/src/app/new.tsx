import { router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, TextInput, View } from 'react-native';

import { Button } from '@/components/button';
import { Chip } from '@/components/chip';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { extractComponents, usePosts } from '@/data/posts';
import { useTheme } from '@/hooks/use-theme';

export default function NewPostScreen() {
  const theme = useTheme();
  const { addPost } = usePosts();
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [tags, setTags] = useState('');
  const detected = extractComponents(`${title} ${body}`);
  const field = [styles.input, { color: theme.text, borderColor: theme.border, backgroundColor: theme.backgroundElement }];

  const submit = () => {
    addPost({ title: title.trim(), body: body.trim(), tags: tags.split(',').map((t) => t.trim()).filter(Boolean) });
    router.back();
  };

  return (
    <ThemedView style={styles.flex}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <ThemedText type="smallBold">Title</ThemedText>
          <TextInput value={title} onChangeText={setTitle} placeholder="What are you building or stuck on?" placeholderTextColor={theme.textSecondary} style={field} />
          <ThemedText type="smallBold">Description</ThemedText>
          <TextInput value={body} onChangeText={setBody} multiline placeholder="Mention the parts you use, e.g. ESP32 and DHT22" placeholderTextColor={theme.textSecondary} style={[field, styles.multiline]} />
          <ThemedText type="smallBold">Tags (comma separated)</ThemedText>
          <TextInput value={tags} onChangeText={setTags} autoCapitalize="none" placeholder="wifi, power" placeholderTextColor={theme.textSecondary} style={field} />

          <ThemedText type="smallBold">Detected components</ThemedText>
          <View style={styles.chips}>
            {detected.length ? (
              detected.map((c) => <Chip key={c} label={c} kind="component" />)
            ) : (
              <ThemedText type="small" themeColor="textSecondary">None yet, they appear as you type.</ThemedText>
            )}
          </View>

          <View style={styles.right}>
            <Button kind="primary" label="Submit new post" disabled={!title.trim() || !body.trim()} onPress={submit} />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { padding: Spacing.three, gap: Spacing.two + 2, maxWidth: MaxContentWidth, width: '100%', alignSelf: 'center' },
  input: { borderWidth: 1, borderRadius: 6, paddingHorizontal: 12, paddingVertical: 8, fontSize: 14 },
  multiline: { minHeight: 140, textAlignVertical: 'top' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
  right: { alignItems: 'flex-end', marginTop: Spacing.two },
});
