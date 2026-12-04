import { useCallback, useEffect, useState } from 'react';

/**
 * Browser location as { status, coords, error, locate }.
 * status: 'pending' | 'granted' | 'denied' | 'unsupported'
 */
export function useGeolocation({ auto = true } = {}) {
  const [state, setState] = useState({ status: auto ? 'pending' : 'idle', coords: null, error: null });

  const locate = useCallback(() => {
    if (!('geolocation' in navigator)) {
      setState({ status: 'unsupported', coords: null, error: 'Your browser does not support location.' });
      return;
    }
    setState((s) => ({ ...s, status: 'pending', error: null }));
    navigator.geolocation.getCurrentPosition(
      (pos) => setState({
        status: 'granted',
        coords: { lat: pos.coords.latitude, lng: pos.coords.longitude },
        error: null,
      }),
      (err) => setState({
        status: 'denied',
        coords: null,
        error: err.code === err.PERMISSION_DENIED
          ? 'Location permission was denied.'
          : 'Could not detect your location.',
      }),
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 5 * 60 * 1000 },
    );
  }, []);

  useEffect(() => {
    if (auto) locate();
  }, [auto, locate]);

  return { ...state, locate };
}
