import axios from 'axios';
import * as SecureStore from 'expo-secure-store';

const BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000';

const api = axios.create({ baseURL: BASE_URL, timeout: 10000 });

// Attach Firebase token to every request
api.interceptors.request.use(async (config) => {
  const token = await SecureStore.getItemAsync('firebase_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Auth
export const initAadhaar = (aadhaar_number) =>
  api.post('/auth/aadhaar/init', { aadhaar_number });

export const verifyAadhaar = (aadhaar_number, otp, transaction_id) =>
  api.post('/auth/aadhaar/verify', { aadhaar_number, otp, transaction_id });

// Pings
export const getFeed = (lat, lng) =>
  api.get('/pings/feed', { params: { lat, lng } });

export const createPing = (payload) =>
  api.post('/pings', payload);

export const acceptPing = (pingId) =>
  api.post(`/pings/${pingId}/accept`);

export const cancelPing = (pingId) =>
  api.post(`/pings/${pingId}/cancel`);

export const getMyPings = () =>
  api.get('/pings/mine');

export const reportPing = (pingId, reason) =>
  api.post(`/pings/${pingId}/report`, { reason });

// QR
export const generateQR = (pingId) =>
  api.post(`/pings/${pingId}/generate`);

export const scanQR = (pingId, token) =>
  api.post(`/pings/${pingId}/scan`, { token });

// Karma
export const getKarma = () =>
  api.get('/karma/me');

export default api;
