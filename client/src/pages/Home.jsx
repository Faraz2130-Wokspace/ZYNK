import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom"; 
import PostCard from "../components/PostCard.jsx";
// 1. We imported your real API service instead of the fake database!
import { getPostsRequest } from "../services/post.service.js"; 

const TRENDING_DATA = [
  { cat: "Technology", tag: "#AppleVisionPro", posts: "45.2K" },
  { cat: "Entertainment", tag: "#ZYNKCreators", posts: "32.1K" },
  { cat: "Gaming", tag: "GTA VI Updates", posts: "128.4K" },
  { cat: "Music", tag: "ZYNK Viral Sounds", posts: "18.5K" },
  { cat: "Lifestyle", tag: "#MidnightVibes", posts: "12.3K" }
];

const NETWORK_DATA = [
  { user: "@MKBHD", action: "liked a Mini", target: "Setup Wars Ep. 12", img: "https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=200", route: "/reels", isRound: false },
  { user: "@Emma", action: "is listening to", target: "Midnight City", img: "https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?q=80&w=200", route: "/music", isRound: true },
  { user: "@MrBeast", action: "liked a Vlog", target: "I bought a mountain...", img: "https://images.unsplash.com/photo-1555861496-faa3eaf5912c?q=80&w=200", route: "/vlogs", isRound: false },
  { user: "@CarryMinati", action: "commented", target: '"Bro this is insane 🔥"', img: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=200", route: "/home", isRound: true },
  { user: "@Bhuvan", action: "liked an Album", target: "Lofi Beats 2026", img: "https://images.unsplash.com/photo-1493225457124-a1a2a5f5cb46?q=80&w=200", route: "/music", isRound: true }
];

const SPACES_DATA = [
  { title: "Future of Web3 & AI 🤖", listeners: "2.4k", img1: "1507003211169-0a1dd7228f2d", img2: "1534528741775-53994a69daeb" },
  { title: "Late Night Lofi Lounge 🎧", listeners: "856", img1: "1524504388940-b1c1722653e1", img2: "1506794778202-cad84cf45f1d" },
  { title: "Tech Creators Meetup 🎥", listeners: "1.2k", img1: "1531427186611-ecfd6d936c79", img2: "1492562080023-ab3db95bfbce" },
  { title: "Gaming 2026: Next Era 🎮", listeners: "5.1k", img1: "1542751371-adc38448a05e", img2: "1511512578047-dfb367046420" }
];

export default function Home() {
  const navigate = useNavigate(); 
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true); // Added loading state

  // 2. Fetch the real posts from your backend when the page loads
  const fetchPosts = async () => {
    try {
      const res = await getPostsRequest();
      setPosts(res.data?.posts || res.data);
    } catch (err) {
      console.error("Failed to fetch posts:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  const handleHomeRefresh = () => {
    navigate('/home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    fetchPosts(); // Refreshes with real data
  };

  const navIconStyles = "w-7 h-7 text-gray-400 transition-all duration-300 cursor-pointer hover:text-emerald-400 hover:scale-110 hover:drop-shadow-[0_0_12px_rgba(16,185,129,0.6)]";
  
  const MusicIcon = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" className={navIconStyles} onClick={() => navigate('/music')} title="Music">
      <path d="M3 12h1m16 0h1M6 12c0-4.418 2.686-8 6-8s6 3.582 6 8M9 12c0-1.657 1.343-3 3-3s3 1.343 3 3m-3-1v2" /><path d="M12 7v10m-4-7v4m8-4v4m-10-2v1m12-1v1" />
    </svg>
  );

  return (
    <div className="min-h-screen bg-transparent text-white relative font-sans">
      
      {/* 🌌 THE ZYNK AURORA BACKGROUND 🌌 */}
      <div className="fixed inset-0 z-[-1] bg-[#020806] overflow-hidden">
        <div className="absolute top-[-30%] left-[5%] w-[90vw] h-[70vw] bg-[#0f766e]/40 rounded-[100%] blur-[130px] mix-blend-screen rotate-12"></div>
        <div className="absolute top-[-10%] left-[-20%] w-[50vw] h-[50vw] bg-[#047857]/50 rounded-full blur-[140px] mix-blend-screen"></div>
        <div className="absolute top-[40%] right-[-10%] w-[60vw] h-[60vw] bg-[#064e3b]/30 rounded-full blur-[150px] mix-blend-screen"></div>
        <div className="absolute inset-0 opacity-[0.4] mix-blend-overlay pointer-events-none" style={{ backgroundImage: "url('data:image/svg+xml;utf8,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.85%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22/%3E%3C/svg%3E')" }}></div>
      </div>

      {/* 🌟 LEFT FLOATING NAV CAPSULE 🌟 */}
      <aside className="hidden md:flex fixed left-4 lg:left-6 top-8 bottom-8 w-20 lg:w-28 flex-col items-center justify-between py-10 bg-[#0a1210]/60 backdrop-blur-3xl border border-white/10 shadow-[0_30px_60px_rgba(0,0,0,0.8)] z-[100] rounded-[3rem]">
        
        {/* LOGO BLOCK: Straight line formation */}
        <div 
          onClick={handleHomeRefresh} 
          className="flex flex-col lg:flex-row items-center gap-1 cursor-pointer group bg-emerald-500/10 p-2 rounded-2xl border border-emerald-500/20 hover:bg-emerald-500/20 transition-all duration-300 shadow-lg"
        >
          <div className="w-10 h-10 bg-emerald-500 text-black rounded-xl flex items-center justify-center font-extrabold italic shadow-[0_0_15px_rgba(16,185,129,0.4)] shrink-0">Z</div>
          <span className="text-white font-black tracking-tighter text-lg hidden lg:block pr-1 group-hover:text-emerald-400 transition-colors">YNK</span>
        </div>
        
        <div className="flex flex-col gap-10">
          <svg onClick={handleHomeRefresh} title="Home" className={`${navIconStyles} text-emerald-400 drop-shadow-[0_0_12px_rgba(16,185,129,0.6)]`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>
          <svg onClick={() => navigate('/reels')} title="Minis" className={navIconStyles} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /><path d="M15.91 11.672a.375.375 0 010 .656l-5.603 3.113a.375.375 0 01-.557-.328V8.887c0-.286.307-.466.557-.327l5.603 3.112z" /></svg>
          <svg onClick={() => navigate('/vlogs')} title="Vlogs" className={navIconStyles} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
          <MusicIcon />
          <svg onClick={() => navigate('/chat')} title="Chat" className={navIconStyles} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" /></svg>
        </div>

        <div className="w-11 h-11 rounded-full border-2 border-white/20 hover:border-emerald-500 hover:scale-110 transition-all cursor-pointer overflow-hidden shadow-lg">
          <img src="https://i.pravatar.cc/150?u=me" onClick={() => navigate('/profile')} alt="Me" className="w-full h-full object-cover" />
        </div>
      </aside>

      {/* 🌟 TOP HEADER (STAYS AT THE TOP) 🌟 */}
      <div className="relative z-50 w-full max-w-[1400px] mx-auto px-6 py-6 mb-4">
        <nav className="bg-[#0a1210]/80 backdrop-blur-3xl rounded-full border border-white/10 p-3 pr-4 flex items-center justify-between shadow-[0_20px_40px_rgba(0,0,0,0.5)] md:ml-[110px] lg:ml-[130px]">
          
          {/* Logo & Search */}
          <div className="flex items-center gap-4">
            {/* MOBILE LOGO BLOCK (STRAIGHT LINE) */}
            <div onClick={handleHomeRefresh} className="md:hidden flex items-center bg-emerald-500/10 px-3 py-1.5 rounded-xl border border-emerald-500/20 cursor-pointer">
              <div className="w-8 h-8 bg-emerald-500 text-black rounded-lg flex items-center justify-center font-extrabold italic text-xs shadow-[0_0_10px_rgba(16,185,129,0.3)]">Z</div>
              <span className="text-white font-black tracking-tighter ml-1.5 text-sm">YNK</span>
            </div>
            
            <div className="relative group cursor-text hidden sm:block">
              <div className="bg-black/30 rounded-full px-5 py-2.5 w-48 lg:w-72 border border-white/5 text-sm text-white flex items-center gap-3 transition-all duration-300 hover:bg-black/50 hover:border-emerald-500/30 hover:shadow-[0_0_20px_rgba(16,185,129,0.15)] focus-within:border-emerald-500/50">
                <span className="text-gray-400">🔍</span>
                <input type="text" placeholder="Search ZYNK..." className="bg-transparent border-none outline-none w-full placeholder-gray-500" />
              </div>
            </div>
          </div>
          
          <div className="flex gap-3 sm:gap-4 items-center">
             <button className="hidden sm:flex items-center justify-center w-10 h-10 rounded-full bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition-colors relative cursor-pointer" title="Notifications">
               <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                 <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
               </svg>
               <span className="absolute top-2 right-2.5 w-2 h-2 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.8)]"></span>
             </button>

             <button onClick={() => navigate('/settings')} className="hidden sm:flex items-center justify-center w-10 h-10 rounded-full bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition-colors cursor-pointer" title="Settings">
               <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                 <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                 <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
               </svg>
             </button>
             
             <button onClick={() => navigate('/upload')} className="hidden md:block bg-white text-black font-extrabold px-6 py-2.5 ml-1 rounded-full hover:scale-105 transition-all text-sm shadow-[0_5px_15px_rgba(255,255,255,0.2)]">
               Create
             </button>
             
             <img src="https://i.pravatar.cc/150?u=me" onClick={() => navigate('/profile')} className="md:hidden w-9 h-9 rounded-full border-2 border-white/20 cursor-pointer hover:border-emerald-500 transition-all shadow-md ml-2" />
          </div>
        </nav>
      </div>

      {/* 🚀 MAIN CONTENT 🚀 */}
      <main className="pb-10 w-full max-w-[1400px] mx-auto px-6 md:pl-[120px] lg:pl-[150px]">
        <div className="flex items-start gap-8 lg:gap-12 justify-center lg:justify-between">
          
          <div className="flex-1 w-full max-w-[650px]">
            <div className="relative group w-full mb-8">
              <div className="bg-[#0a1210]/60 backdrop-blur-md rounded-full px-6 py-4 border border-white/10 shadow-inner flex items-center gap-4 transition-all hover:border-emerald-500/30 cursor-text">
                <img src="https://i.pravatar.cc/150?u=me" className="w-8 h-8 rounded-full border border-white/20" />
                <input type="text" placeholder="What's on your mind?" className="bg-transparent border-none outline-none text-white w-full placeholder-gray-400 text-sm font-medium" />
                <button className="text-emerald-500 font-bold text-sm bg-emerald-500/10 px-4 py-1.5 rounded-full hover:bg-emerald-500 hover:text-black transition-colors">Post</button>
              </div>
            </div>

            <div className="space-y-12">
              {/* 3. Conditional rendering: Show loading, empty state, or real posts */}
              {loading ? (
                <p className="text-center text-gray-400 py-10">Loading feed...</p>
              ) : posts.length === 0 ? (
                <p className="text-center text-gray-400 py-10">No posts yet. Go upload something!</p>
              ) : (
                posts.map((post) => (
                  <PostCard 
                    key={post._id} 
                    post={post} 
                    onProfileClick={() => navigate(`/profile/${post.userId || 'unknown'}`)} 
                  />
                ))
              )}
            </div>

            <div className="mt-16 pt-10 pb-16 border-t border-white/10 flex flex-col items-center text-center">
              <div className="w-12 h-12 bg-emerald-500/10 rounded-full flex items-center justify-center mb-4 border border-emerald-500/20 text-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.2)]">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" /></svg>
              </div>
              <h3 className="text-white font-extrabold text-xl mb-1 tracking-tight">You're all caught up</h3>
              <p className="text-gray-400 text-sm mb-8 font-medium">You've seen all new posts from the past 24 hours.</p>
            </div>
          </div>

          {/* RIGHT COLUMN */}
          <div className="hidden lg:flex w-[320px] xl:w-[350px] shrink-0 flex-col gap-6 sticky bottom-8 h-fit pb-4">
            
            <div className="bg-[#0a1210]/40 backdrop-blur-2xl border border-white/10 rounded-[2rem] p-6 shadow-xl">
              <h2 className="text-lg font-extrabold text-white mb-5 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span> Trending Now
              </h2>
              <div className="space-y-4">
                {TRENDING_DATA.map((item, idx) => (
                  <div key={idx} className="group cursor-pointer">
                    <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider mb-0.5">{idx + 1} • {item.cat}</p>
                    <p className="font-bold text-white text-[14px] group-hover:text-emerald-400 transition-colors">{item.tag}</p>
                    <p className="text-[11px] text-gray-400 mt-0.5">{item.posts} posts</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-[#0a1210]/40 backdrop-blur-2xl border border-white/10 rounded-[2rem] p-6 shadow-xl">
              <h2 className="text-lg font-extrabold text-white mb-5 flex items-center gap-2">
                <svg className="w-5 h-5 text-pink-500" fill="currentColor" viewBox="0 0 24 24"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>
                Network Activity
              </h2>
              <div className="space-y-4">
                {NETWORK_DATA.map((item, idx) => (
                  <div key={idx} className="group cursor-pointer flex items-center gap-3 bg-white/5 border border-white/5 rounded-2xl p-3 hover:bg-white/10 transition-colors" onClick={() => navigate(item.route)}>
                    <div className={`relative shrink-0 overflow-hidden shadow-md border border-white/10 ${item.isRound ? 'w-11 h-11 rounded-full' : 'w-12 h-11 rounded-xl'}`}>
                       <img src={item.img} className={`w-full h-full object-cover ${item.isRound ? 'animate-[spin_10s_linear_infinite]' : ''}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[11px] text-gray-400 truncate"><span className="text-white font-bold">{item.user}</span> {item.action}</p>
                      <p className="text-[13px] font-bold text-white truncate group-hover:text-emerald-400 transition-colors">{item.target}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-[#0a1210]/40 backdrop-blur-2xl border border-white/10 rounded-[2rem] p-6 shadow-xl">
              <h2 className="text-lg font-extrabold text-white mb-5">Who to follow</h2>
              <div className="space-y-4">
                {[
                  { name: "Marques Brownlee", username: "@MKBHD", pic: "https://images.unsplash.com/photo-1531427186611-ecfd6d936c79?q=80&w=200" },
                  { name: "Jimmy Donaldson", username: "@MrBeast", pic: "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?q=80&w=200" },
                  { name: "Emma Chamberlain", username: "@Emma", pic: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?q=80&w=200" }
                ].map((user, idx) => (
                  <div key={idx} className="flex items-center justify-between group cursor-pointer" onClick={() => navigate('/profile')}>
                    <div className="flex items-center gap-3">
                      <img src={user.pic} className="w-10 h-10 rounded-full border border-white/20 object-cover" />
                      <div>
                        <h3 className="font-bold text-white text-[14px] group-hover:underline">{user.name}</h3>
                        <p className="text-[11px] text-gray-400">{user.username}</p>
                      </div>
                    </div>
                    <button className="px-4 py-1.5 bg-white text-black text-[11px] font-bold rounded-full hover:bg-gray-200 transition-colors">Follow</button>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-[#0a1210]/40 backdrop-blur-2xl border border-white/10 rounded-[2rem] p-6 shadow-xl">
              <h2 className="text-lg font-extrabold text-white mb-5 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-purple-500 animate-pulse"></span> Active Spaces
              </h2>
              <div className="space-y-3">
                {SPACES_DATA.map((space, idx) => (
                  <div key={idx} className="group cursor-pointer bg-white/5 border border-white/5 rounded-2xl p-4 hover:bg-white/10 transition-colors">
                    <h3 className="font-bold text-white text-[13px] mb-3 group-hover:text-emerald-400 truncate">{space.title}</h3>
                    <div className="flex items-center justify-between">
                      <div className="flex -space-x-2">
                        <img src={`https://images.unsplash.com/photo-${space.img1}?q=80&w=100`} className="w-6 h-6 rounded-full border-2 border-[#0a1210]" />
                        <img src={`https://images.unsplash.com/photo-${space.img2}?q=80&w=100`} className="w-6 h-6 rounded-full border-2 border-[#0a1210]" />
                      </div>
                      <span className="text-[11px] text-gray-400 font-medium flex items-center gap-1">
                        <svg className="w-3 h-3 text-emerald-500" fill="currentColor" viewBox="0 0 24 24"><path d="M12 14c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg> {space.listeners}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="px-2 text-[11px] text-gray-500 font-semibold flex flex-wrap gap-x-4 gap-y-2 mt-2">
              <span className="hover:text-emerald-400 cursor-pointer transition-colors">Privacy Policy</span>
              <span className="hover:text-emerald-400 cursor-pointer transition-colors">Terms of Service</span>
              <span className="w-full mt-2 font-bold tracking-wide text-gray-600">© 2026 ZYNK CORP.</span>
            </div>

          </div>
        </div>
      </main>
    </div>
  );
}