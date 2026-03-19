import React, { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom"; 

// ==========================================
// 🚀 MASSIVE MOCK DATA ARRAY FOR MINIS
// ==========================================
const MINIS_DATA = [
  {
    id: 1,
    mediaUrl: "https://assets.mixkit.co/videos/preview/mixkit-girl-in-neon-sign-1232-large.mp4",
    user: { name: "Neon Vibes", username: "neon.creator", profilePic: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200" },
    caption: "Late night city walks. 🌃✨ Let me know what you think of this aesthetic!",
    likes: "2.4M",
    comments: "14.2K"
  },
  {
    id: 2,
    mediaUrl: "https://assets.mixkit.co/videos/preview/mixkit-tree-branches-in-the-breeze-1188-large.mp4",
    user: { name: "Nature Escapes", username: "nature.lens", profilePic: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=200" },
    caption: "Finding peace in the chaos. 🍃",
    likes: "890K",
    comments: "3.1K"
  },
  {
    id: 3,
    mediaUrl: "https://assets.mixkit.co/videos/preview/mixkit-mother-with-her-little-daughter-eating-a-marshmallow-in-nature-39764-large.mp4",
    user: { name: "Lifestyle Daily", username: "life.style", profilePic: "https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?q=80&w=200" },
    caption: "Weekend vibes are unmatched. 🏕️🔥",
    likes: "1.1M",
    comments: "8.4K"
  }
];

// ==========================================
// 🎬 1. INDIVIDUAL VERTICAL MINI COMPONENT
// ==========================================
const ReelItem = ({ post, onNavigate }) => {
  const containerRef = useRef(null);
  const videoRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLiked, setIsLiked] = useState(false);

  // Intersection Observer: Plays video only when it snaps into view
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsPlaying(true);
          videoRef.current?.play().catch(() => console.log("Autoplay blocked"));
        } else {
          setIsPlaying(false);
          videoRef.current?.pause();
          if (videoRef.current) videoRef.current.currentTime = 0; 
        }
      },
      { threshold: 0.7 } 
    );

    if (containerRef.current) observer.observe(containerRef.current);
    return () => { if (containerRef.current) observer.unobserve(containerRef.current); };
  }, []);

  return (
    <div 
      ref={containerRef}
      className="relative w-full max-w-[420px] h-[75vh] md:h-[82vh] shrink-0 snap-center rounded-[2.5rem] bg-[#0a1210]/60 backdrop-blur-md overflow-hidden border border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.6)] group mx-auto mb-10"
    >
      <video
        ref={videoRef}
        src={post.mediaUrl}
        muted={false} 
        loop
        playsInline
        className="w-full h-full object-cover cursor-pointer"
        onClick={() => {
          isPlaying ? videoRef.current?.pause() : videoRef.current?.play();
          setIsPlaying(!isPlaying);
        }}
      />

      <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/90 pointer-events-none"></div>

      {/* 🚀 MINIS UI: BOTTOM LEFT INFO 🚀 */}
      <div className="absolute bottom-6 left-6 right-20 flex flex-col gap-4 pointer-events-auto z-10">
        <div className="flex items-center gap-3">
          <img 
            src={post.user.profilePic} 
            alt="User" 
            className="w-10 h-10 rounded-full border-[1.5px] border-white/40 object-cover cursor-pointer hover:scale-105 transition-transform"
            onClick={() => onNavigate(`/profile`)}
          />
          <h3 
            className="font-bold text-white text-base drop-shadow-md cursor-pointer hover:underline"
            onClick={() => onNavigate(`/profile`)}
          >
            @{post.user.username}
          </h3>
          <button className="px-4 py-1.5 bg-white text-black rounded-full text-xs font-extrabold hover:bg-gray-200 transition-colors shadow-lg ml-2">
            Subscribe
          </button>
        </div>
        <p className="text-sm text-white/95 drop-shadow-lg line-clamp-2 leading-relaxed font-medium">
          {post.caption}
        </p>
        <div className="flex items-center gap-2 text-xs text-white/70 font-medium">
          <svg className="w-4 h-4 animate-spin-slow" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" /></svg>
          <span className="truncate w-40">Original Audio - ZYNK Trending</span>
        </div>
      </div>

      {/* 🚀 MINIS UI: RIGHT SIDE ACTION BAR 🚀 */}
      <div className="absolute bottom-6 right-4 flex flex-col items-center gap-6 pointer-events-auto z-10">
        {/* Like */}
        <div className="flex flex-col items-center gap-1.5 cursor-pointer group/btn" onClick={() => setIsLiked(!isLiked)}>
          <div className="w-12 h-12 bg-black/40 backdrop-blur-xl border border-white/10 rounded-full flex items-center justify-center group-hover/btn:bg-white/20 transition-colors">
            <svg fill={isLiked ? "white" : "currentColor"} viewBox="0 0 24 24" className={`w-6 h-6 ${isLiked ? 'text-white' : 'text-white/90 drop-shadow-md'}`}><path d="M11.645 20.91l-.007-.003-.022-.012a15.247 15.247 0 01-.383-.218 25.18 25.18 0 01-4.244-3.17C4.688 15.36 2.25 12.174 2.25 8.25 2.25 5.322 4.714 3 7.688 3A5.5 5.5 0 0112 5.052 5.5 5.5 0 0116.313 3c2.973 0 5.437 2.322 5.437 5.25 0 3.925-2.438 7.111-4.739 9.256a25.175 25.175 0 01-4.244 3.17 15.247 15.247 0 01-.383.219l-.022.012-.007.004-.003.001a.752.752 0 01-.704 0l-.003-.001z" /></svg>
          </div>
          <span className="text-[12px] font-bold text-white drop-shadow-md">{isLiked ? "2.5M" : post.likes}</span>
        </div>

        {/* Comment */}
        <div className="flex flex-col items-center gap-1.5 cursor-pointer group/btn">
          <div className="w-12 h-12 bg-black/40 backdrop-blur-xl border border-white/10 rounded-full flex items-center justify-center group-hover/btn:bg-white/20 transition-colors">
            <svg fill="currentColor" viewBox="0 0 24 24" className="w-6 h-6 text-white/90 drop-shadow-md"><path fillRule="evenodd" d="M4.804 21.644A6.707 6.707 0 006 21.75a6.721 6.721 0 003.583-1.029c.774.182 1.584.279 2.417.279 5.322 0 9.75-3.97 9.75-9 0-5.03-4.428-9-9.75-9s-9.75 3.97-9.75 9c0 2.409 1.025 4.587 2.674 6.192.232.226.277.428.254.543a3.73 3.73 0 01-.814 1.686.75.75 0 00.44 1.223zM8.25 10.875a1.125 1.125 0 100 2.25 1.125 1.125 0 000-2.25zM10.875 12a1.125 1.125 0 112.25 0 1.125 1.125 0 01-2.25 0zm4.875-1.125a1.125 1.125 0 100 2.25 1.125 1.125 0 000-2.25z" clipRule="evenodd" /></svg>
          </div>
          <span className="text-[12px] font-bold text-white drop-shadow-md">{post.comments}</span>
        </div>

        <div className="mt-4">
          <img src={post.user.profilePic} className="w-10 h-10 rounded-lg border-2 border-white/40 object-cover animate-[spin_4s_linear_infinite]" />
        </div>
      </div>
    </div>
  );
};

// ==========================================
// 🎬 2. MAIN STAGE
// ==========================================
export default function Reels() {
  const navigate = useNavigate(); 
  const [showIntro, setShowIntro] = useState(true);

  useEffect(() => {
    const introTimer = setTimeout(() => setShowIntro(false), 2000);
    return () => clearTimeout(introTimer);
  }, []);

  return (
    <div className="min-h-screen bg-transparent relative overflow-hidden flex flex-col font-sans">
      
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
            Minis
          </h1>
          <p className="text-gray-300 font-semibold tracking-[0.4em] md:tracking-[0.6em] mt-8 text-xs md:text-sm uppercase opacity-90 drop-shadow-lg">
            Keep Scrolling
          </p>
        </div>
      </div>

      {/* 🌟 2. THE MAIN UI 🌟 */}
      <div className={`relative w-full h-screen flex flex-col transition-all duration-[1500ms] ease-[cubic-bezier(0.25,0.8,0.25,1)] delay-300 ${showIntro ? 'opacity-0 scale-95 blur-md' : 'opacity-100 scale-100 blur-0'}`}>
        
        {/* 🚀 TOP LEFT: HEADER 🚀 */}
        <div className="absolute top-8 left-6 md:left-12 z-[100] pointer-events-auto flex items-center gap-6">
          <button onClick={() => navigate('/home')} className="w-12 h-12 bg-white/5 backdrop-blur-xl border border-white/10 shadow-lg rounded-full flex items-center justify-center text-white hover:bg-white/15 hover:scale-110 transition-all">
            <svg fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6"><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" /></svg>
          </button>
          <h1 className="text-3xl md:text-4xl font-extrabold text-white tracking-tight drop-shadow-lg">Minis</h1>
        </div>

        {/* 🚀 3. THE VERTICAL SCROLLING FEED 🚀 */}
        <div className="flex-1 h-full overflow-y-scroll snap-y snap-mandatory no-scrollbar pt-32 pb-40 px-4 md:px-0 scroll-smooth">
          {MINIS_DATA.map((post) => (
            <ReelItem key={post.id} post={post} onNavigate={navigate} />
          ))}
        </div>
      </div>
    </div>
  );
}