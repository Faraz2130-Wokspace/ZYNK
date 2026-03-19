import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";

// Only import the pages we actually use
import Home from "./pages/Home.jsx";
import Profile from "./pages/Profile.jsx";
import Reels from "./pages/Reels.jsx";
import Vlogs from "./pages/Vlogs.jsx";
import Upload from "./pages/Upload.jsx";
import Chat from "./pages/Chat.jsx"; 
import Music from "./pages/Music.jsx"; 
import Settings from "./pages/Settings.jsx"; // ✨ ADDED: The new Settings import
import MainLayout from "./layouts/MainLayout.jsx";

export default function App() {
  return (
    <Routes>
      {/* Direct all traffic to MainLayout */}
      <Route element={<MainLayout />}>
        {/* Default to Home */}
        <Route path="/" element={<Navigate to="/home" replace />} />
        
        <Route path="/home" element={<Home />} />
        <Route path="/reels" element={<Reels />} />
        <Route path="/vlogs" element={<Vlogs />} />
        <Route path="/upload" element={<Upload />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/profile/:id" element={<Profile />} />
        <Route path="/chat" element={<Chat />} />
        <Route path="/music" element={<Music />} />
        
        {/* ✨ ADDED: The new Settings route */}
        <Route path="/settings" element={<Settings />} />
      </Route>

      {/* Catch-all */}
      <Route path="*" element={<Navigate to="/home" replace />} />
    </Routes>
  );
}