import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  ScrollView, 
  Alert,
  ActivityIndicator 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import apiClient from '../api/client';

const AdminDashboard = ({ navigation }) => {
  const [stats, setStats] = useState({ totalSales: 0, lowStock: 0 });
  const [offlineCount, setOfflineCount] = useState(0);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    checkOfflineData();
    // Hano ushobora no guhamagara API ifata stats muri MongoDB
  }, []);

  const checkOfflineData = async () => {
    const existingSales = await AsyncStorage.getItem('offline_sales');
    if (existingSales) {
      const sales = JSON.parse(existingSales);
      setOfflineCount(sales.length);
    }
  };

  const syncData = async () => {
    if (offlineCount === 0) {
      Alert.alert("Info", "No offline data to sync.");
      return;
    }

    setLoading(true);
    try {
      const existingSales = await AsyncStorage.getItem('offline_sales');
      const sales = JSON.parse(existingSales);

      // Kohereza amakuru yose icyarimwe muri MongoDB
      const response = await apiClient.post('/sales/sync-bulk', { sales });

      if (response.data.success) {
        await AsyncStorage.removeItem('offline_sales');
        setOfflineCount(0);
        Alert.alert("Success", "All offline data synced to Cloud! ✅");
      }
    } catch (error) {
      Alert.alert("Sync Failed", "Please check your internet connection.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.headerSection}>
        <Text style={styles.header}>MyShop Admin</Text>
        <TouchableOpacity onPress={() => navigation.replace('Login')}>
          <Ionicons name="log-out-outline" size={28} color="#e74c3c" />
        </TouchableOpacity>
      </View>

      {/* Stats Cards */}
      <View style={styles.statsRow}>
        <View style={[styles.statCard, { backgroundColor: '#3498db' }]}>
          <Text style={styles.statLabel}>Today's Sales</Text>
          <Text style={styles.statValue}>0 RWF</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: '#e67e22' }]}>
          <Text style={styles.statLabel}>Low Stock</Text>
          <Text style={styles.statValue}>5 Items</Text>
        </View>
      </View>

      {/* Sync Section (Hybrid Feature) */}
      {offlineCount > 0 && (
        <View style={styles.syncBox}>
          <Text style={styles.syncText}>You have {offlineCount} unsynced sales!</Text>
          <TouchableOpacity 
            style={styles.syncButton} 
            onPress={syncData}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="white" />
            ) : (
              <>
                <Ionicons name="cloud-upload" size={20} color="white" />
                <Text style={styles.buttonText}> SYNC TO CLOUD</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      )}

      {/* Navigation Menu */}
      <View style={styles.menuSection}>
        <TouchableOpacity 
          style={styles.menuItem} 
          onPress={() => navigation.navigate('POS')}
        >
          <Ionicons name="cart" size={30} color="#2ecc71" />
          <Text style={styles.menuText}>Open POS (Sales)</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.menuItem}>
          <Ionicons name="cube" size={30} color="#9b59b6" />
          <Text style={styles.menuText}>Manage Inventory</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.menuItem}>
          <Ionicons name="people" size={30} color="#34495e" />
          <Text style={styles.menuText}>Staff Members</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.menuItem}>
          <Ionicons name="analytics" size={30} color="#f1c40f" />
          <Text style={styles.menuText}>Sales Reports</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa', padding: 15 },
  headerSection: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    marginTop: 40, 
    marginBottom: 20 
  },
  header: { fontSize: 28, fontWeight: 'bold', color: '#2c3e50' },
  statsRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  statCard: { flex: 1, padding: 20, borderRadius: 15, marginHorizontal: 5, elevation: 4 },
  statLabel: { color: 'white', fontSize: 14, opacity: 0.9 },
  statValue: { color: 'white', fontSize: 20, fontWeight: 'bold', marginTop: 5 },
  syncBox: { 
    backgroundColor: '#fff', 
    padding: 20, 
    borderRadius: 15, 
    borderLeftWidth: 5, 
    borderLeftColor: '#e67e22',
    marginBottom: 20,
    elevation: 3
  },
  syncText: { fontSize: 16, color: '#2c3e50', marginBottom: 10, fontWeight: '600' },
  syncButton: { 
    backgroundColor: '#2ecc71', 
    padding: 12, 
    borderRadius: 10, 
    flexDirection: 'row', 
    justifyContent: 'center',
    alignItems: 'center'
  },
  menuSection: { marginTop: 10 },
  menuItem: { 
    backgroundColor: 'white', 
    flexDirection: 'row', 
    alignItems: 'center', 
    padding: 20, 
    borderRadius: 15, 
    marginBottom: 12,
    elevation: 2
  },
  menuText: { fontSize: 18, marginLeft: 15, fontWeight: '500', color: '#34495e' },
  buttonText: { color: 'white', fontWeight: 'bold' }
});

export default AdminDashboard;