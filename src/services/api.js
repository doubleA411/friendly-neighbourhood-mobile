import axios from 'axios';
import * as SecureStore from 'expo-secure-store';

const BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000';

const api = axios.create({ baseURL: BASE_URL, timeout: 10000 });

api.interceptors.request.use(async (config) => {
  const token = await SecureStore.getItemAsync('firebase_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// 401 → clear stored auth so the user is bounced back to the login stack cleanly.
api.interceptors.response.use(
  (r) => r,
  async (err) => {
    if (err.response?.status === 401) {
      try {
        const useAuthStore = require('../store/useAuthStore').default;
        await useAuthStore.getState().sessionExpired();
      } catch {}
    }
    return Promise.reject(err);
  },
);

// Auth
export const initAadhaar = (aadhaar_number) =>
  api.post('/auth/aadhaar/init', { aadhaar_number });

export const verifyAadhaar = (aadhaar_number, otp, transaction_id) =>
  api.post('/auth/aadhaar/verify', { aadhaar_number, otp, transaction_id });

// Pings
export const getFeed = (lat, lng) =>
  api.get('/pings/feed', { params: { lat, lng } });

// Backend expects: { title, description, category, urgency, lat, lng }.
// urgency DB enum: 'critical' | 'standard' (we map frontend sos/urgent→critical, nearby/casual→standard).
export const createPing = ({ title, description, category, urgency, lat, lng }) => {
  const dbUrgency = ['sos', 'urgent', 'critical'].includes(urgency) ? 'critical' : 'standard';
  return api.post('/pings', { title, description, category, urgency: dbUrgency, lat, lng });
};

export const acceptPing = (pingId) =>
  api.post(`/pings/${pingId}/accept`);

export const cancelPing = (pingId) =>
  api.post(`/pings/${pingId}/cancel`);

export const getMyPings = () =>
  api.get('/pings/mine');

export const getRespondingPings = () =>
  api.get('/pings/responding');

export const reportPing = (pingId, reason) =>
  api.post(`/pings/${pingId}/report`, { reason });

// QR
export const generateQR = (pingId) =>
  api.post(`/pings/${pingId}/generate`);

export const scanQR = (pingId, token) =>
  api.post(`/pings/${pingId}/scan`, { token });

// Karma — backend returns { karma_xp, events: [{ event_type, xp_delta, created_at }] }
export const getKarma = () =>
  api.get('/karma/me');

export default api;
