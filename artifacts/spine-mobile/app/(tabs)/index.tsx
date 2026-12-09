import React from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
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
  OperationalStateSurface,
  SignInGateCard,
  SourceStampBar,
  SpineLogoMark,
  StatusBadge,
} from '@/components/SpinePrimitives';

export default function WorkspaceScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user, isLoading: authLoading, isAuthenticated, login, error: authError } = useAuth();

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

  const summary = summaryQuery.data;

  const kpis = [
    {
      label: 'Connections',
      value: summary?.counts.connections ?? '—',
      icon: 'link' as const,
      route: '/(tabs)/connections' as const,
    },
    {
      label: 'Active',
      value: summary?.counts.activeConnections ?? '—',
      icon: 'check-circle' as const,
      route: '/(tabs)/connections' as const,
    },
    {
      label: 'Work Items',
      value: summary?.counts.workItems ?? '—',
      icon: 'briefcase' as const,
      route: '/(tabs)/work' as const,
    },
    {
      label: 'Approvals',
      value: summary?.counts.pendingApprovals ?? '—',
      icon: 'shield' as const,
      route: '/(tabs)/work' as const,
    },
  ];

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={[
          styles.content,
          { paddingTop: topPadding, paddingBottom: bottomPadding },
        ]}
        refreshControl={
          isAuthenticated ? (
            <RefreshControl
              refreshing={summaryQuery.isRefetching}
              onRefresh={() => {
                Haptics.selectionAsync().catch(() => {});
                summaryQuery.refetch();
              }}
              tintColor={colors.primary}
            />
          ) : undefined
        }
      >
        <View style={styles.header}>
          <View style={styles.headerBrand}>
            <SpineLogoMark size={32} />
            <View>
              <Text style={[styles.brandName, { color: colors.foreground }]}>
                SpineWorkspace
              </Text>
              <Text style={[styles.brandSub, { color: colors.mutedForeground }]}>
                Mobile Companion
              </Text>
            </View>
          </View>
          <StatusBadge
            label={isAuthenticated ? 'Signed in' : 'Guest'}
            tone={isAuthenticated ? 'success' : 'neutral'}
            dot
          />
        </View>

        {authLoading ? (
          <View
            style={[
              styles.loadingBox,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <ActivityIndicator size="small" color={colors.primary} />
            <Text style={[styles.loadingText, { color: colors.mutedForeground }]}>
              Verifying workspace session…
            </Text>
          </View>
        ) : !isAuthenticated ? (
          <>
            <SignInGateCard
              onLogin={login}
              isLoading={authLoading}
              error={authError}
            />

            <View
              style={[
                styles.capabilitiesCard,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              <Text
                style={[styles.sectionLabel, { color: colors.mutedForeground }]}
              >
                INCLUDED IN MOBILE COMPANION
              </Text>
              {[
                {
                  icon: 'link' as const,
                  title: 'Shared My Connections',
                  desc: 'Inspect authoritative provider grants, verification state, and scopes from the Spine Gateway.',
                },
                {
                  icon: 'check-square' as const,
                  title: 'Governed Work & Approvals',
                  desc: 'Review Twin execution plans, risk classes, and reversible effects before approving.',
                },
                {
                  icon: 'lock' as const,
                  title: 'Unified Access Boundaries',
                  desc: 'Shares the same authentication and role enforcement as Spine Platform and Workbench.',
                },
              ].map((item) => (
                <View key={item.title} style={styles.capRow}>
                  <View
                    style={[
                      styles.capIcon,
                      { backgroundColor: colors.primarySoft },
                    ]}
                  >
                    <Feather name={item.icon} size={16} color={colors.primary} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text
                      style={[styles.capTitle, { color: colors.foreground }]}
                    >
                      {item.title}
                    </Text>
                    <Text
                      style={[
                        styles.capDesc,
                        { color: colors.secondaryForeground },
                      ]}
                    >
                      {item.desc}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          </>
        ) : (
          <>
            <View
              style={[
                styles.heroCard,
                { backgroundColor: colors.shell, borderRadius: colors.radiusLg },
              ]}
            >
              <Text style={[styles.heroEyebrow, { color: colors.spine }]}>
                OPERATIONAL OVERVIEW
              </Text>
              <Text style={[styles.heroTitle, { color: colors.shellForeground }]}>
                {displayName}
              </Text>
              <Text style={styles.heroSubtitle}>
                {summary?.message ??
                  'Checking live Spine Gateway status and workspace grants…'}
              </Text>
            </View>

            <SourceStampBar
              asOf={summary?.asOf}
              state={summary?.state ?? 'unavailable'}
            />

            <View style={styles.kpiGrid}>
              {kpis.map((item) => (
                <Pressable
                  key={item.label}
                  testID={`kpi-${item.label.toLowerCase().replace(/\s+/g, '-')}`}
                  onPress={() => {
                    Haptics.selectionAsync().catch(() => {});
                    router.push(item.route);
                  }}
                  style={({ pressed }) => [
                    styles.kpiCard,
                    {
                      backgroundColor: colors.card,
                      borderColor: colors.border,
                      borderRadius: colors.radius,
                      opacity: pressed ? 0.8 : 1,
                    },
                  ]}
                >
                  <View style={styles.kpiHeader}>
                    <Feather
                      name={item.icon}
                      size={15}
                      color={colors.primary}
                    />
                    <Feather
                      name="chevron-right"
                      size={14}
                      color={colors.mutedForeground}
                    />
                  </View>
                  <Text style={[styles.kpiValue, { color: colors.foreground }]}>
                    {String(item.value)}
                  </Text>
                  <Text
                    style={[styles.kpiLabel, { color: colors.mutedForeground }]}
                  >
                    {item.label}
                  </Text>
                </Pressable>
              ))}
            </View>

            {summary && summary.state !== 'ok' ? (
              <OperationalStateSurface
                state={summary.state}
                message={summary.message}
                onRetry={() => summaryQuery.refetch()}
                retrying={summaryQuery.isRefetching}
              />
            ) : null}

            <AuthorityChainCard
              userLabel={displayName}
              gatewayReachable={summary?.gateway.reachable ?? false}
              workspaceBound={summary?.authority.workspaceBound ?? false}
              boundaryNote={
                summary?.authority.boundaryNote ??
                'Authenticated identity does not automatically grant tenant or administrator privileges.'
              }
            />
          </>
        )}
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  headerBrand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  brandName: {
    fontFamily: fonts.displayBold,
    fontSize: 19,
    letterSpacing: -0.3,
  },
  brandSub: {
    fontFamily: fonts.mono,
    fontSize: 11,
  },
  loadingBox: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 24,
    alignItems: 'center',
    gap: 10,
  },
  loadingText: {
    fontFamily: fonts.sans,
    fontSize: 14,
  },
  heroCard: {
    padding: 18,
    gap: 6,
  },
  heroEyebrow: {
    fontFamily: fonts.monoMedium,
    fontSize: 10,
    letterSpacing: 0.9,
  },
  heroTitle: {
    fontFamily: fonts.displayBold,
    fontSize: 22,
  },
  heroSubtitle: {
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 19,
    color: 'rgba(255, 255, 255, 0.82)',
  },
  kpiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  kpiCard: {
    width: '48%',
    flexGrow: 1,
    borderWidth: 1,
    padding: 14,
    gap: 6,
  },
  kpiHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  kpiValue: {
    fontFamily: fonts.displayBold,
    fontSize: 24,
  },
  kpiLabel: {
    fontFamily: fonts.sans,
    fontSize: 12,
  },
  capabilitiesCard: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    gap: 14,
  },
  sectionLabel: {
    fontFamily: fonts.monoMedium,
    fontSize: 11,
    letterSpacing: 0.7,
  },
  capRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  capIcon: {
    width: 34,
    height: 34,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  capTitle: {
    fontFamily: fonts.sansBold,
    fontSize: 14,
  },
  capDesc: {
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 18,
    marginTop: 2,
  },
});
