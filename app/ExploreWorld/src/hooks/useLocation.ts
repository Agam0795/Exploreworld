import { useState, useEffect } from 'react';
import * as Location from 'expo-location';

export interface LocationCoords {
  latitude: number;
  longitude: number;
}

export const useLocation = () => {
  const [location, setLocation] = useState<LocationCoords | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let subscription: Location.LocationSubscription | null = null;

    const start = async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          setErrorMsg('Location permission denied');
          setIsLoading(false);
          return;
        }

        // Get initial position
        const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
        setLocation({ latitude: pos.coords.latitude, longitude: pos.coords.longitude });
        setIsLoading(false);

        // Watch for updates
        subscription = await Location.watchPositionAsync(
          { accuracy: Location.Accuracy.Balanced, distanceInterval: 100 },
          pos => setLocation({ latitude: pos.coords.latitude, longitude: pos.coords.longitude }),
        );
      } catch (err) {
        setErrorMsg('Could not fetch location');
        setIsLoading(false);
      }
    };

    start();
    return () => { subscription?.remove(); };
  }, []);

  return { location, errorMsg, isLoading };
};
