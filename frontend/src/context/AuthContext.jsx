import { createContext, useContext, useState, useEffect } from "react";
import { api } from "../api/client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem("vx_token"));
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem("vx_user");
    return raw ? JSON.parse(raw) : null;
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function verify() {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const { user: freshUser } = await api.me(token);
        setUser(freshUser);
        localStorage.setItem("vx_user", JSON.stringify(freshUser));
      } catch {
        logout();
      } finally {
        setLoading(false);
      }
    }
    verify();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function persist(nextToken, nextUser) {
    setToken(nextToken);
    setUser(nextUser);
    localStorage.setItem("vx_token", nextToken);
    localStorage.setItem("vx_user", JSON.stringify(nextUser));
  }

  async function login(email, password) {
    const { token: t, user: u } = await api.login({ email, password });
    persist(t, u);
    return u;
  }

  async function register(payload) {
    const { token: t, user: u } = await api.register(payload);
    persist(t, u);
    return u;
  }

  async function refreshUser() {
    if (!token) return;
    const { user: freshUser } = await api.me(token);
    setUser(freshUser);
    localStorage.setItem("vx_user", JSON.stringify(freshUser));
  }

  function logout() {
    setToken(null);
    setUser(null);
    localStorage.removeItem("vx_token");
    localStorage.removeItem("vx_user");
  }

  return (
    <AuthContext.Provider value={{ token, user, loading, login, register, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
