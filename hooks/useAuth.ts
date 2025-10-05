'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { getCookie, deleteCookie } from '@/utils/cookie';
import { validateToken } from '@/utils';

export default function useAuth() {
  const [isAuth, setIsAuth] = useState(false);
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const mounted = useRef(true);

  const clearAuth = useCallback(() => {
    if (!mounted.current) return;

    deleteCookie('auth-token');
    setAuthToken(null);
    setIsAuth(false);
  }, []);

  const refreshAuth = useCallback(async () => {
    if (!mounted.current) return;

    try {
      setIsLoading(true);
      const token = getCookie('auth-token');

      if (!token) {
        clearAuth();
        return;
      }

      // Validate token format and expiration
      if (!validateToken(token)) {
        console.log('Token validation failed - expired or invalid format');
        clearAuth();
        return;
      }

      setAuthToken(token);
      setIsAuth(true);
    } catch (error) {
      console.error('Error refreshing auth:', error);
      clearAuth();
    } finally {
      if (mounted.current) {
        setIsLoading(false);
      }
    }
  }, [clearAuth]);

  useEffect(() => {
    mounted.current = true;
    refreshAuth();

    return () => {
      mounted.current = false;
    };
  }, [refreshAuth]);

  return {
    isAuth,
    authToken,
    isLoading,
    refreshAuth,
    clearAuth
  };
}
