import { DashboardLayout } from '@/components/DashboardLayout';
import { InfoCard } from '@/components/InfoCard';

export function CuttingDashboard() {
  return (
    <DashboardLayout
      path="cutting"
      eyebrow="Cutting world"
      title="Deficit with precision."
      subtitle="A sharp, calm dashboard for fat loss, cardio consistency, hydration, and daily discipline."
      metrics={[
        {
          label: 'Steps',
          value: '9,420',
          unit: 'today',
          accent: '#2f80ed',
          helper: 'Future Google Fit, Apple Health, and real movement tracking.',
        },
        {
          label: 'Calories Burned',
          value: '612',
          unit: 'kcal',
          accent: '#38bdf8',
          helper: 'Workout and device sensor calorie estimates later.',
        },
        {
          label: 'Water Intake',
          value: '2.4',
          unit: 'L',
          accent: '#06a6d7',
          helper: 'Hydration target completion and reminders.',
        },
        {
          label: 'Fasting Timer',
          value: '13:20',
          accent: '#60a5fa',
          helper: 'Placeholder for fasting windows and alerts.',
        },
      ]}
      disciplineItems={['Workout done', 'Diet followed', 'Water completed', 'Sleep logged']}
    >
      <InfoCard
        title="Fat loss focus"
        subtitle="Keep the deficit steady. Your system rewards completion, not punishment."
        accent="#2f80ed"
      />
    </DashboardLayout>
  );
}
