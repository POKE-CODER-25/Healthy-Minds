import { BodyReport, FitnessPath, NutritionTotals } from '@/types/fitness';

export type DailyDietTargets = NutritionTotals & {
  bmr: number;
  maintenanceCalories: number;
  goal: FitnessPath;
};

const activityMultipliers: Record<BodyReport['activityLevel'], number> = {
  beginner: 1.35,
  moderate: 1.55,
  active: 1.725,
};

const calorieAdjustments: Record<FitnessPath, number> = {
  cutting: -500,
  bulking: 350,
  bodybuilding: 150,
  health: 0,
  defaultFitness: 0,
};

const proteinPerKg: Record<FitnessPath, number> = {
  cutting: 2,
  bulking: 1.8,
  bodybuilding: 2.2,
  health: 1.4,
  defaultFitness: 1.4,
};

export function calculateDailyDietTargets(report: BodyReport, selectedPath: FitnessPath): DailyDietTargets {
  const heightCm = parsePositiveNumber(report.height, 170);
  const weightKg = parsePositiveNumber(report.weight, 70);
  const age = parsePositiveNumber(report.age, 28);
  const normalizedGender = report.gender.trim().toLowerCase();
  const genderOffset = normalizedGender.startsWith('m') ? 5 : normalizedGender.startsWith('f') ? -161 : -78;
  const bmr = Math.round(10 * weightKg + 6.25 * heightCm - 5 * age + genderOffset);
  const maintenanceCalories = Math.round(bmr * activityMultipliers[report.activityLevel]);
  const calories = Math.max(1200, Math.round(maintenanceCalories + calorieAdjustments[selectedPath]));
  const protein = Math.round(weightKg * proteinPerKg[selectedPath]);
  const fatCaloriesForEstimate = calories * 0.25;
  const carbs = Math.max(80, Math.round((calories - protein * 4 - fatCaloriesForEstimate) / 4));
  const fiber = Math.max(20, Math.round((calories / 1000) * 14));

  return {
    bmr,
    maintenanceCalories,
    goal: selectedPath,
    calories,
    protein,
    carbs,
    fiber,
  };
}

function parsePositiveNumber(value: string, fallback: number) {
  const parsed = Number.parseFloat(value.replace(/[^\d.]/g, ''));
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}
