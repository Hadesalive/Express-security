import React from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { Avatar, Text, Surface, Button, List, Divider, useTheme } from 'react-native-paper';
import { useAuth } from '../contexts/AuthContext';
import { spacing } from '../constants/theme';

interface ProfileScreenProps {
  navigation: any;
}

export const ProfileScreen = ({ navigation }: ProfileScreenProps) => {
  const { user, organization, signOut } = useAuth();
  const theme = useTheme();

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const userName = user
    ? `${user.first_name || ''} ${user.last_name || ''}`.trim() || 'User'
    : 'User';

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

  const infoItems = [
    {
      label: 'Email',
      value: user?.email || 'N/A',
      icon: 'email',
    },
    {
      label: 'Phone',
      value: user?.phone || 'Not set',
      icon: 'phone',
    },
    {
      label: 'Role',
      value: user?.role?.replace('_', ' ').toUpperCase() || 'N/A',
      icon: 'account-star',
    },
    {
      label: 'Status',
      value: user?.status?.toUpperCase() || 'N/A',
      icon: 'check-circle',
    },
    {
      label: 'Organization',
      value: organization?.name || 'N/A',
      icon: 'office-building',
    },
    {
      label: 'Business Type',
      value: organization?.business_type?.replace('_', ' ').toUpperCase() || 'N/A',
      icon: 'briefcase',
    },
  ];

  return (
    <ScrollView style={styles.container}>
      {/* Profile Header */}
      <Surface style={styles.profileHeader} elevation={2}>
        <Avatar.Text
          size={100}
          label={getInitials(userName)}
          style={[styles.avatar, { backgroundColor: theme.colors.primary }]}
        />
        <Text variant="headlineSmall" style={styles.name}>
          {userName}
        </Text>
        <Text variant="bodyMedium" style={styles.email}>
          {user?.email || ''}
        </Text>
        <Button
          mode="outlined"
          onPress={() => navigation.navigate('EditProfile')}
          style={styles.editButton}
          icon="pencil"
        >
          Edit Profile
        </Button>
      </Surface>

      {/* Profile Information */}
      <View style={styles.section}>
        <Text variant="labelSmall" style={styles.sectionTitle}>
          Profile Information
        </Text>
        <Surface style={styles.infoCard} elevation={1}>
          {infoItems.map((item, index) => (
            <React.Fragment key={index}>
              <List.Item
                title={item.label}
                description={item.value}
                left={(props) => <List.Icon {...props} icon={item.icon} />}
                style={styles.infoItem}
              />
              {index < infoItems.length - 1 && <Divider style={styles.divider} />}
            </React.Fragment>
          ))}
        </Surface>
      </View>

      {/* Quick Actions */}
      <View style={styles.section}>
        <Text variant="labelSmall" style={styles.sectionTitle}>
          Quick Actions
        </Text>
        <Surface style={styles.actionsCard} elevation={1}>
          <List.Item
            title="Change Password"
            description="Update your account password"
            left={(props) => <List.Icon {...props} icon="lock" />}
            right={(props) => <List.Icon {...props} icon="chevron-right" />}
            onPress={() => navigation.navigate('ChangePassword')}
            style={styles.actionItem}
          />
          <Divider style={styles.divider} />
          <List.Item
            title="Settings"
            description="App and account settings"
            left={(props) => <List.Icon {...props} icon="cog" />}
            right={(props) => <List.Icon {...props} icon="chevron-right" />}
            onPress={() => navigation.navigate('Settings')}
            style={styles.actionItem}
          />
        </Surface>
      </View>

      {/* Logout */}
      <View style={styles.logoutSection}>
        <Button
          mode="contained"
          onPress={handleLogout}
          style={[styles.logoutButton, { backgroundColor: theme.colors.error }]}
          icon="logout"
        >
          Logout
        </Button>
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
    padding: spacing.xl,
    borderRadius: 16,
    alignItems: 'center',
  },
  avatar: {
    marginBottom: spacing.md,
  },
  name: {
    fontWeight: '600',
    marginBottom: spacing.xs,
  },
  email: {
    opacity: 0.7,
    marginBottom: spacing.md,
  },
  editButton: {
    marginTop: spacing.sm,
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
  infoCard: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  infoItem: {
    paddingVertical: spacing.xs,
  },
  actionsCard: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  actionItem: {
    paddingVertical: spacing.xs,
  },
  divider: {
    marginLeft: spacing.xl + spacing.md,
  },
  logoutSection: {
    margin: spacing.md,
    marginTop: spacing.lg,
  },
  logoutButton: {
    paddingVertical: spacing.xs,
  },
});
