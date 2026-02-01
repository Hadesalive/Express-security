import React, { useState, useEffect, useCallback, useRef } from 'react';
import { View, StyleSheet, FlatList, RefreshControl, Pressable, TextInput, Platform, Linking, Modal, Animated, Alert, PanResponder } from 'react-native';
import { 
  Text, 
  Avatar, 
  ActivityIndicator,
  Menu,
} from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../contexts/AuthContext';
import { useTheme as useThemeContext } from '../contexts/ThemeContext';
import { supabase } from '../lib/supabase';
import { Employee } from '../types';
import { spacing, colorSchemes } from '../constants/theme';
import { getInitials } from '../utils/formatters';
import { ScreenHeader } from '../components/ScreenHeader';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

export const EmployeeListScreen = ({ navigation }: any) => {
  const { user, organization } = useAuth();
  const insets = useSafeAreaInsets();
  const { isDark } = useThemeContext();
  const colors = colorSchemes[isDark ? 'dark' : 'light'];
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [filteredEmployees, setFilteredEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<string>('all');
  const [menuVisible, setMenuVisible] = useState<{ [key: string]: boolean }>({});
  const [optionsModalVisible, setOptionsModalVisible] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const slideAnim = useRef(new Animated.Value(0)).current;

  const isStaffing = organization?.business_type === 'staffing' || 
                     organization?.business_type === 'hybrid';
  const isSecurity = organization?.business_type === 'security' || 
                     organization?.business_type === 'hybrid';

  useEffect(() => {
    loadEmployees();
  }, []);

  useEffect(() => {
    filterEmployees();
  }, [searchQuery, selectedFilter, employees]);

  const loadEmployees = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('employees')
        .select('*')
        .eq('org_id', user!.org_id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      
      // Add mock data if no employees exist
      if (!data || data.length === 0) {
        const now = new Date();
        const mockEmployees: Employee[] = [
          {
            id: 'mock-1',
            org_id: user!.org_id,
            employee_id: 'EMP-001',
            first_name: 'Mohamed',
            last_name: 'Kamara',
            email: 'mohamed.kamara@example.com',
            phone: '+232 76 123456',
            designation: 'Security Guard',
            department: 'Security',
            hire_date: new Date(now.getTime() - 180 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            employment_type: 'full_time',
            employee_type: 'security_guard',
            status: 'active',
            emergency_contact_name: 'Fatmata Kamara',
            emergency_contact_phone: '+232 76 654321',
            photo_url: null,
            id_card_number: 'SL-123456',
            resume_url: null,
            availability_status: 'available',
            created_at: new Date(now.getTime() - 180 * 24 * 60 * 60 * 1000).toISOString(),
            updated_at: new Date(now.getTime() - 180 * 24 * 60 * 60 * 1000).toISOString(),
          },
          {
            id: 'mock-2',
            org_id: user!.org_id,
            employee_id: 'EMP-002',
            first_name: 'Ibrahim',
            last_name: 'Sesay',
            email: 'ibrahim.sesay@example.com',
            phone: '+232 88 234567',
            designation: 'Senior Security Guard',
            department: 'Security',
            hire_date: new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            employment_type: 'full_time',
            employee_type: 'security_guard',
            status: 'active',
            emergency_contact_name: 'Mariatu Sesay',
            emergency_contact_phone: '+232 88 765432',
            photo_url: null,
            id_card_number: 'SL-234567',
            resume_url: null,
            availability_status: 'available',
            created_at: new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000).toISOString(),
            updated_at: new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000).toISOString(),
          },
          {
            id: 'mock-3',
            org_id: user!.org_id,
            employee_id: 'EMP-003',
            first_name: 'Fatmata',
            last_name: 'Bangura',
            email: 'fatmata.bangura@example.com',
            phone: '+232 76 345678',
            designation: 'Security Supervisor',
            department: 'Security',
            hire_date: new Date(now.getTime() - 730 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            employment_type: 'full_time',
            employee_type: 'security_guard',
            status: 'active',
            emergency_contact_name: 'Alhaji Bangura',
            emergency_contact_phone: '+232 76 876543',
            photo_url: null,
            id_card_number: 'SL-345678',
            resume_url: null,
            availability_status: 'available',
            created_at: new Date(now.getTime() - 730 * 24 * 60 * 60 * 1000).toISOString(),
            updated_at: new Date(now.getTime() - 730 * 24 * 60 * 60 * 1000).toISOString(),
          },
          {
            id: 'mock-4',
            org_id: user!.org_id,
            employee_id: 'EMP-004',
            first_name: 'Alhaji',
            last_name: 'Turay',
            email: 'alhaji.turay@example.com',
            phone: '+232 88 456789',
            designation: 'Security Guard',
            department: 'Security',
            hire_date: new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            employment_type: 'full_time',
            employee_type: 'security_guard',
            status: 'active',
            emergency_contact_name: 'Aminata Turay',
            emergency_contact_phone: '+232 88 987654',
            photo_url: null,
            id_card_number: 'SL-456789',
            resume_url: null,
            availability_status: 'available',
            created_at: new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000).toISOString(),
            updated_at: new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000).toISOString(),
          },
          {
            id: 'mock-5',
            org_id: user!.org_id,
            employee_id: 'EMP-005',
            first_name: 'Isatu',
            last_name: 'Koroma',
            email: 'isatu.koroma@example.com',
            phone: '+232 76 567890',
            designation: 'Security Guard',
            department: 'Security',
            hire_date: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            employment_type: 'full_time',
            employee_type: 'security_guard',
            status: 'active',
            emergency_contact_name: 'Mohamed Koroma',
            emergency_contact_phone: '+232 76 098765',
            photo_url: null,
            id_card_number: 'SL-567890',
            resume_url: null,
            availability_status: 'available',
            created_at: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString(),
            updated_at: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString(),
          },
        ];
        setEmployees(mockEmployees);
      } else {
        setEmployees(data);
      }
    } catch (error) {
      console.error('Error loading employees:', error);
      // Still show mock data on error
      const now = new Date();
      const mockEmployees: Employee[] = [
        {
          id: 'mock-1',
          org_id: user!.org_id,
          employee_id: 'EMP-001',
          first_name: 'Mohamed',
          last_name: 'Kamara',
          email: 'mohamed.kamara@example.com',
          phone: '+232 76 123456',
          designation: 'Security Guard',
          department: 'Security',
          hire_date: new Date(now.getTime() - 180 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          employment_type: 'full_time',
          employee_type: 'security_guard',
          status: 'active',
          emergency_contact_name: 'Fatmata Kamara',
          emergency_contact_phone: '+232 76 654321',
          photo_url: null,
          id_card_number: 'SL-123456',
          resume_url: null,
          availability_status: 'available',
          created_at: new Date(now.getTime() - 180 * 24 * 60 * 60 * 1000).toISOString(),
          updated_at: new Date(now.getTime() - 180 * 24 * 60 * 60 * 1000).toISOString(),
        },
        {
          id: 'mock-2',
          org_id: user!.org_id,
          employee_id: 'EMP-002',
          first_name: 'Ibrahim',
          last_name: 'Sesay',
          email: 'ibrahim.sesay@example.com',
          phone: '+232 88 234567',
          designation: 'Senior Security Guard',
          department: 'Security',
          hire_date: new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          employment_type: 'full_time',
          employee_type: 'security_guard',
          status: 'active',
          emergency_contact_name: 'Mariatu Sesay',
          emergency_contact_phone: '+232 88 765432',
          photo_url: null,
          id_card_number: 'SL-234567',
          resume_url: null,
          availability_status: 'available',
          created_at: new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000).toISOString(),
          updated_at: new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000).toISOString(),
        },
        {
          id: 'mock-3',
          org_id: user!.org_id,
          employee_id: 'EMP-003',
          first_name: 'Fatmata',
          last_name: 'Bangura',
          email: 'fatmata.bangura@example.com',
          phone: '+232 76 345678',
          designation: 'Security Supervisor',
          department: 'Security',
          hire_date: new Date(now.getTime() - 730 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          employment_type: 'full_time',
          employee_type: 'security_guard',
          status: 'active',
          emergency_contact_name: 'Alhaji Bangura',
          emergency_contact_phone: '+232 76 876543',
          photo_url: null,
          id_card_number: 'SL-345678',
          resume_url: null,
          availability_status: 'available',
          created_at: new Date(now.getTime() - 730 * 24 * 60 * 60 * 1000).toISOString(),
          updated_at: new Date(now.getTime() - 730 * 24 * 60 * 60 * 1000).toISOString(),
        },
      ];
      setEmployees(mockEmployees);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    loadEmployees();
  }, []);

  const filterEmployees = () => {
    let filtered = employees;

    // Apply status filter
    if (selectedFilter !== 'all') {
      if (selectedFilter === 'active') {
        filtered = filtered.filter(emp => emp.status === 'active');
      } else if (selectedFilter === 'inactive') {
        filtered = filtered.filter(emp => emp.status === 'inactive');
      } else {
        filtered = filtered.filter(emp => emp.employee_type === selectedFilter);
      }
    }

    // Apply search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(emp =>
        emp.first_name?.toLowerCase().includes(query) ||
        emp.last_name?.toLowerCase().includes(query) ||
        emp.employee_id?.toLowerCase().includes(query) ||
        emp.designation?.toLowerCase().includes(query)
      );
    }

    setFilteredEmployees(filtered);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return isDark ? '#52D788' : '#34C759';
      case 'inactive': return '#FF3B30';
      case 'available_for_placement': return isDark ? '#60A5FA' : '#007AFF';
      default: return '#6b7280';
    }
  };

  const getEmployeeTypeLabel = (type: string) => {
    switch (type) {
      case 'security_guard': return 'Security Guard';
      case 'placed': return 'Placed';
      case 'candidate': return 'Candidate';
      case 'internal': return 'Internal';
      default: return type;
    }
  };

  const openMenu = (id: string, event: any) => {
    event?.stopPropagation();
    setMenuVisible({ ...menuVisible, [id]: true });
  };
  const closeMenu = (id: string) => setMenuVisible({ ...menuVisible, [id]: false });

  const openOptionsModal = (employee: Employee, event: any) => {
    event?.stopPropagation();
    setSelectedEmployee(employee);
    setOptionsModalVisible(true);
    Animated.spring(slideAnim, {
      toValue: 1,
      useNativeDriver: true,
      tension: 65,
      friction: 11,
    }).start();
  };

  const closeOptionsModal = () => {
    Animated.timing(slideAnim, {
      toValue: 0,
      duration: 200,
      useNativeDriver: true,
    }).start(() => {
      setOptionsModalVisible(false);
      setSelectedEmployee(null);
    });
  };

  const handleOptionPress = (action: string) => {
    closeOptionsModal();
    if (!selectedEmployee) return;
    
    // Check if it's a mock employee (ID starts with "mock-")
    const isMockEmployee = selectedEmployee.id.startsWith('mock-');
    
    switch (action) {
      case 'view':
        if (isMockEmployee) {
          // Show alert for mock employees
          Alert.alert('Mock Employee', 'This is a mock employee. Real employees will be loaded from the database.');
        } else {
          navigation.navigate('EmployeeDetails', { employeeId: selectedEmployee.id });
        }
        break;
      case 'edit':
        if (isMockEmployee) {
          Alert.alert('Mock Employee', 'Cannot edit mock employees. Add a real employee first.');
        } else {
          handleEdit(selectedEmployee);
        }
        break;
      case 'call':
        handleCall(selectedEmployee.phone);
        break;
      case 'delete':
        if (isMockEmployee) {
          Alert.alert('Mock Employee', 'Cannot delete mock employees.');
        } else {
          handleDelete(selectedEmployee.id);
        }
        break;
    }
  };

  const handleCall = (phone: string | null) => {
    if (phone) {
      Linking.openURL(`tel:${phone}`);
    }
  };

  const handleEdit = (employee: Employee) => {
    navigation.navigate('EmployeeForm', { employee });
  };

  const handleDelete = async (id: string) => {
    try {
      const { error } = await supabase
        .from('employees')
        .delete()
        .eq('id', id);

      if (error) throw error;
      loadEmployees();
    } catch (error) {
      console.error('Error deleting employee:', error);
    }
  };

  const dynamicStyles = {
    container: { backgroundColor: isDark ? '#0B0B0B' : '#FFFFFF' },
    searchContainer: { 
      backgroundColor: isDark ? '#1F1F1F' : '#F0F2F5',
      borderColor: 'transparent',
    },
    searchInput: { color: colors.text },
    employeeCard: { 
      backgroundColor: isDark ? '#0B0B0B' : '#FFFFFF',
    },
    employeeName: { color: isDark ? '#FFFFFF' : '#000000' },
    employeeDesignation: { color: isDark ? '#8696A0' : '#667781' },
    divider: { backgroundColor: isDark ? '#1F2C33' : '#E9EDEF' },
    emptyTitle: { color: colors.text },
    emptyText: { color: colors.textTertiary },
    modalContent: {
      backgroundColor: isDark ? '#0B0B0B' : '#FFFFFF',
      paddingBottom: insets.bottom + spacing.md,
    },
    modalHandle: {
      backgroundColor: isDark ? '#2A3942' : '#D1D5DB',
    },
  };

  const renderEmployeeCard = ({ item }: { item: Employee }) => {
    // Per-card swipe state (no hooks here to avoid invalid hook calls)
    const swipeX = new Animated.Value(0);
    const swipeThreshold = 80; // Minimum swipe distance to trigger

    const panResponder = PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_, gestureState) => {
        // Only respond to horizontal swipes
        return Math.abs(gestureState.dx) > Math.abs(gestureState.dy);
      },
      onPanResponderMove: (_, gestureState) => {
        // Only allow swiping left (negative dx)
        if (gestureState.dx < 0) {
          swipeX.setValue(gestureState.dx);
        }
      },
      onPanResponderRelease: (_, gestureState) => {
        if (gestureState.dx < -swipeThreshold) {
          // Swipe left detected - open options modal
          openOptionsModal(item, { stopPropagation: () => {} });
        }
        // Always reset position
        Animated.spring(swipeX, {
          toValue: 0,
          useNativeDriver: true,
          tension: 65,
          friction: 11,
        }).start();
      },
    });

    return (
      <>
        <Animated.View
          style={[
            styles.employeeCard,
            dynamicStyles.employeeCard,
            {
              transform: [{ translateX: swipeX }],
            },
          ]}
          {...panResponder.panHandlers}
        >
          <Pressable
            onPress={() => {
              // Check if it's a mock employee
              if (item.id.startsWith('mock-')) {
                Alert.alert('Mock Employee', 'This is a mock employee. Real employees will be loaded from the database.');
              } else {
                navigation.navigate('EmployeeDetails', { employeeId: item.id });
              }
            }}
            style={({ pressed }) => [
              styles.employeeCardInner,
              pressed && styles.employeeCardPressed,
            ]}
          >
            <View style={styles.employeeCardContent}>
              {item.photo_url ? (
                <Avatar.Image size={56} source={{ uri: item.photo_url }} />
              ) : (
                <Avatar.Text 
                  size={56} 
                  label={getInitials(item.first_name, item.last_name)} 
                  style={styles.avatar}
                />
              )}
              
              <View style={styles.employeeInfo}>
                <View style={styles.employeeNameRow}>
                  <Text variant="titleMedium" style={[styles.employeeName, dynamicStyles.employeeName]} numberOfLines={1}>
                    {item.first_name} {item.last_name}
                  </Text>
                </View>
                <Text variant="bodySmall" style={[styles.employeeDesignation, dynamicStyles.employeeDesignation]} numberOfLines={1}>
                  {item.designation || item.employee_id}
                </Text>
              </View>

              <Pressable
                onPress={(e) => openOptionsModal(item, e)}
                style={styles.menuButton}
              >
                <Icon name="dots-vertical" size={20} color={isDark ? '#9CA3AF' : '#6B7280'} />
              </Pressable>
            </View>
          </Pressable>
        </Animated.View>
        <View style={[styles.divider, dynamicStyles.divider]} />
      </>
    );
  };

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Icon 
        name="account-group-outline" 
        size={64} 
        color={isDark ? '#60A5FA' : '#007AFF'} 
      />
      <Text variant="titleMedium" style={[styles.emptyTitle, dynamicStyles.emptyTitle]}>
        No Employees Found
      </Text>
      <Text variant="bodyMedium" style={[styles.emptyText, dynamicStyles.emptyText]}>
        {searchQuery 
          ? 'Try adjusting your search or filters'
          : 'Get started by adding your first employee'
        }
      </Text>
    </View>
  );

  if (loading) {
    return (
      <View style={[styles.container, dynamicStyles.container]}>
        <View style={[styles.loadingContainer, { paddingTop: insets.top }]}>
          <ActivityIndicator size="large" color={isDark ? '#60A5FA' : '#007AFF'} />
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, dynamicStyles.container]}>
      
      <FlatList
        style={styles.list}
        contentContainerStyle={[styles.listContent, { paddingBottom: insets.bottom + spacing.xl + 72 }]}
        data={filteredEmployees}
        renderItem={renderEmployeeCard}
        keyExtractor={(item) => item.id}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={renderEmptyState}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <>
            {/* Header */}
            <ScreenHeader 
              title="Employees" 
              showBack={true}
              rightAction={{
                icon: 'plus',
                onPress: () => navigation.navigate('EmployeeForm'),
              }}
            />
            
            {/* Search Bar */}
            <View style={styles.searchSection}>
        <View style={[styles.searchContainer, dynamicStyles.searchContainer]}>
          <Icon 
            name="magnify" 
            size={18} 
            color={isDark ? '#9CA3AF' : '#6B7280'} 
            style={styles.searchIcon} 
          />
          <View style={styles.inputWrapper}>
            <TextInput
              style={[styles.searchInput, dynamicStyles.searchInput]}
              placeholder="Search employees..."
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholderTextColor={colors.textTertiary}
              returnKeyType="search"
            />
            {searchQuery && (
              <Pressable
                onPress={() => setSearchQuery('')}
                style={styles.clearButton}
              >
                <Icon name="close-circle" size={18} color={isDark ? '#9CA3AF' : '#6B7280'} />
              </Pressable>
            )}
          </View>
        </View>
      </View>

      {/* Filters */}
      <View style={styles.filters}>
        <Pressable
          onPress={() => setSelectedFilter('all')}
          style={({ pressed }) => [
            styles.filterChip,
            { 
              backgroundColor: selectedFilter === 'all' 
                ? (isDark ? '#2A3942' : '#E9EDEF') 
                : 'transparent',
              opacity: pressed ? 0.7 : 1,
            },
          ]}
        >
          <Text style={[
            styles.filterChipText,
            { 
              color: selectedFilter === 'all' 
                ? (isDark ? '#FFFFFF' : '#000000') 
                : (isDark ? '#8696A0' : '#667781'),
              fontWeight: selectedFilter === 'all' ? '500' : '400',
            },
          ]}>
            All
          </Text>
        </Pressable>
        <Pressable
          onPress={() => setSelectedFilter('active')}
          style={({ pressed }) => [
            styles.filterChip,
            { 
              backgroundColor: selectedFilter === 'active' 
                ? (isDark ? '#2A3942' : '#E9EDEF') 
                : 'transparent',
              opacity: pressed ? 0.7 : 1,
            },
          ]}
        >
          <Text style={[
            styles.filterChipText,
            { 
              color: selectedFilter === 'active' 
                ? (isDark ? '#FFFFFF' : '#000000') 
                : (isDark ? '#8696A0' : '#667781'),
              fontWeight: selectedFilter === 'active' ? '500' : '400',
            },
          ]}>
            Active
          </Text>
        </Pressable>
        {isSecurity && (
          <Pressable
            onPress={() => setSelectedFilter('security_guard')}
            style={({ pressed }) => [
              styles.filterChip,
              { 
                backgroundColor: selectedFilter === 'security_guard' 
                  ? (isDark ? '#2A3942' : '#E9EDEF') 
                  : 'transparent',
                opacity: pressed ? 0.7 : 1,
              },
            ]}
          >
            <Text style={[
              styles.filterChipText,
              { 
                color: selectedFilter === 'security_guard' 
                  ? (isDark ? '#FFFFFF' : '#000000') 
                  : (isDark ? '#8696A0' : '#667781'),
                fontWeight: selectedFilter === 'security_guard' ? '500' : '400',
              },
            ]}>
              Guards
            </Text>
          </Pressable>
        )}
        {isStaffing && (
          <>
            <Pressable
              onPress={() => setSelectedFilter('candidate')}
              style={({ pressed }) => [
                styles.filterChip,
                { 
                  backgroundColor: selectedFilter === 'candidate' 
                    ? (isDark ? '#2A3942' : '#E9EDEF') 
                    : 'transparent',
                  opacity: pressed ? 0.7 : 1,
                },
              ]}
            >
              <Text style={[
                styles.filterChipText,
                { 
                  color: selectedFilter === 'candidate' 
                    ? (isDark ? '#FFFFFF' : '#000000') 
                    : (isDark ? '#8696A0' : '#667781'),
                  fontWeight: selectedFilter === 'candidate' ? '500' : '400',
                },
              ]}>
                Candidates
              </Text>
            </Pressable>
            <Pressable
              onPress={() => setSelectedFilter('placed')}
              style={({ pressed }) => [
                styles.filterChip,
                { 
                  backgroundColor: selectedFilter === 'placed' 
                    ? (isDark ? '#2A3942' : '#E9EDEF') 
                    : 'transparent',
                  opacity: pressed ? 0.7 : 1,
                },
              ]}
            >
              <Text style={[
                styles.filterChipText,
                { 
                  color: selectedFilter === 'placed' 
                    ? (isDark ? '#FFFFFF' : '#000000') 
                    : (isDark ? '#8696A0' : '#667781'),
                  fontWeight: selectedFilter === 'placed' ? '500' : '400',
                },
              ]}>
                Placed
              </Text>
            </Pressable>
          </>
        )}
            </View>
          </>
        }
      />

      {/* Options Modal */}
      <Modal
        visible={optionsModalVisible}
        transparent={true}
        animationType="none"
        onRequestClose={closeOptionsModal}
      >
        <Pressable 
          style={styles.modalOverlay}
          onPress={closeOptionsModal}
        >
          <Animated.View
            style={[
              styles.modalContent,
              dynamicStyles.modalContent,
              {
                transform: [{
                  translateY: slideAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [300, 0],
                  }),
                }],
              },
            ]}
          >
            <Pressable onPress={(e) => e.stopPropagation()}>
              <View style={[styles.modalHandle, dynamicStyles.modalHandle]} />
              <View style={styles.modalHeader}>
                <Text variant="titleMedium" style={[styles.modalTitle, { color: colors.text }]}>
                  {selectedEmployee ? `${selectedEmployee.first_name} ${selectedEmployee.last_name}` : 'Options'}
                </Text>
              </View>
              
              <View style={styles.modalOptions}>
                <Pressable
                  onPress={() => handleOptionPress('view')}
                  style={({ pressed }) => [
                    styles.modalOption,
                    { opacity: pressed ? 0.6 : 1 },
                  ]}
                >
                  <View style={[styles.modalOptionIcon, { backgroundColor: isDark ? 'rgba(96, 165, 250, 0.15)' : 'rgba(0, 122, 255, 0.1)' }]}>
                    <Icon name="eye-outline" size={22} color={isDark ? '#60A5FA' : '#007AFF'} />
                  </View>
                  <Text style={[styles.modalOptionText, { color: colors.text }]}>View Details</Text>
                  <Icon name="chevron-right" size={20} color={isDark ? '#9CA3AF' : '#6B7280'} />
                </Pressable>

                <Pressable
                  onPress={() => handleOptionPress('edit')}
                  style={({ pressed }) => [
                    styles.modalOption,
                    { opacity: pressed ? 0.6 : 1 },
                  ]}
                >
                  <View style={[styles.modalOptionIcon, { backgroundColor: isDark ? 'rgba(96, 165, 250, 0.15)' : 'rgba(0, 122, 255, 0.1)' }]}>
                    <Icon name="pencil-outline" size={22} color={isDark ? '#60A5FA' : '#007AFF'} />
                  </View>
                  <Text style={[styles.modalOptionText, { color: colors.text }]}>Edit Employee</Text>
                  <Icon name="chevron-right" size={20} color={isDark ? '#9CA3AF' : '#6B7280'} />
                </Pressable>

                {selectedEmployee?.phone && (
                  <Pressable
                    onPress={() => handleOptionPress('call')}
                    style={({ pressed }) => [
                      styles.modalOption,
                      { opacity: pressed ? 0.6 : 1 },
                    ]}
                  >
                    <View style={[styles.modalOptionIcon, { backgroundColor: isDark ? 'rgba(96, 165, 250, 0.15)' : 'rgba(0, 122, 255, 0.1)' }]}>
                      <Icon name="phone" size={22} color={isDark ? '#60A5FA' : '#007AFF'} />
                    </View>
                    <Text style={[styles.modalOptionText, { color: colors.text }]}>Call</Text>
                    <Icon name="chevron-right" size={20} color={isDark ? '#9CA3AF' : '#6B7280'} />
                  </Pressable>
                )}

                <View style={[styles.modalDivider, { backgroundColor: colors.border }]} />

                <Pressable
                  onPress={() => handleOptionPress('delete')}
                  style={({ pressed }) => [
                    styles.modalOption,
                    { opacity: pressed ? 0.6 : 1 },
                  ]}
                >
                  <View style={[styles.modalOptionIcon, { backgroundColor: 'rgba(255, 59, 48, 0.15)' }]}>
                    <Icon name="delete-outline" size={22} color="#FF3B30" />
                  </View>
                  <Text style={[styles.modalOptionText, { color: '#FF3B30' }]}>Delete Employee</Text>
                </Pressable>
              </View>

              <Pressable
                onPress={closeOptionsModal}
                style={({ pressed }) => [
                  styles.modalCancelButton,
                  { 
                    backgroundColor: isDark ? '#2A3942' : '#F0F2F5',
                    opacity: pressed ? 0.7 : 1,
                  },
                ]}
              >
                <Text style={[styles.modalCancelText, { color: isDark ? '#60A5FA' : '#007AFF' }]}>Cancel</Text>
              </Pressable>
            </Pressable>
          </Animated.View>
        </Pressable>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  list: {
    flex: 1,
  },
  listContent: {
    paddingTop: spacing.sm,
  },
  searchSection: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
    backgroundColor: 'transparent',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0F2F5',
    borderRadius: 8,
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
    borderWidth: 0,
    width: '100%',
    minHeight: 36,
  },
  searchIcon: {
    marginRight: spacing.xs,
  },
  inputWrapper: {
    flex: 1,
    position: 'relative',
    flexDirection: 'row',
    alignItems: 'center',
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    paddingVertical: 0,
    minHeight: 24,
    width: '100%',
    paddingRight: spacing.xs,
  },
  clearButton: {
    padding: spacing.xs / 2,
    marginLeft: spacing.xs,
  },
  filters: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    paddingBottom: spacing.sm,
    backgroundColor: 'transparent',
    flexWrap: 'wrap',
  },
  filterChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: 18,
    borderWidth: 0,
    backgroundColor: 'transparent',
  },
  filterChipText: {
    fontSize: 14,
    letterSpacing: -0.1,
  },
  employeeCard: {
    backgroundColor: 'transparent',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  employeeCardInner: {
    flex: 1,
  },
  employeeCardPressed: {
    backgroundColor: 'rgba(0, 0, 0, 0.05)',
  },
  employeeCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  employeeInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  avatar: {
    backgroundColor: '#007AFF',
  },
  employeeNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  employeeName: {
    fontSize: 17,
    fontWeight: '400',
    letterSpacing: -0.2,
  },
  employeeDesignation: {
    fontSize: 14,
    fontWeight: '400',
    marginTop: 2,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    marginLeft: spacing.md + 56 + spacing.md,
  },
  menuButton: {
    padding: spacing.xs,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xxl * 2,
    paddingHorizontal: spacing.xl,
    marginTop: spacing.xl,
  },
  emptyTitle: {
    marginTop: spacing.md,
    marginBottom: spacing.xs,
    fontWeight: '600',
  },
  emptyText: {
    textAlign: 'center',
    lineHeight: 22,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '80%',
  },
  modalHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
    marginTop: spacing.sm,
    marginBottom: spacing.md,
  },
  modalHeader: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    letterSpacing: -0.3,
  },
  modalOptions: {
    paddingHorizontal: spacing.md,
  },
  modalOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
    gap: spacing.md,
  },
  modalOptionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalOptionText: {
    flex: 1,
    fontSize: 16,
    fontWeight: '400',
  },
  modalDivider: {
    height: StyleSheet.hairlineWidth,
    marginVertical: spacing.xs,
    marginHorizontal: spacing.sm,
  },
  modalCancelButton: {
    marginHorizontal: spacing.md,
    marginTop: spacing.md,
    paddingVertical: spacing.md,
    borderRadius: 12,
    alignItems: 'center',
  },
  modalCancelText: {
    fontSize: 16,
    fontWeight: '600',
  },
});
