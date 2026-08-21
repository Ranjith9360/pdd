import axios from 'axios';

const API = axios.create({
  baseURL: 'https://pdd-backend-3clv.onrender.com/api',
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
