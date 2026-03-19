import React from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function ProtectedRoute({ children }) {
  const { user, loading, isAuthenticated } = useAuth();

  console.log("[Auth State]", { user, loading, isAuthenticated });

  if (loading) {
    return <div className="min-h-screen bg-[#0a0c10]" />;
  }

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  return children ? children : <Outlet />;
}

