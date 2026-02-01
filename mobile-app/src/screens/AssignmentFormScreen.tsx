import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { Text, TextInput, Button, SegmentedButtons, ActivityIndicator, Menu, Divider } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../contexts/AuthContext';
import { useTheme as useThemeContext } from '../contexts/ThemeContext';
import { supabase } from '../lib/supabase';
import { spacing, colorSchemes } from '../constants/theme';
import { ScreenHeader } from '../components/ScreenHeader';
import { Employee, Client, ClientLocation, GuardAssignment } from '../types';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

interface AssignmentFormScreenProps {
  navigation: any;
  route: any;
}

export const AssignmentFormScreen = ({ navigation, route }: AssignmentFormScreenProps) => {
  const { assignment } = route.params || {};
  const { user } = useAuth();
  const insets = useSafeAreaInsets();
  const { isDark } = useThemeContext();
  const colors = colorSchemes[isDark ? 'dark' : 'light'];
  const isEditing = !!assignment;

  const [loading, setLoading] = useState(false);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [locations, setLocations] = useState<ClientLocation[]>([]);
  
  // Form state
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(assignment?.employee_id ? null : null);
  const [selectedClient, setSelectedClient] = useState<Client | null>(assignment?.client_id ? null : null);
  const [selectedLocation, setSelectedLocation] = useState<ClientLocation | null>(assignment?.location_id ? null : null);
  const [position, setPosition] = useState(assignment?.position || 'Security Guard');
  const [startDate, setStartDate] = useState(assignment?.start_date || new Date().toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState(assignment?.end_date || '');
  const [scheduleType, setScheduleType] = useState<'fixed' | 'rotating' | 'on_call'>(assignment?.schedule_type || 'fixed');
  const [workDays, setWorkDays] = useState(assignment?.work_days || 'Mon,Tue,Wed,Thu,Fri');
  const [shiftStart, setShiftStart] = useState(assignment?.shift_start_time || '08:00');
  const [shiftEnd, setShiftEnd] = useState(assignment?.shift_end_time || '16:00');
  const [hoursPerDay, setHoursPerDay] = useState(assignment?.hours_per_day?.toString() || '8');
  const [dailyRate, setDailyRate] = useState(assignment?.daily_rate?.toString() || '');
  const [status, setStatus] = useState<'active' | 'suspended' | 'cancelled'>(assignment?.status || 'active');
  const [notes, setNotes] = useState(assignment?.notes || '');

  // Menus
  const [employeeMenuVisible, setEmployeeMenuVisible] = useState(false);
  const [clientMenuVisible, setClientMenuVisible] = useState(false);
  const [locationMenuVisible, setLocationMenuVisible] = useState(false);

  useEffect(() => {
    loadEmployees();
    loadClients();
  }, []);

  useEffect(() => {
    if (selectedClient) {
      loadLocations(selectedClient.id);
    }
  }, [selectedClient]);

  const loadEmployees = async () => {
    try {
      const { data, error } = await supabase
        .from('employees')
        .select('*')
        .eq('org_id', user!.org_id)
        .eq('employee_type', 'security_guard')
        .eq('status', 'active')
        .order('first_name');

      if (error) throw error;
      setEmployees(data || []);
    } catch (error) {
      console.error('Error loading employees:', error);
    }
  };

  const loadClients = async () => {
    try {
      const { data, error } = await supabase
        .from('clients')
        .select('*')
        .eq('org_id', user!.org_id)
        .eq('status', 'active')
        .order('name');

      if (error) throw error;
      setClients(data || []);
    } catch (error) {
      console.error('Error loading clients:', error);
    }
  };

  const loadLocations = async (clientId: string) => {
    try {
      const { data, error } = await supabase
        .from('client_locations')
        .select('*')
        .eq('client_id', clientId)
        .eq('status', 'active')
        .order('location_name');

      if (error) throw error;
      setLocations(data || []);
    } catch (error) {
      console.error('Error loading locations:', error);
    }
  };

  const dynamicStyles = {
    container: { backgroundColor: colors.background },
    inputContainer: {
      backgroundColor: isDark ? '#1C2938' : '#FFFFFF',
      borderColor: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
    },
    label: { color: colors.textSecondary },
    menuItem: { backgroundColor: isDark ? '#1C2938' : '#FFFFFF' },
  };

  const handleSave = async () => {
    // Validation
    if (!selectedEmployee) {
      Alert.alert('Validation Error', 'Please select a guard');
      return;
    }
    if (!selectedClient) {
      Alert.alert('Validation Error', 'Please select a client');
      return;
    }
    if (!selectedLocation) {
      Alert.alert('Validation Error', 'Please select a location');
      return;
    }
    if (!startDate) {
      Alert.alert('Validation Error', 'Please enter start date');
      return;
    }

    setLoading(true);

    try {
      const assignmentData = {
        org_id: user!.org_id,
        employee_id: selectedEmployee.id,
        client_id: selectedClient.id,
        location_id: selectedLocation.id,
        position,
        start_date: startDate,
        end_date: endDate || null,
        schedule_type: scheduleType,
        work_days: workDays,
        shift_start_time: shiftStart,
        shift_end_time: shiftEnd,
        hours_per_day: parseFloat(hoursPerDay) || null,
        daily_rate: dailyRate ? parseFloat(dailyRate) : null,
        status,
        notes: notes.trim() || null,
        updated_at: new Date().toISOString(),
      };

      if (isEditing) {
        const { error } = await supabase
          .from('guard_assignments')
          .update(assignmentData)
          .eq('id', assignment.id);

        if (error) throw error;
        Alert.alert('Success', 'Assignment updated successfully');
      } else {
        const { error } = await supabase
          .from('guard_assignments')
          .insert(assignmentData);

        if (error) throw error;
        Alert.alert('Success', 'Guard assigned successfully');
      }

      navigation.goBack();
    } catch (error: any) {
      console.error('Error saving assignment:', error);
      Alert.alert('Error', error.message || 'Failed to save assignment');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={[styles.container, dynamicStyles.container]}>
      <ScreenHeader
        title={isEditing ? 'Edit Assignment' : 'Assign Guard'}
        showBack={true}
      />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + spacing.xl }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Select Guard */}
        <View style={styles.inputGroup}>
          <Text variant="labelMedium" style={[styles.inputLabel, dynamicStyles.label]}>
            Select Guard *
          </Text>
          <Menu
            visible={employeeMenuVisible}
            onDismiss={() => setEmployeeMenuVisible(false)}
            anchor={
              <View style={[styles.inputContainer, dynamicStyles.inputContainer]}>
                <Button
                  mode="text"
                  onPress={() => setEmployeeMenuVisible(true)}
                  contentStyle={styles.menuButton}
                  labelStyle={{ color: colors.text }}
                  icon="account"
                >
                  {selectedEmployee ? `${selectedEmployee.first_name} ${selectedEmployee.last_name}` : 'Select Guard'}
                </Button>
              </View>
            }
          >
            <ScrollView style={{ maxHeight: 300 }}>
              {employees.map((emp) => (
                <Menu.Item
                  key={emp.id}
                  onPress={() => {
                    setSelectedEmployee(emp);
                    setEmployeeMenuVisible(false);
                  }}
                  title={`${emp.first_name} ${emp.last_name}`}
                  leadingIcon="account"
                />
              ))}
            </ScrollView>
          </Menu>
        </View>

        {/* Select Client */}
        <View style={styles.inputGroup}>
          <Text variant="labelMedium" style={[styles.inputLabel, dynamicStyles.label]}>
            Select Client *
          </Text>
          <Menu
            visible={clientMenuVisible}
            onDismiss={() => setClientMenuVisible(false)}
            anchor={
              <View style={[styles.inputContainer, dynamicStyles.inputContainer]}>
                <Button
                  mode="text"
                  onPress={() => setClientMenuVisible(true)}
                  contentStyle={styles.menuButton}
                  labelStyle={{ color: colors.text }}
                  icon="office-building"
                >
                  {selectedClient ? selectedClient.name : 'Select Client'}
                </Button>
              </View>
            }
          >
            <ScrollView style={{ maxHeight: 300 }}>
              {clients.map((client) => (
                <Menu.Item
                  key={client.id}
                  onPress={() => {
                    setSelectedClient(client);
                    setSelectedLocation(null);
                    setClientMenuVisible(false);
                  }}
                  title={client.name}
                  leadingIcon="office-building"
                />
              ))}
            </ScrollView>
          </Menu>
        </View>

        {/* Select Location */}
        <View style={styles.inputGroup}>
          <Text variant="labelMedium" style={[styles.inputLabel, dynamicStyles.label]}>
            Select Location *
          </Text>
          <Menu
            visible={locationMenuVisible}
            onDismiss={() => setLocationMenuVisible(false)}
            anchor={
              <View style={[styles.inputContainer, dynamicStyles.inputContainer]}>
                <Button
                  mode="text"
                  onPress={() => {
                    if (!selectedClient) {
                      Alert.alert('Info', 'Please select a client first');
                      return;
                    }
                    setLocationMenuVisible(true);
                  }}
                  contentStyle={styles.menuButton}
                  labelStyle={{ color: colors.text }}
                  icon="map-marker"
                  disabled={!selectedClient}
                >
                  {selectedLocation ? selectedLocation.location_name : 'Select Location'}
                </Button>
              </View>
            }
          >
            <ScrollView style={{ maxHeight: 300 }}>
              {locations.map((loc) => (
                <Menu.Item
                  key={loc.id}
                  onPress={() => {
                    setSelectedLocation(loc);
                    setLocationMenuVisible(false);
                  }}
                  title={loc.location_name}
                  leadingIcon="map-marker"
                />
              ))}
            </ScrollView>
          </Menu>
        </View>

        <Divider style={styles.divider} />

        {/* Position */}
        <View style={styles.inputGroup}>
          <Text variant="labelMedium" style={[styles.inputLabel, dynamicStyles.label]}>
            Position
          </Text>
          <View style={[styles.inputContainer, dynamicStyles.inputContainer]}>
            <TextInput
              mode="flat"
              value={position}
              onChangeText={setPosition}
              placeholder="e.g., Security Guard, Supervisor"
              style={styles.input}
              underlineColor="transparent"
              activeUnderlineColor="transparent"
              placeholderTextColor={colors.textTertiary}
            />
          </View>
        </View>

        {/* Start Date */}
        <View style={styles.inputGroup}>
          <Text variant="labelMedium" style={[styles.inputLabel, dynamicStyles.label]}>
            Start Date *
          </Text>
          <View style={[styles.inputContainer, dynamicStyles.inputContainer]}>
            <TextInput
              mode="flat"
              value={startDate}
              onChangeText={setStartDate}
              placeholder="YYYY-MM-DD"
              style={styles.input}
              underlineColor="transparent"
              activeUnderlineColor="transparent"
              placeholderTextColor={colors.textTertiary}
            />
          </View>
        </View>

        {/* End Date */}
        <View style={styles.inputGroup}>
          <Text variant="labelMedium" style={[styles.inputLabel, dynamicStyles.label]}>
            End Date (Optional)
          </Text>
          <View style={[styles.inputContainer, dynamicStyles.inputContainer]}>
            <TextInput
              mode="flat"
              value={endDate}
              onChangeText={setEndDate}
              placeholder="YYYY-MM-DD or leave empty for ongoing"
              style={styles.input}
              underlineColor="transparent"
              activeUnderlineColor="transparent"
              placeholderTextColor={colors.textTertiary}
            />
          </View>
        </View>

        <Divider style={styles.divider} />

        {/* Schedule Type */}
        <View style={styles.inputGroup}>
          <Text variant="labelMedium" style={[styles.inputLabel, dynamicStyles.label]}>
            Schedule Type
          </Text>
          <SegmentedButtons
            value={scheduleType}
            onValueChange={(value) => setScheduleType(value as any)}
            buttons={[
              { value: 'fixed', label: 'Fixed' },
              { value: 'rotating', label: 'Rotating' },
              { value: 'on_call', label: 'On-Call' },
            ]}
            style={styles.segmented}
            theme={{
              colors: {
                secondaryContainer: isDark ? '#2A3942' : '#E9EDEF',
                onSecondaryContainer: isDark ? '#FFFFFF' : '#000000',
              },
            }}
          />
        </View>

        {/* Work Days */}
        <View style={styles.inputGroup}>
          <Text variant="labelMedium" style={[styles.inputLabel, dynamicStyles.label]}>
            Work Days
          </Text>
          <View style={[styles.inputContainer, dynamicStyles.inputContainer]}>
            <TextInput
              mode="flat"
              value={workDays}
              onChangeText={setWorkDays}
              placeholder="e.g., Mon,Tue,Wed,Thu,Fri or Mon-Fri"
              style={styles.input}
              underlineColor="transparent"
              activeUnderlineColor="transparent"
              placeholderTextColor={colors.textTertiary}
            />
          </View>
        </View>

        {/* Shift Times */}
        <View style={styles.row}>
          <View style={[styles.inputGroup, { flex: 1 }]}>
            <Text variant="labelMedium" style={[styles.inputLabel, dynamicStyles.label]}>
              Shift Start
            </Text>
            <View style={[styles.inputContainer, dynamicStyles.inputContainer]}>
              <TextInput
                mode="flat"
                value={shiftStart}
                onChangeText={setShiftStart}
                placeholder="08:00"
                style={styles.input}
                underlineColor="transparent"
                activeUnderlineColor="transparent"
                placeholderTextColor={colors.textTertiary}
              />
            </View>
          </View>
          <View style={[styles.inputGroup, { flex: 1 }]}>
            <Text variant="labelMedium" style={[styles.inputLabel, dynamicStyles.label]}>
              Shift End
            </Text>
            <View style={[styles.inputContainer, dynamicStyles.inputContainer]}>
              <TextInput
                mode="flat"
                value={shiftEnd}
                onChangeText={setShiftEnd}
                placeholder="16:00"
                style={styles.input}
                underlineColor="transparent"
                activeUnderlineColor="transparent"
                placeholderTextColor={colors.textTertiary}
              />
            </View>
          </View>
        </View>

        {/* Hours & Rate */}
        <View style={styles.row}>
          <View style={[styles.inputGroup, { flex: 1 }]}>
            <Text variant="labelMedium" style={[styles.inputLabel, dynamicStyles.label]}>
              Hours/Day
            </Text>
            <View style={[styles.inputContainer, dynamicStyles.inputContainer]}>
              <TextInput
                mode="flat"
                value={hoursPerDay}
                onChangeText={setHoursPerDay}
                placeholder="8"
                keyboardType="decimal-pad"
                style={styles.input}
                underlineColor="transparent"
                activeUnderlineColor="transparent"
                placeholderTextColor={colors.textTertiary}
              />
            </View>
          </View>
          <View style={[styles.inputGroup, { flex: 1 }]}>
            <Text variant="labelMedium" style={[styles.inputLabel, dynamicStyles.label]}>
              Daily Rate
            </Text>
            <View style={[styles.inputContainer, dynamicStyles.inputContainer]}>
              <TextInput
                mode="flat"
                value={dailyRate}
                onChangeText={setDailyRate}
                placeholder="50000"
                keyboardType="decimal-pad"
                style={styles.input}
                underlineColor="transparent"
                activeUnderlineColor="transparent"
                placeholderTextColor={colors.textTertiary}
              />
            </View>
          </View>
        </View>

        <Divider style={styles.divider} />

        {/* Status */}
        <View style={styles.inputGroup}>
          <Text variant="labelMedium" style={[styles.inputLabel, dynamicStyles.label]}>
            Status
          </Text>
          <SegmentedButtons
            value={status}
            onValueChange={(value) => setStatus(value as any)}
            buttons={[
              { value: 'active', label: 'Active' },
              { value: 'suspended', label: 'Suspended' },
              { value: 'cancelled', label: 'Cancelled' },
            ]}
            style={styles.segmented}
            theme={{
              colors: {
                secondaryContainer: isDark ? '#2A3942' : '#E9EDEF',
                onSecondaryContainer: isDark ? '#FFFFFF' : '#000000',
              },
            }}
          />
        </View>

        {/* Notes */}
        <View style={styles.inputGroup}>
          <Text variant="labelMedium" style={[styles.inputLabel, dynamicStyles.label]}>
            Notes
          </Text>
          <View style={[styles.inputContainer, dynamicStyles.inputContainer]}>
            <TextInput
              mode="flat"
              value={notes}
              onChangeText={setNotes}
              placeholder="Additional notes"
              multiline
              numberOfLines={4}
              style={[styles.input, styles.textArea]}
              underlineColor="transparent"
              activeUnderlineColor="transparent"
              placeholderTextColor={colors.textTertiary}
            />
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.buttonContainer}>
          <Button
            mode="outlined"
            onPress={() => navigation.goBack()}
            style={styles.button}
            disabled={loading}
          >
            Cancel
          </Button>
          <Button
            mode="contained"
            onPress={handleSave}
            loading={loading}
            disabled={loading}
            style={styles.button}
            buttonColor={isDark ? '#60A5FA' : '#007AFF'}
          >
            {isEditing ? 'Update' : 'Assign Guard'}
          </Button>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    padding: spacing.md,
  },
  inputGroup: {
    marginBottom: spacing.lg,
  },
  inputLabel: {
    marginBottom: spacing.sm,
    fontWeight: '500',
  },
  inputContainer: {
    borderRadius: 12,
    borderWidth: 1,
    overflow: 'hidden',
  },
  input: {
    backgroundColor: 'transparent',
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  menuButton: {
    justifyContent: 'flex-start',
  },
  segmented: {
    marginTop: spacing.xs,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  divider: {
    marginVertical: spacing.lg,
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.lg,
  },
  button: {
    flex: 1,
    borderRadius: 12,
  },
});
