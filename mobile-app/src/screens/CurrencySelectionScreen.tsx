import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { List, Text, Surface, RadioButton } from 'react-native-paper';
import { spacing } from '../constants/theme';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface CurrencySelectionScreenProps {
  navigation: any;
}

const currencies = [
  { code: 'NLe', name: 'Sierra Leonean Leone', symbol: 'NLe' },
  { code: 'USD', name: 'US Dollar', symbol: '$' },
];

export const CurrencySelectionScreen = ({ navigation }: CurrencySelectionScreenProps) => {
  const [selectedCurrency, setSelectedCurrency] = useState('NLe');

  useEffect(() => {
    loadCurrency();
  }, []);

  const loadCurrency = async () => {
    const saved = await AsyncStorage.getItem('currency');
    if (saved) {
      setSelectedCurrency(saved);
    }
  };

  const handleSelectCurrency = async (currencyCode: string) => {
    setSelectedCurrency(currencyCode);
    await AsyncStorage.setItem('currency', currencyCode);
    // Navigate back after a short delay
    setTimeout(() => {
      navigation.goBack();
    }, 300);
  };

  return (
    <ScrollView style={styles.container}>
      <Surface style={styles.card} elevation={1}>
        {currencies.map((currency) => (
          <List.Item
            key={currency.code}
            title={currency.name}
            description={currency.code}
            left={(props) => <List.Icon {...props} icon="currency-usd" />}
            right={() => (
              <RadioButton
                value={currency.code}
                status={selectedCurrency === currency.code ? 'checked' : 'unchecked'}
                onPress={() => handleSelectCurrency(currency.code)}
              />
            )}
            onPress={() => handleSelectCurrency(currency.code)}
            style={styles.currencyItem}
          />
        ))}
      </Surface>
      <View style={styles.infoSection}>
        <Text variant="bodySmall" style={styles.infoText}>
          Selected currency will be used for all financial transactions, invoices, and reports.
        </Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  card: {
    margin: spacing.md,
    borderRadius: 12,
    overflow: 'hidden',
  },
  currencyItem: {
    paddingVertical: spacing.sm,
  },
  infoSection: {
    padding: spacing.md,
  },
  infoText: {
    opacity: 0.7,
    textAlign: 'center',
  },
});
