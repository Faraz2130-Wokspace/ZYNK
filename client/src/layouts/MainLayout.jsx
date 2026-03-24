import React, { useState } from "react";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function MainLayout() {
  const [isHovered, setIsHovered] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth(); // Grabs the user's avatar for the bottom button

  // The premium navigation array
  const NAV_ITEMS = [
    { path: "/home", label: "Home", d: "M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" },
    { path: "/reels", label: "Reels", d: "M21 12a9 9 0 11-18 0 9 9 0 0118 0zM15.91 11.672a.375.375 0 010 .656l-5.603 3.113a.375.375 0 01-.557-.328V8.887c0-.286.307-.466.557-.327l5.603 3.112z" },
    { path: "/vlogs", label: "Vlogs", d: "M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" },
    { path: "/chat", label: "Messages", d: "M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" },
    { path: "/music", label: "Music", d: "M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" },
    { path: "/settings", label: "Settings", d: "M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z M15 12a3 3 0 11-6 0 3 3 0 016 0z" },
  ];

  return (
    <div className="flex h-screen w-full bg-[#050505] overflow-hidden font-sans">
      
      {/* Invisible Hover Trigger Area (For sliding out on smaller screens) */}
      <div 
        onMouseEnter={() => setIsHovered(true)} 
        className="fixed left-0 top-0 bottom-0 w-4 z-[101]" 
      />

      {/* ── THE GLOBAL GLASSMORPHISM SIDEBAR ── */}
      <aside 
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className={`fixed left-0 top-0 bottom-0 z-[100] flex flex-col items-center py-8 bg-[#0a0c10]/80 backdrop-blur-2xl border-r border-white/[0.05] shadow-[4px_0_40px_rgba(0,0,0,0.8)] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          isHovered ? 'w-[76px] translate-x-0' : 'w-[76px] -translate-x-full md:translate-x-0'
        }`}
      >
        {/* ZYNK Logo */}
        <button 
          onClick={() => navigate("/home")} 
          className="w-[42px] h-[42px] mb-10 bg-white rounded-xl flex items-center justify-center font-black italic text-[22px] text-black shadow-[0_0_20px_rgba(255,255,255,0.15)] hover:scale-110 transition-transform duration-300 active:scale-95"
        >
          Z
        </button>

        {/* Navigation Icons */}
        <div className="flex flex-col gap-5 flex-1 w-full px-4">
          {NAV_ITEMS.map((item) => {
            const isActive = location.pathname.includes(item.path);
            
            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                title={item.label}
                className={`relative w-full aspect-square flex items-center justify-center rounded-2xl transition-all duration-300 group ${
                  isActive 
                    ? 'bg-zynk-primary/[0.15] text-zynk-primary shadow-[inset_0_0_12px_rgba(0,168,132,0.3)]' 
                    : 'text-white/40 hover:bg-white/[0.06] hover:text-white'
                }`}
              >
                {/* Active Inner Glow */}
                {isActive && (
                  <div className="absolute inset-0 bg-zynk-primary/20 blur-md rounded-2xl -z-10" />
                )}
                
                <svg 
                  className={`w-[22px] h-[22px] transition-transform duration-300 ${isActive ? 'scale-110' : 'group-hover:scale-110'}`}
                  fill="none" 
                  viewBox="0 0 24 24" 
                  stroke="currentColor" 
                  strokeWidth={isActive ? 2 : 1.5}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d={item.d} />
                </svg>
              </button>
            );
          })}
        </div>

        {/* Profile Avatar Trigger at Bottom */}
        <button 
          onClick={() => navigate("/profile")}
          className="mt-auto w-11 h-11 rounded-full p-[2px] bg-gradient-to-tr from-zynk-primary to-emerald-400 hover:shadow-neon transition-all duration-300 hover:scale-110 active:scale-95"
        >
          <img 
            src={user?.profilePic || `https://ui-avatars.com/api/?name=${user?.username || 'U'}`} 
            alt="Profile" 
            className="w-full h-full rounded-full border-2 border-[#0a0c10] object-cover bg-black" 
          />
        </button>
      </aside>

      {/* ── THE MAIN APP CONTENT (Pages render here!) ── */}
      <main className="flex-1 h-full relative md:pl-[76px] transition-all duration-500 w-full overflow-hidden">
        <Outlet />
      </main>

    </div>
  );
}