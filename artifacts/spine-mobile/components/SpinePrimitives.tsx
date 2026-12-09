import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Svg, { Rect } from 'react-native-svg';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useColors } from '@/hooks/useColors';
import { fonts } from '@/constants/colors';

export type BadgeTone =
  | 'success'
  | 'warning'
  | 'info'
  | 'danger'
  | 'neutral'
  | 'primary';

export type OperationalStateKind =
  | 'ok'
  | 'zero'
  | 'unbound'
  | 'denied'
  | 'unavailable';

export function SpineLogoMark({ size = 28 }: { size?: number }) {
  const colors = useColors();
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Rect width={32} height={32} rx={8} fill={colors.shell} />
      <Rect x={7} y={7} width={11} height={4.5} rx={2.25} fill={colors.primary} />
      <Rect x={14} y={13.75} width={11} height={4.5} rx={2.25} fill={colors.spine} />
      <Rect x={7} y={20.5} width={11} height={4.5} rx={2.25} fill={colors.primary} />
    </Svg>
  );
}

export function StatusBadge({
  label,
  tone = 'neutral',
  dot = false,
}: {
  label: string;
  tone?: BadgeTone;
  dot?: boolean;
}) {
  const colors = useColors();
  const palette: Record<BadgeTone, { bg: string; fg: string; dot: string }> = {
    success: { bg: colors.successFill, fg: colors.successText, dot: colors.success },
    warning: { bg: colors.warningFill, fg: colors.warningText, dot: colors.warning },
    info: { bg: colors.infoFill, fg: colors.infoText, dot: colors.info },
    danger: { bg: colors.dangerFill, fg: colors.dangerText, dot: colors.danger },
    neutral: { bg: colors.neutralFill, fg: colors.neutralText, dot: colors.mutedForeground },
    primary: { bg: colors.primarySoft, fg: colors.link, dot: colors.primary },
  };
  const current = palette[tone];

  return (
    <View style={[styles.badge, { backgroundColor: current.bg }]}>
      {dot ? (
        <View style={[styles.badgeDot, { backgroundColor: current.dot }]} />
      ) : null}
      <Text style={[styles.badgeText, { color: current.fg }]} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

export function SourceStampBar({
  sourceLabel = 'Spine Gateway',
  asOf,
  state,
}: {
  sourceLabel?: string;
  asOf?: string | null;
  state?: OperationalStateKind;
}) {
  const colors = useColors();
  const tone: BadgeTone =
    state === 'ok'
      ? 'success'
      : state === 'zero'
        ? 'info'
        : state === 'denied'
          ? 'danger'
          : state === 'unbound'
            ? 'warning'
            : 'neutral';
  const label =
    state === 'ok'
      ? 'Verified'
      : state === 'zero'
        ? 'Empty'
        : state === 'denied'
          ? 'Restricted'
          : state === 'unbound'
            ? 'Unbound'
            : 'Unavailable';
  const formattedTime = asOf
    ? new Date(asOf).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : 'Live';

  return (
    <View
      style={[
        styles.sourceStamp,
        { backgroundColor: colors.sunken, borderColor: colors.border },
      ]}
    >
      <View style={styles.sourceStampLeft}>
        <Feather name="shield" size={13} color={colors.mutedForeground} />
        <Text
          style={[styles.sourceStampText, { color: colors.mutedForeground }]}
          numberOfLines={1}
        >
          Source: {sourceLabel}
        </Text>
      </View>
      <View style={styles.sourceStampRight}>
        <Text style={[styles.sourceTime, { color: colors.mutedForeground }]}>
          {formattedTime}
        </Text>
        {state ? <StatusBadge label={label} tone={tone} dot /> : null}
      </View>
    </View>
  );
}

export function OperationalStateSurface({
  state,
  title,
  message,
  onRetry,
  retrying = false,
}: {
  state: Exclude<OperationalStateKind, 'ok'>;
  title?: string;
  message: string;
  onRetry?: () => void;
  retrying?: boolean;
}) {
  const colors = useColors();

  const meta: Record<
    Exclude<OperationalStateKind, 'ok'>,
    {
      icon: React.ComponentProps<typeof Feather>['name'];
      defaultTitle: string;
      tone: BadgeTone;
      iconColor: string;
      iconBg: string;
    }
  > = {
    zero: {
      icon: 'inbox',
      defaultTitle: 'Nothing registered yet',
      tone: 'info',
      iconColor: colors.info,
      iconBg: colors.infoFill,
    },
    unbound: {
      icon: 'link-2',
      defaultTitle: 'Workspace grant required',
      tone: 'warning',
      iconColor: colors.warning,
      iconBg: colors.warningFill,
    },
    denied: {
      icon: 'lock',
      defaultTitle: 'Access restricted by Gateway',
      tone: 'danger',
      iconColor: colors.danger,
      iconBg: colors.dangerFill,
    },
    unavailable: {
      icon: 'cloud-off',
      defaultTitle: 'Gateway temporarily unavailable',
      tone: 'neutral',
      iconColor: colors.mutedForeground,
      iconBg: colors.neutralFill,
    },
  };

  const info = meta[state];

  return (
    <View
      style={[
        styles.stateCard,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          borderRadius: colors.radiusLg,
        },
      ]}
    >
      <View style={[styles.stateIconWrap, { backgroundColor: info.iconBg }]}>
        <Feather name={info.icon} size={22} color={info.iconColor} />
      </View>
      <StatusBadge label={state.toUpperCase()} tone={info.tone} />
      <Text style={[styles.stateTitle, { color: colors.foreground }]}>
        {title ?? info.defaultTitle}
      </Text>
      <Text style={[styles.stateMessage, { color: colors.secondaryForeground }]}>
        {message}
      </Text>
      {onRetry ? (
        <Pressable
          testID="state-surface-retry-button"
          onPress={() => {
            Haptics.selectionAsync().catch(() => {});
            onRetry();
          }}
          disabled={retrying}
          style={({ pressed }) => [
            styles.retryBtn,
            {
              backgroundColor: colors.primarySoft,
              borderColor: colors.borderAccent,
              opacity: pressed || retrying ? 0.7 : 1,
            },
          ]}
        >
          {retrying ? (
            <ActivityIndicator size="small" color={colors.primary} />
          ) : (
            <Feather name="refresh-cw" size={14} color={colors.link} />
          )}
          <Text style={[styles.retryBtnText, { color: colors.link }]}>
            {retrying ? 'Checking Gateway…' : 'Refresh from Gateway'}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}

export function SignInGateCard({
  onLogin,
  isLoading,
  error,
}: {
  onLogin: () => void;
  isLoading: boolean;
  error?: string | null;
}) {
  const colors = useColors();

  return (
    <View
      style={[
        styles.signInCard,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          borderRadius: colors.radiusLg,
        },
      ]}
    >
      <View style={styles.signInBrandRow}>
        <SpineLogoMark size={38} />
        <View style={{ flex: 1 }}>
          <Text style={[styles.signInEyebrow, { color: colors.spine }]}>
            SPINEWORKSPACE COMPANION
          </Text>
          <Text style={[styles.signInTitle, { color: colors.foreground }]}>
            Sign in to your workspace
          </Text>
        </View>
      </View>

      <Text style={[styles.signInCopy, { color: colors.secondaryForeground }]}>
        Review live Gateway connections, inspect governed work, and approve
        high-impact actions using the same identity and access boundaries as the
        web apps.
      </Text>

      <View style={[styles.boundaryBox, { backgroundColor: colors.sunken, borderColor: colors.border }]}>
        <Feather name="shield" size={15} color={colors.primary} />
        <Text style={[styles.boundaryBoxText, { color: colors.mutedForeground }]}>
          Credentials and business truth remain exclusively in the Spine Gateway.
          Signing in verifies identity without auto-granting admin privileges.
        </Text>
      </View>

      {error ? (
        <View style={[styles.errorBanner, { backgroundColor: colors.dangerFill }]}>
          <Feather name="alert-circle" size={15} color={colors.dangerText} />
          <Text style={[styles.errorBannerText, { color: colors.dangerText }]}>
            {error}
          </Text>
        </View>
      ) : null}

      <Pressable
        testID="sign-in-button"
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
          onLogin();
        }}
        disabled={isLoading}
        style={({ pressed }) => [
          styles.primaryButton,
          {
            backgroundColor: colors.primary,
            opacity: pressed || isLoading ? 0.8 : 1,
          },
        ]}
      >
        {isLoading ? (
          <ActivityIndicator size="small" color={colors.primaryForeground} />
        ) : (
          <Feather name="log-in" size={17} color={colors.primaryForeground} />
        )}
        <Text
          style={[
            styles.primaryButtonText,
            { color: colors.primaryForeground },
          ]}
        >
          {isLoading ? 'Checking session…' : 'Sign in'}
        </Text>
      </Pressable>
    </View>
  );
}

export function AuthorityChainCard({
  userLabel,
  gatewayReachable,
  workspaceBound,
  boundaryNote,
}: {
  userLabel: string;
  gatewayReachable: boolean;
  workspaceBound: boolean;
  boundaryNote: string;
}) {
  const colors = useColors();
  const steps = [
    {
      label: 'Identity',
      value: userLabel,
      tone: 'success' as BadgeTone,
      status: 'Verified',
    },
    {
      label: 'Gateway Ingress',
      value: gatewayReachable ? 'Spine Gateway reachable' : 'Unreachable',
      tone: (gatewayReachable ? 'success' : 'danger') as BadgeTone,
      status: gatewayReachable ? 'Online' : 'Offline',
    },
    {
      label: 'Workspace Grant',
      value: workspaceBound ? 'Active tenant scope' : 'Awaiting paired grant',
      tone: (workspaceBound ? 'success' : 'warning') as BadgeTone,
      status: workspaceBound ? 'Bound' : 'Unbound',
    },
  ];

  return (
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
        <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>
          AUTHORITY CHAIN
        </Text>
        <Feather name="layers" size={14} color={colors.mutedForeground} />
      </View>

      <View style={styles.chainList}>
        {steps.map((step, index) => (
          <View
            key={step.label}
            style={[
              styles.chainRow,
              index < steps.length - 1 && {
                borderBottomWidth: StyleSheet.hairlineWidth,
                borderBottomColor: colors.border,
              },
            ]}
          >
            <View style={{ flex: 1 }}>
              <Text style={[styles.chainLabel, { color: colors.mutedForeground }]}>
                {step.label}
              </Text>
              <Text
                style={[styles.chainValue, { color: colors.foreground }]}
                numberOfLines={1}
              >
                {step.value}
              </Text>
            </View>
            <StatusBadge label={step.status} tone={step.tone} dot />
          </View>
        ))}
      </View>

      <Text style={[styles.boundaryFootnote, { color: colors.mutedForeground }]}>
        {boundaryNote}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
    alignSelf: 'flex-start',
  },
  badgeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  badgeText: {
    fontFamily: fonts.sansBold,
    fontSize: 11,
    letterSpacing: 0.2,
  },
  sourceStamp: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    gap: 8,
  },
  sourceStampLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
  },
  sourceStampText: {
    fontFamily: fonts.mono,
    fontSize: 11,
  },
  sourceStampRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sourceTime: {
    fontFamily: fonts.mono,
    fontSize: 11,
  },
  stateCard: {
    borderWidth: 1,
    padding: 20,
    alignItems: 'center',
    gap: 10,
  },
  stateIconWrap: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  stateTitle: {
    fontFamily: fonts.display,
    fontSize: 18,
    textAlign: 'center',
  },
  stateMessage: {
    fontFamily: fonts.sans,
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
  },
  retryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 8,
    borderWidth: 1,
    marginTop: 6,
  },
  retryBtnText: {
    fontFamily: fonts.sansBold,
    fontSize: 13,
  },
  signInCard: {
    borderWidth: 1,
    padding: 20,
    gap: 14,
  },
  signInBrandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  signInEyebrow: {
    fontFamily: fonts.monoMedium,
    fontSize: 10,
    letterSpacing: 0.8,
  },
  signInTitle: {
    fontFamily: fonts.displayBold,
    fontSize: 22,
    marginTop: 2,
  },
  signInCopy: {
    fontFamily: fonts.sans,
    fontSize: 14,
    lineHeight: 21,
  },
  boundaryBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
  },
  boundaryBoxText: {
    fontFamily: fonts.sans,
    fontSize: 12,
    lineHeight: 18,
    flex: 1,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 10,
    borderRadius: 8,
  },
  errorBannerText: {
    fontFamily: fonts.sans,
    fontSize: 13,
    flex: 1,
  },
  primaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 13,
    borderRadius: 8,
  },
  primaryButtonText: {
    fontFamily: fonts.sansBold,
    fontSize: 15,
  },
  card: {
    borderWidth: 1,
    padding: 16,
    gap: 12,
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
  chainList: {
    gap: 0,
  },
  chainRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    gap: 12,
  },
  chainLabel: {
    fontFamily: fonts.sans,
    fontSize: 12,
  },
  chainValue: {
    fontFamily: fonts.sansBold,
    fontSize: 14,
    marginTop: 2,
  },
  boundaryFootnote: {
    fontFamily: fonts.sans,
    fontSize: 12,
    lineHeight: 17,
  },
});
