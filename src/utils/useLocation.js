// useLocation — centralized hook for device location.
// Returns { coords: {lat,lng}, loading, error, refresh }.
// Asks permission on mount. Falls back to Chennai centroid if user denies, so the
// rest of the app stays functional for demo/dev purposes.

import { useEffect, useState, useCallback } from 'react';
import * as Location from 'expo-location';

const FALLBACK = { lat: 13.0827, lng: 80.2707, fallback: true }; // Chennai centre

export default function useLocation() {
  const [coords, setCoords] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setCoords(FALLBACK);
        setError('permission_denied');
        return;
      }
      const pos = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude, fallback: false });
    } catch (e) {
      setCoords(FALLBACK);
      setError(e.message || 'location_failed');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetch(); }, [fetch]);

  return { coords, loading, error, refresh: fetch };
}
