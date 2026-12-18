import axios from 'axios';

const API_BASE_URL = (
  import.meta.env.VITE_API_URL ||
  'https://infraview-production-9b9382e4.up.railway.app'
).replace(/\/+\$/, '');

const API = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('infraview_token');
  if (token && !config.headers?.Authorization) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default API;