import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { Button } from '@/components/button';
import { Chip } from '@/components/chip';
import { PostCard } from '@/components/post-card';
import { ScreenHeader } from '@/components/screen-header';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { usePosts } from '@/data/posts';
import { useTheme } from '@/hooks/use-theme';

// shortcut: fake recognition result, replace with the backend vision call once it exists.
const SAMPLE_DETECTED = ['ESP32', 'DHT22', 'SG90 Servo'];

export default function ScanScreen() {
  const theme = useTheme();
  const { posts } = usePosts();
  const [uri, setUri] = useState<string>();

  const pick = async (launch: typeof ImagePicker.launchImageLibraryAsync) => {
    const res = await launch({ mediaTypes: ['images'], quality: 0.7 });
    if (!res.canceled) setUri(res.assets[0].uri);
  };
  const ideas = posts.filter((p) => p.components.some((c) => SAMPLE_DETECTED.includes(c)));

  return (
    <ThemedView style={styles.flex}>
      <ScreenHeader title="Scan parts" />
      <ScrollView contentContainerStyle={styles.content}>
        <ThemedText themeColor="textSecondary">
          Photograph the parts you own and Zeno will suggest projects you can build.
        </ThemedText>
        <View style={styles.actions}>
          <Button kind="primary" label="Take photo" onPress={() => pick(ImagePicker.launchCameraAsync)} />
          <Button label="Choose from library" onPress={() => pick(ImagePicker.launchImageLibraryAsync)} />
        </View>

        {uri && (
          <>
            <Image source={{ uri }} style={[styles.photo, { borderColor: theme.border }]} contentFit="cover" />
            <ThemedText type="smallBold">Detected components (sample data)</ThemedText>
            <View style={styles.chips}>
              {SAMPLE_DETECTED.map((c) => <Chip key={c} label={c} kind="component" />)}
            </View>
            <ThemedText type="smallBold">Projects you could build</ThemedText>
            <View style={[styles.box, { borderColor: theme.border }]}>
              {ideas.map((p) => <PostCard key={p.id} post={p} />)}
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
  actions: { flexDirection: 'row', gap: Spacing.two, flexWrap: 'wrap' },
  photo: { width: '100%', height: 240, borderRadius: 6, borderWidth: 1 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
  box: { borderWidth: 1, borderRadius: 6, overflow: 'hidden' },
});
