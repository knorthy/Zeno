import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Switch, View } from 'react-native';

import { Button } from '@/components/button';
import { Chip } from '@/components/chip';
import { PostCard } from '@/components/post-card';
import { ScreenHeader } from '@/components/screen-header';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { ALL_COMPONENTS, OWNED_COMPONENTS, usePosts } from '@/data/posts';
import { useTheme } from '@/hooks/use-theme';
import { readPartLabels } from '@/ml/read-labels';
import { submitTrainingSample } from '@/ml/training-samples';

export default function ScanScreen() {
  const theme = useTheme();
  const { posts } = usePosts();
  const [uri, setUri] = useState<string>();
  const [selected, setSelected] = useState<string[]>([]);
  const [note, setNote] = useState<string>();
  const [reading, setReading] = useState(false);
  const [share, setShare] = useState(false);
  const [status, setStatus] = useState<string>();

  const toggle = (c: string) => setSelected((s) => (s.includes(c) ? s.filter((x) => x !== c) : [...s, c]));

  const pick = async (launch: typeof ImagePicker.launchImageLibraryAsync) => {
    const res = await launch({ mediaTypes: ['images'], quality: 0.7 });
    if (res.canceled) return;
    const photo = res.assets[0].uri;
    setUri(photo);
    setShare(false);
    setStatus(undefined);
    setReading(true);
    const found = await readPartLabels(photo);
    setReading(false);
    // With a photo, the selection means "parts visible in this photo", so start from what was read.
    setSelected(found ?? []);
    setNote(
      found === null
        ? 'Label reading is not available in this build, tick the parts you can see.'
        : found.length
          ? `Read from labels: ${found.join(', ')}. Add or remove parts below.`
          : 'No labels found, tick the parts you can see.',
    );
  };

  const removePhoto = () => {
    setUri(undefined);
    setNote(undefined);
    setShare(false);
    setStatus(undefined);
  };

  const send = async () => {
    setStatus('Sending…');
    try {
      await submitTrainingSample(uri!, selected);
      setStatus('Thanks, your photo was sent.');
      setShare(false);
    } catch (e) {
      setStatus(e instanceof Error ? e.message : 'Could not send the photo.');
    }
  };

  // Posts that use at least one selected part, best overlap first (same rule as backend guide part 9).
  const ideas = posts
    .map((p) => ({ p, hits: p.components.filter((c) => selected.includes(c)).length }))
    .filter((x) => x.hits > 0)
    .sort((a, b) => b.hits - a.hits || b.p.votes - a.p.votes);

  return (
    <ThemedView style={styles.flex}>
      <ScreenHeader title="Scan parts" />
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <ThemedText themeColor="textSecondary">
          Pick the parts you have, or photograph them and Zeno will read the labels on the boards.
        </ThemedText>
        <View style={styles.row}>
          <Button kind="primary" label="Take photo" onPress={() => pick(ImagePicker.launchCameraAsync)} />
          <Button label="Choose from library" onPress={() => pick(ImagePicker.launchImageLibraryAsync)} />
        </View>

        {uri && (
          <>
            <Image source={{ uri }} style={[styles.photo, { borderColor: theme.border }]} contentFit="cover" />
            <View style={styles.row}>
              {reading && <ActivityIndicator color={theme.accent} />}
              <ThemedText type="small" themeColor="textSecondary" style={styles.flex}>
                {reading ? 'Reading labels…' : note}
              </ThemedText>
              <Button label="Remove photo" onPress={removePhoto} />
            </View>
          </>
        )}

        <View style={styles.headRow}>
          <ThemedText type="smallBold">{uri ? 'Parts in this photo' : 'Your parts'}</ThemedText>
          <View style={styles.row}>
            {!uri && <Button label="Use my saved parts" onPress={() => setSelected([...OWNED_COMPONENTS])} />}
            {selected.length > 0 && <Button label="Clear" onPress={() => setSelected([])} />}
          </View>
        </View>
        <View style={styles.chips}>
          {ALL_COMPONENTS.map((c) => (
            <Chip key={c} label={c} kind="component" selected={selected.includes(c)} onPress={() => toggle(c)} />
          ))}
        </View>

        {uri && selected.length > 0 && (
          <View style={[styles.box, styles.share, { borderColor: theme.border, backgroundColor: theme.backgroundElement }]}>
            <View style={styles.shareRow}>
              <View style={styles.flex}>
                <ThemedText type="smallBold">Help improve recognition</ThemedText>
                <ThemedText type="small" themeColor="textSecondary">
                  Send a resized copy of this photo (location data removed) with the parts you ticked, so we can
                  train the model. Only tick parts that are visible in the photo. Nothing is sent unless you
                  turn this on and press Send.
                </ThemedText>
              </View>
              <Switch
                value={share}
                onValueChange={setShare}
                accessibilityLabel="Share this photo to improve recognition"
                trackColor={{ true: theme.success }}
              />
            </View>
            {share && <Button kind="primary" label="Send photo" onPress={send} />}
            {status && <ThemedText type="small" themeColor="textSecondary">{status}</ThemedText>}
          </View>
        )}

        {selected.length > 0 && (
          <>
            <ThemedText type="smallBold">Projects you could build</ThemedText>
            <View style={[styles.box, { borderColor: theme.border }]}>
              {ideas.length ? (
                ideas.map(({ p }) => <PostCard key={p.id} post={p} />)
              ) : (
                <ThemedText themeColor="textSecondary" style={styles.empty}>
                  No projects use these parts yet.
                </ThemedText>
              )}
            </View>
          </>
        )}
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
  row: { flexDirection: 'row', gap: Spacing.two, flexWrap: 'wrap', alignItems: 'center' },
  headRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: Spacing.two },
  photo: { width: '100%', height: 240, borderRadius: 6, borderWidth: 1 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
  box: { borderWidth: 1, borderRadius: 6, overflow: 'hidden' },
  share: { padding: Spacing.three, gap: Spacing.two + 4 },
  shareRow: { flexDirection: 'row', gap: Spacing.three, alignItems: 'center' },
  empty: { padding: Spacing.four, textAlign: 'center' },
});
