// client/src/context/AuthContext.js
import React, { createContext, useContext, useEffect, useState } from 'react';
import api from '../api/axios';

// Module-level flags & helpers
let globalAuth = { accessToken: null, user: null };
let localSetAuth = null;
let localLogoutRef = null;

// Prevent duplicate initial refresh attempts (helps with React StrictMode)
let initialRefreshAttempted = false;

export function getAuth() {
  return globalAuth;
}

export function setAuth(auth) {
  globalAuth = auth || { accessToken: null, user: null };
  if (typeof localSetAuth === 'function') localSetAuth(auth || { accessToken: null, user: null });
}

const SKIP_REFRESH_KEY = 'skipRefreshAfterLogout';

const AuthContext = createContext({
  auth: { accessToken: null, user: null },
  loading: true,
  login: async () => {},
  logout: async () => {},
  setAuthState: () => {}
});

// Exported logout function usable by non-React modules (falls back if provider not mounted)
export async function logout() {
  if (typeof localLogoutRef === 'function') {
    try {
      return await localLogoutRef();
    } catch (err) {
      // fallthrough to fallback behavior
    }
  }

  try {
    sessionStorage.setItem(SKIP_REFRESH_KEY, '1');
    await api.post('/auth/logout', null, { headers: { 'x-skip-refresh': '1' } });
  } catch (err) {
    // ignore
  } finally {
    globalAuth = { accessToken: null, user: null };
    if (typeof localSetAuth === 'function') localSetAuth({ accessToken: null, user: null });
    window.location.href = '/login';
  }
}

export function useAuthContext() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }) {
  const [auth, setAuthState] = useState({ accessToken: null, user: null });
  const [loading, setLoading] = useState(true);

  // give axios a way to set React state
  localSetAuth = (a) => setAuthState(a || { accessToken: null, user: null });

  useEffect(() => {
    globalAuth = auth || { accessToken: null, user: null };
  }, [auth]);

  // Register provider logout impl so module-level logout() calls it
  const logoutInternal = async () => {
    try {
      sessionStorage.setItem(SKIP_REFRESH_KEY, '1');
      await api.post('/auth/logout', null, { headers: { 'x-skip-refresh': '1' } });
    } catch (err) {
      // ignore
    } finally {
      setAuthState({ accessToken: null, user: null });
      globalAuth = { accessToken: null, user: null };
      window.location.href = '/login';
    }
  };

  useEffect(() => {
    localLogoutRef = logoutInternal;
    return () => { localLogoutRef = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    const { accessToken, user } = res.data;
    const newAuth = { accessToken, user };
    setAuthState(newAuth);
    globalAuth = newAuth;
    return res;
  };

  // Refresh helper with timeout and skip header
  const refreshWithTimeout = async (timeoutMs = 8000) => {
    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await api.post('/auth/refresh', null, {
        signal: controller.signal,
        headers: { 'x-skip-refresh': '1' } // avoid interceptor recursion
      });
      clearTimeout(id);
      return res;
    } catch (err) {
      clearTimeout(id);
      throw err;
    }
  };

  // On mount: attempt refresh once per page load (guarded)
  useEffect(() => {
    let cancelled = false;

    async function tryRefreshOnce() {
      // If we've already attempted refresh during this page load, skip (avoids StrictMode double calls)
      if (initialRefreshAttempted) {
        // set loading to false because we won't try again this load
        if (!cancelled) setLoading(false);
        return;
      }
      initialRefreshAttempted = true;

      setLoading(true);
      try {
        const skip = sessionStorage.getItem(SKIP_REFRESH_KEY);
        if (skip) {
          sessionStorage.removeItem(SKIP_REFRESH_KEY);
          if (!cancelled) setLoading(false);
          return;
        }

        const res = await refreshWithTimeout(8000);
        if (cancelled) return;
        const { accessToken, user } = res.data;
        const newAuth = { accessToken, user };
        setAuthState(newAuth);
        globalAuth = newAuth;
      } catch (err) {
        setAuthState({ accessToken: null, user: null });
        globalAuth = { accessToken: null, user: null };
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    tryRefreshOnce();
    return () => { cancelled = true; };
  }, []);

  const value = {
    auth,
    loading,
    login,
    logout: logoutInternal,
    setAuthState: (a) => {
      setAuthState(a);
      globalAuth = a || { accessToken: null, user: null };
    }
  };

  if (loading) {
    return (
      <AuthContext.Provider value={value}>
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-sm text-gray-600">Checking session...</div>
        </div>
      </AuthContext.Provider>
    );
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
