import React, { useEffect, useMemo, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getUserRequest } from "../services/user.service.js";
import { getPostsRequest } from "../services/post.service.js";
import PostCard from "../components/PostCard.jsx";

export default function Profile() {
  const { id } = useParams();
  const navigate = useNavigate();

  // 🚀 ZYNK DUMMY FALLBACK (Matches your dev profile)
  const authUser = { 
    id: "132", 
    username: "FarazDev", 
    name: "Faraz Syed",
    email: "dev@zynk.com",
    followers: "13.5k",
    following: "345",
    likes: "11.2k",
    bio: "Look again at that dot. That's here. That's home. That's us. On it everyone you love, everyone you know... lived out their lives. ✨",
    profilePic: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=200",
    cover: "https://images.unsplash.com/photo-1505028108420-56271966212e?q=80&w=1200"
  };

  const profileUserId = useMemo(() => id || authUser?.id, [id, authUser?.id]);

  const [user, setUser] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("photos");

  useEffect(() => {
    const fetchProfile = async () => {
      if (!id) {
        setUser(authUser);
        setLoading(false);
        return;
      }

      try {
        setError("");
        const [{ data: userData }, { data: postsData }] = await Promise.all([
          getUserRequest(profileUserId),
          getPostsRequest({ userId: profileUserId, limit: 30 }),
        ]);
        // Merge backend data with safe fallbacks for the new UI fields
        setUser({ ...authUser, ...userData });
        setPosts(postsData?.posts || postsData || []);
      } catch (err) {
        setError("Failed to load profile (Backend might be offline)");
        setUser(authUser); // Fallback to dev profile so UI doesn't break
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [profileUserId, id]);

  // 🚀 SHARED ICON STYLES FOR THE BOTTOM DOCK
  const navIconStyles = "w-6 h-6 md:w-7 md:h-7 text-gray-400 transition-all duration-300 cursor-pointer hover:text-white hover:scale-110 hover:drop-shadow-[0_0_8px_rgba(255,255,255,0.5)]";
  const MusicIcon = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" className={navIconStyles} onClick={() => navigate('/music')}>
      <path d="M3 12h1m16 0h1M6 12c0-4.418 2.686-8 6-8s6 3.582 6 8M9 12c0-1.657 1.343-3 3-3s3 1.343 3 3m-3-1v2" /><path d="M12 7v10m-4-7v4m8-4v4m-10-2v1m12-1v1" />
    </svg>
  );

  if (loading) return <div className="min-h-screen bg-[#020806] flex items-center justify-center text-emerald-500 font-bold">Loading ZYNK...</div>;
  if (!user) return <div className="min-h-screen bg-[#020806] flex items-center justify-center text-red-500 font-bold">User not found</div>;

  return (
    <div className="min-h-screen bg-transparent text-white overflow-x-hidden relative font-sans pb-32">
      
      {/* 🌌 THE ZYNK AURORA BACKGROUND 🌌 */}
      <div className="fixed inset-0 z-[-1] bg-[#020806] overflow-hidden">
        <div className="absolute top-[-30%] left-[5%] w-[90vw] h-[70vw] bg-[#0f766e]/30 rounded-[100%] blur-[130px] mix-blend-screen rotate-12"></div>
        <div className="absolute top-[-10%] left-[-20%] w-[50vw] h-[50vw] bg-[#047857]/40 rounded-full blur-[140px] mix-blend-screen"></div>
        <div className="absolute top-[40%] right-[-10%] w-[60vw] h-[60vw] bg-[#064e3b]/30 rounded-full blur-[150px] mix-blend-screen"></div>
        <div className="absolute inset-0 opacity-[0.4] mix-blend-overlay pointer-events-none" style={{ backgroundImage: "url('data:image/svg+xml;utf8,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.85%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22/%3E%3C/svg%3E')" }}></div>
      </div>

      {/* 🌟 1. COVER PHOTO & BACK BUTTON 🌟 */}
      <div className="relative w-full h-[25vh] md:h-[35vh]">
        <img src={user.cover} alt="Cover" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-[#020806]"></div>
        
        <button onClick={() => navigate(-1)} className="absolute top-6 left-6 md:top-10 md:left-10 z-50 w-12 h-12 bg-black/40 backdrop-blur-md rounded-full flex items-center justify-center border border-white/20 hover:bg-black/70 transition-all hover:scale-105">
          <svg fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6"><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" /></svg>
        </button>
      </div>

      {/* 🌟 2. SPLIT DASHBOARD LAYOUT 🌟 */}
      <div className="max-w-7xl mx-auto px-6 md:px-10 flex flex-col md:flex-row gap-10 md:gap-16 relative z-10">
        
        {/* === LEFT COLUMN: PROFILE INFO & STATS === */}
        <div className="w-full md:w-[320px] shrink-0 -mt-16 md:-mt-24">
          
          {/* Avatar */}
          <div className="w-32 h-32 md:w-40 md:h-40 rounded-full border-4 border-[#020806] overflow-hidden shadow-2xl bg-slate-800 relative z-20">
            {user.profilePic ? (
              <img src={user.profilePic} alt="Avatar" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-4xl font-bold">{user.username?.[0]?.toUpperCase()}</div>
            )}
          </div>

          {/* Name & Bio */}
          <div className="mt-4 mb-8">
            <h1 className="text-2xl md:text-3xl font-extrabold flex items-center gap-2">
              {user.name || user.username}
              <svg className="w-6 h-6 text-emerald-500" fill="currentColor" viewBox="0 0 24 24"><path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            </h1>
            <p className="text-emerald-400 font-medium tracking-wide">@{user.username}</p>
            <p className="mt-4 text-gray-300 leading-relaxed text-[15px]">{user.bio}</p>
          </div>

          {/* Glass Stats Box */}
          <div className="bg-[#0a1210]/60 backdrop-blur-2xl border border-white/10 rounded-3xl p-6 shadow-xl mb-6">
            <div className="grid grid-cols-2 gap-y-6 gap-x-4">
              <div>
                <p className="text-2xl font-bold text-white">{user.followers}</p>
                <p className="text-xs text-gray-400 font-medium uppercase tracking-wider">Followers</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-white">{posts.length || "345"}</p>
                <p className="text-xs text-gray-400 font-medium uppercase tracking-wider">Posts</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-white">43</p>
                <p className="text-xs text-gray-400 font-medium uppercase tracking-wider">Collections</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-white">{user.likes}</p>
                <p className="text-xs text-gray-400 font-medium uppercase tracking-wider">Likes</p>
              </div>
            </div>
          </div>

          {/* Badges */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2 bg-white/5 border border-white/10 w-max px-4 py-2 rounded-full text-xs text-gray-300 font-medium">
              <svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
              Joined Dec 08
            </div>
            <div className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 w-max px-4 py-2 rounded-full text-xs text-emerald-400 font-medium">
              <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
              ZYNK Premium Active
            </div>
          </div>
        </div>


        {/* === RIGHT COLUMN: TABS & CONTENT === */}
        <div className="flex-1 mt-8 md:mt-6">
          
          {/* Top Bar: Tabs + Actions */}
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between border-b border-white/10 pb-4 mb-8 gap-6">
            
            {/* Tabs */}
            <div className="flex gap-8 overflow-x-auto w-full md:w-auto no-scrollbar">
              {['Posts', 'Photos', 'Videos', 'Likes'].map((tab) => (
                <button 
                  key={tab}
                  onClick={() => setActiveTab(tab.toLowerCase())}
                  className={`flex items-center gap-2 pb-2 transition-all relative font-bold text-sm uppercase tracking-wider ${activeTab === tab.toLowerCase() ? 'text-emerald-400' : 'text-gray-500 hover:text-gray-300'}`}
                >
                  {tab}
                  <span className="bg-white/10 px-2 py-0.5 rounded-full text-[10px] text-white">
                    {tab === 'Posts' ? posts.length || "134" : tab === 'Photos' ? "45" : tab === 'Videos' ? "23" : "11"}
                  </span>
                  {/* Active Indicator Line */}
                  {activeTab === tab.toLowerCase() && (
                    <span className="absolute -bottom-[17px] left-0 w-full h-[2px] bg-emerald-400 rounded-t-full shadow-[0_-2px_10px_rgba(52,211,153,0.5)]"></span>
                  )}
                </button>
              ))}
            </div>

            {/* Actions */}
            <div className="flex items-center gap-3 shrink-0">
              <button className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-gray-300 hover:bg-white/10 transition-all">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" /></svg>
              </button>
              {id ? (
                <button className="px-6 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-black font-extrabold rounded-full transition-all shadow-[0_5px_20px_rgba(16,185,129,0.3)] text-sm tracking-wide">
                  Message
                </button>
              ) : (
                <button className="px-6 py-2.5 bg-white/10 border border-white/20 hover:bg-white/20 text-white font-bold rounded-full transition-all text-sm tracking-wide">
                  Edit Profile
                </button>
              )}
            </div>
          </div>

          {/* Tab Content Rendering */}
          {error && <p className="text-red-400 mb-6 bg-red-400/10 p-4 rounded-xl border border-red-400/20">{error}</p>}
          
          {activeTab === "posts" && (
            <div className="space-y-10">
              {posts.length === 0 ? (
                <div className="p-10 border border-dashed border-white/10 rounded-3xl text-center text-gray-500 bg-white/5">
                  No text posts shared yet. Switch to Photos!
                </div>
              ) : (
                posts.map((post) => (
                  <PostCard key={post._id} post={post} currentUserId={authUser.id} />
                ))
              )}
            </div>
          )}

          {activeTab === "photos" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* Dummy Masonry Grid to match your screenshot perfectly */}
              {[
                "https://images.unsplash.com/photo-1528360983277-13d401cdc186?q=80&w=800",
                "https://images.unsplash.com/photo-1542224566-6e85f2e6772f?q=80&w=800",
                "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=800",
                "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?q=80&w=800"
              ].map((imgUrl, idx) => (
                <div key={idx} className="group relative aspect-square md:aspect-[4/3] rounded-3xl overflow-hidden border border-white/10 cursor-pointer shadow-xl">
                  <img src={imgUrl} alt="Grid Item" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-6">
                    <div className="flex items-center justify-between text-white">
                      <div className="flex items-center gap-2">
                        <img src={user.profilePic} className="w-6 h-6 rounded-full" />
                        <span className="text-sm font-bold">{user.username}</span>
                      </div>
                      <div className="flex gap-4 text-sm font-bold">
                        <span className="flex items-center gap-1">♡ 45</span>
                        <span className="flex items-center gap-1">💬 13</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {(activeTab === "videos" || activeTab === "likes") && (
            <div className="p-10 border border-dashed border-white/10 rounded-3xl text-center text-gray-500 bg-white/5">
              Nothing to see here yet.
            </div>
          )}

        </div>
      </div>

      {/* 🌟 3. THE EXTENDED BOTTOM DOCK 🌟 */}
      <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-[200] pointer-events-auto w-max max-w-[90vw]">
        <nav className="bg-[#0a1210]/60 backdrop-blur-3xl border border-white/10 shadow-[0_20px_40px_rgba(0,0,0,0.8)] rounded-full px-8 md:px-14 py-4 flex items-center justify-center gap-8 md:gap-12">
          <svg onClick={() => navigate('/home')} title="Home" className={navIconStyles} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>
          <svg onClick={() => navigate('/reels')} title="Reels" className={navIconStyles} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /><path d="M15.91 11.672a.375.375 0 010 .656l-5.603 3.113a.375.375 0 01-.557-.328V8.887c0-.286.307-.466.557-.327l5.603 3.112z" /></svg>
          <MusicIcon />
          <svg onClick={() => navigate('/chat')} title="Chat" className={navIconStyles} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" /></svg>
          <img src={user.profilePic || "https://i.pravatar.cc/150?u=me"} onClick={() => navigate('/profile')} title="Profile" className="w-8 h-8 md:w-10 md:h-10 rounded-full border-[1.5px] border-emerald-500 cursor-pointer hover:scale-110 transition-all shadow-[0_0_15px_rgba(16,185,129,0.4)]" />
        </nav>
      </div>

    </div>
  );
}