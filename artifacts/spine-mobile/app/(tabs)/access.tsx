import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useQueryClient } from '@tanstack/react-query';
import {
  getGetMobilePushSubscriptionQueryKey,
  getGetMobileWorkspaceSummaryQueryKey,
  useGetMobilePushSubscription,
  useGetMobileWorkspaceSummary,
  useRegisterMobilePushToken,
  useSendMobileTestPushAlert,
  useUnregisterMobilePushToken,
  type MobilePushDeviceToken,
  type MobilePushSubscriptionResponse,
  type PushMinRiskLevel,
} from '@workspace/api-client-react';
import { useColors } from '@/hooks/useColors';
import { fonts } from '@/constants/colors';
import { useAuth } from '@/lib/auth';
import {
  getNotificationPermissionStatus,
  openSystemNotificationSettings,
  requestAndGetExpoPushToken,
} from '@/lib/notifications';
import {
  AuthorityChainCard,
  SignInGateCard,
  StatusBadge,
} from '@/components/SpinePrimitives';

const RISK_OPTIONS: Array<{ value: PushMinRiskLevel; label: string }> = [
  { value: 'high', label: 'High & Critical' },
  { value: 'medium', label: 'Medium+' },
  { value: 'all', label: 'All' },
];

function formatPlatformLabel(
  platform: MobilePushDeviceToken['platform'],
): string {
  if (platform === 'ios') return 'iOS';
  if (platform === 'android') return 'Android';
  return 'Web';
}

function formatDeviceFallbackName(
  platform: MobilePushDeviceToken['platform'],
): string {
  if (platform === 'ios') return 'iOS Device';
  if (platform === 'android') return 'Android Device';
  return 'Web Browser';
}

function formatLastNotified(iso: string | null | undefined): string {
  if (!iso) return 'Not yet notified';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Not yet notified';
  const diffMs = Date.now() - date.getTime();
  if (diffMs >= 0 && diffMs < 60_000) {
    return 'Last notified just now';
  }
  const now = new Date();
  const sameDay =
    now.getFullYear() === date.getFullYear() &&
    now.getMonth() === date.getMonth() &&
    now.getDate() === date.getDate();
  const timeText = date.toLocaleTimeString([], {
    hour: 'numeric',
    minute: '2-digit',
  });
  if (sameDay) {
    return `Last notified ${timeText}`;
  }
  const dateText = date.toLocaleDateString([], {
    month: 'short',
    day: 'numeric',
  });
  return `Last notified ${dateText}, ${timeText}`;
}

export default function AccessScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const { user, isAuthenticated, isLoading, login, logout, error } = useAuth();
  const [pushBusy, setPushBusy] = useState<boolean>(false);
  const [pushNotice, setPushNotice] = useState<string | null>(null);
  const [pushNoticeTone, setPushNoticeTone] = useState<
    'info' | 'danger' | 'warning'
  >('info');
  const [permissionDeniedPermanently, setPermissionDeniedPermanently] =
    useState<boolean>(false);
  const [selectedMinRisk, setSelectedMinRisk] =
    useState<PushMinRiskLevel>('high');
  const [currentDeviceToken, setCurrentDeviceToken] = useState<string | null>(
    null,
  );
  const [removingDeviceId, setRemovingDeviceId] = useState<string | null>(null);

  const summaryQuery = useGetMobileWorkspaceSummary({
    query: {
      queryKey: getGetMobileWorkspaceSummaryQueryKey(),
      enabled: isAuthenticated,
      retry: false,
    },
  });

  const pushQuery = useGetMobilePushSubscription({
    query: {
      queryKey: getGetMobilePushSubscriptionQueryKey(),
      enabled: isAuthenticated,
      retry: false,
    },
  });

  const registerPushMutation = useRegisterMobilePushToken({
    mutation: {
      onSuccess: (res) => {
        setCurrentDeviceToken(res.expoPushToken);
        setSelectedMinRisk(res.minRisk);
        setPermissionDeniedPermanently(false);
        setPushNoticeTone('info');
        setPushNotice(res.message);
        queryClient.invalidateQueries({
          queryKey: getGetMobilePushSubscriptionQueryKey(),
        });
      },
      onError: (err) => {
        setPushNoticeTone('danger');
        setPushNotice(
          err instanceof Error
            ? err.message
            : 'Unable to register this device for approval notifications.',
        );
      },
    },
  });

  const unregisterPushMutation = useUnregisterMobilePushToken({
    mutation: {
      onSuccess: (res, variables) => {
        const removedToken = variables?.params?.expoPushToken ?? null;
        if (!removedToken || removedToken === currentDeviceToken) {
          setCurrentDeviceToken(null);
        }
        queryClient.setQueryData<MobilePushSubscriptionResponse>(
          getGetMobilePushSubscriptionQueryKey(),
          (prev) => {
            if (!prev) return prev;
            const remainingTokens = removedToken
              ? prev.tokens.filter((t) => t.expoPushToken !== removedToken)
              : [];
            const activeTokens = remainingTokens.filter((t) => t.enabled);
            return {
              ...prev,
              enabled: activeTokens.length > 0,
              registeredDevices: activeTokens.length,
              minRisk:
                activeTokens[0]?.minRisk ??
                remainingTokens[0]?.minRisk ??
                prev.minRisk,
              tokens: remainingTokens,
            };
          },
        );
        setPushNoticeTone('info');
        setPushNotice(res.message);
        queryClient.invalidateQueries({
          queryKey: getGetMobilePushSubscriptionQueryKey(),
        });
      },
      onError: (err) => {
        setPushNoticeTone('danger');
        setPushNotice(
          err instanceof Error
            ? err.message
            : 'Unable to update registered devices right now.',
        );
      },
    },
  });

  const sendTestAlertMutation = useSendMobileTestPushAlert({
    mutation: {
      onSuccess: (res) => {
        Haptics.notificationAsync(
          res.ok
            ? Haptics.NotificationFeedbackType.Success
            : Haptics.NotificationFeedbackType.Warning,
        ).catch(() => {});
        setPushNoticeTone(res.ok ? 'info' : 'warning');
        setPushNotice(res.message);
        queryClient.invalidateQueries({
          queryKey: getGetMobilePushSubscriptionQueryKey(),
        });
      },
      onError: (err) => {
        Haptics.notificationAsync(
          Haptics.NotificationFeedbackType.Error,
        ).catch(() => {});
        setPushNoticeTone('danger');
        setPushNotice(
          err instanceof Error
            ? err.message
            : 'Unable to send a test approval alert right now.',
        );
      },
    },
  });

  useEffect(() => {
    if (pushQuery.data?.minRisk) {
      setSelectedMinRisk(pushQuery.data.minRisk);
    }
  }, [pushQuery.data?.minRisk]);

  useEffect(() => {
    if (!isAuthenticated || Platform.OS === 'web') return;
    getNotificationPermissionStatus()
      .then((status) => {
        setPermissionDeniedPermanently(status === 'denied');
      })
      .catch(() => {});
  }, [isAuthenticated]);

  const notificationsEnabled = pushQuery.data?.enabled ?? false;
  const registeredDevices = pushQuery.data?.registeredDevices ?? 0;
  const deviceTokens = pushQuery.data?.tokens ?? [];

  const handleSendTestAlert = () => {
    if (pushBusy || sendTestAlertMutation.isPending) return;
    Haptics.selectionAsync().catch(() => {});
    setPushNotice(null);
    sendTestAlertMutation.mutate({ data: {} });
  };

  const enablePushAlerts = async (minRisk: PushMinRiskLevel) => {
    setPushBusy(true);
    setPushNotice(null);
    try {
      const result = await requestAndGetExpoPushToken();
      if (result.status !== 'granted') {
        setPermissionDeniedPermanently(result.status === 'denied_permanent');
        setPushNoticeTone(
          result.status === 'denied_permanent' || result.status === 'error'
            ? 'danger'
            : 'warning',
        );
        setPushNotice(result.message);
        return;
      }

      await registerPushMutation.mutateAsync({
        data: {
          expoPushToken: result.token,
          platform: result.platform,
          deviceName: result.deviceName,
          minRisk,
        },
      });
      Haptics.notificationAsync(
        Haptics.NotificationFeedbackType.Success,
      ).catch(() => {});
    } finally {
      setPushBusy(false);
    }
  };

  const handleToggleNotifications = async (nextValue: boolean) => {
    if (
      pushBusy ||
      removingDeviceId !== null ||
      registerPushMutation.isPending ||
      unregisterPushMutation.isPending
    ) {
      return;
    }
    Haptics.selectionAsync().catch(() => {});

    if (nextValue) {
      await enablePushAlerts(selectedMinRisk);
      return;
    }

    setPushBusy(true);
    setPushNotice(null);
    try {
      await unregisterPushMutation.mutateAsync({
        params: currentDeviceToken
          ? { expoPushToken: currentDeviceToken }
          : undefined,
      });
    } finally {
      setPushBusy(false);
    }
  };

  const performRemoveDevice = async (device: MobilePushDeviceToken) => {
    if (
      pushBusy ||
      removingDeviceId !== null ||
      registerPushMutation.isPending ||
      unregisterPushMutation.isPending
    ) {
      return;
    }
    setRemovingDeviceId(device.id);
    setPushNotice(null);
    try {
      await unregisterPushMutation.mutateAsync({
        params: { expoPushToken: device.expoPushToken },
      });
      Haptics.notificationAsync(
        Haptics.NotificationFeedbackType.Success,
      ).catch(() => {});
    } catch {
      Haptics.notificationAsync(
        Haptics.NotificationFeedbackType.Error,
      ).catch(() => {});
    } finally {
      setRemovingDeviceId(null);
    }
  };

  const handleRemoveDevice = (device: MobilePushDeviceToken) => {
    if (
      pushBusy ||
      removingDeviceId !== null ||
      registerPushMutation.isPending ||
      unregisterPushMutation.isPending
    ) {
      return;
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    const deviceLabel =
      device.deviceName || formatDeviceFallbackName(device.platform);
    const isLastEnabledDevice = device.enabled && registeredDevices <= 1;
    const confirmMessage = !device.enabled
      ? `Remove disabled device "${deviceLabel}" from your registered devices?`
      : isLastEnabledDevice
        ? `Remove "${deviceLabel}"? This is your last active device, so approval push notifications will be turned off.`
        : `Remove "${deviceLabel}"? It will no longer receive approval push alerts.`;

    if (Platform.OS === 'web') {
      if (
        typeof window === 'undefined' ||
        typeof window.confirm !== 'function' ||
        window.confirm(confirmMessage)
      ) {
        void performRemoveDevice(device);
      }
      return;
    }

    Alert.alert('Remove device', confirmMessage, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: () => {
          void performRemoveDevice(device);
        },
      },
    ]);
  };

  const handleSelectMinRisk = async (nextRisk: PushMinRiskLevel) => {
    if (nextRisk === selectedMinRisk) return;
    Haptics.selectionAsync().catch(() => {});
    setSelectedMinRisk(nextRisk);

    if (notificationsEnabled) {
      await enablePushAlerts(nextRisk);
    }
  };

  const topPadding = Platform.OS === 'web' ? 67 : insets.top + 12;
  const bottomPadding = Platform.OS === 'web' ? 104 : insets.bottom + 96;

  const displayName = user
    ? [user.firstName, user.lastName].filter(Boolean).join(' ') ||
      user.email ||
      'Workspace Member'
    : 'Not signed in';

  const initials = displayName
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');

  const performSignOut = async () => {
    if (notificationsEnabled) {
      try {
        await unregisterPushMutation.mutateAsync({
          params: currentDeviceToken
            ? { expoPushToken: currentDeviceToken }
            : undefined,
        });
      } catch {
        // Proceed with sign-out even if token cleanup fails
      }
    }
    await logout();
  };

  const handleSignOut = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    if (Platform.OS === 'web') {
      performSignOut();
      return;
    }
    Alert.alert(
      'Sign out',
      'Your encrypted session token will be removed from this device.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign out',
          style: 'destructive',
          onPress: () => {
            performSignOut();
          },
        },
      ],
    );
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={[
          styles.content,
          { paddingTop: topPadding, paddingBottom: bottomPadding },
        ]}
      >
        <Text style={[styles.screenTitle, { color: colors.foreground }]}>
          Access & Boundaries
        </Text>

        {!isAuthenticated ? (
          <SignInGateCard onLogin={login} isLoading={isLoading} error={error} />
        ) : (
          <>
            <View
              style={[
                styles.card,
                {
                  backgroundColor: colors.card,
                  borderColor: colors.border,
                  borderRadius: colors.radiusLg,
                },
              ]}
            >
              <View style={styles.profileRow}>
                <View
                  style={[styles.avatar, { backgroundColor: colors.shell }]}
                >
                  <Text
                    style={[
                      styles.avatarText,
                      { color: colors.shellForeground },
                    ]}
                  >
                    {initials || 'SW'}
                  </Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text
                    style={[styles.profileName, { color: colors.foreground }]}
                    numberOfLines={1}
                  >
                    {displayName}
                  </Text>
                  <Text
                    style={[
                      styles.profileEmail,
                      { color: colors.mutedForeground },
                    ]}
                    numberOfLines={1}
                  >
                    {user?.email ?? user?.id}
                  </Text>
                </View>
                <StatusBadge label="Verified" tone="success" dot />
              </View>

              <Pressable
                testID="sign-out-button"
                onPress={handleSignOut}
                style={({ pressed }) => [
                  styles.signOutBtn,
                  {
                    backgroundColor: colors.dangerFill,
                    opacity: pressed ? 0.75 : 1,
                  },
                ]}
              >
                <Feather name="log-out" size={15} color={colors.dangerText} />
                <Text
                  style={[styles.signOutText, { color: colors.dangerText }]}
                >
                  Sign out
                </Text>
              </Pressable>
            </View>

            <AuthorityChainCard
              userLabel={displayName}
              gatewayReachable={summaryQuery.data?.gateway.reachable ?? false}
              workspaceBound={
                summaryQuery.data?.authority.workspaceBound ?? false
              }
              boundaryNote={
                summaryQuery.data?.authority.boundaryNote ??
                'Authenticated identity does not automatically grant tenant or administrator privileges.'
              }
            />

            <View
              style={[
                styles.card,
                {
                  backgroundColor: colors.card,
                  borderColor: colors.border,
                  borderRadius: colors.radiusLg,
                },
              ]}
            >
              <View style={styles.sectionHeaderRow}>
                <Text
                  style={[styles.sectionLabel, { color: colors.mutedForeground }]}
                >
                  APPROVAL NOTIFICATIONS
                </Text>
                <StatusBadge
                  label={
                    Platform.OS === 'web'
                      ? 'Mobile Only'
                      : notificationsEnabled
                        ? 'Enabled'
                        : permissionDeniedPermanently
                          ? 'Blocked'
                          : 'Off'
                  }
                  tone={
                    Platform.OS === 'web'
                      ? 'neutral'
                      : notificationsEnabled
                        ? 'success'
                        : permissionDeniedPermanently
                          ? 'danger'
                          : 'neutral'
                  }
                  dot
                />
              </View>

              <View style={styles.notifToggleRow}>
                <View style={{ flex: 1 }}>
                  <Text
                    style={[styles.notifTitle, { color: colors.foreground }]}
                  >
                    Urgent governed approval alerts
                  </Text>
                  <Text
                    style={[
                      styles.notifDesc,
                      { color: colors.secondaryForeground },
                    ]}
                  >
                    Receive lock-screen push alerts when high-risk Twin
                    execution plans need review and jump straight to the
                    approval screen.
                  </Text>
                </View>
                {pushBusy ||
                registerPushMutation.isPending ||
                (unregisterPushMutation.isPending && removingDeviceId === null) ? (
                  <ActivityIndicator size="small" color={colors.primary} />
                ) : (
                  <Switch
                    testID="approval-notifications-toggle"
                    value={notificationsEnabled}
                    onValueChange={handleToggleNotifications}
                    disabled={Platform.OS === 'web' || removingDeviceId !== null}
                    trackColor={{
                      false: colors.border,
                      true: colors.primary,
                    }}
                    thumbColor={colors.card}
                  />
                )}
              </View>

              <View style={styles.riskRow}>
                <Text
                  style={[styles.diagKey, { color: colors.mutedForeground }]}
                >
                  Alert threshold
                </Text>
                <View style={styles.riskPills}>
                  {RISK_OPTIONS.map((option) => {
                    const active = selectedMinRisk === option.value;
                    return (
                      <Pressable
                        key={option.value}
                        testID={`push-risk-${option.value}`}
                        disabled={pushBusy}
                        onPress={() => handleSelectMinRisk(option.value)}
                        style={[
                          styles.riskPill,
                          {
                            backgroundColor: active
                              ? colors.primarySoft
                              : colors.sunken,
                            borderColor: active
                              ? colors.primary
                              : colors.border,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.riskPillText,
                            {
                              color: active
                                ? colors.link
                                : colors.secondaryForeground,
                            },
                          ]}
                        >
                          {option.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              {notificationsEnabled && registeredDevices > 0 ? (
                <Pressable
                  testID="send-test-alert-button"
                  disabled={pushBusy || sendTestAlertMutation.isPending}
                  onPress={handleSendTestAlert}
                  style={({ pressed }) => [
                    styles.settingsBtn,
                    {
                      backgroundColor: colors.primarySoft,
                      borderColor: colors.borderAccent,
                      opacity:
                        pressed || pushBusy || sendTestAlertMutation.isPending
                          ? 0.7
                          : 1,
                    },
                  ]}
                >
                  {sendTestAlertMutation.isPending ? (
                    <ActivityIndicator size="small" color={colors.primary} />
                  ) : (
                    <Feather name="send" size={14} color={colors.link} />
                  )}
                  <Text
                    style={[styles.settingsBtnText, { color: colors.link }]}
                  >
                    {sendTestAlertMutation.isPending
                      ? 'Sending test alert…'
                      : 'Send test alert'}
                  </Text>
                </Pressable>
              ) : null}

              {deviceTokens.length > 0 ? (
                <View
                  testID="registered-devices-list"
                  style={[
                    styles.deviceListBox,
                    {
                      backgroundColor: colors.sunken,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <View style={styles.sectionHeaderRow}>
                    <Text
                      style={[
                        styles.deviceListHeading,
                        { color: colors.mutedForeground },
                      ]}
                    >
                      {deviceTokens.length === registeredDevices
                        ? `REGISTERED DEVICES (${registeredDevices})`
                        : `REGISTERED DEVICES (${registeredDevices} ACTIVE · ${deviceTokens.length} TOTAL)`}
                    </Text>
                  </View>
                  {deviceTokens.map((device, index) => {
                    const isCurrentDevice =
                      currentDeviceToken !== null &&
                      device.expoPushToken === currentDeviceToken;
                    const deviceLabel =
                      device.deviceName ||
                      formatDeviceFallbackName(device.platform);
                    const statusLabel = !device.enabled
                      ? 'Disabled'
                      : device.lastNotifiedAt
                        ? 'Notified'
                        : 'Ready';
                    const statusTone = !device.enabled
                      ? 'danger'
                      : device.lastNotifiedAt
                        ? 'success'
                        : 'info';
                    const deliveryLine = !device.enabled
                      ? 'Delivery disabled · re-enable on device'
                      : formatLastNotified(device.lastNotifiedAt);

                    return (
                      <View
                        key={device.id}
                        testID={`registered-device-${device.id}`}
                        style={[
                          styles.deviceRow,
                          index > 0 && {
                            borderTopWidth: StyleSheet.hairlineWidth,
                            borderTopColor: colors.border,
                          },
                        ]}
                      >
                        <View
                          style={[
                            styles.deviceIconWrap,
                            {
                              backgroundColor: colors.card,
                              borderColor: colors.border,
                            },
                          ]}
                        >
                          <Feather
                            name={
                              device.platform === 'web' ? 'globe' : 'smartphone'
                            }
                            size={14}
                            color={
                              device.enabled
                                ? colors.foreground
                                : colors.mutedForeground
                            }
                          />
                        </View>
                        <View style={styles.deviceMeta}>
                          <View style={styles.deviceTitleRow}>
                            <Text
                              style={[
                                styles.deviceName,
                                { color: colors.foreground },
                              ]}
                              numberOfLines={1}
                            >
                              {deviceLabel}
                              {isCurrentDevice ? ' (This device)' : ''}
                            </Text>
                          </View>
                          <Text
                            style={[
                              styles.deviceSub,
                              { color: colors.mutedForeground },
                            ]}
                            numberOfLines={1}
                          >
                            {formatPlatformLabel(device.platform)} ·{' '}
                            {deliveryLine}
                          </Text>
                        </View>
                        <StatusBadge
                          label={statusLabel}
                          tone={statusTone}
                          dot
                        />
                        <Pressable
                          testID={`remove-device-${device.id}`}
                          accessibilityRole="button"
                          accessibilityLabel={`Remove ${deviceLabel}`}
                          hitSlop={8}
                          disabled={
                            pushBusy ||
                            registerPushMutation.isPending ||
                            unregisterPushMutation.isPending ||
                            removingDeviceId !== null
                          }
                          onPress={() => handleRemoveDevice(device)}
                          style={({ pressed }) => [
                            styles.deviceRemoveBtn,
                            {
                              backgroundColor: colors.dangerFill,
                              opacity:
                                pressed ||
                                (removingDeviceId !== null &&
                                  removingDeviceId !== device.id)
                                  ? 0.55
                                  : 1,
                            },
                          ]}
                        >
                          {removingDeviceId === device.id ? (
                            <ActivityIndicator
                              size="small"
                              color={colors.dangerText}
                            />
                          ) : (
                            <Feather
                              name="trash-2"
                              size={14}
                              color={colors.dangerText}
                            />
                          )}
                        </Pressable>
                      </View>
                    );
                  })}
                </View>
              ) : null}

              {permissionDeniedPermanently && Platform.OS !== 'web' ? (
                <Pressable
                  testID="notifications-open-settings-button"
                  onPress={() => {
                    Haptics.selectionAsync().catch(() => {});
                    openSystemNotificationSettings();
                  }}
                  style={({ pressed }) => [
                    styles.settingsBtn,
                    {
                      backgroundColor: colors.primarySoft,
                      borderColor: colors.borderAccent,
                      opacity: pressed ? 0.75 : 1,
                    },
                  ]}
                >
                  <Feather name="settings" size={14} color={colors.link} />
                  <Text
                    style={[styles.settingsBtnText, { color: colors.link }]}
                  >
                    Open System Settings
                  </Text>
                </Pressable>
              ) : null}

              {Platform.OS === 'web' && !pushNotice ? (
                <View
                  style={[
                    styles.noticeBox,
                    { backgroundColor: colors.sunken, borderColor: colors.border },
                  ]}
                >
                  <Feather
                    name="smartphone"
                    size={14}
                    color={colors.mutedForeground}
                  />
                  <Text
                    style={[
                      styles.noticeText,
                      { color: colors.mutedForeground },
                    ]}
                  >
                    Push token registration is available on the iOS and Android
                    app. Open SpineWorkspace Mobile on your phone to opt in.
                  </Text>
                </View>
              ) : null}

              {pushNotice ? (
                <View
                  style={[
                    styles.noticeBox,
                    {
                      backgroundColor:
                        pushNoticeTone === 'danger'
                          ? colors.dangerFill
                          : pushNoticeTone === 'warning'
                            ? colors.warningFill
                            : colors.infoFill,
                      borderColor:
                        pushNoticeTone === 'danger'
                          ? colors.danger
                          : pushNoticeTone === 'warning'
                            ? colors.warning
                            : colors.borderAccent,
                    },
                  ]}
                >
                  <Feather
                    name={
                      pushNoticeTone === 'danger'
                        ? 'alert-circle'
                        : pushNoticeTone === 'warning'
                          ? 'alert-triangle'
                          : 'bell'
                    }
                    size={14}
                    color={
                      pushNoticeTone === 'danger'
                        ? colors.dangerText
                        : pushNoticeTone === 'warning'
                          ? colors.warningText
                          : colors.infoText
                    }
                  />
                  <Text
                    style={[
                      styles.noticeText,
                      {
                        color:
                          pushNoticeTone === 'danger'
                            ? colors.dangerText
                            : pushNoticeTone === 'warning'
                              ? colors.warningText
                              : colors.infoText,
                      },
                    ]}
                  >
                    {pushNotice}
                  </Text>
                </View>
              ) : null}
            </View>

            <View
              style={[
                styles.card,
                {
                  backgroundColor: colors.card,
                  borderColor: colors.border,
                  borderRadius: colors.radiusLg,
                },
              ]}
            >
              <View style={styles.sectionHeaderRow}>
                <Text
                  style={[styles.sectionLabel, { color: colors.mutedForeground }]}
                >
                  GATEWAY DIAGNOSTICS
                </Text>
                <Pressable
                  testID="gateway-recheck-button"
                  onPress={() => {
                    Haptics.selectionAsync().catch(() => {});
                    summaryQuery.refetch();
                  }}
                  hitSlop={10}
                >
                  <Feather name="refresh-cw" size={15} color={colors.primary} />
                </Pressable>
              </View>

              <View style={styles.diagRow}>
                <Text style={[styles.diagKey, { color: colors.mutedForeground }]}>
                  Ingress
                </Text>
                <Text
                  style={[styles.diagVal, { color: colors.foreground }]}
                  numberOfLines={1}
                >
                  {summaryQuery.data?.gateway.baseUrl ?? 'Not configured'}
                </Text>
              </View>

              <View style={styles.diagRow}>
                <Text style={[styles.diagKey, { color: colors.mutedForeground }]}>
                  Reachability
                </Text>
                <StatusBadge
                  label={
                    summaryQuery.data?.gateway.reachable
                      ? `Online (${summaryQuery.data.gateway.latencyMs ?? 0}ms)`
                      : 'Unreachable'
                  }
                  tone={
                    summaryQuery.data?.gateway.reachable ? 'success' : 'danger'
                  }
                  dot
                />
              </View>
            </View>
          </>
        )}

        <View
          style={[
            styles.card,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              borderRadius: colors.radiusLg,
            },
          ]}
        >
          <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>
            SECURITY & ARCHITECTURE GUARANTEES
          </Text>
          {[
            'PKCE OIDC authentication with encrypted device keychain storage.',
            'All connection states and governed work records are read live from the Spine Gateway with private, no-store cache headers.',
            'No local copy of business truth, credentials, or approval authority is stored on the device.',
          ].map((line) => (
            <View key={line} style={styles.guaranteeRow}>
              <Feather name="check" size={14} color={colors.spine} />
              <Text
                style={[
                  styles.guaranteeText,
                  { color: colors.secondaryForeground },
                ]}
              >
                {line}
              </Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 16,
    gap: 14,
  },
  screenTitle: {
    fontFamily: fonts.displayBold,
    fontSize: 24,
    letterSpacing: -0.3,
  },
  card: {
    borderWidth: 1,
    padding: 16,
    gap: 12,
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontFamily: fonts.sansBold,
    fontSize: 15,
  },
  profileName: {
    fontFamily: fonts.sansBold,
    fontSize: 16,
  },
  profileEmail: {
    fontFamily: fonts.mono,
    fontSize: 12,
    marginTop: 2,
  },
  signOutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 10,
    borderRadius: 8,
  },
  signOutText: {
    fontFamily: fonts.sansBold,
    fontSize: 13,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionLabel: {
    fontFamily: fonts.monoMedium,
    fontSize: 11,
    letterSpacing: 0.7,
  },
  diagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  diagKey: {
    fontFamily: fonts.sans,
    fontSize: 13,
  },
  diagVal: {
    fontFamily: fonts.mono,
    fontSize: 12,
    flex: 1,
    textAlign: 'right',
  },
  guaranteeRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  guaranteeText: {
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 19,
    flex: 1,
  },
  notifToggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  notifTitle: {
    fontFamily: fonts.sansBold,
    fontSize: 14,
  },
  notifDesc: {
    fontFamily: fonts.sans,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 3,
  },
  riskRow: {
    gap: 8,
  },
  riskPills: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  riskPill: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
  },
  riskPillText: {
    fontFamily: fonts.sansBold,
    fontSize: 12,
  },
  settingsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 9,
    borderRadius: 8,
    borderWidth: 1,
  },
  settingsBtnText: {
    fontFamily: fonts.sansBold,
    fontSize: 13,
  },
  deviceListBox: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 6,
  },
  deviceListHeading: {
    fontFamily: fonts.monoMedium,
    fontSize: 10,
    letterSpacing: 0.7,
  },
  deviceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingTop: 8,
    paddingBottom: 2,
  },
  deviceIconWrap: {
    width: 30,
    height: 30,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deviceMeta: {
    flex: 1,
    gap: 2,
  },
  deviceTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  deviceName: {
    fontFamily: fonts.sansBold,
    fontSize: 13,
  },
  deviceSub: {
    fontFamily: fonts.mono,
    fontSize: 11,
  },
  deviceRemoveBtn: {
    width: 30,
    height: 30,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  noticeBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
  },
  noticeText: {
    fontFamily: fonts.sans,
    fontSize: 12,
    lineHeight: 17,
    flex: 1,
  },
});
