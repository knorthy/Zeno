import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

// GitHub-style top bar: title on the left, optional action on the right.
export function ScreenHeader({ title, action }: { title: string; action?: React.ReactNode }) {
  const theme = useTheme();
  const { top } = useSafeAreaInsets();

  return (
    <View
      style={[styles.bar, { paddingTop: top + Spacing.two, backgroundColor: theme.backgroundElement, borderColor: theme.border }]}>
      <ThemedText style={styles.title}>{title}</ThemedText>
      {action}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: Spacing.three, paddingBottom: Spacing.two + 4, borderBottomWidth: 1,
  },
  title: { fontSize: 20, lineHeight: 28, fontWeight: 700 },
});
