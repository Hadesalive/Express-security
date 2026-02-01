import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, RefreshControl, Alert } from 'react-native';
import { Searchbar, FAB, Surface, Text, Chip, Avatar } from 'react-native-paper';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { spacing } from '../constants/theme';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

interface InvoiceListScreenProps {
  navigation: any;
}

interface Invoice {
  id: string;
  invoice_no: string;
  client_id: string | null;
  invoice_date: string;
  due_date: string;
  total_amount: number;
  status: string;
  location: string | null;
  clients?: { name: string };
}

export const InvoiceListScreen = ({ navigation }: InvoiceListScreenProps) => {
  const { organization } = useAuth();
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<string | null>(null);

  useEffect(() => {
    loadInvoices();
  }, []);

  const loadInvoices = async () => {
    if (!organization) return;

    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('invoices')
        .select('*, clients(name)')
        .eq('org_id', organization.id)
        .order('invoice_date', { ascending: false });

      if (error) throw error;
      setInvoices(data || []);
    } catch (error: any) {
      console.error('Error loading invoices:', error);
      Alert.alert('Error', error.message || 'Failed to load invoices');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid':
        return '#16a34a';
      case 'overdue':
        return '#dc2626';
      case 'sent':
        return '#2563eb';
      default:
        return '#6b7280';
    }
  };

  const formatCurrency = (amount: number) => {
    // TODO: Get from settings
    return `NLe ${amount.toLocaleString()}`;
  };

  const filteredInvoices = invoices.filter((invoice) => {
    const matchesSearch =
      invoice.invoice_no.toLowerCase().includes(searchQuery.toLowerCase()) ||
      invoice.clients?.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      invoice.location?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = filterStatus === null || invoice.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  return (
    <View style={styles.container}>
      <View style={styles.searchSection}>
        <Searchbar
          placeholder="Search invoices..."
          onChangeText={setSearchQuery}
          value={searchQuery}
          style={styles.searchbar}
        />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterChips}>
          <Chip
            selected={filterStatus === null}
            onPress={() => setFilterStatus(null)}
            style={styles.chip}
          >
            All
          </Chip>
          <Chip
            selected={filterStatus === 'draft'}
            onPress={() => setFilterStatus(filterStatus === 'draft' ? null : 'draft')}
            style={styles.chip}
          >
            Draft
          </Chip>
          <Chip
            selected={filterStatus === 'sent'}
            onPress={() => setFilterStatus(filterStatus === 'sent' ? null : 'sent')}
            style={styles.chip}
          >
            Sent
          </Chip>
          <Chip
            selected={filterStatus === 'paid'}
            onPress={() => setFilterStatus(filterStatus === 'paid' ? null : 'paid')}
            style={styles.chip}
          >
            Paid
          </Chip>
          <Chip
            selected={filterStatus === 'overdue'}
            onPress={() => setFilterStatus(filterStatus === 'overdue' ? null : 'overdue')}
            style={styles.chip}
          >
            Overdue
          </Chip>
        </ScrollView>
      </View>

      <ScrollView
        style={styles.scrollView}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={loadInvoices} />}
      >
        {filteredInvoices.length === 0 ? (
          <View style={styles.emptyState}>
            <Icon name="file-document-outline" size={64} color="#9ca3af" />
            <Text variant="titleMedium" style={styles.emptyText}>
              No invoices found
            </Text>
            <Text variant="bodySmall" style={styles.emptySubtext}>
              {searchQuery || filterStatus
                ? 'Try adjusting your search or filters'
                : 'Create your first invoice to get started'}
            </Text>
          </View>
        ) : (
          <View style={styles.listSection}>
            <Text variant="titleMedium" style={styles.sectionTitle}>
              Invoices ({filteredInvoices.length})
            </Text>
            {filteredInvoices.map((invoice) => (
              <Surface
                key={invoice.id}
                style={styles.invoiceCard}
                elevation={1}
                onTouchEnd={() => navigation.navigate('InvoiceDetails', { invoiceId: invoice.id })}
              >
                <View style={styles.invoiceHeader}>
                  <View style={styles.invoiceInfo}>
                    <Text variant="titleMedium" style={styles.invoiceNumber}>
                      {invoice.invoice_no}
                    </Text>
                    <Text variant="bodyMedium" style={styles.clientName}>
                      {invoice.clients?.name || 'No Client'}
                    </Text>
                    {invoice.location && (
                      <View style={styles.locationRow}>
                        <Icon name="map-marker" size={14} color="#6b7280" />
                        <Text variant="bodySmall" style={styles.location}>
                          {invoice.location}
                        </Text>
                      </View>
                    )}
                    <View style={styles.dateRow}>
                      <Text variant="bodySmall" style={styles.date}>
                        {new Date(invoice.invoice_date).toLocaleDateString()}
                      </Text>
                      <Text variant="bodySmall" style={styles.dueDate}>
                        Due: {new Date(invoice.due_date).toLocaleDateString()}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.invoiceAmount}>
                    <Text variant="titleLarge" style={styles.amount}>
                      {formatCurrency(invoice.total_amount)}
                    </Text>
                    <Chip
                      style={[
                        styles.statusChip,
                        { backgroundColor: getStatusColor(invoice.status) + '20' },
                      ]}
                      textStyle={{
                        color: getStatusColor(invoice.status),
                        fontSize: 10,
                      }}
                    >
                      {invoice.status?.toUpperCase() || 'DRAFT'}
                    </Chip>
                  </View>
                </View>
              </Surface>
            ))}
          </View>
        )}
      </ScrollView>

      <FAB
        icon="plus"
        style={styles.fab}
        onPress={() => navigation.navigate('InvoiceForm')}
        label="New Invoice"
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  searchSection: {
    padding: spacing.md,
    backgroundColor: '#fff',
  },
  searchbar: {
    marginBottom: spacing.sm,
  },
  filterChips: {
    marginTop: spacing.xs,
  },
  chip: {
    marginRight: spacing.xs,
  },
  scrollView: {
    flex: 1,
  },
  listSection: {
    padding: spacing.md,
  },
  sectionTitle: {
    marginBottom: spacing.md,
    fontWeight: '600',
  },
  invoiceCard: {
    padding: spacing.md,
    marginBottom: spacing.sm,
    borderRadius: 12,
  },
  invoiceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  invoiceInfo: {
    flex: 1,
  },
  invoiceNumber: {
    fontWeight: '600',
    marginBottom: spacing.xs,
  },
  clientName: {
    opacity: 0.7,
    marginBottom: spacing.xs,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.xs,
    gap: spacing.xs,
  },
  location: {
    opacity: 0.6,
  },
  dateRow: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.sm,
  },
  date: {
    opacity: 0.6,
  },
  dueDate: {
    opacity: 0.6,
  },
  invoiceAmount: {
    alignItems: 'flex-end',
  },
  amount: {
    fontWeight: '700',
    color: '#2563eb',
    marginBottom: spacing.xs,
  },
  statusChip: {
    height: 24,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
    marginTop: spacing.xxl,
  },
  emptyText: {
    marginTop: spacing.md,
    opacity: 0.7,
  },
  emptySubtext: {
    marginTop: spacing.xs,
    opacity: 0.5,
    textAlign: 'center',
  },
  fab: {
    position: 'absolute',
    margin: spacing.md,
    right: 0,
    bottom: 0,
  },
});
