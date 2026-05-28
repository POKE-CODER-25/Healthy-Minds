import { Timestamp } from 'firebase/firestore';

export type FitnessPath = 'cutting' | 'bulking' | 'bodybuilding' | 'health' | 'defaultFitness';

export type ModuleKey = 'diet' | 'gym' | 'tracking' | 'levelUp';

export type MealType = 'breakfast' | 'lunch' | 'snack' | 'dinner';

export type GymExperience = 'beginner' | 'intermediate' | 'advanced';

export type ExerciseDifficulty = 'beginner' | 'intermediate' | 'advanced';

export type Exercise = {
  id: string;
  name: string;
  muscleGroup: string;
  difficulty: ExerciseDifficulty;
  equipment: 'gym' | 'home' | 'bodyweight' | 'cardio';
  pathSuitability: FitnessPath[];
  beginnerExplanation?: string;
  breathingCue?: string;
  safetyWarning?: string;
  targetMuscle?: string;
  secondaryMuscles?: string[];
  instructions: string[];
  commonMistakes: string[];
  setsReps: string;
  importance: number;
};

export type WorkoutPlanExercise = Exercise & {
  rank: number;
  recommendationReason: string;
};

export type WorkoutPlan = {
  uid: string;
  selectedPath: FitnessPath;
  generatedAtIso: string;
  exercises: WorkoutPlanExercise[];
};

export type WorkoutProgress = {
  uid: string;
  dateKey: string;
  selectedPath: FitnessPath;
  selectedExerciseIds: string[];
  completedExerciseIds: string[];
  updatedAtIso: string;
};

export type NotificationSettings = {
  uid: string;
  enabled: boolean;
  breakfastTime: string;
  lunchTime: string;
  dinnerTime: string;
  workoutReminderTime: string;
  hydrationEnabled: boolean;
  streakWarningsEnabled: boolean;
  stepGoalEnabled: boolean;
  sleepReminderTime: string;
  scheduledNotificationIds: string[];
  updatedAtIso: string;
};

export type NutritionTotals = {
  calories: number;
  protein: number;
  carbs: number;
  fiber: number;
};

export type PathIntensity = 'safe-deficit' | 'safe-surplus' | 'recomposition' | 'maintenance';

export type FitnessPlan = NutritionTotals & {
  uid: string;
  selectedPath: FitnessPath;
  bmr: number;
  estimatedTdee: number;
  dailyCalorieTarget: number;
  proteinTarget: number;
  carbsTarget: number;
  fiberTarget: number;
  stepGoal: number;
  pathIntensity: PathIntensity;
  calculatedFrom: {
    age: number;
    gender: string;
    heightCm: number;
    weightKg: number;
    activityLevel: BodyReport['activityLevel'];
    gymAccess: BodyReport['gymAccess'];
    gymExperience?: GymExperience;
  };
  generatedAtIso: string;
};

export type FoodLogEntry = NutritionTotals & {
  id: string;
  foodName: string;
  quantity: string;
  mealType: MealType;
  photoReference?: string;
  imageUrl?: string;
  imageStoragePath?: string;
  imageUploadedAtIso?: string;
  createdAtIso: string;
};

export type DailyMealLog = {
  uid: string;
  dateKey: string;
  entries: FoodLogEntry[];
  updatedAtIso: string;
};

export type DailyTrackingRecord = {
  uid: string;
  dateKey: string;
  selectedPath: FitnessPath;
  steps: number;
  dailyStepGoal: number;
  caloriesBurnedEstimate: number;
  heartPoints: number;
  activeMinutesEstimate: number;
  source: 'pedometer' | 'manual-web' | 'manual-device' | 'unavailable';
  updatedAtIso: string;
};

export type LevelUpState = {
  uid: string;
  currentStreak: number;
  cheatDaysRemaining: number;
  lastEvaluatedDate?: string;
  updatedAtIso: string;
};

export type LevelUpEvaluation = {
  uid: string;
  dateKey: string;
  selectedPath: FitnessPath;
  caloriesTotal: number;
  calorieTarget: number;
  calorieMin: number;
  calorieMax: number;
  proteinTotal: number;
  proteinTarget: number;
  stepsTotal: number;
  stepTarget: number;
  activeMinutesEstimate: number;
  trainingTarget: number;
  calorieSatisfied: boolean;
  proteinSatisfied: boolean;
  stepsSatisfied: boolean;
  trainingSatisfied: boolean;
  passed: boolean;
  streakSafe: boolean;
  atRisk: boolean;
  cheatDayConsumed: boolean;
  streakReset: boolean;
  previousStreak: number;
  resultingStreak: number;
  previousCheatDays: number;
  resultingCheatDays: number;
  evaluatedAtIso: string;
};

export type BodyReport = {
  height: string;
  weight: string;
  age: string;
  gender: string;
  foodType: 'veg' | 'non-veg' | 'egg' | 'hostel food';
  budget: 'low' | 'medium' | 'high';
  gymAccess: 'yes' | 'no';
  gymExperience?: GymExperience;
  trainingDaysPerWeek?: string;
  injuryLimitations?: string;
  activityLevel: 'beginner' | 'moderate' | 'active';
  timeAvailablePerDay: string;
  timezone?: string;
  locationCity?: string;
  locationRegion?: string;
  locationCountry?: string;
  locationLatitude?: number;
  locationLongitude?: number;
  locationPermissionStatus?: 'granted' | 'denied' | 'undetermined' | 'unavailable';
  locationUpdatedAtIso?: string;
};

export type UserProfile = {
  uid: string;
  email: string | null;
  displayName: string | null;
  selectedPath?: FitnessPath;
  pathLocked?: boolean;
  bodyReport?: BodyReport;
  timezone?: string;
  locationCity?: string;
  locationRegion?: string;
  locationCountry?: string;
  locationUpdatedAtIso?: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
  streak?: number;
  disciplineScore?: number;
};

export type TrackingMetric = {
  label: string;
  value: string;
  unit?: string;
  accent: string;
  helper: string;
};
