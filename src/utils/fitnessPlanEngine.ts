import { BodyReport, FitnessPath, FitnessPlan, GymExperience, PathIntensity } from '@/types/fitness';

const activityMultipliers: Record<BodyReport['activityLevel'], number> = {
  beginner: 1.35,
  moderate: 1.55,
  active: 1.75,
};

const proteinPerKg: Record<FitnessPath, number> = {
  cutting: 1.8,
  bulking: 1.6,
  bodybuilding: 2,
  health: 1.2,
  defaultFitness: 1.2,
};

export function calculateFitnessPlan({
  uid,
  selectedPath,
  bodyReport,
}: {
  uid: string;
  selectedPath: FitnessPath;
  bodyReport: BodyReport;
}): FitnessPlan {
  const age = parsePositiveNumber(bodyReport.age, 28);
  const heightCm = parsePositiveNumber(bodyReport.height, 170);
  const weightKg = parsePositiveNumber(bodyReport.weight, 70);
  const gender = bodyReport.gender.trim().toLowerCase();
  const bmr = Math.round(getBmr({ gender, weightKg, heightCm, age }));
  const estimatedTdee = Math.round(bmr * activityMultipliers[bodyReport.activityLevel]);
  const dailyCalorieTarget = getCalorieTarget(estimatedTdee, selectedPath);
  const proteinTarget = Math.round(weightKg * proteinPerKg[selectedPath]);
  const fatCalories = getFatCalories(dailyCalorieTarget, selectedPath);
  const carbsTarget = Math.max(80, Math.round((dailyCalorieTarget - proteinTarget * 4 - fatCalories) / 4));
  const fiberTarget = Math.max(20, Math.round((dailyCalorieTarget / 1000) * 14));

  return {
    uid,
    selectedPath,
    bmr,
    estimatedTdee,
    dailyCalorieTarget,
    proteinTarget,
    carbsTarget,
    fiberTarget,
    calories: dailyCalorieTarget,
    protein: proteinTarget,
    carbs: carbsTarget,
    fiber: fiberTarget,
    stepGoal: getStepGoal({ selectedPath, bodyReport }),
    pathIntensity: getPathIntensity(selectedPath),
    calculatedFrom: {
      age,
      gender: gender || 'unspecified',
      heightCm,
      weightKg,
      activityLevel: bodyReport.activityLevel,
      gymAccess: bodyReport.gymAccess,
      gymExperience: bodyReport.gymExperience,
    },
    generatedAtIso: new Date().toISOString(),
  };
}

function getBmr({
  gender,
  weightKg,
  heightCm,
  age,
}: {
  gender: string;
  weightKg: number;
  heightCm: number;
  age: number;
}) {
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;

  if (['male', 'man', 'm'].includes(gender)) {
    return base + 5;
  }

  if (['female', 'woman', 'f'].includes(gender)) {
    return base - 161;
  }

  return base - 78;
}

function getCalorieTarget(tdee: number, selectedPath: FitnessPath) {
  if (selectedPath === 'cutting') {
    const deficit = clamp(Math.round(tdee * 0.18), 300, 750);
    return Math.max(1200, tdee - deficit);
  }

  if (selectedPath === 'bulking') {
    const surplus = clamp(Math.round(tdee * 0.1), 200, 450);
    return tdee + surplus;
  }

  if (selectedPath === 'bodybuilding') {
    const recompositionAdjustment = clamp(Math.round(tdee * 0.04), 100, 250);
    return tdee + recompositionAdjustment;
  }

  return tdee;
}

function getFatCalories(calories: number, selectedPath: FitnessPath) {
  if (selectedPath === 'cutting') {
    return calories * 0.25;
  }

  if (selectedPath === 'bulking') {
    return calories * 0.28;
  }

  return calories * 0.27;
}

function getStepGoal({ selectedPath, bodyReport }: { selectedPath: FitnessPath; bodyReport: BodyReport }) {
  const baseByPath: Record<FitnessPath, number> = {
    cutting: 10000,
    bulking: 7000,
    bodybuilding: 8000,
    health: 6500,
    defaultFitness: 6500,
  };
  const activityAdjustment: Record<BodyReport['activityLevel'], number> = {
    beginner: -1000,
    moderate: 0,
    active: 1000,
  };
  const gymAdjustment = bodyReport.gymAccess === 'yes' ? 0 : 500;
  const experienceAdjustment = getExperienceAdjustment(bodyReport.gymExperience);

  return Math.max(4000, baseByPath[selectedPath] + activityAdjustment[bodyReport.activityLevel] + gymAdjustment + experienceAdjustment);
}

function getExperienceAdjustment(experience?: GymExperience) {
  if (experience === 'advanced') {
    return 500;
  }

  if (experience === 'beginner') {
    return -500;
  }

  return 0;
}

function getPathIntensity(selectedPath: FitnessPath): PathIntensity {
  if (selectedPath === 'cutting') {
    return 'safe-deficit';
  }

  if (selectedPath === 'bulking') {
    return 'safe-surplus';
  }

  if (selectedPath === 'bodybuilding') {
    return 'recomposition';
  }

  return 'maintenance';
}

function parsePositiveNumber(value: string, fallback: number) {
  const parsed = Number.parseFloat(value.replace(/[^\d.]/g, ''));
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}
