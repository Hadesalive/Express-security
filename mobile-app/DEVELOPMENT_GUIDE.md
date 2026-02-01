# Development Guide

This guide will help you understand the codebase and start developing features for the Business Management Mobile App.

## 🏗️ Architecture Overview

The app follows a component-based architecture with clear separation of concerns:

```
┌─────────────────────────────────────┐
│         Screens (UI)                │
│  (LoginScreen, DashboardScreen)    │
└──────────────┬──────────────────────┘
               │
┌──────────────▼──────────────────────┐
│      Contexts (State)               │
│     (AuthContext, etc.)             │
└──────────────┬──────────────────────┘
               │
┌──────────────▼──────────────────────┐
│      Supabase Client                │
│   (Database, Auth, Storage)         │
└─────────────────────────────────────┘
```

## 📂 Directory Structure Explained

### `/src/screens`
Contains all screen components. Each screen is a full-page view.

**Naming Convention**: `[Feature]Screen.tsx`

Example:
```typescript
// src/screens/EmployeeListScreen.tsx
export const EmployeeListScreen = () => {
  // Screen logic
};
```

### `/src/components`
Reusable UI components used across multiple screens.

**Naming Convention**: `[Component]Component.tsx` or just `[Component].tsx`

Example:
```typescript
// src/components/EmployeeCard.tsx
export const EmployeeCard = ({ employee }) => {
  // Component logic
};
```

### `/src/contexts`
React Context providers for global state management.

Example:
```typescript
// src/contexts/ThemeContext.tsx
export const ThemeProvider = ({ children }) => {
  // Theme state and logic
};
```

### `/src/hooks`
Custom React hooks for reusable logic.

**Naming Convention**: `use[Feature].ts`

Example:
```typescript
// src/hooks/useEmployees.ts
export const useEmployees = () => {
  // Hook logic
  return { employees, loading, error };
};
```

### `/src/lib`
Third-party library configurations.

Example:
```typescript
// src/lib/supabase.ts
export const supabase = createClient(url, key);
```

### `/src/types`
TypeScript type definitions.

Example:
```typescript
// src/types/index.ts
export type Employee = {
  id: string;
  name: string;
  // ...
};
```

### `/src/utils`
Utility functions and helpers.

Example:
```typescript
// src/utils/formatters.ts
export const formatCurrency = (amount: number) => {
  // Formatting logic
};
```

## 🔐 Authentication Flow

1. User opens app
2. `AuthContext` checks for existing session
3. If session exists, load user data
4. If no session, show login screen
5. After login, navigate to main app

```typescript
// How to use authentication
const { user, signIn, signOut } = useAuth();

// Sign in
await signIn(email, password);

// Sign out
await signOut();

// Check if user is authenticated
if (user) {
  // User is logged in
}
```

## 📊 Data Fetching Pattern

Use Supabase client to fetch data:

```typescript
import { supabase } from '../lib/supabase';

// Fetch data
const { data, error } = await supabase
  .from('employees')
  .select('*')
  .eq('org_id', user.org_id)
  .eq('status', 'active');

// Insert data
const { data, error } = await supabase
  .from('employees')
  .insert({
    org_id: user.org_id,
    first_name: 'John',
    last_name: 'Doe',
    // ...
  });

// Update data
const { data, error } = await supabase
  .from('employees')
  .update({ status: 'inactive' })
  .eq('id', employeeId);

// Delete data
const { data, error } = await supabase
  .from('employees')
  .delete()
  .eq('id', employeeId);
```

## 🎨 Styling Guidelines

Use React Native Paper's theme system:

```typescript
import { useTheme } from 'react-native-paper';

const MyComponent = () => {
  const theme = useTheme();
  
  return (
    <View style={{ backgroundColor: theme.colors.background }}>
      <Text style={{ color: theme.colors.primary }}>Hello</Text>
    </View>
  );
};
```

Use consistent spacing from theme:

```typescript
import { spacing } from '../constants/theme';

const styles = StyleSheet.create({
  container: {
    padding: spacing.md,
    marginBottom: spacing.lg,
  },
});
```

## 📱 Creating a New Screen

1. **Create the screen file**:
   ```typescript
   // src/screens/EmployeeListScreen.tsx
   import React, { useEffect, useState } from 'react';
   import { View, FlatList } from 'react-native';
   import { Text, ActivityIndicator } from 'react-native-paper';
   import { supabase } from '../lib/supabase';
   import { useAuth } from '../contexts/AuthContext';
   
   export const EmployeeListScreen = () => {
     const { user } = useAuth();
     const [employees, setEmployees] = useState([]);
     const [loading, setLoading] = useState(true);
   
     useEffect(() => {
       loadEmployees();
     }, []);
   
     const loadEmployees = async () => {
       const { data, error } = await supabase
         .from('employees')
         .select('*')
         .eq('org_id', user.org_id);
       
       if (data) setEmployees(data);
       setLoading(false);
     };
   
     if (loading) {
       return <ActivityIndicator />;
     }
   
     return (
       <FlatList
         data={employees}
         renderItem={({ item }) => (
           <Text>{item.first_name} {item.last_name}</Text>
         )}
         keyExtractor={(item) => item.id}
       />
     );
   };
   ```

2. **Add to navigation**:
   ```typescript
   // src/navigation/AppNavigator.tsx
   <Stack.Screen 
     name="EmployeeList" 
     component={EmployeeListScreen}
     options={{ title: 'Employees' }}
   />
   ```

3. **Navigate to screen**:
   ```typescript
   navigation.navigate('EmployeeList');
   ```

## 🔄 State Management Pattern

Use React Context for global state:

```typescript
// src/contexts/EmployeeContext.tsx
import React, { createContext, useContext, useState } from 'react';

interface EmployeeContextType {
  employees: Employee[];
  addEmployee: (employee: Employee) => void;
  updateEmployee: (id: string, employee: Partial<Employee>) => void;
}

const EmployeeContext = createContext<EmployeeContextType | undefined>(undefined);

export const EmployeeProvider = ({ children }) => {
  const [employees, setEmployees] = useState<Employee[]>([]);

  const addEmployee = (employee: Employee) => {
    setEmployees([...employees, employee]);
  };

  const updateEmployee = (id: string, updates: Partial<Employee>) => {
    setEmployees(employees.map(emp => 
      emp.id === id ? { ...emp, ...updates } : emp
    ));
  };

  return (
    <EmployeeContext.Provider value={{ employees, addEmployee, updateEmployee }}>
      {children}
    </EmployeeContext.Provider>
  );
};

export const useEmployees = () => {
  const context = useContext(EmployeeContext);
  if (!context) {
    throw new Error('useEmployees must be used within EmployeeProvider');
  }
  return context;
};
```

## 🎯 Business Type Adaptation

Check business type to show/hide features:

```typescript
import { useAuth } from '../contexts/AuthContext';

const MyScreen = () => {
  const { organization } = useAuth();
  
  const isStaffing = organization?.business_type === 'staffing' || 
                     organization?.business_type === 'hybrid';
  
  const isSecurity = organization?.business_type === 'security' || 
                     organization?.business_type === 'hybrid';
  
  return (
    <View>
      {/* Common features */}
      <Text>Employees</Text>
      
      {/* Staffing-specific features */}
      {isStaffing && (
        <Button onPress={() => navigation.navigate('Placements')}>
          View Placements
        </Button>
      )}
      
      {/* Security-specific features */}
      {isSecurity && (
        <Button onPress={() => navigation.navigate('GuardAssignments')}>
          Guard Assignments
        </Button>
      )}
    </View>
  );
};
```

## 📝 Form Handling

Use React Hook Form for forms:

```typescript
import { useForm, Controller } from 'react-hook-form';
import { TextInput, Button } from 'react-native-paper';

const EmployeeForm = () => {
  const { control, handleSubmit, formState: { errors } } = useForm();

  const onSubmit = async (data) => {
    const { error } = await supabase
      .from('employees')
      .insert(data);
    
    if (!error) {
      // Success
    }
  };

  return (
    <View>
      <Controller
        control={control}
        name="first_name"
        rules={{ required: 'First name is required' }}
        render={({ field: { onChange, value } }) => (
          <TextInput
            label="First Name"
            value={value}
            onChangeText={onChange}
            error={!!errors.first_name}
          />
        )}
      />
      
      <Button onPress={handleSubmit(onSubmit)}>
        Submit
      </Button>
    </View>
  );
};
```

## 🖼️ Image/File Uploads

Use Expo Image Picker and Supabase Storage:

```typescript
import * as ImagePicker from 'expo-image-picker';
import { supabase } from '../lib/supabase';

const uploadPhoto = async () => {
  // Request permissions
  const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (status !== 'granted') {
    alert('Permission denied');
    return;
  }

  // Pick image
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ImagePicker.MediaTypeOptions.Images,
    allowsEditing: true,
    aspect: [1, 1],
    quality: 0.8,
  });

  if (!result.canceled) {
    const photo = result.assets[0];
    
    // Upload to Supabase
    const fileName = `${Date.now()}.jpg`;
    const { data, error } = await supabase.storage
      .from('employee-photos')
      .upload(fileName, {
        uri: photo.uri,
        type: 'image/jpeg',
        name: fileName,
      });

    if (data) {
      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('employee-photos')
        .getPublicUrl(fileName);
      
      // Save URL to database
      await supabase
        .from('employees')
        .update({ photo_url: publicUrl })
        .eq('id', employeeId);
    }
  }
};
```

## 🔔 Error Handling

Always handle errors gracefully:

```typescript
const loadData = async () => {
  try {
    setLoading(true);
    const { data, error } = await supabase
      .from('employees')
      .select('*');
    
    if (error) throw error;
    
    setEmployees(data);
  } catch (error) {
    console.error('Error loading data:', error);
    Alert.alert('Error', 'Failed to load data');
  } finally {
    setLoading(false);
  }
};
```

## 🧪 Testing Tips

1. **Test with different business types**
   - Create organizations with different business_type values
   - Verify features show/hide correctly

2. **Test multi-tenancy**
   - Create multiple organizations
   - Verify data isolation

3. **Test offline behavior**
   - Disable network
   - Verify app doesn't crash

## 📦 Adding New Dependencies

```bash
# Install package
npm install package-name

# For Expo-specific packages
expo install package-name

# Update types
npm install --save-dev @types/package-name
```

## 🚀 Performance Tips

1. **Use React.memo for expensive components**
   ```typescript
   export const EmployeeCard = React.memo(({ employee }) => {
     // Component logic
   });
   ```

2. **Use FlatList for long lists**
   ```typescript
   <FlatList
     data={employees}
     renderItem={renderEmployee}
     keyExtractor={(item) => item.id}
     removeClippedSubviews={true}
     maxToRenderPerBatch={10}
   />
   ```

3. **Optimize images**
   - Use appropriate image sizes
   - Compress images before upload
   - Use caching

## 🐛 Debugging

1. **React Native Debugger**
   - Press `Cmd+D` (iOS) or `Cmd+M` (Android)
   - Select "Debug"

2. **Console logs**
   ```typescript
   console.log('Data:', data);
   console.error('Error:', error);
   ```

3. **Supabase logs**
   - Check Supabase dashboard logs
   - Review RLS policy violations

## 📚 Next Steps

1. Implement remaining screens
2. Add more business logic
3. Implement file uploads
4. Add real-time features
5. Write tests
6. Optimize performance
7. Prepare for production

---

Happy coding! 🎉
