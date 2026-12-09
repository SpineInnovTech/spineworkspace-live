import React, { useState } from 'react';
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
  getGetMobileGovernedWorkQueryKey,
  useGetMobileGovernedWork,
} from '@workspace/api-client-react';
import { useColors } from '@/hooks/useColors';
import { fonts } from '@/constants/colors';
import { useAuth } from '@/lib/auth';
import {
  OperationalStateSurface,
  SignInGateCard,
  SourceStampBar,
  StatusBadge,
  type BadgeTone,
} from '@/components/SpinePrimitives';

type WorkSegment = 'approvals' | 'work';

function riskTone(risk: string): BadgeTone {
  const r = risk.toLowerCase();
  if (r === 'critical' || r === 'high') return 'danger';
  if (r === 'medium') return 'warning';
  if (r === 'low' || r === 'read') return 'success';
  return 'neutral';
}

function workStatusTone(status: string): BadgeTone {
  const s = status.toLowerCase();
  if (s.includes('done') || s.includes('complete') || s.includes('verified')) {
    return 'success';
  }
  if (s.includes('review') || s.includes('pending') || s.includes('approval')) {
    return 'warning';
  }
  if (s.includes('block') || s.includes('fail')) {
    return 'danger';
  }
  if (s.includes('progress') || s.includes('active')) {
    return 'info';
  }
  return 'neutral';
}

export default function GovernedWorkScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { isAuthenticated, isLoading: authLoading, login, error: authError } = useAuth();
  const [segment, setSegment] = useState<WorkSegment>('approvals');

  const workQuery = useGetMobileGovernedWork({
    query: {
      queryKey: getGetMobileGovernedWorkQueryKey(),
      enabled: isAuthenticated,
      retry: false,
    },
  });

  const data = workQuery.data;
  const approvals = data?.approvals ?? [];
  const workItems = data?.workItems ?? [];

  const topPadding = Platform.OS === 'web' ? 67 : insets.top + 12;
  const bottomPadding = Platform.OS === 'web' ? 104 : insets.bottom + 96;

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
              refreshing={workQuery.isRefetching}
              onRefresh={() => {
                Haptics.selectionAsync().catch(() => {});
                workQuery.refetch();
              }}
              tintColor={colors.primary}
            />
          ) : undefined
        }
      >
        <View style={styles.titleRow}>
          <View>
            <Text style={[styles.screenTitle, { color: colors.foreground }]}>
              Governed Work
            </Text>
            <Text style={[styles.screenSub, { color: colors.mutedForeground }]}>
              Approvals and canonical work records
            </Text>
          </View>
          {isAuthenticated ? (
            <Pressable
              testID="work-refresh-button"
              onPress={() => {
                Haptics.selectionAsync().catch(() => {});
                workQuery.refetch();
              }}
              hitSlop={10}
            >
              <Feather name="refresh-cw" size={19} color={colors.primary} />
            </Pressable>
          ) : null}
        </View>

        {!isAuthenticated ? (
          <SignInGateCard
            onLogin={login}
            isLoading={authLoading}
            error={authError}
          />
        ) : (
          <>
            <SourceStampBar
              sourceLabel="Gateway Governance"
              asOf={data?.asOf}
              state={data?.state ?? 'unavailable'}
            />

            <View
              style={[
                styles.segmentWrap,
                { backgroundColor: colors.sunken, borderColor: colors.border },
              ]}
            >
              {(
                [
                  {
                    key: 'approvals' as const,
                    label: `Approvals (${approvals.length})`,
                  },
                  {
                    key: 'work' as const,
                    label: `Work Items (${workItems.length})`,
                  },
                ] as const
              ).map((tab) => {
                const active = segment === tab.key;
                return (
                  <Pressable
                    key={tab.key}
                    testID={`segment-${tab.key}`}
                    onPress={() => {
                      Haptics.selectionAsync().catch(() => {});
                      setSegment(tab.key);
                    }}
                    style={[
                      styles.segmentBtn,
                      active && {
                        backgroundColor: colors.card,
                        borderColor: colors.border,
                        borderWidth: StyleSheet.hairlineWidth,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.segmentText,
                        {
                          color: active
                            ? colors.foreground
                            : colors.mutedForeground,
                        },
                      ]}
                    >
                      {tab.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {workQuery.isLoading ? (
              <View
                style={[
                  styles.loadingCard,
                  { backgroundColor: colors.card, borderColor: colors.border },
                ]}
              >
                <ActivityIndicator size="small" color={colors.primary} />
                <Text
                  style={[styles.loadingText, { color: colors.mutedForeground }]}
                >
                  Loading governed work from Spine Gateway…
                </Text>
              </View>
            ) : data && data.state !== 'ok' ? (
              <OperationalStateSurface
                state={data.state}
                message={data.message}
                onRetry={() => workQuery.refetch()}
                retrying={workQuery.isRefetching}
              />
            ) : segment === 'approvals' ? (
              approvals.length === 0 ? (
                <OperationalStateSurface
                  state="zero"
                  title="No pending approvals"
                  message="All Twin execution plans are reviewed. Pull down to check for new governance requests."
                  onRetry={() => workQuery.refetch()}
                />
              ) : (
                approvals.map((item) => (
                  <Pressable
                    key={item.planId}
                    testID={`approval-card-${item.planId}`}
                    onPress={() => {
                      Haptics.selectionAsync().catch(() => {});
                      router.push({
                        pathname: '/approval/[planId]',
                        params: { planId: item.planId },
                      });
                    }}
                    style={({ pressed }) => [
                      styles.itemCard,
                      {
                        backgroundColor: colors.card,
                        borderColor: colors.border,
                        borderRadius: colors.radiusLg,
                        opacity: pressed ? 0.85 : 1,
                      },
                    ]}
                  >
                    <View style={styles.badgeRow}>
                      <StatusBadge
                        label={`Risk: ${item.risk}`}
                        tone={riskTone(item.risk)}
                        dot
                      />
                      <StatusBadge
                        label={item.reversibility}
                        tone="neutral"
                      />
                    </View>
                    <Text
                      style={[styles.itemTitle, { color: colors.foreground }]}
                      numberOfLines={2}
                    >
                      {item.capabilityId}
                    </Text>
                    <Text
                      style={[styles.monoSub, { color: colors.mutedForeground }]}
                      numberOfLines={1}
                    >
                      {item.toolCapabilityId} · {item.planId}
                    </Text>
                    <View
                      style={[
                        styles.cardFooter,
                        { borderTopColor: colors.border },
                      ]}
                    >
                      <Text
                        style={[
                          styles.footerText,
                          { color: colors.secondaryForeground },
                        ]}
                      >
                        {item.effects.length}{' '}
                        {item.effects.length === 1 ? 'planned effect' : 'planned effects'}
                      </Text>
                      <View style={styles.inspectLink}>
                        <Text style={[styles.inspectText, { color: colors.link }]}>
                          Review plan
                        </Text>
                        <Feather
                          name="chevron-right"
                          size={14}
                          color={colors.link}
                        />
                      </View>
                    </View>
                  </Pressable>
                ))
              )
            ) : workItems.length === 0 ? (
              <OperationalStateSurface
                state="zero"
                title="No governed work items"
                message="Your workspace has no active canonical work items reported by the Gateway."
                onRetry={() => workQuery.refetch()}
              />
            ) : (
              workItems.map((work) => (
                <View
                  key={work.id}
                  testID={`work-card-${work.id}`}
                  style={[
                    styles.itemCard,
                    {
                      backgroundColor: colors.card,
                      borderColor: colors.border,
                      borderRadius: colors.radiusLg,
                    },
                  ]}
                >
                  <View style={styles.badgeRow}>
                    <StatusBadge
                      label={work.status.replace(/_/g, ' ')}
                      tone={workStatusTone(work.status)}
                      dot
                    />
                    {work.priority ? (
                      <StatusBadge label={work.priority} tone="neutral" />
                    ) : null}
                    {work.allocation ? (
                      <StatusBadge label={work.allocation} tone="primary" />
                    ) : null}
                  </View>
                  <Text style={[styles.itemTitle, { color: colors.foreground }]}>
                    {work.title}
                  </Text>
                  {work.objective ? (
                    <Text
                      style={[
                        styles.itemObjective,
                        { color: colors.secondaryForeground },
                      ]}
                      numberOfLines={3}
                    >
                      {work.objective}
                    </Text>
                  ) : null}
                  <View
                    style={[
                      styles.cardFooter,
                      { borderTopColor: colors.border },
                    ]}
                  >
                    <Text
                      style={[styles.footerText, { color: colors.mutedForeground }]}
                    >
                      {work.department ?? 'Workspace'}
                    </Text>
                    <Text
                      style={[styles.monoSub, { color: colors.mutedForeground }]}
                    >
                      {work.evidenceCount} evidence refs
                    </Text>
                  </View>
                </View>
              ))
            )}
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
    gap: 12,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  screenTitle: {
    fontFamily: fonts.displayBold,
    fontSize: 24,
    letterSpacing: -0.3,
  },
  screenSub: {
    fontFamily: fonts.sans,
    fontSize: 13,
    marginTop: 2,
  },
  segmentWrap: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: 10,
    borderWidth: 1,
    gap: 4,
  },
  segmentBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderRadius: 7,
  },
  segmentText: {
    fontFamily: fonts.sansBold,
    fontSize: 13,
  },
  loadingCard: {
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
  itemCard: {
    borderWidth: 1,
    padding: 15,
    gap: 8,
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  itemTitle: {
    fontFamily: fonts.sansBold,
    fontSize: 16,
    lineHeight: 22,
  },
  itemObjective: {
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 19,
  },
  monoSub: {
    fontFamily: fonts.mono,
    fontSize: 11,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: 10,
    marginTop: 2,
  },
  footerText: {
    fontFamily: fonts.sans,
    fontSize: 12,
  },
  inspectLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  inspectText: {
    fontFamily: fonts.sansBold,
    fontSize: 12,
  },
});
