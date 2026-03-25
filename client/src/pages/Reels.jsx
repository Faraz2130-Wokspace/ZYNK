import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import api from "../services/api.js";
import { sendMessage } from "../services/message.service.js"; 
import { useAuth } from "../context/AuthContext.jsx";
import PostCard from "../components/PostCard.jsx"; 

// ── ADVANCED YOUTUBE PLAYER WITH ISOLATED VIRTUAL RENDERING ──
function YouTubeReelCard({ video, isActive, onShare, isNear }) {
  const videoId = typeof video.id === 'string' ? video.id : video.id?.videoId;
  const title = video.snippet?.title || "YouTube Short";
  const channel = video.snippet?.channelTitle || "Creator";
  const thumbnail = video.snippet?.thumbnails?.high?.url || `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
  
  const playerRef = useRef(null);
  const containerRef = useRef(null);
  const [isLiked, setIsLiked] = useState(false);

  useEffect(() => {
    if (!videoId || !isNear) return;

    if (!window.YT) {
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      const firstScriptTag = document.getElementsByTagName('script')[0];
      firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);
    }

    const initPlayer = () => {
      if (containerRef.current && !playerRef.current) {
        playerRef.current = new window.YT.Player(containerRef.current, {
          videoId: videoId,
          playerVars: {
            autoplay: 0, controls: 0, rel: 0, modestbranding: 1, showinfo: 0,
            loop: 1, playlist: videoId, fs: 0, playsinline: 1, disablekb: 1
          },
          events: {
            onReady: (event) => {
              event.target.mute(); 
              if (isActive) {
                event.target.unMute();
                event.target.playVideo();
              }
            },
            onStateChange: (event) => {
              if (event.data === window.YT.PlayerState.ENDED) event.target.playVideo();
            }
          }
        });
      }
    };

    if (window.YT && window.YT.Player) initPlayer();
    else window.onYouTubeIframeAPIReady = initPlayer;

    return () => {
      if (playerRef.current && typeof playerRef.current.destroy === 'function') {
        try { playerRef.current.destroy(); } catch(e) {}
        playerRef.current = null;
      }
    };
  }, [videoId, isNear]); 

  // STRICT AUDIO FIX
  useEffect(() => {
    if (playerRef.current && typeof playerRef.current.playVideo === 'function') {
      if (isActive) {
        setTimeout(() => { 
           if (playerRef.current && typeof playerRef.current.unMute === 'function') {
               playerRef.current.unMute();
               playerRef.current.playVideo();
           }
        }, 100);
      } else {
        try {
          playerRef.current.mute(); 
          playerRef.current.pauseVideo();
        } catch(e) {}
      }
    }
  }, [isActive]);

  if (!videoId) return null;

  return (
    <div className="w-full h-screen flex justify-center items-center relative" style={{ scrollSnapAlign: "start" }}>
      <div className="relative w-full max-w-[420px] h-[85vh] rounded-[24px] overflow-hidden bg-black shadow-[0_20px_50px_rgba(0,0,0,0.5)] border border-white/5">
        
        <div className="absolute inset-0 pointer-events-none" style={{ transform: "scale(1.35)" }}>
           <img 
             src={thumbnail} 
             className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ease-in-out ${isNear ? 'opacity-0' : 'opacity-40 blur-md'}`} 
             alt="Preview" 
           />
           {isNear && (
              <div className="absolute inset-0 w-full h-full">
                 <div ref={containerRef} className="w-full h-full" />
              </div>
           )}
        </div>

        <div className="absolute bottom-0 left-0 right-0 p-5 pt-20 bg-gradient-to-t from-black/90 to-transparent pointer-events-none z-10">
          <h3 className="text-white text-[15px] font-bold m-0 mb-1 line-clamp-2 drop-shadow-md">{title}</h3>
          <p className="text-white/70 text-[13px] m-0 font-medium">@{channel}</p>
        </div>

        <div className="absolute right-3 bottom-10 flex flex-col gap-5 z-20">
          <button onClick={() => setIsLiked(!isLiked)} className="group flex flex-col items-center gap-1 bg-transparent border-none cursor-pointer transition-transform hover:scale-110 active:scale-95">
            <div className={`w-11 h-11 rounded-full backdrop-blur-md flex items-center justify-center transition-colors ${isLiked ? 'bg-red-500/20 text-red-500' : 'bg-black/40 text-white'}`}>
              <svg className="w-5 h-5" fill={isLiked ? "currentColor" : "none"} stroke="currentColor" strokeWidth={isLiked ? 0 : 2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/></svg>
            </div>
            <span className="text-white text-[11px] font-semibold drop-shadow-md">{isLiked ? "12K" : "Like"}</span>
          </button>
          
          <button className="group flex flex-col items-center gap-1 bg-transparent border-none cursor-pointer transition-transform hover:scale-110 active:scale-95">
            <div className="w-11 h-11 rounded-full bg-black/40 backdrop-blur-md flex items-center justify-center text-white">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"/></svg>
            </div>
            <span className="text-white text-[11px] font-semibold drop-shadow-md">1.4K</span>
          </button>

          <button onClick={() => onShare({ videoId, title, thumbnail, type: 'reel' })} className="group flex flex-col items-center gap-1 bg-transparent border-none cursor-pointer transition-transform hover:scale-110 active:scale-95">
            <div className="w-11 h-11 rounded-full bg-black/40 backdrop-blur-md flex items-center justify-center text-white">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"/></svg>
            </div>
            <span className="text-white text-[11px] font-semibold drop-shadow-md">Share</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Reels() {
  const { user } = useAuth();
  const [feed, setFeed] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeVideoIndex, setActiveVideoIndex] = useState(0);
  
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [videoToShare, setVideoToShare] = useState(null);
  const [toastMsg, setToastMsg] = useState("");

  const PREMIUM_FILTERS = {
    "Trending": "cinematic aesthetic shorts OR high quality aesthetic shorts",
    "Dev & Coding": "software engineering tips shorts OR python coding tutorial shorts",
    "3D Modeling": "blender 3d workflow shorts OR zbrush sculpting time lapse shorts",
    "Photography": "cinematic street photography shorts OR polaroid photography tips"
  };

  const categories = Object.keys(PREMIUM_FILTERS);
  const [activeFilter, setActiveFilter] = useState(categories[0]);
  const YOUTUBE_API_KEY = import.meta.env.VITE_YOUTUBE_API_KEY || "YOUR_FALLBACK_KEY";

  useEffect(() => {
    async function loadReels() {
      setLoading(true);
      try {
        const usersRes = await api.get("/users").catch(() => ({ data: [] }));
        setAllUsers(usersRes.data || []);

        let localReels = [];
        const localPostsRes = await api.get("/posts").catch(() => ({ data: [] }));
        localReels = localPostsRes.data?.data || localPostsRes.data || [];
        if (!Array.isArray(localReels)) {
          localReels = Array.isArray(localPostsRes.data?.posts) ? localPostsRes.data.posts : [];
        }
        
        if (activeFilter !== "Trending") {
          localReels = localReels.filter(post => {
            const filterWord = activeFilter.toLowerCase();
            return post.category?.toLowerCase().includes(filterWord) || post.caption?.toLowerCase().includes(filterWord);
          });
        }

        let youtubeShorts = [];
        try {
          const strictQuery = PREMIUM_FILTERS[activeFilter];
          const ytRes = await axios.get("https://www.googleapis.com/youtube/v3/search", {
            params: { part: "snippet", maxResults: 15, q: strictQuery, type: "video", videoDuration: "short", relevanceLanguage: "en", key: YOUTUBE_API_KEY }
          });
          youtubeShorts = ytRes.data.items || [];
        } catch (err) { 
          console.warn("YouTube API Quota Reached. No fallbacks injected.");
        }

        // 🔥 THE RANDOMIZER: Shuffles the combined local and YouTube arrays so it's fresh every time
        const combinedFeed = [...localReels, ...youtubeShorts].sort(() => Math.random() - 0.5);
        setFeed(combinedFeed);

      } catch (err) { console.error(err); } finally { setLoading(false); }
    }
    loadReels();
  }, [activeFilter, YOUTUBE_API_KEY]);

  useEffect(() => {
    const observerOptions = { root: null, rootMargin: "0px", threshold: 0.5 };
    const observerCallback = (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) setActiveVideoIndex(Number(entry.target.dataset.index));
      });
    };
    const observer = new IntersectionObserver(observerCallback, observerOptions);
    const videoElements = document.querySelectorAll(".reel-container");
    videoElements.forEach((el) => observer.observe(el));
    return () => videoElements.forEach((el) => observer.unobserve(el));
  }, [feed]);

  const handleShareClick = (videoData) => {
    setVideoToShare(videoData);
    setShareModalOpen(true);
  };

  const sendReelToFriend = async (friendId) => {
    try {
      await sendMessage(friendId, "Check out this reel!", videoToShare);
      setToastMsg("Sent to chat! 🚀");
      setTimeout(() => { setToastMsg(""); setShareModalOpen(false); }, 1500);
    } catch (error) {
      setToastMsg("Failed to send.");
      setTimeout(() => setToastMsg(""), 1500);
    }
  };

  return (
    <div className="relative w-full h-full bg-[#050505] overflow-hidden font-sans">
      
      {/* ── TOP FILTERS ── */}
      <div className="absolute top-0 left-0 right-0 z-50 p-5 bg-gradient-to-b from-[#050505] to-transparent pointer-events-none">
        <div className="max-w-[420px] mx-auto pointer-events-auto flex gap-2 overflow-x-auto no-scrollbar pb-2">
          <style>{`.no-scrollbar::-webkit-scrollbar { display: none; }`}</style>
          {categories.map(category => (
            <button key={category} onClick={() => setActiveFilter(category)}
              className={`px-4 py-2 rounded-full text-[13px] font-semibold whitespace-nowrap transition-all duration-200 backdrop-blur-md cursor-pointer ${
                activeFilter === category 
                  ? "border border-[#00a884] bg-[#00a884]/20 text-[#00a884]" 
                  : "border border-white/10 bg-white/5 text-white/70 hover:bg-white/10"
              }`}>
              {category}
            </button>
          ))}
        </div>
      </div>

      {/* ── FULL SCREEN SNAP SCROLLING FEED ── */}
      <div className="h-full overflow-y-scroll" style={{ scrollSnapType: "y mandatory", scrollBehavior: "smooth" }}>
        <style>{`::-webkit-scrollbar { display: none; }`}</style>
        
        <div className="pt-[80px]">
          {loading ? (
            <div className="h-[80vh] flex justify-center items-center">
              <div className="w-10 h-10 border-4 border-[#00a884]/30 border-t-[#00a884] rounded-full animate-spin" />
            </div>
          ) : feed.length === 0 ? (
            <div className="h-[80vh] flex flex-col justify-center items-center text-center px-4">
              <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mb-4">
                 <span className="text-2xl">📭</span>
              </div>
              <p className="text-white/60 font-medium">No reels found.<br/>YouTube API limit reached and no local posts available.</p>
            </div>
          ) : feed.map((item, index) => {
            const isYouTube = item.kind === "youtube#searchResult" || item.id?.videoId;
            const isActive = index === activeVideoIndex;
            const isNear = Math.abs(index - activeVideoIndex) <= 2; 

            return (
              <div key={index} className="reel-container" data-index={index}>
                {isYouTube ? (
                  <YouTubeReelCard video={item} isActive={isActive} isNear={isNear} onShare={handleShareClick} />
                ) : (
                  <div className="w-full h-screen flex justify-center items-center relative" style={{ scrollSnapAlign: "start" }}>
                     <div className="w-full max-w-[420px]">
                        <PostCard post={item} allUsers={allUsers} />
                     </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* ── SHARE MODAL ── */}
      {shareModalOpen && (
        <div className="absolute inset-0 z-[1000] bg-black/80 backdrop-blur-md flex items-end justify-center animate-[fadeIn_0.2s]" onClick={() => setShareModalOpen(false)}>
          <div onClick={e => e.stopPropagation()} className="w-full max-w-[420px] bg-[#111b21] rounded-t-3xl p-6 border-t border-white/10 animate-[slideUp_0.3s]">
            <h3 className="m-0 mb-4 text-white text-lg font-bold">Send to...</h3>
            
            {toastMsg && <div className="bg-[#00a884] text-black p-3 rounded-xl text-center font-bold mb-4 shadow-[0_0_20px_rgba(0,168,132,0.3)]">{toastMsg}</div>}

            <div className="flex flex-col gap-3 max-h-[400px] overflow-y-auto no-scrollbar">
              {allUsers.filter(u => u._id !== user?._id).map(friend => (
                <div key={friend._id} className="flex items-center justify-between p-3 bg-white/[0.03] rounded-2xl border border-white/5 hover:bg-white/[0.06] transition-colors">
                  <div className="flex items-center gap-3">
                    <img src={friend.profilePic || `https://ui-avatars.com/api/?name=${friend.username}`} className="w-10 h-10 rounded-full object-cover" />
                    <span className="text-white font-semibold text-sm">{friend.username || friend.name}</span>
                  </div>
                  <button onClick={() => sendReelToFriend(friend._id)} className="bg-[#00a884] text-black border-none px-4 py-1.5 rounded-full text-[13px] font-bold cursor-pointer hover:bg-emerald-400 hover:scale-105 transition-all shadow-[0_0_10px_rgba(0,168,132,0.3)]">
                    Send
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}