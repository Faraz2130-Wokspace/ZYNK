import React, { createContext, useContext, useEffect, useState } from "react";
import { loginUser, logoutUser, registerUser } from "../services/auth.service.js";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser]     = useState(null);
  const [token, setToken]   = useState("");
  const [loading, setLoading] = useState(true);

  // Hydrate from localStorage on first load
  useEffect(() => {
    try {
      const storedUser  = localStorage.getItem("user");
      const storedToken = localStorage.getItem("token");
      if (storedUser && storedToken) {
        const parsed = JSON.parse(storedUser);
        setUser(parsed);
        setToken(storedToken);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  const login = async (payload) => {
    try {
      const data = await loginUser(payload);

      // ── FIX: Extract token separately, store everything else as user ──
      // data now contains full user: _id, username, email, bio, profilePic,
      // followers, following, token
      const { token: tok, ...userData } = data;

      setUser(userData);
      setToken(tok);

      // Store full user object so Profile page always has correct authId
      localStorage.setItem("user",  JSON.stringify(userData));
      localStorage.setItem("token", tok);

      return data;
    } catch (error) {
      throw error;
    }
  };

  const register = async (payload) => {
    try {
      const data = await registerUser(payload);
      return data;
    } catch (error) {
      throw error;
    }
  };

  // ── updateUser: call this after profile pic upload so nav avatar updates live ──
  const updateUser = (updatedFields) => {
    setUser(prev => {
      const merged = { ...prev, ...updatedFields };
      localStorage.setItem("user", JSON.stringify(merged));
      return merged;
    });
  };

  const logout = async () => {
    try {
      await logoutUser();
    } finally {
      setUser(null);
      setToken("");
      localStorage.removeItem("user");
      localStorage.removeItem("token");
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: !!token,
        login,
        register,
        logout,
        updateUser,   // ← exposed so Profile can call it after pic upload
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);