import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, RefreshControl, Pressable } from 'react-native';
import { Text, ActivityIndicator } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../contexts/AuthContext';
import { useTheme as useThemeContext } from '../contexts/ThemeContext';
import { spacing, colorSchemes } from '../constants/theme';
import { formatDate } from '../utils/formatters';
import { ScreenHeader } from '../components/ScreenHeader';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

interface Notification {
  id: string;
  type: 'invoice' | 'employee' | 'client' | 'attendance' | 'system';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  icon: string;
  iconColor: string;
}

export const NotificationsScreen = () => {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { isDark } = useThemeContext();
  const colors = colorSchemes[isDark ? 'dark' : 'light'];
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  useEffect(() => {
    loadNotifications();
  }, []);

  const loadNotifications = async () => {
    try {
      // TODO: Fetch from Supabase notifications table when available
      // For now, using mock data
      const mockNotifications: Notification[] = [
        {
          id: '1',
          type: 'invoice',
          title: 'Invoice Paid',
          message: 'Invoice #INV-2024-001 has been paid',
          timestamp: new Date().toISOString(),
          read: false,
          icon: 'check-circle',
          iconColor: '#34C759',
        },
        {
          id: '2',
          type: 'employee',
          title: 'New Employee Added',
          message: 'John Doe has been added to your team',
          timestamp: new Date(Date.now() - 3600000).toISOString(),
          read: false,
          icon: 'account-plus',
          iconColor: '#007AFF',
        },
        {
          id: '3',
          type: 'client',
          title: 'Contract Renewal',
          message: 'Contract with ABC Corp expires in 7 days',
          timestamp: new Date(Date.now() - 7200000).toISOString(),
          read: true,
          icon: 'file-document',
          iconColor: '#FF9500',
        },
        {
          id: '4',
          type: 'attendance',
          title: 'Check-in Reminder',
          message: 'Don\'t forget to check in for today',
          timestamp: new Date(Date.now() - 86400000).toISOString(),
          read: true,
          icon: 'clock-check',
          iconColor: '#AF52DE',
        },
      ];

      setNotifications(mockNotifications);
    } catch (error) {
      console.error('Error loading notifications:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadNotifications();
  };

  const markAsRead = (id: string) => {
    setNotifications(notifications.map(n => 
      n.id === id ? { ...n, read: true } : n
    ));
  };

  const markAllAsRead = () => {
    setNotifications(notifications.map(n => ({ ...n, read: true })));
  };

  const unreadCount = notifications.filter(n => !n.read).length;
  const filteredNotifications = filter === 'unread' 
    ? notifications.filter(n => !n.read)
    : notifications;

  const dynamicStyles = {
    container: { backgroundColor: colors.background },
    notificationCard: { 
      backgroundColor: colors.cardBackground,
      borderColor: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(255, 255, 255, 0.4)',
    },
    notificationTitle: { color: colors.text },
    notificationMessage: { color: colors.textSecondary },
    notificationTime: { color: colors.textTertiary },
    emptyTitle: { color: colors.text },
    emptyText: { color: colors.textTertiary },
    unreadDot: { backgroundColor: isDark ? '#60A5FA' : '#007AFF' },
  };

  if (loading) {
    return (
      <View style={[styles.container, dynamicStyles.container]}>
        <LinearGradient
          colors={colors.gradient as any}
          locations={[0, 0.4, 1]}
          style={styles.gradientOverlay}
        />
        <View style={[styles.loadingContainer, { paddingTop: insets.top }]}>
          <ActivityIndicator size="large" color={isDark ? '#60A5FA' : '#007AFF'} />
        </View>
      </View>
    );
  }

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
      >
        {/* Header Section */}
        <ScreenHeader
          title="Notifications"
          showBack={true}
          rightAction={
            unreadCount > 0
              ? {
                  label: 'Mark all read',
                  onPress: markAllAsRead,
                }
              : undefined
          }
        />

        {/* Filters */}
        <View style={styles.filters}>
          <Pressable
            onPress={() => setFilter('all')}
            style={({ pressed }) => [
              styles.filterChip,
              { 
                backgroundColor: filter === 'all' 
                  ? (isDark ? 'rgba(96, 165, 250, 0.2)' : 'rgba(0, 122, 255, 0.1)') 
                  : colors.cardBackground,
                opacity: pressed ? 0.7 : 1,
              },
            ]}
          >
            <Text style={[
              styles.filterChipText,
              { color: filter === 'all' ? (isDark ? '#60A5FA' : '#007AFF') : colors.text },
            ]}>
              All
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setFilter('unread')}
            style={({ pressed }) => [
              styles.filterChip,
              { 
                backgroundColor: filter === 'unread' 
                  ? (isDark ? 'rgba(96, 165, 250, 0.2)' : 'rgba(0, 122, 255, 0.1)') 
                  : colors.cardBackground,
                opacity: pressed ? 0.7 : 1,
              },
            ]}
          >
            <Text style={[
              styles.filterChipText,
              { color: filter === 'unread' ? (isDark ? '#60A5FA' : '#007AFF') : colors.text },
            ]}>
              Unread {unreadCount > 0 && `(${unreadCount})`}
            </Text>
          </Pressable>
        </View>

        {/* Notifications List */}
        {filteredNotifications.length > 0 ? (
          <View style={styles.notificationsList}>
            {filteredNotifications.map((notification, index) => (
              <Pressable
                key={notification.id}
                onPress={() => markAsRead(notification.id)}
                style={({ pressed }) => [
                  styles.notificationCard,
                  dynamicStyles.notificationCard,
                  pressed && styles.notificationCardPressed,
                ]}
              >
                <View style={styles.notificationContent}>
                  <View style={[styles.notificationIconContainer, { backgroundColor: `${notification.iconColor}15` }]}>
                    <Icon name={notification.icon} size={20} color={notification.iconColor} />
                  </View>
                  <View style={styles.notificationTextContainer}>
                    <View style={styles.notificationHeader}>
                      <Text 
                        variant="titleSmall" 
                        style={[
                          styles.notificationTitle, 
                          dynamicStyles.notificationTitle,
                          !notification.read && styles.unreadTitle
                        ]}
                        numberOfLines={1}
                      >
                        {notification.title}
                      </Text>
                      {!notification.read && (
                        <View style={[styles.unreadDot, dynamicStyles.unreadDot]} />
                      )}
                    </View>
                    <Text 
                      variant="bodyMedium" 
                      style={[styles.notificationMessage, dynamicStyles.notificationMessage]}
                      numberOfLines={2}
                    >
                      {notification.message}
                    </Text>
                    <Text 
                      variant="bodySmall" 
                      style={[styles.notificationTime, dynamicStyles.notificationTime]}
                    >
                      {formatDate(notification.timestamp, 'MMM dd, h:mm a')}
                    </Text>
                  </View>
                </View>
              </Pressable>
            ))}
          </View>
        ) : (
          <View style={styles.emptyState}>
            <Icon 
              name={filter === 'unread' ? 'bell-off-outline' : 'bell-outline'} 
              size={48} 
              color={isDark ? '#60A5FA' : '#007AFF'} 
            />
            <Text variant="titleMedium" style={[styles.emptyTitle, dynamicStyles.emptyTitle]}>
              {filter === 'unread' ? 'No Unread Notifications' : 'No Notifications'}
            </Text>
            <Text variant="bodyMedium" style={[styles.emptyText, dynamicStyles.emptyText]}>
              {filter === 'unread' 
                ? 'All caught up! You have no unread notifications.'
                : 'You don\'t have any notifications yet.'}
            </Text>
          </View>
        )}
      </ScrollView>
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
  },
  filters: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
    backgroundColor: 'transparent',
  },
  filterChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.4)',
    backgroundColor: 'rgba(255, 255, 255, 0.65)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 8,
    elevation: 1,
  },
  filterChipText: {
    fontSize: 13,
    fontWeight: '600',
    letterSpacing: -0.1,
  },
  notificationsList: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    gap: spacing.sm,
  },
  notificationCard: {
    borderRadius: 20,
    padding: spacing.md,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.03,
    shadowRadius: 10,
    elevation: 1,
    borderCurve: 'continuous',
  },
  notificationCardPressed: {
    transform: [{ scale: 0.98 }],
    opacity: 0.9,
  },
  notificationContent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  notificationIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
    flexShrink: 0,
  },
  notificationTextContainer: {
    flex: 1,
    gap: 6,
    minWidth: 0,
  },
  notificationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginBottom: 2,
  },
  notificationTitle: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
    letterSpacing: -0.2,
  },
  unreadTitle: {
    fontWeight: '700',
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    flexShrink: 0,
  },
  notificationMessage: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '400',
  },
  notificationTime: {
    fontSize: 12,
    letterSpacing: -0.1,
    fontWeight: '500',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xxl * 2,
    paddingHorizontal: spacing.xl,
    marginTop: spacing.xl,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginTop: spacing.xs,
    marginBottom: spacing.xs,
  },
  emptyText: {
    fontSize: 13,
    fontWeight: '400',
    textAlign: 'center',
    lineHeight: 18,
    paddingHorizontal: spacing.lg,
  },
});
