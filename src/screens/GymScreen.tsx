import { Redirect, router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { AppShell } from '@/components/AppShell';
import { Exercise3DViewer } from '@/components/Exercise3DViewer';
import { InfoCard } from '@/components/InfoCard';
import { SectionHeader, StatPill } from '@/components/PremiumUI';
import { PrimaryButton } from '@/components/PrimaryButton';
import { getAllTutorialExercises, buildWeeklyGymSchedule, MUSCLE_GROUPS, WeeklyScheduleDay } from '@/constants/exercises';
import { PATH_LABELS, PATH_THEMES } from '@/constants/fitness';
import { Colors, Radius, Shadow, Spacing } from '@/constants/theme';
import { useAuthSession } from '@/hooks/useAuthSession';
import {
  getSelectedWorkoutPlan,
  getWorkoutProgress,
  saveSelectedWorkoutPlan,
  saveWorkoutProgress,
} from '@/services/workoutService';
import { FitnessPath, WorkoutPlan, WorkoutPlanExercise, WorkoutProgress } from '@/types/fitness';
import { getLocalDateKey } from '@/utils/dateKeys';

type GymTab = 'schedule' | 'tutorials';

export default function GymScreen() {
  const { user, profile, fitnessPlan, loading } = useAuthSession();
  const [activeTab, setActiveTab] = useState<GymTab>('schedule');
  const [savedPlan, setSavedPlan] = useState<WorkoutPlan | null>(null);
  const [progress, setProgress] = useState<WorkoutProgress | null>(null);
  const [searchText, setSearchText] = useState('');
  const [groupFilter, setGroupFilter] = useState('All');
  const [equipmentFilter, setEquipmentFilter] = useState('All');
  const [difficultyFilter, setDifficultyFilter] = useState('All');
  const [pathFilter, setPathFilter] = useState<FitnessPath | 'All'>('All');
  const [screenLoading, setScreenLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const timezone = profile?.bodyReport?.timezone;
  const dateKey = getLocalDateKey(0, timezone);
  const selectedPath = profile?.selectedPath;
  const theme = selectedPath ? PATH_THEMES[selectedPath] : PATH_THEMES.health;
  const schedule = profile?.bodyReport && selectedPath
    ? buildWeeklyGymSchedule({ selectedPath, bodyReport: profile.bodyReport })
    : [];
  const tutorialExercises = getAllTutorialExercises();
  const todayName = new Date().toLocaleDateString('en-US', { weekday: 'long' });
  const todaySchedule = schedule.find((day) => day.day === todayName) ?? schedule[0];
  const todayExercises = todaySchedule?.exercises ?? [];
  const completedIds = progress?.completedExerciseIds ?? [];
  const allScheduleExercises = schedule.flatMap((day) => day.exercises);

  useEffect(() => {
    let active = true;

    async function loadWorkoutData() {
      if (!user) {
        setScreenLoading(false);
        return;
      }

      setScreenLoading(true);
      const [nextPlan, nextProgress] = await Promise.all([
        getSelectedWorkoutPlan(user.uid),
        getWorkoutProgress(user.uid, dateKey),
      ]);

      if (active) {
        setSavedPlan(nextPlan);
        setProgress(nextProgress);
        setScreenLoading(false);
      }
    }

    loadWorkoutData();

    return () => {
      active = false;
    };
  }, [dateKey, user]);

  if (loading || screenLoading) {
    return (
      <AppShell scroll={false} style={styles.loading}>
        <ActivityIndicator color={Colors.light.primary} />
      </AppShell>
    );
  }

  if (!user) {
    return <Redirect href="/welcome" />;
  }

  if (!selectedPath) {
    return <Redirect href="/path-selection" />;
  }

  if (!profile?.bodyReport || !fitnessPlan) {
    return <Redirect href="/body-report" />;
  }

  async function saveSchedule() {
    if (!user || !selectedPath) {
      return;
    }

    const plan: WorkoutPlan = {
      uid: user.uid,
      selectedPath,
      generatedAtIso: new Date().toISOString(),
      exercises: allScheduleExercises,
    };

    setSaving(true);

    try {
      const nextPlan = await saveSelectedWorkoutPlan(plan);
      setSavedPlan(nextPlan);
      await saveWorkoutProgress({
        uid: user.uid,
        dateKey,
        selectedPath,
        selectedExerciseIds: todayExercises.map((exercise) => exercise.id),
        completedExerciseIds: completedIds.filter((id) => todayExercises.some((exercise) => exercise.id === id)),
        updatedAtIso: new Date().toISOString(),
      });
    } finally {
      setSaving(false);
    }
  }

  async function toggleExercise(exerciseId: string) {
    if (!user || !selectedPath) {
      return;
    }

    const nextCompletedIds = completedIds.includes(exerciseId)
      ? completedIds.filter((id) => id !== exerciseId)
      : [...completedIds, exerciseId];
    const nextProgress: WorkoutProgress = {
      uid: user.uid,
      dateKey,
      selectedPath,
      selectedExerciseIds: todayExercises.map((exercise) => exercise.id),
      completedExerciseIds: nextCompletedIds,
      updatedAtIso: new Date().toISOString(),
    };

    setProgress(nextProgress);
    await saveWorkoutProgress(nextProgress);
  }

  return (
    <AppShell>
      <View style={[styles.hero, { borderColor: theme.medium, backgroundColor: theme.soft }]}>
        <Pressable onPress={() => router.push('/dashboard')} style={styles.backButton}>
          <Text style={styles.backText}>Dashboard</Text>
        </Pressable>
        <Text style={[styles.eyebrow, { color: theme.accent }]}>{PATH_LABELS[selectedPath]} gym</Text>
        <Text style={[styles.title, { color: theme.text }]}>Training schedule and tutorials</Text>
        <Text style={styles.subtitle}>
          Weekly schedule and in-app tutorials are generated from your path, gym access, experience, training days, and available time.
        </Text>
        <View style={styles.heroPills}>
          <StatPill label="access" value={profile.bodyReport.gymAccess === 'yes' ? 'Gym' : 'No gym'} accent={theme.accent} />
          <StatPill label="experience" value={profile.bodyReport.gymExperience ?? 'beginner'} accent={theme.accent} />
          <StatPill label="days/week" value={profile.bodyReport.trainingDaysPerWeek ?? 'auto'} accent={theme.accent} />
          <StatPill label="minutes" value={profile.bodyReport.timeAvailablePerDay || '45'} accent={theme.accent} />
        </View>
      </View>

      <InfoCard
        title="General fitness estimate disclaimer"
        subtitle="These are general fitness estimates, not medical advice."
        accent={theme.accent}
      />

      <View style={styles.tabs}>
        {(['schedule', 'tutorials'] as const).map((tab) => (
          <Pressable
            key={tab}
            onPress={() => setActiveTab(tab)}
            style={[styles.tabButton, { borderColor: activeTab === tab ? theme.accent : Colors.light.border, backgroundColor: activeTab === tab ? theme.soft : '#ffffff' }]}
          >
            <Text style={[styles.tabText, { color: activeTab === tab ? theme.accent : Colors.light.muted }]}>{tab === 'schedule' ? 'Schedule' : 'Tutorials'}</Text>
          </Pressable>
        ))}
      </View>

      {activeTab === 'schedule' ? (
        <ScheduleTab
          accent={theme.accent}
          completedIds={completedIds}
          onSave={saveSchedule}
          onToggleExercise={toggleExercise}
          saved={savedPlan?.selectedPath === selectedPath}
          saving={saving}
          schedule={schedule}
          todayName={todayName}
        />
      ) : (
        <TutorialsTab
          accent={theme.accent}
          difficultyFilter={difficultyFilter}
          equipmentFilter={equipmentFilter}
          exercises={tutorialExercises}
          groupFilter={groupFilter}
          pathFilter={pathFilter}
          searchText={searchText}
          selectedPath={selectedPath}
          setDifficultyFilter={setDifficultyFilter}
          setEquipmentFilter={setEquipmentFilter}
          setGroupFilter={setGroupFilter}
          setPathFilter={setPathFilter}
          setSearchText={setSearchText}
        />
      )}
    </AppShell>
  );
}

function ScheduleTab({
  schedule,
  todayName,
  completedIds,
  saving,
  saved,
  accent,
  onSave,
  onToggleExercise,
}: {
  schedule: WeeklyScheduleDay[];
  todayName: string;
  completedIds: string[];
  saving: boolean;
  saved: boolean;
  accent: string;
  onSave: () => void;
  onToggleExercise: (exerciseId: string) => void;
}) {
  return (
    <View style={styles.section}>
      <SectionHeader title="Weekly schedule" hint="Rule-based plan" />
      <PrimaryButton
        disabled={saving}
        label={saving ? 'Saving Schedule...' : saved ? 'Refresh Saved Schedule' : 'Save Weekly Schedule'}
        onPress={onSave}
        accent={accent}
      />
      {schedule.map((day) => (
        <View key={day.day} style={[styles.dayCard, Shadow.card, { borderColor: day.day === todayName ? accent : 'rgba(255,255,255,0.92)' }]}>
          <View style={styles.dayHeader}>
            <View>
              <Text style={styles.dayTitle}>{day.day}</Text>
              <Text style={[styles.dayFocus, { color: accent }]}>{day.focus}</Text>
            </View>
            <Text style={styles.dayTime}>{day.isRest ? 'Rest' : `${day.estimatedMinutes} min`}</Text>
          </View>
          <Text style={styles.dayGoal}>{day.goal}</Text>
          {day.exercises.length ? (
            <View style={styles.scheduleExerciseList}>
              {day.exercises.map((exercise) => (
                <ScheduleExerciseRow
                  key={exercise.id}
                  accent={accent}
                  completed={day.day === todayName && completedIds.includes(exercise.id)}
                  exercise={exercise}
                  today={day.day === todayName}
                  onToggle={() => onToggleExercise(exercise.id)}
                />
              ))}
            </View>
          ) : (
            <Text style={styles.emptyText}>Rest and recovery.</Text>
          )}
        </View>
      ))}
    </View>
  );
}

function ScheduleExerciseRow({
  exercise,
  completed,
  today,
  accent,
  onToggle,
}: {
  exercise: WorkoutPlanExercise;
  completed: boolean;
  today: boolean;
  accent: string;
  onToggle: () => void;
}) {
  return (
    <View style={styles.scheduleExerciseRow}>
      <View style={styles.scheduleExerciseCopy}>
        <Text style={styles.scheduleExerciseName}>{exercise.name}</Text>
        <Text style={styles.scheduleExerciseMeta}>{exercise.muscleGroup} | {exercise.setsReps}</Text>
      </View>
      {today ? (
        <Pressable onPress={onToggle} style={[styles.completeButton, { borderColor: accent, backgroundColor: completed ? accent : '#ffffff' }]}>
          <Text style={[styles.completeText, { color: completed ? '#ffffff' : accent }]}>{completed ? 'Done' : 'Mark'}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

function TutorialsTab({
  accent,
  difficultyFilter,
  equipmentFilter,
  exercises,
  groupFilter,
  pathFilter,
  searchText,
  selectedPath,
  setDifficultyFilter,
  setEquipmentFilter,
  setGroupFilter,
  setPathFilter,
  setSearchText,
}: {
  accent: string;
  difficultyFilter: string;
  equipmentFilter: string;
  exercises: WorkoutPlanExercise[];
  groupFilter: string;
  pathFilter: FitnessPath | 'All';
  searchText: string;
  selectedPath: FitnessPath;
  setDifficultyFilter: (value: string) => void;
  setEquipmentFilter: (value: string) => void;
  setGroupFilter: (value: string) => void;
  setPathFilter: (value: FitnessPath | 'All') => void;
  setSearchText: (value: string) => void;
}) {
  const filteredExercises = exercises.filter((exercise) => {
    const query = searchText.trim().toLowerCase();
    const matchesSearch = !query
      || exercise.name.toLowerCase().includes(query)
      || exercise.muscleGroup.toLowerCase().includes(query)
      || exercise.targetMuscle?.toLowerCase().includes(query);
    const matchesGroup = groupFilter === 'All' || exercise.muscleGroup === groupFilter;
    const matchesEquipment = equipmentFilter === 'All' || exercise.equipment === equipmentFilter;
    const matchesDifficulty = difficultyFilter === 'All' || exercise.difficulty === difficultyFilter;
    const activePath = pathFilter === 'All' ? selectedPath : pathFilter;
    const matchesPath = exercise.pathSuitability.includes(activePath);

    return matchesSearch && matchesGroup && matchesEquipment && matchesDifficulty && matchesPath;
  });
  const grouped = MUSCLE_GROUPS.map((group) => ({
    group,
    exercises: filteredExercises.filter((exercise) => exercise.muscleGroup === group),
  }));

  return (
    <View style={styles.section}>
      <SectionHeader title="Exercise tutorials" hint={`${filteredExercises.length} matches`} />
      <TextInput
        onChangeText={setSearchText}
        placeholder="Search exercise, muscle, or target"
        placeholderTextColor="#9aa69f"
        style={styles.searchInput}
        value={searchText}
      />
      <FilterRow label="Muscle" options={['All', ...MUSCLE_GROUPS]} value={groupFilter} onChange={setGroupFilter} accent={accent} />
      <FilterRow label="Equipment" options={['All', 'gym', 'home', 'bodyweight', 'cardio']} value={equipmentFilter} onChange={setEquipmentFilter} accent={accent} />
      <FilterRow label="Difficulty" options={['All', 'beginner', 'intermediate', 'advanced']} value={difficultyFilter} onChange={setDifficultyFilter} accent={accent} />
      <FilterRow
        label="Path"
        options={['All', 'cutting', 'bulking', 'bodybuilding', 'health', 'defaultFitness']}
        value={pathFilter}
        onChange={(value) => setPathFilter(value as FitnessPath | 'All')}
        accent={accent}
      />
      {grouped.map(({ group, exercises: groupExercises }) => {
        return (
          <View key={group} style={styles.tutorialGroup}>
            <Text style={[styles.groupTitle, { color: accent }]}>{group}</Text>
            {groupExercises.length ? (
              groupExercises.map((exercise) => (
                <ExerciseTutorialCard key={exercise.id} accent={accent} exercise={exercise} />
              ))
            ) : (
              <InfoCard title={`${group} tutorials unavailable`} subtitle="No exercise matches the current search and filters." accent={accent} />
            )}
          </View>
        );
      })}
    </View>
  );
}

function FilterRow({
  label,
  options,
  value,
  accent,
  onChange,
}: {
  label: string;
  options: string[];
  value: string;
  accent: string;
  onChange: (value: string) => void;
}) {
  return (
    <View style={styles.filterBlock}>
      <Text style={styles.filterLabel}>{label}</Text>
      <View style={styles.filterOptions}>
        {options.map((option) => (
          <Pressable
            key={option}
            onPress={() => onChange(option)}
            style={[styles.filterChip, { borderColor: value === option ? accent : Colors.light.border, backgroundColor: value === option ? `${accent}14` : '#ffffff' }]}
          >
            <Text style={[styles.filterChipText, { color: value === option ? accent : Colors.light.muted }]}>{option}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

function ExerciseTutorialCard({ exercise, accent }: { exercise: WorkoutPlanExercise; accent: string }) {
  return (
    <View style={[styles.exerciseCard, Shadow.card]}>
      <Text style={styles.exerciseName}>{exercise.name}</Text>
      <Text style={styles.exerciseMeta}>
        {exercise.muscleGroup} | {exercise.difficulty} | {exercise.equipment}
      </Text>
      <Text style={[styles.setsReps, { color: accent }]}>{exercise.setsReps}</Text>
      <Text style={styles.pathSuitability}>{exercise.beginnerExplanation}</Text>
      <Text style={styles.pathSuitability}>Target: {exercise.targetMuscle}</Text>
      <Text style={styles.pathSuitability}>Secondary: {exercise.secondaryMuscles?.join(', ')}</Text>
      <Text style={styles.pathSuitability}>Breathing: {exercise.breathingCue}</Text>
      <Text style={styles.pathSuitability}>Safety: {exercise.safetyWarning}</Text>
      <Text style={styles.pathSuitability}>Suitable for: {exercise.pathSuitability.join(', ')}</Text>
      <Exercise3DViewer accent={accent} exerciseName={exercise.name} targetMuscle={exercise.targetMuscle} />
      <TutorialList title="Steps" items={exercise.instructions} />
      <TutorialList title="Common mistakes" items={exercise.commonMistakes} />
    </View>
  );
}

function TutorialList({ title, items }: { title: string; items: string[] }) {
  return (
    <View style={styles.tutorialBlock}>
      <Text style={styles.tutorialTitle}>{title}</Text>
      {items.map((item) => (
        <View key={item} style={styles.tutorialRow}>
          <View style={styles.dot} />
          <Text style={styles.tutorialText}>{item}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  loading: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  hero: {
    borderRadius: Radius.xl,
    borderWidth: 1,
    padding: Spacing.four,
    gap: Spacing.three,
    marginBottom: Spacing.four,
  },
  backButton: {
    alignSelf: 'flex-start',
    borderRadius: 999,
    borderWidth: 1,
    borderColor: Colors.light.border,
    backgroundColor: 'rgba(255,255,255,0.9)',
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
  },
  backText: {
    color: Colors.light.text,
    fontSize: 12,
    fontWeight: '900',
  },
  eyebrow: {
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 0,
    textTransform: 'uppercase',
  },
  title: {
    fontSize: 33,
    lineHeight: 39,
    fontWeight: '900',
  },
  subtitle: {
    color: Colors.light.muted,
    fontSize: 15,
    lineHeight: 22,
  },
  heroPills: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  tabs: {
    flexDirection: 'row',
    gap: Spacing.two,
    marginBottom: Spacing.four,
  },
  tabButton: {
    flex: 1,
    minHeight: 46,
    borderRadius: Radius.lg,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabText: {
    fontSize: 13,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  section: {
    gap: Spacing.three,
    marginTop: Spacing.four,
  },
  searchInput: {
    minHeight: 52,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.light.border,
    backgroundColor: '#ffffff',
    paddingHorizontal: Spacing.three,
    color: Colors.light.text,
    fontSize: 15,
    fontWeight: '700',
  },
  filterBlock: {
    gap: Spacing.two,
  },
  filterLabel: {
    color: Colors.light.text,
    fontSize: 12,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  filterOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  filterChip: {
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.one,
  },
  filterChipText: {
    fontSize: 11,
    fontWeight: '900',
    textTransform: 'capitalize',
  },
  dayCard: {
    gap: Spacing.three,
    borderRadius: Radius.xl,
    borderWidth: 1,
    backgroundColor: 'rgba(255,255,255,0.96)',
    padding: Spacing.three,
  },
  dayHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: Spacing.three,
  },
  dayTitle: {
    color: Colors.light.text,
    fontSize: 19,
    fontWeight: '900',
  },
  dayFocus: {
    fontSize: 13,
    lineHeight: 19,
    fontWeight: '900',
    marginTop: Spacing.one,
  },
  dayTime: {
    color: Colors.light.muted,
    fontSize: 12,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  dayGoal: {
    color: Colors.light.muted,
    fontSize: 13,
    lineHeight: 19,
    fontWeight: '700',
  },
  scheduleExerciseList: {
    gap: Spacing.two,
  },
  scheduleExerciseRow: {
    minHeight: 58,
    borderTopWidth: 1,
    borderTopColor: Colors.light.border,
    paddingTop: Spacing.two,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  scheduleExerciseCopy: {
    flex: 1,
    gap: Spacing.one,
  },
  scheduleExerciseName: {
    color: Colors.light.text,
    fontSize: 14,
    fontWeight: '900',
  },
  scheduleExerciseMeta: {
    color: Colors.light.muted,
    fontSize: 12,
    fontWeight: '700',
  },
  completeButton: {
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
  },
  completeText: {
    fontSize: 12,
    fontWeight: '900',
  },
  emptyText: {
    color: Colors.light.muted,
    fontSize: 13,
    fontWeight: '700',
  },
  tutorialGroup: {
    gap: Spacing.three,
  },
  groupTitle: {
    fontSize: 18,
    fontWeight: '900',
  },
  exerciseCard: {
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.92)',
    backgroundColor: 'rgba(255,255,255,0.96)',
    padding: Spacing.three,
    gap: Spacing.three,
  },
  exerciseName: {
    color: Colors.light.text,
    fontSize: 18,
    fontWeight: '900',
  },
  exerciseMeta: {
    color: Colors.light.muted,
    fontSize: 12,
    fontWeight: '800',
    textTransform: 'capitalize',
  },
  setsReps: {
    fontSize: 15,
    fontWeight: '900',
  },
  pathSuitability: {
    color: Colors.light.muted,
    fontSize: 12,
    lineHeight: 18,
    fontWeight: '700',
  },
  tutorialBlock: {
    gap: Spacing.two,
  },
  tutorialTitle: {
    color: Colors.light.text,
    fontSize: 14,
    fontWeight: '900',
  },
  tutorialRow: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 999,
    backgroundColor: Colors.light.border,
    marginTop: 6,
  },
  tutorialText: {
    flex: 1,
    color: Colors.light.muted,
    fontSize: 13,
    lineHeight: 19,
    fontWeight: '700',
  },
});
