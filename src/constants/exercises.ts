import { BodyReport, Exercise, WorkoutPlanExercise, FitnessPath, GymExperience } from '@/types/fitness';

export const EXERCISE_DATABASE: Exercise[] = [
  {
    id: 'goblet-squat',
    name: 'Goblet Squat',
    muscleGroup: 'Legs',
    difficulty: 'beginner',
    equipment: 'gym',
    pathSuitability: ['cutting', 'bulking', 'health', 'defaultFitness'],
    instructions: ['Hold one dumbbell close to the chest.', 'Sit between the hips with knees tracking over toes.', 'Stand tall and squeeze glutes at the top.'],
    commonMistakes: ['Letting knees collapse inward.', 'Rounding the lower back.', 'Rushing depth before control.'],
    setsReps: '3 sets x 10-12 reps',
    importance: 86,
  },
  {
    id: 'barbell-squat',
    name: 'Barbell Back Squat',
    muscleGroup: 'Legs',
    difficulty: 'intermediate',
    equipment: 'gym',
    pathSuitability: ['bulking', 'bodybuilding'],
    instructions: ['Set the bar across upper back.', 'Brace before each rep.', 'Squat to controlled depth and drive through mid-foot.'],
    commonMistakes: ['Losing brace at the bottom.', 'Good-morning the weight up.', 'Adding load before stable technique.'],
    setsReps: '4 sets x 5-8 reps',
    importance: 96,
  },
  {
    id: 'bench-press',
    name: 'Bench Press',
    muscleGroup: 'Chest',
    difficulty: 'intermediate',
    equipment: 'gym',
    pathSuitability: ['bulking', 'bodybuilding', 'cutting'],
    instructions: ['Set shoulder blades back and down.', 'Lower bar to lower chest with control.', 'Press up while keeping feet planted.'],
    commonMistakes: ['Flaring elbows too wide.', 'Bouncing the bar.', 'Lifting hips off the bench.'],
    setsReps: '4 sets x 6-10 reps',
    importance: 94,
  },
  {
    id: 'lat-pulldown',
    name: 'Lat Pulldown',
    muscleGroup: 'Back',
    difficulty: 'beginner',
    equipment: 'gym',
    pathSuitability: ['cutting', 'bulking', 'bodybuilding', 'health', 'defaultFitness'],
    instructions: ['Grip just outside shoulder width.', 'Pull elbows down toward ribs.', 'Control the handle back overhead.'],
    commonMistakes: ['Leaning too far back.', 'Pulling with biceps only.', 'Shrugging shoulders into ears.'],
    setsReps: '3 sets x 10-12 reps',
    importance: 89,
  },
  {
    id: 'dumbbell-row',
    name: 'Dumbbell Row',
    muscleGroup: 'Back',
    difficulty: 'beginner',
    equipment: 'gym',
    pathSuitability: ['cutting', 'bulking', 'bodybuilding', 'health', 'defaultFitness'],
    instructions: ['Support one hand on bench.', 'Pull dumbbell toward hip.', 'Pause briefly and lower under control.'],
    commonMistakes: ['Twisting the torso hard.', 'Pulling toward the shoulder.', 'Dropping the weight quickly.'],
    setsReps: '3 sets x 8-12 reps each side',
    importance: 87,
  },
  {
    id: 'romanian-deadlift',
    name: 'Romanian Deadlift',
    muscleGroup: 'Hamstrings',
    difficulty: 'intermediate',
    equipment: 'gym',
    pathSuitability: ['bulking', 'bodybuilding', 'cutting'],
    instructions: ['Start tall with soft knees.', 'Push hips back while keeping spine neutral.', 'Stand by driving hips forward.'],
    commonMistakes: ['Squatting the movement.', 'Rounding the back.', 'Letting weight drift away from legs.'],
    setsReps: '3 sets x 8-10 reps',
    importance: 91,
  },
  {
    id: 'incline-dumbbell-press',
    name: 'Incline Dumbbell Press',
    muscleGroup: 'Upper Chest',
    difficulty: 'intermediate',
    equipment: 'gym',
    pathSuitability: ['bodybuilding', 'bulking'],
    instructions: ['Set bench to a low incline.', 'Lower dumbbells with elbows slightly tucked.', 'Press up and in without clanking weights.'],
    commonMistakes: ['Using too steep an incline.', 'Shortening the lower range.', 'Losing wrist alignment.'],
    setsReps: '3-4 sets x 8-12 reps',
    importance: 90,
  },
  {
    id: 'lateral-raise',
    name: 'Dumbbell Lateral Raise',
    muscleGroup: 'Shoulders',
    difficulty: 'beginner',
    equipment: 'gym',
    pathSuitability: ['bodybuilding', 'bulking', 'cutting'],
    instructions: ['Stand tall with soft elbows.', 'Raise dumbbells to shoulder height.', 'Lower slowly and keep tension.'],
    commonMistakes: ['Swinging with hips.', 'Shrugging traps.', 'Going too heavy.'],
    setsReps: '3 sets x 12-20 reps',
    importance: 84,
  },
  {
    id: 'leg-press',
    name: 'Leg Press',
    muscleGroup: 'Legs',
    difficulty: 'beginner',
    equipment: 'gym',
    pathSuitability: ['bodybuilding', 'bulking', 'cutting'],
    instructions: ['Place feet shoulder-width on platform.', 'Lower until hips stay stable.', 'Press without locking knees hard.'],
    commonMistakes: ['Lifting hips from pad.', 'Cutting reps too short.', 'Locking knees aggressively.'],
    setsReps: '3-4 sets x 10-15 reps',
    importance: 88,
  },
  {
    id: 'treadmill-incline-walk',
    name: 'Incline Treadmill Walk',
    muscleGroup: 'Cardio',
    difficulty: 'beginner',
    equipment: 'cardio',
    pathSuitability: ['cutting', 'health', 'defaultFitness'],
    instructions: ['Set an incline you can sustain.', 'Keep posture tall and hands light.', 'Walk at a pace that allows steady breathing.'],
    commonMistakes: ['Holding rails tightly.', 'Setting incline too high too soon.', 'Turning cardio into a sprint every session.'],
    setsReps: '20-30 minutes',
    importance: 82,
  },
  {
    id: 'push-up',
    name: 'Push-Up',
    muscleGroup: 'Chest',
    difficulty: 'beginner',
    equipment: 'bodyweight',
    pathSuitability: ['health', 'defaultFitness', 'cutting'],
    instructions: ['Set hands under shoulders.', 'Keep ribs and hips connected.', 'Lower with control and press the floor away.'],
    commonMistakes: ['Sagging hips.', 'Half reps without control.', 'Neck reaching toward floor.'],
    setsReps: '3 sets x 6-15 reps',
    importance: 76,
  },
  {
    id: 'bodyweight-lunge',
    name: 'Bodyweight Lunge',
    muscleGroup: 'Legs',
    difficulty: 'beginner',
    equipment: 'bodyweight',
    pathSuitability: ['health', 'defaultFitness', 'cutting'],
    instructions: ['Step forward with control.', 'Drop back knee toward floor.', 'Push through front foot to stand.'],
    commonMistakes: ['Stepping too narrow.', 'Knee collapsing inward.', 'Pushing off the back foot too much.'],
    setsReps: '3 sets x 8-10 reps each side',
    importance: 74,
  },
];

export function buildWorkoutRecommendations({
  selectedPath,
  bodyReport,
}: {
  selectedPath: FitnessPath;
  bodyReport: BodyReport;
}): WorkoutPlanExercise[] {
  const experience = bodyReport.gymExperience ?? 'beginner';
  const hasGym = bodyReport.gymAccess === 'yes';
  const timeMinutes = parseTimeMinutes(bodyReport.timeAvailablePerDay);
  const genderNote = bodyReport.gender.trim() ? `balanced for ${bodyReport.gender.trim()} profile` : 'balanced full-body profile';
  const filtered = EXERCISE_DATABASE.filter((exercise) => {
    const equipmentAllowed = hasGym ? true : exercise.equipment === 'bodyweight' || exercise.equipment === 'cardio';
    return equipmentAllowed && exercise.pathSuitability.includes(selectedPath);
  });

  return filtered
    .map((exercise) => ({
      ...exercise,
      rank: 0,
      recommendationReason: getReason(exercise, selectedPath, experience, timeMinutes, genderNote),
      importance: exercise.importance + getExperienceBoost(exercise.difficulty, experience) + getPathBoost(exercise, selectedPath, hasGym),
    }))
    .sort((a, b) => b.importance - a.importance)
    .slice(0, getPlanSize(timeMinutes))
    .map((exercise, index) => ({ ...exercise, rank: index + 1 }));
}

function getReason(
  exercise: Exercise,
  selectedPath: FitnessPath,
  experience: GymExperience,
  timeMinutes: number,
  genderNote: string,
) {
  const pathCopy: Record<FitnessPath, string> = {
    cutting: 'supports fat-loss friendly strength while leaving room for cardio',
    bulking: 'prioritizes progressive overload and compound strength',
    bodybuilding: 'fits hypertrophy work and muscle-group split structure',
    health: 'keeps movement approachable and repeatable',
    defaultFitness: 'keeps movement approachable and repeatable',
  };

  return `${pathCopy[selectedPath]}; ${experience} difficulty fit; ${timeMinutes} minute session; ${genderNote}; targets ${exercise.muscleGroup}.`;
}

function getExperienceBoost(difficulty: Exercise['difficulty'], experience: GymExperience) {
  if (difficulty === experience) {
    return 12;
  }

  if (experience === 'advanced' && difficulty === 'intermediate') {
    return 7;
  }

  if (experience === 'beginner' && difficulty === 'beginner') {
    return 10;
  }

  return difficulty === 'advanced' && experience === 'beginner' ? -30 : 0;
}

function getPathBoost(exercise: Exercise, selectedPath: FitnessPath, hasGym: boolean) {
  if (selectedPath === 'cutting' && exercise.equipment === 'cardio') {
    return 18;
  }

  if (selectedPath === 'bulking' && ['barbell-squat', 'bench-press', 'romanian-deadlift'].includes(exercise.id)) {
    return 18;
  }

  if (selectedPath === 'bodybuilding' && ['incline-dumbbell-press', 'lateral-raise', 'leg-press'].includes(exercise.id)) {
    return 18;
  }

  return hasGym ? 4 : 0;
}

function getPlanSize(timeMinutes: number) {
  if (timeMinutes < 35) {
    return 4;
  }

  if (timeMinutes > 70) {
    return 7;
  }

  return 6;
}

function parseTimeMinutes(value: string) {
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 45;
}
