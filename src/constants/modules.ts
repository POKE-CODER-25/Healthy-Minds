import { FitnessPath, ModuleKey } from '@/types/fitness';

export type ModuleCard = {
  key: ModuleKey;
  title: string;
  route: '/diet' | '/gym' | '/tracking' | '/level-up';
  action: string;
  icon: string;
};

export type ModuleContent = {
  eyebrow: string;
  title: string;
  subtitle: string;
  stats: { label: string; value: string }[];
  focus: string[];
  plan: { title: string; detail: string }[];
};

export const MODULE_CARDS: ModuleCard[] = [
  {
    key: 'diet',
    title: 'Diet',
    route: '/diet',
    action: 'Plan meals',
    icon: 'D',
  },
  {
    key: 'gym',
    title: 'Gym',
    route: '/gym',
    action: 'Open training',
    icon: 'G',
  },
  {
    key: 'tracking',
    title: 'Tracking',
    route: '/tracking',
    action: 'Log progress',
    icon: 'T',
  },
  {
    key: 'levelUp',
    title: 'Level Up',
    route: '/level-up',
    action: 'Build streaks',
    icon: 'L',
  },
];

export const MODULE_CONTENT: Record<ModuleKey, Record<FitnessPath, ModuleContent>> = {
  diet: {
    cutting: {
      eyebrow: 'Cutting diet',
      title: 'Deficit meals without guesswork.',
      subtitle: 'Keep protein high, calories controlled, and hunger predictable while cutting.',
      stats: [
        { label: 'calorie target', value: '1,850' },
        { label: 'protein', value: '145g' },
        { label: 'meals', value: '4' },
      ],
      focus: ['Lean protein each meal', 'High-volume vegetables', 'Hydration before snacks'],
      plan: [
        { title: 'Breakfast', detail: 'Protein-forward meal with slow carbs and fruit.' },
        { title: 'Lunch', detail: 'Lean protein bowl with vegetables and measured carbs.' },
        { title: 'Dinner', detail: 'Light, filling plate that protects the deficit.' },
      ],
    },
    bulking: {
      eyebrow: 'Bulking diet',
      title: 'Surplus meals with structure.',
      subtitle: 'Push calories up through repeatable meals, protein consistency, and recovery fuel.',
      stats: [
        { label: 'calorie target', value: '3,050' },
        { label: 'protein', value: '170g' },
        { label: 'meals', value: '5' },
      ],
      focus: ['Calorie-dense staples', 'Protein every 3-4 hours', 'Carbs around training'],
      plan: [
        { title: 'Meal 1', detail: 'Oats, eggs or paneer, fruit, and milk.' },
        { title: 'Training meal', detail: 'Rice or potatoes with protein and easy digestion.' },
        { title: 'Before bed', detail: 'Slow protein and fats to support recovery.' },
      ],
    },
    bodybuilding: {
      eyebrow: 'Bodybuilding diet',
      title: 'Macros built for physique detail.',
      subtitle: 'Advanced meal timing, protein distribution, and body composition discipline.',
      stats: [
        { label: 'calorie target', value: '2,650' },
        { label: 'protein', value: '190g' },
        { label: 'macro hit', value: '86%' },
      ],
      focus: ['Precise protein distribution', 'Training-day carb timing', 'Weekly weight trend review'],
      plan: [
        { title: 'Pre-workout', detail: 'Fast carbs and lean protein 60-90 minutes before lifting.' },
        { title: 'Post-workout', detail: 'High-carb meal with complete protein.' },
        { title: 'Check-in', detail: 'Adjust intake from weight, photos, and performance.' },
      ],
    },
    health: {
      eyebrow: 'Health diet',
      title: 'Balanced nutrition that is easy to keep.',
      subtitle: 'Simple meals, hydration, and steady energy without strict transformation pressure.',
      stats: [
        { label: 'meal rhythm', value: '3-4' },
        { label: 'water', value: '2.4L' },
        { label: 'fiber', value: '30g' },
      ],
      focus: ['Whole foods first', 'Consistent meal timing', 'Enough water and fiber'],
      plan: [
        { title: 'Morning', detail: 'Protein, fruit, and a steady carb source.' },
        { title: 'Afternoon', detail: 'Colorful plate with vegetables and filling protein.' },
        { title: 'Evening', detail: 'Light, satisfying dinner that supports sleep.' },
      ],
    },
    defaultFitness: {
      eyebrow: 'Health diet',
      title: 'Balanced nutrition that is easy to keep.',
      subtitle: 'Simple meals, hydration, and steady energy without strict transformation pressure.',
      stats: [
        { label: 'meal rhythm', value: '3-4' },
        { label: 'water', value: '2.4L' },
        { label: 'fiber', value: '30g' },
      ],
      focus: ['Whole foods first', 'Consistent meal timing', 'Enough water and fiber'],
      plan: [
        { title: 'Morning', detail: 'Protein, fruit, and a steady carb source.' },
        { title: 'Afternoon', detail: 'Colorful plate with vegetables and filling protein.' },
        { title: 'Evening', detail: 'Light, satisfying dinner that supports sleep.' },
      ],
    },
  },
  gym: {
    cutting: {
      eyebrow: 'Cutting gym',
      title: 'Keep strength while fat comes off.',
      subtitle: 'A balanced plan with resistance training, cardio, and recovery control.',
      stats: [
        { label: 'lift days', value: '4' },
        { label: 'cardio', value: '3x' },
        { label: 'steps', value: '10k' },
      ],
      focus: ['Preserve compound strength', 'Zone 2 cardio', 'Avoid junk volume'],
      plan: [
        { title: 'Upper strength', detail: 'Press, row, pull, and arms with controlled volume.' },
        { title: 'Lower strength', detail: 'Squat or hinge focus plus calves and core.' },
        { title: 'Conditioning', detail: 'Low-impact cardio after lifts or on recovery days.' },
      ],
    },
    bulking: {
      eyebrow: 'Bulking gym',
      title: 'Progressive overload with recovery.',
      subtitle: 'Train hard enough to grow, then recover enough to repeat the work.',
      stats: [
        { label: 'lift days', value: '5' },
        { label: 'top sets', value: '12' },
        { label: 'deload', value: 'Wk 6' },
      ],
      focus: ['Add reps or load weekly', 'Prioritize big lifts', 'Sleep and food after training'],
      plan: [
        { title: 'Push', detail: 'Chest, shoulders, triceps with a heavy press anchor.' },
        { title: 'Pull', detail: 'Rows, pulldowns, rear delts, and biceps.' },
        { title: 'Legs', detail: 'Squat or press, hinge, extensions, curls, and calves.' },
      ],
    },
    bodybuilding: {
      eyebrow: 'Bodybuilding gym',
      title: 'Split work for complete development.',
      subtitle: 'Higher detail training with weak-point work, volume targets, and physique feedback.',
      stats: [
        { label: 'split', value: 'PPL' },
        { label: 'sets', value: '68' },
        { label: 'posing', value: '2x' },
      ],
      focus: ['Track every working set', 'Bias weak muscle groups', 'Pose or mobility after sessions'],
      plan: [
        { title: 'Push detail', detail: 'Incline press, lateral raises, flyes, and triceps volume.' },
        { title: 'Pull detail', detail: 'Lat width, upper back thickness, rear delts, and curls.' },
        { title: 'Leg detail', detail: 'Quads, hamstrings, glutes, calves, and controlled tempo.' },
      ],
    },
    health: {
      eyebrow: 'Health gym',
      title: 'Move well and build capacity.',
      subtitle: 'A flexible routine for strength, mobility, heart health, and consistency.',
      stats: [
        { label: 'sessions', value: '3' },
        { label: 'mobility', value: '10m' },
        { label: 'walks', value: '5' },
      ],
      focus: ['Full-body strength', 'Daily mobility', 'Comfortable cardio'],
      plan: [
        { title: 'Full body A', detail: 'Squat, push, row, hinge, and carry.' },
        { title: 'Full body B', detail: 'Lunge, pull, press, core, and easy cardio.' },
        { title: 'Recovery', detail: 'Walk, stretch, and keep joints feeling good.' },
      ],
    },
    defaultFitness: {
      eyebrow: 'Health gym',
      title: 'Move well and build capacity.',
      subtitle: 'A flexible routine for strength, mobility, heart health, and consistency.',
      stats: [
        { label: 'sessions', value: '3' },
        { label: 'mobility', value: '10m' },
        { label: 'walks', value: '5' },
      ],
      focus: ['Full-body strength', 'Daily mobility', 'Comfortable cardio'],
      plan: [
        { title: 'Full body A', detail: 'Squat, push, row, hinge, and carry.' },
        { title: 'Full body B', detail: 'Lunge, pull, press, core, and easy cardio.' },
        { title: 'Recovery', detail: 'Walk, stretch, and keep joints feeling good.' },
      ],
    },
  },
  tracking: {
    cutting: {
      eyebrow: 'Cutting tracking',
      title: 'Watch the trend, not one weigh-in.',
      subtitle: 'Track adherence, weight trend, steps, water, and recovery while calories stay lower.',
      stats: [
        { label: 'trend', value: '-0.6kg' },
        { label: 'adherence', value: '88%' },
        { label: 'water', value: '2.4L' },
      ],
      focus: ['Weekly average weight', 'Diet adherence', 'Steps and water'],
      plan: [
        { title: 'Morning log', detail: 'Weight, sleep, and energy before the day starts.' },
        { title: 'Daily close', detail: 'Diet, water, steps, and training completion.' },
        { title: 'Weekly review', detail: 'Adjust only from the weekly trend.' },
      ],
    },
    bulking: {
      eyebrow: 'Bulking tracking',
      title: 'Measure growth without drifting.',
      subtitle: 'Keep the surplus controlled by watching weight gain, lifts, calories, and recovery.',
      stats: [
        { label: 'trend', value: '+0.3kg' },
        { label: 'calories', value: '94%' },
        { label: 'PRs', value: '3' },
      ],
      focus: ['Weight gain pace', 'Strength progression', 'Meal completion'],
      plan: [
        { title: 'Lift log', detail: 'Record top sets and next progression target.' },
        { title: 'Nutrition log', detail: 'Mark meals, calories, protein, and hunger.' },
        { title: 'Recovery log', detail: 'Sleep, soreness, and readiness for the next lift.' },
      ],
    },
    bodybuilding: {
      eyebrow: 'Bodybuilding tracking',
      title: 'Physique feedback in one place.',
      subtitle: 'Use photos, measurements, lifts, macros, and streaks to refine the plan.',
      stats: [
        { label: 'photos', value: 'Wk 6' },
        { label: 'macros', value: '91%' },
        { label: 'streak', value: '42' },
      ],
      focus: ['Photos and measurements', 'Macro precision', 'Workout volume'],
      plan: [
        { title: 'Daily log', detail: 'Macros, workout split, sleep, and discipline score.' },
        { title: 'Photo check', detail: 'Front, side, and back photos under consistent lighting.' },
        { title: 'Coach note', detail: 'Summarize what should change next week.' },
      ],
    },
    health: {
      eyebrow: 'Health tracking',
      title: 'Simple wellness signals.',
      subtitle: 'Track sleep, movement, hydration, mood, and consistency without pressure.',
      stats: [
        { label: 'sleep', value: '7h' },
        { label: 'steps', value: '7.2k' },
        { label: 'mood', value: 'Good' },
      ],
      focus: ['Sleep rhythm', 'Daily movement', 'Energy and mood'],
      plan: [
        { title: 'Morning', detail: 'Energy, sleep quality, and today focus.' },
        { title: 'Afternoon', detail: 'Movement, hydration, and meal rhythm.' },
        { title: 'Evening', detail: 'Mood, stress, and recovery note.' },
      ],
    },
    defaultFitness: {
      eyebrow: 'Health tracking',
      title: 'Simple wellness signals.',
      subtitle: 'Track sleep, movement, hydration, mood, and consistency without pressure.',
      stats: [
        { label: 'sleep', value: '7h' },
        { label: 'steps', value: '7.2k' },
        { label: 'mood', value: 'Good' },
      ],
      focus: ['Sleep rhythm', 'Daily movement', 'Energy and mood'],
      plan: [
        { title: 'Morning', detail: 'Energy, sleep quality, and today focus.' },
        { title: 'Afternoon', detail: 'Movement, hydration, and meal rhythm.' },
        { title: 'Evening', detail: 'Mood, stress, and recovery note.' },
      ],
    },
  },
  levelUp: {
    cutting: {
      eyebrow: 'Cutting level up',
      title: 'Earn progress through adherence.',
      subtitle: 'Convert deficit discipline, steps, hydration, and training into weekly levels.',
      stats: [
        { label: 'level', value: '8' },
        { label: 'xp', value: '420' },
        { label: 'streak', value: '14' },
      ],
      focus: ['No missed logs', 'Step target streak', 'Weekly deficit consistency'],
      plan: [
        { title: 'Daily XP', detail: 'Earn points for diet, workout, water, and sleep.' },
        { title: 'Weekly badge', detail: 'Complete five deficit days without skipping protein.' },
        { title: 'Boss check', detail: 'Review trend and unlock the next difficulty.' },
      ],
    },
    bulking: {
      eyebrow: 'Bulking level up',
      title: 'Turn surplus work into strength levels.',
      subtitle: 'Reward meals, progressive lifts, sleep, and weight gain control.',
      stats: [
        { label: 'level', value: '6' },
        { label: 'xp', value: '510' },
        { label: 'PRs', value: '3' },
      ],
      focus: ['Hit meal targets', 'Progress one lift', 'Protect sleep'],
      plan: [
        { title: 'Meal streak', detail: 'Complete all planned meals for bonus XP.' },
        { title: 'Strength quest', detail: 'Add load, reps, or cleaner form to a main lift.' },
        { title: 'Recovery badge', detail: 'Stack sleep and hydration across the week.' },
      ],
    },
    bodybuilding: {
      eyebrow: 'Bodybuilding level up',
      title: 'Advanced milestones for physique discipline.',
      subtitle: 'Build status through split completion, macro precision, photos, and consistency.',
      stats: [
        { label: 'level', value: '12' },
        { label: 'xp', value: '860' },
        { label: 'badges', value: '9' },
      ],
      focus: ['Complete the split', 'Hit macros tightly', 'Log physique evidence'],
      plan: [
        { title: 'Split master', detail: 'Finish every session and record working sets.' },
        { title: 'Macro elite', detail: 'Stay inside the planned macro range for five days.' },
        { title: 'Physique review', detail: 'Unlock a weekly badge after photos and measurements.' },
      ],
    },
    health: {
      eyebrow: 'Health level up',
      title: 'Level up consistency gently.',
      subtitle: 'Build a sustainable wellness streak through movement, sleep, hydration, and calm routines.',
      stats: [
        { label: 'level', value: '4' },
        { label: 'xp', value: '260' },
        { label: 'streak', value: '9' },
      ],
      focus: ['Walk most days', 'Keep sleep steady', 'Drink enough water'],
      plan: [
        { title: 'Daily rhythm', detail: 'Earn XP for movement, water, sleep, and a short check-in.' },
        { title: 'Calm badge', detail: 'Complete three recovery actions in a week.' },
        { title: 'Path unlock', detail: 'Use consistency to decide whether to choose a transformation path.' },
      ],
    },
    defaultFitness: {
      eyebrow: 'Health level up',
      title: 'Level up consistency gently.',
      subtitle: 'Build a sustainable wellness streak through movement, sleep, hydration, and calm routines.',
      stats: [
        { label: 'level', value: '4' },
        { label: 'xp', value: '260' },
        { label: 'streak', value: '9' },
      ],
      focus: ['Walk most days', 'Keep sleep steady', 'Drink enough water'],
      plan: [
        { title: 'Daily rhythm', detail: 'Earn XP for movement, water, sleep, and a short check-in.' },
        { title: 'Calm badge', detail: 'Complete three recovery actions in a week.' },
        { title: 'Path unlock', detail: 'Use consistency to decide whether to choose a transformation path.' },
      ],
    },
  },
};
