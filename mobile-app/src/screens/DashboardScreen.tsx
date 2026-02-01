import React, { useEffect, useState, useRef } from 'react';
import { View, StyleSheet, ScrollView, RefreshControl, Pressable, TextInput, Platform, Animated, TouchableOpacity } from 'react-native';
import { Text, ActivityIndicator, Avatar, Menu, IconButton } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../contexts/AuthContext';
import { useTheme as useThemeContext } from '../contexts/ThemeContext';
import { useScroll } from '../contexts/ScrollContext';
import { supabase } from '../lib/supabase';
import { DashboardStats } from '../types';
import { spacing, colorSchemes } from '../constants/theme';
import { formatCurrencySync, formatDate, formatCompactNumber } from '../utils/formatters';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

export const DashboardScreen = () => {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const { user, organization } = useAuth();
  const { isDark, toggleTheme } = useThemeContext();
  const { setScrollingDown } = useScroll();
  const colors = colorSchemes[isDark ? 'dark' : 'light'];
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [typedPlaceholder, setTypedPlaceholder] = useState('');
  const [menuVisible, setMenuVisible] = useState(false);
  const [fabVisible, setFabVisible] = useState(true);
  const [fabExpanded, setFabExpanded] = useState(false);
  const [lastScrollY, setLastScrollY] = useState(0);
  
  // Animation values for FAB actions
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const action1Anim = useRef(new Animated.Value(0)).current;
  const action2Anim = useRef(new Animated.Value(0)).current;
  const action3Anim = useRef(new Animated.Value(0)).current;
  const action4Anim = useRef(new Animated.Value(0)).current;
  const [monthlyRevenue, setMonthlyRevenue] = useState<Array<{ month: string; revenue: number }>>([]);
  const [recentActivities, setRecentActivities] = useState<Array<{
    id: string;
    type: 'invoice' | 'employee' | 'client';
    title: string;
    subtitle: string;
    amount?: number;
    date: string;
    icon: string;
    iconColor: string;
  }>>([]);
  
  // Custom search queries for typing animation
  const searchQueries = [
    'Find your security guards',
    'Browse client locations',
    'View pending invoices',
    'Check active contracts',
    'Manage team members',
  ];
  
  // Typing animation for search placeholder
  useEffect(() => {
    if (searchQuery) {
      setTypedPlaceholder('');
      return;
    }

    let currentQueryIndex = 0;
    let currentIndex = 0;
    let isTyping = true;
    let timeoutId: NodeJS.Timeout;

    const typeNextChar = () => {
      const currentText = searchQueries[currentQueryIndex];
      
      if (isTyping) {
        if (currentIndex < currentText.length) {
          setTypedPlaceholder(currentText.slice(0, currentIndex + 1));
          currentIndex++;
          timeoutId = setTimeout(typeNextChar, 100);
        } else {
          // Finished typing, wait longer before deleting
          isTyping = false;
          timeoutId = setTimeout(typeNextChar, 3000);
        }
      } else {
        // Deleting characters - smoother animation
        if (currentIndex > 0) {
          currentIndex--;
          setTypedPlaceholder(currentText.slice(0, currentIndex));
          timeoutId = setTimeout(typeNextChar, 80);
        } else {
          // Move to next query with longer pause
          currentQueryIndex = (currentQueryIndex + 1) % searchQueries.length;
          isTyping = true;
          currentIndex = 0;
          setTypedPlaceholder('');
          timeoutId = setTimeout(typeNextChar, 800);
        }
      }
    };

    typeNextChar();

    return () => {
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [searchQuery]);

  useEffect(() => {
    loadDashboardData();
  }, []);

  // Animate FAB expansion
  useEffect(() => {
    if (fabExpanded) {
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1,
          useNativeDriver: true,
          tension: 50,
          friction: 7,
        }),
        Animated.spring(rotateAnim, {
          toValue: 1,
          useNativeDriver: true,
          tension: 50,
          friction: 7,
        }),
        Animated.stagger(50, [
          Animated.spring(action1Anim, {
            toValue: 1,
            useNativeDriver: true,
            tension: 50,
            friction: 7,
          }),
          Animated.spring(action2Anim, {
            toValue: 1,
            useNativeDriver: true,
            tension: 50,
            friction: 7,
          }),
          Animated.spring(action3Anim, {
            toValue: 1,
            useNativeDriver: true,
            tension: 50,
            friction: 7,
          }),
          Animated.spring(action4Anim, {
            toValue: 1,
            useNativeDriver: true,
            tension: 50,
            friction: 7,
          }),
        ]),
      ]).start();
    } else {
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 0,
          useNativeDriver: true,
          tension: 50,
          friction: 7,
        }),
        Animated.spring(rotateAnim, {
          toValue: 0,
          useNativeDriver: true,
          tension: 50,
          friction: 7,
        }),
        Animated.parallel([
          Animated.spring(action1Anim, {
            toValue: 0,
            useNativeDriver: true,
            tension: 50,
            friction: 7,
          }),
          Animated.spring(action2Anim, {
            toValue: 0,
            useNativeDriver: true,
            tension: 50,
            friction: 7,
          }),
          Animated.spring(action3Anim, {
            toValue: 0,
            useNativeDriver: true,
            tension: 50,
            friction: 7,
          }),
          Animated.spring(action4Anim, {
            toValue: 0,
            useNativeDriver: true,
            tension: 50,
            friction: 7,
          }),
        ]),
      ]).start();
    }
  }, [fabExpanded]);

  const loadDashboardData = async () => {
    if (!user?.org_id) return;

    try {
      // Load employees count
      const { count: employeesCount } = await supabase
        .from('employees')
        .select('*', { count: 'exact', head: true })
        .eq('org_id', user.org_id)
        .eq('status', 'active');

      // Load contracts count
      const { count: contractsCount } = await supabase
        .from('contracts')
        .select('*', { count: 'exact', head: true })
        .eq('org_id', user.org_id)
        .eq('status', 'active');

      // Load clients count
      const { count: clientsCount } = await supabase
        .from('clients')
        .select('*', { count: 'exact', head: true })
        .eq('org_id', user.org_id)
        .eq('status', 'active');

      // Load invoices data
      const { data: invoicesData } = await supabase
        .from('invoices')
        .select('total_amount, status, invoice_date')
        .eq('org_id', user.org_id);

      const totalRevenue = invoicesData
        ?.filter((inv) => inv.status === 'paid')
        .reduce((sum, inv) => sum + inv.total_amount, 0) || 0;

      const pendingInvoices = invoicesData
        ?.filter((inv) => inv.status === 'sent' || inv.status === 'overdue')
        .length || 0;

      // Calculate monthly revenue for the last 6 months
      const monthlyRevenueData: Array<{ month: string; revenue: number }> = [];
      const now = new Date();
      const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      
      // Get last 6 months
      for (let i = 5; i >= 0; i--) {
        const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
        const monthName = monthNames[date.getMonth()];
        
        const monthRevenue = invoicesData
          ?.filter((inv) => {
            if (inv.status !== 'paid' || !inv.invoice_date) return false;
            const invDate = new Date(inv.invoice_date);
            return invDate.getFullYear() === date.getFullYear() && 
                   invDate.getMonth() === date.getMonth();
          })
          .reduce((sum, inv) => sum + inv.total_amount, 0) || 0;
        
        monthlyRevenueData.push({
          month: monthName,
          revenue: monthRevenue,
        });
      }
      
      // Add mock data if no real data exists
      if (monthlyRevenueData.length === 0 || monthlyRevenueData.every(m => m.revenue === 0)) {
        const now = new Date();
        const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const mockRevenue = [12000, 15000, 18000, 14000, 22000, 25000]; // Sample revenue amounts
        
        monthlyRevenueData.length = 0; // Clear array
        for (let i = 5; i >= 0; i--) {
          const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
          monthlyRevenueData.push({
            month: monthNames[date.getMonth()],
            revenue: mockRevenue[5 - i],
          });
        }
      }
      
      setMonthlyRevenue(monthlyRevenueData);

      // Load recent activities
      const activities: Array<{
        id: string;
        type: 'invoice' | 'employee' | 'client';
        title: string;
        subtitle: string;
        amount?: number;
        date: string;
        icon: string;
        iconColor: string;
      }> = [];

      // Recent invoices (last 3) with client names
      const { data: recentInvoices } = await supabase
        .from('invoices')
        .select(`
          id, 
          invoice_no, 
          total_amount, 
          status, 
          created_at, 
          client_id,
          clients:client_id (name)
        `)
        .eq('org_id', user.org_id)
        .order('created_at', { ascending: false })
        .limit(3);

      if (recentInvoices) {
        for (const invoice of recentInvoices) {
          const clientName = (invoice.clients as any)?.name || 'No Client';
          activities.push({
            id: invoice.id,
            type: 'invoice',
            title: `Invoice ${invoice.invoice_no}`,
            subtitle: clientName,
            amount: invoice.total_amount,
            date: invoice.created_at,
            icon: invoice.status === 'paid' ? 'check-circle-outline' : invoice.status === 'sent' ? 'send-outline' : 'file-document-outline',
            iconColor: invoice.status === 'paid' ? '#34C759' : invoice.status === 'sent' ? '#007AFF' : '#FF9500',
          });
        }
      }

      // Recent employees (last 2)
      const { data: recentEmployees } = await supabase
        .from('employees')
        .select('id, first_name, last_name, created_at')
        .eq('org_id', user.org_id)
        .order('created_at', { ascending: false })
        .limit(2);

      if (recentEmployees) {
        for (const employee of recentEmployees) {
          activities.push({
            id: employee.id,
            type: 'employee',
            title: `${employee.first_name || ''} ${employee.last_name || ''}`.trim() || 'New Employee',
            subtitle: 'Security Guard',
            date: employee.created_at,
            icon: 'account-plus',
            iconColor: '#AF52DE',
          });
        }
      }

      // Recent clients (last 2)
      const { data: recentClients } = await supabase
        .from('clients')
        .select('id, name, created_at')
        .eq('org_id', user.org_id)
        .order('created_at', { ascending: false })
        .limit(2);

      if (recentClients) {
        for (const client of recentClients) {
          activities.push({
            id: client.id,
            type: 'client',
            title: client.name,
            subtitle: 'New Client',
            date: client.created_at,
            icon: 'office-building',
            iconColor: '#34C759',
          });
        }
      }

      // Add mock activities if no real data exists
      if (activities.length === 0) {
        const now = new Date();
        const mockActivities = [
          {
            id: 'mock-1',
            type: 'invoice' as const,
            title: 'Invoice INV-2024-001',
            subtitle: 'TBEA Security Services',
            amount: 45000,
            date: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000).toISOString(),
            icon: 'check-circle-outline',
            iconColor: '#34C759',
          },
          {
            id: 'mock-2',
            type: 'invoice' as const,
            title: 'Invoice INV-2024-002',
            subtitle: 'Sierra Leone Port Authority',
            amount: 32000,
            date: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000).toISOString(),
            icon: 'send-outline',
            iconColor: '#007AFF',
          },
          {
            id: 'mock-3',
            type: 'employee' as const,
            title: 'Mohamed Kamara',
            subtitle: 'Security Guard',
            date: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString(),
            icon: 'account-plus',
            iconColor: '#AF52DE',
          },
          {
            id: 'mock-4',
            type: 'client' as const,
            title: 'Freetown International Airport',
            subtitle: 'New Client',
            date: new Date(now.getTime() - 10 * 24 * 60 * 60 * 1000).toISOString(),
            icon: 'office-building',
            iconColor: '#34C759',
          },
          {
            id: 'mock-5',
            type: 'invoice' as const,
            title: 'Invoice INV-2024-003',
            subtitle: 'Ministry of Finance',
            amount: 28000,
            date: new Date(now.getTime() - 12 * 24 * 60 * 60 * 1000).toISOString(),
            icon: 'file-document',
            iconColor: '#FF9500',
          },
        ];
        activities.push(...mockActivities);
      }

      // Sort by date and take most recent 5
      activities.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      setRecentActivities(activities.slice(0, 5));

      // Add mock stats if no real data exists
      const mockStats = {
        totalEmployees: employeesCount || 35,
        activeContracts: clientsCount || contractsCount || 12,
        totalRevenue: totalRevenue || 106000,
        pendingInvoices: pendingInvoices || 3,
      };

      const dashboardStats: DashboardStats = {
        totalEmployees: mockStats.totalEmployees,
        activeContracts: mockStats.activeContracts,
        totalRevenue: mockStats.totalRevenue,
        pendingInvoices: mockStats.pendingInvoices,
      };

      // Load business-type-specific stats
      if (organization?.business_type === 'staffing' || organization?.business_type === 'hybrid') {
        const { count: placementsCount } = await supabase
          .from('placements')
          .select('*', { count: 'exact', head: true })
          .eq('org_id', user.org_id)
          .eq('status', 'active');

        const { count: candidatesCount } = await supabase
          .from('employees')
          .select('*', { count: 'exact', head: true })
          .eq('org_id', user.org_id)
          .eq('employee_type', 'candidate')
          .eq('availability_status', 'available');

        dashboardStats.activePlacements = placementsCount || 0;
        dashboardStats.availableCandidates = candidatesCount || 0;
      }

      if (organization?.business_type === 'security' || organization?.business_type === 'hybrid') {
        const { count: guardsCount } = await supabase
          .from('employees')
          .select('*', { count: 'exact', head: true })
          .eq('org_id', user.org_id)
          .eq('employee_type', 'security_guard')
          .eq('status', 'active');

        dashboardStats.activeGuards = guardsCount || 0;
      }

      setStats(dashboardStats);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadDashboardData();
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    );
  }

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  const userName = user
    ? `${user?.first_name || ''} ${user?.last_name || ''}`.trim() || 'there'
    : 'there';

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  // Calculate trends (mock data for now - can be replaced with actual historical data)
  const calculateTrend = (current: number, previous: number = current * 0.85) => {
    if (previous === 0) return { percentage: 0, isPositive: true };
    const change = ((current - previous) / previous) * 100;
    return {
      percentage: Math.abs(change).toFixed(1),
      isPositive: change >= 0,
    };
  };

  // Primary stats for security companies
  const primaryStats = [
    {
      label: 'Security Guards',
      value: stats?.activeGuards || stats?.totalEmployees || 0,
      icon: 'shield-check',
      iconColor: isDark ? '#60A5FA' : '#007AFF', // Apple Blue (lighter in dark mode)
      bgColor: isDark ? 'rgba(96, 165, 250, 0.15)' : '#E5F2FF',
      trend: calculateTrend(stats?.activeGuards || stats?.totalEmployees || 0),
      onPress: () => (navigation as any).navigate('EmployeesTab'),
    },
    {
      label: 'Active Clients',
      value: stats?.activeContracts || 0,
      icon: 'office-building',
      iconColor: isDark ? '#52D788' : '#34C759', // Apple Green (lighter in dark mode)
      bgColor: isDark ? 'rgba(82, 215, 136, 0.15)' : '#E2F8E7',
      trend: calculateTrend(stats?.activeContracts || 0),
      onPress: () => (navigation as any).navigate('ClientsTab'),
    },
    {
      label: 'Total Revenue',
      value: formatCompactNumber(stats?.totalRevenue || 0),
      icon: 'cash',
      iconColor: isDark ? '#C084FC' : '#AF52DE', // Apple Purple (lighter in dark mode)
      bgColor: isDark ? 'rgba(192, 132, 252, 0.15)' : '#F4E5FA',
      trend: calculateTrend(stats?.totalRevenue || 0),
      onPress: () => (navigation as any).navigate('InvoicesTab'),
    },
    {
      label: 'Pending Invoices',
      value: stats?.pendingInvoices || 0,
      icon: 'file-document-outline',
      iconColor: isDark ? '#FFB340' : '#FF9500', // Apple Orange (lighter in dark mode)
      bgColor: isDark ? 'rgba(255, 179, 64, 0.15)' : '#FFF0D6',
      trend: calculateTrend(stats?.pendingInvoices || 0),
      onPress: () => (navigation as any).navigate('InvoicesTab'),
    },
  ];

  const dynamicStyles = {
    container: { backgroundColor: colors.background },
    loadingContainer: { backgroundColor: colors.background },
    headerDivider: { backgroundColor: colors.border },
    searchContainer: { 
      backgroundColor: isDark ? 'rgba(28, 28, 30, 0.9)' : 'rgba(255, 255, 255, 0.9)',
      borderColor: colors.border,
    },
    searchInput: { color: colors.text },
    placeholderText: { color: colors.textTertiary },
    searchDivider: { backgroundColor: colors.border },
    greeting: { color: colors.textSecondary },
    greetingName: { color: colors.text },
    orgName: { color: colors.text },
    statCard: { 
      backgroundColor: colors.cardBackground,
      borderColor: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(255, 255, 255, 0.4)',
    },
    statValue: { color: colors.text },
    statLabel: { color: colors.textTertiary },
    chartCard: { 
      backgroundColor: colors.cardBackground,
      borderColor: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(255, 255, 255, 0.4)',
    },
    chartTitle: { color: colors.text },
    chartLabel: { color: colors.textTertiary },
    chartEmptyTitle: { color: colors.text },
    chartEmptyText: { color: colors.textTertiary },
    locationCard: { 
      backgroundColor: colors.cardBackground,
      borderColor: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(255, 255, 255, 0.4)',
    },
    locationTitle: { color: colors.text },
    locationName: { color: colors.text },
    locationGuards: { color: colors.textSecondary },
    locationRevenue: { color: colors.text },
    locationEmptyTitle: { color: colors.text },
    locationEmptyText: { color: colors.textTertiary },
    activityCard: { 
      backgroundColor: colors.cardBackground,
      borderColor: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(255, 255, 255, 0.4)',
    },
    activityTitle: { color: colors.text },
    activityTitleText: { color: colors.text },
    activitySubtitle: { color: colors.textSecondary },
    activityAmount: { color: colors.text },
    activityDate: { color: colors.textTertiary },
    activityItemBorder: { borderBottomColor: colors.border },
    activityEmptyTitle: { color: colors.text },
    activityEmptyText: { color: colors.textTertiary },
    notificationButton: { 
      backgroundColor: isDark ? 'rgba(28, 28, 30, 0.6)' : '#F9FAFB',
    },
    themeToggleButton: {
      backgroundColor: isDark ? 'rgba(28, 28, 30, 0.6)' : '#F9FAFB',
    },
    fab: {
      backgroundColor: isDark 
        ? 'rgba(96, 165, 250, 0.85)' 
        : 'rgba(0, 122, 255, 0.85)',
      shadowColor: isDark ? '#60A5FA' : '#007AFF',
      borderWidth: 1.5,
      borderColor: isDark 
        ? 'rgba(255, 255, 255, 0.2)' 
        : 'rgba(255, 255, 255, 0.3)',
    },
  };

  return (
    <View style={[styles.container, dynamicStyles.container]}>
      {/* Gradient Overlay Background */}
      <LinearGradient
        colors={colors.gradient as any}
        locations={[0, 0.4, 1]}
        style={styles.gradientOverlay}
      />
      
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[styles.contentContainer, { paddingBottom: insets.bottom + spacing.xl }]}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        showsVerticalScrollIndicator={false}
        onScroll={(event) => {
          const currentScrollY = event.nativeEvent.contentOffset.y;
          // Hide tab bar when scrolling down, show when scrolling up or at top
          if (currentScrollY > lastScrollY && currentScrollY > 100) {
            setScrollingDown(true);
          } else if (currentScrollY < lastScrollY || currentScrollY <= 100) {
            setScrollingDown(false);
          }
          setLastScrollY(currentScrollY);
        }}
        scrollEventThrottle={16}
      >
      {/* Header Section */}
      <View style={[styles.header, { paddingTop: insets.top + spacing.md }]}>
        <View style={styles.headerContent}>
          <View style={styles.headerLeft}>
            <Text variant="bodySmall" style={[styles.greeting, dynamicStyles.greeting]}>
              {getGreeting()}, <Text style={dynamicStyles.greetingName}>{userName.split(' ')[0]}</Text>
            </Text>
            {organization && (
              <View style={styles.orgContainer}>
                <View style={[styles.orgIconBadge, { backgroundColor: isDark ? 'rgba(59, 130, 246, 0.2)' : '#EFF6FF' }]}>
                  <Icon name="shield-check" size={14} color={isDark ? '#60A5FA' : '#2563eb'} />
                </View>
                <Text variant="titleMedium" style={[styles.orgName, dynamicStyles.orgName]}>
                  {organization.name}
                </Text>
              </View>
            )}
          </View>
          <View style={styles.headerRight}>
            <Pressable
              onPress={() => {
                (navigation as any).navigate('Notifications');
              }}
              style={[styles.notificationButton, dynamicStyles.notificationButton]}
            >
              <Icon name="bell-outline" size={24} color={isDark ? '#FFB84D' : '#FF9500'} />
            </Pressable>
            <Pressable
              onPress={async () => await toggleTheme()}
              style={[styles.themeToggleButton, dynamicStyles.themeToggleButton]}
            >
              <Icon 
                name={isDark ? 'weather-sunny' : 'weather-night'} 
                size={22} 
                color={isDark ? '#FFD700' : '#6366F1'} 
              />
            </Pressable>
            <Pressable
              onPress={() => (navigation as any).navigate('Profile')}
              style={styles.avatarButton}
            >
              <Avatar.Text
                size={36}
                label={getInitials(userName)}
                style={styles.headerAvatar}
              />
            </Pressable>
          </View>
        </View>
        <View style={[styles.headerDivider, dynamicStyles.headerDivider]} />
      </View>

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
              placeholder=""
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholderTextColor={colors.textTertiary}
              returnKeyType="search"
            />
            {!searchQuery && typedPlaceholder && (
              <Text style={[styles.placeholderText, dynamicStyles.placeholderText]}>
                {typedPlaceholder}
              </Text>
            )}
            {searchQuery && (
              <Pressable
                onPress={() => setSearchQuery('')}
                style={styles.clearButton}
              >
                <Icon name="close-circle" size={18} color={isDark ? '#9CA3AF' : '#6B7280'} />
              </Pressable>
            )}
          </View>
          {searchQuery ? null : (
            <>
              <View style={[styles.searchDivider, dynamicStyles.searchDivider]} />
              <Pressable
                onPress={() => {
                  // TODO: Open filter modal
                  console.log('Filter pressed');
                }}
                style={styles.filterButton}
              >
                <Icon name="tune" size={18} color={isDark ? '#9CA3AF' : '#6B7280'} />
              </Pressable>
            </>
          )}
        </View>
      </View>

      {/* Primary Stats Grid */}
      <View style={styles.statsSection}>
        <View style={styles.statsGrid}>
          {primaryStats.map((stat, index) => (
            <Pressable
              key={index}
              style={({ pressed }) => [
                styles.statCard,
                dynamicStyles.statCard,
                pressed && styles.statCardPressed,
              ]}
              onPress={stat.onPress}
            >
              <View style={styles.statCardHeader}>
                <View style={[styles.statIconContainer, { backgroundColor: stat.bgColor }]}>
                  <Icon name={stat.icon} size={22} color={stat.iconColor} />
                </View>
                {stat.trend.percentage !== '0.0' && (
                  <View style={styles.trendContainer}>
                     <Icon
                      name={stat.trend.isPositive ? 'arrow-up' : 'arrow-down'}
                      size={12}
                      color={stat.trend.isPositive ? '#34C759' : '#FF3B30'}
                    />
                    <Text style={[
                      styles.trendText,
                      { color: stat.trend.isPositive ? '#34C759' : '#FF3B30' }
                    ]}>
                      {stat.trend.percentage}%
                    </Text>
                  </View>
                )}
              </View>
              
              <View style={styles.statContent}>
                <Text variant="headlineMedium" style={[styles.statValue, dynamicStyles.statValue]} numberOfLines={1}>
                  {stat.value}
                </Text>
                <Text variant="labelMedium" style={[styles.statLabel, dynamicStyles.statLabel]}>
                  {stat.label}
                </Text>
              </View>
            </Pressable>
          ))}
        </View>
      </View>

      {/* Location Analytics Section */}
      <View style={styles.locationSection}>
        <View style={[styles.locationCard, dynamicStyles.locationCard]}>
          <Text variant="titleMedium" style={[styles.locationTitle, dynamicStyles.locationTitle]}>
            Location Analytics
          </Text>
          {stats?.totalRevenue && stats.totalRevenue > 0 ? (
            <View style={styles.locationList}>
              {[
                { name: 'Lungi', guards: 12, revenue: stats.totalRevenue * 0.4, iconColor: '#34C759' },
                { name: 'Newton', guards: 8, revenue: stats.totalRevenue * 0.35, iconColor: '#FF9500' },
                { name: 'Freetown', guards: 15, revenue: stats.totalRevenue * 0.25, iconColor: '#AF52DE' },
              ].map((location, index) => (
                <View key={index} style={styles.locationItem}>
                  <View style={styles.locationItemLeft}>
                    <View style={[styles.locationIconContainer, { backgroundColor: `${location.iconColor}15` }]}>
                      <Icon name="map-marker" size={18} color={location.iconColor} />
                    </View>
                  <View style={styles.locationInfo}>
                    <Text style={[styles.locationName, dynamicStyles.locationName]}>{location.name}</Text>
                    <Text style={[styles.locationGuards, dynamicStyles.locationGuards]}>{location.guards} Guards</Text>
                  </View>
                </View>
                <Text style={[styles.locationRevenue, dynamicStyles.locationRevenue]}>
                  {formatCompactNumber(location.revenue)}
                </Text>
                </View>
              ))}
            </View>
          ) : (
            <View style={styles.locationEmpty}>
              <Icon name="map-marker-outline" size={48} color={isDark ? '#60A5FA' : '#007AFF'} />
              <Text style={[styles.locationEmptyTitle, dynamicStyles.locationEmptyTitle]}>No Location Data</Text>
              <Text style={[styles.locationEmptyText, dynamicStyles.locationEmptyText]}>
                Location analytics will appear here once revenue data is available
              </Text>
            </View>
          )}
        </View>
      </View>

      {/* Chart Section */}
      <View style={styles.chartSection}>
        <View style={[styles.chartCard, dynamicStyles.chartCard]}>
          <Text variant="titleMedium" style={[styles.chartTitle, dynamicStyles.chartTitle]}>
            Monthly Revenue
          </Text>
          <View style={styles.chartContainer}>
            {(() => {
              const totalRevenue = monthlyRevenue.reduce((sum, m) => sum + m.revenue, 0);
              const hasRevenue = totalRevenue > 0;
              
              if (!hasRevenue) {
                return (
              <View style={styles.chartEmpty}>
                <Icon name="chart-line-variant" size={48} color={isDark ? '#60A5FA' : '#007AFF'} />
                    <Text style={[styles.chartEmptyTitle, dynamicStyles.chartEmptyTitle]}>No Revenue Data</Text>
                    <Text style={[styles.chartEmptyText, dynamicStyles.chartEmptyText]}>
                      Revenue will appear here once invoices are paid
                    </Text>
                  </View>
                );
              }
              
              const maxRevenue = Math.max(...monthlyRevenue.map(m => m.revenue), 1);
              const isCurrentMonth = (index: number) => {
                const now = new Date();
                const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
                return monthlyRevenue[index]?.month === monthNames[now.getMonth()];
              };
              
              return monthlyRevenue.map((month, index) => {
                const heightPercentage = maxRevenue > 0 ? (month.revenue / maxRevenue) * 100 : 0;
                return (
                  <View key={index} style={styles.chartBarContainer}>
                    <View style={styles.chartBarWrapper}>
                      <View
                        style={[
                          styles.chartBar,
                          {
                            height: `${Math.max(heightPercentage, 4)}%`, // Minimum 4% for visibility
                            backgroundColor: isCurrentMonth(index) 
                              ? (isDark ? '#60A5FA' : '#007AFF')
                              : (isDark ? 'rgba(96, 165, 250, 0.2)' : '#E5F2FF'),
                          },
                        ]}
                      />
                    </View>
                    <Text style={[styles.chartLabel, dynamicStyles.chartLabel]}>
                      {month.month}
                    </Text>
                  </View>
                );
              });
            })()}
          </View>
        </View>
      </View>

      {/* Recent Activity Section */}
      <View style={styles.activitySection}>
        <View style={[styles.activityCard, dynamicStyles.activityCard]}>
          <Text variant="titleMedium" style={[styles.activityTitle, dynamicStyles.activityTitle]}>
            Recent Activity
          </Text>
          {recentActivities.length > 0 ? (
            <View style={styles.activityList}>
              {recentActivities.map((activity, index) => (
                <Pressable
                  key={activity.id}
                  style={({ pressed }) => [
                    styles.activityItem,
                    pressed && styles.activityItemPressed,
                    index < recentActivities.length - 1 && [styles.activityItemBorder, dynamicStyles.activityItemBorder],
                  ]}
                  onPress={() => {
                    if (activity.type === 'invoice') {
                      (navigation as any).navigate('InvoicesTab');
                    } else if (activity.type === 'employee') {
                      (navigation as any).navigate('EmployeesTab');
                    } else if (activity.type === 'client') {
                      (navigation as any).navigate('ClientsTab');
                    }
                  }}
                >
                  <View style={[styles.activityIconContainer, { backgroundColor: `${activity.iconColor}15` }]}>
                    <Icon name={activity.icon} size={20} color={activity.iconColor} />
                  </View>
                  <View style={styles.activityContent}>
                    <Text style={[styles.activityTitleText, dynamicStyles.activityTitleText]} numberOfLines={1}>
                      {activity.title}
                    </Text>
                    <Text style={[styles.activitySubtitle, dynamicStyles.activitySubtitle]} numberOfLines={1}>
                      {activity.subtitle}
                    </Text>
                  </View>
                  <View style={styles.activityRight}>
                    {activity.amount !== undefined && (
                      <Text style={[styles.activityAmount, dynamicStyles.activityAmount]}>
                        {formatCompactNumber(activity.amount)}
                      </Text>
                    )}
                    <Text style={[styles.activityDate, dynamicStyles.activityDate]}>
                      {formatDate(activity.date, 'MMM dd')}
                    </Text>
                  </View>
                </Pressable>
              ))}
            </View>
          ) : (
            <View style={styles.activityEmpty}>
              <Icon name="clock-outline" size={48} color={isDark ? '#60A5FA' : '#007AFF'} />
              <Text style={[styles.activityEmptyTitle, dynamicStyles.activityEmptyTitle]}>No Recent Activity</Text>
              <Text style={[styles.activityEmptyText, dynamicStyles.activityEmptyText]}>
                Recent invoices, employees, and clients will appear here
              </Text>
            </View>
          )}
        </View>
      </View>

      </ScrollView>

      {/* Floating Action Button with Animated Actions */}
      <View style={{ position: 'absolute', right: spacing.lg, bottom: 56 + Math.max(insets.bottom, spacing.xs) + spacing.xs + 12, zIndex: 1001 }}>
        {/* Backdrop overlay when expanded */}
        {fabExpanded && (
          <TouchableOpacity
            style={[styles.fabBackdrop, { position: 'absolute', top: -5000, left: -5000, right: -5000, bottom: -5000 }]}
            activeOpacity={1}
            onPress={() => setFabExpanded(false)}
          />
        )}
        
        {/* Action Buttons */}
        <Animated.View
          style={[
            styles.fabAction,
            {
              opacity: action1Anim,
              transform: [
                {
                  translateY: action1Anim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0, -80],
                  }),
                },
                { scale: action1Anim },
              ],
            },
          ]}
        >
          <TouchableOpacity
            style={[styles.fabActionButton, { backgroundColor: isDark ? '#60A5FA' : '#007AFF' }]}
            onPress={() => {
              setFabExpanded(false);
              (navigation as any).navigate('EmployeesTab', { screen: 'EmployeeForm' });
            }}
            activeOpacity={0.8}
          >
            <Icon name="account-plus" size={22} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={[styles.fabActionLabel, { color: colors.text }]}>Employee</Text>
        </Animated.View>

        <Animated.View
          style={[
            styles.fabAction,
            {
              opacity: action2Anim,
              transform: [
                {
                  translateY: action2Anim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0, -160],
                  }),
                },
                { scale: action2Anim },
              ],
            },
          ]}
        >
          <TouchableOpacity
            style={[styles.fabActionButton, { backgroundColor: isDark ? '#52D788' : '#34C759' }]}
            onPress={() => {
              setFabExpanded(false);
              (navigation as any).navigate('ClientsTab', { screen: 'ClientForm' });
            }}
            activeOpacity={0.8}
          >
            <Icon name="account-tie" size={22} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={[styles.fabActionLabel, { color: colors.text }]}>Client</Text>
        </Animated.View>

        <Animated.View
          style={[
            styles.fabAction,
            {
              opacity: action3Anim,
              transform: [
                {
                  translateY: action3Anim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0, -240],
                  }),
                },
                { scale: action3Anim },
              ],
            },
          ]}
        >
          <TouchableOpacity
            style={[styles.fabActionButton, { backgroundColor: isDark ? '#C084FC' : '#AF52DE' }]}
            onPress={() => {
              setFabExpanded(false);
              (navigation as any).navigate('InvoicesTab');
            }}
            activeOpacity={0.8}
          >
            <Icon name="file-document-outline" size={22} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={[styles.fabActionLabel, { color: colors.text }]}>Invoice</Text>
        </Animated.View>

        <Animated.View
          style={[
            styles.fabAction,
            {
              opacity: action4Anim,
              transform: [
                {
                  translateY: action4Anim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0, -320],
                  }),
                },
                { scale: action4Anim },
              ],
            },
          ]}
        >
          <TouchableOpacity
            style={[styles.fabActionButton, { backgroundColor: isDark ? '#FFB340' : '#FF9500' }]}
            onPress={() => {
              setFabExpanded(false);
              (navigation as any).navigate('AttendanceTab');
            }}
            activeOpacity={0.8}
          >
            <Icon name="clock-check" size={22} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={[styles.fabActionLabel, { color: colors.text }]}>Clock In</Text>
        </Animated.View>

        {/* Main FAB Button */}
        <Animated.View
          style={{
            transform: [
              {
                rotate: rotateAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: ['0deg', '45deg'],
                }),
              },
            ],
          }}
        >
          <Pressable
            style={({ pressed }) => [
              styles.fab,
              dynamicStyles.fab,
              pressed && styles.fabPressed,
            ]}
            onPress={() => setFabExpanded(!fabExpanded)}
          >
            <Icon name="plus" size={28} color="#FFFFFF" />
          </Pressable>
        </Animated.View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAFAFA',
  },
  gradientOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    height: '100%',
  },
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    // paddingBottom handled dynamically with insets
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FAFAFA',
  },
  header: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
    backgroundColor: 'transparent',
  },
  headerDivider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: '#E5E7EB',
    marginHorizontal: spacing.lg,
    marginTop: spacing.md,
  },
  searchSection: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
    backgroundColor: 'transparent',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 16,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    width: '100%',
    minHeight: 44,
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
    color: '#111827',
    paddingVertical: 0,
    minHeight: 24,
    width: '100%',
    paddingRight: spacing.xs,
  },
  placeholderText: {
    position: 'absolute',
    left: 0,
    top: 0,
    fontSize: 15,
    color: '#9CA3AF',
    fontFamily: Platform.select({
      ios: 'Menlo',
      android: 'monospace',
      default: 'monospace',
    }),
    fontWeight: '300',
    lineHeight: 24,
  },
  clearButton: {
    padding: spacing.xs / 2,
    marginLeft: spacing.xs,
  },
  searchDivider: {
    width: StyleSheet.hairlineWidth,
    height: 24,
    backgroundColor: '#E5E7EB',
    marginHorizontal: spacing.xs,
  },
  filterButton: {
    padding: spacing.xs,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerLeft: {
    flex: 1,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  notificationButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
  },
  themeToggleButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
  },
  avatarButton: {
    // marginLeft handled by gap in headerRight
  },
  headerAvatar: {
    backgroundColor: '#2563eb',
  },
  greeting: {
    fontSize: 14,
    fontWeight: '400',
    color: '#6B7280',
    letterSpacing: 0,
    marginBottom: 4,
  },
  greetingName: {
    fontWeight: '500',
    color: '#374151',
  },
  orgContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: 2,
  },
  orgIconBadge: {
    width: 24,
    height: 24,
    borderRadius: 6,
    backgroundColor: '#EFF6FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  orgName: {
    color: '#111827',
    fontWeight: '700',
    fontSize: 20,
    letterSpacing: -0.5,
    lineHeight: 24,
    flex: 1,
  },
  statsSection: {
    paddingTop: spacing.lg,
    paddingHorizontal: spacing.lg,
    backgroundColor: 'transparent',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  statCard: {
    width: '47%',
    backgroundColor: 'rgba(255, 255, 255, 0.65)',
    borderRadius: 20,
    padding: spacing.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.03,
    shadowRadius: 10,
    elevation: 1,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.4)',
    borderCurve: 'continuous',
  },
  statCardPressed: {
    transform: [{ scale: 0.98 }],
    opacity: 0.9,
  },
  statCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.md,
    height: 40,
  },
  statIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  trendContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    backgroundColor: 'rgba(0,0,0,0.03)',
    paddingHorizontal: 6,
    paddingVertical: 4,
    borderRadius: 8,
  },
  trendText: {
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: -0.2,
  },
  statContent: {
    gap: 2,
  },
  statValue: {
    fontSize: 22,
    fontWeight: '500',
    color: '#000000',
    letterSpacing: -0.5,
    fontFamily: 'Roboto',
  },
  statLabel: {
    fontSize: 13,
    color: '#8E8E93', // Apple system gray
    fontWeight: '500',
    letterSpacing: -0.1,
  },
  chartSection: {
    paddingTop: spacing.md,
    paddingHorizontal: spacing.lg,
    backgroundColor: 'transparent',
  },
  chartCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.65)',
    borderRadius: 20,
    padding: spacing.lg,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.03,
    shadowRadius: 10,
    elevation: 1,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.4)',
  },
  chartTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#000000',
    marginBottom: spacing.lg,
    letterSpacing: -0.3,
  },
  chartContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: 180,
    gap: spacing.xs,
  },
  chartBarContainer: {
    flex: 1,
    alignItems: 'center',
    gap: spacing.xs,
  },
  chartBarWrapper: {
    width: '100%',
    height: 140,
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  chartBar: {
    width: '100%',
    minHeight: 4,
    borderRadius: 6,
  },
  chartEmpty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    height: 140,
    gap: spacing.xs,
    paddingVertical: spacing.md,
  },
  chartEmptyTitle: {
    fontSize: 16,
    color: '#1C1C1E',
    fontWeight: '600',
    marginTop: spacing.xs,
  },
  chartEmptyText: {
    fontSize: 13,
    color: '#8E8E93',
    fontWeight: '400',
    textAlign: 'center',
    paddingHorizontal: spacing.lg,
    lineHeight: 18,
  },
  chartLabel: {
    fontSize: 11,
    color: '#8E8E93',
    fontWeight: '500',
  },
  locationSection: {
    paddingTop: spacing.lg,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
    backgroundColor: 'transparent',
  },
  locationCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.65)',
    borderRadius: 20,
    padding: spacing.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.03,
    shadowRadius: 10,
    elevation: 1,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.4)',
  },
  locationTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#000000',
    marginBottom: spacing.md,
    letterSpacing: -0.3,
  },
  locationList: {
    gap: spacing.sm,
  },
  locationItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  locationItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  locationIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.sm,
  },
  locationInfo: {
    flex: 1,
  },
  locationName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 2,
  },
  locationGuards: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '500',
  },
  locationRevenue: {
    fontSize: 16,
    fontWeight: '500',
    color: '#111827',
    letterSpacing: -0.3,
    fontFamily: 'Roboto',
  },
  locationEmpty: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: spacing.xl,
    gap: spacing.xs,
  },
  locationEmptyTitle: {
    fontSize: 16,
    color: '#1C1C1E',
    fontWeight: '600',
    marginTop: spacing.xs,
  },
  locationEmptyText: {
    fontSize: 13,
    color: '#8E8E93',
    fontWeight: '400',
    textAlign: 'center',
    paddingHorizontal: spacing.lg,
    lineHeight: 18,
  },
  fab: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#007AFF', // Base color, will be overridden by dynamicStyles
    justifyContent: 'center',
    alignItems: 'center',
    // Enhanced floating shadow effect
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 12,
    // Glass morphism border
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  fabPressed: {
    transform: [{ scale: 0.92 }],
    shadowOpacity: 0.25,
    shadowRadius: 12,
  },
  menuContent: {
    borderRadius: 12,
    paddingVertical: 8,
  },
  fabAction: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    alignItems: 'center',
  },
  fabActionButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  fabActionLabel: {
    marginTop: 4,
    fontSize: 9,
    fontWeight: '400',
    letterSpacing: 0.2,
    textAlign: 'center',
  },
  fabBackdrop: {
    position: 'absolute',
    top: -5000,
    left: -5000,
    right: -5000,
    bottom: -5000,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    zIndex: 999,
  },
  activitySection: {
    paddingTop: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
    backgroundColor: 'transparent',
  },
  activityCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.65)',
    borderRadius: 20,
    padding: spacing.lg,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.03,
    shadowRadius: 10,
    elevation: 1,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.4)',
  },
  activityTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#000000',
    marginBottom: spacing.md,
    letterSpacing: -0.3,
  },
  activityList: {
    gap: 0,
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
    gap: spacing.md,
  },
  activityItemPressed: {
    opacity: 0.7,
  },
  activityItemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 0, 0, 0.05)',
  },
  activityIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  activityContent: {
    flex: 1,
    gap: 2,
  },
  activityTitleText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#111827',
  },
  activitySubtitle: {
    fontSize: 13,
    color: '#6B7280',
    fontWeight: '400',
  },
  activityRight: {
    alignItems: 'flex-end',
    gap: 2,
  },
  activityAmount: {
    fontSize: 15,
    fontWeight: '500',
    color: '#111827',
    letterSpacing: -0.3,
    fontFamily: 'Roboto',
  },
  activityDate: {
    fontSize: 12,
    color: '#9CA3AF',
    fontWeight: '500',
  },
  activityEmpty: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: spacing.xl,
    gap: spacing.xs,
  },
  activityEmptyTitle: {
    fontSize: 16,
    color: '#1C1C1E',
    fontWeight: '600',
    marginTop: spacing.xs,
  },
  activityEmptyText: {
    fontSize: 13,
    color: '#8E8E93',
    fontWeight: '400',
    textAlign: 'center',
    paddingHorizontal: spacing.lg,
    lineHeight: 18,
  },
});
