import axios from 'axios';

// Replace with your Computer's IP Address (e.g., 192.168.1.100)
// Do not use 'localhost' if testing on Expo Go (Mobile)
const apiClient = axios.create({
  baseURL: 'http:// 192.168.100.101:5000/api', 
});

export default apiClient;