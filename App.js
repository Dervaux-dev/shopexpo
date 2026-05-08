import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { View, ActivityIndicator } from 'react-native';

// Import the database setup function
import { setupDatabase } from './src/database/db'; // Adjust this path to where your database.js is

import Login from './src/screens/Login';
import AdminDashboard from './src/screens/AdminDashboard';
import POS from './src/screens/POS';
import ProductList from './src/screens/ProductList';
import AddProduct from './src/screens/AddProduct';
import SalesReport from './src/screens/SalesReport';

const Stack = createStackNavigator();

export default function App() {
  const [isLoading, setIsLoading] = useState(true);
  const [dbReady, setDbReady] = useState(false);
  const [userRole, setUserRole] = useState(null);

  useEffect(() => {
    const prepareApp = async () => {
      try {
        // 1. Initialize the SQLite Database and create tables
        setupDatabase();
        
        // 2. Small delay to ensure DB internal operations are finished
        setDbReady(true);

        // 3. Check for existing user session
        const session = await AsyncStorage.getItem('user_session');
        if (session) {
          const user = JSON.parse(session);
          setUserRole(user.role);
        }
      } catch (error) {
        console.error("Error during app preparation:", error);
      } finally {
        setIsLoading(false);
      }
    };

    prepareApp();
  }, []);

  // Show a loading spinner while DB is setting up or session is being checked
  if (isLoading || !dbReady) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#0000ff" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator 
        initialRouteName={userRole ? (userRole === 'admin' ? "AdminDashboard" : "POS") : "Login"}
      >
        <Stack.Screen name="Login" component={Login} options={{ headerShown: false }} />
        <Stack.Screen name="AdminDashboard" component={AdminDashboard} />
        <Stack.Screen name="POS" component={POS} />
        <Stack.Screen name="ProductList" component={ProductList} />
        <Stack.Screen name="AddProduct" component={AddProduct} />
        <Stack.Screen name="SalesReport" component={SalesReport} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}