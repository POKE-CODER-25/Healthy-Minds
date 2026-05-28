import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { AppShell } from '@/components/AppShell';
import { PremiumCard, StatPill } from '@/components/PremiumUI';
import { PrimaryButton } from '@/components/PrimaryButton';
import { ScreenHeader } from '@/components/ScreenHeader';
import { SegmentedOptions } from '@/components/SegmentedOptions';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { useAuthSession } from '@/hooks/useAuthSession';
import { detectLocationAndTimezone, getDeviceTimezone } from '@/services/locationService';
import { saveBodyReport } from '@/services/profileService';
import { BodyReport } from '@/types/fitness';

const defaultReport: BodyReport = {
  height: '',
  weight: '',
  age: '',
  gender: '',
  foodType: 'veg',
  budget: 'medium',
  gymAccess: 'yes',
  gymExperience: 'beginner',
  trainingDaysPerWeek: '3',
  injuryLimitations: '',
  activityLevel: 'beginner',
  timeAvailablePerDay: '',
  timezone: '',
};

export default function BodyReportFormScreen() {
  const { user, refreshProfile } = useAuthSession();
  const [report, setReport] = useState<BodyReport>(defaultReport);
  const [saving, setSaving] = useState(false);
  const [detectingLocation, setDetectingLocation] = useState(false);
  const [error, setError] = useState('');
  const [locationMessage, setLocationMessage] = useState('');

  function updateReport(key: keyof BodyReport, value: string) {
    setReport((current) => ({ ...current, [key]: value }));
  }

  function useDeviceTimezone() {
    updateReport('timezone', getDeviceTimezone());
  }

  async function detectLocation() {
    setDetectingLocation(true);
    setError('');
    setLocationMessage('');

    try {
      const result = await detectLocationAndTimezone();
      setReport((current) => ({ ...current, ...result }));

      if (result.locationPermissionStatus === 'granted') {
        setLocationMessage(`Detected ${formatLocation(result.locationCity, result.locationRegion, result.locationCountry) || 'your location'} and timezone ${result.timezone || 'missing'}.`);
      } else {
        setLocationMessage('Location permission was not granted. The app saved the device timezone if available; you can enter timezone manually.');
      }
    } catch {
      setLocationMessage('Location could not be detected. Enter timezone manually; the app will still work.');
    } finally {
      setDetectingLocation(false);
    }
  }

  async function submit() {
    if (!user) {
      return;
    }

    const missingTextField = ['height', 'weight', 'age', 'gender', 'timeAvailablePerDay', 'timezone'].some(
      (key) => !report[key as keyof BodyReport],
    );

    const missingGymField = report.gymAccess === 'yes' && (!report.gymExperience || !report.trainingDaysPerWeek);

    if (missingTextField || missingGymField) {
      setError('Complete every body report field before continuing.');
      return;
    }

    setSaving(true);
    setError('');

    try {
      await saveBodyReport(user.uid, report);
      await refreshProfile();
      router.replace('/dashboard');
    } finally {
      setSaving(false);
    }
  }

  return (
    <AppShell>
      <ScreenHeader
        eyebrow="Body report"
        title="Set the baseline for your progression."
        subtitle="This creates the profile context used by your path dashboard and future recommendations."
      />
      <View style={styles.progressCard}>
        <StatPill label="onboarding" value="Step 2" />
        <View style={styles.progressRail}>
          <View style={styles.progressFill} />
        </View>
        <Text style={styles.progressText}>Complete the essentials so your dashboard feels personal from day one.</Text>
      </View>

      <LinearGradient
        colors={['#ffffff', '#f7fbf8']}
        end={{ x: 1, y: 1 }}
        start={{ x: 0, y: 0 }}
        style={styles.form}
      >
        <PremiumCard style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Body basics</Text>
          <TextField label="Height" value={report.height} onChangeText={(value) => updateReport('height', value)} />
          <TextField label="Weight" value={report.weight} onChangeText={(value) => updateReport('weight', value)} />
          <TextField label="Age" value={report.age} onChangeText={(value) => updateReport('age', value)} />
          <TextField label="Gender" value={report.gender} onChangeText={(value) => updateReport('gender', value)} />
        </PremiumCard>
        <PremiumCard style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Lifestyle rhythm</Text>
          <SegmentedOptions
            label="Food type"
            value={report.foodType}
            options={['veg', 'non-veg', 'egg', 'hostel food'] as const}
            onChange={(value) => updateReport('foodType', value)}
          />
          <SegmentedOptions
            label="Budget"
            value={report.budget}
            options={['low', 'medium', 'high'] as const}
            onChange={(value) => updateReport('budget', value)}
          />
          <SegmentedOptions
            label="Gym access"
            value={report.gymAccess}
            options={['yes', 'no'] as const}
            onChange={(value) => updateReport('gymAccess', value)}
          />
          {report.gymAccess === 'yes' ? (
            <>
              <SegmentedOptions
                label="Gym experience"
                value={report.gymExperience ?? 'beginner'}
                options={['beginner', 'intermediate', 'advanced'] as const}
                onChange={(value) => updateReport('gymExperience', value)}
              />
              <TextField
                label="Training days per week"
                value={report.trainingDaysPerWeek ?? ''}
                onChangeText={(value) => updateReport('trainingDaysPerWeek', value)}
              />
              <TextField
                label="Injury limitations (optional)"
                value={report.injuryLimitations ?? ''}
                onChangeText={(value) => updateReport('injuryLimitations', value)}
              />
            </>
          ) : null}
          <SegmentedOptions
            label="Activity level"
            value={report.activityLevel}
            options={['beginner', 'moderate', 'active'] as const}
            onChange={(value) => updateReport('activityLevel', value)}
          />
          <TextField
            label="Time available per day"
            value={report.timeAvailablePerDay}
            onChangeText={(value) => updateReport('timeAvailablePerDay', value)}
          />
          <TextField
            label="Timezone"
            value={report.timezone ?? ''}
            onChangeText={(value) => updateReport('timezone', value)}
          />
          <Text style={styles.helperText}>Use location to detect city/region and save the device timezone. If permission is denied, enter timezone manually.</Text>
          <Pressable onPress={detectLocation} style={styles.secondaryButton}>
            <Text style={styles.secondaryButtonText}>{detectingLocation ? 'Detecting...' : 'Detect Location And Timezone'}</Text>
          </Pressable>
          <Pressable onPress={useDeviceTimezone} style={styles.secondaryButton}>
            <Text style={styles.secondaryButtonText}>Use Device Timezone</Text>
          </Pressable>
          <View style={styles.timezoneChoices}>
            {['Asia/Kolkata', 'America/New_York', 'America/Los_Angeles', 'Europe/London'].map((timezone) => (
              <Pressable key={timezone} onPress={() => updateReport('timezone', timezone)} style={styles.timezoneChoice}>
                <Text style={styles.timezoneChoiceText}>{timezone}</Text>
              </Pressable>
            ))}
          </View>
          {report.locationCity || report.locationRegion || report.locationCountry ? (
            <Text style={styles.helperText}>
              Location: {formatLocation(report.locationCity, report.locationRegion, report.locationCountry)}
            </Text>
          ) : null}
          {locationMessage ? <Text style={styles.helperText}>{locationMessage}</Text> : null}
        </PremiumCard>
      </LinearGradient>

      {error ? <Text style={styles.error}>{error}</Text> : null}
      <PrimaryButton disabled={saving} label={saving ? 'Saving Report...' : 'Submit Body Report'} onPress={submit} />
    </AppShell>
  );
}

function TextField({
  label,
  value,
  onChangeText,
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        onChangeText={onChangeText}
        placeholder={label}
        placeholderTextColor="#9aa69f"
        style={styles.input}
        value={value}
      />
    </View>
  );
}

function formatLocation(city?: string, region?: string, country?: string) {
  return [city, region, country].filter(Boolean).join(', ');
}

const styles = StyleSheet.create({
  form: {
    gap: Spacing.three,
    marginBottom: Spacing.four,
    borderRadius: Radius.xl,
    padding: Spacing.two,
  },
  progressCard: {
    gap: Spacing.three,
    marginBottom: Spacing.three,
  },
  progressRail: {
    height: 10,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.9)',
    overflow: 'hidden',
  },
  progressFill: {
    width: '68%',
    height: '100%',
    borderRadius: 999,
    backgroundColor: Colors.light.primary,
  },
  progressText: {
    color: Colors.light.muted,
    fontSize: 13,
    lineHeight: 19,
    fontWeight: '700',
  },
  sectionCard: {
    gap: Spacing.three,
  },
  sectionTitle: {
    color: Colors.light.text,
    fontSize: 19,
    fontWeight: '900',
  },
  field: {
    gap: Spacing.two,
  },
  label: {
    color: Colors.light.text,
    fontSize: 13,
    fontWeight: '900',
  },
  input: {
    minHeight: 54,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: '#e8f0eb',
    backgroundColor: 'rgba(255,255,255,0.96)',
    paddingHorizontal: Spacing.three,
    color: Colors.light.text,
    fontSize: 16,
    fontWeight: '700',
  },
  error: {
    color: Colors.light.danger,
    fontSize: 13,
    lineHeight: 18,
    marginBottom: Spacing.three,
  },
  helperText: {
    color: Colors.light.muted,
    fontSize: 12,
    lineHeight: 18,
    fontWeight: '700',
  },
  secondaryButton: {
    alignSelf: 'flex-start',
    borderRadius: 999,
    borderWidth: 1,
    borderColor: Colors.light.border,
    backgroundColor: '#ffffff',
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
  },
  secondaryButtonText: {
    color: Colors.light.text,
    fontSize: 12,
    fontWeight: '900',
  },
  timezoneChoices: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  timezoneChoice: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: Colors.light.border,
    backgroundColor: '#f7fbf8',
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.one,
  },
  timezoneChoiceText: {
    color: Colors.light.text,
    fontSize: 11,
    fontWeight: '800',
  },
});
