import { ReactNode } from 'react';
import { ScrollView, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';

import { MaxContentWidth, Spacing } from '@/constants/theme';

type AppShellProps = {
  children: ReactNode;
  scroll?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function AppShell({ children, scroll = true, style }: AppShellProps) {
  const content = <View style={[styles.content, style]}>{children}</View>;

  return (
    <LinearGradient colors={['#fbfefc', '#eef8f2', '#f7fbff']} locations={[0, 0.52, 1]} style={styles.background}>
      <LinearGradient pointerEvents="none" colors={['rgba(47,158,102,0.18)', 'rgba(255,255,255,0)']} style={styles.washTop} />
      <LinearGradient pointerEvents="none" colors={['rgba(47,128,237,0.12)', 'rgba(255,255,255,0)']} style={styles.washBottom} />
      <SafeAreaView style={styles.safeArea}>
        {scroll ? (
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {content}
          </ScrollView>
        ) : (
          content
        )}
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  scrollContent: {
    flexGrow: 1,
  },
  content: {
    flex: 1,
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.four,
    paddingBottom: Spacing.five,
  },
  washTop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 220,
  },
  washBottom: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 260,
  },
});
