import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  TextInput, 
  TouchableOpacity, 
  ScrollView, 
  Alert,
  Dimensions
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { addProduct } from '../database/db';

const { width } = Dimensions.get('window');

export default function AddProduct() {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [showScanner, setShowScanner] = useState(false); // State to toggle camera

  // Form States
  const [barcode, setBarcode] = useState('');
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('');

  const handleBarCodeScanned = ({ data }) => {
    setScanned(true);
    setBarcode(data);
    setShowScanner(false); // Close scanner after success
    Alert.alert("Success", "Barcode captured!");
  };

  const handleSave = () => {
    if (!name || !price || !stock) {
      Alert.alert("Error", "Product Name, Price, and Stock are required!");
      return;
    }

    // If barcode is empty, we can save it as 'N/A' or an empty string
    const finalBarcode = barcode || "NO_BARCODE";

    addProduct(finalBarcode, name, parseFloat(price), parseInt(stock), (result) => {
      Alert.alert("Success", `${name} saved successfully!`);
      setBarcode('');
      setName('');
      setPrice('');
      setStock('');
      setScanned(false);
    });
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Add New Product</Text>
      </View>

      <View style={styles.formContainer}>
        {/* 1. PRODUCT NAME (PRIORITY) */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Product Name *</Text>
          <TextInput 
            style={styles.input} 
            value={name} 
            onChangeText={setName} 
            placeholder="e.g. Inyange Milk"
          />
        </View>

        {/* 2. BARCODE (OPTIONAL & MANUAL/SCAN) */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Barcode (Optional)</Text>
          <View style={styles.barcodeRow}>
            <TextInput 
              style={[styles.input, { flex: 1, marginRight: 10 }]} 
              value={barcode} 
              onChangeText={setBarcode} 
              placeholder="Type barcode or scan"
              keyboardType="default"
            />
            <TouchableOpacity 
              style={styles.scanIconBtn} 
              onPress={() => setShowScanner(!showScanner)}
            >
              <MaterialCommunityIcons 
                name={showScanner ? "camera-off" : "camera-plus"} 
                size={28} 
                color="#2c3e50" 
              />
            </TouchableOpacity>
          </View>
        </View>

        {/* CAMERA VIEW (Visible only if requested) */}
        {showScanner && (
          <View style={styles.scannerWrapper}>
            <CameraView
              onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
              style={styles.miniScanner}
            />
            <TouchableOpacity style={styles.closeScanner} onPress={() => setShowScanner(false)}>
               <Text style={{color: 'white'}}>Close Scanner</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* 3. PRICE & STOCK */}
        <View style={styles.row}>
          <View style={[styles.inputGroup, { flex: 1, marginRight: 10 }]}>
            <Text style={styles.label}>Price (Rwf) *</Text>
            <TextInput 
              style={styles.input} 
              value={price} 
              onChangeText={setPrice} 
              keyboardType="numeric" 
              placeholder="1000"
            />
          </View>
          <View style={[styles.inputGroup, { flex: 1 }]}>
            <Text style={styles.label}>Stock Qty *</Text>
            <TextInput 
              style={styles.input} 
              value={stock} 
              onChangeText={setStock} 
              keyboardType="numeric" 
              placeholder="50"
            />
          </View>
        </View>

        <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
          <MaterialCommunityIcons name="check-circle" size={24} color="white" />
          <Text style={styles.saveButtonText}>CONFIRM PRODUCT</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: { padding: 20, backgroundColor: '#2c3e50', alignItems: 'center' },
  headerTitle: { color: 'white', fontSize: 20, fontWeight: 'bold' },
  formContainer: { padding: 20 },
  inputGroup: { marginBottom: 15 },
  label: { fontSize: 14, fontWeight: 'bold', color: '#555', marginBottom: 5 },
  input: { borderBottomWidth: 1.5, borderColor: '#2c3e50', padding: 10, fontSize: 16 },
  barcodeRow: { flexDirection: 'row', alignItems: 'center' },
  scanIconBtn: { padding: 5 },
  scannerWrapper: { height: 200, marginVertical: 10, borderRadius: 10, overflow: 'hidden' },
  miniScanner: { flex: 1 },
  closeScanner: { position: 'absolute', top: 10, right: 10, backgroundColor: 'red', padding: 5, borderRadius: 5 },
  row: { flexDirection: 'row' },
  saveButton: { backgroundColor: '#27ae60', padding: 15, borderRadius: 10, flexDirection: 'row', justifyContent: 'center', marginTop: 20 },
  saveButtonText: { color: 'white', fontSize: 18, fontWeight: 'bold', marginLeft: 10 }
});