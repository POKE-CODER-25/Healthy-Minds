import { StyleSheet, Text, View } from 'react-native';

import { DashboardLayout } from '@/components/DashboardLayout';
import { InfoCard } from '@/components/InfoCard';
import { Colors, Spacing } from '@/constants/theme';

export function BodybuildingDashboard() {
  return (
    <DashboardLayout
      path="bodybuilding"
      eyebrow="Bodybuilding world"
      title="Advanced physique discipline."
      subtitle="A premium progression space for split tracking, protein, physique updates, and achievements."
      metrics={[
        {
          label: 'Workout Split',
          value: 'Push',
          accent: '#b88900',
          helper: 'Future gym split progression and exercise history.',
        },
        {
          label: 'Protein',
          value: '168',
          unit: 'g',
          accent: '#d6a21b',
          helper: 'Placeholder for advanced macro adherence.',
        },
        {
          label: 'Physique Progress',
          value: 'Week 6',
          accent: '#8f6d0c',
          helper: 'Future progress photos, measurements, and comparison tools.',
        },
        {
          label: 'Advanced Streak',
          value: '42',
          unit: 'days',
          accent: '#c69c2f',
          helper: 'High-discipline streak UI for advanced users.',
        },
      ]}
      disciplineItems={['Split completed', 'Protein target hit', 'Posing or mobility', 'Sleep locked', 'Progress logged']}
    >
      <InfoCard title="Achievements" subtitle="Placeholder medals for long-term transformation milestones." accent="#b88900">
        <View style={styles.achievements}>
          {['Iron Week', 'Protein Pro', 'Split Master'].map((achievement) => (
            <View key={achievement} style={styles.achievement}>
              <Text style={styles.achievementText}>{achievement}</Text>
            </View>
          ))}
        </View>
      </InfoCard>
    </DashboardLayout>
  );
}

const styles = StyleSheet.create({
  achievements: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  achievement: {
    backgroundColor: '#fff8df',
    borderColor: '#ead08a',
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
  },
  achievementText: {
    color: Colors.light.text,
    fontSize: 13,
    fontWeight: '900',
  },
});
