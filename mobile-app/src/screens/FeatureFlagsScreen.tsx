import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Alert, Switch } from 'react-native';
import { Text, Surface, List, Divider, Button, Chip } from 'react-native-paper';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { spacing } from '../constants/theme';

interface FeatureFlagsScreenProps {
  navigation: any;
}

interface FeatureFlags {
  attendance_tracking: boolean;
  gps_tracking: boolean;
  document_management: boolean;
  payroll_automation: boolean;
  invoice_automation: boolean;
  client_portal: boolean;
  mobile_app: boolean;
  reporting: boolean;
  integrations: boolean;
  advanced_analytics: boolean;
}

export const FeatureFlagsScreen = ({ navigation }: FeatureFlagsScreenProps) => {
  const { organization, refreshUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [featureFlags, setFeatureFlags] = useState<FeatureFlags>({
    attendance_tracking: true,
    gps_tracking: true,
    document_management: true,
    payroll_automation: false,
    invoice_automation: false,
    client_portal: false,
    mobile_app: true,
    reporting: true,
    integrations: false,
    advanced_analytics: false,
  });

  useEffect(() => {
    loadFeatureFlags();
  }, []);

  const loadFeatureFlags = () => {
    if (organization?.feature_flags && typeof organization.feature_flags === 'object' && !Array.isArray(organization.feature_flags)) {
      try {
        const flags = organization.feature_flags as unknown as FeatureFlags;
        setFeatureFlags({ ...featureFlags, ...flags });
      } catch (error) {
        console.error('Error loading feature flags:', error);
      }
    }
  };

  const handleToggleFeature = async (feature: keyof FeatureFlags, value: boolean) => {
    const newFlags = { ...featureFlags, [feature]: value };
    setFeatureFlags(newFlags);

    if (!organization) return;

    setLoading(true);
    try {
      const { error } = await supabase
        .from('organizations')
        .update({ feature_flags: newFlags })
        .eq('id', organization.id);

      if (error) throw error;

      await refreshUser();
    } catch (error: any) {
      console.error('Error updating feature flags:', error);
      Alert.alert('Error', error.message || 'Failed to update feature flags');
      // Revert on error
      setFeatureFlags(featureFlags);
    } finally {
      setLoading(false);
    }
  };

  const getFeatureDescription = (feature: keyof FeatureFlags): string => {
    const descriptions: { [key: string]: string } = {
      attendance_tracking: 'Track employee attendance and hours',
      gps_tracking: 'Enable GPS-based check-in/check-out',
      document_management: 'Store and manage employee documents',
      payroll_automation: 'Automated payroll calculations',
      invoice_automation: 'Automated invoice generation',
      client_portal: 'Client access portal',
      mobile_app: 'Mobile app access',
      reporting: 'Advanced reporting features',
      integrations: 'Third-party integrations',
      advanced_analytics: 'Advanced analytics and insights',
    };
    return descriptions[feature] || '';
  };

  const getFeatureCategory = (feature: keyof FeatureFlags): string => {
    if (['attendance_tracking', 'gps_tracking'].includes(feature)) return 'Attendance';
    if (['payroll_automation', 'invoice_automation'].includes(feature)) return 'Finance';
    if (['document_management', 'client_portal'].includes(feature)) return 'Management';
    if (['reporting', 'advanced_analytics'].includes(feature)) return 'Analytics';
    return 'General';
  };

  const featuresByCategory = Object.keys(featureFlags).reduce((acc, key) => {
    const category = getFeatureCategory(key as keyof FeatureFlags);
    if (!acc[category]) acc[category] = [];
    acc[category].push(key as keyof FeatureFlags);
    return acc;
  }, {} as { [key: string]: (keyof FeatureFlags)[] });

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text variant="bodyMedium" style={styles.description}>
          Enable or disable features for your organization. Changes take effect immediately.
        </Text>
      </View>

      {Object.entries(featuresByCategory).map(([category, features]) => (
        <View key={category} style={styles.section}>
          <Text variant="labelSmall" style={styles.sectionTitle}>
            {category}
          </Text>
          <Surface style={styles.card} elevation={1}>
            {features.map((feature, index) => (
              <React.Fragment key={feature}>
                <List.Item
                  title={feature.replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase())}
                  description={getFeatureDescription(feature)}
                  right={() => (
                    <Switch
                      value={featureFlags[feature]}
                      onValueChange={(value) => handleToggleFeature(feature, value)}
                      disabled={loading}
                    />
                  )}
                  style={styles.featureItem}
                />
                {index < features.length - 1 && <Divider style={styles.divider} />}
              </React.Fragment>
            ))}
          </Surface>
        </View>
      ))}

      <View style={styles.infoSection}>
        <Surface style={styles.infoCard} elevation={1}>
          <Text variant="titleSmall" style={styles.infoTitle}>
            Subscription Plan
          </Text>
          <Chip style={styles.planChip} textStyle={styles.planText}>
            {organization?.subscription_plan?.toUpperCase() || 'BASIC'}
          </Chip>
          <Text variant="bodySmall" style={styles.infoText}>
            Some features may require a higher subscription plan. Contact support to upgrade.
          </Text>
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
  featureItem: {
    paddingVertical: spacing.xs,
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
  },
  infoTitle: {
    marginBottom: spacing.sm,
    fontWeight: '600',
  },
  planChip: {
    alignSelf: 'flex-start',
    marginBottom: spacing.sm,
    backgroundColor: '#2563eb',
  },
  planText: {
    color: '#fff',
    fontWeight: '600',
  },
  infoText: {
    opacity: 0.7,
  },
});
