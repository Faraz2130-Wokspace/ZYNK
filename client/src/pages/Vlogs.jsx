import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

// ==========================================
// 🚀 MASSIVE CREATOR & VLOG DATABASE
// ==========================================
const CATEGORIES = ["All", "Watch Later", "Saved", "Tech", "Entertainment", "Gaming", "Lifestyle", "Travel", "Productivity"];

const VLOGS_DATA = [
  // MKBHD
  { id: 1, title: "Testing the Matte Black Setup. Looks unreal. 💻📱", thumbnail: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?q=80&w=1000", duration: "18:45", views: "3.2M", time: "2 days ago", category: "Tech", creator: { name: "Marques Brownlee", handle: "@MKBHD", avatar: "https://images.unsplash.com/photo-1531427186611-ecfd6d936c79?q=80&w=200" } },
  { id: 2, title: "Apple Vision Pro: 6 Months Later!", thumbnail: "https://images.unsplash.com/photo-1535223289827-42f1e9919769?q=80&w=1000", duration: "22:10", views: "5.1M", time: "1 week ago", category: "Tech", creator: { name: "Marques Brownlee", handle: "@MKBHD", avatar: "https://images.unsplash.com/photo-1531427186611-ecfd6d936c79?q=80&w=200" } },
  // MrBeast
  { id: 3, title: "I Bought A Private Island For $50,000,000!", thumbnail: "https://images.unsplash.com/photo-1559128010-7c1ad6e1b6a5?q=80&w=1000", duration: "25:01", views: "45M", time: "1 day ago", category: "Entertainment", creator: { name: "Jimmy Donaldson", handle: "@MrBeast", avatar: "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?q=80&w=200" } },
  { id: 4, title: "Last To Leave The Circle Wins $500k", thumbnail: "https://images.unsplash.com/photo-1511512578047-dfb367046420?q=80&w=1000", duration: "19:30", views: "82M", time: "2 weeks ago", category: "Entertainment", creator: { name: "Jimmy Donaldson", handle: "@MrBeast", avatar: "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?q=80&w=200" } },
  // Emma Chamberlain
  { id: 5, title: "redecorating my entire house.", thumbnail: "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?q=80&w=1000", duration: "32:15", views: "2.8M", time: "4 days ago", category: "Lifestyle", creator: { name: "Emma Chamberlain", handle: "@Emma", avatar: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?q=80&w=200" } },
  // CarryMinati
  { id: 6, title: "ROASTING DESI GAMERS 🔥", thumbnail: "https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=1000", duration: "14:20", views: "18M", time: "3 days ago", category: "Entertainment", creator: { name: "Ajey Nagar", handle: "@CarryMinati", avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=200" } },
  { id: 7, title: "GTA 6 Trailer Reaction & Breakdown!", thumbnail: "https://images.unsplash.com/photo-1605810230434-7631ac76ec81?q=80&w=1000", duration: "11:45", views: "22M", time: "1 month ago", category: "Gaming", creator: { name: "Ajey Nagar", handle: "@CarryMinati", avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=200" } },
  // Casey Neistat
  { id: 8, title: "NYC is back.", thumbnail: "https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?q=80&w=1000", duration: "08:12", views: "1.9M", time: "5 days ago", category: "Travel", creator: { name: "Casey Neistat", handle: "@Casey", avatar: "https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?q=80&w=200" } },
  // Peter McKinnon
  { id: 9, title: "The PERFECT Camera Bag doesn't exi...", thumbnail: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?q=80&w=1000", duration: "16:40", views: "950K", time: "12 hours ago", category: "Tech", creator: { name: "Peter McKinnon", handle: "@PeterM", avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=200" } },
  // Ali Abdaal
  { id: 10, title: "How I manage my time (as a millionaire)", thumbnail: "https://images.unsplash.com/photo-1484480974693-6ca0a78fb36b?q=80&w=1000", duration: "21:05", views: "1.5M", time: "2 weeks ago", category: "Productivity", creator: { name: "Ali Abdaal", handle: "@AliAbdaal", avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=200" } },
  // Shroud
  { id: 11, title: "They thought they could out-snipe me...", thumbnail: "https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=1000", duration: "28:10", views: "3.4M", time: "6 hours ago", category: "Gaming", creator: { name: "Michael Grzesiek", handle: "@shroud", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=200" } },
  // Bhuvan Bam
  { id: 12, title: "Titu Mama's New Business 😂", thumbnail: "https://images.unsplash.com/photo-1527228117206-f481af0c3548?q=80&w=1000", duration: "15:20", views: "12M", time: "3 weeks ago", category: "Entertainment", creator: { name: "Bhuvan Bam", handle: "@Bhuvan", avatar: "https://images.unsplash.com/photo-1504257432389-52343af06ae3?q=80&w=200" } },
  // iJustine
  { id: 13, title: "Unboxing the NEW Transparent iPhone!", thumbnail: "https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?q=80&w=1000", duration: "12:05", views: "2.1M", time: "1 day ago", category: "Tech", creator: { name: "Justine Ezarik", handle: "@iJustine", avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?q=80&w=200" } },
  // Flying Beast
  { id: 14, title: "Flying a BOEING 737 to Maldives! ✈️", thumbnail: "https://images.unsplash.com/photo-1436491865332-7a61a109cc05?q=80&w=1000", duration: "24:50", views: "4.5M", time: "5 days ago", category: "Travel", creator: { name: "Gaurav Taneja", handle: "@FlyingBeast", avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=200" } },
  // Technical Guruji
  { id: 15, title: "ZYNK Phone Unboxing - The Best UI?", thumbnail: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=1000", duration: "10:15", views: "3.8M", time: "2 days ago", category: "Tech", creator: { name: "Gaurav Chaudhary", handle: "@TechnicalGuruji", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=200" } },
  // Sam Kolder
  { id: 16, title: "My Year in 3 Minutes.", thumbnail: "https://images.unsplash.com/photo-1506197603052-3cc9c3a201bd?q=80&w=1000", duration: "03:12", views: "5.5M", time: "2 months ago", category: "Travel", creator: { name: "Sam Kolder", handle: "@samkolder", avatar: "https://images.unsplash.com/photo-1531427186611-ecfd6d936c79?q=80&w=200" } }
];

export default function Vlogs() {
  const navigate = useNavigate(); 
  const [activeCategory, setActiveCategory] = useState("All");
  const [filteredVlogs, setFilteredVlogs] = useState(VLOGS_DATA);
  
  // ✨ ADDED: The Intro Animation State ✨
  const [showIntro, setShowIntro] = useState(true);

  // Intro Timer
  useEffect(() => {
    const introTimer = setTimeout(() => setShowIntro(false), 2000);
    return () => clearTimeout(introTimer);
  }, []);

  // Category Filter Logic
  useEffect(() => {
    if (activeCategory === "All" || activeCategory === "Watch Later" || activeCategory === "Saved") {
      setFilteredVlogs(VLOGS_DATA);
    } else {
      setFilteredVlogs(VLOGS_DATA.filter(vlog => vlog.category === activeCategory));
    }
  }, [activeCategory]);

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

      {/* 🌟 1. THE CINEMATIC INTRO OVERLAY 🌟 */}
      <div className={`fixed inset-0 z-[200] flex flex-col items-center justify-center bg-black/40 backdrop-blur-md transition-all duration-[1200ms] ease-[cubic-bezier(0.25,0.8,0.25,1)] ${showIntro ? 'opacity-100 scale-100' : 'opacity-0 scale-110 pointer-events-none'}`}>
        <div className={`flex flex-col items-center transition-all duration-[1200ms] delay-100 ${showIntro ? 'translate-y-0 opacity-100 blur-0' : '-translate-y-10 opacity-0 blur-md'}`}>
          <h1 className="text-6xl md:text-8xl font-extrabold text-transparent bg-clip-text bg-gradient-to-b from-white via-gray-200 to-gray-500 tracking-tighter drop-shadow-[0_0_40px_rgba(255,255,255,0.4)]">
            Vlogs
          </h1>
          <p className="text-gray-300 font-semibold tracking-[0.4em] md:tracking-[0.6em] mt-8 text-xs md:text-sm uppercase opacity-90 drop-shadow-lg">
            Long Form Content
          </p>
        </div>
      </div>

      {/* 🌟 2. THE MAIN UI (Fades in after intro) 🌟 */}
      <div className={`relative w-full min-h-screen flex flex-col transition-all duration-[1500ms] ease-[cubic-bezier(0.25,0.8,0.25,1)] delay-300 ${showIntro ? 'opacity-0 scale-95 blur-md' : 'opacity-100 scale-100 blur-0'}`}>

        {/* 🌟 LEFT FLOATING NAV CAPSULE 🌟 */}
        <aside className="hidden md:flex fixed left-4 lg:left-6 top-8 bottom-8 w-20 lg:w-24 flex-col items-center justify-between py-10 bg-[#0a1210]/60 backdrop-blur-3xl border border-white/10 shadow-[0_30px_60px_rgba(0,0,0,0.8)] z-[100] rounded-[3rem]">
          <div onClick={() => navigate('/home')} className="w-12 h-12 bg-emerald-500 text-black rounded-[1.2rem] flex items-center justify-center font-extrabold italic shadow-[0_0_25px_rgba(16,185,129,0.5)] cursor-pointer hover:scale-110 transition-transform">Z</div>
          
          <div className="flex flex-col gap-10">
            <svg onClick={() => navigate('/home')} title="Home" className={navIconStyles} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>
            <svg onClick={() => navigate('/reels')} title="Minis" className={navIconStyles} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /><path d="M15.91 11.672a.375.375 0 010 .656l-5.603 3.113a.375.375 0 01-.557-.328V8.887c0-.286.307-.466.557-.327l5.603 3.112z" /></svg>
            <svg onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} title="Vlogs" className={`${navIconStyles} text-emerald-400 drop-shadow-[0_0_12px_rgba(16,185,129,0.6)]`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
            <MusicIcon />
            <svg onClick={() => navigate('/chat')} title="Chat" className={navIconStyles} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" /></svg>
          </div>

          <div className="w-11 h-11 rounded-full border-2 border-white/20 hover:border-emerald-500 hover:scale-110 transition-all cursor-pointer overflow-hidden shadow-lg">
            <img src="https://i.pravatar.cc/150?u=me" onClick={() => navigate('/profile')} alt="Me" className="w-full h-full object-cover" />
          </div>
        </aside>

        {/* 🌟 TOP HEADER (Search & Quick Links) 🌟 */}
        <div className="sticky top-6 z-50 w-full max-w-[1600px] mx-auto px-6 pointer-events-none">
          <nav className="bg-[#0a1210]/80 backdrop-blur-3xl rounded-full border border-white/10 p-3 pr-6 flex items-center justify-between shadow-[0_20px_40px_rgba(0,0,0,0.5)] pointer-events-auto md:ml-[90px] lg:ml-[110px]">
            <div className="flex items-center gap-3 w-full max-w-xl">
              <div onClick={() => navigate('/home')} className="md:hidden w-10 h-10 bg-emerald-500 text-black rounded-full flex items-center justify-center font-extrabold italic shadow-[0_0_15px_rgba(16,185,129,0.4)] cursor-pointer">Z</div>
              <div className="relative w-full cursor-text hidden sm:block">
                <div className="bg-black/30 rounded-full px-5 py-2.5 w-full border border-white/5 text-sm text-white flex items-center gap-3 transition-all hover:bg-black/50 hover:border-emerald-500/30">
                  <span className="text-gray-400">🔍</span>
                  <input type="text" placeholder="Search channels, vlogs, or topics..." className="bg-transparent border-none outline-none w-full placeholder-gray-500" />
                </div>
              </div>
            </div>
            
            <div className="flex gap-5 lg:gap-8 items-center pr-2 shrink-0">
               <span onClick={() => navigate('/home')} className="text-gray-300 hover:text-white cursor-pointer transition-colors text-sm font-semibold hidden sm:block">Home</span>
               <span onClick={() => navigate('/reels')} className="text-gray-300 hover:text-white cursor-pointer transition-colors text-sm font-semibold hidden sm:block">Minis</span>
               <span className="text-emerald-400 cursor-pointer text-sm font-bold hidden sm:block">Vlogs</span>
               <span onClick={() => navigate('/music')} className="text-gray-300 hover:text-white cursor-pointer transition-colors text-sm font-semibold hidden lg:block">Music</span>
               <button className="hidden md:block bg-white text-black font-extrabold px-6 py-2.5 rounded-full hover:scale-105 transition-all text-sm shadow-[0_5px_15px_rgba(255,255,255,0.2)]">Upload</button>
            </div>
          </nav>

          {/* 🌟 SUB-NAVIGATION PILLS (Categories) 🌟 */}
          <div className="mt-6 md:ml-[90px] lg:ml-[110px] pointer-events-auto overflow-x-auto no-scrollbar flex items-center gap-3 pb-2">
            {CATEGORIES.map((cat) => (
              <button 
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`whitespace-nowrap px-5 py-2 rounded-lg text-sm font-bold transition-all shadow-md ${
                  activeCategory === cat 
                  ? 'bg-emerald-500 text-black shadow-[0_0_15px_rgba(16,185,129,0.3)]' 
                  : 'bg-white/5 border border-white/10 text-gray-300 hover:bg-white/15 hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* 🚀 MAIN VLOG GRID CONTENT 🚀 */}
        <main className="pb-20 pt-4 w-full max-w-[1600px] mx-auto px-6 md:pl-[120px] lg:pl-[140px]">
          
          <h2 className="text-2xl font-extrabold text-white mb-6 tracking-tight">
            {activeCategory === "All" ? "Recommended for you" : `${activeCategory} Vlogs`}
          </h2>

          {/* ✨ THE RESPONSIVE VIDEO GRID ✨ */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-6 gap-y-10">
            
            {filteredVlogs.map((vlog) => (
              <div key={vlog.id} className="group cursor-pointer flex flex-col gap-3">
                
                {/* 📸 Thumbnail & Hover Overlays */}
                <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-black/40 border border-white/5 shadow-lg group-hover:shadow-[0_10px_30px_rgba(0,0,0,0.5)] group-hover:border-white/15 transition-all duration-300">
                  <img src={vlog.thumbnail} alt={vlog.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                  
                  {/* Duration Badge */}
                  <div className="absolute bottom-2 right-2 bg-black/80 backdrop-blur-md px-1.5 py-0.5 rounded text-[11px] font-bold text-white tracking-wide border border-white/10">
                    {vlog.duration}
                  </div>

                  {/* 🎯 THE HOVER ACTIONS (Watch Later / Save) */}
                  <div className="absolute top-0 right-0 p-2 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                    <div className="w-8 h-8 bg-black/60 backdrop-blur-md rounded-lg flex items-center justify-center border border-white/20 hover:bg-emerald-500 hover:text-black transition-colors" title="Watch Later">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                    </div>
                    <div className="w-8 h-8 bg-black/60 backdrop-blur-md rounded-lg flex items-center justify-center border border-white/20 hover:bg-emerald-500 hover:text-black transition-colors" title="Save to Playlist">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" /></svg>
                    </div>
                  </div>
                </div>

                {/* 📝 Video Metadata */}
                <div className="flex gap-3 items-start pr-4">
                  <img src={vlog.creator.avatar} className="w-9 h-9 rounded-full object-cover border border-white/10 mt-1" alt={vlog.creator.name} />
                  <div className="flex flex-col min-w-0">
                    <h3 className="text-sm font-bold text-white line-clamp-2 leading-snug group-hover:text-emerald-400 transition-colors">
                      {vlog.title}
                    </h3>
                    <div className="mt-1.5 flex items-center text-[12px] text-gray-400 font-medium">
                      <p className="hover:text-white transition-colors">{vlog.creator.name}</p>
                      <svg className="w-3 h-3 ml-1 text-emerald-500" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10 10-4.5 10-10S17.5 2 12 2zm-1.9 14.7L6 12.6l1.5-1.5 2.6 2.6 6.4-6.4 1.5 1.5-8.1 8z"/></svg>
                    </div>
                    <p className="text-[12px] text-gray-500 mt-0.5">
                      {vlog.views} views • {vlog.time}
                    </p>
                  </div>
                </div>

              </div>
            ))}

          </div>
        </main>
      </div>
    </div>
  );
}