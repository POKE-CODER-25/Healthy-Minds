import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors, Spacing } from '@/constants/theme';

type SegmentedOptionsProps<T extends string> = {
  label: string;
  value: T;
  options: readonly T[];
  onChange: (value: T) => void;
};

export function SegmentedOptions<T extends string>({
  label,
  value,
  options,
  onChange,
}: SegmentedOptionsProps<T>) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.options}>
        {options.map((option) => {
          const selected = option === value;

          return (
            <Pressable
              key={option}
              onPress={() => onChange(option)}
              style={[styles.option, selected && styles.optionSelected]}
            >
              <Text style={[styles.optionText, selected && styles.optionTextSelected]}>{option}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    gap: Spacing.two,
  },
  label: {
    color: Colors.light.text,
    fontSize: 13,
    fontWeight: '900',
  },
  options: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  option: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#e6efe9',
    backgroundColor: 'rgba(255,255,255,0.9)',
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
  },
  optionSelected: {
    borderColor: Colors.light.primary,
    backgroundColor: '#eaf8f0',
  },
  optionText: {
    color: Colors.light.muted,
    fontSize: 13,
    fontWeight: '800',
    textTransform: 'capitalize',
  },
  optionTextSelected: {
    color: Colors.light.primary,
  },
});
