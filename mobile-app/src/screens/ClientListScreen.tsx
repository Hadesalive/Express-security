import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, RefreshControl, Alert } from 'react-native';
import { Searchbar, FAB, Surface, Text, Chip, Avatar } from 'react-native-paper';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { spacing } from '../constants/theme';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

interface ClientListScreenProps {
  navigation: any;
}

interface Client {
  id: string;
  client_code: string | null;
  name: string;
  email: string | null;
  phone: string | null;
  status: string;
  created_at: string;
}

export const ClientListScreen = ({ navigation }: ClientListScreenProps) => {
  const { organization } = useAuth();
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<string | null>(null);

  useEffect(() => {
    loadClients();
  }, []);

  const loadClients = async () => {
    if (!organization) return;

    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('clients')
        .select('*')
        .eq('org_id', organization.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setClients(data || []);
    } catch (error: any) {
      console.error('Error loading clients:', error);
      Alert.alert('Error', error.message || 'Failed to load clients');
    } finally {
      setLoading(false);
    }
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const filteredClients = clients.filter((client) => {
    const matchesSearch =
      client.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      client.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      client.phone?.includes(searchQuery);
    const matchesStatus = filterStatus === null || client.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  return (
    <View style={styles.container}>
      <View style={styles.searchSection}>
        <Searchbar
          placeholder="Search clients..."
          onChangeText={setSearchQuery}
          value={searchQuery}
          style={styles.searchbar}
        />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterChips}>
          <Chip
            selected={filterStatus === null}
            onPress={() => setFilterStatus(null)}
            style={styles.chip}
          >
            All
          </Chip>
          <Chip
            selected={filterStatus === 'active'}
            onPress={() => setFilterStatus(filterStatus === 'active' ? null : 'active')}
            style={styles.chip}
          >
            Active
          </Chip>
          <Chip
            selected={filterStatus === 'inactive'}
            onPress={() => setFilterStatus(filterStatus === 'inactive' ? null : 'inactive')}
            style={styles.chip}
          >
            Inactive
          </Chip>
        </ScrollView>
      </View>

      <ScrollView
        style={styles.scrollView}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={loadClients} />}
      >
        {filteredClients.length === 0 ? (
          <View style={styles.emptyState}>
            <Icon name="account-group-outline" size={64} color="#9ca3af" />
            <Text variant="titleMedium" style={styles.emptyText}>
              No clients found
            </Text>
            <Text variant="bodySmall" style={styles.emptySubtext}>
              {searchQuery || filterStatus
                ? 'Try adjusting your search or filters'
                : 'Add your first client to get started'}
            </Text>
          </View>
        ) : (
          <View style={styles.listSection}>
            <Text variant="titleMedium" style={styles.sectionTitle}>
              Clients ({filteredClients.length})
            </Text>
            {filteredClients.map((client) => (
              <Surface
                key={client.id}
                style={styles.clientCard}
                elevation={1}
                onTouchEnd={() => navigation.navigate('ClientDetails', { clientId: client.id })}
              >
                <View style={styles.clientHeader}>
                  <Avatar.Text
                    size={48}
                    label={getInitials(client.name)}
                    style={styles.avatar}
                  />
                  <View style={styles.clientInfo}>
                    <Text variant="titleMedium" style={styles.clientName}>
                      {client.name}
                    </Text>
                    {client.client_code && (
                      <Text variant="bodySmall" style={styles.clientCode}>
                        Code: {client.client_code}
                      </Text>
                    )}
                    <View style={styles.clientMeta}>
                      {client.email && (
                        <View style={styles.metaRow}>
                          <Icon name="email" size={14} color="#6b7280" />
                          <Text variant="bodySmall" style={styles.metaText}>
                            {client.email}
                          </Text>
                        </View>
                      )}
                      {client.phone && (
                        <View style={styles.metaRow}>
                          <Icon name="phone" size={14} color="#6b7280" />
                          <Text variant="bodySmall" style={styles.metaText}>
                            {client.phone}
                          </Text>
                        </View>
                      )}
                    </View>
                  </View>
                  <Chip
                    style={[
                      styles.statusChip,
                      {
                        backgroundColor:
                          client.status === 'active' ? '#16a34a20' : '#dc262620',
                      },
                    ]}
                    textStyle={{
                      color: client.status === 'active' ? '#16a34a' : '#dc2626',
                      fontSize: 10,
                    }}
                  >
                    {client.status?.toUpperCase() || 'ACTIVE'}
                  </Chip>
                </View>
              </Surface>
            ))}
          </View>
        )}
      </ScrollView>

      <FAB
        icon="plus"
        style={styles.fab}
        onPress={() => navigation.navigate('ClientForm')}
        label="Add Client"
      />
    </View>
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
    marginBottom: spacing.sm,
  },
  filterChips: {
    marginTop: spacing.xs,
  },
  chip: {
    marginRight: spacing.xs,
  },
  scrollView: {
    flex: 1,
  },
  listSection: {
    padding: spacing.md,
  },
  sectionTitle: {
    marginBottom: spacing.md,
    fontWeight: '600',
  },
  clientCard: {
    padding: spacing.md,
    marginBottom: spacing.sm,
    borderRadius: 12,
  },
  clientHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    marginRight: spacing.md,
  },
  clientInfo: {
    flex: 1,
  },
  clientName: {
    fontWeight: '600',
    marginBottom: spacing.xs,
  },
  clientCode: {
    opacity: 0.6,
    marginBottom: spacing.xs,
  },
  clientMeta: {
    marginTop: spacing.xs,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.xs,
    gap: spacing.xs,
  },
  metaText: {
    opacity: 0.7,
  },
  statusChip: {
    height: 24,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
    marginTop: spacing.xxl,
  },
  emptyText: {
    marginTop: spacing.md,
    opacity: 0.7,
  },
  emptySubtext: {
    marginTop: spacing.xs,
    opacity: 0.5,
    textAlign: 'center',
  },
  fab: {
    position: 'absolute',
    margin: spacing.md,
    right: 0,
    bottom: 0,
  },
});
