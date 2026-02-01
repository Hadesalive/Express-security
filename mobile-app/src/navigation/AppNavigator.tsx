import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useAuth } from '../contexts/AuthContext';
import { useTheme as useThemeContext } from '../contexts/ThemeContext';
import { useScroll } from '../contexts/ScrollContext';
import { colorSchemes, spacing } from '../constants/theme';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LoginScreen } from '../screens/LoginScreen';
import { RegisterScreen } from '../screens/RegisterScreen';
import { DashboardScreen } from '../screens/DashboardScreen';
import { EmployeeListScreen } from '../screens/EmployeeListScreen';
import { EmployeeDetailsScreen } from '../screens/EmployeeDetailsScreen';
import { EmployeeFormScreen } from '../screens/EmployeeFormScreen';
import { AttendanceScreen } from '../screens/AttendanceScreen';
import { ClientListScreen } from '../screens/ClientListScreen';
import { ClientDetailsScreen } from '../screens/ClientDetailsScreen';
import { ClientFormScreen } from '../screens/ClientFormScreen';
import { LocationFormScreen } from '../screens/LocationFormScreen';
import { InvoiceListScreen } from '../screens/InvoiceListScreen';
import { MoreMenuScreen } from '../screens/MoreMenuScreen';
import { AssignmentsListScreen } from '../screens/AssignmentsListScreen';
import { AssignmentFormScreen } from '../screens/AssignmentFormScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { EditProfileScreen } from '../screens/EditProfileScreen';
import { ChangePasswordScreen } from '../screens/ChangePasswordScreen';
import { OrganizationSettingsScreen } from '../screens/OrganizationSettingsScreen';
import { UserManagementScreen } from '../screens/UserManagementScreen';
import { FeatureFlagsScreen } from '../screens/FeatureFlagsScreen';
import { SubscriptionManagementScreen } from '../screens/SubscriptionManagementScreen';
import { IntegrationsScreen } from '../screens/IntegrationsScreen';
import { DataExportScreen } from '../screens/DataExportScreen';
import { AuditLogsScreen } from '../screens/AuditLogsScreen';
import { CurrencySelectionScreen } from '../screens/CurrencySelectionScreen';
import { NotificationsScreen } from '../screens/NotificationsScreen';
import { ActivityIndicator, View, StyleSheet, Platform, Animated, Pressable, Text } from 'react-native';
import { BlurView } from 'expo-blur';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();
const EmployeeStack = createNativeStackNavigator();
const AttendanceStack = createNativeStackNavigator();
const ClientStack = createNativeStackNavigator();
const InvoiceStack = createNativeStackNavigator();
const MoreStack = createNativeStackNavigator();

// Employee Stack Navigator
const EmployeeStackNavigator = () => {
  return (
    <EmployeeStack.Navigator
      screenOptions={{
        headerShown: true,
        gestureEnabled: true,
      }}
    >
      <EmployeeStack.Screen
        name="EmployeeList"
        component={EmployeeListScreen}
        options={{
          title: 'Employees',
          headerShown: false,
          gestureEnabled: true,
        }}
      />
      <EmployeeStack.Screen
        name="EmployeeDetails"
        component={EmployeeDetailsScreen}
        options={{
          title: 'Employee Details',
          headerShown: false,
          gestureEnabled: true,
        }}
      />
      <EmployeeStack.Screen
        name="EmployeeForm"
        component={EmployeeFormScreen}
        options={({ route }: any) => ({
          title: route.params?.employee ? 'Edit Employee' : 'Add Employee',
          headerShown: false,
          gestureEnabled: true,
        })}
      />
    </EmployeeStack.Navigator>
  );
};

// Attendance Stack Navigator
const AttendanceStackNavigator = () => {
  return (
    <AttendanceStack.Navigator
      screenOptions={{
        headerShown: true,
        gestureEnabled: true,
      }}
    >
      <AttendanceStack.Screen
        name="AttendanceHome"
        component={AttendanceScreen}
        options={{
          title: 'Attendance',
          headerShown: true,
          gestureEnabled: true,
        }}
      />
    </AttendanceStack.Navigator>
  );
};

// Client Stack Navigator
const ClientStackNavigator = () => {
  return (
    <ClientStack.Navigator
      screenOptions={{
        headerShown: true,
        gestureEnabled: true,
      }}
    >
      <ClientStack.Screen
        name="ClientList"
        component={ClientListScreen}
        options={{
          title: 'Clients',
          headerShown: true,
          gestureEnabled: true,
        }}
      />
      <ClientStack.Screen
        name="ClientDetails"
        component={ClientDetailsScreen}
        options={{
          title: 'Client Details',
          headerShown: true,
          gestureEnabled: true,
        }}
      />
      <ClientStack.Screen
        name="ClientForm"
        component={ClientFormScreen}
        options={({ route }: any) => ({
          title: route.params?.client ? 'Edit Client' : 'Add Client',
          headerShown: true,
          gestureEnabled: true,
        })}
      />
      <ClientStack.Screen
        name="LocationForm"
        component={LocationFormScreen}
        options={({ route }: any) => ({
          title: route.params?.location ? 'Edit Location' : 'Add Location',
          headerShown: false,
          gestureEnabled: true,
        })}
      />
    </ClientStack.Navigator>
  );
};

// Invoice Stack Navigator
const InvoiceStackNavigator = () => {
  return (
    <InvoiceStack.Navigator
      screenOptions={{
        headerShown: true,
        gestureEnabled: true,
      }}
    >
      <InvoiceStack.Screen
        name="InvoiceList"
        component={InvoiceListScreen}
        options={{
          title: 'Invoices',
          headerShown: true,
          gestureEnabled: true,
        }}
      />
      <InvoiceStack.Screen
        name="InvoiceDetails"
        component={DashboardScreen}
        options={{
          title: 'Invoice Details',
          headerShown: true,
          gestureEnabled: true,
        }}
      />
      <InvoiceStack.Screen
        name="InvoiceForm"
        component={DashboardScreen}
        options={{
          title: 'New Invoice',
          headerShown: true,
          gestureEnabled: true,
        }}
      />
    </InvoiceStack.Navigator>
  );
};

// More Stack Navigator (Settings, Profile, etc.)
const MoreStackNavigator = () => {
  return (
    <MoreStack.Navigator
      screenOptions={{
        headerShown: true,
        gestureEnabled: true,
      }}
    >
      <MoreStack.Screen
        name="MoreMenu"
        component={MoreMenuScreen}
        options={{
          title: 'More',
          headerShown: true,
          gestureEnabled: true,
        }}
      />
      <MoreStack.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          title: 'Profile',
          headerShown: true,
          gestureEnabled: true,
        }}
      />
      <MoreStack.Screen
        name="EditProfile"
        component={EditProfileScreen}
        options={{
          title: 'Edit Profile',
          headerShown: true,
          gestureEnabled: true,
        }}
      />
      <MoreStack.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          title: 'Settings',
          headerShown: true,
          gestureEnabled: true,
        }}
      />
      <MoreStack.Screen
        name="ChangePassword"
        component={ChangePasswordScreen}
        options={{
          title: 'Change Password',
          headerShown: true,
          gestureEnabled: true,
        }}
      />
      <MoreStack.Screen
        name="OrganizationSettings"
        component={OrganizationSettingsScreen}
        options={{
          title: 'Organization Settings',
          headerShown: true,
          gestureEnabled: true,
        }}
      />
      <MoreStack.Screen
        name="UserManagement"
        component={UserManagementScreen}
        options={{
          title: 'User Management',
          headerShown: true,
          gestureEnabled: true,
        }}
      />
      <MoreStack.Screen
        name="FeatureFlags"
        component={FeatureFlagsScreen}
        options={{
          title: 'Feature Flags',
          headerShown: true,
          gestureEnabled: true,
        }}
      />
      <MoreStack.Screen
        name="SubscriptionManagement"
        component={SubscriptionManagementScreen}
        options={{
          title: 'Subscription',
          headerShown: true,
          gestureEnabled: true,
        }}
      />
      <MoreStack.Screen
        name="AssignmentsList"
        component={AssignmentsListScreen}
        options={{
          title: 'Guard Assignments',
          headerShown: false,
          gestureEnabled: true,
        }}
      />
      <MoreStack.Screen
        name="AssignmentForm"
        component={AssignmentFormScreen}
        options={({ route }: any) => ({
          title: route.params?.assignment ? 'Edit Assignment' : 'Assign Guard',
          headerShown: false,
          gestureEnabled: true,
        })}
      />
      <MoreStack.Screen
        name="Integrations"
        component={IntegrationsScreen}
        options={{
          title: 'Integrations',
          headerShown: true,
          gestureEnabled: true,
        }}
      />
      <MoreStack.Screen
        name="DataExport"
        component={DataExportScreen}
        options={{
          title: 'Data Export',
          headerShown: true,
          gestureEnabled: true,
        }}
      />
      <MoreStack.Screen
        name="AuditLogs"
        component={AuditLogsScreen}
        options={{
          title: 'Audit Logs',
          headerShown: true,
          gestureEnabled: true,
        }}
      />
      <MoreStack.Screen
        name="CurrencySelection"
        component={CurrencySelectionScreen}
        options={{
          title: 'Select Currency',
          headerShown: true,
          gestureEnabled: true,
        }}
      />
      <MoreStack.Screen
        name="Notifications"
        component={NotificationsScreen}
        options={{
          headerShown: false,
          gestureEnabled: true,
        }}
      />
    </MoreStack.Navigator>
  );
};

// Custom Tab Bar with Creative Active Indicator
const CustomTabBar = ({ state, descriptors, navigation }: BottomTabBarProps) => {
  const { isDark } = useThemeContext();
  const { isScrollingDown } = useScroll();
  const insets = useSafeAreaInsets();
  const colors = colorSchemes[isDark ? 'dark' : 'light'];
  const activeColor = isDark ? '#60A5FA' : '#2563eb';
  const inactiveColor = colors.textTertiary;

  if (isScrollingDown) {
    return null;
  }

  return (
    <View
      style={{
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: 56 + Math.max(insets.bottom, spacing.xs) + spacing.xs,
        borderTopColor: colors.border,
        borderTopWidth: StyleSheet.hairlineWidth,
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        borderLeftWidth: StyleSheet.hairlineWidth,
        borderRightWidth: StyleSheet.hairlineWidth,
        borderLeftColor: colors.border,
        borderRightColor: colors.border,
        overflow: 'hidden',
      }}
    >
      <BlurView 
        tint={isDark ? 'dark' : 'light'} 
        intensity={80} 
        style={StyleSheet.absoluteFill}
      />
      <View
        style={{
          flexDirection: 'row',
          paddingBottom: Math.max(insets.bottom, spacing.xs) + spacing.xs,
          paddingTop: spacing.xs,
          height: '100%',
        }}
      >
        {state.routes.map((route, index) => {
          const { options } = descriptors[route.key];
          const label =
            options.tabBarLabel !== undefined
              ? options.tabBarLabel
              : options.title !== undefined
              ? options.title
              : route.name;

          const isFocused = state.index === index;

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });

            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          const onLongPress = () => {
            navigation.emit({
              type: 'tabLongPress',
              target: route.key,
            });
          };

          const icon = options.tabBarIcon
            ? options.tabBarIcon({ 
                focused: isFocused, 
                color: isFocused ? activeColor : inactiveColor, 
                size: 24 
              })
            : null;

          return (
            <Pressable
              key={route.key}
              accessibilityRole="button"
              accessibilityState={isFocused ? { selected: true } : {}}
              accessibilityLabel={options.tabBarAccessibilityLabel}
              onPress={onPress}
              onLongPress={onLongPress}
              style={{
                flex: 1,
                alignItems: 'center',
                justifyContent: 'center',
                paddingVertical: spacing.xs,
              }}
            >
              <View style={{ alignItems: 'center', justifyContent: 'center' }}>
                <View style={{ position: 'relative', alignItems: 'center', justifyContent: 'center', marginBottom: 4 }}>
                  {icon}
                  {isFocused && (
                    <Animated.View
                      style={{
                        position: 'absolute',
                        bottom: -6,
                        width: 20,
                        height: 3,
                        borderRadius: 1.5,
                        backgroundColor: activeColor,
                        shadowColor: activeColor,
                        shadowOffset: { width: 0, height: 2 },
                        shadowOpacity: 0.6,
                        shadowRadius: 4,
                        elevation: 3,
                      }}
                    />
                  )}
                </View>
                <Text
                  style={{
                    fontSize: 11,
                    fontWeight: isFocused ? '700' : '600',
                    letterSpacing: -0.2,
                    marginTop: isFocused ? 6 : 4,
                    color: isFocused ? activeColor : inactiveColor,
                  }}
                >
                  {label as string}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
};

const MainTabsNavigator = () => {
  const { organization } = useAuth();
  const { isDark } = useThemeContext();
  const { isScrollingDown } = useScroll();
  const insets = useSafeAreaInsets();
  const colors = colorSchemes[isDark ? 'dark' : 'light'];
  const isStaffing = organization?.business_type === 'staffing' || organization?.business_type === 'hybrid';

  return (
    <Tab.Navigator
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{
        headerShown: false,
      }}
    >
      <Tab.Screen
        name="DashboardTab"
        component={DashboardScreen}
        options={{
          title: 'Dashboard',
          tabBarLabel: 'Home',
          headerShown: false,
          tabBarIcon: ({ color, size }) => (
            <Icon name="home-outline" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="EmployeesTab"
        component={EmployeeStackNavigator}
        options={{
          title: 'Employees',
          tabBarLabel: 'Employees',
          headerShown: false,
          tabBarIcon: ({ color, size }) => (
            <Icon name="account-group-outline" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="AttendanceTab"
        component={AttendanceStackNavigator}
        options={{
          title: 'Attendance',
          tabBarLabel: 'Attendance',
          headerShown: false,
          tabBarIcon: ({ color, size }) => (
            <Icon name="clock-outline" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="ClientsTab"
        component={ClientStackNavigator}
        options={{
          title: 'Clients',
          tabBarLabel: 'Clients',
          headerShown: false,
          tabBarIcon: ({ color, size }) => (
            <Icon name="account-tie-outline" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="InvoicesTab"
        component={InvoiceStackNavigator}
        options={{
          title: 'Invoices',
          tabBarLabel: 'Invoices',
          headerShown: false,
          tabBarIcon: ({ color, size }) => (
            <Icon name="file-document-outline" size={size} color={color} />
          ),
        }}
      />
      {isStaffing && (
        <Tab.Screen
          name="PlacementsTab"
          component={DashboardScreen}
          options={{
            title: 'Placements',
            tabBarLabel: 'Placements',
            headerShown: false,
            tabBarIcon: ({ color, size }) => (
              <Icon name="briefcase" size={size} color={color} />
            ),
          }}
        />
      )}
    </Tab.Navigator>
  );
};

const MainTabs = () => {
  return <MainTabsNavigator />;
};

const AuthStack = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        gestureEnabled: false,
      }}
    >
      <Stack.Screen
        name="Login"
        component={LoginScreen}
        options={{
          headerShown: false,
          gestureEnabled: false,
        }}
      />
      <Stack.Screen
        name="Register"
        component={RegisterScreen}
        options={{
          headerShown: false,
          gestureEnabled: false,
        }}
      />
    </Stack.Navigator>
  );
};

export const AppNavigator = () => {
  const { session, loading } = useAuth();

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      {session ? (
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="MainTabs" component={MainTabs} />
          <Stack.Screen
            name="MoreMenu"
            component={MoreMenuScreen}
            options={{ headerShown: true, title: 'More', presentation: 'modal' }}
          />
          <Stack.Screen
            name="Profile"
            component={ProfileScreen}
            options={{ headerShown: true, title: 'Profile' }}
          />
          <Stack.Screen
            name="EditProfile"
            component={EditProfileScreen}
            options={{ headerShown: true, title: 'Edit Profile' }}
          />
          <Stack.Screen
            name="Settings"
            component={SettingsScreen}
            options={{ headerShown: true, title: 'Settings' }}
          />
          <Stack.Screen
            name="ChangePassword"
            component={ChangePasswordScreen}
            options={{ headerShown: true, title: 'Change Password' }}
          />
          <Stack.Screen
            name="OrganizationSettings"
            component={OrganizationSettingsScreen}
            options={{ headerShown: true, title: 'Organization Settings' }}
          />
          <Stack.Screen
            name="UserManagement"
            component={UserManagementScreen}
            options={{ headerShown: true, title: 'User Management' }}
          />
          <Stack.Screen
            name="FeatureFlags"
            component={FeatureFlagsScreen}
            options={{ headerShown: true, title: 'Feature Flags' }}
          />
          <Stack.Screen
            name="SubscriptionManagement"
            component={SubscriptionManagementScreen}
            options={{ headerShown: true, title: 'Subscription' }}
          />
          <Stack.Screen
            name="Integrations"
            component={IntegrationsScreen}
            options={{ headerShown: true, title: 'Integrations' }}
          />
          <Stack.Screen
            name="DataExport"
            component={DataExportScreen}
            options={{ headerShown: true, title: 'Data Export' }}
          />
          <Stack.Screen
            name="AuditLogs"
            component={AuditLogsScreen}
            options={{ headerShown: true, title: 'Audit Logs' }}
          />
          <Stack.Screen
            name="CurrencySelection"
            component={CurrencySelectionScreen}
            options={{ headerShown: true, title: 'Select Currency' }}
          />
          <Stack.Screen
            name="Notifications"
            component={NotificationsScreen}
            options={{ headerShown: false }}
          />
        </Stack.Navigator>
      ) : (
        <AuthStack />
      )}
    </NavigationContainer>
  );
};
