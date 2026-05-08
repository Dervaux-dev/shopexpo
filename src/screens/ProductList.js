import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  FlatList, 
  TouchableOpacity,
  SafeAreaView 
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import apiClient from '../api/client';

export default function ProductList({ navigation }) {
  const [products, setProducts] = useState([]);

  // Load products when the screen is focused
  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      loadProducts();
    });
    return unsubscribe;
  }, [navigation]);

  const loadProducts = async () => {
    try {
      const response = await apiClient.get('/products');
      setProducts(response.data);
    } catch (error) {
      console.error('Error loading products:', error);
    }
  };

  /**
   * Render design for each product card
   */
  const renderItem = ({ item }) => (
    <View style={styles.productCard}>
      <View style={styles.leftInfo}>
        <Text style={styles.productName}>{item.name}</Text>
        <Text style={styles.barcodeText}>
          <MaterialCommunityIcons name="barcode" size={14} /> {item.barcode}
        </Text>
      </View>
      <View style={styles.rightInfo}>
        <Text style={styles.priceText}>{item.price} Rwf</Text>
        <View style={[styles.stockBadge, { backgroundColor: item.stock < 5 ? '#ffdada' : '#d4edda' }]}>
          <Text style={[styles.stockText, { color: item.stock < 5 ? '#e74c3c' : '#27ae60' }]}>
            Stock: {item.stock}
          </Text>
        </View>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Inventory List</Text>
        <TouchableOpacity style={styles.refreshBtn} onPress={loadProducts}>
          <MaterialCommunityIcons name="reload" size={22} color="white" />
        </TouchableOpacity>
      </View>

      <FlatList
        data={products}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <MaterialCommunityIcons name="package-variant" size={80} color="#ccc" />
            <Text style={styles.emptyText}>No products in stock yet.</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa' },
  header: { 
    padding: 20, 
    backgroundColor: '#2c3e50', 
    flexDirection: 'row', 
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  headerTitle: { color: 'white', fontSize: 18, fontWeight: 'bold' },
  refreshBtn: { padding: 5 },
  listContent: { padding: 15 },
  productCard: { 
    backgroundColor: 'white', 
    padding: 15, 
    borderRadius: 12, 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    marginBottom: 12,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4
  },
  leftInfo: { flex: 1 },
  productName: { fontSize: 16, fontWeight: 'bold', color: '#2c3e50' },
  barcodeText: { fontSize: 12, color: '#95a5a6', marginTop: 4 },
  rightInfo: { alignItems: 'flex-end' },
  priceText: { fontSize: 16, fontWeight: 'bold', color: '#27ae60' },
  stockBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, marginTop: 5 },
  stockText: { fontSize: 12, fontWeight: 'bold' },
  emptyContainer: { alignItems: 'center', marginTop: 100 },
  emptyText: { marginTop: 10, color: '#95a5a6', fontSize: 16 }
});