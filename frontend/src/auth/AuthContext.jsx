import {createContext, useContext, useEffect, useMemo, useState} from "react";
import {getCurrentUser, loginUser, registerUser, setStoredToken} from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({children}) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getCurrentUser().then(setUser).catch(() => setStoredToken(null)).finally(() => setLoading(false));
  }, []);

  const value = useMemo(() => ({
    user,
    loading,
    async login(payload) { const result = await loginUser(payload); setStoredToken(result.access_token); setUser(result.user); },
    async register(payload) { const result = await registerUser(payload); setStoredToken(result.access_token); setUser(result.user); },
    logout() { setStoredToken(null); setUser(null); },
  }), [user, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() { return useContext(AuthContext); }
