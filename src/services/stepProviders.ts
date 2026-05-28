import { Pedometer } from 'expo-sensors';
import { Platform } from 'react-native';

import { DailyTrackingRecord } from '@/types/fitness';
import { getStartOfLocalDate } from '@/utils/dateKeys';
import { getDailyTrackingRecords } from '@/services/trackingService';

export type StepProviderState =
  | 'checking'
  | 'available'
  | 'unavailable'
  | 'permission-denied'
  | 'web-fallback'
  | 'manual-test'
  | 'future-placeholder';

export type StepProviderAvailability = {
  available: boolean;
  state: StepProviderState;
  message: string;
};

export type StepProviderContext = {
  uid?: string;
  dateKey: string;
  dateKeys?: string[];
  fallbackSteps?: number;
  manualSteps?: string;
  timezone?: string;
};

export type StepWatchSubscription = {
  remove: () => void;
};

export interface StepProvider {
  id: string;
  label: string;
  getTodaySteps(context: StepProviderContext): Promise<number>;
  watchLiveSteps(onSteps: (steps: number) => void): StepWatchSubscription | null;
  getWeeklySteps(context: StepProviderContext): Promise<DailyTrackingRecord[]>;
  isAvailable(): Promise<StepProviderAvailability>;
}

export class ExpoPedometerProvider implements StepProvider {
  id = 'expo-pedometer';
  label = 'Expo Pedometer';

  async isAvailable(): Promise<StepProviderAvailability> {
    if (Platform.OS === 'web') {
      return {
        available: false,
        state: 'web-fallback',
        message: 'Real step tracking requires mobile device support.',
      };
    }

    const available = await Pedometer.isAvailableAsync();

    if (!available) {
      return {
        available: false,
        state: 'unavailable',
        message: 'Pedometer is unavailable on this device.',
      };
    }

    const permission = await Pedometer.requestPermissionsAsync();

    if (!permission.granted) {
      return {
        available: false,
        state: 'permission-denied',
        message: 'Pedometer permission was denied.',
      };
    }

    return {
      available: true,
      state: 'available',
      message: 'Expo Pedometer is available.',
    };
  }

  async getTodaySteps({ dateKey, fallbackSteps = 0, timezone }: StepProviderContext) {
    const start = getStartOfLocalDate(dateKey, timezone);
    const end = new Date();
    const todayResult = await Pedometer.getStepCountAsync(start, end).catch(() => null);
    return todayResult?.steps ?? fallbackSteps;
  }

  watchLiveSteps(onSteps: (steps: number) => void) {
    // Expo Pedometer live updates only work while app is active.
    // True background/closed-app step sync requires Health Connect/Google Fit integration later.
    return Pedometer.watchStepCount((result) => {
      onSteps(result.steps);
    });
  }

  async getWeeklySteps({ uid, dateKeys = [] }: StepProviderContext) {
    if (!uid || dateKeys.length === 0) {
      return [];
    }

    return getDailyTrackingRecords(uid, dateKeys);
  }
}

export class ManualTestStepProvider implements StepProvider {
  id = 'manual-test';
  label = 'Manual test steps';

  async isAvailable(): Promise<StepProviderAvailability> {
    return {
      available: __DEV__,
      state: __DEV__ ? 'manual-test' : 'web-fallback',
      message: __DEV__
        ? 'Manual step entry is available in development/testing mode.'
        : 'Real step tracking requires mobile device support.',
    };
  }

  async getTodaySteps({ fallbackSteps = 0, manualSteps }: StepProviderContext) {
    if (!manualSteps?.trim()) {
      return fallbackSteps;
    }

    const parsed = Number.parseInt(manualSteps, 10);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  }

  watchLiveSteps() {
    return null;
  }

  async getWeeklySteps({ uid, dateKeys = [] }: StepProviderContext) {
    if (!uid || dateKeys.length === 0) {
      return [];
    }

    return getDailyTrackingRecords(uid, dateKeys);
  }
}

export class HealthConnectProvider implements StepProvider {
  id = 'health-connect-placeholder';
  label = 'Health Connect / Google Fit placeholder';

  async isAvailable(): Promise<StepProviderAvailability> {
    return {
      available: false,
      state: 'future-placeholder',
      message: 'Health Connect / Google Fit sync is not active yet.',
    };
  }

  async getTodaySteps() {
    // TODO: Integrate Android Health Connect or Google Fit step history here.
    // TODO: Request platform health permissions before reading background/closed-app steps.
    return 0;
  }

  watchLiveSteps() {
    // TODO: Health platform sync will likely be pull-based, not an Expo live pedometer watch.
    return null;
  }

  async getWeeklySteps() {
    // TODO: Read provider-owned historical step buckets once Health Connect/Google Fit is added.
    return [];
  }
}

export function getActiveStepProvider() {
  return Platform.OS === 'web' ? new ManualTestStepProvider() : new ExpoPedometerProvider();
}

export function getStepProviderDebugStatus() {
  const activeProvider = Platform.OS === 'web' ? 'Manual test provider' : 'Expo Pedometer provider';
  const manualStatus = __DEV__ ? 'manual test provider available in dev' : 'manual test provider disabled in production';
  return `${activeProvider}; ${manualStatus}; Health Connect/Google Fit placeholder only, not active`;
}
