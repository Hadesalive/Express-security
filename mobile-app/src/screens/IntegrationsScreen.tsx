import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Alert, Switch } from 'react-native';
import { Text, Surface, List, Divider, Chip, Button } from 'react-native-paper';
import { spacing } from '../constants/theme';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

interface IntegrationsScreenProps {
  navigation: any;
}

interface Integration {
  id: string;
  name: string;
  description: string;
  icon: string;
  enabled: boolean;
  category: 'accounting' | 'payroll' | 'communication' | 'storage';
  status: 'connected' | 'disconnected' | 'pending';
}

export const IntegrationsScreen = ({ navigation }: IntegrationsScreenProps) => {
  const [integrations, setIntegrations] = useState<Integration[]>([
    {
      id: '1',
      name: 'QuickBooks',
      description: 'Sync invoices and expenses with QuickBooks',
      icon: 'calculator',
      enabled: false,
      category: 'accounting',
      status: 'disconnected',
    },
    {
      id: '2',
      name: 'Xero',
      description: 'Connect with Xero accounting software',
      icon: 'chart-line',
      enabled: false,
      category: 'accounting',
      status: 'disconnected',
    },
    {
      id: '3',
      name: 'Stripe',
      description: 'Accept payments via Stripe',
      icon: 'credit-card',
      enabled: false,
      category: 'accounting',
      status: 'disconnected',
    },
    {
      id: '4',
      name: 'PayPal',
      description: 'Accept payments via PayPal',
      icon: 'wallet',
      enabled: false,
      category: 'accounting',
      status: 'disconnected',
    },
    {
      id: '5',
      name: 'Slack',
      description: 'Get notifications in Slack',
      icon: 'slack',
      enabled: false,
      category: 'communication',
      status: 'disconnected',
    },
    {
      id: '6',
      name: 'Email',
      description: 'Send automated emails',
      icon: 'email',
      enabled: true,
      category: 'communication',
      status: 'connected',
    },
    {
      id: '7',
      name: 'Google Drive',
      description: 'Store documents in Google Drive',
      icon: 'google-drive',
      enabled: false,
      category: 'storage',
      status: 'disconnected',
    },
    {
      id: '8',
      name: 'Dropbox',
      description: 'Store documents in Dropbox',
      icon: 'dropbox',
      enabled: false,
      category: 'storage',
      status: 'disconnected',
    },
  ]);

  const handleToggleIntegration = (id: string) => {
    const integration = integrations.find((i) => i.id === id);
    if (!integration) return;

    if (integration.status === 'disconnected') {
      Alert.alert(
        'Connect Integration',
        `Connect ${integration.name}?`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Connect',
            onPress: () => {
              // TODO: Implement actual integration connection
              setIntegrations(
                integrations.map((i) =>
                  i.id === id
                    ? { ...i, enabled: true, status: 'connected' as const }
                    : i
                )
              );
              Alert.alert('Success', `${integration.name} connected successfully`);
            },
          },
        ]
      );
    } else {
      Alert.alert(
        'Disconnect Integration',
        `Disconnect ${integration.name}?`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Disconnect',
            style: 'destructive',
            onPress: () => {
              setIntegrations(
                integrations.map((i) =>
                  i.id === id
                    ? { ...i, enabled: false, status: 'disconnected' as const }
                    : i
                )
              );
            },
          },
        ]
      );
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'accounting':
        return '#2563eb';
      case 'payroll':
        return '#16a34a';
      case 'communication':
        return '#7c3aed';
      case 'storage':
        return '#ea580c';
      default:
        return '#6b7280';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'connected':
        return '#16a34a';
      case 'pending':
        return '#ea580c';
      default:
        return '#6b7280';
    }
  };

  const categories = ['accounting', 'payroll', 'communication', 'storage'];

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text variant="bodyMedium" style={styles.description}>
          Connect third-party services to extend functionality and automate workflows.
        </Text>
      </View>

      {categories.map((category) => {
        const categoryIntegrations = integrations.filter((i) => i.category === category);
        if (categoryIntegrations.length === 0) return null;

        return (
          <View key={category} style={styles.section}>
            <Text variant="labelSmall" style={styles.sectionTitle}>
              {category.toUpperCase()}
            </Text>
            <Surface style={styles.card} elevation={1}>
              {categoryIntegrations.map((integration, index) => (
                <React.Fragment key={integration.id}>
                  <List.Item
                    title={integration.name}
                    description={integration.description}
                    left={(props) => (
                      <List.Icon
                        {...props}
                        icon={integration.icon}
                        color={getCategoryColor(category)}
                      />
                    )}
                    right={() => (
                      <View style={styles.rightContent}>
                        <Chip
                          style={[
                            styles.statusChip,
                            { backgroundColor: getStatusColor(integration.status) + '20' },
                          ]}
                          textStyle={{
                            color: getStatusColor(integration.status),
                            fontSize: 10,
                          }}
                        >
                          {integration.status.toUpperCase()}
                        </Chip>
                        <Switch
                          value={integration.enabled}
                          onValueChange={() => handleToggleIntegration(integration.id)}
                        />
                      </View>
                    )}
                    style={styles.integrationItem}
                  />
                  {index < categoryIntegrations.length - 1 && (
                    <Divider style={styles.divider} />
                  )}
                </React.Fragment>
              ))}
            </Surface>
          </View>
        );
      })}

      <View style={styles.infoSection}>
        <Surface style={styles.infoCard} elevation={1}>
          <Icon name="information" size={24} color="#2563eb" style={styles.infoIcon} />
          <Text variant="titleSmall" style={styles.infoTitle}>
            Need a Custom Integration?
          </Text>
          <Text variant="bodySmall" style={styles.infoText}>
            Contact our support team to set up custom integrations with your preferred services.
          </Text>
          <Button
            mode="outlined"
            onPress={() => Alert.alert('Support', 'Contact support@yourapp.com')}
            style={styles.contactButton}
          >
            Contact Support
          </Button>
        </Surface>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    padding: spacing.md,
  },
  description: {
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
  card: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  integrationItem: {
    paddingVertical: spacing.xs,
  },
  rightContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  statusChip: {
    height: 24,
  },
  divider: {
    marginLeft: spacing.xl + spacing.md,
  },
  infoSection: {
    padding: spacing.md,
    marginBottom: spacing.xl,
  },
  infoCard: {
    padding: spacing.md,
    borderRadius: 12,
    alignItems: 'center',
  },
  infoIcon: {
    marginBottom: spacing.sm,
  },
  infoTitle: {
    marginBottom: spacing.xs,
    fontWeight: '600',
    textAlign: 'center',
  },
  infoText: {
    opacity: 0.7,
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  contactButton: {
    marginTop: spacing.xs,
  },
});
