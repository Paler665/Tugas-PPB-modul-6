import React, { createContext, useContext, useState } from "react";
import { setAuth, clearAuth as clearAuthStore } from "../services/authStore.js";

const AuthContext = createContext({ user: null, token: null, login: async () => {}, logout: () => {} });

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);

  function login(tokenValue, userValue) {
    setToken(tokenValue);
    setUser(userValue || null);
    setAuth(tokenValue, userValue);
  }

  function logout() {
    setToken(null);
    setUser(null);
    clearAuthStore();
  }

  return (
    <AuthContext.Provider value={{ user, token, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
