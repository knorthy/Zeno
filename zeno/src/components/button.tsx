import { Pressable, StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';

// 'primary' = GitHub green, 'default' = grey outline.
export function Button({
  label, onPress, kind = 'default', disabled,
}: { label: string; onPress: () => void; kind?: 'primary' | 'default'; disabled?: boolean }) {
  const theme = useTheme();
  const primary = kind === 'primary';

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.btn,
        {
          backgroundColor: primary ? theme.success : theme.backgroundElement,
          borderColor: primary ? 'transparent' : theme.border,
          opacity: disabled ? 0.5 : pressed ? 0.8 : 1,
        },
      ]}>
      <ThemedText style={[styles.text, { color: primary ? '#ffffff' : theme.text }]}>{label}</ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: { borderRadius: 6, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 8, alignItems: 'center' },
  text: { fontSize: 14, lineHeight: 20, fontWeight: 600 },
});
