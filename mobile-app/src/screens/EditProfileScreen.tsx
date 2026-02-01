import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { TextInput, Button, Text, Surface, HelperText } from 'react-native-paper';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { spacing } from '../constants/theme';

interface EditProfileScreenProps {
  navigation: any;
}

export const EditProfileScreen = ({ navigation }: EditProfileScreenProps) => {
  const { user, refreshUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
  });
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  useEffect(() => {
    if (user) {
      setFormData({
        firstName: user.first_name || '',
        lastName: user.last_name || '',
        email: user.email || '',
        phone: user.phone || '',
      });
    }
  }, [user]);

  const validate = () => {
    const newErrors: { [key: string]: string } = {};

    if (!formData.firstName.trim()) {
      newErrors.firstName = 'First name is required';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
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

    if (!user) {
      Alert.alert('Error', 'User not found');
      return;
    }

    setLoading(true);

    try {
      // Update user record in users table
      const { error: userError } = await supabase
        .from('users')
        .update({
          first_name: formData.firstName.trim(),
          last_name: formData.lastName.trim(),
          phone: formData.phone.trim() || null,
        })
        .eq('id', user.id);

      if (userError) throw userError;

      // If email changed, update auth email
      if (formData.email !== user.email) {
        const { error: emailError } = await supabase.auth.updateUser({
          email: formData.email.trim(),
        });

        if (emailError) {
          // If email update fails, revert the user table update
          await supabase
            .from('users')
            .update({ email: user.email })
            .eq('id', user.id);
          throw emailError;
        }

        // Update email in users table
        await supabase
          .from('users')
          .update({ email: formData.email.trim() })
          .eq('id', user.id);
      }

      // Refresh user data
      await refreshUser();

      Alert.alert('Success', 'Profile updated successfully', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (error: any) {
      console.error('Error updating profile:', error);
      Alert.alert('Error', error.message || 'Failed to update profile');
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
            Edit Profile
          </Text>

          <TextInput
            label="First Name *"
            value={formData.firstName}
            onChangeText={(text) => {
              setFormData({ ...formData, firstName: text });
              if (errors.firstName) setErrors({ ...errors, firstName: '' });
            }}
            mode="outlined"
            style={styles.input}
            error={!!errors.firstName}
            left={<TextInput.Icon icon="account" />}
          />
          {errors.firstName ? (
            <HelperText type="error" visible={!!errors.firstName}>
              {errors.firstName}
            </HelperText>
          ) : null}

          <TextInput
            label="Last Name"
            value={formData.lastName}
            onChangeText={(text) => setFormData({ ...formData, lastName: text })}
            mode="outlined"
            style={styles.input}
            left={<TextInput.Icon icon="account" />}
          />

          <TextInput
            label="Email *"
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
