import { Linking, Platform } from 'react-native';
import Constants from 'expo-constants';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';

export const URGENT_APPROVALS_CHANNEL_ID = 'urgent-approvals';
const PLAN_ID_REGEX = /^xpl_[\w-]{1,150}$/;
const TEST_PLAN_ID_REGEX = /^xpl_test(?:_[\w-]{1,120})?$/;

export function isTestApprovalPlanId(
  planId: string | null | undefined,
): boolean {
  if (typeof planId !== 'string') return false;
  return TEST_PLAN_ID_REGEX.test(planId.trim());
}

let notificationHandlerConfigured = false;

export function configureForegroundNotifications(): void {
  if (Platform.OS === 'web' || notificationHandlerConfigured) return;
  notificationHandlerConfigured = true;

  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: true,
    }),
  });
}

export async function ensureUrgentApprovalsChannel(): Promise<void> {
  if (Platform.OS !== 'android') return;
  try {
    await Notifications.setNotificationChannelAsync(URGENT_APPROVALS_CHANNEL_ID, {
      name: 'Urgent Governed Approvals',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 200, 250],
      sound: 'default',
      lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
    });
  } catch {
    // Non-fatal on environments where Android channel configuration is unavailable
  }
}

export type PushRegistrationResult =
  | {
      status: 'granted';
      token: string;
      platform: 'ios' | 'android';
      deviceName: string | null;
    }
  | { status: 'denied'; canAskAgain: boolean; message: string }
  | { status: 'denied_permanent'; canAskAgain: false; message: string }
  | { status: 'simulator'; message: string }
  | { status: 'unsupported'; message: string }
  | { status: 'error'; message: string };

export async function getNotificationPermissionStatus(): Promise<
  'granted' | 'denied' | 'undetermined' | 'unsupported'
> {
  if (Platform.OS === 'web') return 'unsupported';
  try {
    const perms = await Notifications.getPermissionsAsync();
    if (perms.granted) return 'granted';
    if (perms.status === 'denied' && !perms.canAskAgain) return 'denied';
    return 'undetermined';
  } catch {
    return 'unsupported';
  }
}

export async function requestAndGetExpoPushToken(): Promise<PushRegistrationResult> {
  if (Platform.OS === 'web') {
    return {
      status: 'unsupported',
      message:
        'Lock-screen approval alerts require SpineWorkspace Mobile on iOS or Android.',
    };
  }

  if (!Device.isDevice) {
    return {
      status: 'simulator',
      message:
        'Push tokens require a physical iOS or Android device. Open this app in Expo Go on your phone to enable alerts.',
    };
  }

  try {
    await ensureUrgentApprovalsChannel();

    const existing = await Notifications.getPermissionsAsync();
    let finalStatus = existing;

    if (!existing.granted) {
      if (existing.status === 'denied' && !existing.canAskAgain) {
        return {
          status: 'denied_permanent',
          canAskAgain: false,
          message:
            'Notifications are disabled in system settings. Enable them to receive urgent approval alerts.',
        };
      }
      finalStatus = await Notifications.requestPermissionsAsync();
    }

    if (!finalStatus.granted) {
      if (!finalStatus.canAskAgain) {
        return {
          status: 'denied_permanent',
          canAskAgain: false,
          message:
            'Notifications are disabled in system settings. Open Settings to allow SpineWorkspace alerts.',
        };
      }
      return {
        status: 'denied',
        canAskAgain: true,
        message: 'Notification permission was not granted.',
      };
    }

    const extra = Constants.expoConfig?.extra as
      | { eas?: { projectId?: string } }
      | undefined;
    const projectId =
      extra?.eas?.projectId ??
      (Constants as { easConfig?: { projectId?: string } }).easConfig
        ?.projectId;

    const tokenResponse = await Notifications.getExpoPushTokenAsync(
      projectId ? { projectId } : undefined,
    );

    const token = tokenResponse.data?.trim();
    if (!token) {
      return {
        status: 'error',
        message: 'Device did not return a valid Expo push token.',
      };
    }

    return {
      status: 'granted',
      token,
      platform: Platform.OS === 'ios' ? 'ios' : 'android',
      deviceName: Device.deviceName ?? Device.modelName ?? null,
    };
  } catch (err) {
    return {
      status: 'error',
      message:
        err instanceof Error
          ? err.message
          : 'Unable to obtain a push notification token on this device.',
    };
  }
}

export async function openSystemNotificationSettings(): Promise<void> {
  if (Platform.OS === 'web') return;
  try {
    await Linking.openSettings();
  } catch {
    // ignore if settings cannot be opened
  }
}

export function extractApprovalPlanId(
  data: Record<string, unknown> | undefined | null,
): string | null {
  if (!data || typeof data !== 'object') return null;

  const direct = data.planId;
  if (typeof direct === 'string' && PLAN_ID_REGEX.test(direct.trim())) {
    return direct.trim();
  }

  for (const field of [data.path, data.url]) {
    if (typeof field !== 'string') continue;
    const match = field.match(/\/approval\/(xpl_[\w-]{1,150})(?:[/?#]|$)/);
    if (match?.[1] && PLAN_ID_REGEX.test(match[1])) {
      return match[1];
    }
  }

  return null;
}
