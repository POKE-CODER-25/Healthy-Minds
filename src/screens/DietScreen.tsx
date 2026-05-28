import { Camera } from 'expo-camera';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { Redirect, router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { AppShell } from '@/components/AppShell';
import { InfoCard } from '@/components/InfoCard';
import { SectionHeader, StatPill } from '@/components/PremiumUI';
import { PrimaryButton } from '@/components/PrimaryButton';
import { SegmentedOptions } from '@/components/SegmentedOptions';
import { PATH_LABELS, PATH_THEMES } from '@/constants/fitness';
import { Colors, Radius, Shadow, Spacing } from '@/constants/theme';
import { useAuthSession } from '@/hooks/useAuthSession';
import { getDailyMealLog, getDailyMealLogs, saveDailyMealLog } from '@/services/dietLogService';
import { estimateFoodNutrition, ParsedFoodItem, ParsedMealEstimate } from '@/services/foodAnalysisService';
import {
  deleteMealImage,
  getMealImageAnalysisPlaceholder,
  MealImageUploadResult,
  uploadMealImage,
} from '@/services/mealImageService';
import { getNotificationSettings, refreshLocalNotificationSchedule } from '@/services/notificationService';
import { DailyMealLog, FoodLogEntry, MealType, NutritionTotals } from '@/types/fitness';
import { getLocalDateKey } from '@/utils/dateKeys';

const mealTypes = ['breakfast', 'lunch', 'snack', 'dinner'] as const;
const nutrientKeys = ['calories', 'protein', 'carbs', 'fiber'] as const;

export default function DietScreen() {
  const { user, profile, fitnessPlan, loading } = useAuthSession();
  const [dailyLog, setDailyLog] = useState<DailyMealLog | null>(null);
  const [historyLogs, setHistoryLogs] = useState<DailyMealLog[]>([]);
  const [logLoading, setLogLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState('');
  const [analysisNote, setAnalysisNote] = useState('');
  const [mealText, setMealText] = useState('');
  const [selectedMealType, setSelectedMealType] = useState<MealType>('breakfast');
  const [parsedMeal, setParsedMeal] = useState<ParsedMealEstimate | null>(null);
  const [pendingImageUri, setPendingImageUri] = useState<string | undefined>();
  const [uploadedImage, setUploadedImage] = useState<MealImageUploadResult | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const timezone = profile?.bodyReport?.timezone;
  const dateKey = getLocalDateKey(0, timezone);
  const yesterdayKey = getLocalDateKey(-1, timezone);

  useEffect(() => {
    let active = true;

    async function loadLogs() {
      if (!user) {
        setLogLoading(false);
        return;
      }

      setLogLoading(true);
      const weekKeys = Array.from({ length: 7 }, (_, index) => getLocalDateKey(-index, timezone));
      const [log, logs] = await Promise.all([
        getDailyMealLog(user.uid, dateKey),
        getDailyMealLogs(user.uid, weekKeys),
      ]);

      if (active) {
        setDailyLog(log);
        setHistoryLogs(logs);
        setLogLoading(false);
      }
    }

    loadLogs();

    return () => {
      active = false;
    };
  }, [dateKey, timezone, user]);

  const selectedPath = profile?.selectedPath;
  const theme = selectedPath ? PATH_THEMES[selectedPath] : PATH_THEMES.health;
  const targets = fitnessPlan;
  const entries = dailyLog?.entries ?? [];
  const totals = sumEntries(entries);
  const yesterdayTotals = sumEntries(historyLogs.find((log) => log.dateKey === yesterdayKey)?.entries ?? []);
  const weeklyTotals = sumEntries(historyLogs.flatMap((log) => log.entries));

  if (loading) {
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

  const activeSelectedPath = selectedPath!;
  const activeBodyReport = profile.bodyReport;

  async function parseNaturalMeal() {
    if (!mealText.trim()) {
      setError('Type a meal first, like "2 eggs and rice".');
      return;
    }

    setAnalyzing(true);
    setError('');

    try {
      const estimate = await estimateFoodNutrition(mealText);
      setParsedMeal(estimate);
      setAnalysisNote(
        'Parsed locally from the food database. Review each estimate and confirm before saving.',
      );
    } finally {
      setAnalyzing(false);
    }
  }

  function updateParsedItem(itemId: string, key: keyof NutritionTotals | 'quantity', value: string) {
    if (!parsedMeal) {
      return;
    }

    const nextItems = parsedMeal.items.map((item) => {
      if (item.id !== itemId) {
        return item;
      }

      const nextValue = parseNumber(value);

      if (key === 'quantity') {
        return scaleParsedItemQuantity(item, nextValue);
      }

      return {
        ...item,
        [key]: nextValue,
        confirmed: false,
      };
    });
    const nextTotals = sumParsedItems(nextItems);

    setParsedMeal({
      ...parsedMeal,
      ...nextTotals,
      items: nextItems,
      needsConfirmation: nextItems.some((item) => !item.confirmed),
    });
  }

  function confirmParsedItem(itemId: string) {
    if (!parsedMeal) {
      return;
    }

    const nextItems = parsedMeal.items.map((item) => (
      item.id === itemId
        ? { ...item, confirmed: true, needsQuantityConfirmation: false }
        : item
    ));

    setParsedMeal({
      ...parsedMeal,
      items: nextItems,
      needsConfirmation: nextItems.some((item) => !item.confirmed),
    });
  }

  async function openCamera() {
    if (!user) {
      return;
    }

    const permission = await Camera.requestCameraPermissionsAsync();

    if (!permission.granted) {
      setError('Camera permission is required to capture a meal photo.');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.82,
    });

    if (!result.canceled && result.assets[0]) {
      await prepareAndUploadImage(result.assets[0].uri);
    }
  }

  async function openImageLibrary() {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync(false);

    if (!permission.granted) {
      setError('Photo library permission is required to upload a meal image.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.82,
    });

    if (!result.canceled && result.assets[0]) {
      await prepareAndUploadImage(result.assets[0].uri);
    }
  }

  async function prepareAndUploadImage(uri: string) {
    setPendingImageUri(uri);
    setUploadedImage(null);
    setUploadError('');
    await uploadSelectedImage(uri);
  }

  async function uploadSelectedImage(uri = pendingImageUri) {
    if (!user || !uri) {
      return;
    }

    setUploadingImage(true);
    setUploadProgress(0);
    setUploadError('');

    try {
      const result = await uploadMealImage({
        uid: user.uid,
        localUri: uri,
        onProgress: setUploadProgress,
      });
      setUploadedImage(result);
      setUploadProgress(100);
      setAnalysisNote('Meal image uploaded. Image analysis requires AI Vision API.');
    } catch {
      setUploadError('Image upload failed. Retry upload or remove the image.');
    } finally {
      setUploadingImage(false);
    }
  }

  async function removePendingImage() {
    if (uploadedImage?.imageStoragePath) {
      await deleteMealImage(uploadedImage.imageStoragePath).catch(() => undefined);
    }

    setPendingImageUri(undefined);
    setUploadedImage(null);
    setUploadProgress(0);
    setUploadError('');
  }

  async function saveMeal() {
    if (!user || !parsedMeal) {
      setError('Parse a meal before saving.');
      return;
    }

    if (parsedMeal.needsConfirmation || parsedMeal.items.some((item) => !item.confirmed)) {
      setError('Confirm every parsed food card before saving.');
      return;
    }

    const now = new Date().toISOString();
    const nextEntries: FoodLogEntry[] = [
      ...entries,
      ...parsedMeal.items.map((item, index) => ({
        id: `${Date.now()}-${index}`,
        foodName: item.matchedFood,
        quantity: `${item.quantity} x ${item.serving}`,
        mealType: selectedMealType,
        calories: item.calories,
        protein: item.protein,
        carbs: item.carbs,
        fiber: item.fiber,
        photoReference: uploadedImage?.imageStoragePath,
        imageUrl: uploadedImage?.imageUrl,
        imageStoragePath: uploadedImage?.imageStoragePath,
        imageUploadedAtIso: uploadedImage?.uploadedAtIso,
        createdAtIso: now,
      })),
    ];

    setSaving(true);
    setError('');

    try {
      const nextLog = await saveDailyMealLog(user.uid, dateKey, nextEntries);
      const weekKeys = Array.from({ length: 7 }, (_, index) => getLocalDateKey(-index, timezone));
      const logs = await getDailyMealLogs(user.uid, weekKeys);
      setDailyLog(nextLog);
      setHistoryLogs(logs);
      const notificationSettings = await getNotificationSettings(user.uid);
      await refreshLocalNotificationSchedule({
        uid: user.uid,
          selectedPath: activeSelectedPath,
          bodyReport: activeBodyReport,
          fitnessPlan,
          settings: notificationSettings,
        });
      setMealText('');
      setParsedMeal(null);
      setPendingImageUri(undefined);
      setUploadedImage(null);
      setUploadProgress(0);
      setUploadError('');
      setAnalysisNote('');
    } finally {
      setSaving(false);
    }
  }

  return (
    <AppShell>
      <View style={[styles.hero, { borderColor: theme.medium, backgroundColor: theme.soft }]}>
        <Pressable onPress={() => router.push('/dashboard')} style={styles.backButton}>
          <Text style={styles.backText}>Dashboard</Text>
        </Pressable>
        <Text style={[styles.eyebrow, { color: theme.accent }]}>{PATH_LABELS[selectedPath]} diet</Text>
        <Text style={[styles.title, { color: theme.text }]}>Nutrition tracker</Text>
        <Text style={styles.subtitle}>
          Type meals naturally. The app matches food against a small local database, then lets you correct every estimate.
        </Text>
        {targets ? (
          <View style={styles.heroPills}>
            <StatPill label="cal target" value={`${targets.calories}`} accent={theme.accent} />
            <StatPill label="protein" value={`${targets.proteinTarget}g`} accent={theme.accent} />
            <StatPill label="TDEE" value={`${targets.estimatedTdee}`} accent={theme.accent} />
          </View>
        ) : null}
      </View>

      <InfoCard
        title="Manual mode for now"
        subtitle="Food text is parsed locally from the food database. Meal images are stored only. Image analysis requires AI Vision API."
        accent={theme.accent}
      />
      <InfoCard
        title="General fitness estimate disclaimer"
        subtitle="These are general fitness estimates, not medical advice."
        accent={theme.accent}
      />

      {targets ? (
        <View style={styles.section}>
          <SectionHeader title="Today progress" hint={dateKey} />
          <View style={styles.ringGrid}>
            {nutrientKeys.map((key) => (
              <ProgressRing key={key} accent={theme.accent} label={key} total={totals[key]} target={targets[key]} />
            ))}
          </View>
          <RemainingTargets accent={theme.accent} targets={targets} totals={totals} />
        </View>
      ) : null}

      <View style={styles.section}>
        <SectionHeader title="Manual meal entry" hint="Local parser" />
        <View style={[styles.formCard, Shadow.card]}>
          <TextInput
            multiline
            onChangeText={setMealText}
            placeholder='Try "3 eggs and 4 idli", "1 dosa with dal", "paneer rice and curd"'
            placeholderTextColor="#9aa69f"
            style={styles.chatInput}
            value={mealText}
          />
          <SegmentedOptions label="Meal" onChange={setSelectedMealType} options={mealTypes} value={selectedMealType} />
          <PrimaryButton
            disabled={analyzing}
            label={analyzing ? 'Parsing Meal...' : 'Convert To Nutrition Cards'}
            onPress={parseNaturalMeal}
            variant="soft"
            accent={theme.accent}
          />
          {parsedMeal ? (
            <View style={styles.parsedStack}>
              <Text style={styles.confidenceText}>
                Parser confidence: {Math.round(parsedMeal.confidence * 100)}%
                {parsedMeal.needsConfirmation ? ' | confirm cards before saving' : ' | ready to save'}
              </Text>
              {parsedMeal.items.map((item) => (
                <ParsedFoodCard
                  key={item.id}
                  accent={theme.accent}
                  item={item}
                  onChange={updateParsedItem}
                  onConfirm={confirmParsedItem}
                />
              ))}
              <TotalsPreview accent={theme.accent} totals={parsedMeal} />
            </View>
          ) : null}
          <MealImageUploader
            accent={theme.accent}
            imageUri={pendingImageUri}
            uploadError={uploadError}
            uploadProgress={uploadProgress}
            uploaded={Boolean(uploadedImage)}
            uploading={uploadingImage}
            onCapture={openCamera}
            onDelete={removePendingImage}
            onPick={openImageLibrary}
            onRetry={() => uploadSelectedImage()}
          />
          {analysisNote ? <Text style={styles.note}>{analysisNote}</Text> : null}
          {error ? <Text style={styles.error}>{error}</Text> : null}
          <PrimaryButton
            disabled={saving || Boolean(parsedMeal?.needsConfirmation)}
            label={saving ? 'Saving Meal...' : parsedMeal?.needsConfirmation ? 'Confirm Cards Before Saving' : 'Save Confirmed Meal'}
            onPress={saveMeal}
            accent={theme.accent}
          />
        </View>
      </View>

      <View style={styles.section}>
        <SectionHeader title="Meal history" hint={logLoading ? 'Loading' : 'Today, yesterday, week'} />
        <HistoryCard accent={theme.accent} label="Today" totals={totals} />
        <HistoryCard accent={theme.accent} label="Yesterday" totals={yesterdayTotals} />
        <HistoryCard accent={theme.accent} label="Weekly overview" totals={weeklyTotals} />
      </View>

      <View style={styles.section}>
        <SectionHeader title="Today meals" hint={`${entries.length} logged`} />
        {mealTypes.map((mealType) => (
          <MealGroup key={mealType} accent={theme.accent} entries={entries.filter((entry) => entry.mealType === mealType)} mealType={mealType} />
        ))}
      </View>
    </AppShell>
  );
}

function ProgressRing({ label, target, total, accent }: { label: keyof NutritionTotals; target: number; total: number; accent: string }) {
  const progress = target > 0 ? Math.min(100, Math.round((total / target) * 100)) : 0;

  return (
    <View style={styles.ringCard}>
      <View style={[styles.ringOuter, { borderColor: `${accent}33` }]}>
        <View style={[styles.ringInner, { borderColor: accent }]}>
          <Text style={[styles.ringValue, { color: accent }]}>{progress}%</Text>
        </View>
      </View>
      <Text style={styles.ringLabel}>{label}</Text>
      <Text style={styles.ringDetail}>
        {roundOne(total)} / {roundOne(target)}
      </Text>
    </View>
  );
}

function RemainingTargets({ targets, totals, accent }: { targets: NutritionTotals; totals: NutritionTotals; accent: string }) {
  return (
    <View style={styles.remainingCard}>
      <Text style={styles.remainingTitle}>Remaining today</Text>
      <View style={styles.remainingGrid}>
        {nutrientKeys.map((key) => (
          <View key={key} style={styles.remainingItem}>
            <Text style={[styles.remainingValue, { color: accent }]}>{roundOne(Math.max(0, targets[key] - totals[key]))}</Text>
            <Text style={styles.remainingLabel}>{key}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

function MealImageUploader({
  imageUri,
  uploadProgress,
  uploadError,
  uploading,
  uploaded,
  accent,
  onCapture,
  onPick,
  onRetry,
  onDelete,
}: {
  imageUri?: string;
  uploadProgress: number;
  uploadError: string;
  uploading: boolean;
  uploaded: boolean;
  accent: string;
  onCapture: () => void;
  onPick: () => void;
  onRetry: () => void;
  onDelete: () => void;
}) {
  const analysisPlaceholder = getMealImageAnalysisPlaceholder();

  return (
    <View style={styles.photoPanel}>
      <View style={styles.photoHeader}>
        <View style={styles.photoCopy}>
          <Text style={styles.photoTitle}>Meal image</Text>
          <Text style={styles.photoText}>
            {uploaded ? 'Uploaded and ready to attach to this meal.' : 'Capture or upload a meal image.'}
          </Text>
        </View>
        <View style={styles.photoActions}>
          <Pressable onPress={onCapture} style={[styles.photoButton, { borderColor: accent }]}>
            <Text style={[styles.photoButtonText, { color: accent }]}>Camera</Text>
          </Pressable>
          <Pressable onPress={onPick} style={[styles.photoButton, { borderColor: accent }]}>
            <Text style={[styles.photoButtonText, { color: accent }]}>Upload</Text>
          </Pressable>
        </View>
      </View>

      {imageUri ? <Image source={{ uri: imageUri }} style={styles.mealPreview} contentFit="cover" /> : null}

      {imageUri ? (
        <View style={styles.uploadBlock}>
          <View style={styles.uploadRail}>
            <View style={[styles.uploadFill, { width: `${uploadProgress}%`, backgroundColor: accent }]} />
          </View>
          <Text style={styles.photoText}>
            {uploading ? `Uploading ${uploadProgress}%` : uploaded ? 'Upload complete' : 'Upload pending'}
          </Text>
          {uploadError ? <Text style={styles.error}>{uploadError}</Text> : null}
          <View style={styles.photoActions}>
            {uploadError ? (
              <Pressable onPress={onRetry} style={[styles.photoButton, { borderColor: accent }]}>
                <Text style={[styles.photoButtonText, { color: accent }]}>Retry Upload</Text>
              </Pressable>
            ) : null}
            <Pressable onPress={onDelete} style={[styles.photoButton, { borderColor: Colors.light.danger }]}>
              <Text style={[styles.photoButtonText, { color: Colors.light.danger }]}>Delete Image</Text>
            </Pressable>
          </View>
        </View>
      ) : null}

      <View style={styles.analysisPanel}>
        <Text style={styles.analysisTitle}>Photo analysis coming soon</Text>
        <Text style={styles.photoText}>{analysisPlaceholder.message}</Text>
      </View>
    </View>
  );
}

function ParsedFoodCard({
  item,
  accent,
  onChange,
  onConfirm,
}: {
  item: ParsedFoodItem;
  accent: string;
  onChange: (itemId: string, key: keyof NutritionTotals | 'quantity', value: string) => void;
  onConfirm: (itemId: string) => void;
}) {
  return (
    <View style={[styles.parsedCard, { borderColor: item.needsQuantityConfirmation ? Colors.light.danger : Colors.light.border }]}>
      <View style={styles.parsedHeader}>
        <Text style={styles.parsedTitle}>{item.matchedFood}</Text>
        <Text style={[styles.parsedBadge, { color: item.confirmed ? accent : Colors.light.danger }]}>
          {item.confirmed ? 'Confirmed' : `${Math.round(item.confidence * 100)}%`}
        </Text>
      </View>
      <Text style={styles.parsedMeta}>Matched from: {item.inputText}</Text>
      <Text style={styles.parsedMeta}>Estimate per {item.serving}. Adjust quantity or nutrition values, then confirm.</Text>
      <View style={styles.editGrid}>
        <EditableMacro label="Qty" value={String(item.quantity)} onChangeText={(value) => onChange(item.id, 'quantity', value)} />
        <EditableMacro label="Cal" value={String(item.calories)} onChangeText={(value) => onChange(item.id, 'calories', value)} />
        <EditableMacro label="Pro" value={String(item.protein)} onChangeText={(value) => onChange(item.id, 'protein', value)} />
        <EditableMacro label="Carb" value={String(item.carbs)} onChangeText={(value) => onChange(item.id, 'carbs', value)} />
        <EditableMacro label="Fiber" value={String(item.fiber)} onChangeText={(value) => onChange(item.id, 'fiber', value)} />
      </View>
      <Pressable onPress={() => onConfirm(item.id)} style={[styles.confirmButton, { borderColor: accent, backgroundColor: item.confirmed ? accent : '#ffffff' }]}>
        <Text style={[styles.confirmButtonText, { color: item.confirmed ? '#ffffff' : accent }]}>
          {item.confirmed ? 'Confirmed' : 'Confirm This Food'}
        </Text>
      </Pressable>
    </View>
  );
}

function TotalsPreview({ totals, accent }: { totals: NutritionTotals; accent: string }) {
  return (
    <View style={styles.totalsPreview}>
      <Text style={styles.totalsTitle}>Confirmed-save preview</Text>
      <Text style={[styles.totalsValue, { color: accent }]}>
        {roundOne(totals.calories)} kcal | P {roundOne(totals.protein)}g | C {roundOne(totals.carbs)}g | F {roundOne(totals.fiber)}g
      </Text>
    </View>
  );
}

function EditableMacro({ label, value, onChangeText }: { label: string; value: string; onChangeText: (value: string) => void }) {
  return (
    <View style={styles.editField}>
      <Text style={styles.editLabel}>{label}</Text>
      <TextInput keyboardType="numeric" onChangeText={onChangeText} style={styles.editInput} value={value} />
    </View>
  );
}

function HistoryCard({ label, totals, accent }: { label: string; totals: NutritionTotals; accent: string }) {
  return (
    <View style={styles.historyCard}>
      <Text style={styles.historyTitle}>{label}</Text>
      <Text style={[styles.historyValue, { color: accent }]}>{roundOne(totals.calories)} kcal</Text>
      <Text style={styles.historyMeta}>
        P {roundOne(totals.protein)}g | C {roundOne(totals.carbs)}g | F {roundOne(totals.fiber)}g
      </Text>
    </View>
  );
}

function MealGroup({ mealType, entries, accent }: { mealType: MealType; entries: FoodLogEntry[]; accent: string }) {
  return (
    <View style={styles.mealGroup}>
      <View style={styles.mealHeader}>
        <Text style={styles.mealTitle}>{mealType}</Text>
        <Text style={[styles.mealCount, { color: accent }]}>{entries.length}</Text>
      </View>
      {entries.length ? (
        entries.map((entry) => (
          <View key={entry.id} style={styles.entryRow}>
            <View style={styles.entryCopy}>
              <Text style={styles.entryTitle}>{entry.foodName}</Text>
              <Text style={styles.entryMeta}>{entry.quantity}</Text>
              {entry.imageUrl ? <Image source={{ uri: entry.imageUrl }} style={styles.entryImage} contentFit="cover" /> : null}
              {entry.imageUrl ? <Text style={styles.entryMeta}>{getMealImageAnalysisPlaceholder().message}</Text> : null}
            </View>
            <Text style={[styles.entryCalories, { color: accent }]}>{roundOne(entry.calories)} kcal</Text>
          </View>
        ))
      ) : (
        <Text style={styles.emptyText}>No food logged.</Text>
      )}
    </View>
  );
}

function sumEntries(entries: FoodLogEntry[]): NutritionTotals {
  return entries.reduce<NutritionTotals>(
    (total, entry) => ({
      calories: roundOne(total.calories + entry.calories),
      protein: roundOne(total.protein + entry.protein),
      carbs: roundOne(total.carbs + entry.carbs),
      fiber: roundOne(total.fiber + entry.fiber),
    }),
    { calories: 0, protein: 0, carbs: 0, fiber: 0 },
  );
}

function sumParsedItems(items: ParsedFoodItem[]): NutritionTotals {
  return items.reduce<NutritionTotals>(
    (total, item) => ({
      calories: roundOne(total.calories + item.calories),
      protein: roundOne(total.protein + item.protein),
      carbs: roundOne(total.carbs + item.carbs),
      fiber: roundOne(total.fiber + item.fiber),
    }),
    { calories: 0, protein: 0, carbs: 0, fiber: 0 },
  );
}

function scaleParsedItemQuantity(item: ParsedFoodItem, nextQuantity: number): ParsedFoodItem {
  const safeQuantity = nextQuantity > 0 ? nextQuantity : 0;
  const previousQuantity = item.quantity > 0 ? item.quantity : 1;
  const ratio = safeQuantity / previousQuantity;

  return {
    ...item,
    quantity: safeQuantity,
    calories: roundOne(item.calories * ratio),
    protein: roundOne(item.protein * ratio),
    carbs: roundOne(item.carbs * ratio),
    fiber: roundOne(item.fiber * ratio),
    needsQuantityConfirmation: false,
    confirmed: false,
  };
}

function parseNumber(value: string) {
  const parsed = Number.parseFloat(value);
  return Number.isFinite(parsed) && parsed >= 0 ? roundOne(parsed) : 0;
}

function roundOne(value: number) {
  return Math.round(value * 10) / 10;
}

const styles = StyleSheet.create({
  loading: { alignItems: 'center', justifyContent: 'center' },
  hero: { borderRadius: Radius.xl, borderWidth: 1, padding: Spacing.four, gap: Spacing.three, marginBottom: Spacing.four },
  backButton: {
    alignSelf: 'flex-start',
    borderRadius: 999,
    borderWidth: 1,
    borderColor: Colors.light.border,
    backgroundColor: 'rgba(255,255,255,0.9)',
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
  },
  backText: { color: Colors.light.text, fontSize: 12, fontWeight: '900' },
  eyebrow: { fontSize: 12, fontWeight: '900', letterSpacing: 0, textTransform: 'uppercase' },
  title: { fontSize: 33, lineHeight: 39, fontWeight: '900' },
  subtitle: { color: Colors.light.muted, fontSize: 15, lineHeight: 22 },
  heroPills: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
  section: { gap: Spacing.three, marginTop: Spacing.four },
  ringGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
  ringCard: {
    width: '48%',
    minHeight: 150,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.light.border,
    backgroundColor: 'rgba(255,255,255,0.96)',
    padding: Spacing.three,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
  },
  ringOuter: { width: 82, height: 82, borderRadius: 999, borderWidth: 8, alignItems: 'center', justifyContent: 'center' },
  ringInner: { width: 58, height: 58, borderRadius: 999, borderWidth: 5, alignItems: 'center', justifyContent: 'center' },
  ringValue: { fontSize: 15, fontWeight: '900' },
  ringLabel: { color: Colors.light.text, fontSize: 13, fontWeight: '900', textTransform: 'capitalize' },
  ringDetail: { color: Colors.light.muted, fontSize: 12, fontWeight: '800' },
  remainingCard: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.light.border,
    backgroundColor: 'rgba(255,255,255,0.96)',
    padding: Spacing.three,
    gap: Spacing.two,
  },
  remainingTitle: { color: Colors.light.text, fontSize: 15, fontWeight: '900' },
  remainingGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
  remainingItem: {
    width: '48%',
    borderRadius: Radius.lg,
    backgroundColor: '#f7fbf8',
    padding: Spacing.two,
    gap: Spacing.one,
  },
  remainingValue: { fontSize: 20, fontWeight: '900' },
  remainingLabel: { color: Colors.light.muted, fontSize: 11, fontWeight: '900', textTransform: 'capitalize' },
  formCard: {
    gap: Spacing.three,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.92)',
    backgroundColor: 'rgba(255,255,255,0.96)',
    padding: Spacing.three,
  },
  chatInput: {
    minHeight: 96,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: '#e8f0eb',
    backgroundColor: 'rgba(255,255,255,0.96)',
    padding: Spacing.three,
    color: Colors.light.text,
    fontSize: 16,
    fontWeight: '700',
    textAlignVertical: 'top',
  },
  parsedStack: { gap: Spacing.two },
  confidenceText: { color: Colors.light.muted, fontSize: 12, lineHeight: 18, fontWeight: '800' },
  parsedCard: { borderRadius: Radius.lg, borderWidth: 1, backgroundColor: '#ffffff', padding: Spacing.three, gap: Spacing.two },
  parsedHeader: { flexDirection: 'row', justifyContent: 'space-between', gap: Spacing.two },
  parsedTitle: { color: Colors.light.text, fontSize: 16, fontWeight: '900', textTransform: 'capitalize' },
  parsedBadge: { fontSize: 12, fontWeight: '900' },
  parsedMeta: { color: Colors.light.muted, fontSize: 12, fontWeight: '700' },
  confirmButton: {
    alignSelf: 'flex-start',
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
  },
  confirmButtonText: { fontSize: 12, fontWeight: '900' },
  totalsPreview: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.light.border,
    backgroundColor: '#ffffff',
    padding: Spacing.three,
    gap: Spacing.one,
  },
  totalsTitle: { color: Colors.light.text, fontSize: 13, fontWeight: '900' },
  totalsValue: { fontSize: 13, lineHeight: 19, fontWeight: '900' },
  editGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
  editField: { width: '31%', gap: Spacing.one },
  editLabel: { color: Colors.light.muted, fontSize: 11, fontWeight: '900' },
  editInput: {
    minHeight: 42,
    borderRadius: Radius.sm,
    borderWidth: 1,
    borderColor: Colors.light.border,
    color: Colors.light.text,
    paddingHorizontal: Spacing.two,
    fontWeight: '800',
  },
  photoPanel: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.light.border,
    backgroundColor: '#f7fbf8',
    padding: Spacing.three,
    gap: Spacing.three,
  },
  photoHeader: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three },
  photoCopy: { flex: 1, gap: Spacing.one },
  photoTitle: { color: Colors.light.text, fontSize: 14, fontWeight: '900' },
  photoText: { color: Colors.light.muted, fontSize: 12, lineHeight: 17, fontWeight: '700' },
  photoActions: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
  photoButton: {
    borderRadius: 999,
    borderWidth: 1,
    backgroundColor: '#ffffff',
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
  },
  photoButtonText: { fontSize: 12, fontWeight: '900' },
  mealPreview: { width: '100%', height: 190, borderRadius: Radius.lg, backgroundColor: '#e8f0eb' },
  uploadBlock: { gap: Spacing.two },
  uploadRail: { height: 10, borderRadius: 999, backgroundColor: '#e8f0eb', overflow: 'hidden' },
  uploadFill: { height: '100%', borderRadius: 999 },
  analysisPanel: { borderRadius: Radius.lg, backgroundColor: '#ffffff', borderWidth: 1, borderColor: Colors.light.border, padding: Spacing.three, gap: Spacing.one },
  analysisTitle: { color: Colors.light.text, fontSize: 13, fontWeight: '900' },
  note: { color: Colors.light.muted, fontSize: 12, lineHeight: 18, fontWeight: '700' },
  error: { color: Colors.light.danger, fontSize: 13, lineHeight: 18, fontWeight: '700' },
  historyCard: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.light.border,
    backgroundColor: 'rgba(255,255,255,0.94)',
    padding: Spacing.three,
    gap: Spacing.one,
  },
  historyTitle: { color: Colors.light.text, fontSize: 15, fontWeight: '900' },
  historyValue: { fontSize: 22, fontWeight: '900' },
  historyMeta: { color: Colors.light.muted, fontSize: 12, fontWeight: '800' },
  mealGroup: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.light.border,
    backgroundColor: 'rgba(255,255,255,0.94)',
    padding: Spacing.three,
    gap: Spacing.two,
  },
  mealHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  mealTitle: { color: Colors.light.text, fontSize: 17, fontWeight: '900', textTransform: 'capitalize' },
  mealCount: { fontSize: 14, fontWeight: '900' },
  entryRow: {
    minHeight: 58,
    borderTopWidth: 1,
    borderTopColor: Colors.light.border,
    paddingTop: Spacing.two,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  entryCopy: { flex: 1, gap: Spacing.one },
  entryTitle: { color: Colors.light.text, fontSize: 14, fontWeight: '900' },
  entryMeta: { color: Colors.light.muted, fontSize: 12, fontWeight: '700' },
  entryImage: { width: '100%', height: 150, borderRadius: Radius.lg, marginTop: Spacing.two, backgroundColor: '#e8f0eb' },
  entryCalories: { fontSize: 13, fontWeight: '900' },
  emptyText: { color: Colors.light.muted, fontSize: 13, fontWeight: '700' },
});
