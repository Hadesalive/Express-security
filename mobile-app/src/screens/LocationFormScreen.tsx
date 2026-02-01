import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { Text, TextInput, Button, SegmentedButtons, ActivityIndicator } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../contexts/AuthContext';
import { useTheme as useThemeContext } from '../contexts/ThemeContext';
import { supabase } from '../lib/supabase';
import { spacing, colorSchemes } from '../constants/theme';
import { ScreenHeader } from '../components/ScreenHeader';
import { ClientLocation } from '../types';

interface LocationFormScreenProps {
  navigation: any;
  route: any;
}

export const LocationFormScreen = ({ navigation, route }: LocationFormScreenProps) => {
  const { clientId, location, clientName } = route.params;
  const { user } = useAuth();
  const insets = useSafeAreaInsets();
  const { isDark } = useThemeContext();
  const colors = colorSchemes[isDark ? 'dark' : 'light'];
  const isEditing = !!location;

  const [loading, setLoading] = useState(false);
  const [locationCode, setLocationCode] = useState(location?.location_code || '');
  const [locationName, setLocationName] = useState(location?.location_name || '');
  const [address, setAddress] = useState(location?.address || '');
  const [contactPerson, setContactPerson] = useState(location?.contact_person || '');
  const [contactPhone, setContactPhone] = useState(location?.contact_phone || '');
  const [locationType, setLocationType] = useState(location?.location_type || 'office');
  const [status, setStatus] = useState<'active' | 'inactive'>(location?.status || 'active');
  const [notes, setNotes] = useState(location?.notes || '');

  const dynamicStyles = {
    container: { backgroundColor: colors.background },
    inputContainer: {
      backgroundColor: isDark ? '#1C2938' : '#FFFFFF',
      borderColor: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
    },
    label: { color: colors.textSecondary },
  };

  const handleSave = async () => {
    // Validation
    if (!locationName.trim()) {
      Alert.alert('Validation Error', 'Location name is required');
      return;
    }

    setLoading(true);

    try {
      const locationData = {
        org_id: user!.org_id,
        client_id: clientId,
        location_code: locationCode.trim() || null,
        location_name: locationName.trim(),
        address: address.trim() || null,
        contact_person: contactPerson.trim() || null,
        contact_phone: contactPhone.trim() || null,
        location_type: locationType,
        status,
        notes: notes.trim() || null,
        updated_at: new Date().toISOString(),
      };

      if (isEditing) {
        const { error } = await supabase
          .from('client_locations')
          .update(locationData)
          .eq('id', location.id);

        if (error) throw error;
        Alert.alert('Success', 'Location updated successfully');
      } else {
        const { error } = await supabase
          .from('client_locations')
          .insert(locationData);

        if (error) throw error;
        Alert.alert('Success', 'Location added successfully');
      }

      navigation.goBack();
    } catch (error: any) {
      console.error('Error saving location:', error);
      Alert.alert('Error', error.message || 'Failed to save location');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={[styles.container, dynamicStyles.container]}>
      <ScreenHeader
        title={isEditing ? 'Edit Location' : 'Add Location'}
        showBack={true}
      />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + spacing.xl }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Client Info */}
        <View style={styles.clientInfo}>
          <Text variant="bodySmall" style={dynamicStyles.label}>
            Adding location for
          </Text>
          <Text variant="titleMedium" style={{ color: colors.text }}>
            {clientName}
          </Text>
        </View>

        {/* Location Code */}
        <View style={styles.inputGroup}>
          <Text variant="labelMedium" style={[styles.inputLabel, dynamicStyles.label]}>
            Location Code (Optional)
          </Text>
          <View style={[styles.inputContainer, dynamicStyles.inputContainer]}>
            <TextInput
              mode="flat"
              value={locationCode}
              onChangeText={setLocationCode}
              placeholder="e.g., LOC-001"
              style={styles.input}
              underlineColor="transparent"
              activeUnderlineColor="transparent"
              placeholderTextColor={colors.textTertiary}
            />
          </View>
        </View>

        {/* Location Name */}
        <View style={styles.inputGroup}>
          <Text variant="labelMedium" style={[styles.inputLabel, dynamicStyles.label]}>
            Location Name *
          </Text>
          <View style={[styles.inputContainer, dynamicStyles.inputContainer]}>
            <TextInput
              mode="flat"
              value={locationName}
              onChangeText={setLocationName}
              placeholder="e.g., Main Branch, North Entrance"
              style={styles.input}
              underlineColor="transparent"
              activeUnderlineColor="transparent"
              placeholderTextColor={colors.textTertiary}
            />
          </View>
        </View>

        {/* Address */}
        <View style={styles.inputGroup}>
          <Text variant="labelMedium" style={[styles.inputLabel, dynamicStyles.label]}>
            Address
          </Text>
          <View style={[styles.inputContainer, dynamicStyles.inputContainer]}>
            <TextInput
              mode="flat"
              value={address}
              onChangeText={setAddress}
              placeholder="Full address"
              multiline
              numberOfLines={3}
              style={[styles.input, styles.textArea]}
              underlineColor="transparent"
              activeUnderlineColor="transparent"
              placeholderTextColor={colors.textTertiary}
            />
          </View>
        </View>

        {/* Location Type */}
        <View style={styles.inputGroup}>
          <Text variant="labelMedium" style={[styles.inputLabel, dynamicStyles.label]}>
            Location Type
          </Text>
          <SegmentedButtons
            value={locationType}
            onValueChange={setLocationType}
            buttons={[
              { value: 'office', label: 'Office' },
              { value: 'branch', label: 'Branch' },
              { value: 'warehouse', label: 'Warehouse' },
              { value: 'site', label: 'Site' },
            ]}
            style={styles.segmented}
            theme={{
              colors: {
                secondaryContainer: isDark ? '#2A3942' : '#E9EDEF',
                onSecondaryContainer: isDark ? '#FFFFFF' : '#000000',
              },
            }}
          />
        </View>

        {/* Contact Person */}
        <View style={styles.inputGroup}>
          <Text variant="labelMedium" style={[styles.inputLabel, dynamicStyles.label]}>
            Contact Person
          </Text>
          <View style={[styles.inputContainer, dynamicStyles.inputContainer]}>
            <TextInput
              mode="flat"
              value={contactPerson}
              onChangeText={setContactPerson}
              placeholder="Name"
              style={styles.input}
              underlineColor="transparent"
              activeUnderlineColor="transparent"
              placeholderTextColor={colors.textTertiary}
            />
          </View>
        </View>

        {/* Contact Phone */}
        <View style={styles.inputGroup}>
          <Text variant="labelMedium" style={[styles.inputLabel, dynamicStyles.label]}>
            Contact Phone
          </Text>
          <View style={[styles.inputContainer, dynamicStyles.inputContainer]}>
            <TextInput
              mode="flat"
              value={contactPhone}
              onChangeText={setContactPhone}
              placeholder="Phone number"
              keyboardType="phone-pad"
              style={styles.input}
              underlineColor="transparent"
              activeUnderlineColor="transparent"
              placeholderTextColor={colors.textTertiary}
            />
          </View>
        </View>

        {/* Status */}
        <View style={styles.inputGroup}>
          <Text variant="labelMedium" style={[styles.inputLabel, dynamicStyles.label]}>
            Status
          </Text>
          <SegmentedButtons
            value={status}
            onValueChange={(value) => setStatus(value as 'active' | 'inactive')}
            buttons={[
              { value: 'active', label: 'Active' },
              { value: 'inactive', label: 'Inactive' },
            ]}
            style={styles.segmented}
            theme={{
              colors: {
                secondaryContainer: isDark ? '#2A3942' : '#E9EDEF',
                onSecondaryContainer: isDark ? '#FFFFFF' : '#000000',
              },
            }}
          />
        </View>

        {/* Notes */}
        <View style={styles.inputGroup}>
          <Text variant="labelMedium" style={[styles.inputLabel, dynamicStyles.label]}>
            Notes
          </Text>
          <View style={[styles.inputContainer, dynamicStyles.inputContainer]}>
            <TextInput
              mode="flat"
              value={notes}
              onChangeText={setNotes}
              placeholder="Additional notes"
              multiline
              numberOfLines={4}
              style={[styles.input, styles.textArea]}
              underlineColor="transparent"
              activeUnderlineColor="transparent"
              placeholderTextColor={colors.textTertiary}
            />
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.buttonContainer}>
          <Button
            mode="outlined"
            onPress={() => navigation.goBack()}
            style={styles.button}
            disabled={loading}
          >
            Cancel
          </Button>
          <Button
            mode="contained"
            onPress={handleSave}
            loading={loading}
            disabled={loading}
            style={styles.button}
            buttonColor={isDark ? '#60A5FA' : '#007AFF'}
          >
            {isEditing ? 'Update' : 'Add Location'}
          </Button>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    padding: spacing.md,
  },
  clientInfo: {
    marginBottom: spacing.lg,
    padding: spacing.md,
    borderRadius: 12,
    backgroundColor: 'rgba(96, 165, 250, 0.1)',
  },
  inputGroup: {
    marginBottom: spacing.lg,
  },
  inputLabel: {
    marginBottom: spacing.sm,
    fontWeight: '500',
  },
  inputContainer: {
    borderRadius: 12,
    borderWidth: 1,
    overflow: 'hidden',
  },
  input: {
    backgroundColor: 'transparent',
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  segmented: {
    marginTop: spacing.xs,
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.lg,
  },
  button: {
    flex: 1,
    borderRadius: 12,
  },
});
