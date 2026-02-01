import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { Text, Surface, List, Divider, Button, Checkbox, Chip } from 'react-native-paper';
import { useAuth } from '../contexts/AuthContext';
import { spacing } from '../constants/theme';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

interface DataExportScreenProps {
  navigation: any;
}

interface ExportOption {
  id: string;
  name: string;
  description: string;
  icon: string;
  selected: boolean;
}

export const DataExportScreen = ({ navigation }: DataExportScreenProps) => {
  const { organization } = useAuth();
  const [exportOptions, setExportOptions] = useState<ExportOption[]>([
    {
      id: 'employees',
      name: 'Employees',
      description: 'Export all employee data',
      icon: 'account-group',
      selected: false,
    },
    {
      id: 'attendance',
      name: 'Attendance Records',
      description: 'Export attendance and time tracking data',
      icon: 'clock',
      selected: false,
    },
    {
      id: 'invoices',
      name: 'Invoices',
      description: 'Export all invoice records',
      icon: 'file-document',
      selected: false,
    },
    {
      id: 'clients',
      name: 'Clients',
      description: 'Export client information',
      icon: 'account-multiple',
      selected: false,
    },
    {
      id: 'contracts',
      name: 'Contracts',
      description: 'Export contract data',
      icon: 'file-document-multiple',
      selected: false,
    },
    {
      id: 'expenses',
      name: 'Expenses',
      description: 'Export expense records',
      icon: 'cash',
      selected: false,
    },
    {
      id: 'payroll',
      name: 'Payroll',
      description: 'Export payroll data',
      icon: 'currency-usd',
      selected: false,
    },
  ]);

  const [exportFormat, setExportFormat] = useState<'csv' | 'excel' | 'json'>('csv');
  const [dateRange, setDateRange] = useState<'all' | 'month' | 'quarter' | 'year' | 'custom'>(
    'all'
  );
  const [exporting, setExporting] = useState(false);

  const handleToggleOption = (id: string) => {
    setExportOptions(
      exportOptions.map((option) =>
        option.id === id ? { ...option, selected: !option.selected } : option
      )
    );
  };

  const handleSelectAll = () => {
    const allSelected = exportOptions.every((opt) => opt.selected);
    setExportOptions(exportOptions.map((opt) => ({ ...opt, selected: !allSelected })));
  };

  const handleExport = async () => {
    const selectedOptions = exportOptions.filter((opt) => opt.selected);
    if (selectedOptions.length === 0) {
      Alert.alert('No Selection', 'Please select at least one data type to export.');
      return;
    }

    setExporting(true);

    // Simulate export process
    setTimeout(() => {
      setExporting(false);
      Alert.alert(
        'Export Started',
        `Exporting ${selectedOptions.length} data type(s) in ${exportFormat.toUpperCase()} format. You will receive an email when the export is ready.`,
        [{ text: 'OK' }]
      );
    }, 2000);
  };

  const selectedCount = exportOptions.filter((opt) => opt.selected).length;

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text variant="bodyMedium" style={styles.description}>
          Export your organization's data for backup, analysis, or migration purposes.
        </Text>
      </View>

      {/* Export Format */}
      <View style={styles.section}>
        <Text variant="labelSmall" style={styles.sectionTitle}>
          Export Format
        </Text>
        <Surface style={styles.card} elevation={1}>
          <List.Item
            title="CSV"
            description="Comma-separated values (Excel compatible)"
            left={(props) => <List.Icon {...props} icon="file-excel" />}
            right={() => (
              <Checkbox
                status={exportFormat === 'csv' ? 'checked' : 'unchecked'}
                onPress={() => setExportFormat('csv')}
              />
            )}
            onPress={() => setExportFormat('csv')}
          />
          <Divider style={styles.divider} />
          <List.Item
            title="Excel"
            description="Microsoft Excel format (.xlsx)"
            left={(props) => <List.Icon {...props} icon="microsoft-excel" />}
            right={() => (
              <Checkbox
                status={exportFormat === 'excel' ? 'checked' : 'unchecked'}
                onPress={() => setExportFormat('excel')}
              />
            )}
            onPress={() => setExportFormat('excel')}
          />
          <Divider style={styles.divider} />
          <List.Item
            title="JSON"
            description="JavaScript Object Notation"
            left={(props) => <List.Icon {...props} icon="code-json" />}
            right={() => (
              <Checkbox
                status={exportFormat === 'json' ? 'checked' : 'unchecked'}
                onPress={() => setExportFormat('json')}
              />
            )}
            onPress={() => setExportFormat('json')}
          />
        </Surface>
      </View>

      {/* Date Range */}
      <View style={styles.section}>
        <Text variant="labelSmall" style={styles.sectionTitle}>
          Date Range
        </Text>
        <Surface style={styles.card} elevation={1}>
          {['all', 'month', 'quarter', 'year'].map((range, index) => (
            <React.Fragment key={range}>
              <List.Item
                title={range.charAt(0).toUpperCase() + range.slice(1)}
                left={(props) => <List.Icon {...props} icon="calendar" />}
                right={() => (
                  <Checkbox
                    status={dateRange === range ? 'checked' : 'unchecked'}
                    onPress={() => setDateRange(range as any)}
                  />
                )}
                onPress={() => setDateRange(range as any)}
              />
              {index < 3 && <Divider style={styles.divider} />}
            </React.Fragment>
          ))}
        </Surface>
      </View>

      {/* Data Types */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text variant="labelSmall" style={styles.sectionTitle}>
            Data Types
          </Text>
          <Button mode="text" onPress={handleSelectAll} compact>
            {exportOptions.every((opt) => opt.selected) ? 'Deselect All' : 'Select All'}
          </Button>
        </View>
        <Surface style={styles.card} elevation={1}>
          {exportOptions.map((option, index) => (
            <React.Fragment key={option.id}>
              <List.Item
                title={option.name}
                description={option.description}
                left={(props) => <List.Icon {...props} icon={option.icon} />}
                right={() => (
                  <Checkbox
                    status={option.selected ? 'checked' : 'unchecked'}
                    onPress={() => handleToggleOption(option.id)}
                  />
                )}
                onPress={() => handleToggleOption(option.id)}
                style={styles.optionItem}
              />
              {index < exportOptions.length - 1 && <Divider style={styles.divider} />}
            </React.Fragment>
          ))}
        </Surface>
        {selectedCount > 0 && (
          <Chip style={styles.selectedChip} icon="check-circle">
            {selectedCount} selected
          </Chip>
        )}
      </View>

      {/* Export Button */}
      <View style={styles.exportSection}>
        <Button
          mode="contained"
          onPress={handleExport}
          loading={exporting}
          disabled={exporting || selectedCount === 0}
          icon="download"
          style={styles.exportButton}
        >
          {exporting ? 'Exporting...' : 'Export Data'}
        </Button>
        <Text variant="bodySmall" style={styles.exportNote}>
          Large exports may take several minutes. You'll receive an email when ready.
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
  header: {
    padding: spacing.md,
  },
  description: {
    opacity: 0.7,
  },
  section: {
    marginBottom: spacing.md,
    paddingHorizontal: spacing.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  sectionTitle: {
    paddingHorizontal: spacing.xs,
    opacity: 0.6,
    textTransform: 'uppercase',
  },
  card: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  optionItem: {
    paddingVertical: spacing.xs,
  },
  divider: {
    marginLeft: spacing.xl + spacing.md,
  },
  selectedChip: {
    marginTop: spacing.sm,
    alignSelf: 'flex-start',
    backgroundColor: '#16a34a20',
  },
  exportSection: {
    padding: spacing.md,
    marginBottom: spacing.xl,
  },
  exportButton: {
    paddingVertical: spacing.xs,
    marginBottom: spacing.sm,
  },
  exportNote: {
    textAlign: 'center',
    opacity: 0.6,
  },
});
