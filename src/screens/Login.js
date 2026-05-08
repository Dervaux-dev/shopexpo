import React, { useState } from 'react';
import { 
  View, Text, TextInput, TouchableOpacity, 
  StyleSheet, Alert, ActivityIndicator 
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import apiClient from '../api/client';

const Login = ({ navigation }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!username || !password) {
      return Alert.alert("Input Error", "Andika byose mbere yo kwinjira.");
    }

    setLoading(true);
    try {
      const response = await apiClient.post('/users/login', { username, password });

      if (response.data.success) {
        const userData = response.data.user;

        // Bika amakuru muri telefone (Session)
        await AsyncStorage.setItem('user_session', JSON.stringify(userData));

        // TANDUKANYA ABANTU HANO:
        if (userData.role === 'admin') {
          navigation.replace('AdminDashboard');
        } else {
          // Niba atari admin, ni staff (POS)
          navigation.replace('POS');
        }
      }
    } catch (error) {
      const msg = error.response?.data?.message || "Connection error. Reba Server yawe.";
      Alert.alert("Login Failed", msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>MyShop Login</Text>
      
      <TextInput 
        placeholder="Username" 
        style={styles.input} 
        autoCapitalize="none"
        onChangeText={setUsername} 
      />
      
      <TextInput 
        placeholder="Password" 
        style={styles.input} 
        secureTextEntry 
        onChangeText={setPassword} 
      />

      <TouchableOpacity 
        style={[styles.button, loading && { backgroundColor: '#ccc' }]} 
        onPress={handleLogin}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.btnText}>LOGIN</Text>
        )}
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 25, backgroundColor: '#f5f6fa' },
  title: { fontSize: 30, fontWeight: 'bold', marginBottom: 30, textAlign: 'center', color: '#2f3640' },
  input: { backgroundColor: '#fff', padding: 15, borderRadius: 10, marginBottom: 15, elevation: 2 },
  button: { backgroundColor: '#636b62', padding: 18, borderRadius: 10, alignItems: 'center', marginTop: 10 },
  btnText: { color: '#fff', fontWeight: 'bold', fontSize: 18 }
});

export default Login;