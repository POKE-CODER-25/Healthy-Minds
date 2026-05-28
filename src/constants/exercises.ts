import { BodyReport, Exercise, ExerciseDifficulty, FitnessPath, GymExperience, WorkoutPlanExercise } from '@/types/fitness';

export type StrengthMuscleGroup = 'Chest' | 'Back' | 'Biceps' | 'Triceps' | 'Shoulders' | 'Legs' | 'Abs';
export type MuscleGroup = StrengthMuscleGroup | 'Cardio' | 'Mobility';

export type WeeklyScheduleDay = {
  day: string;
  focus: string;
  goal: string;
  exercises: WorkoutPlanExercise[];
  estimatedMinutes: number;
  isRest: boolean;
};

type TutorialSeed = {
  name: string;
  difficulty: ExerciseDifficulty;
  equipment: Exercise['equipment'];
  setsReps: string;
  target: string;
  secondary: string[];
  paths: FitnessPath[];
};

const TRAINING_GROUPS: StrengthMuscleGroup[] = ['Chest', 'Back', 'Biceps', 'Triceps', 'Shoulders', 'Legs', 'Abs'];
export const MUSCLE_GROUPS: MuscleGroup[] = [...TRAINING_GROUPS, 'Cardio', 'Mobility'];

const allPaths: FitnessPath[] = ['cutting', 'bulking', 'bodybuilding', 'health', 'defaultFitness'];
const strengthPaths: FitnessPath[] = ['cutting', 'bulking', 'bodybuilding'];
const wellnessPaths: FitnessPath[] = ['cutting', 'health', 'defaultFitness'];

const tutorialSeeds: Record<StrengthMuscleGroup, TutorialSeed[]> = {
  Chest: [
    seed('Push-Up', 'beginner', 'bodyweight', '3 sets x 6-15 reps', 'Pectoralis major', ['Triceps', 'Front delts'], allPaths),
    seed('Incline Push-Up', 'beginner', 'bodyweight', '3 sets x 8-15 reps', 'Upper chest', ['Triceps', 'Front delts'], wellnessPaths),
    seed('Bench Press', 'intermediate', 'gym', '4 sets x 6-10 reps', 'Pectoralis major', ['Triceps', 'Front delts'], strengthPaths),
    seed('Incline Dumbbell Press', 'intermediate', 'gym', '3-4 sets x 8-12 reps', 'Upper chest', ['Triceps', 'Front delts'], ['bulking', 'bodybuilding']),
    seed('Dumbbell Fly', 'intermediate', 'gym', '3 sets x 10-15 reps', 'Chest fibers', ['Front delts'], ['bulking', 'bodybuilding']),
    seed('Cable Fly', 'intermediate', 'gym', '3 sets x 12-15 reps', 'Inner chest emphasis', ['Front delts'], ['cutting', 'bodybuilding']),
    seed('Machine Chest Press', 'beginner', 'gym', '3 sets x 10-12 reps', 'Pectoralis major', ['Triceps'], allPaths),
    seed('Decline Push-Up', 'intermediate', 'bodyweight', '3 sets x 6-12 reps', 'Upper chest', ['Triceps', 'Shoulders'], strengthPaths),
    seed('Close-Grip Push-Up', 'intermediate', 'bodyweight', '3 sets x 6-12 reps', 'Chest and triceps', ['Front delts'], allPaths),
    seed('Svend Press', 'beginner', 'home', '2-3 sets x 12-15 reps', 'Chest squeeze', ['Front delts'], ['health', 'defaultFitness', 'bodybuilding']),
  ],
  Back: [
    seed('Lat Pulldown', 'beginner', 'gym', '3 sets x 10-12 reps', 'Latissimus dorsi', ['Biceps', 'Rear delts'], allPaths),
    seed('Dumbbell Row', 'beginner', 'gym', '3 sets x 8-12 reps each side', 'Mid back', ['Lats', 'Biceps'], allPaths),
    seed('Inverted Row', 'beginner', 'bodyweight', '3 sets x 6-12 reps', 'Upper back', ['Biceps', 'Rear delts'], wellnessPaths),
    seed('Seated Cable Row', 'intermediate', 'gym', '3 sets x 8-12 reps', 'Mid back', ['Lats', 'Biceps'], strengthPaths),
    seed('Pull-Up', 'advanced', 'bodyweight', '4 sets x 4-8 reps', 'Lats', ['Biceps', 'Core'], ['bulking', 'bodybuilding']),
    seed('Chest-Supported Row', 'intermediate', 'gym', '3 sets x 8-12 reps', 'Upper back', ['Rear delts', 'Biceps'], ['bulking', 'bodybuilding']),
    seed('Straight-Arm Pulldown', 'intermediate', 'gym', '3 sets x 12-15 reps', 'Lats', ['Core'], ['cutting', 'bodybuilding']),
    seed('Band Row', 'beginner', 'home', '3 sets x 12-15 reps', 'Mid back', ['Biceps'], ['health', 'defaultFitness', 'cutting']),
    seed('Single-Arm Cable Row', 'intermediate', 'gym', '3 sets x 10-12 reps each side', 'Lats', ['Mid back', 'Biceps'], ['bodybuilding', 'bulking']),
    seed('Back Extension', 'beginner', 'gym', '2-3 sets x 10-15 reps', 'Spinal erectors', ['Glutes', 'Hamstrings'], allPaths),
  ],
  Biceps: [
    seed('Dumbbell Curl', 'beginner', 'gym', '3 sets x 10-15 reps', 'Biceps brachii', ['Forearms'], strengthPaths),
    seed('Hammer Curl', 'beginner', 'gym', '3 sets x 10-12 reps', 'Brachialis', ['Forearms', 'Biceps'], ['bulking', 'bodybuilding']),
    seed('Barbell Curl', 'intermediate', 'gym', '3 sets x 8-12 reps', 'Biceps brachii', ['Forearms'], ['bulking', 'bodybuilding']),
    seed('Cable Curl', 'beginner', 'gym', '3 sets x 12-15 reps', 'Biceps brachii', ['Forearms'], ['cutting', 'bodybuilding']),
    seed('Incline Dumbbell Curl', 'intermediate', 'gym', '3 sets x 10-12 reps', 'Long head biceps', ['Forearms'], ['bodybuilding', 'bulking']),
    seed('Concentration Curl', 'beginner', 'gym', '2-3 sets x 10-12 reps', 'Biceps peak', ['Forearms'], ['bodybuilding', 'health', 'defaultFitness']),
    seed('Preacher Curl', 'intermediate', 'gym', '3 sets x 8-12 reps', 'Biceps short head', ['Forearms'], ['bulking', 'bodybuilding']),
    seed('Band Curl', 'beginner', 'home', '3 sets x 12-20 reps', 'Biceps brachii', ['Forearms'], ['health', 'defaultFitness', 'cutting']),
    seed('Reverse Curl', 'intermediate', 'gym', '3 sets x 10-12 reps', 'Brachioradialis', ['Biceps', 'Forearms'], ['bulking', 'bodybuilding']),
    seed('Alternating Curl', 'beginner', 'gym', '3 sets x 10 reps each side', 'Biceps brachii', ['Forearms'], allPaths),
  ],
  Triceps: [
    seed('Cable Triceps Pushdown', 'beginner', 'gym', '3 sets x 10-15 reps', 'Triceps lateral head', ['Forearms'], strengthPaths),
    seed('Bench Dip', 'beginner', 'bodyweight', '2-3 sets x 8-12 reps', 'Triceps', ['Chest', 'Front delts'], wellnessPaths),
    seed('Overhead Dumbbell Extension', 'beginner', 'gym', '3 sets x 10-12 reps', 'Triceps long head', ['Core'], ['bulking', 'bodybuilding']),
    seed('Close-Grip Bench Press', 'intermediate', 'gym', '3 sets x 6-10 reps', 'Triceps', ['Chest', 'Front delts'], ['bulking', 'bodybuilding']),
    seed('Skull Crusher', 'intermediate', 'gym', '3 sets x 8-12 reps', 'Triceps long head', ['Forearms'], ['bodybuilding', 'bulking']),
    seed('Rope Pushdown', 'beginner', 'gym', '3 sets x 12-15 reps', 'Triceps lateral head', ['Forearms'], ['cutting', 'bodybuilding']),
    seed('Diamond Push-Up', 'intermediate', 'bodyweight', '3 sets x 5-12 reps', 'Triceps', ['Chest', 'Shoulders'], allPaths),
    seed('Single-Arm Cable Extension', 'intermediate', 'gym', '3 sets x 10-12 reps each side', 'Triceps', ['Forearms'], ['bodybuilding']),
    seed('Band Triceps Pressdown', 'beginner', 'home', '3 sets x 12-20 reps', 'Triceps', ['Forearms'], ['health', 'defaultFitness', 'cutting']),
    seed('Machine Dip', 'beginner', 'gym', '3 sets x 8-12 reps', 'Triceps', ['Chest'], strengthPaths),
  ],
  Shoulders: [
    seed('Overhead Press', 'intermediate', 'gym', '3-4 sets x 5-8 reps', 'Front delts', ['Triceps', 'Upper chest'], strengthPaths),
    seed('Dumbbell Lateral Raise', 'beginner', 'gym', '3 sets x 12-20 reps', 'Side delts', ['Upper traps'], strengthPaths),
    seed('Seated Dumbbell Press', 'intermediate', 'gym', '3 sets x 8-12 reps', 'Front and side delts', ['Triceps'], ['bulking', 'bodybuilding']),
    seed('Rear Delt Fly', 'beginner', 'gym', '3 sets x 12-15 reps', 'Rear delts', ['Upper back'], allPaths),
    seed('Face Pull', 'beginner', 'gym', '3 sets x 12-20 reps', 'Rear delts', ['Rotator cuff', 'Upper back'], allPaths),
    seed('Arnold Press', 'intermediate', 'gym', '3 sets x 8-12 reps', 'Delts', ['Triceps'], ['bodybuilding', 'bulking']),
    seed('Front Raise', 'beginner', 'gym', '2-3 sets x 10-15 reps', 'Front delts', ['Upper chest'], ['bodybuilding', 'health', 'defaultFitness']),
    seed('Machine Shoulder Press', 'beginner', 'gym', '3 sets x 10-12 reps', 'Delts', ['Triceps'], allPaths),
    seed('Band Pull-Apart', 'beginner', 'home', '3 sets x 15-20 reps', 'Rear delts', ['Upper back'], ['health', 'defaultFitness', 'cutting']),
    seed('Cable Lateral Raise', 'intermediate', 'gym', '3 sets x 12-15 reps', 'Side delts', ['Upper traps'], ['bodybuilding']),
  ],
  Legs: [
    seed('Goblet Squat', 'beginner', 'gym', '3 sets x 10-12 reps', 'Quads', ['Glutes', 'Core'], allPaths),
    seed('Barbell Back Squat', 'intermediate', 'gym', '4 sets x 5-8 reps', 'Quads and glutes', ['Core', 'Hamstrings'], ['bulking', 'bodybuilding']),
    seed('Romanian Deadlift', 'intermediate', 'gym', '3 sets x 8-10 reps', 'Hamstrings', ['Glutes', 'Spinal erectors'], strengthPaths),
    seed('Bodyweight Lunge', 'beginner', 'bodyweight', '3 sets x 8-10 reps each side', 'Quads and glutes', ['Hamstrings', 'Core'], wellnessPaths),
    seed('Leg Press', 'beginner', 'gym', '3-4 sets x 10-15 reps', 'Quads', ['Glutes', 'Hamstrings'], strengthPaths),
    seed('Hip Thrust', 'intermediate', 'gym', '3 sets x 8-12 reps', 'Glutes', ['Hamstrings', 'Core'], ['bulking', 'bodybuilding']),
    seed('Leg Curl', 'beginner', 'gym', '3 sets x 10-15 reps', 'Hamstrings', ['Calves'], ['bodybuilding', 'bulking']),
    seed('Leg Extension', 'beginner', 'gym', '3 sets x 12-15 reps', 'Quads', ['Hip flexors'], ['bodybuilding', 'cutting']),
    seed('Calf Raise', 'beginner', 'gym', '4 sets x 10-20 reps', 'Calves', ['Ankles'], allPaths),
    seed('Step-Up', 'beginner', 'bodyweight', '3 sets x 8-12 reps each side', 'Quads and glutes', ['Core', 'Hamstrings'], allPaths),
  ],
  Abs: [
    seed('Plank', 'beginner', 'bodyweight', '3 holds x 20-45 seconds', 'Deep core', ['Glutes', 'Shoulders'], allPaths),
    seed('Dead Bug', 'beginner', 'bodyweight', '3 sets x 8 reps each side', 'Deep core', ['Hip flexors'], wellnessPaths),
    seed('Hanging Knee Raise', 'intermediate', 'gym', '3 sets x 8-12 reps', 'Lower abs', ['Hip flexors', 'Grip'], ['bulking', 'bodybuilding', 'cutting']),
    seed('Cable Crunch', 'intermediate', 'gym', '3 sets x 10-15 reps', 'Rectus abdominis', ['Hip flexors'], ['bodybuilding', 'bulking']),
    seed('Reverse Crunch', 'beginner', 'bodyweight', '3 sets x 10-15 reps', 'Lower abs', ['Hip flexors'], allPaths),
    seed('Side Plank', 'beginner', 'bodyweight', '3 holds x 20-40 seconds each side', 'Obliques', ['Glutes', 'Shoulders'], allPaths),
    seed('Pallof Press', 'beginner', 'gym', '3 sets x 10 reps each side', 'Anti-rotation core', ['Obliques', 'Glutes'], ['health', 'defaultFitness', 'cutting']),
    seed('Ab Wheel Rollout', 'advanced', 'gym', '3 sets x 5-10 reps', 'Anterior core', ['Lats', 'Shoulders'], ['bodybuilding', 'bulking']),
    seed('Mountain Climber', 'beginner', 'bodyweight', '3 rounds x 30 seconds', 'Core endurance', ['Hip flexors', 'Shoulders'], ['cutting', 'health', 'defaultFitness']),
    seed('Bird Dog', 'beginner', 'bodyweight', '3 sets x 8 reps each side', 'Spinal stability', ['Glutes', 'Shoulders'], wellnessPaths),
  ],
};

const extraSeeds: Record<'Cardio' | 'Mobility', TutorialSeed[]> = {
  Cardio: [
    seed('Incline Walk', 'beginner', 'cardio', '20-35 minutes', 'Cardiorespiratory system', ['Calves', 'Glutes'], wellnessPaths),
    seed('Stationary Bike Intervals', 'intermediate', 'cardio', '8-12 rounds x 30 sec hard / 60 sec easy', 'Cardiorespiratory system', ['Quads', 'Glutes'], wellnessPaths),
  ],
  Mobility: [
    seed('Hip Flexor Stretch', 'beginner', 'bodyweight', '2 rounds x 30 seconds each side', 'Hip flexors', ['Quads', 'Core'], allPaths),
    seed('Thoracic Rotation', 'beginner', 'bodyweight', '2 sets x 8 reps each side', 'Thoracic spine', ['Shoulders', 'Core'], allPaths),
  ],
};

export const EXERCISE_DATABASE: Exercise[] = [
  ...TRAINING_GROUPS.flatMap((group) => tutorialSeeds[group].map((item) => toExercise(group, item))),
  ...extraSeeds.Cardio.map((item) => toExercise('Cardio', item)),
  ...extraSeeds.Mobility.map((item) => toExercise('Mobility', item)),
];

export function buildWeeklyGymSchedule({ selectedPath, bodyReport }: { selectedPath: FitnessPath; bodyReport: BodyReport }): WeeklyScheduleDay[] {
  const daysPerWeek = clamp(parsePositiveInt(bodyReport.trainingDaysPerWeek ?? '', defaultTrainingDays(selectedPath)), 2, 6);
  const timeMinutes = clamp(parsePositiveInt(bodyReport.timeAvailablePerDay, 45), 20, 90);
  const templates = getScheduleTemplate(selectedPath, daysPerWeek);

  return ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((day, index) => {
    const template = templates[index] ?? { focus: 'Rest', goal: 'Recovery', groups: [] as MuscleGroup[], rest: true };

    return {
      day,
      focus: template.focus,
      goal: template.goal,
      isRest: template.rest,
      estimatedMinutes: template.rest ? 0 : timeMinutes,
      exercises: template.rest ? [] : buildExercisesForGroups({
        selectedPath,
        bodyReport,
        groups: template.groups,
        timeMinutes,
      }),
    };
  });
}

export function getTutorialLibrary({ selectedPath, bodyReport }: { selectedPath: FitnessPath; bodyReport: BodyReport }) {
  const hasGym = bodyReport.gymAccess === 'yes';

  return MUSCLE_GROUPS.map((group) => ({
    group,
    exercises: EXERCISE_DATABASE
      .filter((exercise) => exercise.muscleGroup === group)
      .filter((exercise) => exercise.pathSuitability.includes(selectedPath))
      .filter((exercise) => hasGym || exercise.equipment === 'bodyweight' || exercise.equipment === 'cardio' || exercise.equipment === 'home')
      .map(toWorkoutExercise),
  }));
}

export function getAllTutorialExercises() {
  return EXERCISE_DATABASE.map(toWorkoutExercise);
}

function buildExercisesForGroups({
  selectedPath,
  bodyReport,
  groups,
  timeMinutes,
}: {
  selectedPath: FitnessPath;
  bodyReport: BodyReport;
  groups: MuscleGroup[];
  timeMinutes: number;
}) {
  const hasGym = bodyReport.gymAccess === 'yes';
  const limit = timeMinutes < 35 ? 3 : timeMinutes > 65 ? 6 : 4;
  const pool = EXERCISE_DATABASE
    .filter((exercise) => groups.includes(exercise.muscleGroup as MuscleGroup))
    .filter((exercise) => exercise.pathSuitability.includes(selectedPath))
    .filter((exercise) => hasGym || exercise.equipment === 'bodyweight' || exercise.equipment === 'cardio' || exercise.equipment === 'home')
    .sort((a, b) => getDifficultyScore(a.difficulty, bodyReport.gymExperience) - getDifficultyScore(b.difficulty, bodyReport.gymExperience));

  return pool.slice(0, limit).map(toWorkoutExercise);
}

function getScheduleTemplate(selectedPath: FitnessPath, daysPerWeek: number) {
  const pathTemplates: Record<FitnessPath, { focus: string; goal: string; groups: MuscleGroup[]; rest: boolean }[]> = {
    cutting: [block('Back + Biceps + cardio', 'Strength work with calorie-friendly cardio', ['Back', 'Biceps', 'Cardio']), block('Chest + Triceps', 'Upper-body strength maintenance', ['Chest', 'Triceps']), block('Legs + Abs', 'Lower-body strength and trunk control', ['Legs', 'Abs']), block('Shoulders + mobility', 'Shoulder volume with joint care', ['Shoulders', 'Mobility']), block('Full body / weak points', 'Moderate full-body work', ['Chest', 'Back', 'Legs', 'Abs']), block('Cardio + mobility', 'Low-impact conditioning', ['Cardio', 'Mobility']), rest()],
    bulking: [block('Back + Biceps', 'Compound pulls and arm volume', ['Back', 'Biceps']), block('Chest + Triceps', 'Pressing strength and triceps work', ['Chest', 'Triceps']), block('Legs + Abs', 'Squat or hinge focus', ['Legs', 'Abs']), block('Shoulders', 'Overhead strength and delt volume', ['Shoulders', 'Triceps']), block('Full body / weak points', 'Progressive overload practice', ['Chest', 'Back', 'Legs']), block('Mobility', 'Recovery capacity', ['Mobility']), rest()],
    bodybuilding: [block('Back + Biceps', 'Hypertrophy pull session', ['Back', 'Biceps']), block('Chest + Triceps', 'Hypertrophy push session', ['Chest', 'Triceps']), block('Legs + Abs', 'Quad, hinge, and core work', ['Legs', 'Abs']), block('Shoulders', 'Delt detail and pressing', ['Shoulders', 'Triceps']), block('Full body / weak points', 'Extra volume for lagging areas', ['Chest', 'Back', 'Shoulders', 'Legs']), block('Cardio + mobility', 'Conditioning without excessive fatigue', ['Cardio', 'Mobility']), rest()],
    health: [block('Full body movement', 'Beginner strength practice', ['Chest', 'Back', 'Legs']), block('Cardio + mobility', 'Heart health and joint range', ['Cardio', 'Mobility']), block('Full body + abs', 'Repeatable movement quality', ['Legs', 'Abs', 'Shoulders']), block('Mobility', 'Recovery and posture', ['Mobility']), rest(), block('Walk or bike', 'Easy conditioning', ['Cardio']), rest()],
    defaultFitness: [block('Full body movement', 'Beginner strength practice', ['Chest', 'Back', 'Legs']), block('Cardio + mobility', 'Heart health and joint range', ['Cardio', 'Mobility']), block('Full body + abs', 'Repeatable movement quality', ['Legs', 'Abs', 'Shoulders']), block('Mobility', 'Recovery and posture', ['Mobility']), rest(), block('Walk or bike', 'Easy conditioning', ['Cardio']), rest()],
  };
  const template = pathTemplates[selectedPath];
  let trainingBlocksSeen = 0;

  return template.map((item) => {
    if (item.rest) {
      return item;
    }

    trainingBlocksSeen += 1;
    return trainingBlocksSeen <= daysPerWeek ? item : rest();
  });
}

function seed(name: string, difficulty: ExerciseDifficulty, equipment: Exercise['equipment'], setsReps: string, target: string, secondary: string[], paths: FitnessPath[]): TutorialSeed {
  return { name, difficulty, equipment, setsReps, target, secondary, paths };
}

function toExercise(group: MuscleGroup, seedItem: TutorialSeed): Exercise {
  return {
    id: `${group.toLowerCase()}-${slug(seedItem.name)}`,
    name: seedItem.name,
    muscleGroup: group,
    difficulty: seedItem.difficulty,
    equipment: seedItem.equipment,
    pathSuitability: seedItem.paths,
    beginnerExplanation: `${seedItem.name} trains ${seedItem.target} with a ${seedItem.difficulty} setup. Start light and learn the pattern before adding intensity.`,
    breathingCue: getBreathingCue(group),
    safetyWarning: getSafetyWarning(group),
    targetMuscle: seedItem.target,
    secondaryMuscles: seedItem.secondary,
    instructions: getFormSteps(group, seedItem.name),
    commonMistakes: getCommonMistakes(group),
    setsReps: seedItem.setsReps,
    importance: 0,
  };
}

function toWorkoutExercise(exercise: Exercise, index: number): WorkoutPlanExercise {
  return {
    ...exercise,
    rank: index + 1,
    recommendationReason: `${exercise.muscleGroup} exercise suitable for ${exercise.pathSuitability.join(', ')}.`,
  };
}

function getFormSteps(group: MuscleGroup, name: string) {
  const shared = [`Set up for ${name} with a stable stance and controlled posture.`, 'Move through a comfortable range without rushing.', 'Pause briefly where control is hardest, then return under control.'];
  const groupCue: Record<MuscleGroup, string> = {
    Chest: 'Keep shoulder blades controlled and press or move from the chest, not the neck.',
    Back: 'Lead with elbows and keep the ribs down as the back muscles pull.',
    Biceps: 'Keep elbows steady and curl without swinging the torso.',
    Triceps: 'Keep upper arms controlled and finish with a strong elbow extension.',
    Shoulders: 'Keep ribs stacked over hips and avoid shrugging through every rep.',
    Legs: 'Keep knees tracking with toes and maintain balance through the full foot.',
    Abs: 'Brace the trunk and keep the spine controlled during each rep.',
    Cardio: 'Build pace gradually and keep breathing steady.',
    Mobility: 'Move slowly into the stretch or range and stop before pain.',
  };
  return [shared[0], groupCue[group], shared[1], shared[2]];
}

function getCommonMistakes(group: MuscleGroup) {
  const mistakes: Record<MuscleGroup, string[]> = {
    Chest: ['Flaring elbows too wide.', 'Bouncing or rushing reps.', 'Letting shoulders roll forward.'],
    Back: ['Pulling only with arms.', 'Shrugging shoulders into ears.', 'Using momentum instead of control.'],
    Biceps: ['Swinging the torso.', 'Moving elbows forward every rep.', 'Dropping the weight quickly.'],
    Triceps: ['Letting elbows drift around.', 'Using bodyweight to force reps.', 'Stopping before full extension.'],
    Shoulders: ['Overarching the lower back.', 'Shrugging heavy reps.', 'Using load before control.'],
    Legs: ['Knees collapsing inward.', 'Rounding the back.', 'Cutting depth without control.'],
    Abs: ['Holding breath.', 'Arching lower back.', 'Moving too fast.'],
    Cardio: ['Skipping warmup.', 'Starting too hard.', 'Ignoring pain or dizziness.'],
    Mobility: ['Bouncing into end range.', 'Forcing painful positions.', 'Holding breath.'],
  };
  return mistakes[group];
}

function getBreathingCue(group: MuscleGroup) {
  if (group === 'Abs') {
    return 'Exhale gently as you brace, then keep breathing while holding control.';
  }

  if (group === 'Cardio') {
    return 'Use a steady rhythm you can sustain; slow down if breathing becomes uncontrolled.';
  }

  if (group === 'Mobility') {
    return 'Exhale as you move deeper, then breathe normally in the stretch.';
  }

  return 'Inhale before the effort, brace, then exhale through the hardest part of the rep.';
}

function getSafetyWarning(group: MuscleGroup) {
  if (group === 'Legs' || group === 'Back') {
    return 'Stop if you feel sharp back, hip, or knee pain. Use lighter load until form is stable.';
  }

  if (group === 'Shoulders' || group === 'Chest') {
    return 'Stop if shoulder pain feels sharp or pinching. Reduce range or load.';
  }

  return 'Stop if pain is sharp, numb, or unusual. Keep reps controlled and avoid max effort without coaching.';
}

function block(focus: string, goal: string, groups: MuscleGroup[]) {
  return { focus, goal, groups, rest: false };
}

function rest() {
  return { focus: 'Rest', goal: 'Recovery day', groups: [] as MuscleGroup[], rest: true };
}

function defaultTrainingDays(selectedPath: FitnessPath) {
  if (selectedPath === 'bodybuilding' || selectedPath === 'bulking') {
    return 5;
  }

  if (selectedPath === 'cutting') {
    return 4;
  }

  return 3;
}

function getDifficultyScore(difficulty: Exercise['difficulty'], experience?: GymExperience) {
  const order: Record<Exercise['difficulty'], number> = { beginner: 1, intermediate: 2, advanced: 3 };
  const experienceScore: Record<GymExperience, number> = { beginner: 1, intermediate: 2, advanced: 3 };
  return Math.abs(order[difficulty] - experienceScore[experience ?? 'beginner']);
}

function parsePositiveInt(value: string, fallback: number) {
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function slug(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}
