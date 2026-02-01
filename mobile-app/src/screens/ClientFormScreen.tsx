import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { TextInput, Button, Text, Surface, HelperText } from 'react-native-paper';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { spacing } from '../constants/theme';

interface ClientFormScreenProps {
  navigation: any;
  route: any;
}

export const ClientFormScreen = ({ navigation, route }: ClientFormScreenProps) => {
  const { organization } = useAuth();
  const client = route.params?.client;
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    client_code: '',
    name: '',
    email: '',
    phone: '',
    address: '',
    tax_id: '',
    contact_person: '',
    status: 'active',
  });
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  useEffect(() => {
    if (client) {
      setFormData({
        client_code: client.client_code || '',
        name: client.name || '',
        email: client.email || '',
        phone: client.phone || '',
        address: client.address || '',
        tax_id: client.tax_id || '',
        contact_person: client.contact_person || '',
        status: client.status || 'active',
      });
    }
  }, [client]);

  const validate = () => {
    const newErrors: { [key: string]: string } = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Client name is required';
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
      if (client) {
        // Update existing client
        const { error } = await supabase
          .from('clients')
          .update({
            client_code: formData.client_code.trim() || null,
            name: formData.name.trim(),
            email: formData.email.trim() || null,
            phone: formData.phone.trim() || null,
            address: formData.address.trim() || null,
            tax_id: formData.tax_id.trim() || null,
            contact_person: formData.contact_person.trim() || null,
            status: formData.status,
          })
          .eq('id', client.id);

        if (error) throw error;
      } else {
        // Create new client
        const { error } = await supabase.from('clients').insert({
          org_id: organization.id,
          client_code: formData.client_code.trim() || null,
          name: formData.name.trim(),
          email: formData.email.trim() || null,
          phone: formData.phone.trim() || null,
          address: formData.address.trim() || null,
          tax_id: formData.tax_id.trim() || null,
          contact_person: formData.contact_person.trim() || null,
          status: formData.status,
        });

        if (error) throw error;
      }

      Alert.alert('Success', client ? 'Client updated successfully' : 'Client created successfully', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (error: any) {
      console.error('Error saving client:', error);
      Alert.alert('Error', error.message || 'Failed to save client');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Surface style={styles.formCard} elevation={2}>
          <Text variant="headlineSmall" style={styles.title}>
            {client ? 'Edit Client' : 'Add Client'}
          </Text>

          <TextInput
            label="Client Name *"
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

          <TextInput
            label="Client Code"
            value={formData.client_code}
            onChangeText={(text) => setFormData({ ...formData, client_code: text })}
            mode="outlined"
            style={styles.input}
            left={<TextInput.Icon icon="identifier" />}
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

          <TextInput
            label="Tax ID"
            value={formData.tax_id}
            onChangeText={(text) => setFormData({ ...formData, tax_id: text })}
            mode="outlined"
            style={styles.input}
            left={<TextInput.Icon icon="file-document" />}
          />

          <TextInput
            label="Contact Person"
            value={formData.contact_person}
            onChangeText={(text) => setFormData({ ...formData, contact_person: text })}
            mode="outlined"
            style={styles.input}
            left={<TextInput.Icon icon="account" />}
          />

          <Button
            mode="contained"
            onPress={handleSave}
            loading={loading}
            disabled={loading}
            style={styles.saveButton}
          >
            {client ? 'Update Client' : 'Create Client'}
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
    marginBottom: spacing.lg,
    fontWeight: '600',
  },
  input: {
    marginBottom: spacing.sm,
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
