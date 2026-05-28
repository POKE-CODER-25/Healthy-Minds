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
          value: 'Plan',
          accent: '#2f80ed',
          helper: 'From your stored fitness plan.',
        },
        {
          label: 'Calories Burned',
          value: 'Estimate',
          accent: '#38bdf8',
          helper: 'Step-based estimate in Tracking; not a target.',
        },
        {
          label: 'Water Intake',
          value: 'Coming soon',
          accent: '#06a6d7',
          helper: 'Hydration target completion is coming soon.',
        },
        {
          label: 'Fasting Timer',
          value: 'Coming soon',
          accent: '#60a5fa',
          helper: 'Fasting windows and alerts are coming soon.',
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
