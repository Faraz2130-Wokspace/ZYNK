import React, { useEffect, useState, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api.js";

const API_KEY = import.meta.env.VITE_YOUTUBE_API_KEY;

// ── PREMIUM VLOG FILTERS ──
const CATEGORY_QUERIES = {
  "Cinematic": [
    "cinematic travel film 4k",
    "sony fx3 cinematic vlog",
    "short film aesthetic 4k",
    "cinematic daily vlog",
  ],
  "Tech & Code": [
    "software engineer day in the life aesthetic",
    "coding mechanical keyboard asmr",
    "desk setup aesthetic productivity",
    "silicon valley tech vlog",
  ],
  "3D & Design": [
    "blender 3d environment process",
    "ui ux design workflow vlog",
    "graphic design studio vlog",
    "digital art process aesthetic",
  ],
  "Lifestyle": [
    "silent vlog aesthetic daily routine",
    "minimalist living apartment tour",
    "slow living aesthetic vlog",
    "cozy weekend vlog aesthetic",
  ],
  "Travel Films": [
    "4k cinematic travel documentary",
    "japan cinematic travel film",
    "europe solo travel aesthetic",
    "cinematic nature drone 4k",
  ],
  "Productivity": [
    "study with me pomodoro aesthetic",
    "notion setup productivity vlog",
    "deep work routine aesthetic",
    "reset routine aesthetic",
  ],
  "Podcasts": [
    "tech podcast full episode",
    "design studio interview podcast",
    "startup founder interview 4k",
    "creative process podcast",
  ]
};

const CATEGORIES = Object.keys(CATEGORY_QUERIES);
const cache = {};

function formatViews(n) {
  if (!n) return "0";
  const num = parseInt(n);
  if (num >= 1_000_000) return (num / 1_000_000).toFixed(1) + "M";
  if (num >= 1_000) return (num / 1_000).toFixed(1) + "K";
  return num.toString();
}

function formatDuration(iso) {
  if (!iso) return "0:00";
  const match = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) return "0:00";
  const h = parseInt(match[1] || 0);
  const m = parseInt(match[2] || 0);
  const s = parseInt(match[3] || 0);
  if (h > 0) return h + ":" + String(m).padStart(2,"0") + ":" + String(s).padStart(2,"0");
  return m + ":" + String(s).padStart(2,"0");
}

function timeAgo(dateStr) {
  const diff = (Date.now() - new Date(dateStr)) / 1000;
  if (diff < 3600) return Math.floor(diff / 60) + "m ago";
  if (diff < 86400) return Math.floor(diff / 3600) + "h ago";
  if (diff < 604800) return Math.floor(diff / 86400) + "d ago";
  if (diff < 2592000) return Math.floor(diff / 604800) + "w ago";
  return Math.floor(diff / 2592000) + "mo ago";
}

function VideoModal({ video, onClose }) {
  useEffect(() => {
    const onKey = (e) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  if (!video) return null;

  const embedUrl = "https://www.youtube.com/embed/" + video.id
    + "?autoplay=1&rel=0&modestbranding=1&iv_load_policy=3&fs=1";

  return (
    <div onClick={onClose} style={{
      position: "fixed", inset: 0, zIndex: 1000,
      background: "rgba(0,0,0,0.95)", backdropFilter: "blur(24px)",
      display: "flex", alignItems: "center", justifyContent: "center",
      padding: "20px", animation: "fadeIn 0.2s ease",
    }}>
      <div onClick={(e) => e.stopPropagation()} style={{
        width: "100%", maxWidth: 920, borderRadius: 20,
        border: "1px solid rgba(255,255,255,0.1)",
        background: "rgba(10,10,10,0.98)", overflow: "hidden",
        boxShadow: "0 40px 100px rgba(0,0,0,0.9), 0 0 40px rgba(0,255,180,0.05)",
        animation: "slideUp 0.3s cubic-bezier(0.16,1,0.3,1)",
      }}>
        <div style={{ position: "relative", paddingTop: "56.25%", background: "#000" }}>
          <iframe src={embedUrl} title={video.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", border: "none" }}
          />
        </div>
        <div style={{ padding: "16px 22px 20px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, flex: 1, minWidth: 0 }}>
              <img src={video.channelAvatar} alt={video.channelName}
                style={{ width: 36, height: 36, borderRadius: "50%", objectFit: "cover", border: "1px solid rgba(0,255,180,0.4)", flexShrink: 0 }} />
              <div style={{ minWidth: 0 }}>
                <h2 style={{ fontSize: 14, fontWeight: 700, color: "#fff", margin: "0 0 3px", lineHeight: 1.4, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", letterSpacing: "0.3px" }}>
                  {video.title}
                </h2>
                <p style={{ fontSize: 12, color: "rgba(255,255,255,0.4)", margin: 0 }}>
                  {video.channelName} • {formatViews(video.views)} views
                </p>
              </div>
            </div>
            <button onClick={onClose} style={{
              padding: "8px 20px", borderRadius: 100,
              background: "rgba(255,255,255,0.05)", color: "rgba(255,255,255,0.8)",
              fontSize: 12, fontWeight: 700, border: "1px solid rgba(255,255,255,0.1)",
              cursor: "pointer", transition: "all 0.25s ease", fontFamily: "inherit", letterSpacing: "0.3px"
            }}
              onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.1)"; e.currentTarget.style.color = "#fff"; e.currentTarget.style.transform = "scale(1.05)"; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.05)"; e.currentTarget.style.color = "rgba(255,255,255,0.8)"; e.currentTarget.style.transform = "scale(1)"; }}
            >Close</button>
          </div>
        </div>
      </div>
    </div>
  );
}

function VideoSkeleton() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <div style={{ width: "100%", paddingTop: "56.25%", borderRadius: 14, background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.05)", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.04), transparent)", animation: "shimmer 1.5s infinite" }} />
      </div>
      <div style={{ display: "flex", gap: 12 }}>
        <div style={{ width: 40, height: 40, borderRadius: "50%", background: "rgba(255,255,255,0.05)", flexShrink: 0 }} />
        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 8 }}>
          <div style={{ height: 14, borderRadius: 6, background: "rgba(255,255,255,0.05)", width: "85%" }} />
          <div style={{ height: 12, borderRadius: 6, background: "rgba(255,255,255,0.03)", width: "55%" }} />
        </div>
      </div>
    </div>
  );
}

function VideoCard({ video, onClick }) {
  const [hov, setHov] = useState(false);
  return (
    <div onClick={onClick} onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{ display: "flex", flexDirection: "column", gap: 12, cursor: "pointer", transition: "all 0.25s ease", transform: hov ? "translateY(-3px)" : "translateY(0)" }}>
      <div style={{
        position: "relative", width: "100%", paddingTop: "56.25%",
        borderRadius: 14, overflow: "hidden", background: "rgba(0,0,0,0.5)",
        border: hov ? "1px solid rgba(255,255,255,0.15)" : "1px solid rgba(255,255,255,0.06)",
        transition: "all 0.3s ease",
        boxShadow: hov ? "0 16px 48px rgba(0,0,0,0.7), 0 0 20px rgba(0,255,180,0.05)" : "0 4px 16px rgba(0,0,0,0.3)",
      }}>
        <img src={video.thumbnail} alt={video.title} style={{
          position: "absolute", top: 0, left: 0, width: "100%", height: "100%", objectFit: "cover",
          transform: hov ? "scale(1.04)" : "scale(1)", transition: "transform 0.4s ease",
        }} />
        <div style={{
          position: "absolute", inset: 0,
          background: hov ? "rgba(0,0,0,0.3)" : "rgba(0,0,0,0)",
          transition: "background 0.25s ease",
          display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          <div style={{
            width: 52, height: 52, borderRadius: "50%",
            background: "rgba(255,255,255,0.95)",
            display: "flex", alignItems: "center", justifyContent: "center",
            opacity: hov ? 1 : 0, transform: hov ? "scale(1)" : "scale(0.7)",
            transition: "all 0.25s cubic-bezier(0.16,1,0.3,1)",
            boxShadow: "0 4px 24px rgba(0,0,0,0.5), 0 0 15px rgba(0,255,180,0.4)",
          }}>
            <div style={{ width: 0, height: 0, borderTop: "9px solid transparent", borderBottom: "9px solid transparent", borderLeft: "16px solid #000", marginLeft: 3 }} />
          </div>
        </div>
        <div style={{
          position: "absolute", bottom: 10, right: 10,
          background: "rgba(0,0,0,0.85)", backdropFilter: "blur(8px)",
          padding: "3px 8px", borderRadius: 6,
          fontSize: 12, fontWeight: 700, color: "#fff",
          border: "1px solid rgba(255,255,255,0.08)",
        }}>{video.duration}</div>
      </div>
      <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
        <img src={video.channelAvatar} alt={video.channelName}
          style={{ width: 38, height: 38, borderRadius: "50%", objectFit: "cover", border: hov ? "1px solid rgba(0,255,180,0.5)" : "1px solid rgba(255,255,255,0.1)", flexShrink: 0, marginTop: 2, transition: "border-color 0.25s" }} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <h3 style={{
            fontSize: 14, fontWeight: 700,
            color: hov ? "#fff" : "rgba(255,255,255,0.9)",
            margin: "0 0 5px", lineHeight: 1.45, letterSpacing: "0.3px",
            display: "-webkit-box", WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical", overflow: "hidden",
            transition: "color 0.2s",
          }}>{video.title}</h3>
          <p style={{ fontSize: 13, color: "rgba(255,255,255,0.4)", margin: "0 0 3px", fontWeight: 500, letterSpacing: "0.3px" }}>{video.channelName}</p>
          <p style={{ fontSize: 12, color: "rgba(255,255,255,0.25)", margin: 0, letterSpacing: "0.3px" }}>
            {formatViews(video.views)} views • {timeAgo(video.publishedAt)}
          </p>
        </div>
      </div>
    </div>
  );
}

function SearchBar({ value, onChange, onSubmit }) {
  const [focused, setFocused] = useState(false);
  return (
    <form onSubmit={onSubmit} style={{ width: "100%", maxWidth: 640, margin: "0 auto" }}>
      <div style={{ position: "relative", transition: "all 0.3s ease" }}>
        <div style={{
          position: "relative", borderRadius: 100,
          background: "rgba(255,255,255,0.05)", backdropFilter: "blur(20px)",
          border: focused ? "1px solid rgba(0,255,180,0.4)" : "1px solid rgba(255,255,255,0.08)",
          boxShadow: focused ? "0 0 20px rgba(0,255,180,0.15)" : "0 4px 20px rgba(0,0,0,0.5)",
          transition: "all 0.3s ease", display: "flex", alignItems: "center",
        }}>
          <div style={{ paddingLeft: 20, paddingRight: 4, display: "flex", alignItems: "center", flexShrink: 0 }}>
            <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
              style={{ color: focused ? "#00ffa3" : "rgba(255,255,255,0.4)", transition: "color 0.3s" }}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <input type="text" value={value} onChange={onChange}
            onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
            placeholder="Search videos, channels, topics..."
            style={{ flex: 1, padding: "14px 8px", background: "none", border: "none", outline: "none", color: "#fff", fontSize: 15, fontFamily: "inherit", letterSpacing: "0.3px" }} />
          <button type="submit" style={{
            margin: "5px 5px 5px 0", padding: "8px 24px", borderRadius: 100,
            background: focused ? "linear-gradient(135deg, #00ffa3, #00cfff)" : "rgba(255,255,255,0.05)",
            border: "none",
            color: focused ? "#000" : "rgba(255,255,255,0.4)",
            fontSize: 12, fontWeight: 800, cursor: "pointer", fontFamily: "inherit",
            flexShrink: 0, transition: "all 0.25s ease", letterSpacing: "0.3px",
            boxShadow: focused ? "0 0 15px rgba(0,255,180,0.3)" : "none"
          }}
            onMouseEnter={(e) => { if(!focused){ e.currentTarget.style.background = "rgba(255,255,255,0.1)"; e.currentTarget.style.color = "#fff"; }else{ e.currentTarget.style.transform="scale(1.05)"; } }}
            onMouseLeave={(e) => { if(!focused){ e.currentTarget.style.background = "rgba(255,255,255,0.05)"; e.currentTarget.style.color = "rgba(255,255,255,0.4)"; }else{ e.currentTarget.style.transform="scale(1)"; } }}
          >Search</button>
        </div>
      </div>
    </form>
  );
}

// ── PURE BLACK BACKGROUND WITH SUBTLE GLOW ──────────────────────────────
function PremiumBg() {
  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none", background: "#000000" }}>
      <div style={{ position: "absolute", top: "15%", left: "15%", width: "50vw", height: "50vw", background: "radial-gradient(circle at 50% 50%, rgba(0,255,180,0.05), transparent 50%)", filter: "blur(80px)" }} />
      <div style={{ position: "absolute", bottom: "10%", right: "15%", width: "60vw", height: "60vw", background: "radial-gradient(circle at 50% 50%, rgba(0,150,255,0.04), transparent 50%)", filter: "blur(100px)" }} />
    </div>
  );
}

export default function Vlogs() {
  const navigate = useNavigate();
  const bottomRef = useRef(null);

  const [activeCategory, setActiveCategory] = useState(0);
  const [videos, setVideos]                 = useState([]);
  const [loading, setLoading]               = useState(true);
  const [error, setError]                   = useState("");
  const [searchQuery, setSearchQuery]       = useState("");
  const [searchInput, setSearchInput]       = useState("");
  const [selectedVideo, setSelectedVideo]   = useState(null);
  const [nextPageToken, setNextPageToken]   = useState("");
  const [loadingMore, setLoadingMore]       = useState(false);
  const [queryIndex, setQueryIndex]         = useState(0);

  const fetchVideos = useCallback(async (catIndex, pageToken, append, qIdx = 0) => {
    if (!append) setLoading(true);
    else setLoadingMore(true);
    setError("");

    try {
      const cat = CATEGORIES[catIndex];
      const queries = CATEGORY_QUERIES[cat];
      const q = searchQuery || queries[qIdx % queries.length];

      const cacheKey = q + (pageToken || "");
      if (cache[cacheKey] && !append) {
        setVideos(cache[cacheKey].videos);
        setNextPageToken(cache[cacheKey].nextPageToken || "");
        setLoading(false);
        setLoadingMore(false);
        return;
      }

      const sParams = new URLSearchParams({
        part: "snippet",
        q,
        type: "video",
        maxResults: "20",
        order: "relevance",
        videoDuration: "medium", 
        videoEmbeddable: "true",
        videoDefinition: "high", 
        relevanceLanguage: "en", 
        key: API_KEY,
      });
      if (pageToken) sParams.set("pageToken", pageToken);

      const sRes = await fetch("https://www.googleapis.com/youtube/v3/search?" + sParams.toString());
      const sData = await sRes.json();
      if (sData.error) throw new Error(sData.error.message);

      const ids = sData.items.map(i => i.id.videoId).filter(Boolean).join(",");
      const token = sData.nextPageToken || "";
      setNextPageToken(token);

      const vParams = new URLSearchParams({ part: "snippet,contentDetails,statistics", id: ids, key: API_KEY });
      const vRes = await fetch("https://www.googleapis.com/youtube/v3/videos?" + vParams.toString());
      const vData = await vRes.json();
      if (vData.error) throw new Error(vData.error.message);

      const channelIds = [...new Set(vData.items.map(v => v.snippet.channelId))].join(",");
      const cParams = new URLSearchParams({ part: "snippet", id: channelIds, key: API_KEY });
      const cRes = await fetch("https://www.googleapis.com/youtube/v3/channels?" + cParams.toString());
      const cData = await cRes.json();
      const channelMap = {};
      (cData.items || []).forEach(ch => {
        channelMap[ch.id] = ch.snippet.thumbnails?.medium?.url || ch.snippet.thumbnails?.default?.url;
      });

      const mapped = vData.items.map(v => ({
        id: v.id,
        title: v.snippet.title,
        thumbnail: v.snippet.thumbnails?.maxres?.url || v.snippet.thumbnails?.high?.url || v.snippet.thumbnails?.medium?.url,
        duration: formatDuration(v.contentDetails?.duration),
        views: v.statistics?.viewCount || "0",
        publishedAt: v.snippet.publishedAt,
        channelName: v.snippet.channelTitle,
        channelId: v.snippet.channelId,
        channelAvatar: channelMap[v.snippet.channelId] || ("https://i.pravatar.cc/40?u=" + v.snippet.channelId),
      }));

      if (!pageToken) cache[cacheKey] = { videos: mapped, nextPageToken: token };
      setVideos(prev => append ? [...prev, ...mapped] : mapped);
    } catch (err) {
      setError(err.message || "Failed to load videos.");
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, [searchQuery]);

  useEffect(() => {
    setVideos([]);
    setNextPageToken("");
    setQueryIndex(0);
    fetchVideos(activeCategory, "", false, 0);
  }, [activeCategory, searchQuery, fetchVideos]);

  const handleLoadMore = useCallback(() => {
    if (loadingMore) return;
    if (nextPageToken) {
      fetchVideos(activeCategory, nextPageToken, true, queryIndex);
    } else {
      const nextQIdx = queryIndex + 1;
      const cat = CATEGORIES[activeCategory];
      const queries = CATEGORY_QUERIES[cat];
      if (nextQIdx < queries.length) {
        setQueryIndex(nextQIdx);
        fetchVideos(activeCategory, "", true, nextQIdx);
      }
    }
  }, [loadingMore, nextPageToken, activeCategory, queryIndex, fetchVideos]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => { if (entries[0].isIntersecting && !loading && !loadingMore) handleLoadMore(); },
      { threshold: 0.1 }
    );
    if (bottomRef.current) observer.observe(bottomRef.current);
    return () => observer.disconnect();
  }, [handleLoadMore, loading, loadingMore]);

  const handleSearch = (e) => {
    e.preventDefault();
    setSearchQuery(searchInput.trim());
  };

  return (
    // 🔥 THE FIX: Removed position fixed, added explicit scrolling properties to allow page to flow freely
    <div style={{ minHeight: "100vh", height: "100vh", background: "#000", color: "#fff", overflowX: "hidden", overflowY: "auto", fontFamily: "'Inter', system-ui, sans-serif", position: "relative" }}>

      <PremiumBg />

      <div style={{ position: "relative", zIndex: 1, minHeight: "100vh", display: "flex", flexDirection: "column" }}>
        
        {/* ── TOP NAV BAR ── */}
        <div style={{
          position: "sticky", top: 0, zIndex: 50,
          padding: "20px 24px 16px",
          background: "rgba(0,0,0,0.6)",
          backdropFilter: "blur(25px)",
          WebkitBackdropFilter: "blur(25px)",
          borderBottom: "1px solid rgba(255,255,255,0.06)",
        }}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16, marginBottom: 16 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ width: 1, height: 20, background: "rgba(255,255,255,0.1)" }} />
              <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.2em", color: "rgba(255,255,255,0.5)", textTransform: "uppercase" }}>Zynk Vlogs</span>
              <div style={{ width: 1, height: 20, background: "rgba(255,255,255,0.1)" }} />
            </div>
            <SearchBar value={searchInput} onChange={(e) => setSearchInput(e.target.value)} onSubmit={handleSearch} />
          </div>

          <div style={{ display: "flex", justifyContent: "center" }}>
            <div style={{ display: "flex", gap: 8, overflowX: "auto", paddingBottom: 4, scrollbarWidth: "none", msOverflowStyle: "none" }}>
              <style>{`::-webkit-scrollbar { display: none; }`}</style>
              {CATEGORIES.map((cat, i) => (
                <button key={cat} onClick={() => { setActiveCategory(i); setSearchQuery(""); setSearchInput(""); }}
                  style={{
                    whiteSpace: "nowrap", padding: "8px 20px", borderRadius: 100,
                    fontSize: 13, fontWeight: 700, cursor: "pointer", fontFamily: "inherit",
                    transition: "all 0.25s ease", letterSpacing: "0.3px",
                    border: activeCategory === i ? "1px solid rgba(0,255,180,0.4)" : "1px solid rgba(255,255,255,0.08)",
                    background: activeCategory === i ? "rgba(0,255,180,0.1)" : "rgba(255,255,255,0.03)",
                    color: activeCategory === i ? "#00ffa3" : "rgba(255,255,255,0.5)",
                    boxShadow: activeCategory === i ? "0 0 15px rgba(0,255,180,0.15)" : "none",
                  }}
                  onMouseEnter={(e) => { if (activeCategory !== i) { e.currentTarget.style.background = "rgba(255,255,255,0.08)"; e.currentTarget.style.color = "#fff"; } }}
                  onMouseLeave={(e) => { if (activeCategory !== i) { e.currentTarget.style.background = "rgba(255,255,255,0.03)"; e.currentTarget.style.color = "rgba(255,255,255,0.5)"; } }}
                >{cat}</button>
              ))}
            </div>
          </div>
        </div>

        {/* ── MAIN CONTENT FEED ── */}
        <main style={{ padding: "32px 24px 80px", flex: 1 }}>
          {searchQuery && (
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 28, background: "rgba(255,255,255,0.02)", padding: "12px 20px", borderRadius: 16, border: "1px solid rgba(255,255,255,0.05)" }}>
              <h2 style={{ fontSize: 17, fontWeight: 700, letterSpacing: "0.3px", margin: 0, color: "#fff" }}>
                Results for <span style={{ color: "#00ffa3" }}>"{searchQuery}"</span>
              </h2>
              <button onClick={() => { setSearchQuery(""); setSearchInput(""); }}
                style={{ padding: "6px 16px", borderRadius: 100, background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.6)", fontSize: 12, fontWeight: 700, cursor: "pointer", fontFamily: "inherit", transition: "all 0.2s ease" }}
                onMouseEnter={e => { e.currentTarget.style.background = "rgba(255,255,255,0.1)"; e.currentTarget.style.color = "#fff"; }}
                onMouseLeave={e => { e.currentTarget.style.background = "rgba(255,255,255,0.05)"; e.currentTarget.style.color = "rgba(255,255,255,0.6)"; }}
              >
                Clear Search
              </button>
            </div>
          )}

          {error && (
            <div style={{ textAlign: "center", padding: "20px", marginBottom: 24, background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)", borderRadius: 16 }}>
              <p style={{ color: "#fca5a5", fontSize: 14, margin: "0 0 10px", fontWeight: 600 }}>
                {error.includes("quota")
                  ? "Daily API quota reached. Showing cached results. Full access resets at midnight Pacific Time."
                  : error}
              </p>
              {!error.includes("quota") && (
                <button onClick={() => fetchVideos(activeCategory, "", false, queryIndex)}
                  style={{ padding: "8px 20px", borderRadius: 100, background: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.15)", color: "#fff", fontSize: 13, fontWeight: 700, cursor: "pointer", fontFamily: "inherit", transition: "all 0.2s ease" }}
                  onMouseEnter={e => e.currentTarget.style.background = "rgba(255,255,255,0.15)"}
                  onMouseLeave={e => e.currentTarget.style.background = "rgba(255,255,255,0.1)"}
                >
                  Try again
                </button>
              )}
            </div>
          )}

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(380px, 1fr))", gap: "40px 30px" }}>
            {loading
              ? Array.from({ length: 8 }).map((_, i) => <VideoSkeleton key={i} />)
              : videos.map(video => (
                <VideoCard key={video.id} video={video} onClick={() => setSelectedVideo(video)} />
              ))
            }
            {loadingMore && Array.from({ length: 4 }).map((_, i) => <VideoSkeleton key={"m" + i} />)}
          </div>

          {/* Invisible ref marker for infinite scrolling */}
          <div ref={bottomRef} style={{ height: 60, marginTop: 20 }} />

          {!loading && !loadingMore && videos.length > 0 && (
            <div style={{ textAlign: "center", marginTop: 8 }}>
              <button onClick={handleLoadMore}
                style={{
                  padding: "14px 48px", borderRadius: 100,
                  background: "rgba(255,255,255,0.05)",
                  border: "1px solid rgba(255,255,255,0.1)",
                  color: "rgba(255,255,255,0.7)",
                  fontSize: 13, fontWeight: 700, cursor: "pointer",
                  fontFamily: "inherit", transition: "all 0.25s ease", letterSpacing: "0.3px",
                  boxShadow: "0 4px 20px rgba(0,0,0,0.4)"
                }}
                onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.1)"; e.currentTarget.style.color = "#fff"; e.currentTarget.style.transform = "translateY(-2px)"; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.05)"; e.currentTarget.style.color = "rgba(255,255,255,0.7)"; e.currentTarget.style.transform = "translateY(0)"; }}
              >
                Load more vlogs
              </button>
            </div>
          )}
        </main>
      </div>

      {selectedVideo && <VideoModal video={selectedVideo} onClose={() => setSelectedVideo(null)} />}

      <style>{`
        input::placeholder { color: rgba(255,255,255,0.4); }
        ::-webkit-scrollbar { display: none; }
        @keyframes shimmer { 0%{transform:translateX(-100%)} 100%{transform:translateX(100%)} }
        @keyframes fadeIn { from{opacity:0} to{opacity:1} }
        @keyframes slideUp { from{opacity:0;transform:translateY(28px)} to{opacity:1;transform:translateY(0)} }
        * { box-sizing: border-box; }
      `}</style>
    </div>
  );
}