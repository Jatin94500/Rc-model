import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { realtimeAPI } from '../../utils/api';
import { useAuth } from './AuthContext';

const RealtimeContext = createContext();

export const useRealtime = () => {
  const context = useContext(RealtimeContext);
  if (!context) {
    throw new Error('useRealtime must be used within RealtimeProvider');
  }
  return context;
};

export const RealtimeProvider = ({ children }) => {
  const [metrics, setMetrics] = useState({});
  const [isConnected, setIsConnected] = useState(false);
  const { user, token } = useAuth();
  const intervalRef = useRef(null);

  useEffect(() => {
    if (user && token) {
      fetchMetrics();
      intervalRef.current = setInterval(fetchMetrics, 30000);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [user, token]);

  const fetchMetrics = async () => {
    if (!token) return;
    try {
      const response = await realtimeAPI.getMetrics(token);
      setMetrics(response.data || {});
      setIsConnected(true);
    } catch (error) {
      setIsConnected(false);
    }
  };

  const getSystemStatus = () => 'healthy';

  return (
    <RealtimeContext.Provider value={{ metrics, isConnected, getSystemStatus }}>
      {children}
    </RealtimeContext.Provider>
  );
};
