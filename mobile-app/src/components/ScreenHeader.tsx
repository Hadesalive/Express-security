import React from 'react';
import { View, StyleSheet, Pressable, Text as RNText } from 'react-native';
import { Text } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme as useThemeContext } from '../contexts/ThemeContext';
import { spacing, colorSchemes } from '../constants/theme';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

interface ScreenHeaderProps {
  title: string;
  showBack?: boolean;
  rightAction?: {
    label?: string;
    icon?: string;
    onPress: () => void;
  };
  subtitle?: string;
}

export const ScreenHeader = ({ 
  title, 
  showBack = true, 
  rightAction,
  subtitle,
}: ScreenHeaderProps) => {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const { isDark } = useThemeContext();
  const colors = colorSchemes[isDark ? 'dark' : 'light'];

  const backButtonBgColor = isDark ? 'rgba(96, 165, 250, 0.15)' : 'rgba(0, 122, 255, 0.1)';
  const iconColor = isDark ? '#60A5FA' : '#007AFF';

  const dynamicStyles = {
    header: { backgroundColor: 'transparent' },
    backButton: { backgroundColor: backButtonBgColor },
    headerDivider: { backgroundColor: colors.border },
    headerTitle: { color: colors.text },
    headerSubtitle: { color: colors.textSecondary },
    rightActionText: { color: iconColor },
  };

  return (
    <View style={[styles.header, dynamicStyles.header, { paddingTop: insets.top + spacing.md }]}>
      <View style={styles.headerContent}>
        {showBack && (
          <Pressable
            onPress={() => navigation.goBack()}
            style={({ pressed }) => [
              styles.backButton,
              dynamicStyles.backButton,
              { opacity: pressed ? 0.7 : 1 },
            ]}
          >
            <Icon 
              name="arrow-left" 
              size={22} 
              color={iconColor}
            />
          </Pressable>
        )}
        <View style={styles.headerTextContainer}>
          <Text variant="titleLarge" style={[styles.headerTitle, dynamicStyles.headerTitle]}>
            {title}
          </Text>
          {subtitle && (
            <Text variant="bodySmall" style={[styles.headerSubtitle, dynamicStyles.headerSubtitle]}>
              {subtitle}
            </Text>
          )}
        </View>
        {rightAction && (
          <Pressable
            onPress={rightAction.onPress}
            style={({ pressed }) => [
              styles.rightAction,
              rightAction.icon === 'plus' && [
                styles.backButton,
                dynamicStyles.backButton,
              ],
              { opacity: pressed ? 0.7 : 1 },
            ]}
          >
            {rightAction.icon ? (
              <Icon 
                name={rightAction.icon} 
                size={22} 
                color={iconColor}
              />
            ) : rightAction.label ? (
              <RNText style={[styles.rightActionText, dynamicStyles.rightActionText]}>
                {rightAction.label}
              </RNText>
            ) : null}
          </Pressable>
        )}
      </View>
      <View style={[styles.headerDivider, dynamicStyles.headerDivider]} />
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.sm,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTextContainer: {
    flex: 1,
    gap: 2,
    alignItems: 'flex-start',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    letterSpacing: -0.5,
    textAlign: 'left',
    alignSelf: 'flex-start',
  },
  headerSubtitle: {
    fontSize: 13,
    fontWeight: '400',
    letterSpacing: -0.1,
    marginTop: 2,
  },
  rightAction: {
    minWidth: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.xs,
  },
  rightActionText: {
    fontSize: 14,
    fontWeight: '600',
    letterSpacing: -0.1,
  },
  headerDivider: {
    height: StyleSheet.hairlineWidth,
    marginTop: spacing.md,
  },
});
