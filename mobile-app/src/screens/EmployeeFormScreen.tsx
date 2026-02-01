import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Alert, Pressable } from 'react-native';
import {
  TextInput,
  Button,
  Text,
  SegmentedButtons,
  Avatar,
  HelperText,
  ActivityIndicator,
} from 'react-native-paper';
import * as ImagePicker from 'expo-image-picker';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../contexts/AuthContext';
import { useTheme as useThemeContext } from '../contexts/ThemeContext';
import { useScroll } from '../contexts/ScrollContext';
import { supabase } from '../lib/supabase';
import { Employee } from '../types';
import { spacing, colorSchemes } from '../constants/theme';
import { getInitials } from '../utils/formatters';
import { uploadImage } from '../utils/storage';
import { ScreenHeader } from '../components/ScreenHeader';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

export const EmployeeFormScreen = ({ route, navigation }: any) => {
  const { employee } = route.params || {};
  const { user, organization } = useAuth();
  const insets = useSafeAreaInsets();
  const { isDark } = useThemeContext();
  const { setScrollingDown } = useScroll();
  const colors = colorSchemes[isDark ? 'dark' : 'light'];
  const isEdit = !!employee;
  const [lastScrollY, setLastScrollY] = useState(0);

  const [loading, setLoading] = useState(false);
  const [photoUri, setPhotoUri] = useState(employee?.photo_url || '');
  
  // Form state
  const [formData, setFormData] = useState({
    employee_id: employee?.employee_id || '',
    first_name: employee?.first_name || '',
    last_name: employee?.last_name || '',
    email: employee?.email || '',
    phone: employee?.phone || '',
    designation: employee?.designation || '',
    department: employee?.department || '',
    employee_type: employee?.employee_type || 'internal',
    employment_type: employee?.employment_type || 'full_time',
    status: employee?.status || 'active',
    hire_date: employee?.hire_date || new Date().toISOString().split('T')[0],
    emergency_contact_name: employee?.emergency_contact_name || '',
    emergency_contact_phone: employee?.emergency_contact_phone || '',
    id_card_number: employee?.id_card_number || '',
    availability_status: employee?.availability_status || 'available',
  });

  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const handleScroll = (event: any) => {
    const currentScrollY = event.nativeEvent.contentOffset.y;
    const scrollingDown = currentScrollY > lastScrollY && currentScrollY > 10;
    setScrollingDown(scrollingDown);
    setLastScrollY(currentScrollY);
  };

  const isStaffing = organization?.business_type === 'staffing' || 
                     organization?.business_type === 'hybrid';
  const isSecurity = organization?.business_type === 'security' || 
                     organization?.business_type === 'hybrid';

  useEffect(() => {
    // Auto-generate employee ID if creating new
    if (!isEdit && !formData.employee_id) {
      generateEmployeeId();
    }
  }, []);

  const generateEmployeeId = async () => {
    try {
      const { count } = await supabase
        .from('employees')
        .select('*', { count: 'exact', head: true })
        .eq('org_id', user!.org_id);

      const newId = `EMP${String((count || 0) + 1).padStart(4, '0')}`;
      setFormData({ ...formData, employee_id: newId });
    } catch (error) {
      console.error('Error generating employee ID:', error);
    }
  };

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (status !== 'granted') {
      Alert.alert('Permission Denied', 'We need camera roll permissions to select a photo');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setPhotoUri(result.assets[0].uri);
    }
  };

  const validateForm = (): boolean => {
    const newErrors: { [key: string]: string } = {};

    if (!formData.employee_id.trim()) {
      newErrors.employee_id = 'Employee ID is required';
    }
    if (!formData.first_name.trim()) {
      newErrors.first_name = 'First name is required';
    }
    if (!formData.last_name.trim()) {
      newErrors.last_name = 'Last name is required';
    }
    if (formData.email && !/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Invalid email format';
    }
    if (formData.phone && !/^\+?[\d\s-()]+$/.test(formData.phone)) {
      newErrors.phone = 'Invalid phone number';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validateForm()) {
      Alert.alert('Validation Error', 'Please fix the errors before saving');
      return;
    }

    setLoading(true);

    try {
      let photoUrl = employee?.photo_url || null;

      // Upload photo if changed
      if (photoUri && photoUri !== employee?.photo_url) {
        // Check if it's a local URI (starts with file:// or content://)
        if (photoUri.startsWith('file://') || photoUri.startsWith('content://') || photoUri.startsWith('ph://')) {
          // Upload to Supabase Storage (optional - continue even if it fails)
          try {
            photoUrl = await uploadImage(photoUri, 'employees');
          } catch (uploadError) {
            console.warn('Photo upload failed (continuing without upload):', uploadError);
            // Continue with local URI for now - can set up policies later
            photoUrl = photoUri;
          }
        } else {
          // Already a URL (from Supabase or external)
          photoUrl = photoUri;
        }
      }

      const employeeData = {
        org_id: user!.org_id,
        ...formData,
        photo_url: photoUrl,
      };

      if (isEdit) {
        const { error } = await supabase
          .from('employees')
          .update(employeeData)
          .eq('id', employee.id);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('employees')
          .insert(employeeData);

        if (error) throw error;
      }

      Alert.alert(
        'Success',
        `Employee ${isEdit ? 'updated' : 'created'} successfully`,
        [{ text: 'OK', onPress: () => navigation.goBack() }]
      );
    } catch (error: any) {
      console.error('Error saving employee:', error);
      Alert.alert('Error', error.message || 'Failed to save employee');
    } finally {
      setLoading(false);
    }
  };

  const dynamicStyles = {
    container: { backgroundColor: colors.background },
    sectionTitle: { color: colors.text },
    sectionSubtitle: { color: colors.textSecondary },
    inputContainer: { 
      backgroundColor: isDark ? '#1F1F1F' : '#F0F2F5',
      borderColor: 'transparent',
    },
    inputText: { color: colors.text },
    label: { color: colors.text },
    avatarBg: { backgroundColor: isDark ? 'rgba(96, 165, 250, 0.2)' : 'rgba(0, 122, 255, 0.1)' },
    photoContainerBg: {
      backgroundColor: isDark ? '#1F1F1F' : '#F0F2F5',
    },
    inputError: {
      borderColor: '#FF3B30',
      borderWidth: 1,
      backgroundColor: isDark ? 'rgba(255, 59, 48, 0.1)' : 'rgba(255, 59, 48, 0.05)',
    },
    cancelButton: {
      borderColor: isDark ? '#2A3942' : '#D1D5DB',
    },
    cancelButtonText: {
      color: colors.text,
    },
  };

  return (
    <View style={[styles.container, dynamicStyles.container]}>
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + spacing.xl + 80 }]}
        showsVerticalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        keyboardShouldPersistTaps="handled"
      >
        <ScreenHeader 
          title={isEdit ? 'Edit Employee' : 'New Employee'} 
          showBack={true}
        />
        {/* Photo Section */}
        <View style={styles.photoSection}>
          <Pressable 
            onPress={pickImage} 
            style={({ pressed }) => [
              styles.photoPressable,
              { opacity: pressed ? 0.7 : 1 },
            ]}
          >
            <View style={[styles.photoContainer, dynamicStyles.photoContainerBg]}>
              {photoUri ? (
                <Avatar.Image size={100} source={{ uri: photoUri }} />
              ) : (
                <View style={styles.avatarPlaceholder}>
                  <Icon 
                    name="account" 
                    size={48} 
                    color={isDark ? 'rgba(255, 255, 255, 0.4)' : 'rgba(0, 0, 0, 0.3)'} 
                  />
                </View>
              )}
              <View style={[
                styles.cameraButton,
                { 
                  backgroundColor: isDark ? '#60A5FA' : '#007AFF',
                },
              ]}>
                <Icon name="camera" size={16} color="#FFFFFF" />
              </View>
            </View>
          </Pressable>
          <Text variant="bodySmall" style={[styles.photoHint, { color: colors.textSecondary }]}>
            Tap to add or change photo
          </Text>
        </View>

        {/* Basic Information Section */}
        <View style={styles.section}>
          <Text variant="titleMedium" style={[styles.sectionTitle, dynamicStyles.sectionTitle]}>
            Basic Information
          </Text>
          <View style={[styles.sectionDivider, { backgroundColor: colors.border }]} />

          <View style={styles.fieldContainer}>
            <View style={[styles.inputContainer, dynamicStyles.inputContainer, errors.employee_id && dynamicStyles.inputError]}>
              <TextInput
                label="Employee ID *"
                value={formData.employee_id}
                onChangeText={(text) => setFormData({ ...formData, employee_id: text })}
                mode="flat"
                style={[styles.input, dynamicStyles.inputText]}
                contentStyle={dynamicStyles.inputText}
                error={!!errors.employee_id}
                disabled={isEdit}
                placeholderTextColor={colors.textTertiary}
                underlineColorAndroid="transparent"
                underlineColor="transparent"
                activeUnderlineColor="transparent"
              />
            </View>
            {errors.employee_id && (
              <HelperText type="error" style={styles.errorText} visible={true}>
                {errors.employee_id}
              </HelperText>
            )}
          </View>

          <View style={styles.fieldContainer}>
            <View style={[styles.inputContainer, dynamicStyles.inputContainer, errors.first_name && dynamicStyles.inputError]}>
              <TextInput
                label="First Name *"
                value={formData.first_name}
                onChangeText={(text) => setFormData({ ...formData, first_name: text })}
                mode="flat"
                style={[styles.input, dynamicStyles.inputText]}
                contentStyle={dynamicStyles.inputText}
                error={!!errors.first_name}
                placeholderTextColor={colors.textTertiary}
                underlineColorAndroid="transparent"
                underlineColor="transparent"
                activeUnderlineColor="transparent"
              />
            </View>
            {errors.first_name && (
              <HelperText type="error" style={styles.errorText} visible={true}>
                {errors.first_name}
              </HelperText>
            )}
          </View>

          <View style={styles.fieldContainer}>
            <View style={[styles.inputContainer, dynamicStyles.inputContainer, errors.last_name && dynamicStyles.inputError]}>
              <TextInput
                label="Last Name *"
                value={formData.last_name}
                onChangeText={(text) => setFormData({ ...formData, last_name: text })}
                mode="flat"
                style={[styles.input, dynamicStyles.inputText]}
                contentStyle={dynamicStyles.inputText}
                error={!!errors.last_name}
                placeholderTextColor={colors.textTertiary}
                underlineColorAndroid="transparent"
                underlineColor="transparent"
                activeUnderlineColor="transparent"
              />
            </View>
            {errors.last_name && (
              <HelperText type="error" style={styles.errorText} visible={true}>
                {errors.last_name}
              </HelperText>
            )}
          </View>

          <View style={styles.fieldContainer}>
            <View style={[styles.inputContainer, dynamicStyles.inputContainer, errors.email && dynamicStyles.inputError]}>
              <TextInput
                label="Email"
                value={formData.email}
                onChangeText={(text) => setFormData({ ...formData, email: text })}
                mode="flat"
                style={[styles.input, dynamicStyles.inputText]}
                contentStyle={dynamicStyles.inputText}
                keyboardType="email-address"
                autoCapitalize="none"
                error={!!errors.email}
                placeholderTextColor={colors.textTertiary}
                underlineColorAndroid="transparent"
                underlineColor="transparent"
                activeUnderlineColor="transparent"
              />
            </View>
            {errors.email && (
              <HelperText type="error" style={styles.errorText} visible={true}>
                {errors.email}
              </HelperText>
            )}
          </View>

          <View style={styles.fieldContainer}>
            <View style={[styles.inputContainer, dynamicStyles.inputContainer, errors.phone && dynamicStyles.inputError]}>
              <TextInput
                label="Phone"
                value={formData.phone}
                onChangeText={(text) => setFormData({ ...formData, phone: text })}
                mode="flat"
                style={[styles.input, dynamicStyles.inputText]}
                contentStyle={dynamicStyles.inputText}
                keyboardType="phone-pad"
                error={!!errors.phone}
                placeholderTextColor={colors.textTertiary}
                underlineColorAndroid="transparent"
                underlineColor="transparent"
                activeUnderlineColor="transparent"
              />
            </View>
            {errors.phone && (
              <HelperText type="error" style={styles.errorText} visible={true}>
                {errors.phone}
              </HelperText>
            )}
          </View>
        </View>

        {/* Employment Details Section */}
        <View style={styles.section}>
          <Text variant="titleMedium" style={[styles.sectionTitle, dynamicStyles.sectionTitle]}>
            Employment Details
          </Text>
          <View style={[styles.sectionDivider, { backgroundColor: colors.border }]} />
          
          <View style={styles.fieldContainer}>
            <View style={[styles.inputContainer, dynamicStyles.inputContainer]}>
              <TextInput
                label="Designation"
                value={formData.designation}
                onChangeText={(text) => setFormData({ ...formData, designation: text })}
                mode="flat"
                style={[styles.input, dynamicStyles.inputText]}
                contentStyle={dynamicStyles.inputText}
                placeholderTextColor={colors.textTertiary}
                underlineColorAndroid="transparent"
                underlineColor="transparent"
                activeUnderlineColor="transparent"
              />
            </View>
          </View>

          <View style={styles.fieldContainer}>
            <View style={[styles.inputContainer, dynamicStyles.inputContainer]}>
              <TextInput
                label="Department"
                value={formData.department}
                onChangeText={(text) => setFormData({ ...formData, department: text })}
                mode="flat"
                style={[styles.input, dynamicStyles.inputText]}
                contentStyle={dynamicStyles.inputText}
                placeholderTextColor={colors.textTertiary}
                underlineColorAndroid="transparent"
                underlineColor="transparent"
                activeUnderlineColor="transparent"
              />
            </View>
          </View>

          <View style={styles.segmentedContainer}>
            <Text variant="bodySmall" style={[styles.label, dynamicStyles.label]}>
              Employee Type *
            </Text>
            <SegmentedButtons
              value={formData.employee_type}
              onValueChange={(value) => setFormData({ ...formData, employee_type: value })}
              buttons={[
                { value: 'internal', label: 'Internal' },
                ...(isSecurity ? [{ value: 'security_guard', label: 'Guard' }] : []),
                ...(isStaffing ? [
                  { value: 'candidate', label: 'Candidate' },
                  { value: 'placed', label: 'Placed' },
                ] : []),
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

          <View style={styles.segmentedContainer}>
            <Text variant="bodySmall" style={[styles.label, dynamicStyles.label]}>
              Employment Type *
            </Text>
            <SegmentedButtons
              value={formData.employment_type}
              onValueChange={(value) => setFormData({ ...formData, employment_type: value })}
              buttons={[
                { value: 'full_time', label: 'Full Time' },
                { value: 'part_time', label: 'Part Time' },
                { value: 'contract', label: 'Contract' },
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

          <View style={styles.segmentedContainer}>
            <Text variant="bodySmall" style={[styles.label, dynamicStyles.label]}>
              Status *
            </Text>
            <SegmentedButtons
              value={formData.status}
              onValueChange={(value) => setFormData({ ...formData, status: value })}
              buttons={[
                { value: 'active', label: 'Active' },
                { value: 'inactive', label: 'Inactive' },
                ...(isStaffing ? [{ value: 'available_for_placement', label: 'Available' }] : []),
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

          <View style={styles.fieldContainer}>
            <View style={[styles.inputContainer, dynamicStyles.inputContainer]}>
              <TextInput
                label="Hire Date"
                value={formData.hire_date}
                onChangeText={(text) => setFormData({ ...formData, hire_date: text })}
                mode="flat"
                style={[styles.input, dynamicStyles.inputText]}
                contentStyle={dynamicStyles.inputText}
                placeholder="YYYY-MM-DD"
                placeholderTextColor={colors.textTertiary}
                underlineColorAndroid="transparent"
                underlineColor="transparent"
                activeUnderlineColor="transparent"
              />
            </View>
          </View>

          {isStaffing && (
            <View style={styles.segmentedContainer}>
              <Text variant="bodySmall" style={[styles.label, dynamicStyles.label]}>
                Availability Status
              </Text>
              <SegmentedButtons
                value={formData.availability_status}
                onValueChange={(value) => setFormData({ ...formData, availability_status: value })}
                buttons={[
                  { value: 'available', label: 'Available' },
                  { value: 'placed', label: 'Placed' },
                  { value: 'unavailable', label: 'Unavailable' },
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
          )}
        </View>

        {/* Additional Information Section */}
        <View style={styles.section}>
          <Text variant="titleMedium" style={[styles.sectionTitle, dynamicStyles.sectionTitle]}>
            Additional Information
          </Text>
          <View style={[styles.sectionDivider, { backgroundColor: colors.border }]} />

          <View style={styles.fieldContainer}>
            <View style={[styles.inputContainer, dynamicStyles.inputContainer]}>
              <TextInput
                label="ID Card Number"
                value={formData.id_card_number}
                onChangeText={(text) => setFormData({ ...formData, id_card_number: text })}
                mode="flat"
                style={[styles.input, dynamicStyles.inputText]}
                contentStyle={dynamicStyles.inputText}
                placeholderTextColor={colors.textTertiary}
                underlineColorAndroid="transparent"
                underlineColor="transparent"
                activeUnderlineColor="transparent"
              />
            </View>
          </View>

          <View style={styles.fieldContainer}>
            <View style={[styles.inputContainer, dynamicStyles.inputContainer]}>
              <TextInput
                label="Emergency Contact Name"
                value={formData.emergency_contact_name}
                onChangeText={(text) => setFormData({ ...formData, emergency_contact_name: text })}
                mode="flat"
                style={[styles.input, dynamicStyles.inputText]}
                contentStyle={dynamicStyles.inputText}
                placeholderTextColor={colors.textTertiary}
                underlineColorAndroid="transparent"
                underlineColor="transparent"
                activeUnderlineColor="transparent"
              />
            </View>
          </View>

          <View style={styles.fieldContainer}>
            <View style={[styles.inputContainer, dynamicStyles.inputContainer]}>
              <TextInput
                label="Emergency Contact Phone"
                value={formData.emergency_contact_phone}
                onChangeText={(text) => setFormData({ ...formData, emergency_contact_phone: text })}
                mode="flat"
                style={[styles.input, dynamicStyles.inputText]}
                contentStyle={dynamicStyles.inputText}
                keyboardType="phone-pad"
                placeholderTextColor={colors.textTertiary}
                underlineColorAndroid="transparent"
                underlineColor="transparent"
                activeUnderlineColor="transparent"
              />
            </View>
          </View>
        </View>

        {/* Actions */}
        <View style={styles.actions}>
          <Button 
            mode="outlined" 
            onPress={() => navigation.goBack()}
            style={[styles.button, dynamicStyles.cancelButton]}
            labelStyle={[styles.cancelButtonLabel, dynamicStyles.cancelButtonText]}
            disabled={loading}
          >
            Cancel
          </Button>
          <Button 
            mode="contained" 
            onPress={handleSave}
            style={[styles.button, styles.saveButton]}
            loading={loading}
            disabled={loading}
            buttonColor={isDark ? '#60A5FA' : '#007AFF'}
            textColor="#FFFFFF"
          >
            {isEdit ? 'Update' : 'Create'}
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
    backgroundColor: 'transparent',
  },
  scrollContent: {
    flexGrow: 1,
    paddingTop: spacing.md,
  },
  photoSection: {
    alignItems: 'center',
    marginBottom: spacing.xl,
    marginTop: spacing.lg,
    paddingHorizontal: spacing.md,
  },
  photoPressable: {
    alignItems: 'center',
  },
  photoContainer: {
    position: 'relative',
    marginBottom: spacing.sm,
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  avatarPlaceholder: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatar: {
    backgroundColor: 'transparent',
  },
  cameraButton: {
    position: 'absolute',
    bottom: 4,
    right: 4,
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 4,
  },
  photoHint: {
    fontSize: 13,
    fontWeight: '400',
    letterSpacing: -0.1,
    marginTop: spacing.xs,
  },
  sectionDivider: {
    height: StyleSheet.hairlineWidth,
    marginBottom: spacing.md,
    marginTop: spacing.xs,
  },
  fieldContainer: {
    marginBottom: spacing.sm,
  },
  section: {
    paddingHorizontal: spacing.md,
    marginBottom: spacing.xl,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    letterSpacing: -0.3,
    marginBottom: spacing.xs,
  },
  inputContainer: {
    borderRadius: 8,
    paddingHorizontal: spacing.md,
    minHeight: 52,
    justifyContent: 'center',
    borderWidth: 0,
  },
  input: {
    backgroundColor: 'transparent',
    fontSize: 16,
    paddingVertical: 0,
  },
  label: {
    marginBottom: spacing.sm,
    marginTop: spacing.md,
    fontSize: 13,
    fontWeight: '500',
    letterSpacing: -0.1,
  },
  segmentedContainer: {
    marginBottom: spacing.sm,
  },
  segmented: {
    marginTop: spacing.xs,
  },
  errorText: {
    marginTop: spacing.xs,
    marginLeft: spacing.sm,
    fontSize: 12,
    color: '#FF3B30',
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingTop: spacing.xl,
    paddingBottom: spacing.md,
    gap: spacing.md,
    marginTop: spacing.lg,
  },
  button: {
    flex: 1,
    borderRadius: 12,
  },
  cancelButtonLabel: {
    fontSize: 16,
    fontWeight: '600',
  },
  saveButton: {
    elevation: 0,
  },
});
