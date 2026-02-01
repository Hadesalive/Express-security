import React from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { Text, Surface, Button, Chip, List, Divider } from 'react-native-paper';
import { useAuth } from '../contexts/AuthContext';
import { spacing } from '../constants/theme';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

interface SubscriptionManagementScreenProps {
  navigation: any;
}

export const SubscriptionManagementScreen = ({ navigation }: SubscriptionManagementScreenProps) => {
  const { organization } = useAuth();

  const plans = [
    {
      name: 'Basic',
      price: '$29',
      period: '/month',
      features: [
        'Up to 50 employees',
        'Basic attendance tracking',
        'Invoice management',
        'Client management',
        'Mobile app access',
        'Email support',
      ],
      current: organization?.subscription_plan === 'basic',
    },
    {
      name: 'Professional',
      price: '$79',
      period: '/month',
      features: [
        'Up to 200 employees',
        'Advanced attendance tracking',
        'GPS tracking',
        'Payroll automation',
        'Advanced reporting',
        'Priority support',
        'API access',
      ],
      current: organization?.subscription_plan === 'professional',
    },
    {
      name: 'Enterprise',
      price: 'Custom',
      period: '',
      features: [
        'Unlimited employees',
        'All features',
        'Custom integrations',
        'Dedicated support',
        'Custom training',
        'SLA guarantee',
      ],
      current: organization?.subscription_plan === 'enterprise',
    },
  ];

  const handleUpgrade = (planName: string) => {
    Alert.alert(
      'Upgrade Subscription',
      `Contact our sales team to upgrade to ${planName} plan.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Contact Sales',
          onPress: () => {
            // TODO: Open contact form or email
            Alert.alert('Contact', 'sales@yourapp.com');
          },
        },
      ]
    );
  };

  const currentPlan = plans.find((p) => p.current) || plans[0];

  return (
    <ScrollView style={styles.container}>
      {/* Current Plan */}
      <View style={styles.currentPlanSection}>
        <Surface style={styles.currentPlanCard} elevation={2}>
          <View style={styles.planHeader}>
            <View>
              <Text variant="titleLarge" style={styles.planName}>
                {currentPlan.name} Plan
              </Text>
              <Text variant="bodyMedium" style={styles.planStatus}>
                Current Subscription
              </Text>
            </View>
            <Chip style={styles.statusChip} textStyle={styles.statusText}>
              {organization?.status?.toUpperCase() || 'ACTIVE'}
            </Chip>
          </View>
          <View style={styles.planDetails}>
            <Text variant="headlineMedium" style={styles.planPrice}>
              {currentPlan.price}
              <Text variant="bodyLarge">{currentPlan.period}</Text>
            </Text>
          </View>
        </Surface>
      </View>

      {/* Plan Features */}
      <View style={styles.section}>
        <Text variant="titleMedium" style={styles.sectionTitle}>
          Current Plan Features
        </Text>
        <Surface style={styles.featuresCard} elevation={1}>
          {currentPlan.features.map((feature, index) => (
            <React.Fragment key={index}>
              <List.Item
                title={feature}
                left={(props) => <List.Icon {...props} icon="check-circle" color="#16a34a" />}
                style={styles.featureItem}
              />
              {index < currentPlan.features.length - 1 && <Divider style={styles.divider} />}
            </React.Fragment>
          ))}
        </Surface>
      </View>

      {/* Available Plans */}
      <View style={styles.section}>
        <Text variant="titleMedium" style={styles.sectionTitle}>
          Available Plans
        </Text>
        {plans.map((plan, index) => (
          <Surface key={index} style={styles.planCard} elevation={1}>
            <View style={styles.planCardHeader}>
              <View>
                <Text variant="titleLarge" style={styles.planCardName}>
                  {plan.name}
                </Text>
                <Text variant="headlineSmall" style={styles.planCardPrice}>
                  {plan.price}
                  {plan.period && <Text variant="bodyMedium">{plan.period}</Text>}
                </Text>
              </View>
              {plan.current && (
                <Chip style={styles.currentChip} textStyle={styles.currentText}>
                  Current
                </Chip>
              )}
            </View>
            <View style={styles.planCardFeatures}>
              {plan.features.slice(0, 3).map((feature, idx) => (
                <View key={idx} style={styles.featureRow}>
                  <Icon name="check" size={16} color="#16a34a" />
                  <Text variant="bodySmall" style={styles.featureText}>
                    {feature}
                  </Text>
                </View>
              ))}
              {plan.features.length > 3 && (
                <Text variant="bodySmall" style={styles.moreFeatures}>
                  +{plan.features.length - 3} more features
                </Text>
              )}
            </View>
            {!plan.current && (
              <Button
                mode="contained"
                onPress={() => handleUpgrade(plan.name)}
                style={styles.upgradeButton}
              >
                Upgrade to {plan.name}
              </Button>
            )}
          </Surface>
        ))}
      </View>

      {/* Billing Info */}
      <View style={styles.section}>
        <Text variant="titleMedium" style={styles.sectionTitle}>
          Billing Information
        </Text>
        <Surface style={styles.billingCard} elevation={1}>
          <List.Item
            title="Billing Cycle"
            description="Monthly"
            left={(props) => <List.Icon {...props} icon="calendar" />}
          />
          <Divider style={styles.divider} />
          <List.Item
            title="Next Billing Date"
            description="Coming soon"
            left={(props) => <List.Icon {...props} icon="calendar-clock" />}
          />
          <Divider style={styles.divider} />
          <List.Item
            title="Payment Method"
            description="Not configured"
            left={(props) => <List.Icon {...props} icon="credit-card" />}
            right={(props) => <List.Icon {...props} icon="chevron-right" />}
            onPress={() => Alert.alert('Payment', 'Payment method management coming soon!')}
          />
        </Surface>
      </View>

      {/* Support */}
      <View style={styles.supportSection}>
        <Button
          mode="outlined"
          icon="help-circle"
          onPress={() => Alert.alert('Support', 'Contact support@yourapp.com')}
          style={styles.supportButton}
        >
          Contact Support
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
  currentPlanSection: {
    padding: spacing.md,
  },
  currentPlanCard: {
    padding: spacing.lg,
    borderRadius: 16,
    backgroundColor: '#2563eb',
  },
  planHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.md,
  },
  planName: {
    color: '#fff',
    fontWeight: '600',
    marginBottom: spacing.xs,
  },
  planStatus: {
    color: '#fff',
    opacity: 0.8,
  },
  statusChip: {
    backgroundColor: '#fff',
  },
  statusText: {
    color: '#2563eb',
    fontWeight: '600',
  },
  planDetails: {
    marginTop: spacing.sm,
  },
  planPrice: {
    color: '#fff',
    fontWeight: '700',
  },
  section: {
    marginBottom: spacing.md,
    paddingHorizontal: spacing.md,
  },
  sectionTitle: {
    marginBottom: spacing.sm,
    fontWeight: '600',
  },
  featuresCard: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  featureItem: {
    paddingVertical: spacing.xs,
  },
  divider: {
    marginLeft: spacing.xl + spacing.md,
  },
  planCard: {
    padding: spacing.md,
    marginBottom: spacing.sm,
    borderRadius: 12,
  },
  planCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.md,
  },
  planCardName: {
    fontWeight: '600',
    marginBottom: spacing.xs,
  },
  planCardPrice: {
    fontWeight: '700',
    color: '#2563eb',
  },
  currentChip: {
    backgroundColor: '#16a34a',
  },
  currentText: {
    color: '#fff',
    fontWeight: '600',
  },
  planCardFeatures: {
    marginBottom: spacing.md,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  featureText: {
    marginLeft: spacing.xs,
    opacity: 0.7,
  },
  moreFeatures: {
    marginTop: spacing.xs,
    opacity: 0.6,
    fontStyle: 'italic',
  },
  upgradeButton: {
    marginTop: spacing.sm,
  },
  billingCard: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  supportSection: {
    padding: spacing.md,
    marginBottom: spacing.xl,
  },
  supportButton: {
    paddingVertical: spacing.xs,
  },
});
