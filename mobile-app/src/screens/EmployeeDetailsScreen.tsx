import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Alert, Linking, Pressable } from 'react-native';
import {
  Text,
  Avatar,
  ActivityIndicator,
  Portal,
  Modal,
  Button,
  TextInput,
  SegmentedButtons,
} from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { supabase } from '../lib/supabase';
import { Employee, Attendance } from '../types';
import { spacing, colorSchemes } from '../constants/theme';
import { getInitials, formatDate, formatPhoneNumber, formatDateTime } from '../utils/formatters';
import { useAuth } from '../contexts/AuthContext';
import { useTheme as useThemeContext } from '../contexts/ThemeContext';
import { ScreenHeader } from '../components/ScreenHeader';
import { uploadDocument } from '../utils/storage';
import * as DocumentPicker from 'expo-document-picker';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

interface EmployeeDocument {
  id: string;
  document_type: string;
  file_name: string;
  file_url: string;
  file_size: number | null;
  created_at: string;
}

export const EmployeeDetailsScreen = ({ route, navigation }: any) => {
  const { employeeId } = route.params;
  const { user, organization } = useAuth();
  const insets = useSafeAreaInsets();
  const { isDark } = useThemeContext();
  const colors = colorSchemes[isDark ? 'dark' : 'light'];
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedTab, setSelectedTab] = useState('overview');
  const [attendance, setAttendance] = useState<Attendance[]>([]);
  const [attendanceLoading, setAttendanceLoading] = useState(false);
  const [documents, setDocuments] = useState<EmployeeDocument[]>([]);
  const [documentsLoading, setDocumentsLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  
  // Attendance logging modal
  const [attendanceModalVisible, setAttendanceModalVisible] = useState(false);
  const [attendanceDate, setAttendanceDate] = useState(new Date().toISOString().split('T')[0]);
  const [attendanceStatus, setAttendanceStatus] = useState<'present' | 'absent' | 'late' | 'half_day'>('present');
  const [checkInTime, setCheckInTime] = useState('');
  const [checkOutTime, setCheckOutTime] = useState('');
  const [attendanceNotes, setAttendanceNotes] = useState('');
  const [savingAttendance, setSavingAttendance] = useState(false);

  const isStaffing = organization?.business_type === 'staffing' || 
                     organization?.business_type === 'hybrid';

  useEffect(() => {
    loadEmployee();
  }, [employeeId]);

  useEffect(() => {
    if (selectedTab === 'attendance') {
      loadAttendance();
    } else if (selectedTab === 'documents') {
      loadDocuments();
    }
  }, [selectedTab, employeeId]);

  const loadEmployee = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('employees')
        .select('*')
        .eq('id', employeeId)
        .single();

      if (error) throw error;
      setEmployee(data);
    } catch (error) {
      console.error('Error loading employee:', error);
      Alert.alert('Error', 'Failed to load employee details');
    } finally {
      setLoading(false);
    }
  };

  const loadAttendance = async () => {
    if (!employeeId) return;
    try {
      setAttendanceLoading(true);
      const { data, error } = await supabase
        .from('attendance')
        .select('*')
        .eq('employee_id', employeeId)
        .order('date', { ascending: false })
        .limit(30);

      if (error) throw error;
      setAttendance(data || []);
    } catch (error) {
      console.error('Error loading attendance:', error);
    } finally {
      setAttendanceLoading(false);
    }
  };

  const loadDocuments = async () => {
    if (!employeeId) return;
    try {
      setDocumentsLoading(true);
      const { data, error } = await supabase
        .from('employee_documents')
        .select('*')
        .eq('employee_id', employeeId)
        .order('created_at', { ascending: false });

      if (error) {
        // Table might not exist yet, that's okay
        console.warn('Error loading documents:', error);
        setDocuments([]);
        return;
      }
      setDocuments(data || []);
    } catch (error) {
      console.error('Error loading documents:', error);
      setDocuments([]);
    } finally {
      setDocumentsLoading(false);
    }
  };

  const handleCall = () => {
    if (employee?.phone) {
      Linking.openURL(`tel:${employee.phone}`);
    }
  };

  const handleEmail = () => {
    if (employee?.email) {
      Linking.openURL(`mailto:${employee.email}`);
    }
  };

  const handleEdit = () => {
    navigation.navigate('EmployeeForm', { employee });
  };

  const handleDeactivate = () => {
    Alert.alert(
      'Deactivate Employee',
      'Are you sure you want to deactivate this employee?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Deactivate',
          style: 'destructive',
          onPress: async () => {
            try {
              const { error } = await supabase
                .from('employees')
                .update({ status: 'inactive' })
                .eq('id', employeeId);

              if (error) throw error;
              loadEmployee();
            } catch (error) {
              console.error('Error deactivating employee:', error);
              Alert.alert('Error', 'Failed to deactivate employee');
            }
          },
        },
      ]
    );
  };

  const handleUploadDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: '*/*',
        copyToCacheDirectory: true,
      });

      if (result.canceled) return;

      const file = result.assets[0];
      setUploading(true);

      // Upload to Supabase Storage
      const fileUrl = await uploadDocument(
        file.uri,
        file.name,
        file.mimeType || 'application/octet-stream',
        'employees'
      );

      // Save document record
      const { error } = await supabase
        .from('employee_documents')
        .insert({
          org_id: user!.org_id,
          employee_id: employeeId,
          document_type: 'other',
          file_name: file.name,
          file_url: fileUrl,
          file_size: file.size || null,
          uploaded_by: user!.id,
        });

      if (error) throw error;

      Alert.alert('Success', 'Document uploaded successfully');
      loadDocuments();
    } catch (error: any) {
      console.error('Error uploading document:', error);
      Alert.alert('Error', error.message || 'Failed to upload document');
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteDocument = (docId: string) => {
    Alert.alert(
      'Delete Document',
      'Are you sure you want to delete this document?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const { error } = await supabase
                .from('employee_documents')
                .delete()
                .eq('id', docId);

              if (error) throw error;
              loadDocuments();
            } catch (error) {
              console.error('Error deleting document:', error);
              Alert.alert('Error', 'Failed to delete document');
            }
          },
        },
      ]
    );
  };

  const handleViewDocument = (url: string) => {
    Linking.openURL(url);
  };

  const handleOpenAttendanceModal = () => {
    setAttendanceDate(new Date().toISOString().split('T')[0]);
    setAttendanceStatus('present');
    setCheckInTime('');
    setCheckOutTime('');
    setAttendanceNotes('');
    setAttendanceModalVisible(true);
  };

  const handleLogAttendance = async () => {
    if (!attendanceDate) {
      Alert.alert('Validation Error', 'Please select a date');
      return;
    }

    setSavingAttendance(true);

    try {
      const checkInDateTime = checkInTime ? `${attendanceDate}T${checkInTime}:00Z` : null;
      const checkOutDateTime = checkOutTime ? `${attendanceDate}T${checkOutTime}:00Z` : null;
      
      let totalHours = null;
      if (checkInTime && checkOutTime) {
        const [inHour, inMin] = checkInTime.split(':').map(Number);
        const [outHour, outMin] = checkOutTime.split(':').map(Number);
        totalHours = (outHour + outMin / 60) - (inHour + inMin / 60);
      }

      // Check if attendance already exists for this date
      const { data: existingData, error: checkError } = await supabase
        .from('attendance')
        .select('id')
        .eq('employee_id', employeeId)
        .eq('date', attendanceDate)
        .single();

      const attendanceData = {
        org_id: user!.org_id,
        employee_id: employeeId,
        date: attendanceDate,
        check_in_time: checkInDateTime,
        check_out_time: checkOutDateTime,
        total_hours: totalHours,
        status: attendanceStatus,
        notes: attendanceNotes.trim() || null,
      };

      if (existingData) {
        // Update existing
        const { error } = await supabase
          .from('attendance')
          .update({ ...attendanceData, updated_at: new Date().toISOString() })
          .eq('id', existingData.id);

        if (error) throw error;
        Alert.alert('Success', 'Attendance updated successfully');
      } else {
        // Insert new
        const { error } = await supabase
          .from('attendance')
          .insert(attendanceData);

        if (error) throw error;
        Alert.alert('Success', 'Attendance logged successfully');
      }

      setAttendanceModalVisible(false);
      loadAttendance(); // Refresh attendance data
    } catch (error: any) {
      console.error('Error logging attendance:', error);
      Alert.alert('Error', error.message || 'Failed to log attendance');
    } finally {
      setSavingAttendance(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return isDark ? '#52D788' : '#34C759';
      case 'inactive': return '#FF3B30';
      case 'available_for_placement': return isDark ? '#60A5FA' : '#007AFF';
      default: return '#6b7280';
    }
  };

  const getAttendanceStatusColor = (status: string) => {
    switch (status) {
      case 'present': return isDark ? '#52D788' : '#34C759';
      case 'absent': return '#FF3B30';
      case 'late': return '#FF9500';
      case 'half_day': return '#FFB84D';
      default: return '#6b7280';
    }
  };

  const calculateAttendanceStats = () => {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const thisMonth = attendance.filter(a => {
      const date = new Date(a.date);
      return date >= startOfMonth;
    });

    const present = thisMonth.filter(a => a.status === 'present').length;
    const absent = thisMonth.filter(a => a.status === 'absent').length;
    const late = thisMonth.filter(a => a.status === 'late').length;
    const totalHours = thisMonth.reduce((sum, a) => sum + (a.total_hours || 0), 0);

    return {
      present,
      absent,
      late,
      totalDays: thisMonth.length,
      totalHours: totalHours.toFixed(1),
      attendanceRate: thisMonth.length > 0 ? ((present / thisMonth.length) * 100).toFixed(0) : '0',
    };
  };

  const dynamicStyles = {
    container: { backgroundColor: colors.background },
    loadingContainer: { backgroundColor: colors.background },
    infoOverlay: { backgroundColor: colors.background },
    designation: { color: colors.textSecondary },
    infoRow: { borderBottomColor: colors.border },
    label: { color: colors.textSecondary },
    value: { color: colors.text },
    emptyText: { color: colors.textTertiary },
    emptyTitle: { color: colors.text },
  };

  const renderOverviewTab = () => (
    <View style={styles.tabContent}>
      {/* Personal Information */}
      <View style={styles.section}>
        <Text variant="titleSmall" style={[styles.sectionTitle, dynamicStyles.value]}>
          Personal Information
        </Text>
        <View style={styles.sectionContent}>
          <InfoRow label="Employee ID" value={employee?.employee_id || 'N/A'} dynamicStyles={dynamicStyles} />
          <InfoRow label="Email" value={employee?.email || 'N/A'} dynamicStyles={dynamicStyles} />
          <InfoRow 
            label="Phone" 
            value={employee?.phone ? formatPhoneNumber(employee.phone) : 'N/A'} 
            dynamicStyles={dynamicStyles} 
          />
          <InfoRow label="Designation" value={employee?.designation || 'N/A'} dynamicStyles={dynamicStyles} />
          <InfoRow label="Department" value={employee?.department || 'N/A'} dynamicStyles={dynamicStyles} isLast />
        </View>
      </View>

      {/* Employment Details */}
      <View style={styles.section}>
        <Text variant="titleSmall" style={[styles.sectionTitle, dynamicStyles.value]}>
          Employment Details
        </Text>
        <View style={styles.sectionContent}>
          <InfoRow 
            label="Hire Date" 
            value={employee?.hire_date ? formatDate(employee.hire_date) : 'N/A'} 
            dynamicStyles={dynamicStyles} 
          />
          <InfoRow label="Employment Type" value={employee?.employment_type || 'N/A'} dynamicStyles={dynamicStyles} />
          <InfoRow label="Employee Type" value={employee?.employee_type || 'N/A'} dynamicStyles={dynamicStyles} />
          {isStaffing && (
            <InfoRow label="Availability" value={employee?.availability_status || 'N/A'} dynamicStyles={dynamicStyles} isLast />
          )}
          {!isStaffing && <InfoRow label="Status" value={employee?.status || 'N/A'} dynamicStyles={dynamicStyles} isLast />}
        </View>
      </View>

      {/* Emergency Contact */}
      <View style={styles.section}>
        <Text variant="titleSmall" style={[styles.sectionTitle, dynamicStyles.value]}>
          Emergency Contact
        </Text>
        <View style={styles.sectionContent}>
          <InfoRow label="Name" value={employee?.emergency_contact_name || 'N/A'} dynamicStyles={dynamicStyles} />
          <InfoRow label="Phone" value={employee?.emergency_contact_phone || 'N/A'} dynamicStyles={dynamicStyles} isLast />
        </View>
      </View>
    </View>
  );

  const renderAttendanceTab = () => {
    const stats = calculateAttendanceStats();

    return (
      <View style={styles.tabContent}>
        {/* Stats */}
        <View style={styles.section}>
          <Text variant="titleSmall" style={[styles.sectionTitle, dynamicStyles.value]}>
            This Month
          </Text>
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text variant="headlineMedium" style={[styles.statValue, { color: isDark ? '#52D788' : '#34C759' }]}>
                {stats.present}
              </Text>
              <Text variant="bodySmall" style={[styles.statLabel, dynamicStyles.label]}>Present</Text>
            </View>
            <View style={styles.statItem}>
              <Text variant="headlineMedium" style={[styles.statValue, { color: '#FF3B30' }]}>
                {stats.absent}
              </Text>
              <Text variant="bodySmall" style={[styles.statLabel, dynamicStyles.label]}>Absent</Text>
            </View>
            <View style={styles.statItem}>
              <Text variant="headlineMedium" style={[styles.statValue, { color: '#FF9500' }]}>
                {stats.late}
              </Text>
              <Text variant="bodySmall" style={[styles.statLabel, dynamicStyles.label]}>Late</Text>
            </View>
            <View style={styles.statItem}>
              <Text variant="headlineMedium" style={[styles.statValue, { color: isDark ? '#60A5FA' : '#007AFF' }]}>
                {stats.attendanceRate}%
              </Text>
              <Text variant="bodySmall" style={[styles.statLabel, dynamicStyles.label]}>Rate</Text>
            </View>
          </View>
        </View>

        {/* Recent Attendance */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text variant="titleSmall" style={[styles.sectionTitle, dynamicStyles.value]}>
              Recent Attendance
            </Text>
            <Pressable
              onPress={handleOpenAttendanceModal}
              style={({ pressed }) => [
                styles.addButton,
                { 
                  backgroundColor: isDark ? 'rgba(96, 165, 250, 0.15)' : 'rgba(0, 122, 255, 0.1)',
                  opacity: pressed ? 0.6 : 1 
                },
              ]}
            >
              <Icon name="plus" size={20} color={isDark ? '#60A5FA' : '#007AFF'} />
            </Pressable>
          </View>
          {attendanceLoading ? (
            <ActivityIndicator size="small" style={styles.loader} />
          ) : attendance.length === 0 ? (
            <View style={styles.emptyState}>
              <Icon name="calendar-blank-outline" size={48} color={colors.textTertiary} />
              <Text variant="titleMedium" style={[styles.emptyTitle, dynamicStyles.emptyTitle]}>
                No Records
              </Text>
              <Text variant="bodySmall" style={[styles.emptyText, dynamicStyles.emptyText]}>
                Attendance records will appear here
              </Text>
            </View>
          ) : (
            <View style={styles.sectionContent}>
              {attendance.slice(0, 15).map((item, index) => (
                <View 
                  key={item.id} 
                  style={[
                    styles.listItem, 
                    { borderBottomColor: colors.border },
                    index === Math.min(14, attendance.length - 1) && { borderBottomWidth: 0 }
                  ]}
                >
                  <View style={styles.listItemLeft}>
                    <Text variant="bodyMedium" style={dynamicStyles.value}>
                      {formatDate(item.date, 'MMM dd, yyyy')}
                    </Text>
                    {item.check_in_time && (
                      <Text variant="bodySmall" style={dynamicStyles.label}>
                        {formatDateTime(item.check_in_time).split(' ')[1]} • {item.total_hours || 0} hrs
                      </Text>
                    )}
                  </View>
                  <View style={[
                    styles.statusBadge, 
                    { backgroundColor: getAttendanceStatusColor(item.status) + '20', paddingHorizontal: spacing.sm }
                  ]}>
                    <Text style={[styles.statusText, { color: getAttendanceStatusColor(item.status), fontSize: 12 }]}>
                      {item.status}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          )}
        </View>
      </View>
    );
  };

  const renderDocumentsTab = () => {
    const getDocumentIcon = (type: string) => {
      switch (type) {
        case 'id_card': return 'card-account-details';
        case 'contract': return 'file-document';
        case 'certificate': return 'certificate';
        default: return 'file-document-outline';
      }
    };

    return (
      <View style={styles.tabContent}>
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text variant="titleSmall" style={[styles.sectionTitle, dynamicStyles.value]}>
              Documents
            </Text>
            <Pressable
              onPress={handleUploadDocument}
              disabled={uploading}
              style={({ pressed }) => [
                styles.uploadButton,
                { opacity: (pressed || uploading) ? 0.6 : 1 },
              ]}
            >
              {uploading ? (
                <ActivityIndicator size={16} color={isDark ? '#60A5FA' : '#007AFF'} />
              ) : (
                <Icon name="plus" size={20} color={isDark ? '#60A5FA' : '#007AFF'} />
              )}
            </Pressable>
          </View>

          {documentsLoading ? (
            <ActivityIndicator size="small" style={styles.loader} />
          ) : documents.length === 0 ? (
            <View style={styles.emptyState}>
              <Icon name="file-document-outline" size={48} color={colors.textTertiary} />
              <Text variant="titleMedium" style={[styles.emptyTitle, dynamicStyles.emptyTitle]}>
                No Documents
              </Text>
              <Text variant="bodySmall" style={[styles.emptyText, dynamicStyles.emptyText]}>
                Tap + to upload documents
              </Text>
            </View>
          ) : (
            <View style={styles.sectionContent}>
              {documents.map((item, index) => (
                <Pressable
                  key={item.id}
                  onPress={() => handleViewDocument(item.file_url)}
                  style={({ pressed }) => [
                    styles.listItem,
                    { 
                      backgroundColor: pressed 
                        ? (isDark ? 'rgba(255, 255, 255, 0.03)' : 'rgba(0, 0, 0, 0.02)')
                        : 'transparent',
                      borderBottomColor: colors.border,
                    },
                    index === documents.length - 1 && { borderBottomWidth: 0 }
                  ]}
                >
                  <View style={styles.listItemLeft}>
                    <View style={[styles.docIcon, { backgroundColor: isDark ? 'rgba(96, 165, 250, 0.15)' : 'rgba(0, 122, 255, 0.1)' }]}>
                      <Icon 
                        name={getDocumentIcon(item.document_type)} 
                        size={20} 
                        color={isDark ? '#60A5FA' : '#007AFF'} 
                      />
                    </View>
                    <View style={styles.docInfo}>
                      <Text variant="bodyMedium" style={dynamicStyles.value} numberOfLines={1}>
                        {item.file_name}
                      </Text>
                      <Text variant="bodySmall" style={dynamicStyles.label}>
                        {formatDate(item.created_at)} • {item.document_type.replace('_', ' ')}
                      </Text>
                    </View>
                  </View>
                  <Pressable
                    onPress={() => handleDeleteDocument(item.id)}
                    hitSlop={8}
                  >
                    <Icon name="delete-outline" size={20} color="#FF3B30" />
                  </Pressable>
                </Pressable>
              ))}
            </View>
          )}
        </View>
      </View>
    );
  };

  const renderSkillsTab = () => (
    <View style={styles.tabContent}>
      <View style={styles.section}>
        <Text variant="titleSmall" style={[styles.sectionTitle, dynamicStyles.value]}>
          Skills & Certifications
        </Text>
        <View style={styles.emptyState}>
          <Icon name="school-outline" size={48} color={colors.textTertiary} />
          <Text variant="titleMedium" style={[styles.emptyTitle, dynamicStyles.emptyTitle]}>
            Coming Soon
          </Text>
          <Text variant="bodySmall" style={[styles.emptyText, dynamicStyles.emptyText]}>
            Skills management will be available soon
          </Text>
        </View>
      </View>
    </View>
  );

  if (loading) {
    return (
      <View style={[styles.loadingContainer, dynamicStyles.loadingContainer]}>
        <ActivityIndicator size="large" color={isDark ? '#60A5FA' : '#007AFF'} />
      </View>
    );
  }

  if (!employee) {
    return (
      <View style={[styles.errorContainer, dynamicStyles.container]}>
        <Text variant="headlineSmall" style={dynamicStyles.value}>Employee not found</Text>
        <Button onPress={() => navigation.goBack()}>Go Back</Button>
      </View>
    );
  }

  return (
    <View style={[styles.container, dynamicStyles.container]}>
      <ScreenHeader 
        title={`${employee.first_name} ${employee.last_name}`}
        showBack={true}
        rightAction={{
          icon: 'pencil',
          onPress: handleEdit,
        }}
      />

      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + spacing.xl }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Header Image Section */}
        <View style={styles.headerImageSection}>
          <View style={[styles.headerImageContainer, { backgroundColor: isDark ? '#1C2938' : '#E5E7EB' }]}>
            {/* Background Pattern */}
            <View style={styles.patternContainer}>
              <Icon name="shield-check" size={60} color={isDark ? 'rgba(96, 165, 250, 0.08)' : 'rgba(0, 122, 255, 0.08)'} style={styles.patternIcon1} />
              <Icon name="lock" size={45} color={isDark ? 'rgba(96, 165, 250, 0.08)' : 'rgba(0, 122, 255, 0.08)'} style={styles.patternIcon2} />
              <Icon name="cctv" size={50} color={isDark ? 'rgba(96, 165, 250, 0.08)' : 'rgba(0, 122, 255, 0.08)'} style={styles.patternIcon3} />
              <Icon name="shield-account" size={55} color={isDark ? 'rgba(96, 165, 250, 0.08)' : 'rgba(0, 122, 255, 0.08)'} style={styles.patternIcon4} />
              <Icon name="fingerprint" size={48} color={isDark ? 'rgba(96, 165, 250, 0.08)' : 'rgba(0, 122, 255, 0.08)'} style={styles.patternIcon5} />
              <Icon name="security" size={42} color={isDark ? 'rgba(96, 165, 250, 0.08)' : 'rgba(0, 122, 255, 0.08)'} style={styles.patternIcon6} />
              <Icon name="key" size={38} color={isDark ? 'rgba(96, 165, 250, 0.08)' : 'rgba(0, 122, 255, 0.08)'} style={styles.patternIcon7} />
              <Icon name="badge-account" size={52} color={isDark ? 'rgba(96, 165, 250, 0.08)' : 'rgba(0, 122, 255, 0.08)'} style={styles.patternIcon8} />
              <Icon name="shield-lock" size={46} color={isDark ? 'rgba(96, 165, 250, 0.08)' : 'rgba(0, 122, 255, 0.08)'} style={styles.patternIcon9} />
              <Icon name="eye-check" size={40} color={isDark ? 'rgba(96, 165, 250, 0.08)' : 'rgba(0, 122, 255, 0.08)'} style={styles.patternIcon10} />
              <Icon name="radar" size={44} color={isDark ? 'rgba(96, 165, 250, 0.08)' : 'rgba(0, 122, 255, 0.08)'} style={styles.patternIcon11} />
              <Icon name="shield-alert" size={50} color={isDark ? 'rgba(96, 165, 250, 0.08)' : 'rgba(0, 122, 255, 0.08)'} style={styles.patternIcon12} />
              <Icon name="lock-clock" size={36} color={isDark ? 'rgba(96, 165, 250, 0.08)' : 'rgba(0, 122, 255, 0.08)'} style={styles.patternIcon13} />
              <Icon name="shield-star" size={48} color={isDark ? 'rgba(96, 165, 250, 0.08)' : 'rgba(0, 122, 255, 0.08)'} style={styles.patternIcon14} />
              <Icon name="account-lock" size={42} color={isDark ? 'rgba(96, 165, 250, 0.08)' : 'rgba(0, 122, 255, 0.08)'} style={styles.patternIcon15} />
            </View>
            
            {employee.photo_url ? (
              <Avatar.Image size={120} source={{ uri: employee.photo_url }} style={styles.largeAvatar} />
            ) : (
              <Avatar.Text 
                size={120} 
                label={getInitials(employee.first_name, employee.last_name)}
                style={[styles.largeAvatar, { backgroundColor: isDark ? '#60A5FA' : '#007AFF' }]}
              />
            )}
          </View>
          
          {/* Info Overlay */}
          <View style={[styles.infoOverlay, dynamicStyles.infoOverlay]}>
            <View style={styles.infoOverlayContent}>
              <View style={styles.employeeMainInfo}>
                <Text variant="bodyLarge" style={[styles.overlayDesignation, dynamicStyles.value]}>
                  {employee.designation || 'Employee'}
                </Text>
                <View style={[styles.statusBadge, { backgroundColor: getStatusColor(employee.status) + '20' }]}>
                  <View style={[styles.statusDot, { backgroundColor: getStatusColor(employee.status) }]} />
                  <Text style={[styles.statusText, { color: getStatusColor(employee.status) }]}>
                    {employee.status.replace('_', ' ')}
                  </Text>
                </View>
              </View>
              
              {/* Action Buttons */}
              <View style={styles.actionButtons}>
                {employee.phone && (
                  <Pressable
                    onPress={handleCall}
                    style={({ pressed }) => [
                      styles.actionBtn,
                      { 
                        backgroundColor: isDark ? 'rgba(96, 165, 250, 0.15)' : 'rgba(0, 122, 255, 0.1)',
                        opacity: pressed ? 0.7 : 1 
                      },
                    ]}
                  >
                    <Icon name="phone" size={20} color={isDark ? '#60A5FA' : '#007AFF'} />
                  </Pressable>
                )}
                {employee.email && (
                  <Pressable
                    onPress={handleEmail}
                    style={({ pressed }) => [
                      styles.actionBtn,
                      { 
                        backgroundColor: isDark ? 'rgba(96, 165, 250, 0.15)' : 'rgba(0, 122, 255, 0.1)',
                        opacity: pressed ? 0.7 : 1 
                      },
                    ]}
                  >
                    <Icon name="email" size={20} color={isDark ? '#60A5FA' : '#007AFF'} />
                  </Pressable>
                )}
                <Pressable
                  onPress={handleEdit}
                  style={({ pressed }) => [
                    styles.actionBtn,
                    { 
                      backgroundColor: isDark ? 'rgba(96, 165, 250, 0.15)' : 'rgba(0, 122, 255, 0.1)',
                      opacity: pressed ? 0.7 : 1 
                    },
                  ]}
                >
                  <Icon name="pencil" size={20} color={isDark ? '#60A5FA' : '#007AFF'} />
                </Pressable>
              </View>
            </View>
          </View>
        </View>

        {/* Tabs */}
        <View style={styles.tabsContainer}>
          {['Overview', 'Attendance', 'Documents', ...(isStaffing ? ['Skills'] : [])].map((tab) => {
            const value = tab.toLowerCase();
            const isActive = selectedTab === value;
            return (
              <Pressable
                key={value}
                onPress={() => setSelectedTab(value)}
                style={({ pressed }) => [
                  styles.tab,
                  isActive && styles.activeTab,
                  { opacity: pressed ? 0.7 : 1 },
                ]}
              >
                <Text style={[
                  styles.tabText,
                  dynamicStyles.label,
                  isActive && styles.activeTabText,
                  isActive && { color: isDark ? '#60A5FA' : '#007AFF' },
                ]}>
                  {tab}
                </Text>
                {isActive && <View style={[styles.tabIndicator, { backgroundColor: isDark ? '#60A5FA' : '#007AFF' }]} />}
              </Pressable>
            );
          })}
        </View>

        {/* Tab Content */}
        {selectedTab === 'overview' && renderOverviewTab()}
        {selectedTab === 'attendance' && renderAttendanceTab()}
        {selectedTab === 'documents' && renderDocumentsTab()}
        {selectedTab === 'skills' && renderSkillsTab()}
      </ScrollView>

      {/* Attendance Logging Modal */}
      <Portal>
        <Modal
          visible={attendanceModalVisible}
          onDismiss={() => setAttendanceModalVisible(false)}
          contentContainerStyle={[styles.modal, { backgroundColor: isDark ? '#1C2938' : '#FFFFFF' }]}
        >
          {/* Header */}
          <View style={styles.modalHeader}>
            <View>
              <Text variant="headlineSmall" style={{ color: colors.text, fontWeight: '600' }}>
                Log Attendance
              </Text>
              <Text variant="bodyMedium" style={{ color: colors.textSecondary, marginTop: 2 }}>
                {employee?.first_name} {employee?.last_name}
              </Text>
            </View>
            <Pressable onPress={() => setAttendanceModalVisible(false)}>
              <Icon name="close" size={24} color={colors.textSecondary} />
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            {/* Date Card */}
            <View style={[styles.modalCard, { backgroundColor: isDark ? '#2A3942' : '#F5F5F5' }]}>
              <View style={styles.modalCardHeader}>
                <Icon name="calendar" size={20} color={isDark ? '#60A5FA' : '#007AFF'} />
                <Text variant="labelLarge" style={{ color: colors.text, marginLeft: spacing.xs }}>
                  Date
                </Text>
              </View>
              <TextInput
                mode="flat"
                value={attendanceDate}
                onChangeText={setAttendanceDate}
                placeholder="YYYY-MM-DD"
                style={[styles.modalFlatInput, { backgroundColor: isDark ? '#1C2938' : '#FFFFFF' }]}
                underlineStyle={{ display: 'none' }}
              />
            </View>

            {/* Status Chips */}
            <View style={[styles.modalCard, { backgroundColor: isDark ? '#2A3942' : '#F5F5F5' }]}>
              <View style={styles.modalCardHeader}>
                <Icon name="check-circle-outline" size={20} color={isDark ? '#60A5FA' : '#007AFF'} />
                <Text variant="labelLarge" style={{ color: colors.text, marginLeft: spacing.xs }}>
                  Status
                </Text>
              </View>
              <View style={styles.statusChipGrid}>
                {[
                  { value: 'present', label: 'Present', icon: 'check-circle', color: '#34C759' },
                  { value: 'absent', label: 'Absent', icon: 'close-circle', color: '#FF3B30' },
                  { value: 'late', label: 'Late', icon: 'clock-alert-outline', color: '#FF9500' },
                  { value: 'half_day', label: 'Half Day', icon: 'clock-outline', color: '#5856D6' },
                ].map((status) => (
                  <Pressable
                    key={status.value}
                    onPress={() => setAttendanceStatus(status.value as any)}
                    style={[
                      styles.statusChip,
                      {
                        backgroundColor: attendanceStatus === status.value
                          ? `${status.color}20`
                          : isDark ? '#1C2938' : '#FFFFFF',
                        borderColor: attendanceStatus === status.value ? status.color : colors.border,
                        borderWidth: attendanceStatus === status.value ? 2 : 1,
                      },
                    ]}
                  >
                    <Icon
                      name={status.icon}
                      size={20}
                      color={attendanceStatus === status.value ? status.color : colors.textSecondary}
                    />
                    <Text
                      variant="bodyMedium"
                      style={{
                        color: attendanceStatus === status.value ? status.color : colors.text,
                        fontWeight: attendanceStatus === status.value ? '600' : '400',
                        marginTop: spacing.xs,
                      }}
                    >
                      {status.label}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>

            {/* Time Card */}
            <View style={[styles.modalCard, { backgroundColor: isDark ? '#2A3942' : '#F5F5F5' }]}>
              <View style={styles.modalCardHeader}>
                <Icon name="clock-outline" size={20} color={isDark ? '#60A5FA' : '#007AFF'} />
                <Text variant="labelLarge" style={{ color: colors.text, marginLeft: spacing.xs }}>
                  Time
                </Text>
              </View>
              <View style={styles.timeInputRow}>
                <View style={{ flex: 1 }}>
                  <Text variant="labelSmall" style={{ color: colors.textSecondary, marginBottom: spacing.xs }}>
                    Check In
                  </Text>
                  <TextInput
                    mode="flat"
                    value={checkInTime}
                    onChangeText={setCheckInTime}
                    placeholder="08:00"
                    keyboardType="numbers-and-punctuation"
                    style={[styles.modalFlatInput, { backgroundColor: isDark ? '#1C2938' : '#FFFFFF' }]}
                    underlineStyle={{ display: 'none' }}
                    left={<TextInput.Icon icon="login" size={20} />}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text variant="labelSmall" style={{ color: colors.textSecondary, marginBottom: spacing.xs }}>
                    Check Out
                  </Text>
                  <TextInput
                    mode="flat"
                    value={checkOutTime}
                    onChangeText={setCheckOutTime}
                    placeholder="16:00"
                    keyboardType="numbers-and-punctuation"
                    style={[styles.modalFlatInput, { backgroundColor: isDark ? '#1C2938' : '#FFFFFF' }]}
                    underlineStyle={{ display: 'none' }}
                    left={<TextInput.Icon icon="logout" size={20} />}
                  />
                </View>
              </View>
            </View>

            {/* Notes Card */}
            <View style={[styles.modalCard, { backgroundColor: isDark ? '#2A3942' : '#F5F5F5' }]}>
              <View style={styles.modalCardHeader}>
                <Icon name="note-text-outline" size={20} color={isDark ? '#60A5FA' : '#007AFF'} />
                <Text variant="labelLarge" style={{ color: colors.text, marginLeft: spacing.xs }}>
                  Notes
                </Text>
              </View>
              <TextInput
                mode="flat"
                value={attendanceNotes}
                onChangeText={setAttendanceNotes}
                placeholder="Additional notes (optional)"
                multiline
                numberOfLines={3}
                style={[styles.modalFlatInput, { backgroundColor: isDark ? '#1C2938' : '#FFFFFF', minHeight: 80 }]}
                underlineStyle={{ display: 'none' }}
              />
            </View>
          </ScrollView>

          {/* Action Buttons */}
          <View style={styles.modalActions}>
            <Pressable
              onPress={() => setAttendanceModalVisible(false)}
              disabled={savingAttendance}
              style={({ pressed }) => [
                styles.modalSecondaryButton,
                {
                  backgroundColor: isDark ? '#2A3942' : '#F5F5F5',
                  opacity: pressed ? 0.7 : 1,
                },
              ]}
            >
              <Text variant="labelLarge" style={{ color: colors.text }}>
                Cancel
              </Text>
            </Pressable>
            <Pressable
              onPress={handleLogAttendance}
              disabled={savingAttendance}
              style={({ pressed }) => [
                styles.modalPrimaryButton,
                {
                  backgroundColor: isDark ? '#60A5FA' : '#007AFF',
                  opacity: pressed || savingAttendance ? 0.7 : 1,
                },
              ]}
            >
              {savingAttendance ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <>
                  <Icon name="check" size={20} color="#FFFFFF" />
                  <Text variant="labelLarge" style={{ color: '#FFFFFF', marginLeft: spacing.xs }}>
                    Save Attendance
                  </Text>
                </>
              )}
            </Pressable>
          </View>
        </Modal>
      </Portal>
    </View>
  );
};

const InfoRow = ({ label, value, dynamicStyles, isLast }: { label: string; value: string; dynamicStyles: any; isLast?: boolean }) => (
  <View style={[styles.infoRow, dynamicStyles.infoRow, isLast && { borderBottomWidth: 0 }]}>
    <Text variant="bodySmall" style={[styles.label, dynamicStyles.label]}>{label}</Text>
    <Text variant="bodyMedium" style={[styles.value, dynamicStyles.value]}>{value}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.lg,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  headerImageSection: {
    position: 'relative',
  },
  headerImageContainer: {
    height: 200,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  patternContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  patternIcon1: {
    position: 'absolute',
    top: 10,
    left: 15,
    transform: [{ rotate: '-15deg' }],
  },
  patternIcon2: {
    position: 'absolute',
    top: 15,
    right: 20,
    transform: [{ rotate: '20deg' }],
  },
  patternIcon3: {
    position: 'absolute',
    bottom: 15,
    left: 18,
    transform: [{ rotate: '15deg' }],
  },
  patternIcon4: {
    position: 'absolute',
    bottom: 20,
    right: 22,
    transform: [{ rotate: '-20deg' }],
  },
  patternIcon5: {
    position: 'absolute',
    top: 50,
    left: 10,
    transform: [{ rotate: '25deg' }],
  },
  patternIcon6: {
    position: 'absolute',
    top: 55,
    right: 15,
    transform: [{ rotate: '-25deg' }],
  },
  patternIcon7: {
    position: 'absolute',
    top: 30,
    left: '30%',
    transform: [{ rotate: '30deg' }],
  },
  patternIcon8: {
    position: 'absolute',
    top: 35,
    right: '28%',
    transform: [{ rotate: '-30deg' }],
  },
  patternIcon9: {
    position: 'absolute',
    bottom: 55,
    left: '12%',
    transform: [{ rotate: '18deg' }],
  },
  patternIcon10: {
    position: 'absolute',
    bottom: 60,
    right: '15%',
    transform: [{ rotate: '-18deg' }],
  },
  patternIcon11: {
    position: 'absolute',
    top: 95,
    left: '6%',
    transform: [{ rotate: '22deg' }],
  },
  patternIcon12: {
    position: 'absolute',
    top: 100,
    right: '8%',
    transform: [{ rotate: '-22deg' }],
  },
  patternIcon13: {
    position: 'absolute',
    bottom: 95,
    left: '40%',
    transform: [{ rotate: '28deg' }],
  },
  patternIcon14: {
    position: 'absolute',
    top: 140,
    right: '38%',
    transform: [{ rotate: '-28deg' }],
  },
  patternIcon15: {
    position: 'absolute',
    top: 70,
    left: '50%',
    transform: [{ rotate: '35deg' }],
  },
  largeAvatar: {
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    zIndex: 1,
  },
  infoOverlay: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
  },
  infoOverlayContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  employeeMainInfo: {
    flex: 1,
    gap: spacing.xs,
  },
  overlayDesignation: {
    fontSize: 18,
    fontWeight: '600',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: 12,
    gap: spacing.xs,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '500',
    textTransform: 'capitalize',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  actionBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tabsContainer: {
    flexDirection: 'row',
    paddingHorizontal: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(0, 0, 0, 0.08)',
  },
  tab: {
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
    marginRight: spacing.lg,
    position: 'relative',
  },
  activeTab: {},
  tabText: {
    fontSize: 15,
    fontWeight: '500',
  },
  activeTabText: {
    fontWeight: '600',
  },
  tabIndicator: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 2,
  },
  tabContent: {
    padding: spacing.md,
  },
  section: {
    marginBottom: spacing.xl,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  sectionTitle: {
    fontWeight: '600',
    marginBottom: spacing.md,
  },
  sectionContent: {
    gap: 0,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  label: {
    fontSize: 14,
  },
  value: {
    fontWeight: '500',
    textAlign: 'right',
    flex: 1,
    marginLeft: spacing.md,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statItem: {
    alignItems: 'center',
    gap: spacing.xs,
  },
  statValue: {
    fontWeight: '700',
  },
  statLabel: {
    fontSize: 11,
  },
  listItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  listItemLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  docIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  docInfo: {
    flex: 1,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xl * 2,
  },
  emptyTitle: {
    marginTop: spacing.md,
    marginBottom: spacing.xs,
    fontWeight: '600',
  },
  emptyText: {
    textAlign: 'center',
  },
  uploadButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loader: {
    paddingVertical: spacing.lg,
  },
  modal: {
    margin: spacing.lg,
    padding: 0,
    borderRadius: 20,
    maxHeight: '85%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    padding: spacing.lg,
    paddingBottom: spacing.md,
  },
  modalCard: {
    marginHorizontal: spacing.lg,
    marginBottom: spacing.md,
    padding: spacing.md,
    borderRadius: 12,
  },
  modalCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  modalFlatInput: {
    borderRadius: 8,
    fontSize: 15,
  },
  statusChipGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  statusChip: {
    flex: 1,
    minWidth: '45%',
    alignItems: 'center',
    padding: spacing.md,
    borderRadius: 12,
  },
  timeInputRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  modalActions: {
    flexDirection: 'row',
    gap: spacing.sm,
    padding: spacing.lg,
    paddingTop: spacing.md,
  },
  modalSecondaryButton: {
    flex: 1,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalPrimaryButton: {
    flex: 2,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
  },
});
