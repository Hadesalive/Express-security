import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Switch, Alert } from 'react-native';
import { List, Text, Surface, Divider, useTheme } from 'react-native-paper';
import { useAuth } from '../contexts/AuthContext';
import { useTheme as useThemeContext } from '../contexts/ThemeContext';
import { spacing } from '../constants/theme';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface SettingsScreenProps {
  navigation: any;
}

export const SettingsScreen = ({ navigation }: SettingsScreenProps) => {
  const { user } = useAuth();
  const theme = useTheme();
  const { mode, toggleTheme } = useThemeContext();
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [biometricEnabled, setBiometricEnabled] = useState(false);
  const [currency, setCurrency] = useState('NLe');

  useEffect(() => {
    loadCurrency();
  }, []);

  const loadCurrency = async () => {
    const saved = await AsyncStorage.getItem('currency');
    if (saved) {
      setCurrency(saved);
    }
  };

  const handleToggleNotifications = async (value: boolean) => {
    setNotificationsEnabled(value);
    await AsyncStorage.setItem('notifications_enabled', value.toString());
  };

  const handleToggleBiometric = async (value: boolean) => {
    // TODO: Implement biometric authentication
    Alert.alert(
      'Biometric Login',
      'Biometric authentication will be available in a future update.',
    );
    setBiometricEnabled(false);
  };

  const settingsSections = [
    {
      title: 'App Settings',
      items: [
        {
          title: 'Notifications',
          subtitle: 'Enable push notifications',
          type: 'switch' as const,
          value: notificationsEnabled,
          onToggle: handleToggleNotifications,
        },
        {
          title: 'Language',
          subtitle: 'English',
          type: 'navigation' as const,
          onPress: () => Alert.alert('Language', 'Language selection coming soon!'),
        },
        {
          title: 'Currency',
          subtitle: currency,
          type: 'navigation' as const,
          onPress: () => navigation.navigate('CurrencySelection'),
        },
        {
          title: 'Dark Mode',
          subtitle: mode === 'dark' ? 'On' : 'Off',
          type: 'switch' as const,
          value: mode === 'dark',
          onToggle: async () => await toggleTheme(),
        },
        {
          title: 'Date Format',
          subtitle: 'MM/DD/YYYY',
          type: 'navigation' as const,
          onPress: () => Alert.alert('Date Format', 'Date format selection coming soon!'),
        },
      ],
    },
    {
      title: 'Privacy & Security',
      items: [
        {
          title: 'Change Password',
          subtitle: 'Update your account password',
          type: 'navigation' as const,
          onPress: () => navigation.navigate('ChangePassword'),
        },
        {
          title: 'Biometric Login',
          subtitle: 'Use fingerprint or face ID',
          type: 'switch' as const,
          value: biometricEnabled,
          onToggle: handleToggleBiometric,
        },
        {
          title: 'Two-Factor Authentication',
          subtitle: 'Add an extra layer of security',
          type: 'navigation' as const,
          onPress: () => Alert.alert('2FA', 'Two-factor authentication coming soon!'),
        },
        {
          title: 'Session Management',
          subtitle: 'Manage active sessions',
          type: 'navigation' as const,
          onPress: () => Alert.alert('Sessions', 'Session management coming soon!'),
        },
      ],
    },
    {
      title: 'Administration',
      items: [
        {
          title: 'Organization Settings',
          subtitle: 'Manage company details and information',
          type: 'navigation' as const,
          onPress: () => navigation.navigate('OrganizationSettings'),
          show: user?.role === 'admin' || user?.role === 'super_admin',
        },
        {
          title: 'User Management',
          subtitle: 'Manage team members and access',
          type: 'navigation' as const,
          onPress: () => navigation.navigate('UserManagement'),
          show: user?.role === 'admin' || user?.role === 'super_admin',
        },
      ],
    },
    {
      title: 'About',
      items: [
        {
          title: 'App Version',
          subtitle: '1.0.0',
          type: 'info' as const,
        },
        {
          title: 'Terms & Conditions',
          type: 'navigation' as const,
          onPress: () => Alert.alert('Terms', 'Terms & Conditions coming soon!'),
        },
        {
          title: 'Privacy Policy',
          type: 'navigation' as const,
          onPress: () => Alert.alert('Privacy', 'Privacy Policy coming soon!'),
        },
        {
          title: 'Licenses',
          type: 'navigation' as const,
          onPress: () => Alert.alert('Licenses', 'Open source licenses coming soon!'),
        },
      ],
    },
  ];

  return (
    <ScrollView style={styles.container}>
      {settingsSections.map((section, sectionIndex) => (
        <View key={sectionIndex} style={styles.section}>
          <Text variant="labelSmall" style={styles.sectionTitle}>
            {section.title}
          </Text>
          <Surface style={styles.settingsCard} elevation={1}>
            {section.items
              .filter((item) => (item as any).show !== false)
              .map((item, itemIndex) => (
                <React.Fragment key={itemIndex}>
                  {item.type === 'switch' ? (
                    <List.Item
                      title={item.title}
                      description={item.subtitle}
                      left={(props) => <List.Icon {...props} icon="settings" />}
                      right={() => (
                        <Switch
                          value={item.value}
                          onValueChange={item.onToggle}
                          style={styles.switch}
                        />
                      )}
                      style={styles.settingItem}
                    />
                  ) : item.type === 'navigation' ? (
                    <List.Item
                      title={item.title}
                      description={item.subtitle}
                      left={(props) => <List.Icon {...props} icon="chevron-right" />}
                      right={(props) => <List.Icon {...props} icon="chevron-right" />}
                      onPress={item.onPress}
                      style={styles.settingItem}
                    />
                  ) : (
                    <List.Item
                      title={item.title}
                      description={item.subtitle}
                      style={styles.settingItem}
                    />
                  )}
                  {itemIndex < section.items.filter((i) => (i as any).show !== false).length - 1 && (
                    <Divider style={styles.divider} />
                  )}
                </React.Fragment>
              ))}
          </Surface>
        </View>
      ))}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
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
  settingsCard: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  settingItem: {
    paddingVertical: spacing.xs,
  },
  divider: {
    marginLeft: spacing.xl + spacing.md,
  },
  switch: {
    marginRight: spacing.xs,
  },
});
