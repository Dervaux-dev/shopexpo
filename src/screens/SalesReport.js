import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  FlatList, 
  SafeAreaView 
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { getSales } from '../database/db';

export default function SalesReport({ navigation }) {
  const [sales, setSales] = useState([]);
  const [totalRevenue, setTotalRevenue] = useState(0);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      loadSales();
    });
    return unsubscribe;
  }, [navigation]);

  const loadSales = () => {
    getSales((data) => {
      setSales(data);
      // Calculate total money made
      const total = data.reduce((sum, item) => sum + item.total_price, 0);
      setTotalRevenue(total);
    });
  };

  const renderSaleItem = ({ item }) => (
    <View style={styles.saleCard}>
      <View>
        <Text style={styles.productName}>{item.name}</Text>
        <Text style={styles.dateText}>{new Date(item.sale_date).toLocaleDateString()}</Text>
      </View>
      <View style={{ alignItems: 'flex-end' }}>
        <Text style={styles.amountText}>+{item.total_price} Rwf</Text>
        <Text style={styles.qtyText}>{item.quantity} units</Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Revenue Header */}
      <View style={styles.summaryHeader}>
        <Text style={styles.summaryLabel}>Total Revenue</Text>
        <Text style={styles.summaryValue}>{totalRevenue.toLocaleString()} Rwf</Text>
      </View>

      <View style={styles.listSection}>
        <Text style={styles.sectionTitle}>Recent Transactions</Text>
        <FlatList
          data={sales}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderSaleItem}
          ListEmptyComponent={
            <Text style={styles.emptyText}>No sales recorded yet.</Text>
          }
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f6fa' },
  summaryHeader: { 
    backgroundColor: '#27ae60', 
    padding: 30, 
    alignItems: 'center',
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25
  },
  summaryLabel: { color: 'white', fontSize: 16, opacity: 0.8 },
  summaryValue: { color: 'white', fontSize: 32, fontWeight: 'bold', marginTop: 5 },
  listSection: { flex: 1, padding: 20 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#2c3e50', marginBottom: 15 },
  saleCard: { 
    backgroundColor: 'white', 
    padding: 15, 
    borderRadius: 12, 
    flexDirection: 'row', 
    justifyContent: 'space-between',
    marginBottom: 10,
    borderLeftWidth: 5,
    borderLeftColor: '#27ae60'
  },
  productName: { fontSize: 16, fontWeight: 'bold' },
  dateText: { fontSize: 12, color: '#95a5a6' },
  amountText: { fontSize: 16, fontWeight: 'bold', color: '#2c3e50' },
  qtyText: { fontSize: 12, color: '#7f8c8d' },
  emptyText: { textAlign: 'center', marginTop: 50, color: '#95a5a6' }
});