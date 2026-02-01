import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { TextInput, Button, Text, Surface, HelperText, SegmentedButtons } from 'react-native-paper';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { spacing } from '../constants/theme';

interface OrganizationSettingsScreenProps {
  navigation: any;
}

export const OrganizationSettingsScreen = ({ navigation }: OrganizationSettingsScreenProps) => {
  const { organization, refreshUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    businessType: 'security' as 'security' | 'staffing' | 'procurement' | 'hybrid' | 'other',
  });
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  useEffect(() => {
    if (organization) {
      setFormData({
        name: organization.name || '',
        email: organization.email || '',
        phone: organization.phone || '',
        address: organization.address || '',
        businessType: organization.business_type || 'security',
      });
    }
  }, [organization]);

  const validate = () => {
    const newErrors: { [key: string]: string } = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Organization name is required';
    }

    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email';
    }

    if (formData.phone && !/^\+?[\d\s-()]+$/.test(formData.phone)) {
      newErrors.phone = 'Please enter a valid phone number';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) {
      return;
    }

    if (!organization) {
      Alert.alert('Error', 'Organization not found');
      return;
    }

    setLoading(true);

    try {
      const { error } = await supabase
        .from('organizations')
        .update({
          name: formData.name.trim(),
          email: formData.email.trim() || null,
          phone: formData.phone.trim() || null,
          address: formData.address.trim() || null,
          business_type: formData.businessType,
        })
        .eq('id', organization.id);

      if (error) throw error;

      // Refresh user data to get updated organization
      await refreshUser();

      Alert.alert('Success', 'Organization settings updated successfully', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (error: any) {
      console.error('Error updating organization:', error);
      Alert.alert('Error', error.message || 'Failed to update organization settings');
    } finally {
      setLoading(false);
    }
  };

  if (!organization) {
    return (
      <View style={styles.container}>
        <Text>Organization not found</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Surface style={styles.formCard} elevation={2}>
          <Text variant="headlineSmall" style={styles.title}>
            Organization Settings
          </Text>

          <Text variant="bodyMedium" style={styles.subtitle}>
            Manage your organization details and preferences
          </Text>

          <TextInput
            label="Organization Name *"
            value={formData.name}
            onChangeText={(text) => {
              setFormData({ ...formData, name: text });
              if (errors.name) setErrors({ ...errors, name: '' });
            }}
            mode="outlined"
            style={styles.input}
            error={!!errors.name}
            left={<TextInput.Icon icon="office-building" />}
          />
          {errors.name ? (
            <HelperText type="error" visible={!!errors.name}>
              {errors.name}
            </HelperText>
          ) : null}

          <Text variant="bodyMedium" style={styles.label}>
            Business Type *
          </Text>
          <SegmentedButtons
            value={formData.businessType}
            onValueChange={(value) =>
              setFormData({ ...formData, businessType: value as any })
            }
            buttons={[
              { value: 'security', label: 'Security' },
              { value: 'staffing', label: 'Staffing' },
              { value: 'hybrid', label: 'Hybrid' },
              { value: 'procurement', label: 'Procurement' },
            ]}
            style={styles.segmented}
          />

          <TextInput
            label="Email"
            value={formData.email}
            onChangeText={(text) => {
              setFormData({ ...formData, email: text });
              if (errors.email) setErrors({ ...errors, email: '' });
            }}
            autoCapitalize="none"
            keyboardType="email-address"
            mode="outlined"
            style={styles.input}
            error={!!errors.email}
            left={<TextInput.Icon icon="email" />}
          />
          {errors.email ? (
            <HelperText type="error" visible={!!errors.email}>
              {errors.email}
            </HelperText>
          ) : null}

          <TextInput
            label="Phone"
            value={formData.phone}
            onChangeText={(text) => {
              setFormData({ ...formData, phone: text });
              if (errors.phone) setErrors({ ...errors, phone: '' });
            }}
            keyboardType="phone-pad"
            mode="outlined"
            style={styles.input}
            error={!!errors.phone}
            left={<TextInput.Icon icon="phone" />}
          />
          {errors.phone ? (
            <HelperText type="error" visible={!!errors.phone}>
              {errors.phone}
            </HelperText>
          ) : null}

          <TextInput
            label="Address"
            value={formData.address}
            onChangeText={(text) => setFormData({ ...formData, address: text })}
            mode="outlined"
            multiline
            numberOfLines={3}
            style={styles.input}
            left={<TextInput.Icon icon="map-marker" />}
          />

          <View style={styles.infoSection}>
            <Text variant="labelSmall" style={styles.infoLabel}>
              Subscription Plan
            </Text>
            <Text variant="bodyMedium" style={styles.infoValue}>
              {organization.subscription_plan?.toUpperCase() || 'BASIC'}
            </Text>
          </View>

          <View style={styles.infoSection}>
            <Text variant="labelSmall" style={styles.infoLabel}>
              Status
            </Text>
            <Text variant="bodyMedium" style={styles.infoValue}>
              {organization.status?.toUpperCase() || 'ACTIVE'}
            </Text>
          </View>

          <Button
            mode="contained"
            onPress={handleSave}
            loading={loading}
            disabled={loading}
            style={styles.saveButton}
          >
            Save Changes
          </Button>

          <Button
            mode="outlined"
            onPress={() => navigation.goBack()}
            disabled={loading}
            style={styles.cancelButton}
          >
            Cancel
          </Button>
        </Surface>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.md,
  },
  formCard: {
    padding: spacing.lg,
    borderRadius: 16,
  },
  title: {
    marginBottom: spacing.sm,
    fontWeight: '600',
  },
  subtitle: {
    marginBottom: spacing.lg,
    opacity: 0.7,
  },
  label: {
    marginBottom: spacing.sm,
    marginTop: spacing.sm,
  },
  input: {
    marginBottom: spacing.sm,
  },
  segmented: {
    marginBottom: spacing.md,
  },
  infoSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    marginBottom: spacing.sm,
  },
  infoLabel: {
    opacity: 0.6,
  },
  infoValue: {
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  saveButton: {
    marginTop: spacing.md,
    paddingVertical: spacing.xs,
  },
  cancelButton: {
    marginTop: spacing.sm,
    paddingVertical: spacing.xs,
  },
});
