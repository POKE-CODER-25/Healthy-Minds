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
    value: '7,240',
    unit: 'today',
    accent: '#2f80ed',
    helper: 'Google Fit, Apple Health, and device pedometer integration later.',
  },
  {
    label: 'Heart Rate',
    value: '74',
    unit: 'bpm',
    accent: '#ef476f',
    helper: 'Future Apple Health, wearable, or device sensor sync.',
  },
  {
    label: 'Calories Burned',
    value: '486',
    unit: 'kcal',
    accent: '#f97316',
    helper: 'Future movement and workout calorie estimation.',
  },
  {
    label: 'Water Intake',
    value: '2.1',
    unit: 'L',
    accent: '#06a6d7',
    helper: 'Manual tracking now, hydration device sync later.',
  },
  {
    label: 'Sleep',
    value: '7h 20m',
    accent: '#7c3aed',
    helper: 'Future sleep data from Apple Health, Google Fit, or wearables.',
  },
];
