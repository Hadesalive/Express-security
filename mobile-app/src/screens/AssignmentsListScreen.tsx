import React, { useState, useEffect } from 'react';
import { View, StyleSheet, FlatList, RefreshControl, Pressable, TextInput as RNTextInput, Alert } from 'react-native';
import { Text, Avatar, ActivityIndicator, FAB, Chip } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../contexts/AuthContext';
import { useTheme as useThemeContext } from '../contexts/ThemeContext';
import { supabase } from '../lib/supabase';
import { spacing, colorSchemes } from '../constants/theme';
import { ScreenHeader } from '../components/ScreenHeader';
import { GuardAssignmentWithDetails } from '../types';
import { getInitials, formatDate } from '../utils/formatters';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

export const AssignmentsListScreen = ({ navigation }: any) => {
  const { user, organization } = useAuth();
  const insets = useSafeAreaInsets();
  const { isDark } = useThemeContext();
  const colors = colorSchemes[isDark ? 'dark' : 'light'];
  const [assignments, setAssignments] = useState<GuardAssignmentWithDetails[]>([]);
  const [filteredAssignments, setFilteredAssignments] = useState<GuardAssignmentWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<string>('all');

  useEffect(() => {
    loadAssignments();
  }, []);

  useEffect(() => {
    filterAssignments();
  }, [searchQuery, selectedFilter, assignments]);

  const loadAssignments = async () => {
    if (!organization) return;

    try {
      setLoading(true);
      
      // Fetch assignments with employee, client, and location details
      const { data, error } = await supabase
        .from('guard_assignments')
        .select(`
          *,
          employees:employee_id (
            first_name,
            last_name,
            employee_id,
            phone,
            photo_url
          ),
          clients:client_id (
            name
          ),
          client_locations:location_id (
            location_name,
            address
          )
        `)
        .eq('org_id', organization.id)
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Transform data to match GuardAssignmentWithDetails
      const transformedData = (data || []).map((item: any) => ({
        ...item,
        guard_name: `${item.employees?.first_name} ${item.employees?.last_name}`,
        guard_employee_id: item.employees?.employee_id,
        guard_phone: item.employees?.phone,
        guard_photo_url: item.employees?.photo_url,
        client_name: item.clients?.name,
        location_name: item.client_locations?.location_name,
        location_address: item.client_locations?.address,
      }));

      setAssignments(transformedData);
    } catch (error: any) {
      console.error('Error loading assignments:', error);
      Alert.alert('Error', error.message || 'Failed to load assignments');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const filterAssignments = () => {
    let filtered = assignments;

    // Apply status filter
    if (selectedFilter !== 'all') {
      filtered = filtered.filter(assignment => assignment.status === selectedFilter);
    }

    // Apply search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(assignment =>
        assignment.guard_name?.toLowerCase().includes(query) ||
        assignment.client_name?.toLowerCase().includes(query) ||
        assignment.location_name?.toLowerCase().includes(query) ||
        assignment.position?.toLowerCase().includes(query)
      );
    }

    setFilteredAssignments(filtered);
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadAssignments();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return isDark ? '#52D788' : '#34C759';
      case 'completed': return '#6b7280';
      case 'suspended': return '#FF9500';
      case 'cancelled': return '#FF3B30';
      default: return '#6b7280';
    }
  };

  const dynamicStyles = {
    container: { backgroundColor: colors.background },
    searchContainer: {
      backgroundColor: isDark ? '#1C2938' : '#FFFFFF',
      borderColor: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
    },
    assignmentCard: {
      backgroundColor: isDark ? '#1C2938' : '#FFFFFF',
      borderColor: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)',
    },
  };

  const renderAssignmentCard = ({ item }: { item: GuardAssignmentWithDetails }) => (
    <Pressable
      onPress={() => navigation.navigate('AssignmentForm', { assignment: item })}
      style={({ pressed }) => [
        styles.assignmentCard,
        dynamicStyles.assignmentCard,
        { opacity: pressed ? 0.7 : 1 },
      ]}
    >
      <View style={styles.cardHeader}>
        <View style={styles.guardInfo}>
          {item.guard_photo_url ? (
            <Avatar.Image size={48} source={{ uri: item.guard_photo_url }} />
          ) : (
            <Avatar.Text
              size={48}
              label={getInitials(item.guard_name?.split(' ')[0] || '', item.guard_name?.split(' ')[1] || '')}
              style={{ backgroundColor: isDark ? '#60A5FA' : '#007AFF' }}
            />
          )}
          <View style={styles.guardDetails}>
            <Text variant="bodyLarge" style={[styles.guardName, { color: colors.text }]}>
              {item.guard_name}
            </Text>
            <Text variant="bodySmall" style={{ color: colors.textSecondary }}>
              {item.position || 'Security Guard'} • {item.guard_employee_id}
            </Text>
          </View>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) + '20' }]}>
          <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>
            {item.status}
          </Text>
        </View>
      </View>

      <View style={styles.cardDivider} />

      <View style={styles.cardBody}>
        <View style={styles.infoRow}>
          <Icon name="office-building" size={16} color={colors.textSecondary} />
          <Text variant="bodySmall" style={[styles.infoText, { color: colors.textSecondary }]}>
            {item.client_name}
          </Text>
        </View>
        <View style={styles.infoRow}>
          <Icon name="map-marker" size={16} color={colors.textSecondary} />
          <Text variant="bodySmall" style={[styles.infoText, { color: colors.textSecondary }]}>
            {item.location_name}
          </Text>
        </View>
        <View style={styles.infoRow}>
          <Icon name="calendar" size={16} color={colors.textSecondary} />
          <Text variant="bodySmall" style={[styles.infoText, { color: colors.textSecondary }]}>
            {formatDate(item.start_date)} - {item.end_date ? formatDate(item.end_date) : 'Ongoing'}
          </Text>
        </View>
        {item.shift_start_time && item.shift_end_time && (
          <View style={styles.infoRow}>
            <Icon name="clock-outline" size={16} color={colors.textSecondary} />
            <Text variant="bodySmall" style={[styles.infoText, { color: colors.textSecondary }]}>
              {item.shift_start_time} - {item.shift_end_time} • {item.work_days || 'N/A'}
            </Text>
          </View>
        )}
      </View>
    </Pressable>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Icon name="shield-account-outline" size={64} color={colors.textTertiary} />
      <Text variant="titleMedium" style={[styles.emptyTitle, { color: colors.text }]}>
        No Assignments
      </Text>
      <Text variant="bodyMedium" style={[styles.emptyText, { color: colors.textSecondary }]}>
        Assign guards to client locations to get started
      </Text>
    </View>
  );

  return (
    <View style={[styles.container, dynamicStyles.container]}>
      <FlatList
        style={styles.list}
        contentContainerStyle={[styles.listContent, { paddingBottom: insets.bottom + spacing.xl + 72 }]}
        data={filteredAssignments}
        renderItem={renderAssignmentCard}
        keyExtractor={(item) => item.id}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={!loading ? renderEmptyState : null}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <>
            <ScreenHeader
              title="Guard Assignments"
              showBack={false}
              rightAction={{
                icon: 'plus',
                onPress: () => navigation.navigate('AssignmentForm'),
              }}
            />

            {/* Search Bar */}
            <View style={styles.searchSection}>
              <View style={[styles.searchContainer, dynamicStyles.searchContainer]}>
                <Icon
                  name="magnify"
                  size={20}
                  color={colors.textSecondary}
                  style={styles.searchIcon}
                />
                <RNTextInput
                  style={[styles.searchInput, { color: colors.text }]}
                  placeholder="Search assignments..."
                  placeholderTextColor={colors.textTertiary}
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                />
                {searchQuery !== '' && (
                  <Pressable onPress={() => setSearchQuery('')}>
                    <Icon name="close-circle" size={20} color={colors.textSecondary} />
                  </Pressable>
                )}
              </View>
            </View>

            {/* Filter Chips */}
            <View style={styles.filterSection}>
              <Chip
                selected={selectedFilter === 'all'}
                onPress={() => setSelectedFilter('all')}
                style={styles.filterChip}
                showSelectedCheck={false}
              >
                All
              </Chip>
              <Chip
                selected={selectedFilter === 'active'}
                onPress={() => setSelectedFilter('active')}
                style={styles.filterChip}
                showSelectedCheck={false}
              >
                Active
              </Chip>
              <Chip
                selected={selectedFilter === 'suspended'}
                onPress={() => setSelectedFilter('suspended')}
                style={styles.filterChip}
                showSelectedCheck={false}
              >
                Suspended
              </Chip>
              <Chip
                selected={selectedFilter === 'completed'}
                onPress={() => setSelectedFilter('completed')}
                style={styles.filterChip}
                showSelectedCheck={false}
              >
                Completed
              </Chip>
            </View>

            {loading && (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={isDark ? '#60A5FA' : '#007AFF'} />
              </View>
            )}
          </>
        }
      />

      <FAB
        icon="plus"
        style={[
          styles.fab,
          { backgroundColor: isDark ? '#60A5FA' : '#007AFF', bottom: insets.bottom + 72 + spacing.md },
        ]}
        onPress={() => navigation.navigate('AssignmentForm')}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  list: {
    flex: 1,
  },
  listContent: {
    flexGrow: 1,
  },
  searchSection: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xs,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  searchIcon: {
    marginRight: spacing.sm,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    paddingVertical: spacing.sm,
  },
  filterSection: {
    flexDirection: 'row',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    gap: spacing.sm,
  },
  filterChip: {
    borderRadius: 20,
  },
  assignmentCard: {
    marginHorizontal: spacing.md,
    marginBottom: spacing.md,
    borderRadius: 12,
    borderWidth: 1,
    overflow: 'hidden',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.md,
  },
  guardInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: spacing.md,
  },
  guardDetails: {
    flex: 1,
  },
  guardName: {
    fontWeight: '600',
    marginBottom: 2,
  },
  statusBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '500',
    textTransform: 'capitalize',
  },
  cardDivider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: 'rgba(0, 0, 0, 0.1)',
    marginHorizontal: spacing.md,
  },
  cardBody: {
    padding: spacing.md,
    gap: spacing.sm,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  infoText: {
    flex: 1,
  },
  loadingContainer: {
    paddingVertical: spacing.xl,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xl * 3,
    paddingHorizontal: spacing.xl,
  },
  emptyTitle: {
    marginTop: spacing.md,
    marginBottom: spacing.xs,
    fontWeight: '600',
  },
  emptyText: {
    textAlign: 'center',
  },
  fab: {
    position: 'absolute',
    right: spacing.md,
  },
});
