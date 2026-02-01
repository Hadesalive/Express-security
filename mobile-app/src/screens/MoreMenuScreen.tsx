import React from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { List, Avatar, Text, Divider, Surface, useTheme } from 'react-native-paper';
import { useAuth } from '../contexts/AuthContext';
import { spacing } from '../constants/theme';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

interface MoreMenuScreenProps {
  navigation: any;
}

export const MoreMenuScreen = ({ navigation }: MoreMenuScreenProps) => {
  const { user, organization, signOut } = useAuth();
  const theme = useTheme();

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            try {
              await signOut();
            } catch (error: any) {
              Alert.alert('Error', error.message || 'Failed to logout');
            }
          },
        },
      ]
    );
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const userName = user
    ? `${user?.first_name || ''} ${user?.last_name || ''}`.trim() || 'User'
    : 'User';

  const menuSections = [
    {
      title: 'Account',
      items: [
        {
          title: 'Profile',
          icon: 'account',
          onPress: () => navigation.navigate('Profile'),
        },
        {
          title: 'Settings',
          icon: 'cog',
          onPress: () => navigation.navigate('Settings'),
        },
      ],
    },
    {
      title: 'Administration',
      items: [
        {
          title: 'Clients',
          icon: 'account-group',
          onPress: () => navigation.navigate('Clients'),
          show: user?.role === 'admin' || user?.role === 'super_admin' || user?.role === 'manager',
        },
        {
          title: 'Contracts',
          icon: 'file-document-multiple',
          onPress: () => navigation.navigate('Contracts'),
          show: user?.role === 'admin' || user?.role === 'super_admin' || user?.role === 'manager',
        },
        {
          title: 'Organization Settings',
          icon: 'office-building',
          onPress: () => navigation.navigate('OrganizationSettings'),
          show: user?.role === 'admin' || user?.role === 'super_admin',
        },
      ],
    },
    {
      title: 'Reports',
      items: [
        {
          title: 'Reports',
          icon: 'chart-box',
          onPress: () => Alert.alert('Reports', 'Reports coming soon!'),
          show: user?.role === 'admin' || user?.role === 'super_admin' || user?.role === 'manager',
        },
      ],
    },
    {
      title: 'Support',
      items: [
        {
          title: 'Help & Support',
          icon: 'help-circle',
          onPress: () => Alert.alert('Help', 'Help & Support coming soon!'),
        },
        {
          title: 'About',
          icon: 'information',
          onPress: () => navigation.navigate('About'),
        },
      ],
    },
  ];

  return (
    <ScrollView style={styles.container}>
      {/* Profile Header */}
      <Surface style={styles.profileHeader} elevation={1}>
        <View style={styles.profileContent}>
          <Avatar.Text
            size={64}
            label={getInitials(userName)}
            style={[styles.avatar, { backgroundColor: theme.colors.primary }]}
          />
          <View style={styles.profileInfo}>
            <Text variant="titleMedium" style={styles.name}>
              {userName}
            </Text>
            <Text variant="bodyMedium" style={styles.email}>
              {user?.email || ''}
            </Text>
            <Text variant="bodySmall" style={styles.role}>
              {user?.role?.replace('_', ' ').toUpperCase() || ''}
            </Text>
          </View>
        </View>
        {organization && (
          <View style={styles.orgInfo}>
            <Icon name="office-building" size={16} color={theme.colors.onSurfaceVariant} />
            <Text variant="bodySmall" style={styles.orgName}>
              {organization.name}
            </Text>
          </View>
        )}
      </Surface>

      {/* Menu Sections */}
      {menuSections.map((section, sectionIndex) => (
        <View key={sectionIndex} style={styles.section}>
          <Text variant="labelSmall" style={styles.sectionTitle}>
            {section.title}
          </Text>
          <Surface style={styles.menuCard} elevation={1}>
            {section.items
              .filter((item) => item.show !== false)
              .map((item, itemIndex) => (
                <React.Fragment key={itemIndex}>
                  <List.Item
                    title={item.title}
                    left={(props) => <List.Icon {...props} icon={item.icon} />}
                    right={(props) => <List.Icon {...props} icon="chevron-right" />}
                    onPress={item.onPress}
                    style={styles.menuItem}
                  />
                  {itemIndex < section.items.filter((i) => i.show !== false).length - 1 && (
                    <Divider style={styles.divider} />
                  )}
                </React.Fragment>
              ))}
          </Surface>
        </View>
      ))}

      {/* Logout Button */}
      <View style={styles.logoutSection}>
        <List.Item
          title="Logout"
          left={(props) => <List.Icon {...props} icon="logout" color={theme.colors.error} />}
          titleStyle={styles.logoutText}
          onPress={handleLogout}
          style={styles.logoutItem}
        />
      </View>

      <View style={styles.footer}>
        <Text variant="bodySmall" style={styles.version}>
          Version 1.0.0
        </Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  profileHeader: {
    margin: spacing.md,
    padding: spacing.lg,
    borderRadius: 12,
  },
  profileContent: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  avatar: {
    marginRight: spacing.md,
  },
  profileInfo: {
    flex: 1,
  },
  name: {
    fontWeight: '600',
    marginBottom: spacing.xs,
  },
  email: {
    opacity: 0.7,
    marginBottom: spacing.xs,
  },
  role: {
    opacity: 0.6,
    textTransform: 'capitalize',
  },
  orgInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.sm,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  orgName: {
    marginLeft: spacing.xs,
    opacity: 0.7,
  },
  section: {
    marginBottom: spacing.md,
    paddingHorizontal: spacing.md,
  },
  sectionTitle: {
    marginBottom: spacing.sm,
    paddingHorizontal: spacing.xs,
    opacity: 0.6,
    textTransform: 'uppercase',
  },
  menuCard: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  menuItem: {
    paddingVertical: spacing.xs,
  },
  divider: {
    marginLeft: spacing.xl + spacing.md,
  },
  logoutSection: {
    margin: spacing.md,
    marginTop: spacing.lg,
  },
  logoutItem: {
    backgroundColor: '#fff',
    borderRadius: 12,
  },
  logoutText: {
    color: '#dc2626',
  },
  footer: {
    alignItems: 'center',
    padding: spacing.lg,
  },
  version: {
    opacity: 0.5,
  },
});
