import { FitnessPath, TrackingMetric } from '@/types/fitness';

export const PATH_LABELS: Record<FitnessPath, string> = {
  cutting: 'Cutting',
  bulking: 'Bulking',
  bodybuilding: 'Bodybuilding',
  health: 'Health',
  defaultFitness: 'Health',
};

export const PATH_THEMES = {
  cutting: {
    accent: '#2f80ed',
    soft: '#eaf5ff',
    medium: '#bfe2ff',
    text: '#10233f',
    surface: '#ffffff',
  },
  bulking: {
    accent: '#f97316',
    soft: '#fff3e7',
    medium: '#ffd5a8',
    text: '#35200d',
    surface: '#fffaf3',
  },
  bodybuilding: {
    accent: '#b88900',
    soft: '#fff8df',
    medium: '#ead08a',
    text: '#271f0c',
    surface: '#fffdf7',
  },
  health: {
    accent: '#2f9e66',
    soft: '#ecfdf4',
    medium: '#b9ebce',
    text: '#10281c',
    surface: '#ffffff',
  },
  defaultFitness: {
    accent: '#2f9e66',
    soft: '#ecfdf4',
    medium: '#b9ebce',
    text: '#10281c',
    surface: '#ffffff',
  },
} as const;

export const BASE_TRACKING_METRICS: TrackingMetric[] = [
  {
    label: 'Steps',
    value: 'Manual',
    accent: '#2f80ed',
    helper: 'Use Tracking for real device pedometer data on mobile, or manual mode on web.',
  },
  {
    label: 'Heart Rate',
    value: 'Coming soon',
    accent: '#ef476f',
    helper: 'No heart-rate or wearable sync is enabled.',
  },
  {
    label: 'Calories Burned',
    value: 'Estimate',
    accent: '#f97316',
    helper: 'Tracking uses a rough step-based estimate only.',
  },
  {
    label: 'Water Intake',
    value: 'Coming soon',
    accent: '#06a6d7',
    helper: 'Hydration logging is not enabled yet.',
  },
  {
    label: 'Sleep',
    value: 'Coming soon',
    accent: '#7c3aed',
    helper: 'No sleep data source is connected.',
  },
];
