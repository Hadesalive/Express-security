import React, { useState, useEffect } from 'react';
import { View, StyleSheet, FlatList, RefreshControl, Pressable, Alert } from 'react-native';
import { Text, Avatar, ActivityIndicator, Chip, TextInput, FAB, Portal, Modal, Button } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../contexts/AuthContext';
import { useTheme as useThemeContext } from '../contexts/ThemeContext';
import { supabase } from '../lib/supabase';
import { spacing, colorSchemes } from '../constants/theme';
import { ScreenHeader } from '../components/ScreenHeader';
import { GuardAssignmentWithDetails, Attendance } from '../types';
import { getInitials, formatDate } from '../utils/formatters';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

interface AttendanceRecord extends GuardAssignmentWithDetails {
  attendance_status?: 'present' | 'absent' | 'late' | 'half_day' | null;
  attendance_id?: string;
  check_in_time?: string;
  check_out_time?: string;
  total_hours?: number;
}

export const AttendanceScreen = ({ navigation }: any) => {
  const { user, organization } = useAuth();
  const insets = useSafeAreaInsets();
  const { isDark } = useThemeContext();
  const colors = colorSchemes[isDark ? 'dark' : 'light'];
  const [assignments, setAssignments] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedGuard, setSelectedGuard] = useState<AttendanceRecord | null>(null);
  const [checkInTime, setCheckInTime] = useState('');
  const [checkOutTime, setCheckOutTime] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    loadTodayAssignments();
  }, [selectedDate]);

  const loadTodayAssignments = async () => {
    if (!organization) return;

    try {
      setLoading(true);

      // Get active assignments for today
      const { data: assignmentsData, error: assignmentsError } = await supabase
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
        .eq('status', 'active')
        .lte('start_date', selectedDate)
        .or(`end_date.is.null,end_date.gte.${selectedDate}`);

      if (assignmentsError) throw assignmentsError;

      // Get attendance records for today
      const { data: attendanceData, error: attendanceError } = await supabase
        .from('attendance')
        .select('*')
        .eq('org_id', organization.id)
        .eq('date', selectedDate);

      if (attendanceError) throw attendanceError;

      // Merge data
      const transformedData = (assignmentsData || []).map((item: any) => {
        const attendance = (attendanceData || []).find(
          (a: any) => a.employee_id === item.employee_id && a.assignment_id === item.id
        );

        return {
          ...item,
          guard_name: `${item.employees?.first_name} ${item.employees?.last_name}`,
          guard_employee_id: item.employees?.employee_id,
          guard_phone: item.employees?.phone,
          guard_photo_url: item.employees?.photo_url,
          client_name: item.clients?.name,
          location_name: item.client_locations?.location_name,
          location_address: item.client_locations?.address,
          attendance_status: attendance?.status || null,
          attendance_id: attendance?.id || null,
          check_in_time: attendance?.check_in_time || null,
          check_out_time: attendance?.check_out_time || null,
          total_hours: attendance?.total_hours || null,
        };
      });

      setAssignments(transformedData);
    } catch (error: any) {
      console.error('Error loading assignments:', error);
      Alert.alert('Error', error.message || 'Failed to load assignments');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadTodayAssignments();
  };

  const handleQuickMark = async (assignment: AttendanceRecord, status: 'present' | 'absent' | 'late' | 'half_day') => {
    try {
      const attendanceData = {
        org_id: user!.org_id,
        employee_id: assignment.employee_id,
        client_id: assignment.client_id,
        assignment_id: assignment.id,
        date: selectedDate,
        status,
        check_in_time: status === 'present' || status === 'late' ? new Date().toISOString() : null,
      };

      if (assignment.attendance_id) {
        // Update existing
        const { error } = await supabase
          .from('attendance')
          .update({ ...attendanceData, updated_at: new Date().toISOString() })
          .eq('id', assignment.attendance_id);

        if (error) throw error;
      } else {
        // Insert new
        const { error } = await supabase
          .from('attendance')
          .insert(attendanceData);

        if (error) throw error;
      }

      loadTodayAssignments();
    } catch (error: any) {
      console.error('Error marking attendance:', error);
      Alert.alert('Error', error.message || 'Failed to mark attendance');
    }
  };

  const handleDetailedEntry = (assignment: AttendanceRecord) => {
    setSelectedGuard(assignment);
    setCheckInTime(assignment.check_in_time?.split('T')[1]?.substring(0, 5) || '');
    setCheckOutTime(assignment.check_out_time?.split('T')[1]?.substring(0, 5) || '');
    setNotes('');
    setModalVisible(true);
  };

  const handleSaveDetailed = async () => {
    if (!selectedGuard) return;

    try {
      const checkInDateTime = checkInTime ? `${selectedDate}T${checkInTime}:00Z` : null;
      const checkOutDateTime = checkOutTime ? `${selectedDate}T${checkOutTime}:00Z` : null;
      
      let totalHours = null;
      if (checkInTime && checkOutTime) {
        const [inHour, inMin] = checkInTime.split(':').map(Number);
        const [outHour, outMin] = checkOutTime.split(':').map(Number);
        totalHours = (outHour + outMin / 60) - (inHour + inMin / 60);
      }

      const attendanceData = {
        org_id: user!.org_id,
        employee_id: selectedGuard.employee_id,
        client_id: selectedGuard.client_id,
        assignment_id: selectedGuard.id,
        date: selectedDate,
        check_in_time: checkInDateTime,
        check_out_time: checkOutDateTime,
        total_hours: totalHours,
        status: selectedGuard.attendance_status || 'present',
        notes: notes.trim() || null,
      };

      if (selectedGuard.attendance_id) {
        const { error } = await supabase
          .from('attendance')
          .update({ ...attendanceData, updated_at: new Date().toISOString() })
          .eq('id', selectedGuard.attendance_id);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('attendance')
          .insert(attendanceData);

        if (error) throw error;
      }

      setModalVisible(false);
      loadTodayAssignments();
    } catch (error: any) {
      console.error('Error saving attendance:', error);
      Alert.alert('Error', error.message || 'Failed to save attendance');
    }
  };

  const getStatusColor = (status: string | null) => {
    switch (status) {
      case 'present': return isDark ? '#52D788' : '#34C759';
      case 'absent': return '#FF3B30';
      case 'late': return '#FF9500';
      case 'half_day': return '#FFB84D';
      default: return colors.textTertiary;
    }
  };

  const dynamicStyles = {
    container: { backgroundColor: colors.background },
    guardCard: {
      backgroundColor: isDark ? '#1C2938' : '#FFFFFF',
      borderColor: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)',
    },
    modal: { backgroundColor: isDark ? '#1C2938' : '#FFFFFF' },
  };

  const stats = {
    total: assignments.length,
    present: assignments.filter(a => a.attendance_status === 'present').length,
    absent: assignments.filter(a => a.attendance_status === 'absent').length,
    late: assignments.filter(a => a.attendance_status === 'late').length,
    pending: assignments.filter(a => !a.attendance_status).length,
  };

  const renderGuardCard = ({ item }: { item: AttendanceRecord }) => (
    <View style={[styles.guardCard, dynamicStyles.guardCard]}>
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
              {item.location_name} • {item.shift_start_time}-{item.shift_end_time}
            </Text>
          </View>
        </View>
        {item.attendance_status && (
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.attendance_status) + '20' }]}>
            <Text style={[styles.statusText, { color: getStatusColor(item.attendance_status) }]}>
              {item.attendance_status}
            </Text>
          </View>
        )}
      </View>

      <View style={styles.cardActions}>
        <Pressable
          onPress={() => handleQuickMark(item, 'present')}
          style={({ pressed }) => [
            styles.actionButton,
            item.attendance_status === 'present' && styles.actionButtonActive,
            { opacity: pressed ? 0.7 : 1, backgroundColor: isDark ? 'rgba(82, 215, 136, 0.15)' : 'rgba(52, 199, 89, 0.1)' },
          ]}
        >
          <Icon name="check" size={18} color={isDark ? '#52D788' : '#34C759'} />
          <Text style={{ color: isDark ? '#52D788' : '#34C759', fontSize: 13, fontWeight: '500' }}>Present</Text>
        </Pressable>

        <Pressable
          onPress={() => handleQuickMark(item, 'absent')}
          style={({ pressed }) => [
            styles.actionButton,
            item.attendance_status === 'absent' && styles.actionButtonActive,
            { opacity: pressed ? 0.7 : 1, backgroundColor: 'rgba(255, 59, 48, 0.1)' },
          ]}
        >
          <Icon name="close" size={18} color="#FF3B30" />
          <Text style={{ color: '#FF3B30', fontSize: 13, fontWeight: '500' }}>Absent</Text>
        </Pressable>

        <Pressable
          onPress={() => handleQuickMark(item, 'late')}
          style={({ pressed }) => [
            styles.actionButton,
            item.attendance_status === 'late' && styles.actionButtonActive,
            { opacity: pressed ? 0.7 : 1, backgroundColor: 'rgba(255, 149, 0, 0.1)' },
          ]}
        >
          <Icon name="clock-alert-outline" size={18} color="#FF9500" />
          <Text style={{ color: '#FF9500', fontSize: 13, fontWeight: '500' }}>Late</Text>
        </Pressable>

        <Pressable
          onPress={() => handleDetailedEntry(item)}
          style={({ pressed }) => [
            styles.actionButton,
            { opacity: pressed ? 0.7 : 1, backgroundColor: isDark ? 'rgba(96, 165, 250, 0.15)' : 'rgba(0, 122, 255, 0.1)' },
          ]}
        >
          <Icon name="clock-edit-outline" size={18} color={isDark ? '#60A5FA' : '#007AFF'} />
        </Pressable>
      </View>
    </View>
  );

  return (
    <View style={[styles.container, dynamicStyles.container]}>
      <FlatList
        style={styles.list}
        contentContainerStyle={[styles.listContent, { paddingBottom: insets.bottom + spacing.xl }]}
        data={assignments}
        renderItem={renderGuardCard}
        keyExtractor={(item) => item.id}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          !loading ? (
            <View style={styles.emptyState}>
              <Icon name="calendar-check-outline" size={64} color={colors.textTertiary} />
              <Text variant="titleMedium" style={[styles.emptyTitle, { color: colors.text }]}>
                No Assignments Today
              </Text>
              <Text variant="bodyMedium" style={{ color: colors.textSecondary, textAlign: 'center' }}>
                No guards are assigned for {formatDate(selectedDate)}
              </Text>
            </View>
          ) : null
        }
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <>
            <ScreenHeader
              title="Daily Attendance"
              showBack={false}
            />

            {/* Date Selector */}
            <View style={styles.dateSection}>
              <View style={styles.dateHeader}>
                <Pressable
                  onPress={() => {
                    const date = new Date(selectedDate);
                    date.setDate(date.getDate() - 1);
                    setSelectedDate(date.toISOString().split('T')[0]);
                  }}
                  style={({ pressed }) => [
                    styles.dateNavButton,
                    { 
                      backgroundColor: isDark ? 'rgba(96, 165, 250, 0.15)' : 'rgba(0, 122, 255, 0.1)',
                      opacity: pressed ? 0.7 : 1 
                    }
                  ]}
                >
                  <Icon name="chevron-left" size={20} color={isDark ? '#60A5FA' : '#007AFF'} />
                </Pressable>
                
                <View style={styles.dateDisplay}>
                  <Text variant="bodySmall" style={{ color: colors.textSecondary }}>
                    {new Date(selectedDate).toLocaleDateString('en-US', { weekday: 'short' })}
                  </Text>
                  <Text variant="titleLarge" style={{ color: colors.text, fontWeight: '700' }}>
                    {new Date(selectedDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </Text>
                </View>
                
                <Pressable
                  onPress={() => {
                    const date = new Date(selectedDate);
                    date.setDate(date.getDate() + 1);
                    setSelectedDate(date.toISOString().split('T')[0]);
                  }}
                  style={({ pressed }) => [
                    styles.dateNavButton,
                    { 
                      backgroundColor: isDark ? 'rgba(96, 165, 250, 0.15)' : 'rgba(0, 122, 255, 0.1)',
                      opacity: pressed ? 0.7 : 1 
                    }
                  ]}
                >
                  <Icon name="chevron-right" size={20} color={isDark ? '#60A5FA' : '#007AFF'} />
                </Pressable>
              </View>
              
              {selectedDate !== new Date().toISOString().split('T')[0] && (
                <Button
                  mode="text"
                  onPress={() => setSelectedDate(new Date().toISOString().split('T')[0])}
                  compact
                  textColor={isDark ? '#60A5FA' : '#007AFF'}
                >
                  Jump to Today
                </Button>
              )}
            </View>

            {/* Stats Summary */}
            <View style={styles.statsSection}>
              <View style={styles.statItem}>
                <Text variant="headlineMedium" style={{ color: colors.text, fontWeight: '700' }}>{stats.total}</Text>
                <Text variant="bodySmall" style={{ color: colors.textSecondary }}>Total</Text>
              </View>
              <View style={styles.statItem}>
                <Text variant="headlineMedium" style={{ color: isDark ? '#52D788' : '#34C759', fontWeight: '700' }}>{stats.present}</Text>
                <Text variant="bodySmall" style={{ color: colors.textSecondary }}>Present</Text>
              </View>
              <View style={styles.statItem}>
                <Text variant="headlineMedium" style={{ color: '#FF3B30', fontWeight: '700' }}>{stats.absent}</Text>
                <Text variant="bodySmall" style={{ color: colors.textSecondary }}>Absent</Text>
              </View>
              <View style={styles.statItem}>
                <Text variant="headlineMedium" style={{ color: '#FF9500', fontWeight: '700' }}>{stats.late}</Text>
                <Text variant="bodySmall" style={{ color: colors.textSecondary }}>Late</Text>
              </View>
              <View style={styles.statItem}>
                <Text variant="headlineMedium" style={{ color: colors.textTertiary, fontWeight: '700' }}>{stats.pending}</Text>
                <Text variant="bodySmall" style={{ color: colors.textSecondary }}>Pending</Text>
              </View>
            </View>

            {loading && (
              <ActivityIndicator size="large" color={isDark ? '#60A5FA' : '#007AFF'} style={styles.loader} />
            )}
          </>
        }
      />

      {/* Detail Entry Modal */}
      <Portal>
        <Modal
          visible={modalVisible}
          onDismiss={() => setModalVisible(false)}
          contentContainerStyle={[styles.modal, dynamicStyles.modal]}
        >
          <Text variant="titleLarge" style={{ color: colors.text, marginBottom: spacing.lg }}>
            {selectedGuard?.guard_name}
          </Text>
          <Text variant="bodyMedium" style={{ color: colors.textSecondary, marginBottom: spacing.lg }}>
            {selectedGuard?.location_name}
          </Text>

          <View style={styles.timeInputs}>
            <View style={{ flex: 1 }}>
              <Text variant="labelMedium" style={{ color: colors.textSecondary, marginBottom: spacing.xs }}>
                Check In
              </Text>
              <TextInput
                mode="outlined"
                value={checkInTime}
                onChangeText={setCheckInTime}
                placeholder="08:00"
                style={styles.timeInput}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text variant="labelMedium" style={{ color: colors.textSecondary, marginBottom: spacing.xs }}>
                Check Out
              </Text>
              <TextInput
                mode="outlined"
                value={checkOutTime}
                onChangeText={setCheckOutTime}
                placeholder="16:00"
                style={styles.timeInput}
              />
            </View>
          </View>

          <TextInput
            mode="outlined"
            label="Notes"
            value={notes}
            onChangeText={setNotes}
            multiline
            numberOfLines={3}
            style={styles.notesInput}
          />

          <View style={styles.modalButtons}>
            <Button mode="outlined" onPress={() => setModalVisible(false)}>
              Cancel
            </Button>
            <Button mode="contained" onPress={handleSaveDetailed} buttonColor={isDark ? '#60A5FA' : '#007AFF'}>
              Save
            </Button>
          </View>
        </Modal>
      </Portal>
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
  dateSection: {
    padding: spacing.md,
    alignItems: 'center',
  },
  dateHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    marginBottom: spacing.xs,
  },
  dateNavButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dateDisplay: {
    alignItems: 'center',
    minWidth: 120,
  },
  statsSection: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.md,
  },
  statItem: {
    alignItems: 'center',
  },
  guardCard: {
    marginHorizontal: spacing.md,
    marginBottom: spacing.md,
    borderRadius: 12,
    borderWidth: 1,
    padding: spacing.md,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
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
  cardActions: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.sm,
    borderRadius: 8,
  },
  actionButtonActive: {
    borderWidth: 2,
    borderColor: 'currentColor',
  },
  loader: {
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
  modal: {
    margin: spacing.lg,
    padding: spacing.lg,
    borderRadius: 16,
  },
  timeInputs: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  timeInput: {
    backgroundColor: 'transparent',
  },
  notesInput: {
    backgroundColor: 'transparent',
    marginBottom: spacing.lg,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: spacing.md,
    justifyContent: 'flex-end',
  },
});
