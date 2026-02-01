import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { Text, Surface, Chip, Searchbar } from 'react-native-paper';
import { useAuth } from '../contexts/AuthContext';
import { spacing } from '../constants/theme';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

interface AuditLogsScreenProps {
  navigation: any;
}

interface AuditLog {
  id: string;
  action: string;
  user: string;
  resource: string;
  timestamp: string;
  ip_address?: string;
  status: 'success' | 'failed';
}

export const AuditLogsScreen = ({ navigation }: AuditLogsScreenProps) => {
  const { organization } = useAuth();
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    loadLogs();
  }, []);

  const loadLogs = async () => {
    setLoading(true);
    // TODO: Implement actual audit log fetching from Supabase
    // For now, using mock data
    setTimeout(() => {
      setLogs([
        {
          id: '1',
          action: 'User Login',
          user: 'admin@example.com',
          resource: 'Authentication',
          timestamp: new Date().toISOString(),
          ip_address: '192.168.1.1',
          status: 'success',
        },
        {
          id: '2',
          action: 'Employee Created',
          user: 'admin@example.com',
          resource: 'Employees',
          timestamp: new Date(Date.now() - 3600000).toISOString(),
          status: 'success',
        },
        {
          id: '3',
          action: 'Invoice Updated',
          user: 'manager@example.com',
          resource: 'Invoices',
          timestamp: new Date(Date.now() - 7200000).toISOString(),
          status: 'success',
        },
        {
          id: '4',
          action: 'Failed Login Attempt',
          user: 'unknown@example.com',
          resource: 'Authentication',
          timestamp: new Date(Date.now() - 10800000).toISOString(),
          ip_address: '192.168.1.2',
          status: 'failed',
        },
      ]);
      setLoading(false);
    }, 1000);
  };

  const getActionIcon = (action: string) => {
    if (action.toLowerCase().includes('login')) return 'login';
    if (action.toLowerCase().includes('create')) return 'plus-circle';
    if (action.toLowerCase().includes('update')) return 'pencil';
    if (action.toLowerCase().includes('delete')) return 'delete';
    if (action.toLowerCase().includes('export')) return 'download';
    return 'information';
  };

  const getActionColor = (action: string) => {
    if (action.toLowerCase().includes('login')) return '#2563eb';
    if (action.toLowerCase().includes('create')) return '#16a34a';
    if (action.toLowerCase().includes('update')) return '#7c3aed';
    if (action.toLowerCase().includes('delete')) return '#dc2626';
    return '#6b7280';
  };

  const filteredLogs = logs.filter(
    (log) =>
      log.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.user.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.resource.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={loadLogs} />}
    >
      <View style={styles.searchSection}>
        <Searchbar
          placeholder="Search logs..."
          onChangeText={setSearchQuery}
          value={searchQuery}
          style={styles.searchbar}
        />
      </View>

      <View style={styles.logsSection}>
        <Text variant="titleMedium" style={styles.sectionTitle}>
          Recent Activity ({filteredLogs.length})
        </Text>

        {filteredLogs.map((log) => (
          <Surface key={log.id} style={styles.logCard} elevation={1}>
            <View style={styles.logHeader}>
              <View style={styles.logIconContainer}>
                <Icon
                  name={getActionIcon(log.action)}
                  size={24}
                  color={getActionColor(log.action)}
                />
              </View>
              <View style={styles.logContent}>
                <Text variant="titleSmall" style={styles.logAction}>
                  {log.action}
                </Text>
                <Text variant="bodySmall" style={styles.logResource}>
                  {log.resource}
                </Text>
                <Text variant="bodySmall" style={styles.logUser}>
                  by {log.user}
                </Text>
              </View>
              <Chip
                style={[
                  styles.statusChip,
                  {
                    backgroundColor:
                      log.status === 'success' ? '#16a34a20' : '#dc262620',
                  },
                ]}
                textStyle={{
                  color: log.status === 'success' ? '#16a34a' : '#dc2626',
                  fontSize: 10,
                }}
              >
                {log.status.toUpperCase()}
              </Chip>
            </View>
            <View style={styles.logFooter}>
              <View style={styles.logMeta}>
                <Icon name="clock-outline" size={14} color="#6b7280" />
                <Text variant="bodySmall" style={styles.logTimestamp}>
                  {new Date(log.timestamp).toLocaleString()}
                </Text>
              </View>
              {log.ip_address && (
                <View style={styles.logMeta}>
                  <Icon name="ip-network" size={14} color="#6b7280" />
                  <Text variant="bodySmall" style={styles.logIp}>
                    {log.ip_address}
                  </Text>
                </View>
              )}
            </View>
          </Surface>
        ))}

        {filteredLogs.length === 0 && (
          <Surface style={styles.emptyCard} elevation={1}>
            <Icon name="file-document-outline" size={48} color="#9ca3af" />
            <Text variant="titleMedium" style={styles.emptyText}>
              No logs found
            </Text>
            <Text variant="bodySmall" style={styles.emptySubtext}>
              {searchQuery ? 'Try a different search term' : 'No activity logs available'}
            </Text>
          </Surface>
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  searchSection: {
    padding: spacing.md,
    backgroundColor: '#fff',
  },
  searchbar: {
    marginBottom: spacing.xs,
  },
  logsSection: {
    padding: spacing.md,
  },
  sectionTitle: {
    marginBottom: spacing.md,
    fontWeight: '600',
  },
  logCard: {
    padding: spacing.md,
    marginBottom: spacing.sm,
    borderRadius: 12,
  },
  logHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: spacing.sm,
  },
  logIconContainer: {
    marginRight: spacing.md,
  },
  logContent: {
    flex: 1,
  },
  logAction: {
    fontWeight: '600',
    marginBottom: spacing.xs,
  },
  logResource: {
    opacity: 0.7,
    marginBottom: spacing.xs,
  },
  logUser: {
    opacity: 0.6,
  },
  statusChip: {
    height: 24,
  },
  logFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  logMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  logTimestamp: {
    opacity: 0.6,
  },
  logIp: {
    opacity: 0.6,
  },
  emptyCard: {
    padding: spacing.xl,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: spacing.lg,
  },
  emptyText: {
    marginTop: spacing.md,
    opacity: 0.7,
  },
  emptySubtext: {
    marginTop: spacing.xs,
    opacity: 0.5,
  },
});
