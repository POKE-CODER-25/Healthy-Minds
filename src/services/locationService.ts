import * as Location from 'expo-location';
import { Platform } from 'react-native';

import { BodyReport } from '@/types/fitness';

export type LocationDetectionResult = Pick<
  BodyReport,
  | 'timezone'
  | 'locationCity'
  | 'locationRegion'
  | 'locationCountry'
  | 'locationLatitude'
  | 'locationLongitude'
  | 'locationPermissionStatus'
  | 'locationUpdatedAtIso'
>;

export function getDeviceTimezone() {
  return Intl.DateTimeFormat().resolvedOptions().timeZone || '';
}

export async function detectLocationAndTimezone(): Promise<LocationDetectionResult> {
  const timezone = getDeviceTimezone();

  if (Platform.OS === 'web') {
    return {
      timezone,
      locationPermissionStatus: 'unavailable',
      locationUpdatedAtIso: new Date().toISOString(),
    };
  }

  const permission = await Location.requestForegroundPermissionsAsync();

  if (!permission.granted) {
    return {
      timezone,
      locationPermissionStatus: 'denied',
      locationUpdatedAtIso: new Date().toISOString(),
    };
  }

  const position = await Location.getCurrentPositionAsync({
    accuracy: Location.Accuracy.Balanced,
  });
  const [address] = await Location.reverseGeocodeAsync(position.coords).catch(() => []);

  return {
    timezone,
    locationCity: address?.city ?? address?.district ?? address?.subregion ?? undefined,
    locationRegion: address?.region ?? undefined,
    locationCountry: address?.country ?? undefined,
    locationLatitude: roundCoordinate(position.coords.latitude),
    locationLongitude: roundCoordinate(position.coords.longitude),
    locationPermissionStatus: 'granted',
    locationUpdatedAtIso: new Date().toISOString(),
  };
}

function roundCoordinate(value: number) {
  return Math.round(value * 100000) / 100000;
}
