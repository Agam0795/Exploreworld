import { useState, useEffect, useCallback } from 'react';
import NetInfo from '@react-native-community/netinfo';
import { useAppDispatch } from '../store/hooks';
import { setOffline } from '../store/slices/uiSlice';

export const useOffline = () => {
  const [isOffline, setIsOfflineLocal] = useState(false);
  const dispatch = useAppDispatch();

  const update = useCallback((connected: boolean | null) => {
    const offline = !connected;
    setIsOfflineLocal(offline);
    dispatch(setOffline(offline));
  }, [dispatch]);

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(state => {
      update(state.isConnected);
    });

    NetInfo.fetch().then(state => update(state.isConnected));

    return unsubscribe;
  }, [update]);

  return { isOffline };
};
