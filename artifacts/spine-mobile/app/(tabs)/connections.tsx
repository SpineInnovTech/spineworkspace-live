import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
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
  getGetMobileConnectionsQueryKey,
  useGetMobileConnections,
  type MobileConnection,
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

type FilterKey = 'all' | 'mine' | 'org' | 'active' | 'attention';

const FILTERS: { key: FilterKey; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'mine', label: 'Mine' },
  { key: 'org', label: 'Organization' },
  { key: 'active', label: 'Active' },
  { key: 'attention', label: 'Attention' },
];

function statusTone(status: MobileConnection['status']): BadgeTone {
  switch (status) {
    case 'active':
      return 'success';
    case 'pending':
      return 'info';
    case 'degraded':
      return 'warning';
    case 'revoked':
    case 'disabled':
      return 'danger';
    default:
      return 'neutral';
  }
}

function verificationLabel(v: MobileConnection['verification']): string {
  if (v === 'readback') return 'Readback verified';
  if (v === 'runtime') return 'Runtime verified';
  return 'Unverified';
}

export default function ConnectionsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { isAuthenticated, isLoading: authLoading, login, error: authError } = useAuth();
  const [filter, setFilter] = useState<FilterKey>('all');

  const connectionsQuery = useGetMobileConnections({
    query: {
      queryKey: getGetMobileConnectionsQueryKey(),
      enabled: isAuthenticated,
      retry: false,
    },
  });

  const data = connectionsQuery.data;
  const filteredConnections = useMemo(() => {
    const rows = data?.connections ?? [];
    switch (filter) {
      case 'mine':
        return rows.filter((c) => c.yours);
      case 'org':
        return rows.filter((c) => c.subject === 'organization');
      case 'active':
        return rows.filter((c) => c.status === 'active');
      case 'attention':
        return rows.filter((c) => c.status !== 'active');
      default:
        return rows;
    }
  }, [data?.connections, filter]);

  const topPadding = Platform.OS === 'web' ? 67 : insets.top + 12;
  const bottomPadding = Platform.OS === 'web' ? 104 : insets.bottom + 96;

  if (!isAuthenticated) {
    return (
      <ScrollView
        style={{ flex: 1, backgroundColor: colors.background }}
        contentContainerStyle={[
          styles.content,
          { paddingTop: topPadding, paddingBottom: bottomPadding },
        ]}
      >
        <Text style={[styles.screenTitle, { color: colors.foreground }]}>
          My Connections
        </Text>
        <SignInGateCard
          onLogin={login}
          isLoading={authLoading}
          error={authError}
        />
      </ScrollView>
    );
  }

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <FlatList
        data={data?.state === 'ok' ? filteredConnections : []}
        keyExtractor={(item) => item.id}
        scrollEnabled={true}
        contentContainerStyle={[
          styles.content,
          { paddingTop: topPadding, paddingBottom: bottomPadding },
        ]}
        refreshControl={
          <RefreshControl
            refreshing={connectionsQuery.isRefetching}
            onRefresh={() => {
              Haptics.selectionAsync().catch(() => {});
              connectionsQuery.refetch();
            }}
            tintColor={colors.primary}
          />
        }
        ListHeaderComponent={
          <View style={styles.headerBlock}>
            <View style={styles.titleRow}>
              <View>
                <Text style={[styles.screenTitle, { color: colors.foreground }]}>
                  My Connections
                </Text>
                <Text style={[styles.screenSub, { color: colors.mutedForeground }]}>
                  Authoritative Gateway connection registry
                </Text>
              </View>
              <Pressable
                testID="connections-refresh-button"
                onPress={() => {
                  Haptics.selectionAsync().catch(() => {});
                  connectionsQuery.refetch();
                }}
                hitSlop={10}
              >
                <Feather
                  name="refresh-cw"
                  size={19}
                  color={colors.primary}
                />
              </Pressable>
            </View>

            <SourceStampBar
              sourceLabel="Gateway Registry"
              asOf={data?.asOf}
              state={data?.state ?? 'unavailable'}
            />

            {data?.sources ? (
              <View style={styles.sourcesRow}>
                {(
                  [
                    ['Org Installs', data.sources.organization_installation],
                    ['Managed', data.sources.managed_intent],
                    ['Tenant', data.sources.tenant_connection],
                    ['MCP', data.sources.mcp_server],
                  ] as const
                ).map(([label, avail]) => (
                  <View
                    key={label}
                    style={[
                      styles.sourceChip,
                      {
                        backgroundColor: colors.card,
                        borderColor: colors.border,
                      },
                    ]}
                  >
                    <View
                      style={[
                        styles.sourceDot,
                        {
                          backgroundColor:
                            avail === 'available'
                              ? colors.success
                              : colors.mutedForeground,
                        },
                      ]}
                    />
                    <Text
                      style={[
                        styles.sourceChipText,
                        { color: colors.secondaryForeground },
                      ]}
                    >
                      {label}
                    </Text>
                  </View>
                ))}
              </View>
            ) : null}

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.filterRow}
            >
              {FILTERS.map((item) => {
                const active = filter === item.key;
                return (
                  <Pressable
                    key={item.key}
                    testID={`filter-${item.key}`}
                    onPress={() => {
                      Haptics.selectionAsync().catch(() => {});
                      setFilter(item.key);
                    }}
                    style={[
                      styles.filterPill,
                      {
                        backgroundColor: active
                          ? colors.primary
                          : colors.card,
                        borderColor: active ? colors.primary : colors.border,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.filterPillText,
                        {
                          color: active
                            ? colors.primaryForeground
                            : colors.secondaryForeground,
                        },
                      ]}
                    >
                      {item.label}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        }
        ListEmptyComponent={
          connectionsQuery.isLoading ? (
            <View
              style={[
                styles.loadingCard,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              <ActivityIndicator size="small" color={colors.primary} />
              <Text style={[styles.loadingText, { color: colors.mutedForeground }]}>
                Loading connections from Spine Gateway…
              </Text>
            </View>
          ) : data && data.state !== 'ok' ? (
            <OperationalStateSurface
              state={data.state}
              message={data.message}
              onRetry={() => connectionsQuery.refetch()}
              retrying={connectionsQuery.isRefetching}
            />
          ) : (
            <OperationalStateSurface
              state="zero"
              title="No matching connections"
              message="No Gateway connections match this filter."
              onRetry={() => setFilter('all')}
            />
          )
        }
        renderItem={({ item }) => (
          <Pressable
            testID={`connection-row-${item.id}`}
            onPress={() => {
              Haptics.selectionAsync().catch(() => {});
              router.push({
                pathname: '/connection/[id]',
                params: { id: item.id },
              });
            }}
            style={({ pressed }) => [
              styles.connCard,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
                borderRadius: colors.radiusLg,
                opacity: pressed ? 0.85 : 1,
              },
            ]}
          >
            <View style={styles.connTop}>
              <View style={{ flex: 1 }}>
                <View style={styles.connTitleRow}>
                  <Text
                    style={[styles.connProvider, { color: colors.foreground }]}
                    numberOfLines={1}
                  >
                    {item.providerKey}
                  </Text>
                  {item.yours ? (
                    <StatusBadge label="Yours" tone="primary" />
                  ) : null}
                </View>
                <Text style={[styles.connMeta, { color: colors.mutedForeground }]}>
                  {item.subject === 'organization' ? 'Organization' : 'Personal'} ·{' '}
                  {item.broker} ·{' '}
                  {item.ownershipMode === 'host_managed'
                    ? 'Host-managed'
                    : 'Platform-managed'}
                </Text>
              </View>
              <StatusBadge
                label={item.status}
                tone={statusTone(item.status)}
                dot
              />
            </View>

            <View
              style={[
                styles.connFooter,
                { borderTopColor: colors.border },
              ]}
            >
              <Text
                style={[styles.connFooterText, { color: colors.mutedForeground }]}
              >
                {verificationLabel(item.verification)}
              </Text>
              <View style={styles.scopeCountWrap}>
                <Text
                  style={[styles.connFooterMono, { color: colors.secondaryForeground }]}
                >
                  {item.grantedScopes
                    ? `${item.grantedScopes.length} scopes`
                    : 'Scopes managed'}
                </Text>
                <Feather
                  name="chevron-right"
                  size={15}
                  color={colors.mutedForeground}
                />
              </View>
            </View>
          </Pressable>
        )}
      />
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
  headerBlock: {
    gap: 12,
    marginBottom: 4,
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
  sourcesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  sourceChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 6,
    borderWidth: 1,
  },
  sourceDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  sourceChipText: {
    fontFamily: fonts.mono,
    fontSize: 11,
  },
  filterRow: {
    gap: 8,
    paddingVertical: 2,
  },
  filterPill: {
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
  },
  filterPillText: {
    fontFamily: fonts.sansBold,
    fontSize: 12,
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
  connCard: {
    borderWidth: 1,
    padding: 14,
    gap: 12,
  },
  connTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
  },
  connTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  connProvider: {
    fontFamily: fonts.sansBold,
    fontSize: 16,
  },
  connMeta: {
    fontFamily: fonts.sans,
    fontSize: 12,
    marginTop: 3,
  },
  connFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: 10,
  },
  connFooterText: {
    fontFamily: fonts.sans,
    fontSize: 12,
  },
  scopeCountWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  connFooterMono: {
    fontFamily: fonts.mono,
    fontSize: 11,
  },
});
