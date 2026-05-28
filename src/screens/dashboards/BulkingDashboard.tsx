import { DashboardLayout } from '@/components/DashboardLayout';
import { InfoCard } from '@/components/InfoCard';

export function BulkingDashboard() {
  return (
    <DashboardLayout
      path="bulking"
      eyebrow="Bulking world"
      title="Surplus with structure."
      subtitle="Meal completion, strength intent, calories, and recovery live at the center of this path."
      metrics={[
        {
          label: 'Meals Completed',
          value: 'Coming soon',
          accent: '#f97316',
          helper: 'Future meal plan completion and nutrition reminders.',
        },
        {
          label: 'Calories Consumed',
          value: 'Plan',
          unit: 'kcal',
          accent: '#fb923c',
          helper: 'From your stored fitness plan.',
        },
        {
          label: 'Protein',
          value: 'Plan',
          unit: 'g',
          accent: '#eab308',
          helper: 'From your stored fitness plan.',
        },
        {
          label: 'Workout',
          value: 'Done',
          accent: '#ea580c',
          helper: 'Strength progression and split details later.',
        },
      ]}
      disciplineItems={['Meals completed', 'Workout done', 'Water completed']}
    >
      <InfoCard
        title="Strength focus"
        subtitle="The goal is controlled gain: enough food, hard training, and consistent recovery."
        accent="#f97316"
      />
    </DashboardLayout>
  );
}
