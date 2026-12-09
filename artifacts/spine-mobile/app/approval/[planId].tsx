import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useQueryClient } from '@tanstack/react-query';
import {
  getGetMobileApprovalReviewQueryKey,
  getGetMobileGovernedWorkQueryKey,
  useGetMobileApprovalReview,
  useSubmitMobileApprovalDecision,
} from '@workspace/api-client-react';
import { useColors } from '@/hooks/useColors';
import { fonts } from '@/constants/colors';
import { useAuth } from '@/lib/auth';
import { isTestApprovalPlanId } from '@/lib/notifications';
import {
  OperationalStateSurface,
  SignInGateCard,
  SourceStampBar,
  StatusBadge,
} from '@/components/SpinePrimitives';

export default function ApprovalDetailScreen() {
  const { planId } = useLocalSearchParams<{ planId: string }>();
  const colors = useColors();
  const router = useRouter();
  const queryClient = useQueryClient();
  const {
    isAuthenticated,
    isLoading: authLoading,
    login,
    error: authError,
  } = useAuth();
  const [feedback, setFeedback] = useState<string | null>(null);

  const detailQuery = useGetMobileApprovalReview(String(planId ?? ''), {
    query: {
      queryKey: getGetMobileApprovalReviewQueryKey(String(planId ?? '')),
      enabled: Boolean(planId) && isAuthenticated,
      retry: false,
    },
  });

  const decisionMutation = useSubmitMobileApprovalDecision({
    mutation: {
      onSuccess: (res) => {
        Haptics.notificationAsync(
          Haptics.NotificationFeedbackType.Success,
        ).catch(() => {});
        setFeedback(res.message);
        queryClient.invalidateQueries({
          queryKey: getGetMobileGovernedWorkQueryKey(),
        });
      },
      onError: (err) => {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(
          () => {},
        );
        setFeedback(
          err instanceof Error
            ? err.message
            : 'Gateway refused the approval decision.',
        );
      },
    },
  });

  const submitDecision = (action: 'approve' | 'reject') => {
    if (!planId) return;
    const execute = () => {
      setFeedback(null);
      decisionMutation.mutate({
        planId: String(planId),
        action,
        data: {},
      });
    };

    if (Platform.OS === 'web') {
      execute();
      return;
    }

    Alert.alert(
      action === 'approve' ? 'Approve execution plan?' : 'Reject execution plan?',
      `This decision will be submitted directly to the Spine Gateway for ${planId}.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: action === 'approve' ? 'Approve' : 'Reject',
          style: action === 'reject' ? 'destructive' : 'default',
          onPress: execute,
        },
      ],
    );
  };

  const review = detailQuery.data?.review;
  const isTestAlert =
    review?.status === 'test' ||
    detailQuery.data?.source === 'test_alert' ||
    isTestApprovalPlanId(planId);
  const isUrgent =
    !isTestAlert && (review?.risk === 'high' || review?.risk === 'critical');

  const handleReturnToWork = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(tabs)/work');
    }
  };

  const handleReturnToAccess = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(tabs)/access');
    }
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <Stack.Screen
        options={{
          title: 'Approval Review',
          headerStyle: { backgroundColor: colors.card },
          headerTintColor: colors.foreground,
        }}
      />
      <ScrollView contentContainerStyle={styles.content}>
        {authLoading ? (
          <View
            style={[
              styles.loadingCard,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <ActivityIndicator size="small" color={colors.primary} />
            <Text style={[styles.loadingText, { color: colors.mutedForeground }]}>
              Verifying workspace session…
            </Text>
          </View>
        ) : !isAuthenticated ? (
          <SignInGateCard
            onLogin={login}
            isLoading={authLoading}
            error={authError}
          />
        ) : (
          <>
            <SourceStampBar
              sourceLabel={
                isTestAlert ? 'Test Alert Verification' : 'Gateway Governance'
              }
              asOf={detailQuery.data?.asOf}
              state={detailQuery.data?.state ?? 'unavailable'}
            />

            {detailQuery.isLoading ? (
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
                  Loading read-only approval projection…
                </Text>
              </View>
            ) : !review ? (
              <OperationalStateSurface
                state={
                  detailQuery.data && detailQuery.data.state !== 'ok'
                    ? detailQuery.data.state
                    : 'unavailable'
                }
                message={
                  detailQuery.data?.message ??
                  'This approval plan could not be loaded from the Spine Gateway.'
                }
                onRetry={() => detailQuery.refetch()}
              />
            ) : (
              <>
                {isTestAlert ? (
                  <View
                    testID="test-alert-verified-banner"
                    style={[
                      styles.urgentBanner,
                      {
                        backgroundColor: colors.successFill,
                        borderColor: colors.success,
                      },
                    ]}
                  >
                    <Feather
                      name="check-circle"
                      size={16}
                      color={colors.successText}
                    />
                    <Text
                      style={[
                        styles.urgentBannerText,
                        { color: colors.successText },
                      ]}
                    >
                      Test alert delivered and opened cleanly. No live Gateway
                      action is affected.
                    </Text>
                  </View>
                ) : isUrgent ? (
                  <View
                    style={[
                      styles.urgentBanner,
                      {
                        backgroundColor: colors.dangerFill,
                        borderColor: colors.danger,
                      },
                    ]}
                  >
                    <Feather
                      name="alert-triangle"
                      size={16}
                      color={colors.dangerText}
                    />
                    <Text
                      style={[
                        styles.urgentBannerText,
                        { color: colors.dangerText },
                      ]}
                    >
                      High-risk governed execution plan awaiting your decision.
                    </Text>
                  </View>
                ) : null}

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
                  <View style={styles.badgeRow}>
                    <StatusBadge
                      label={`Risk: ${review.risk}`}
                      tone={
                        review.risk === 'high' || review.risk === 'critical'
                          ? 'danger'
                          : review.risk === 'medium'
                            ? 'warning'
                            : 'success'
                      }
                      dot
                    />
                    <StatusBadge label={review.reversibility} tone="neutral" />
                  </View>

                  <Text style={[styles.title, { color: colors.foreground }]}>
                    {review.capabilityId}
                  </Text>
                  <Text style={[styles.monoSub, { color: colors.mutedForeground }]}>
                    Tool: {review.toolCapabilityId}
                  </Text>
                  <Text style={[styles.monoSub, { color: colors.mutedForeground }]}>
                    Plan: {review.planId}
                  </Text>
                  {review.planHash ? (
                    <Text
                      style={[styles.monoSub, { color: colors.mutedForeground }]}
                      numberOfLines={1}
                    >
                      Hash: {review.planHash}
                    </Text>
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
                  <Text
                    style={[
                      styles.sectionLabel,
                      { color: colors.mutedForeground },
                    ]}
                  >
                    PLANNED EFFECTS ({review.effects.length})
                  </Text>
                  {review.effects.map((effect, idx) => (
                    <View
                      key={`${effect.operation}-${effect.targetType}-${idx}`}
                      style={[
                        styles.effectRow,
                        idx > 0 && {
                          borderTopWidth: StyleSheet.hairlineWidth,
                          borderTopColor: colors.border,
                        },
                      ]}
                    >
                      <View style={styles.badgeRow}>
                        <StatusBadge label={effect.operation} tone="info" />
                        <StatusBadge label={effect.targetType} tone="neutral" />
                      </View>
                      <Text
                        style={[styles.effectDesc, { color: colors.foreground }]}
                      >
                        {effect.description}
                      </Text>
                      {effect.targetId ? (
                        <Text
                          style={[
                            styles.monoSub,
                            { color: colors.mutedForeground },
                          ]}
                        >
                          Target: {effect.targetId}
                        </Text>
                      ) : null}
                    </View>
                  ))}
                </View>

                {feedback ? (
                  <View
                    style={[
                      styles.feedbackBox,
                      { backgroundColor: colors.infoFill },
                    ]}
                  >
                    <Feather name="info" size={15} color={colors.infoText} />
                    <Text
                      style={[styles.feedbackText, { color: colors.infoText }]}
                    >
                      {feedback}
                    </Text>
                  </View>
                ) : null}

                {isTestAlert ? (
                  <Pressable
                    testID="dismiss-test-alert-button"
                    onPress={() => {
                      Haptics.selectionAsync().catch(() => {});
                      handleReturnToAccess();
                    }}
                    style={({ pressed }) => [
                      styles.actionBtn,
                      {
                        backgroundColor: colors.primary,
                        opacity: pressed ? 0.75 : 1,
                      },
                    ]}
                  >
                    <Feather
                      name="check"
                      size={17}
                      color={colors.primaryForeground}
                    />
                    <Text
                      style={[
                        styles.actionBtnText,
                        { color: colors.primaryForeground },
                      ]}
                    >
                      Done — Return to Access
                    </Text>
                  </Pressable>
                ) : (
                  <View style={styles.actionsRow}>
                    <Pressable
                      testID="reject-approval-button"
                      disabled={decisionMutation.isPending}
                      onPress={() => submitDecision('reject')}
                      style={({ pressed }) => [
                        styles.actionBtn,
                        {
                          backgroundColor: colors.dangerFill,
                          opacity:
                            pressed || decisionMutation.isPending ? 0.7 : 1,
                        },
                      ]}
                    >
                      <Feather name="x" size={17} color={colors.dangerText} />
                      <Text
                        style={[
                          styles.actionBtnText,
                          { color: colors.dangerText },
                        ]}
                      >
                        Reject
                      </Text>
                    </Pressable>

                    <Pressable
                      testID="approve-approval-button"
                      disabled={decisionMutation.isPending}
                      onPress={() => submitDecision('approve')}
                      style={({ pressed }) => [
                        styles.actionBtn,
                        {
                          backgroundColor: colors.primary,
                          opacity:
                            pressed || decisionMutation.isPending ? 0.7 : 1,
                        },
                      ]}
                    >
                      {decisionMutation.isPending ? (
                        <ActivityIndicator
                          size="small"
                          color={colors.primaryForeground}
                        />
                      ) : (
                        <Feather
                          name="check"
                          size={17}
                          color={colors.primaryForeground}
                        />
                      )}
                      <Text
                        style={[
                          styles.actionBtnText,
                          { color: colors.primaryForeground },
                        ]}
                      >
                        Approve
                      </Text>
                    </Pressable>
                  </View>
                )}
              </>
            )}
          </>
        )}

        <Pressable
          testID="return-to-work-button"
          onPress={handleReturnToWork}
          style={styles.backLink}
        >
          <Text style={[styles.backLinkText, { color: colors.link }]}>
            Return to Governed Work
          </Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  content: {
    padding: 16,
    gap: 14,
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
  urgentBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
  },
  urgentBannerText: {
    fontFamily: fonts.sansBold,
    fontSize: 13,
    flex: 1,
  },
  card: {
    borderWidth: 1,
    padding: 16,
    gap: 8,
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  title: {
    fontFamily: fonts.displayBold,
    fontSize: 20,
    marginTop: 2,
  },
  monoSub: {
    fontFamily: fonts.mono,
    fontSize: 11,
  },
  sectionLabel: {
    fontFamily: fonts.monoMedium,
    fontSize: 11,
    letterSpacing: 0.7,
    marginBottom: 4,
  },
  effectRow: {
    paddingVertical: 10,
    gap: 6,
  },
  effectDesc: {
    fontFamily: fonts.sans,
    fontSize: 14,
    lineHeight: 20,
  },
  feedbackBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderRadius: 8,
  },
  feedbackText: {
    fontFamily: fonts.sans,
    fontSize: 13,
    flex: 1,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 13,
    borderRadius: 8,
  },
  actionBtnText: {
    fontFamily: fonts.sansBold,
    fontSize: 15,
  },
  backLink: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  backLinkText: {
    fontFamily: fonts.sansBold,
    fontSize: 13,
  },
});
