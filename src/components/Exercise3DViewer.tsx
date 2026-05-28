import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors, Radius, Spacing } from '@/constants/theme';

export type ExercisePhase = 'start' | 'movement' | 'contraction' | 'return';

const phases: ExercisePhase[] = ['start', 'movement', 'contraction', 'return'];

export function Exercise3DViewer({
  accent,
  exerciseName,
  targetMuscle,
}: {
  accent: string;
  exerciseName: string;
  targetMuscle?: string;
}) {
  const [phaseIndex, setPhaseIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const phase = phases[phaseIndex];

  useEffect(() => {
    if (!playing) {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
      return undefined;
    }

    timerRef.current = setInterval(() => {
      setPhaseIndex((current) => (current + 1) % phases.length);
    }, 900);

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [playing]);

  const pose = getPose(phase);

  return (
    <View style={styles.viewer}>
      <View style={styles.viewerHeader}>
        <View>
          <Text style={styles.viewerTitle}>Schematic exercise viewer</Text>
          <Text style={styles.viewerSubtitle}>{exerciseName}</Text>
        </View>
        <Text style={[styles.phaseBadge, { color: accent, borderColor: accent }]}>{phase}</Text>
      </View>

      <View style={styles.stage}>
        <View style={[styles.figure, { transform: [{ translateY: pose.torsoShift }] }]}>
          <View style={[styles.head, { borderColor: accent }]} />
          <View style={[styles.torso, { backgroundColor: `${accent}24`, borderColor: accent }]}>
            <Text style={[styles.muscleLabel, { color: accent }]}>{targetMuscle ?? 'target muscle'}</Text>
          </View>
          <View style={[styles.armLeft, { backgroundColor: accent, transform: [{ rotate: pose.armRotation }] }]} />
          <View style={[styles.armRight, { backgroundColor: accent, transform: [{ rotate: pose.armRotation }] }]} />
          <View style={styles.legRow}>
            <View style={[styles.leg, { backgroundColor: accent }]} />
            <View style={[styles.leg, { backgroundColor: accent }]} />
          </View>
        </View>
      </View>

      <View style={styles.phaseRow}>
        {phases.map((item, index) => (
          <Pressable
            key={item}
            onPress={() => setPhaseIndex(index)}
            style={[styles.phaseButton, { borderColor: phase === item ? accent : Colors.light.border, backgroundColor: phase === item ? `${accent}14` : '#ffffff' }]}
          >
            <Text style={[styles.phaseText, { color: phase === item ? accent : Colors.light.muted }]}>{item}</Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.controlRow}>
        <Pressable onPress={() => setPlaying((current) => !current)} style={[styles.controlButton, { borderColor: accent }]}>
          <Text style={[styles.controlText, { color: accent }]}>{playing ? 'Pause schematic' : 'Play schematic'}</Text>
        </Pressable>
        <View style={styles.cameraControls}>
          <Text style={styles.placeholderText}>Camera controls placeholder: rotate | zoom | reset</Text>
          <Text style={styles.placeholderText}>Muscle highlight placeholder: {targetMuscle ?? 'not set'}</Text>
        </View>
      </View>

      <Text style={styles.disclaimer}>
        This is not a real 3D model. It is a simple animated schematic so real 3D models and exercise animations can be added later.
      </Text>
    </View>
  );
}

function getPose(phase: ExercisePhase) {
  const poses: Record<ExercisePhase, { armRotation: string; torsoShift: number }> = {
    start: { armRotation: '-16deg', torsoShift: 0 },
    movement: { armRotation: '-52deg', torsoShift: -4 },
    contraction: { armRotation: '-78deg', torsoShift: -7 },
    return: { armRotation: '-20deg', torsoShift: 0 },
  };

  return poses[phase];
}

const styles = StyleSheet.create({
  viewer: {
    gap: Spacing.three,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.light.border,
    backgroundColor: '#f7fbf8',
    padding: Spacing.three,
  },
  viewerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.three,
  },
  viewerTitle: {
    color: Colors.light.text,
    fontSize: 14,
    fontWeight: '900',
  },
  viewerSubtitle: {
    color: Colors.light.muted,
    fontSize: 12,
    fontWeight: '700',
    marginTop: Spacing.one,
  },
  phaseBadge: {
    alignSelf: 'flex-start',
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.one,
    fontSize: 11,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  stage: {
    minHeight: 178,
    borderRadius: Radius.lg,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: Colors.light.border,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  figure: {
    width: 132,
    height: 150,
    alignItems: 'center',
  },
  head: {
    width: 34,
    height: 34,
    borderRadius: 999,
    borderWidth: 3,
    backgroundColor: '#ffffff',
  },
  torso: {
    width: 64,
    height: 72,
    borderRadius: 24,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: Spacing.one,
  },
  muscleLabel: {
    fontSize: 9,
    lineHeight: 12,
    fontWeight: '900',
    textAlign: 'center',
    paddingHorizontal: Spacing.one,
  },
  armLeft: {
    position: 'absolute',
    width: 12,
    height: 74,
    borderRadius: 999,
    left: 24,
    top: 48,
  },
  armRight: {
    position: 'absolute',
    width: 12,
    height: 74,
    borderRadius: 999,
    right: 24,
    top: 48,
  },
  legRow: {
    flexDirection: 'row',
    gap: Spacing.two,
    marginTop: Spacing.one,
  },
  leg: {
    width: 14,
    height: 44,
    borderRadius: 999,
  },
  phaseRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  phaseButton: {
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.one,
  },
  phaseText: {
    fontSize: 11,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  controlRow: {
    gap: Spacing.two,
  },
  controlButton: {
    alignSelf: 'flex-start',
    borderRadius: 999,
    borderWidth: 1,
    backgroundColor: '#ffffff',
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
  },
  controlText: {
    fontSize: 12,
    fontWeight: '900',
  },
  cameraControls: {
    gap: Spacing.one,
  },
  placeholderText: {
    color: Colors.light.muted,
    fontSize: 11,
    lineHeight: 16,
    fontWeight: '700',
  },
  disclaimer: {
    color: Colors.light.muted,
    fontSize: 11,
    lineHeight: 16,
    fontWeight: '700',
  },
});
