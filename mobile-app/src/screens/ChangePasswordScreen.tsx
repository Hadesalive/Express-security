import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { TextInput, Button, Text, Surface, HelperText } from 'react-native-paper';
import { supabase } from '../lib/supabase';
import { spacing } from '../constants/theme';

interface ChangePasswordScreenProps {
  navigation: any;
}

export const ChangePasswordScreen = ({ navigation }: ChangePasswordScreenProps) => {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  });
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const validate = () => {
    const newErrors: { [key: string]: string } = {};

    if (!formData.currentPassword) {
      newErrors.currentPassword = 'Current password is required';
    }

    if (!formData.newPassword) {
      newErrors.newPassword = 'New password is required';
    } else if (formData.newPassword.length < 6) {
      newErrors.newPassword = 'Password must be at least 6 characters';
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your new password';
    } else if (formData.newPassword !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    if (formData.currentPassword === formData.newPassword) {
      newErrors.newPassword = 'New password must be different from current password';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChangePassword = async () => {
    if (!validate()) {
      return;
    }

    setLoading(true);

    try {
      // First verify current password by attempting to sign in
      const { data: { user } } = await supabase.auth.getUser();
      if (!user?.email) {
        throw new Error('User not found');
      }

      // Verify current password
      const { error: verifyError } = await supabase.auth.signInWithPassword({
        email: user.email,
        password: formData.currentPassword,
      });

      if (verifyError) {
        setErrors({ currentPassword: 'Current password is incorrect' });
        setLoading(false);
        return;
      }

      // Update password
      const { error: updateError } = await supabase.auth.updateUser({
        password: formData.newPassword,
      });

      if (updateError) throw updateError;

      Alert.alert('Success', 'Password changed successfully', [
        {
          text: 'OK',
          onPress: () => {
            setFormData({
              currentPassword: '',
              newPassword: '',
              confirmPassword: '',
            });
            navigation.goBack();
          },
        },
      ]);
    } catch (error: any) {
      console.error('Error changing password:', error);
      Alert.alert('Error', error.message || 'Failed to change password');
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
            Change Password
          </Text>

          <Text variant="bodyMedium" style={styles.subtitle}>
            Enter your current password and choose a new one
          </Text>

          <TextInput
            label="Current Password *"
            value={formData.currentPassword}
            onChangeText={(text) => {
              setFormData({ ...formData, currentPassword: text });
              if (errors.currentPassword) setErrors({ ...errors, currentPassword: '' });
            }}
            secureTextEntry={!showPasswords.current}
            mode="outlined"
            style={styles.input}
            error={!!errors.currentPassword}
            left={<TextInput.Icon icon="lock" />}
            right={
              <TextInput.Icon
                icon={showPasswords.current ? 'eye-off' : 'eye'}
                onPress={() =>
                  setShowPasswords({ ...showPasswords, current: !showPasswords.current })
                }
              />
            }
          />
          {errors.currentPassword ? (
            <HelperText type="error" visible={!!errors.currentPassword}>
              {errors.currentPassword}
            </HelperText>
          ) : null}

          <TextInput
            label="New Password *"
            value={formData.newPassword}
            onChangeText={(text) => {
              setFormData({ ...formData, newPassword: text });
              if (errors.newPassword) setErrors({ ...errors, newPassword: '' });
            }}
            secureTextEntry={!showPasswords.new}
            mode="outlined"
            style={styles.input}
            error={!!errors.newPassword}
            left={<TextInput.Icon icon="lock-outline" />}
            right={
              <TextInput.Icon
                icon={showPasswords.new ? 'eye-off' : 'eye'}
                onPress={() => setShowPasswords({ ...showPasswords, new: !showPasswords.new })}
              />
            }
          />
          {errors.newPassword ? (
            <HelperText type="error" visible={!!errors.newPassword}>
              {errors.newPassword}
            </HelperText>
          ) : (
            <HelperText type="info" visible={true}>
              Password must be at least 6 characters
            </HelperText>
          )}

          <TextInput
            label="Confirm New Password *"
            value={formData.confirmPassword}
            onChangeText={(text) => {
              setFormData({ ...formData, confirmPassword: text });
              if (errors.confirmPassword) setErrors({ ...errors, confirmPassword: '' });
            }}
            secureTextEntry={!showPasswords.confirm}
            mode="outlined"
            style={styles.input}
            error={!!errors.confirmPassword}
            left={<TextInput.Icon icon="lock-check" />}
            right={
              <TextInput.Icon
                icon={showPasswords.confirm ? 'eye-off' : 'eye'}
                onPress={() =>
                  setShowPasswords({ ...showPasswords, confirm: !showPasswords.confirm })
                }
              />
            }
          />
          {errors.confirmPassword ? (
            <HelperText type="error" visible={!!errors.confirmPassword}>
              {errors.confirmPassword}
            </HelperText>
          ) : null}

          <Button
            mode="contained"
            onPress={handleChangePassword}
            loading={loading}
            disabled={loading}
            style={styles.changeButton}
          >
            Change Password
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
  input: {
    marginBottom: spacing.sm,
  },
  changeButton: {
    marginTop: spacing.md,
    paddingVertical: spacing.xs,
  },
  cancelButton: {
    marginTop: spacing.sm,
    paddingVertical: spacing.xs,
  },
});
