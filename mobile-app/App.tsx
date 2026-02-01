import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { PaperProvider } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from './src/contexts/AuthContext';
import { ThemeProvider, useTheme } from './src/contexts/ThemeContext';
import { ScrollProvider } from './src/contexts/ScrollContext';
import { AppNavigator } from './src/navigation/AppNavigator';
import { lightTheme, darkTheme } from './src/constants/theme';

const AppContent = () => {
  const { isDark } = useTheme();
  
  return (
    <PaperProvider theme={isDark ? darkTheme : lightTheme}>
      <AuthProvider>
        <AppNavigator />
        <StatusBar style={isDark ? 'light' : 'dark'} />
      </AuthProvider>
    </PaperProvider>
  );
};

export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <ScrollProvider>
          <AppContent />
        </ScrollProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
