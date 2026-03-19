import React, { createContext, useContext, useState } from "react";
import { useNavigate } from "react-router-dom";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  // --- HARDCODED DEV USER (BYPASS ENABLED) ---
  const [user, setUser] = useState({
    id: "dev_id_123",
    username: "FarazDev",
    email: "dev@zynk.com",
    profilePicture: ""
  });
  const [token, setToken] = useState("dev_token_bypass");
  const [loading, setLoading] = useState(false); // No loading, instant access
  
  const navigate = useNavigate();

  // Mock Login (Does nothing but redirect)
  const login = async (payload) => {
    console.log("Dev Login Bypass");
    navigate("/home");
  };

  // Mock Register
  const register = async (payload) => {
    console.log("Dev Register Bypass");
    navigate("/home");
  };

  const logout = () => {
    // Ideally clear user, but for Dev Mode we might want to stay logged in
    // setUser(null); 
    console.log("Logout clicked (Disabled in Dev Mode)");
    navigate("/login");
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: true, // ALWAYS TRUE
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);