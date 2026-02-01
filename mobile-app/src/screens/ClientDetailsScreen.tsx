import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Alert, Linking, Pressable } from 'react-native';
import { Text, Avatar, Chip, ActivityIndicator, FAB } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../contexts/AuthContext';
import { useTheme as useThemeContext } from '../contexts/ThemeContext';
import { supabase } from '../lib/supabase';
import { spacing, colorSchemes } from '../constants/theme';
import { ScreenHeader } from '../components/ScreenHeader';
import { ClientLocation } from '../types';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

interface ClientDetailsScreenProps {
  navigation: any;
  route: any;
}

export const ClientDetailsScreen = ({ navigation, route }: ClientDetailsScreenProps) => {
  const { clientId } = route.params;
  const { user, organization } = useAuth();
  const insets = useSafeAreaInsets();
  const { isDark } = useThemeContext();
  const colors = colorSchemes[isDark ? 'dark' : 'light'];
  const [client, setClient] = useState<any>(null);
  const [locations, setLocations] = useState<ClientLocation[]>([]);
  const [loading, setLoading] = useState(true);
  const [locationsLoading, setLocationsLoading] = useState(false);
  const [selectedTab, setSelectedTab] = useState('info');

  useEffect(() => {
    loadClient();
    loadLocations();
  }, []);

  const loadClient = async () => {
    try {
      const { data, error } = await supabase
        .from('clients')
        .select('*')
        .eq('id', clientId)
        .single();

      if (error) throw error;
      setClient(data);
    } catch (error: any) {
      console.error('Error loading client:', error);
      Alert.alert('Error', error.message || 'Failed to load client');
    } finally {
      setLoading(false);
    }
  };

  const loadLocations = async () => {
    if (!clientId) return;
    try {
      setLocationsLoading(true);
      const { data, error } = await supabase
        .from('client_locations')
        .select('*')
        .eq('client_id', clientId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setLocations(data || []);
    } catch (error) {
      console.error('Error loading locations:', error);
    } finally {
      setLocationsLoading(false);
    }
  };

  const handleEdit = () => {
    navigation.navigate('ClientForm', { client });
  };

  const handleAddLocation = () => {
    navigation.navigate('LocationForm', { clientId, clientName: client?.name });
  };

  const handleEditLocation = (location: ClientLocation) => {
    navigation.navigate('LocationForm', { clientId, location });
  };

  const handleDeleteLocation = (locationId: string) => {
    Alert.alert(
      'Delete Location',
      'Are you sure you want to delete this location?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const { error } = await supabase
                .from('client_locations')
                .delete()
                .eq('id', locationId);

              if (error) throw error;
              loadLocations();
            } catch (error) {
              console.error('Error deleting location:', error);
              Alert.alert('Error', 'Failed to delete location');
            }
          },
        },
      ]
    );
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return isDark ? '#52D788' : '#34C759';
      case 'inactive': return '#FF3B30';
      default: return '#6b7280';
    }
  };

  const dynamicStyles = {
    container: { backgroundColor: colors.background },
    loadingContainer: { backgroundColor: colors.background },
    infoOverlay: { backgroundColor: colors.background },
    infoRow: { borderBottomColor: colors.border },
    label: { color: colors.textSecondary },
    value: { color: colors.text },
    emptyText: { color: colors.textTertiary },
    emptyTitle: { color: colors.text },
  };

  if (loading) {
    return (
      <View style={[styles.loadingContainer, dynamicStyles.loadingContainer]}>
        <ActivityIndicator size="large" color={isDark ? '#60A5FA' : '#007AFF'} />
      </View>
    );
  }

  if (!client) {
    return (
      <View style={[styles.errorContainer, dynamicStyles.container]}>
        <Text variant="headlineSmall" style={dynamicStyles.value}>Client not found</Text>
      </View>
    );
  }

  const renderInfoTab = () => (
    <View style={styles.tabContent}>
      {/* Client Information */}
      <View style={styles.section}>
        <Text variant="titleSmall" style={[styles.sectionTitle, dynamicStyles.value]}>
          Client Information
        </Text>
        <View style={styles.sectionContent}>
          <InfoRow label="Client Code" value={client.client_code || 'N/A'} dynamicStyles={dynamicStyles} />
          <InfoRow label="Email" value={client.email || 'N/A'} dynamicStyles={dynamicStyles} />
          <InfoRow label="Phone" value={client.phone || 'N/A'} dynamicStyles={dynamicStyles} />
          <InfoRow label="Address" value={client.address || 'N/A'} dynamicStyles={dynamicStyles} />
          <InfoRow label="Tax ID" value={client.tax_id || 'N/A'} dynamicStyles={dynamicStyles} />
          <InfoRow label="Contact Person" value={client.contact_person || 'N/A'} dynamicStyles={dynamicStyles} isLast />
        </View>
      </View>
    </View>
  );

  const renderLocationsTab = () => (
    <View style={styles.tabContent}>
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text variant="titleSmall" style={[styles.sectionTitle, dynamicStyles.value]}>
            Locations ({locations.length})
          </Text>
          <Pressable
            onPress={handleAddLocation}
            style={({ pressed }) => [
              styles.addButton,
              { opacity: pressed ? 0.6 : 1 },
            ]}
          >
            <Icon name="plus" size={20} color={isDark ? '#60A5FA' : '#007AFF'} />
          </Pressable>
        </View>

        {locationsLoading ? (
          <ActivityIndicator size="small" style={styles.loader} />
        ) : locations.length === 0 ? (
          <View style={styles.emptyState}>
            <Icon name="map-marker-outline" size={48} color={colors.textTertiary} />
            <Text variant="titleMedium" style={[styles.emptyTitle, dynamicStyles.emptyTitle]}>
              No Locations
            </Text>
            <Text variant="bodySmall" style={[styles.emptyText, dynamicStyles.emptyText]}>
              Add locations where guards will be assigned
            </Text>
          </View>
        ) : (
          <View style={styles.sectionContent}>
            {locations.map((location, index) => (
              <Pressable
                key={location.id}
                onPress={() => handleEditLocation(location)}
                style={({ pressed }) => [
                  styles.locationItem,
                  {
                    backgroundColor: pressed
                      ? (isDark ? 'rgba(255, 255, 255, 0.03)' : 'rgba(0, 0, 0, 0.02)')
                      : 'transparent',
                    borderBottomColor: colors.border,
                  },
                  index === locations.length - 1 && { borderBottomWidth: 0 }
                ]}
              >
                <View style={styles.locationItemLeft}>
                  <View style={[styles.locationIcon, { backgroundColor: isDark ? 'rgba(96, 165, 250, 0.15)' : 'rgba(0, 122, 255, 0.1)' }]}>
                    <Icon
                      name="map-marker"
                      size={20}
                      color={isDark ? '#60A5FA' : '#007AFF'}
                    />
                  </View>
                  <View style={styles.locationInfo}>
                    <Text variant="bodyMedium" style={dynamicStyles.value}>
                      {location.location_name}
                    </Text>
                    <Text variant="bodySmall" style={dynamicStyles.label}>
                      {location.address || 'No address'} • {location.location_code || 'No code'}
                    </Text>
                  </View>
                </View>
                <View style={[styles.statusBadge, { backgroundColor: getStatusColor(location.status) + '20' }]}>
                  <Text style={[styles.statusText, { color: getStatusColor(location.status) }]}>
                    {location.status}
                  </Text>
                </View>
              </Pressable>
            ))}
          </View>
        )}
      </View>
    </View>
  );

  return (
    <View style={[styles.container, dynamicStyles.container]}>
      <ScreenHeader
        title={client.name}
        showBack={true}
        rightAction={{
          icon: 'pencil',
          onPress: handleEdit,
        }}
      />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + spacing.xl }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Header Section */}
        <View style={styles.headerSection}>
          <Avatar.Text
            size={80}
            label={getInitials(client.name)}
            style={{ backgroundColor: isDark ? '#60A5FA' : '#007AFF' }}
          />

          <Text variant="bodyLarge" style={[styles.clientCode, dynamicStyles.label]}>
            {client.client_code || 'No code'}
          </Text>

          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(client.status) + '20' }]}>
            <View style={[styles.statusDot, { backgroundColor: getStatusColor(client.status) }]} />
            <Text style={[styles.statusText, { color: getStatusColor(client.status) }]}>
              {client.status}
            </Text>
          </View>

          {/* Quick Actions */}
          <View style={styles.quickActions}>
            {client.phone && (
              <Pressable
                onPress={() => Linking.openURL(`tel:${client.phone}`)}
                style={({ pressed }) => [
                  styles.quickActionIcon,
                  {
                    backgroundColor: isDark ? 'rgba(96, 165, 250, 0.15)' : 'rgba(0, 122, 255, 0.1)',
                    opacity: pressed ? 0.7 : 1
                  },
                ]}
              >
                <Icon name="phone" size={20} color={isDark ? '#60A5FA' : '#007AFF'} />
              </Pressable>
            )}
            {client.email && (
              <Pressable
                onPress={() => Linking.openURL(`mailto:${client.email}`)}
                style={({ pressed }) => [
                  styles.quickActionIcon,
                  {
                    backgroundColor: isDark ? 'rgba(96, 165, 250, 0.15)' : 'rgba(0, 122, 255, 0.1)',
                    opacity: pressed ? 0.7 : 1
                  },
                ]}
              >
                <Icon name="email" size={20} color={isDark ? '#60A5FA' : '#007AFF'} />
              </Pressable>
            )}
          </View>
        </View>

        {/* Tabs */}
        <View style={styles.tabsContainer}>
          {['Info', 'Locations'].map((tab) => {
            const value = tab.toLowerCase();
            const isActive = selectedTab === value;
            return (
              <Pressable
                key={value}
                onPress={() => setSelectedTab(value)}
                style={({ pressed }) => [
                  styles.tab,
                  isActive && styles.activeTab,
                  { opacity: pressed ? 0.7 : 1 },
                ]}
              >
                <Text style={[
                  styles.tabText,
                  dynamicStyles.label,
                  isActive && styles.activeTabText,
                  isActive && { color: isDark ? '#60A5FA' : '#007AFF' },
                ]}>
                  {tab}
                </Text>
                {isActive && <View style={[styles.tabIndicator, { backgroundColor: isDark ? '#60A5FA' : '#007AFF' }]} />}
              </Pressable>
            );
          })}
        </View>

        {/* Tab Content */}
        {selectedTab === 'info' && renderInfoTab()}
        {selectedTab === 'locations' && renderLocationsTab()}
      </ScrollView>
    </View>
  );
};

const InfoRow = ({ label, value, dynamicStyles, isLast }: { label: string; value: string; dynamicStyles: any; isLast?: boolean }) => (
  <View style={[styles.infoRow, dynamicStyles.infoRow, isLast && { borderBottomWidth: 0 }]}>
    <Text variant="bodySmall" style={[styles.label, dynamicStyles.label]}>{label}</Text>
    <Text variant="bodyMedium" style={[styles.value, dynamicStyles.value]}>{value}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.lg,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  headerSection: {
    alignItems: 'center',
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
    paddingHorizontal: spacing.md,
  },
  clientCode: {
    marginTop: spacing.sm,
    marginBottom: spacing.xs,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: 20,
    gap: spacing.xs,
    marginTop: spacing.xs,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusText: {
    fontSize: 13,
    fontWeight: '500',
    textTransform: 'capitalize',
  },
  quickActions: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  quickActionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tabsContainer: {
    flexDirection: 'row',
    paddingHorizontal: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(0, 0, 0, 0.08)',
  },
  tab: {
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
    marginRight: spacing.lg,
    position: 'relative',
  },
  activeTab: {},
  tabText: {
    fontSize: 15,
    fontWeight: '500',
  },
  activeTabText: {
    fontWeight: '600',
  },
  tabIndicator: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 2,
  },
  tabContent: {
    padding: spacing.md,
  },
  section: {
    marginBottom: spacing.xl,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  sectionTitle: {
    fontWeight: '600',
    marginBottom: spacing.md,
  },
  sectionContent: {
    gap: 0,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  label: {
    fontSize: 14,
  },
  value: {
    fontWeight: '500',
    textAlign: 'right',
    flex: 1,
    marginLeft: spacing.md,
  },
  locationItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  locationItemLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  locationIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  locationInfo: {
    flex: 1,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xl * 2,
  },
  emptyTitle: {
    marginTop: spacing.md,
    marginBottom: spacing.xs,
    fontWeight: '600',
  },
  emptyText: {
    textAlign: 'center',
  },
  addButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loader: {
    paddingVertical: spacing.lg,
  },
});
