import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, StyleSheet, Text, ViewStyle } from 'react-native';

import { Radius, Shadow, Spacing } from '@/constants/theme';

type PrimaryButtonProps = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  variant?: 'filled' | 'soft' | 'outline';
  accent?: string;
  style?: ViewStyle;
};

export function PrimaryButton({
  label,
  onPress,
  disabled,
  variant = 'filled',
  accent = '#2f9e66',
  style,
}: PrimaryButtonProps) {
  const isFilled = variant === 'filled';

  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        isFilled ? Shadow.soft : null,
        {
          backgroundColor: isFilled ? accent : 'rgba(255,255,255,0.86)',
          borderColor: variant === 'outline' ? `${accent}66` : `${accent}20`,
          opacity: disabled ? 0.55 : pressed ? 0.82 : 1,
          transform: [{ scale: pressed && !disabled ? 0.985 : 1 }],
        },
        style,
      ]}
    >
      {isFilled ? (
        <LinearGradient
          colors={[accent, softenAccent(accent)]}
          end={{ x: 1, y: 1 }}
          start={{ x: 0, y: 0 }}
          style={styles.gradient}
        >
          <Text style={styles.filledLabel}>{label}</Text>
        </LinearGradient>
      ) : (
        <Text style={[styles.label, { color: accent }]}>{label}</Text>
      )}
    </Pressable>
  );
}

function softenAccent(accent: string) {
  const overrides: Record<string, string> = {
    '#2f9e66': '#47b982',
    '#2f80ed': '#62b5ff',
    '#f97316': '#ffae4f',
    '#b88900': '#d9b33f',
  };

  return overrides[accent] ?? accent;
}

const styles = StyleSheet.create({
  button: {
    minHeight: 56,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    overflow: 'hidden',
  },
  gradient: {
    minHeight: 56,
    alignSelf: 'stretch',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.three,
  },
  label: {
    fontSize: 16,
    fontWeight: '800',
  },
  filledLabel: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '900',
    letterSpacing: 0,
  },
});
