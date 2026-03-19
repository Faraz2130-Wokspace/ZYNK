import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Settings() {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const [activeTab, setActiveTab] = useState("Account");

  const SETTINGS_TABS = ["Account", "Privacy & Safety", "Notifications", "Appearance", "Creator Tools", "Billing", "Help & Support"];

  const navIconStyles = "w-7 h-7 text-gray-400 transition-all duration-300 cursor-pointer hover:text-emerald-400 hover:scale-110 hover:drop-shadow-[0_0_12px_rgba(16,185,129,0.6)]";
  
  const MusicIcon = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" className={navIconStyles} onClick={() => navigate('/music')} title="Music">
      <path d="M3 12h1m16 0h1M6 12c0-4.418 2.686-8 6-8s6 3.582 6 8M9 12c0-1.657 1.343-3 3-3s3 1.343 3 3m-3-1v2" /><path d="M12 7v10m-4-7v4m8-4v4m-10-2v1m12-1v1" />
    </svg>
  );

  return (
    <div className="min-h-screen bg-transparent text-white overflow-x-hidden relative font-sans">
      
      {/* 🌌 THE ZYNK AURORA BACKGROUND 🌌 */}
      <div className="fixed inset-0 z-[-1] bg-[#020806] overflow-hidden">
        <div className="absolute top-[-30%] left-[5%] w-[90vw] h-[70vw] bg-[#0f766e]/40 rounded-[100%] blur-[130px] mix-blend-screen rotate-12"></div>
        <div className="absolute top-[-10%] left-[-20%] w-[50vw] h-[50vw] bg-[#047857]/50 rounded-full blur-[140px] mix-blend-screen"></div>
        <div className="absolute top-[40%] right-[-10%] w-[60vw] h-[60vw] bg-[#064e3b]/30 rounded-full blur-[150px] mix-blend-screen"></div>
        <div className="absolute inset-0 opacity-[0.4] mix-blend-overlay pointer-events-none" style={{ backgroundImage: "url('data:image/svg+xml;utf8,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.85%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22/%3E%3C/svg%3E')" }}></div>
      </div>

      {/* 🌟 LEFT FLOATING NAV CAPSULE 🌟 */}
      <aside className="hidden md:flex fixed left-4 lg:left-6 top-8 bottom-8 w-20 lg:w-24 flex-col items-center justify-between py-10 bg-[#0a1210]/60 backdrop-blur-3xl border border-white/10 shadow-[0_30px_60px_rgba(0,0,0,0.8)] z-[100] rounded-[3rem]">
        <div onClick={() => navigate('/home')} className="w-12 h-12 bg-emerald-500 text-black rounded-[1.2rem] flex items-center justify-center font-extrabold italic shadow-[0_0_25px_rgba(16,185,129,0.5)] cursor-pointer hover:scale-110 transition-transform">Z</div>
        
        <div className="flex flex-col gap-10">
          <svg onClick={() => navigate('/home')} title="Home" className={navIconStyles} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>
          <svg onClick={() => navigate('/reels')} title="Minis" className={navIconStyles} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /><path d="M15.91 11.672a.375.375 0 010 .656l-5.603 3.113a.375.375 0 01-.557-.328V8.887c0-.286.307-.466.557-.327l5.603 3.112z" /></svg>
          <svg onClick={() => navigate('/vlogs')} title="Vlogs" className={navIconStyles} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
          <MusicIcon />
          <svg onClick={() => navigate('/chat')} title="Chat" className={navIconStyles} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" /></svg>
        </div>

        <div className="w-11 h-11 rounded-full border-2 border-white/20 hover:border-emerald-500 hover:scale-110 transition-all cursor-pointer overflow-hidden shadow-lg">
          <img src="https://i.pravatar.cc/150?u=me" onClick={() => navigate('/profile')} alt="Me" className="w-full h-full object-cover" />
        </div>
      </aside>

      {/* 🚀 SETTINGS DASHBOARD 🚀 */}
      <main className="pb-20 pt-16 w-full max-w-[1200px] mx-auto px-6 md:pl-[120px] lg:pl-[140px]">
        
        <div className="mb-10">
          <h1 className="text-4xl font-extrabold text-white tracking-tight drop-shadow-md">Settings</h1>
          <p className="text-gray-400 font-medium mt-2">Manage your account, privacy, and app preferences.</p>
        </div>

        <div className="flex flex-col md:flex-row gap-8 lg:gap-12 items-start">
          
          {/* 📋 LEFT MENU (TABS) */}
          <div className="w-full md:w-[280px] shrink-0 bg-[#0a1210]/60 backdrop-blur-2xl border border-white/10 rounded-[2rem] p-4 shadow-xl sticky top-8">
            <div className="flex flex-col gap-2">
              {SETTINGS_TABS.map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`flex items-center w-full px-5 py-3.5 rounded-xl font-bold text-sm transition-all duration-200 ${
                    activeTab === tab
                      ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 shadow-[0_0_15px_rgba(16,185,129,0.15)]'
                      : 'text-gray-400 hover:bg-white/5 hover:text-white border border-transparent'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
            
            <div className="mt-8 pt-6 border-t border-white/10 px-2">
              <button
                type="button"
                onClick={async () => {
                  await logout();
                  navigate("/", { replace: true });
                }}
                className="flex items-center w-full gap-3 text-red-500 font-bold text-sm hover:text-red-400 transition-colors"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
                Log Out
              </button>
            </div>
          </div>

          {/* ⚙️ RIGHT ACTIVE PANEL */}
          <div className="flex-1 w-full bg-[#0a1210]/40 backdrop-blur-2xl border border-white/10 rounded-[2.5rem] p-8 lg:p-12 shadow-[0_30px_60px_rgba(0,0,0,0.6)]">
            
            <h2 className="text-2xl font-extrabold text-white mb-8 border-b border-white/10 pb-4">{activeTab}</h2>

            {/* Render content dynamically based on the active tab! */}
            {activeTab === "Account" && (
              <div className="flex flex-col gap-10">
                {/* Profile Section */}
                <div className="flex items-center gap-6">
                  <div className="relative group cursor-pointer">
                    <img src="https://i.pravatar.cc/150?u=me" className="w-24 h-24 rounded-full object-cover border-4 border-[#0a1210] shadow-[0_0_20px_rgba(0,0,0,0.5)]" />
                    <div className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                    </div>
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-white">Faraz Syed</h3>
                    <p className="text-sm text-gray-400 mt-1">@farazsyed132</p>
                    <button className="mt-3 text-xs font-bold text-black bg-white px-4 py-1.5 rounded-full hover:bg-gray-200 transition-colors">Change Avatar</button>
                  </div>
                </div>

                {/* Form Fields */}
                <div className="flex flex-col gap-6">
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Display Name</label>
                    <input type="text" defaultValue="Faraz Syed" className="bg-black/30 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500/50 transition-colors" />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Email Address</label>
                    <input type="email" defaultValue="faraz@zynk.app" className="bg-black/30 border border-white/10 rounded-xl px-4 py-3 text-gray-400 cursor-not-allowed" disabled />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Bio</label>
                    <textarea rows="3" defaultValue="Building the next generation of social media. Software Developer." className="bg-black/30 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500/50 transition-colors resize-none"></textarea>
                  </div>
                </div>

                <div className="flex justify-end border-t border-white/10 pt-6">
                  <button className="bg-emerald-500 text-black font-extrabold px-8 py-3 rounded-full hover:scale-105 transition-all shadow-[0_5px_15px_rgba(16,185,129,0.3)]">Save Changes</button>
                </div>
              </div>
            )}

            {/* Placeholder for other tabs */}
            {activeTab !== "Account" && (
              <div className="py-20 flex flex-col items-center justify-center text-center">
                <svg className="w-16 h-16 text-white/10 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}><path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                <h3 className="text-xl font-bold text-white mb-2">{activeTab} settings coming soon</h3>
                <p className="text-gray-500">This module is currently in development for ZYNK.</p>
              </div>
            )}

          </div>
        </div>

      </main>
    </div>
  );
}