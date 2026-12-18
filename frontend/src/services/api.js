
import axios from 'axios';

const API_BASE_URL = (
  import.meta.env.VITE_API_URL ||
  'https://infraview-production-9b9382e4.up.railway.app'
).replace(/\/+$/, '');

console.log('API BASE URL:', API_BASE_URL);

const API = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export default API;
