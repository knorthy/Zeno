import { Pressable, StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Fonts } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

// 'tag' = blue GitHub label, 'component' = neutral mono pill.
export function Chip({
  label, kind = 'tag', selected, onPress,
}: { label: string; kind?: 'tag' | 'component'; selected?: boolean; onPress?: () => void }) {
  const theme = useTheme();
  const isTag = kind === 'tag';
  const bg = selected ? theme.accent : isTag ? theme.accentSubtle : theme.backgroundElement;
  const fg = selected ? '#ffffff' : isTag ? theme.accent : theme.text;

  return (
    <Pressable
      disabled={!onPress}
      onPress={onPress}
      accessibilityRole={onPress ? 'button' : undefined}
      style={[styles.chip, { backgroundColor: bg, borderColor: isTag ? 'transparent' : theme.border }]}>
      <ThemedText
        style={[styles.text, { color: fg }, !isTag && { fontFamily: Fonts.mono }]}>
        {label}
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: { borderRadius: 999, borderWidth: 1, paddingHorizontal: 10, paddingVertical: 2 },
  text: { fontSize: 12, lineHeight: 18, fontWeight: 600 },
});
