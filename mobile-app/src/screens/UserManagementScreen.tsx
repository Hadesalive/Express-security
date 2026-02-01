import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Alert, RefreshControl } from 'react-native';
import { List, Text, Surface, Avatar, Chip, FAB, Searchbar, Menu, Divider } from 'react-native-paper';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { spacing } from '../constants/theme';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

interface UserManagementScreenProps {
  navigation: any;
}

interface User {
  id: string;
  email: string;
  first_name: string | null;
  last_name: string | null;
  role: string;
  status: string;
  last_login: string | null;
  created_at: string;
}

export const UserManagementScreen = ({ navigation }: UserManagementScreenProps) => {
  const { user: currentUser, organization } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterRole, setFilterRole] = useState<string | null>(null);
  const [menuVisible, setMenuVisible] = useState<{ [key: string]: boolean }>({});

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    if (!organization) return;

    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('org_id', organization.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setUsers(data || []);
    } catch (error: any) {
      console.error('Error loading users:', error);
      Alert.alert('Error', error.message || 'Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleUserStatus = async (userId: string, currentStatus: string) => {
    const newStatus = currentStatus === 'active' ? 'inactive' : 'active';
    
    Alert.alert(
      'Change User Status',
      `Are you sure you want to ${newStatus === 'active' ? 'activate' : 'deactivate'} this user?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm',
          onPress: async () => {
            try {
              const { error } = await supabase
                .from('users')
                .update({ status: newStatus })
                .eq('id', userId);

              if (error) throw error;
              await loadUsers();
            } catch (error: any) {
              Alert.alert('Error', error.message || 'Failed to update user status');
            }
          },
        },
      ]
    );
  };

  const handleChangeRole = async (userId: string, newRole: string) => {
    if (userId === currentUser?.id) {
      Alert.alert('Error', 'You cannot change your own role');
      return;
    }

    Alert.alert(
      'Change User Role',
      `Are you sure you want to change this user's role to ${newRole}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm',
          onPress: async () => {
            try {
              const { error } = await supabase
                .from('users')
                .update({ role: newRole })
                .eq('id', userId);

              if (error) throw error;
              await loadUsers();
            } catch (error: any) {
              Alert.alert('Error', error.message || 'Failed to update user role');
            }
          },
        },
      ]
    );
  };

  const getInitials = (user: User) => {
    const firstName = user.first_name || '';
    const lastName = user.last_name || '';
    const name = `${firstName} ${lastName}`.trim();
    if (name) {
      return name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2);
    }
    return user.email[0].toUpperCase();
  };

  const getUserName = (user: User) => {
    const name = `${user.first_name || ''} ${user.last_name || ''}`.trim();
    return name || user.email;
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'super_admin':
        return '#dc2626';
      case 'admin':
        return '#2563eb';
      case 'manager':
        return '#7c3aed';
      case 'accountant':
        return '#16a34a';
      default:
        return '#6b7280';
    }
  };

  const filteredUsers = users.filter((user) => {
    const matchesSearch =
      user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      getUserName(user).toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRole = filterRole === null || user.role === filterRole;
    return matchesSearch && matchesRole;
  });

  const roles = ['super_admin', 'admin', 'manager', 'accountant', 'employee'];

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={loadUsers} />}
      >
        {/* Search and Filters */}
        <View style={styles.searchSection}>
          <Searchbar
            placeholder="Search users..."
            onChangeText={setSearchQuery}
            value={searchQuery}
            style={styles.searchbar}
          />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterChips}>
            <Chip
              selected={filterRole === null}
              onPress={() => setFilterRole(null)}
              style={styles.chip}
            >
              All
            </Chip>
            {roles.map((role) => (
              <Chip
                key={role}
                selected={filterRole === role}
                onPress={() => setFilterRole(filterRole === role ? null : role)}
                style={styles.chip}
              >
                {role.replace('_', ' ').toUpperCase()}
              </Chip>
            ))}
          </ScrollView>
        </View>

        {/* Users List */}
        <View style={styles.listSection}>
          <Text variant="titleMedium" style={styles.sectionTitle}>
            Users ({filteredUsers.length})
          </Text>
          {filteredUsers.map((user) => (
            <Surface key={user.id} style={styles.userCard} elevation={1}>
              <View style={styles.userHeader}>
                <Avatar.Text
                  size={48}
                  label={getInitials(user)}
                  style={styles.avatar}
                />
                <View style={styles.userInfo}>
                  <Text variant="titleMedium" style={styles.userName}>
                    {getUserName(user)}
                  </Text>
                  <Text variant="bodySmall" style={styles.userEmail}>
                    {user.email}
                  </Text>
                  <View style={styles.userMeta}>
                    <Chip
                      style={[styles.roleChip, { backgroundColor: getRoleColor(user.role) + '20' }]}
                      textStyle={{ color: getRoleColor(user.role), fontSize: 10 }}
                    >
                      {user.role.replace('_', ' ').toUpperCase()}
                    </Chip>
                    <Chip
                      style={[
                        styles.statusChip,
                        {
                          backgroundColor:
                            user.status === 'active' ? '#16a34a20' : '#dc262620',
                        },
                      ]}
                      textStyle={{
                        color: user.status === 'active' ? '#16a34a' : '#dc2626',
                        fontSize: 10,
                      }}
                    >
                      {user.status?.toUpperCase()}
                    </Chip>
                  </View>
                </View>
                <Menu
                  visible={menuVisible[user.id] || false}
                  onDismiss={() => setMenuVisible({ ...menuVisible, [user.id]: false })}
                  anchor={
                    <Icon
                      name="dots-vertical"
                      size={24}
                      onPress={() =>
                        setMenuVisible({ ...menuVisible, [user.id]: true })
                      }
                      style={styles.menuIcon}
                    />
                  }
                >
                  <Menu.Item
                    onPress={() => {
                      setMenuVisible({ ...menuVisible, [user.id]: false });
                      handleToggleUserStatus(user.id, user.status);
                    }}
                    title={user.status === 'active' ? 'Deactivate' : 'Activate'}
                  />
                  {currentUser?.role === 'super_admin' && (
                    <Menu.Item
                      onPress={() => {
                        setMenuVisible({ ...menuVisible, [user.id]: false });
                        navigation.navigate('EditUser', { userId: user.id });
                      }}
                      title="Edit User"
                    />
                  )}
                  <Menu.Item
                    onPress={() => {
                      setMenuVisible({ ...menuVisible, [user.id]: false });
                      // Show role selection
                      Alert.alert(
                        'Change Role',
                        'Select new role:',
                        roles.map((role) => ({
                          text: role.replace('_', ' ').toUpperCase(),
                          onPress: () => handleChangeRole(user.id, role),
                        })).concat([{ text: 'Cancel', style: 'cancel' }])
                      );
                    }}
                    title="Change Role"
                  />
                </Menu>
              </View>
              {user.last_login && (
                <View style={styles.userFooter}>
                  <Text variant="bodySmall" style={styles.lastLogin}>
                    Last login: {new Date(user.last_login).toLocaleDateString()}
                  </Text>
                </View>
              )}
            </Surface>
          ))}
        </View>
      </ScrollView>

      <FAB
        icon="plus"
        style={styles.fab}
        onPress={() => navigation.navigate('AddUser')}
        label="Add User"
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollView: {
    flex: 1,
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
  listSection: {
    padding: spacing.md,
  },
  sectionTitle: {
    marginBottom: spacing.md,
    fontWeight: '600',
  },
  userCard: {
    padding: spacing.md,
    marginBottom: spacing.sm,
    borderRadius: 12,
  },
  userHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    marginRight: spacing.md,
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontWeight: '600',
    marginBottom: spacing.xs,
  },
  userEmail: {
    opacity: 0.7,
    marginBottom: spacing.xs,
  },
  userMeta: {
    flexDirection: 'row',
    gap: spacing.xs,
    marginTop: spacing.xs,
  },
  roleChip: {
    height: 24,
  },
  statusChip: {
    height: 24,
  },
  menuIcon: {
    padding: spacing.xs,
  },
  userFooter: {
    marginTop: spacing.sm,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  lastLogin: {
    opacity: 0.6,
  },
  fab: {
    position: 'absolute',
    margin: spacing.md,
    right: 0,
    bottom: 0,
  },
});
