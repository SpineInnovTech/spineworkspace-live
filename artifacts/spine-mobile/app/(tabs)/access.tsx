import React from 'react';
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import {
  getGetMobileWorkspaceSummaryQueryKey,
  useGetMobileWorkspaceSummary,
} from '@workspace/api-client-react';
import { useColors } from '@/hooks/useColors';
import { fonts } from '@/constants/colors';
import { useAuth } from '@/lib/auth';
import {
  AuthorityChainCard,
  SignInGateCard,
  StatusBadge,
} from '@/components/SpinePrimitives';

export default function AccessScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user, isAuthenticated, isLoading, login, logout, error } = useAuth();

  const summaryQuery = useGetMobileWorkspaceSummary({
    query: {
      queryKey: getGetMobileWorkspaceSummaryQueryKey(),
      enabled: isAuthenticated,
      retry: false,
    },
  });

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

  const handleSignOut = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    if (Platform.OS === 'web') {
      logout();
      return;
    }
    Alert.alert(
      'Sign out',
      'Your encrypted session token will be removed from this device.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Sign out', style: 'destructive', onPress: () => logout() },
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
});
