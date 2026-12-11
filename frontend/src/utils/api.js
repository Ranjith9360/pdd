import axios from 'axios';

const API = axios.create({
<<<<<<< HEAD
  baseURL: import.meta.env.VITE_API_URL || '/api',
=======
  baseURL: 'https://pdd-backend-3clv.onrender.com/api',
>>>>>>> 0e07aaab44ed0a43a38a07b7c52f8f589445ca2c
  headers: {
    'bypass-tunnel-reminder': 'true',
  }
});


// Add a request interceptor to include the JWT token
API.interceptors.request.use((config) => {
  const user = JSON.parse(localStorage.getItem('user'));
  if (user && user.token) {
    config.headers.Authorization = `Bearer ${user.token}`;
  }
  return config;
});

export default API;
