import React, { useState, useEffect, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";

const API_KEY = import.meta.env.VITE_YOUTUBE_API_KEY;

const CATEGORY_QUERIES = {
  "All": [
    "best vlogs 2024",
    "trending youtube videos",
    "most popular videos worldwide",
    "viral youtube 2024",
    "top youtube creators 2024",
    "best youtube channels 2024",
  ],
  "Tech": [
    "best tech review 2024",
    "new gadgets unboxing",
    "technology explained",
    "best smartphones 2024",
    "AI technology 2024",
    "apple vs samsung 2024",
  ],
  "Entertainment": [
    "best entertainment youtube",
    "funny viral videos 2024",
    "comedy videos youtube",
    "reaction videos 2024",
    "roast videos youtube",
    "best youtube drama 2024",
  ],
  "Gaming": [
    "best gaming videos 2024",
    "minecraft gameplay",
    "GTA 5 funny moments",
    "gaming highlights 2024",
    "esports moments 2024",
    "game review 2024",
  ],
  "Lifestyle": [
    "lifestyle vlog 2024",
    "day in my life vlog",
    "morning routine youtube",
    "minimalism lifestyle vlog",
    "luxury lifestyle vlog",
    "college vlog 2024",
  ],
  "Travel": [
    "best travel vlog 2024",
    "solo travel vlog",
    "india travel vlog",
    "europe travel vlog",
    "budget travel 2024",
    "hidden places travel vlog",
  ],
  "Productivity": [
    "productivity tips youtube",
    "study with me vlog",
    "self improvement youtube",
    "morning routine productive",
    "how to be productive",
    "focus and work vlog",
  ],
  "Music": [
    "best music videos 2024",
    "official music video new",
    "bollywood songs 2024",
    "english songs music video",
    "live concert performance",
    "music reaction video",
  ],
  "Sports": [
    "best sports highlights 2024",
    "cricket best moments",
    "football goals 2024",
    "NBA highlights 2024",
    "sports documentary",
    "athlete training vlog",
  ],
  "Food": [
    "best food vlog 2024",
    "street food india",
    "cooking recipe youtube",
    "mukbang youtube",
    "restaurant review vlog",
    "food challenge youtube",
  ],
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
        boxShadow: "0 40px 100px rgba(0,0,0,0.9)",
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
                style={{ width: 36, height: 36, borderRadius: "50%", objectFit: "cover", border: "1px solid rgba(255,255,255,0.12)", flexShrink: 0 }} />
              <div style={{ minWidth: 0 }}>
                <h2 style={{ fontSize: 14, fontWeight: 700, color: "#fff", margin: "0 0 3px", lineHeight: 1.4, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {video.title}
                </h2>
                <p style={{ fontSize: 12, color: "rgba(255,255,255,0.38)", margin: 0 }}>
                  {video.channelName} • {formatViews(video.views)} views
                </p>
              </div>
            </div>
            <button onClick={onClose} style={{
              padding: "8px 20px", borderRadius: 100,
              background: "rgba(255,255,255,0.07)", color: "rgba(255,255,255,0.6)",
              fontSize: 12, fontWeight: 600, border: "1px solid rgba(255,255,255,0.1)",
              cursor: "pointer", transition: "all 0.2s ease", fontFamily: "inherit",
            }}
              onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.14)"; e.currentTarget.style.color = "#fff"; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.07)"; e.currentTarget.style.color = "rgba(255,255,255,0.6)"; }}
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
      <div style={{ width: "100%", paddingTop: "56.25%", borderRadius: 14, background: "rgba(255,255,255,0.05)", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.04), transparent)", animation: "shimmer 1.5s infinite" }} />
      </div>
      <div style={{ display: "flex", gap: 12 }}>
        <div style={{ width: 40, height: 40, borderRadius: "50%", background: "rgba(255,255,255,0.06)", flexShrink: 0 }} />
        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 8 }}>
          <div style={{ height: 14, borderRadius: 6, background: "rgba(255,255,255,0.06)", width: "85%" }} />
          <div style={{ height: 12, borderRadius: 6, background: "rgba(255,255,255,0.04)", width: "55%" }} />
        </div>
      </div>
    </div>
  );
}

function VideoCard({ video, onClick }) {
  const [hov, setHov] = useState(false);
  return (
    <div onClick={onClick} onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{ display: "flex", flexDirection: "column", gap: 12, cursor: "pointer" }}>
      <div style={{
        position: "relative", width: "100%", paddingTop: "56.25%",
        borderRadius: 14, overflow: "hidden", background: "rgba(0,0,0,0.5)",
        border: hov ? "1px solid rgba(255,255,255,0.15)" : "1px solid rgba(255,255,255,0.06)",
        transition: "all 0.3s ease",
        boxShadow: hov ? "0 16px 48px rgba(0,0,0,0.7)" : "0 4px 16px rgba(0,0,0,0.3)",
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
            background: "rgba(255,255,255,0.92)",
            display: "flex", alignItems: "center", justifyContent: "center",
            opacity: hov ? 1 : 0, transform: hov ? "scale(1)" : "scale(0.7)",
            transition: "all 0.25s cubic-bezier(0.16,1,0.3,1)",
            boxShadow: "0 4px 24px rgba(0,0,0,0.5)",
          }}>
            <div style={{ width: 0, height: 0, borderTop: "9px solid transparent", borderBottom: "9px solid transparent", borderLeft: "16px solid #111", marginLeft: 3 }} />
          </div>
        </div>
        <div style={{
          position: "absolute", bottom: 10, right: 10,
          background: "rgba(0,0,0,0.88)", backdropFilter: "blur(8px)",
          padding: "3px 8px", borderRadius: 6,
          fontSize: 12, fontWeight: 700, color: "#fff",
          border: "1px solid rgba(255,255,255,0.08)",
        }}>{video.duration}</div>
      </div>
      <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
        <img src={video.channelAvatar} alt={video.channelName}
          style={{ width: 38, height: 38, borderRadius: "50%", objectFit: "cover", border: "1px solid rgba(255,255,255,0.1)", flexShrink: 0, marginTop: 2 }} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <h3 style={{
            fontSize: 14, fontWeight: 700,
            color: hov ? "#fff" : "rgba(255,255,255,0.9)",
            margin: "0 0 5px", lineHeight: 1.45, letterSpacing: "-0.01em",
            display: "-webkit-box", WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical", overflow: "hidden",
            transition: "color 0.2s",
          }}>{video.title}</h3>
          <p style={{ fontSize: 13, color: "rgba(255,255,255,0.45)", margin: "0 0 3px", fontWeight: 500 }}>{video.channelName}</p>
          <p style={{ fontSize: 12, color: "rgba(255,255,255,0.28)", margin: 0 }}>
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
      <div style={{
        position: "relative",
        filter: focused
          ? "drop-shadow(0 8px 32px rgba(255,255,255,0.12))"
          : "drop-shadow(0 4px 16px rgba(0,0,0,0.5))",
        transition: "filter 0.3s ease",
      }}>
        <div style={{
          position: "absolute", inset: -1, borderRadius: 100,
          background: focused
            ? "linear-gradient(135deg, rgba(255,255,255,0.2), rgba(255,255,255,0.05), rgba(255,255,255,0.15))"
            : "linear-gradient(135deg, rgba(255,255,255,0.08), rgba(255,255,255,0.02), rgba(255,255,255,0.06))",
          transition: "background 0.3s ease", pointerEvents: "none",
        }} />
        <div style={{
          position: "relative", borderRadius: 100,
          background: focused ? "rgba(28,28,28,0.98)" : "rgba(20,20,20,0.97)",
          border: "1px solid " + (focused ? "rgba(255,255,255,0.18)" : "rgba(255,255,255,0.08)"),
          boxShadow: focused ? "inset 0 1px 0 rgba(255,255,255,0.08), 0 0 0 3px rgba(255,255,255,0.04)" : "inset 0 1px 0 rgba(255,255,255,0.04)",
          transition: "all 0.3s ease", display: "flex", alignItems: "center",
        }}>
          <div style={{ paddingLeft: 20, paddingRight: 4, display: "flex", alignItems: "center", flexShrink: 0 }}>
            <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
              style={{ color: focused ? "rgba(255,255,255,0.6)" : "rgba(255,255,255,0.25)", transition: "color 0.3s" }}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <input type="text" value={value} onChange={onChange}
            onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
            placeholder="Search videos, channels, topics..."
            style={{ flex: 1, padding: "14px 8px", background: "none", border: "none", outline: "none", color: "#fff", fontSize: 15, fontFamily: "inherit" }} />
          <button type="submit" style={{
            margin: "5px 5px 5px 0", padding: "8px 20px", borderRadius: 100,
            background: focused ? "rgba(255,255,255,0.12)" : "rgba(255,255,255,0.06)",
            border: "1px solid " + (focused ? "rgba(255,255,255,0.15)" : "rgba(255,255,255,0.06)"),
            color: focused ? "rgba(255,255,255,0.9)" : "rgba(255,255,255,0.35)",
            fontSize: 12, fontWeight: 600, cursor: "pointer", fontFamily: "inherit",
            flexShrink: 0, transition: "all 0.2s ease",
          }}
            onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.18)"; e.currentTarget.style.color = "#fff"; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = focused ? "rgba(255,255,255,0.12)" : "rgba(255,255,255,0.06)"; e.currentTarget.style.color = focused ? "rgba(255,255,255,0.9)" : "rgba(255,255,255,0.35)"; }}
          >Search</button>
        </div>
      </div>
    </form>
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
  const [showIntro, setShowIntro]           = useState(true);
  const [nextPageToken, setNextPageToken]   = useState("");
  const [loadingMore, setLoadingMore]       = useState(false);
  const [queryIndex, setQueryIndex]         = useState(0);
  const [sidebarVisible, setSidebarVisible] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setShowIntro(false), 2000);
    return () => clearTimeout(t);
  }, []);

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
        // KEY FIX: only fetch medium/long videos — no shorts
        videoDuration: "medium",
        videoEmbeddable: "true",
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

  // Auto infinite scroll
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
    <div style={{ minHeight: "100vh", background: "#0d0d0d", color: "#fff", overflowX: "hidden", fontFamily: "'Inter', system-ui, sans-serif" }}>

      {/* Background */}
      <div style={{ position: "fixed", inset: 0, zIndex: 0, overflow: "hidden", pointerEvents: "none" }}>
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(160deg, #0a0a0a 0%, #111 50%, #0d0d0d 100%)" }} />
        <div style={{ position: "absolute", top: "-20%", left: "20%", width: "60vw", height: "60vw", background: "radial-gradient(ellipse, rgba(255,255,255,0.015), transparent 70%)", borderRadius: "50%", filter: "blur(80px)" }} />
        <div style={{ position: "absolute", bottom: "10%", right: "10%", width: "40vw", height: "40vw", background: "radial-gradient(ellipse, rgba(255,255,255,0.01), transparent 70%)", borderRadius: "50%", filter: "blur(100px)" }} />
      </div>

      {/* Intro */}
      <div style={{
        position: "fixed", inset: 0, zIndex: 200,
        display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
        background: "rgba(0,0,0,0.6)", backdropFilter: "blur(14px)",
        transition: "opacity 1.2s ease, transform 1.2s ease",
        opacity: showIntro ? 1 : 0, transform: showIntro ? "scale(1)" : "scale(1.1)",
        pointerEvents: showIntro ? "auto" : "none",
      }}>
        <h1 style={{ fontSize: "clamp(60px,12vw,120px)", fontWeight: 900, letterSpacing: "-0.05em", background: "linear-gradient(180deg,#fff 0%,#888 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text", margin: 0 }}>
          Vlogs
        </h1>
        <p style={{ color: "rgba(255,255,255,0.4)", letterSpacing: "0.4em", fontSize: 11, textTransform: "uppercase", marginTop: 18 }}>
          Long Form Content
        </p>
      </div>

      {/* Sidebar trigger */}
      <div onMouseEnter={() => setSidebarVisible(true)}
        style={{ position: "fixed", left: 0, top: 0, bottom: 0, width: 18, zIndex: 101 }} />

      {/* Sidebar */}
      <aside
        onMouseEnter={() => setSidebarVisible(true)}
        onMouseLeave={() => setSidebarVisible(false)}
        style={{
          position: "fixed", left: 0, top: 0, bottom: 0, width: 72,
          display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "space-between",
          padding: "32px 0",
          background: "rgba(13,13,13,0.97)", backdropFilter: "blur(24px)",
          borderRight: "1px solid rgba(255,255,255,0.07)",
          borderRadius: "0 20px 20px 0",
          zIndex: 100, boxShadow: "4px 0 30px rgba(0,0,0,0.6)",
          transition: "transform 0.35s cubic-bezier(0.16,1,0.3,1), opacity 0.35s ease",
          transform: sidebarVisible ? "translateX(0)" : "translateX(-100%)",
          opacity: sidebarVisible ? 1 : 0,
        }}
      >
        <div onClick={() => navigate("/home")}
          style={{ width: 38, height: 38, background: "#fff", borderRadius: 11, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 900, fontStyle: "italic", fontSize: 17, color: "#111", cursor: "pointer", transition: "transform 0.2s", boxShadow: "0 0 0 1px rgba(255,255,255,0.15)" }}
          onMouseEnter={(e) => { e.currentTarget.style.transform = "scale(1.1)"; }}
          onMouseLeave={(e) => { e.currentTarget.style.transform = "scale(1)"; }}
        >Z</div>

        <div style={{ display: "flex", flexDirection: "column", gap: 28, alignItems: "center" }}>
          {[
            { path: "/home",  d: "M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" },
            { path: "/reels", d: "M21 12a9 9 0 11-18 0 9 9 0 0118 0zM15.91 11.672a.375.375 0 010 .656l-5.603 3.113a.375.375 0 01-.557-.328V8.887c0-.286.307-.466.557-.327l5.603 3.112z" },
            { path: "/chat",  d: "M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" },
            { path: "/music", d: "M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" },
          ].map(item => (
            <svg key={item.path} onClick={() => navigate(item.path)}
              style={{ width: 22, height: 22, cursor: "pointer", color: "rgba(255,255,255,0.35)", transition: "all 0.2s ease" }}
              fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}
              onMouseEnter={(e) => { e.currentTarget.style.color = "#fff"; e.currentTarget.style.transform = "scale(1.2)"; }}
              onMouseLeave={(e) => { e.currentTarget.style.color = "rgba(255,255,255,0.35)"; e.currentTarget.style.transform = "scale(1)"; }}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d={item.d} />
            </svg>
          ))}
        </div>

        <img src="https://i.pravatar.cc/150?u=me" onClick={() => navigate("/profile")} alt="Profile"
          style={{ width: 36, height: 36, borderRadius: "50%", objectFit: "cover", border: "2px solid rgba(255,255,255,0.15)", cursor: "pointer", transition: "border-color 0.2s" }}
          onMouseEnter={(e) => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.5)"; }}
          onMouseLeave={(e) => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.15)"; }}
        />
      </aside>

      {/* Main */}
      <div style={{
        position: "relative", zIndex: 1,
        opacity: showIntro ? 0 : 1, filter: showIntro ? "blur(8px)" : "none",
        transition: "opacity 1.5s ease, filter 1.5s ease", minHeight: "100vh",
      }}>
        {/* Sticky header */}
        <div style={{
          position: "sticky", top: 0, zIndex: 50,
          padding: "20px 24px 16px",
          background: "linear-gradient(180deg, rgba(13,13,13,0.98) 0%, rgba(13,13,13,0.92) 80%, transparent 100%)",
          backdropFilter: "blur(20px)",
          borderBottom: "1px solid rgba(255,255,255,0.04)",
        }}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16, marginBottom: 16 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ width: 1, height: 20, background: "rgba(255,255,255,0.08)" }} />
              <span style={{ fontSize: 11, fontWeight: 600, letterSpacing: "0.2em", color: "rgba(255,255,255,0.3)", textTransform: "uppercase" }}>Zynk Vlogs</span>
              <div style={{ width: 1, height: 20, background: "rgba(255,255,255,0.08)" }} />
            </div>
            <SearchBar value={searchInput} onChange={(e) => setSearchInput(e.target.value)} onSubmit={handleSearch} />
          </div>

          <div style={{ display: "flex", justifyContent: "center" }}>
            <div style={{ display: "flex", gap: 7, overflowX: "auto", paddingBottom: 4, scrollbarWidth: "none" }}>
              {CATEGORIES.map((cat, i) => (
                <button key={cat} onClick={() => { setActiveCategory(i); setSearchQuery(""); setSearchInput(""); }}
                  style={{
                    whiteSpace: "nowrap", padding: "7px 18px", borderRadius: 100,
                    fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: "inherit",
                    transition: "all 0.2s ease",
                    border: activeCategory === i ? "1px solid rgba(255,255,255,0.25)" : "1px solid rgba(255,255,255,0.08)",
                    background: activeCategory === i ? "rgba(255,255,255,0.15)" : "rgba(255,255,255,0.04)",
                    color: activeCategory === i ? "#fff" : "rgba(255,255,255,0.4)",
                    boxShadow: activeCategory === i ? "inset 0 1px 0 rgba(255,255,255,0.1)" : "none",
                  }}
                  onMouseEnter={(e) => { if (activeCategory !== i) { e.currentTarget.style.background = "rgba(255,255,255,0.09)"; e.currentTarget.style.color = "#fff"; } }}
                  onMouseLeave={(e) => { if (activeCategory !== i) { e.currentTarget.style.background = "rgba(255,255,255,0.04)"; e.currentTarget.style.color = "rgba(255,255,255,0.4)"; } }}
                >{cat}</button>
              ))}
            </div>
          </div>
        </div>

        <main style={{ padding: "24px 24px 80px" }}>
          {searchQuery && (
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 24 }}>
              <h2 style={{ fontSize: 17, fontWeight: 700, letterSpacing: "-0.03em", margin: 0 }}>
                Results for <span style={{ color: "rgba(255,255,255,0.55)" }}>"{searchQuery}"</span>
              </h2>
              <button onClick={() => { setSearchQuery(""); setSearchInput(""); }}
                style={{ padding: "4px 14px", borderRadius: 100, background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.5)", fontSize: 12, cursor: "pointer", fontFamily: "inherit" }}>
                Clear
              </button>
            </div>
          )}

          {error && (
            <div style={{ textAlign: "center", padding: "20px", marginBottom: 24, background: "rgba(239,68,68,0.06)", border: "1px solid rgba(239,68,68,0.15)", borderRadius: 14 }}>
              <p style={{ color: "rgba(239,68,68,0.8)", fontSize: 13, margin: "0 0 10px" }}>
                {error.includes("quota")
                  ? "Daily API quota reached. Showing cached results. Full access resets at midnight Pacific Time."
                  : error}
              </p>
              {!error.includes("quota") && (
                <button onClick={() => fetchVideos(activeCategory, "", false, queryIndex)}
                  style={{ padding: "8px 20px", borderRadius: 100, background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.15)", color: "#fff", fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>
                  Try again
                </button>
              )}
            </div>
          )}

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(380px, 1fr))", gap: "36px 28px" }}>
            {loading
              ? Array.from({ length: 8 }).map((_, i) => <VideoSkeleton key={i} />)
              : videos.map(video => (
                <VideoCard key={video.id} video={video} onClick={() => setSelectedVideo(video)} />
              ))
            }
            {loadingMore && Array.from({ length: 4 }).map((_, i) => <VideoSkeleton key={"m" + i} />)}
          </div>

          {/* Infinite scroll sentinel */}
          <div ref={bottomRef} style={{ height: 60, marginTop: 20 }} />

          {!loading && !loadingMore && videos.length > 0 && (
            <div style={{ textAlign: "center", marginTop: 8 }}>
              <button onClick={handleLoadMore}
                style={{
                  padding: "13px 44px", borderRadius: 100,
                  background: "rgba(255,255,255,0.07)",
                  border: "1px solid rgba(255,255,255,0.12)",
                  color: "rgba(255,255,255,0.75)",
                  fontSize: 13, fontWeight: 600, cursor: "pointer",
                  fontFamily: "inherit", transition: "all 0.2s ease",
                }}
                onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.12)"; e.currentTarget.style.color = "#fff"; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.07)"; e.currentTarget.style.color = "rgba(255,255,255,0.75)"; }}
              >
                Load more videos
              </button>
            </div>
          )}
        </main>
      </div>

      {selectedVideo && <VideoModal video={selectedVideo} onClose={() => setSelectedVideo(null)} />}

      <style>{`
        input::placeholder { color: rgba(255,255,255,0.2); }
        ::-webkit-scrollbar { display: none; }
        @keyframes shimmer { 0%{transform:translateX(-100%)} 100%{transform:translateX(100%)} }
        @keyframes fadeIn { from{opacity:0} to{opacity:1} }
        @keyframes slideUp { from{opacity:0;transform:translateY(28px)} to{opacity:1;transform:translateY(0)} }
        * { box-sizing: border-box; }
      `}</style>
    </div>
  );
}