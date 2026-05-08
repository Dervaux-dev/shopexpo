import React, { useState, useEffect } from 'react';
import { 
  View, Text, StyleSheet, TextInput, TouchableOpacity, 
  FlatList, Alert, Platform 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import apiClient from '../api/client';
import db from '../database/db'; // Your SQLite setup

const POS = ({ navigation }) => {
  const [productName, setProductName] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [price, setPrice] = useState(0);
  const [stock, setStock] = useState(0);
  const [cart, setCart] = useState([]);
  const [syncStatus, setSyncStatus] = useState('online'); // online, offline, or syncing

  // Fetch product price and current stock from Local DB
  useEffect(() => {
    if (Platform.OS !== 'web' && productName.trim() !== '') {
      const product = db.getFirstSync(
        "SELECT price, stock FROM products WHERE name = ?", 
        [productName.trim()]
      );
      if (product) {
        setPrice(product.price);
        setStock(product.stock);
        if (product.stock < 5) {
          console.warn("Low stock alert for " + productName);
        }
      }
    }
  }, [productName]);

  const addToCart = () => {
    const qty = parseInt(quantity);
    if (qty > stock) {
      Alert.alert("Stock Error", `Only ${stock} items available!`);
      return;
    }

    const newItem = {
      id: Date.now().toString(),
      name: productName,
      qty: qty,
      price: price,
      subtotal: price * qty,
      synced: false
    };

    setCart([newItem, ...cart]);
    setProductName('');
    setQuantity('1');
  };

  const finalizeSale = async () => {
    const saleData = {
      items: cart,
      grandTotal: cart.reduce((sum, i) => sum + i.subtotal, 0),
      date: new Date().toISOString()
    };

    setSyncStatus('syncing');

    try {
      // Attempt to sync with MongoDB Atlas
      const response = await apiClient.post('/sales/process', saleData);
      if (response.data.success) {
        setSyncStatus('online');
        Alert.alert("Success", "Sale completed and synced to Cloud!");
      }
    } catch (error) {
      // Save locally if offline
      setSyncStatus('offline');
      db.runSync("INSERT INTO sales (data, synced) VALUES (?, 0)", [JSON.stringify(saleData)]);
      
      // Update local stock even if offline
      cart.forEach(item => {
        db.runSync("UPDATE products SET stock = stock - ? WHERE name = ?", [item.qty, item.name]);
      });
      
      Alert.alert("Offline Mode", "Sale saved locally. Stock updated in phone memory.");
    }
    setCart([]);
  };

  return (
    <View style={styles.container}>
      {/* Header with Sync Status Indicator */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={28} color="black" />
        </TouchableOpacity>
        <Text style={styles.title}>POS System</Text>
        <Ionicons 
          name={syncStatus === 'online' ? "cloud-done" : "cloud-offline"} 
          size={24} 
          color={syncStatus === 'online' ? "green" : "orange"} 
        />
      </View>

      <View style={styles.inputArea}>
        <TextInput 
          placeholder="Product Name" 
          style={styles.input} 
          value={productName} 
          onChangeText={setProductName} 
        />
        <View style={styles.row}>
          <TextInput 
            placeholder="Qty" 
            keyboardType="numeric" 
            style={[styles.input, { flex: 1 }]} 
            value={quantity} 
            onChangeText={setQuantity} 
          />
          <Text style={styles.stockText}>Available: {stock}</Text>
        </View>
        <TouchableOpacity style={styles.addButton} onPress={addToCart}>
          <Text style={{ color: 'white', fontWeight: 'bold' }}>ADD TO LIST</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={cart}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <View style={styles.cartItem}>
            <Text>{item.name} (x{item.qty})</Text>
            <Text>{item.subtotal} RWF</Text>
          </View>
        )}
      />

      {cart.length > 0 && (
        <TouchableOpacity style={styles.sellButton} onPress={finalizeSale}>
          <Text style={styles.buttonText}>COMPLETE SALE</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#f9f9f9' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 30 },
  title: { fontSize: 22, fontWeight: 'bold' },
  inputArea: { backgroundColor: 'white', padding: 15, borderRadius: 10, marginVertical: 20, elevation: 2 },
  input: { borderBottomWidth: 1, borderColor: '#ccc', marginBottom: 15, padding: 8 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  stockText: { color: 'red', fontWeight: 'bold', marginLeft: 10 },
  addButton: { backgroundColor: '#3498db', padding: 12, borderRadius: 5, alignItems: 'center' },
  sellButton: { backgroundColor: '#2ecc71', padding: 15, borderRadius: 10, alignItems: 'center' },
  buttonText: { color: 'white', fontWeight: 'bold', fontSize: 18 },
  cartItem: { flexDirection: 'row', justifyContent: 'space-between', padding: 10, borderBottomWidth: 1, borderColor: '#eee' }
});

export default POS;