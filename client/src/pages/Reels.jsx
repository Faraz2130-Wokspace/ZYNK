import React, { useEffect, useState, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";

const API_KEY = import.meta.env.VITE_YOUTUBE_API_KEY;

const CATEGORIES = ["Trending", "Funny", "Dance", "Food", "Travel", "Gaming", "Tech", "Fashion"];

function ShortItem({ short, isActive }) {
  const [isLiked, setIsLiked] = useState(false);
  const [likes, setLikes] = useState(short.likes);
  const [isPlaying, setIsPlaying] = useState(true);
  const iframeRef = useRef(null);

  const src = "https://www.youtube.com/embed/" + short.id
    + "?autoplay=" + (isActive && isPlaying ? "1" : "0")
    + "&loop=1&playlist=" + short.id
    + "&controls=0&rel=0&modestbranding=1&playsinline=1&mute=0";

  const handleLike = () => {
    setIsLiked(p => !p);
    setLikes(p => {
      const n = parseInt(p) || 0;
      return isLiked ? String(n - 1) + "K" : String(n + 1) + "K";
    });
  };

  const togglePlay = () => setIsPlaying(p => !p);

  return (
    <div style={{
      position: "relative",
      width: "100%",
      maxWidth: 400,
      height: "82vh",
      flexShrink: 0,
      margin: "0 auto 16px",
      borderRadius: 28,
      overflow: "hidden",
      border: "1px solid rgba(255,255,255,0.1)",
      background: "#000",
      boxShadow: isActive ? "0 0 0 2px rgba(255,255,255,0.15), 0 20px 60px rgba(0,0,0,0.8)" : "0 8px 32px rgba(0,0,0,0.5)",
      transition: "box-shadow 0.3s ease",
      scrollSnapAlign: "center",
    }}>
      {/* YouTube iframe */}
      <iframe
        ref={iframeRef}
        key={short.id + String(isActive) + String(isPlaying)}
        src={src}
        title={short.title}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", border: "none", pointerEvents: "none" }}
      />

      {/* Click overlay to toggle play */}
      <div onClick={togglePlay} style={{ position: "absolute", inset: 0, zIndex: 5, cursor: "pointer" }} />

      {/* Pause indicator */}
      {!isPlaying && (
        <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)", zIndex: 10, width: 64, height: 64, borderRadius: "50%", background: "rgba(0,0,0,0.6)", backdropFilter: "blur(8px)", display: "flex", alignItems: "center", justifyContent: "center", border: "1px solid rgba(255,255,255,0.2)" }}>
          <div style={{ width: 0, height: 0, borderTop: "14px solid transparent", borderBottom: "14px solid transparent", borderLeft: "22px solid white", marginLeft: 4 }} />
        </div>
      )}

      {/* Gradient overlay */}
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to bottom, rgba(0,0,0,0.3) 0%, transparent 30%, transparent 50%, rgba(0,0,0,0.85) 100%)", zIndex: 6, pointerEvents: "none" }} />

      {/* Bottom info */}
      <div style={{ position: "absolute", bottom: 20, left: 16, right: 64, zIndex: 10, pointerEvents: "none" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
          <img src={short.channelAvatar} alt="" style={{ width: 36, height: 36, borderRadius: "50%", objectFit: "cover", border: "2px solid rgba(255,255,255,0.4)", flexShrink: 0 }} />
          <span style={{ fontSize: 14, fontWeight: 700, color: "#fff", textShadow: "0 1px 4px rgba(0,0,0,0.8)" }}>@{short.channel}</span>
          <button
            onClick={(e) => { e.stopPropagation(); }}
            style={{ padding: "4px 14px", borderRadius: 100, background: "rgba(255,255,255,0.15)", border: "1px solid rgba(255,255,255,0.3)", color: "#fff", fontSize: 12, fontWeight: 700, cursor: "pointer", backdropFilter: "blur(8px)", pointerEvents: "auto" }}
          >
            Follow
          </button>
        </div>
        <p style={{ fontSize: 13, color: "rgba(255,255,255,0.9)", textShadow: "0 1px 4px rgba(0,0,0,0.8)", lineHeight: 1.5, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden", margin: 0 }}>
          {short.title}
        </p>
        <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 8 }}>
          <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} style={{ color: "rgba(255,255,255,0.6)" }}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
          </svg>
          <span style={{ fontSize: 12, color: "rgba(255,255,255,0.55)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {short.title.slice(0, 30)}...
          </span>
        </div>
      </div>

      {/* Right action bar */}
      <div style={{ position: "absolute", bottom: 20, right: 12, zIndex: 10, display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
        {/* Like */}
        <div onClick={(e) => { e.stopPropagation(); handleLike(); }} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4, cursor: "pointer" }}>
          <div style={{ width: 48, height: 48, borderRadius: "50%", background: "rgba(0,0,0,0.5)", backdropFilter: "blur(12px)", border: "1px solid rgba(255,255,255,0.15)", display: "flex", alignItems: "center", justifyContent: "center", transition: "transform 0.15s, background 0.15s" }}
            onMouseEnter={e => { e.currentTarget.style.transform = "scale(1.1)"; }}
            onMouseLeave={e => { e.currentTarget.style.transform = "scale(1)"; }}
          >
            <svg width="22" height="22" fill={isLiked ? "white" : "none"} viewBox="0 0 24 24" stroke="white" strokeWidth={isLiked ? 0 : 1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M11.645 20.91l-.007-.003-.022-.012a15.247 15.247 0 01-.383-.218 25.18 25.18 0 01-4.244-3.17C4.688 15.36 2.25 12.174 2.25 8.25 2.25 5.322 4.714 3 7.688 3A5.5 5.5 0 0112 5.052 5.5 5.5 0 0116.313 3c2.973 0 5.437 2.322 5.437 5.25 0 3.925-2.438 7.111-4.739 9.256a25.175 25.175 0 01-4.244 3.17 15.247 15.247 0 01-.383.219l-.022.012-.007.004-.003.001a.752.752 0 01-.704 0l-.003-.001z" />
            </svg>
          </div>
          <span style={{ fontSize: 11, fontWeight: 700, color: "#fff", textShadow: "0 1px 4px rgba(0,0,0,0.8)" }}>{likes}</span>
        </div>

        {/* Comment */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4, cursor: "pointer" }}
          onMouseEnter={e => { e.currentTarget.querySelector("div").style.transform = "scale(1.1)"; }}
          onMouseLeave={e => { e.currentTarget.querySelector("div").style.transform = "scale(1)"; }}
        >
          <div style={{ width: 48, height: 48, borderRadius: "50%", background: "rgba(0,0,0,0.5)", backdropFilter: "blur(12px)", border: "1px solid rgba(255,255,255,0.15)", display: "flex", alignItems: "center", justifyContent: "center", transition: "transform 0.15s" }}>
            <svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="white" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a5.969 5.969 0 01-.474-.065 4.48 4.48 0 00.978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z" />
            </svg>
          </div>
          <span style={{ fontSize: 11, fontWeight: 700, color: "#fff", textShadow: "0 1px 4px rgba(0,0,0,0.8)" }}>{short.comments}</span>
        </div>

        {/* Share */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4, cursor: "pointer" }}
          onMouseEnter={e => { e.currentTarget.querySelector("div").style.transform = "scale(1.1)"; }}
          onMouseLeave={e => { e.currentTarget.querySelector("div").style.transform = "scale(1)"; }}
        >
          <div style={{ width: 48, height: 48, borderRadius: "50%", background: "rgba(0,0,0,0.5)", backdropFilter: "blur(12px)", border: "1px solid rgba(255,255,255,0.15)", display: "flex", alignItems: "center", justifyContent: "center", transition: "transform 0.15s" }}>
            <svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="white" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M7.217 10.907a2.25 2.25 0 100 2.186m0-2.186c.18.324.283.696.283 1.093s-.103.77-.283 1.093m0-2.186l9.566-5.314m-9.566 7.5l9.566 5.314m0 0a2.25 2.25 0 103.935 2.186 2.25 2.25 0 00-3.935-2.186zm0-12.814a2.25 2.25 0 103.933-2.185 2.25 2.25 0 00-3.933 2.185z" />
            </svg>
          </div>
          <span style={{ fontSize: 11, fontWeight: 700, color: "#fff", textShadow: "0 1px 4px rgba(0,0,0,0.8)" }}>Share</span>
        </div>

        {/* Channel avatar spinning */}
        <img src={short.channelAvatar} alt="" style={{ width: 40, height: 40, borderRadius: 10, objectFit: "cover", border: "2px solid rgba(255,255,255,0.4)", animation: "spinSlow 4s linear infinite", marginTop: 4 }} />
      </div>
    </div>
  );
}

function formatCount(n) {
  if (!n) return "0";
  const num = parseInt(n);
  if (num >= 1_000_000) return (num / 1_000_000).toFixed(1) + "M";
  if (num >= 1_000) return (num / 1_000).toFixed(1) + "K";
  return String(num);
}

function VideoSkeleton() {
  return (
    <div style={{ width: "100%", maxWidth: 400, height: "82vh", flexShrink: 0, margin: "0 auto 16px", borderRadius: 28, background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)", scrollSnapAlign: "center", position: "relative", overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.04), transparent)", animation: "shimmer 1.5s infinite" }} />
    </div>
  );
}

export default function Reels() {
  const navigate = useNavigate();
  const feedRef = useRef(null);

  const [showIntro, setShowIntro]       = useState(true);
  const [shorts, setShorts]             = useState([]);
  const [loading, setLoading]           = useState(true);
  const [activeIndex, setActiveIndex]   = useState(0);
  const [activeCategory, setActiveCategory] = useState("Trending");
  const [nextPageToken, setNextPageToken]   = useState("");
  const [loadingMore, setLoadingMore]       = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setShowIntro(false), 2000);
    return () => clearTimeout(t);
  }, []);

  const fetchShorts = useCallback(async (category, pageToken = "", append = false) => {
    if (!append) setLoading(true);
    else setLoadingMore(true);

    try {
      const query = category === "Trending" ? "shorts trending 2026" : category + " shorts 2026";
      const params = new URLSearchParams({
        part: "snippet", maxResults: "15",
        q: query, type: "video",
        videoDuration: "short",
        videoEmbeddable: "true",
        key: API_KEY,
      });
      if (pageToken) params.set("pageToken", pageToken);

      const res  = await fetch("https://www.googleapis.com/youtube/v3/search?" + params.toString());
      const data = await res.json();
      if (data.error) throw new Error(data.error.message);

      setNextPageToken(data.nextPageToken || "");

      const ids = data.items.map(i => i.id.videoId).filter(Boolean).join(",");

      const vParams = new URLSearchParams({ part: "snippet,statistics", id: ids, key: API_KEY });
      const vRes  = await fetch("https://www.googleapis.com/youtube/v3/videos?" + vParams.toString());
      const vData = await vRes.json();

      const channelIds = [...new Set(vData.items.map(v => v.snippet.channelId))].join(",");
      const cParams = new URLSearchParams({ part: "snippet", id: channelIds, key: API_KEY });
      const cRes  = await fetch("https://www.googleapis.com/youtube/v3/channels?" + cParams.toString());
      const cData = await cRes.json();
      const channelMap = {};
      (cData.items || []).forEach(ch => {
        channelMap[ch.id] = ch.snippet.thumbnails?.medium?.url || ch.snippet.thumbnails?.default?.url;
      });

      const mapped = vData.items.map(v => ({
        id:            v.id,
        title:         v.snippet.title.replace(/&quot;/g,'"').replace(/&amp;/g,'&').replace(/&#39;/g,"'").replace(/\|.*/g,"").trim(),
        channel:       v.snippet.channelTitle.replace(/VEVO/gi,"").replace(/Official/gi,"").trim(),
        channelId:     v.snippet.channelId,
        channelAvatar: channelMap[v.snippet.channelId] || ("https://i.pravatar.cc/40?u=" + v.snippet.channelId),
        likes:         formatCount(v.statistics?.likeCount),
        comments:      formatCount(v.statistics?.commentCount),
        views:         formatCount(v.statistics?.viewCount),
        thumbnail:     v.snippet.thumbnails?.maxres?.url || v.snippet.thumbnails?.high?.url,
      }));

      setShorts(prev => append ? [...prev, ...mapped] : mapped);
      if (!append) setActiveIndex(0);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, []);

  useEffect(() => {
    setShorts([]);
    setActiveIndex(0);
    fetchShorts(activeCategory);
  }, [activeCategory, fetchShorts]);

  // Track active index on scroll
  useEffect(() => {
    const feed = feedRef.current;
    if (!feed) return;
    const onScroll = () => {
      const itemH = feed.scrollHeight / Math.max(shorts.length, 1);
      const idx = Math.round(feed.scrollTop / itemH);
      setActiveIndex(Math.min(idx, shorts.length - 1));

      // Load more when near end
      if (feed.scrollTop + feed.clientHeight >= feed.scrollHeight - 300 && !loadingMore && nextPageToken) {
        fetchShorts(activeCategory, nextPageToken, true);
      }
    };
    feed.addEventListener("scroll", onScroll, { passive: true });
    return () => feed.removeEventListener("scroll", onScroll);
  }, [shorts, loadingMore, nextPageToken, activeCategory, fetchShorts]);

  return (
    <div style={{ minHeight: "100vh", background: "#000", overflow: "hidden", display: "flex", flexDirection: "column", fontFamily: "'Inter', system-ui, sans-serif" }}>

      {/* Background */}
      <div style={{ position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none" }}>
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 0%, rgba(15,118,110,0.15) 0%, transparent 60%)" }} />
        <div style={{ position: "absolute", top: "-20%", left: "-10%", width: "60vw", height: "60vw", background: "radial-gradient(ellipse, rgba(4,120,87,0.12), transparent 70%)", borderRadius: "50%", filter: "blur(80px)" }} />
        <div style={{ position: "absolute", bottom: "10%", right: "-10%", width: "50vw", height: "50vw", background: "radial-gradient(ellipse, rgba(6,78,59,0.1), transparent 70%)", borderRadius: "50%", filter: "blur(100px)" }} />
      </div>

      {/* Intro */}
      <div style={{
        position: "fixed", inset: 0, zIndex: 200,
        display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
        background: "rgba(0,0,0,0.6)", backdropFilter: "blur(16px)",
        transition: "opacity 1.2s ease, transform 1.2s ease",
        opacity: showIntro ? 1 : 0, transform: showIntro ? "scale(1)" : "scale(1.1)",
        pointerEvents: showIntro ? "auto" : "none",
      }}>
        <h1 style={{ fontSize: "clamp(60px,12vw,120px)", fontWeight: 900, letterSpacing: "-0.05em", background: "linear-gradient(180deg,#fff,#888)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text", margin: 0 }}>
          Minis
        </h1>
        <p style={{ color: "rgba(255,255,255,0.4)", letterSpacing: "0.5em", fontSize: 11, textTransform: "uppercase", marginTop: 16 }}>
          Keep Scrolling
        </p>
      </div>

      {/* Main UI */}
      <div style={{
        position: "relative", zIndex: 1,
        opacity: showIntro ? 0 : 1, filter: showIntro ? "blur(8px)" : "none",
        transition: "opacity 1.5s ease, filter 1.5s ease",
        height: "100vh", display: "flex", flexDirection: "column",
      }}>

        {/* Top bar */}
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, zIndex: 50, padding: "16px 20px 0", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <button onClick={() => navigate("/home")}
              style={{ width: 40, height: 40, borderRadius: "50%", background: "rgba(0,0,0,0.5)", backdropFilter: "blur(12px)", border: "1px solid rgba(255,255,255,0.15)", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: "#fff", transition: "all 0.2s" }}
              onMouseEnter={e => { e.currentTarget.style.background = "rgba(255,255,255,0.15)"; }}
              onMouseLeave={e => { e.currentTarget.style.background = "rgba(0,0,0,0.5)"; }}
            >
              <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
              </svg>
            </button>
            <h1 style={{ fontSize: 24, fontWeight: 900, color: "#fff", letterSpacing: "-0.04em", margin: 0, textShadow: "0 2px 12px rgba(0,0,0,0.8)" }}>Minis</h1>
          </div>

          {/* Counter */}
          <div style={{ background: "rgba(0,0,0,0.5)", backdropFilter: "blur(12px)", border: "1px solid rgba(255,255,255,0.12)", borderRadius: 100, padding: "6px 14px", fontSize: 12, fontWeight: 600, color: "rgba(255,255,255,0.7)" }}>
            {activeIndex + 1} / {shorts.length}
          </div>
        </div>

        {/* Category pills */}
        <div style={{ position: "absolute", top: 72, left: 0, right: 0, zIndex: 50, padding: "0 20px" }}>
          <div style={{ display: "flex", gap: 8, overflowX: "auto", scrollbarWidth: "none", paddingBottom: 4 }}>
            {CATEGORIES.map(cat => (
              <button key={cat} onClick={() => setActiveCategory(cat)}
                style={{
                  whiteSpace: "nowrap", padding: "6px 16px", borderRadius: 100,
                  fontSize: 12, fontWeight: 600, cursor: "pointer", fontFamily: "inherit",
                  background: activeCategory === cat ? "rgba(255,255,255,0.9)" : "rgba(0,0,0,0.5)",
                  color: activeCategory === cat ? "#000" : "rgba(255,255,255,0.7)",
                  border: activeCategory === cat ? "none" : "1px solid rgba(255,255,255,0.15)",
                  backdropFilter: "blur(12px)",
                  transition: "all 0.2s ease",
                }}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Feed */}
        <div
          ref={feedRef}
          style={{
            flex: 1,
            overflowY: "scroll",
            scrollSnapType: "y mandatory",
            scrollbarWidth: "none",
            paddingTop: 116,
            paddingBottom: 20,
            paddingLeft: 16,
            paddingRight: 16,
          }}
        >
          {loading
            ? Array.from({ length: 3 }).map((_, i) => <VideoSkeleton key={i} />)
            : shorts.map((short, idx) => (
              <ShortItem
                key={short.id}
                short={short}
                isActive={activeIndex === idx}
              />
            ))
          }
          {loadingMore && <VideoSkeleton />}
        </div>
      </div>

      <style>{`
        ::-webkit-scrollbar { display: none; }
        @keyframes shimmer { 0%{transform:translateX(-100%)} 100%{transform:translateX(100%)} }
        @keyframes spinSlow { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
        * { box-sizing: border-box; }
      `}</style>
    </div>
  );
}