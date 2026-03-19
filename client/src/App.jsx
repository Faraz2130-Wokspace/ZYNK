import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";

// Only import the pages we actually use
import LandingPage from "./pages/LandingPage.jsx";
import AuthPage from "./pages/AuthPage.jsx";
import Home from "./pages/Home.jsx";
import Profile from "./pages/Profile.jsx";
import Reels from "./pages/Reels.jsx";
import Vlogs from "./pages/Vlogs.jsx";
import Upload from "./pages/Upload.jsx";
import Chat from "./pages/Chat.jsx"; 
import Music from "./pages/Music.jsx"; 
import Settings from "./pages/Settings.jsx"; // ✨ ADDED: The new Settings import
import MainLayout from "./layouts/MainLayout.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import { AuthProvider, useAuth } from "./context/AuthContext.jsx";

function RedirectIfLoggedIn({ children }) {
  const { user, loading } = useAuth();

  console.log("[Auth State]", { user, loading, isAuthenticated: !!user });

  if (!loading && user) return <Navigate to="/dashboard" replace />;
  return children;
}

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route
          path="/"
          element={
            <RedirectIfLoggedIn>
              <LandingPage />
            </RedirectIfLoggedIn>
          }
        />
        <Route
          path="/auth"
          element={
            <RedirectIfLoggedIn>
              <AuthPage />
            </RedirectIfLoggedIn>
          }
        />

        {/* Protected app area (existing pages, unchanged) */}
        <Route element={<ProtectedRoute><MainLayout /></ProtectedRoute>}>
          <Route path="/dashboard" element={<Navigate to="/home" replace />} />
          <Route path="/home" element={<Home />} />
          <Route path="/reels" element={<Reels />} />
          <Route path="/vlogs" element={<Vlogs />} />
          <Route path="/upload" element={<Upload />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/profile/:id" element={<Profile />} />
          <Route path="/chat" element={<Chat />} />
          <Route path="/music" element={<Music />} />
          <Route path="/settings" element={<Settings />} />
        </Route>

        {/* Catch-all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  );
}