import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Stack, useLocalSearchParams } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import {
  getGetMobileConnectionsQueryKey,
  useGetMobileConnections,
} from '@workspace/api-client-react';
import { useColors } from '@/hooks/useColors';
import { fonts } from '@/constants/colors';
import {
  OperationalStateSurface,
  SourceStampBar,
  StatusBadge,
} from '@/components/SpinePrimitives';

export default function ConnectionDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colors = useColors();
  const connectionsQuery = useGetMobileConnections({
    query: { queryKey: getGetMobileConnectionsQueryKey(), retry: false },
  });

  const connection = connectionsQuery.data?.connections.find(
    (c) => c.id === id,
  );

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <Stack.Screen
        options={{
          title: connection?.providerKey ?? 'Connection',
          headerStyle: { backgroundColor: colors.card },
          headerTintColor: colors.foreground,
        }}
      />
      <ScrollView contentContainerStyle={styles.content}>
        <SourceStampBar
          sourceLabel="Gateway Registry"
          asOf={connectionsQuery.data?.asOf}
          state={connectionsQuery.data?.state ?? 'unavailable'}
        />

        {!connection ? (
          <OperationalStateSurface
            state="unavailable"
            title="Connection not found"
            message="This connection could not be located in the latest Gateway registry snapshot."
            onRetry={() => connectionsQuery.refetch()}
          />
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
              <View style={styles.headerRow}>
                <Text style={[styles.title, { color: colors.foreground }]}>
                  {connection.providerKey}
                </Text>
                <StatusBadge
                  label={connection.status}
                  tone={connection.status === 'active' ? 'success' : 'warning'}
                  dot
                />
              </View>
              <Text style={[styles.monoId, { color: colors.mutedForeground }]}>
                {connection.id}
              </Text>

              {[
                ['Subject', connection.subject],
                ['Ownership', connection.ownershipMode.replace(/_/g, ' ')],
                ['Broker', connection.broker],
                ['Source', connection.source.replace(/_/g, ' ')],
                ['Verification', connection.verification],
                [
                  'Last verified',
                  connection.lastVerifiedAt
                    ? new Date(connection.lastVerifiedAt).toLocaleString()
                    : 'Not yet verified',
                ],
                [
                  'Updated',
                  new Date(connection.updatedAt).toLocaleString(),
                ],
              ].map(([key, value]) => (
                <View
                  key={key}
                  style={[styles.kvRow, { borderTopColor: colors.border }]}
                >
                  <Text style={[styles.kvKey, { color: colors.mutedForeground }]}>
                    {key}
                  </Text>
                  <Text style={[styles.kvVal, { color: colors.foreground }]}>
                    {value}
                  </Text>
                </View>
              ))}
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
              <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>
                GRANTED SCOPES
              </Text>
              {connection.grantedScopes && connection.grantedScopes.length > 0 ? (
                <View style={styles.scopeWrap}>
                  {connection.grantedScopes.map((scope) => (
                    <View
                      key={scope}
                      style={[
                        styles.scopeChip,
                        {
                          backgroundColor: colors.sunken,
                          borderColor: colors.border,
                        },
                      ]}
                    >
                      <Text
                        style={[styles.scopeText, { color: colors.foreground }]}
                      >
                        {scope}
                      </Text>
                    </View>
                  ))}
                </View>
              ) : (
                <Text
                  style={[styles.emptyScopes, { color: colors.mutedForeground }]}
                >
                  Scopes are managed server-side by the Spine Gateway.
                </Text>
              )}
            </View>

            <View
              style={[
                styles.noticeBox,
                { backgroundColor: colors.sunken, borderColor: colors.border },
              ]}
            >
              <Feather name="shield" size={15} color={colors.primary} />
              <Text
                style={[styles.noticeText, { color: colors.secondaryForeground }]}
              >
                Credential material and delegation tokens never leave the Spine
                Gateway. Reconnect or revoke operations follow your workspace
                role in Spine Platform.
              </Text>
            </View>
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
    padding: 16,
    gap: 14,
  },
  card: {
    borderWidth: 1,
    padding: 16,
    gap: 10,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  title: {
    fontFamily: fonts.displayBold,
    fontSize: 22,
  },
  monoId: {
    fontFamily: fonts.mono,
    fontSize: 11,
  },
  kvRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: 10,
    gap: 12,
  },
  kvKey: {
    fontFamily: fonts.sans,
    fontSize: 13,
  },
  kvVal: {
    fontFamily: fonts.sansBold,
    fontSize: 13,
    textAlign: 'right',
    flex: 1,
  },
  sectionLabel: {
    fontFamily: fonts.monoMedium,
    fontSize: 11,
    letterSpacing: 0.7,
  },
  scopeWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  scopeChip: {
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  scopeText: {
    fontFamily: fonts.mono,
    fontSize: 11,
  },
  emptyScopes: {
    fontFamily: fonts.sans,
    fontSize: 13,
  },
  noticeBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
  },
  noticeText: {
    fontFamily: fonts.sans,
    fontSize: 12,
    lineHeight: 18,
    flex: 1,
  },
});
