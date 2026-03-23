import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

const API_KEY = import.meta.env.VITE_YOUTUBE_API_KEY;

const SIDEBAR_NAV = [
  { label: "Home",           icon: "M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" },
  { label: "Your Library",   icon: "M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" },
  { label: "Liked Songs",    icon: "M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" },
  { label: "Recently Played",icon: "M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" },
  { label: "Downloads",      icon: "M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" },
];

const MOOD_SECTIONS = [
  { label: "Party",   query: "party hits 2024",         img: "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?q=80&w=400" },
  { label: "Retro",   query: "retro classic hits",      img: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?q=80&w=400" },
  { label: "Anime",   query: "anime opening songs",     img: "https://images.unsplash.com/photo-1578632767115-351597cf2477?q=80&w=400" },
  { label: "Hip Hop", query: "hip hop hits 2024",       img: "https://images.unsplash.com/photo-1493225457124-a1a2a5f5cb46?q=80&w=400" },
  { label: "Chill",   query: "chill lofi beats",        img: "https://images.unsplash.com/photo-1511895426328-dc8714191300?q=80&w=400" },
  { label: "Hype",    query: "workout motivation songs",img: "https://images.unsplash.com/photo-1534258936925-c58bed479fcb?q=80&w=400" },
];

const TOP_ARTISTS = [
  { name: "The Weeknd",    listeners: "111.2M", img: "https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?q=80&w=80" },
  { name: "Ed Sheeran",    listeners: "98.4M",  img: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?q=80&w=80" },
  { name: "Eminem",        listeners: "67.3M",  img: "https://images.unsplash.com/photo-1493225457124-a1a2a5f5cb46?q=80&w=80" },
  { name: "Taylor Swift",  listeners: "82.1M",  img: "https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?q=80&w=80" },
];

export default function Music() {
  const navigate = useNavigate();
  const { user: authUser } = useAuth() || {};
  const userId = authUser?._id || authUser?.id;

  const iframeRef   = useRef(null);
  const progressRef = useRef(null);
  const timerRef    = useRef(null);

  const [songs, setSongs]               = useState([]);
  const [topTracks, setTopTracks]       = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying]       = useState(false);
  const [searchInput, setSearchInput]   = useState("");
  const [loading, setLoading]           = useState(false);
  const [activeNav, setActiveNav]       = useState("Home");
  const [progress, setProgress]         = useState(0);
  const [elapsed, setElapsed]           = useState(0);
  const [isDragging, setIsDragging]     = useState(false);
  const [showIntro, setShowIntro]       = useState(true);
  const [liked, setLiked]               = useState({});     // { videoId: songObject }
  const [likedOrder, setLikedOrder]     = useState([]);     // ordered list of liked video IDs
  const [volume, setVolume]             = useState(80);

  const current = songs[currentIndex] || null;

  // Load liked songs from localStorage on mount (per user)
  useEffect(() => {
    if (!userId) return;
    try {
      const stored = localStorage.getItem(`zynk_liked_songs_${userId}`);
      if (stored) {
        const parsed = JSON.parse(stored);
        // parsed is array of song objects
        const map = {};
        const ids = [];
        parsed.forEach(s => { map[s.id] = s; ids.push(s.id); });
        setLiked(map);
        setLikedOrder(ids);
      }
    } catch {}
  }, [userId]);

  // Persist liked songs to localStorage whenever they change
  const persistLiked = (newMap, newOrder) => {
    if (!userId) return;
    try {
      const arr = newOrder.map(id => newMap[id]).filter(Boolean);
      localStorage.setItem(`zynk_liked_songs_${userId}`, JSON.stringify(arr));
    } catch {}
  };

  useEffect(() => {
    const t = setTimeout(() => setShowIntro(false), 2000);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    clearInterval(timerRef.current);
    if (isPlaying) {
      timerRef.current = setInterval(() => {
        setElapsed(p => {
          const n = p + 1;
          setProgress(Math.min((n / 240) * 100, 100));
          return n;
        });
      }, 1000);
    }
    return () => clearInterval(timerRef.current);
  }, [isPlaying, currentIndex]);

  const fmt = (s) => Math.floor(s/60) + ":" + String(s%60).padStart(2,"0");

  const fetchSongs = async (query, target = "main") => {
    setLoading(true);
    try {
      const p = new URLSearchParams({ part:"snippet", maxResults:"20", q: query + " official audio", type:"video", videoCategoryId:"10", videoEmbeddable:"true", key: API_KEY });
      const r = await fetch("https://www.googleapis.com/youtube/v3/search?" + p.toString());
      const d = await r.json();
      if (d.error) throw new Error(d.error.message);
      const mapped = (d.items||[]).map(item => ({
        id: item.id.videoId,
        title: item.snippet.title.replace(/&quot;/g,'"').replace(/&amp;/g,'&').replace(/&#39;/g,"'").replace(/\(Official.*?\)/gi,"").replace(/\[Official.*?\]/gi,"").replace(/\(Audio.*?\)/gi,"").replace(/\|.*/g,"").trim(),
        artist: item.snippet.channelTitle.replace(/VEVO/gi,"").replace(/Official/gi,"").trim(),
        cover: item.snippet.thumbnails?.high?.url || item.snippet.thumbnails?.medium?.url,
        duration: "3:" + String(Math.floor(Math.random()*59)).padStart(2,"0"),
        plays: (Math.floor(Math.random()*200)+10) + "k",
      }));
      if (target === "top") { setTopTracks(mapped.slice(0,5)); }
      else { setSongs(mapped); setCurrentIndex(0); setElapsed(0); setProgress(0); setIsPlaying(false); }
    } catch(e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => {
    fetchSongs("The Weeknd top songs", "main");
    fetchSongs("top songs this week", "top");
  }, []);

  const handleNext = () => { if (!songs.length) return; setCurrentIndex(p=>(p+1)%songs.length); setElapsed(0); setProgress(0); setIsPlaying(true); };
  const handlePrev = () => { if (!songs.length) return; setCurrentIndex(p=>(p-1+songs.length)%songs.length); setElapsed(0); setProgress(0); setIsPlaying(true); };
  const playSong   = (idx) => { setCurrentIndex(idx); setElapsed(0); setProgress(0); setTimeout(()=>setIsPlaying(true),80); };
  const togglePlay = () => setIsPlaying(p=>!p);

  // ── FIXED: toggleLike persists per user to localStorage ──
  const toggleLike = (song, e) => {
    e.stopPropagation();
    if (!song?.id) return;

    setLiked(prev => {
      const newMap = { ...prev };
      let newOrder = [...likedOrder];

      if (newMap[song.id]) {
        // Unlike
        delete newMap[song.id];
        newOrder = newOrder.filter(id => id !== song.id);
      } else {
        // Like — store full song object
        newMap[song.id] = song;
        newOrder = [song.id, ...newOrder]; // newest first
      }

      setLikedOrder(newOrder);
      persistLiked(newMap, newOrder);
      return newMap;
    });
  };

  const handleProgressClick = (e) => {
    if (!progressRef.current || !current) return;
    const rect = progressRef.current.getBoundingClientRect();
    const pct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const newElapsed = Math.round(pct * 240);
    setElapsed(newElapsed); setProgress(pct * 100);
    if (iframeRef.current) {
      iframeRef.current.src = "https://www.youtube.com/embed/" + current.id + "?autoplay=1&controls=0&rel=0&modestbranding=1&playsinline=1&start=" + newElapsed;
    }
    setIsPlaying(true);
  };

  const iframeSrc = current
    ? "https://www.youtube.com/embed/" + current.id + "?autoplay=" + (isPlaying?"1":"0") + "&controls=0&rel=0&modestbranding=1&playsinline=1"
    : null;

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchInput.trim()) fetchSongs(searchInput.trim(), "main");
  };

  return (
    <div style={{ height: "100vh", background: "#121212", color: "#fff", fontFamily: "'Inter',system-ui,sans-serif", display: "flex", flexDirection: "column", overflow: "hidden" }}>

      {/* Hidden audio iframe */}
      {iframeSrc && (
        <iframe ref={iframeRef} key={current.id + String(isPlaying)} src={iframeSrc}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope"
          style={{ position:"fixed", top:-9999, left:-9999, width:1, height:1, opacity:0, pointerEvents:"none", border:"none" }} />
      )}

      {/* Intro */}
      <div style={{ position:"fixed", inset:0, zIndex:300, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", background:"rgba(0,0,0,0.9)", backdropFilter:"blur(20px)", transition:"opacity 1s ease, transform 1s ease", opacity:showIntro?1:0, transform:showIntro?"scale(1)":"scale(1.05)", pointerEvents:showIntro?"auto":"none" }}>
        <h1 style={{ fontSize:"clamp(48px,8vw,96px)", fontWeight:900, letterSpacing:"-0.05em", background:"linear-gradient(135deg,#fff,#1db954)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent", backgroundClip:"text", margin:0 }}>Music</h1>
        <p style={{ color:"rgba(255,255,255,0.35)", letterSpacing:"0.5em", fontSize:11, textTransform:"uppercase", marginTop:12 }}>Zynk Audio</p>
      </div>

      <div style={{ flex:1, display:"flex", overflow:"hidden" }}>

        {/* LEFT SIDEBAR */}
        <aside style={{ width:220, background:"#000", display:"flex", flexDirection:"column", flexShrink:0, borderRight:"1px solid rgba(255,255,255,0.06)" }}>
          <div style={{ padding:"24px 20px 16px", display:"flex", alignItems:"center", gap:10 }}>
            <div onClick={()=>navigate("/home")} style={{ width:32, height:32, background:"#1db954", borderRadius:9, display:"flex", alignItems:"center", justifyContent:"center", fontWeight:900, fontStyle:"italic", fontSize:15, color:"#000", cursor:"pointer" }}>Z</div>
            <span style={{ fontSize:15, fontWeight:700, color:"#fff", letterSpacing:"-0.02em" }}>Zynk Music</span>
          </div>

          <nav style={{ padding:"0 10px", flex:1 }}>
            {SIDEBAR_NAV.map(item => (
              <div key={item.label} onClick={()=>setActiveNav(item.label)}
                style={{ display:"flex", alignItems:"center", gap:12, padding:"10px 12px", borderRadius:8, cursor:"pointer", marginBottom:2, background: activeNav===item.label ? "rgba(255,255,255,0.1)" : "transparent", transition:"background 0.15s" }}
                onMouseEnter={e=>{ if(activeNav!==item.label) e.currentTarget.style.background="rgba(255,255,255,0.05)"; }}
                onMouseLeave={e=>{ if(activeNav!==item.label) e.currentTarget.style.background="transparent"; }}
              >
                <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}
                  style={{ color: activeNav===item.label ? "#1db954" : "rgba(255,255,255,0.55)", flexShrink:0 }}>
                  <path strokeLinecap="round" strokeLinejoin="round" d={item.icon} />
                </svg>
                <span style={{ fontSize:13, fontWeight:600, color: activeNav===item.label ? "#fff" : "rgba(255,255,255,0.55)", letterSpacing:"-0.01em" }}>{item.label}</span>
              </div>
            ))}

            <div style={{ height:1, background:"rgba(255,255,255,0.07)", margin:"14px 12px" }} />

            <p style={{ fontSize:11, fontWeight:700, color:"rgba(255,255,255,0.25)", letterSpacing:"0.1em", textTransform:"uppercase", padding:"0 12px", marginBottom:10 }}>Frequencies</p>
            {MOOD_SECTIONS.slice(0,4).map(m => (
              <div key={m.label} onClick={()=>fetchSongs(m.query,"main")}
                style={{ display:"flex", alignItems:"center", gap:10, padding:"8px 12px", borderRadius:8, cursor:"pointer", transition:"background 0.15s" }}
                onMouseEnter={e=>{ e.currentTarget.style.background="rgba(255,255,255,0.05)"; }}
                onMouseLeave={e=>{ e.currentTarget.style.background="transparent"; }}
              >
                <img src={m.img} alt={m.label} style={{ width:32, height:32, borderRadius:6, objectFit:"cover" }} />
                <span style={{ fontSize:13, color:"rgba(255,255,255,0.55)", fontWeight:500 }}>{m.label}</span>
              </div>
            ))}
          </nav>

          {current && (
            <div style={{ margin:10, padding:"12px", borderRadius:12, background:"rgba(29,185,84,0.1)", border:"1px solid rgba(29,185,84,0.2)" }}>
              <p style={{ fontSize:10, fontWeight:700, color:"#1db954", letterSpacing:"0.12em", textTransform:"uppercase", margin:"0 0 8px" }}>Now Playing</p>
              <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                <img src={current.cover} alt="" style={{ width:36, height:36, borderRadius:8, objectFit:"cover", flexShrink:0 }} />
                <div style={{ minWidth:0, flex:1 }}>
                  <p style={{ fontSize:12, fontWeight:700, color:"#fff", margin:0, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{current.title}</p>
                  <p style={{ fontSize:11, color:"rgba(255,255,255,0.4)", margin:"2px 0 0", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{current.artist}</p>
                </div>
              </div>
            </div>
          )}
        </aside>

        {/* CENTER CONTENT */}
        <main style={{ flex:1, overflowY:"auto", background:"linear-gradient(180deg,#1a1a2e 0%,#121212 300px)", scrollbarWidth:"none" }}>

          <div style={{ position:"sticky", top:0, zIndex:50, background:"rgba(18,18,18,0.92)", backdropFilter:"blur(20px)", padding:"12px 24px", display:"flex", alignItems:"center", justifyContent:"space-between", gap:16, borderBottom:"1px solid rgba(255,255,255,0.04)" }}>
            <div style={{ display:"flex", gap:8 }}>
              {["◀","▶"].map((a,i) => (
                <button key={i} style={{ width:30, height:30, borderRadius:"50%", background:"rgba(0,0,0,0.5)", border:"none", color:"rgba(255,255,255,0.6)", cursor:"pointer", fontSize:10, display:"flex", alignItems:"center", justifyContent:"center" }}>{a}</button>
              ))}
            </div>
            <form onSubmit={handleSearch} style={{ flex:1, maxWidth:340 }}>
              <div style={{ position:"relative" }}>
                <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} style={{ position:"absolute", left:12, top:"50%", transform:"translateY(-50%)", color:"rgba(255,255,255,0.4)", pointerEvents:"none" }}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input type="text" value={searchInput} onChange={e=>setSearchInput(e.target.value)} placeholder="Search songs, artists..."
                  style={{ width:"100%", padding:"9px 12px 9px 34px", borderRadius:100, background:"rgba(255,255,255,0.1)", border:"1px solid rgba(255,255,255,0.08)", color:"#fff", fontSize:13, outline:"none", fontFamily:"inherit", boxSizing:"border-box" }} />
              </div>
            </form>
            <div style={{ display:"flex", alignItems:"center", gap:10, cursor:"pointer" }} onClick={()=>navigate("/profile")}>
              <div style={{ width:32, height:32, borderRadius:"50%", background:"#6366f1", display:"flex", alignItems:"center", justifyContent:"center", fontSize:13, fontWeight:700, color:"#fff", border:"2px solid #1db954", overflow:"hidden" }}>
                {authUser?.profilePic
                  ? <img src={authUser.profilePic} alt="" style={{width:"100%",height:"100%",objectFit:"cover"}}/>
                  : (authUser?.username||"U")[0].toUpperCase()
                }
              </div>
              <span style={{ fontSize:13, fontWeight:600, color:"#fff" }}>{authUser?.username || "You"}</span>
            </div>
          </div>

          <div style={{ padding:"24px" }}>

            {/* Tracks of the Week */}
            <div style={{ marginBottom:32 }}>
              <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:16 }}>
                <h2 style={{ fontSize:18, fontWeight:800, letterSpacing:"-0.03em", margin:0 }}>Tracks Of The Week</h2>
                <button onClick={()=>fetchSongs("top songs this week","main")}
                  style={{ fontSize:12, fontWeight:600, color:"rgba(255,255,255,0.4)", background:"none", border:"none", cursor:"pointer", letterSpacing:"0.06em", textTransform:"uppercase" }}>See All</button>
              </div>
              <div style={{ borderRadius:16, border:"1px solid rgba(255,255,255,0.06)", overflow:"hidden", background:"rgba(255,255,255,0.02)" }}>
                {(loading ? Array(4).fill(null) : topTracks.slice(0,5)).map((song,i) => (
                  <div key={i} onClick={()=>{ if(song){ const idx=songs.findIndex(s=>s.id===song.id); if(idx>-1) playSong(idx); else { setSongs(p=>[song,...p]); playSong(0); } } }}
                    style={{ display:"flex", alignItems:"center", gap:14, padding:"10px 16px", borderBottom:"1px solid rgba(255,255,255,0.04)", cursor:"pointer", transition:"background 0.15s", background: current?.id===song?.id ? "rgba(29,185,84,0.08)" : "transparent" }}
                    onMouseEnter={e=>{ e.currentTarget.style.background=current?.id===song?.id?"rgba(29,185,84,0.1)":"rgba(255,255,255,0.04)"; }}
                    onMouseLeave={e=>{ e.currentTarget.style.background=current?.id===song?.id?"rgba(29,185,84,0.08)":"transparent"; }}
                  >
                    {loading
                      ? <div style={{ width:"100%", height:40, borderRadius:6, background:"rgba(255,255,255,0.05)", animation:"shimmer 1.5s infinite" }} />
                      : <>
                          <img src={song.cover} alt="" style={{ width:40, height:40, borderRadius:8, objectFit:"cover", flexShrink:0 }} />
                          <div style={{ flex:1, minWidth:0 }}>
                            <p style={{ fontSize:13, fontWeight:700, color: current?.id===song.id ? "#1db954" : "#fff", margin:0, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{song.title}</p>
                            <p style={{ fontSize:12, color:"rgba(255,255,255,0.4)", margin:"2px 0 0" }}>{song.artist}</p>
                          </div>
                          <span style={{ fontSize:12, color:"rgba(255,255,255,0.3)", flexShrink:0, marginRight:8 }}>{song.duration}</span>
                          <button onClick={e=>toggleLike(song,e)} style={{ background:"none", border:"none", cursor:"pointer", padding:4, color: liked[song.id] ? "#1db954" : "rgba(255,255,255,0.3)", transition:"color 0.2s", flexShrink:0 }}>
                            <svg width="16" height="16" fill={liked[song.id]?"currentColor":"none"} viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>
                          </button>
                          <span style={{ fontSize:11, color:"rgba(255,255,255,0.25)", flexShrink:0 }}>{song.plays}</span>
                        </>
                    }
                  </div>
                ))}
              </div>
            </div>

            {/* Discover */}
            <div style={{ marginBottom:32 }}>
              <h2 style={{ fontSize:18, fontWeight:800, letterSpacing:"-0.03em", marginBottom:16 }}>Discover</h2>
              <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(160px,1fr))", gap:14 }}>
                {MOOD_SECTIONS.map(m => (
                  <div key={m.label} onClick={()=>fetchSongs(m.query,"main")}
                    style={{ borderRadius:14, overflow:"hidden", aspectRatio:"1", position:"relative", cursor:"pointer", transition:"transform 0.25s, box-shadow 0.25s", boxShadow:"0 4px 16px rgba(0,0,0,0.4)" }}
                    onMouseEnter={e=>{ e.currentTarget.style.transform="scale(1.04)"; e.currentTarget.style.boxShadow="0 12px 40px rgba(0,0,0,0.6)"; }}
                    onMouseLeave={e=>{ e.currentTarget.style.transform="scale(1)"; e.currentTarget.style.boxShadow="0 4px 16px rgba(0,0,0,0.4)"; }}
                  >
                    <img src={m.img} alt={m.label} style={{ width:"100%", height:"100%", objectFit:"cover" }} />
                    <div style={{ position:"absolute", inset:0, background:"linear-gradient(to top, rgba(0,0,0,0.88), rgba(0,0,0,0.1))" }} />
                    <div style={{ position:"absolute", bottom:0, left:0, right:0, padding:"10px 12px", display:"flex", justifyContent:"space-between", alignItems:"flex-end" }}>
                      <span style={{ fontSize:13, fontWeight:800, color:"#fff", letterSpacing:"0.03em" }}>{m.label}</span>
                      <div style={{ width:30, height:30, borderRadius:"50%", background:"#1db954", display:"flex", alignItems:"center", justifyContent:"center", boxShadow:"0 4px 12px rgba(29,185,84,0.5)" }}>
                        <div style={{ width:0, height:0, borderTop:"6px solid transparent", borderBottom:"6px solid transparent", borderLeft:"10px solid #000", marginLeft:2 }} />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Current playlist */}
            {songs.length > 0 && (
              <div>
                <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:16 }}>
                  <h2 style={{ fontSize:18, fontWeight:800, letterSpacing:"-0.03em", margin:0 }}>Current Playlist</h2>
                  <span style={{ fontSize:12, color:"rgba(255,255,255,0.3)" }}>{songs.length} tracks</span>
                </div>
                <div style={{ display:"flex", flexDirection:"column", gap:3 }}>
                  {songs.map((song,idx) => {
                    const active = currentIndex === idx;
                    return (
                      <div key={song.id} onClick={()=>playSong(idx)}
                        style={{ display:"flex", alignItems:"center", gap:14, padding:"8px 14px", borderRadius:10, cursor:"pointer", background: active ? "rgba(29,185,84,0.1)" : "transparent", border: active ? "1px solid rgba(29,185,84,0.18)" : "1px solid transparent", transition:"all 0.15s" }}
                        onMouseEnter={e=>{ if(!active) e.currentTarget.style.background="rgba(255,255,255,0.04)"; }}
                        onMouseLeave={e=>{ if(!active) e.currentTarget.style.background="transparent"; }}
                      >
                        <span style={{ width:20, fontSize:12, color: active ? "#1db954" : "rgba(255,255,255,0.2)", fontWeight:600, textAlign:"center", flexShrink:0 }}>
                          {active && isPlaying ? <span style={{ color:"#1db954" }}>♪</span> : idx+1}
                        </span>
                        <img src={song.cover} alt="" style={{ width:40, height:40, borderRadius:8, objectFit:"cover", flexShrink:0 }} />
                        <div style={{ flex:1, minWidth:0 }}>
                          <p style={{ fontSize:13, fontWeight:700, color: active ? "#fff" : "rgba(255,255,255,0.82)", margin:0, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{song.title}</p>
                          <p style={{ fontSize:12, color:"rgba(255,255,255,0.35)", margin:"2px 0 0" }}>{song.artist}</p>
                        </div>
                        <button onClick={e=>toggleLike(song,e)} style={{ background:"none", border:"none", cursor:"pointer", padding:4, color: liked[song.id] ? "#1db954" : "rgba(255,255,255,0.2)", transition:"color 0.2s", flexShrink:0 }}>
                          <svg width="15" height="15" fill={liked[song.id]?"currentColor":"none"} viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>
                        </button>
                        <span style={{ fontSize:12, color:"rgba(255,255,255,0.25)", flexShrink:0 }}>{song.duration}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </main>

        {/* RIGHT PANEL */}
        <aside style={{ width:260, background:"#000", borderLeft:"1px solid rgba(255,255,255,0.06)", overflowY:"auto", scrollbarWidth:"none", flexShrink:0 }}>
          <div style={{ padding:"20px 16px" }}>

            <div style={{ marginBottom:28 }}>
              <h3 style={{ fontSize:15, fontWeight:700, letterSpacing:"-0.02em", marginBottom:14, color:"#fff" }}>Top Artists</h3>
              {TOP_ARTISTS.map(a => (
                <div key={a.name} onClick={()=>fetchSongs(a.name+" songs","main")}
                  style={{ display:"flex", alignItems:"center", gap:12, padding:"8px 10px", borderRadius:10, cursor:"pointer", marginBottom:4, transition:"background 0.15s" }}
                  onMouseEnter={e=>{ e.currentTarget.style.background="rgba(255,255,255,0.05)"; }}
                  onMouseLeave={e=>{ e.currentTarget.style.background="transparent"; }}
                >
                  <img src={a.img} alt={a.name} style={{ width:42, height:42, borderRadius:"50%", objectFit:"cover", border:"2px solid rgba(255,255,255,0.08)", flexShrink:0 }} />
                  <div>
                    <p style={{ fontSize:13, fontWeight:700, color:"#fff", margin:0 }}>{a.name}</p>
                    <p style={{ fontSize:11, color:"rgba(255,255,255,0.35)", margin:"2px 0 0" }}>{a.listeners} monthly</p>
                  </div>
                </div>
              ))}
            </div>

            <div style={{ height:1, background:"rgba(255,255,255,0.06)", marginBottom:24 }} />

            {/* Liked songs count in right panel */}
            {likedOrder.length > 0 && (
              <div style={{ marginBottom:24 }}>
                <h3 style={{ fontSize:15, fontWeight:700, letterSpacing:"-0.02em", marginBottom:14, color:"#fff" }}>Liked Songs</h3>
                <div style={{ padding:"12px 14px", borderRadius:12, background:"rgba(29,185,84,0.08)", border:"1px solid rgba(29,185,84,0.18)" }}>
                  <div style={{ fontSize:22, fontWeight:900, color:"#1db954", letterSpacing:"-0.03em" }}>{likedOrder.length}</div>
                  <div style={{ fontSize:11, color:"rgba(255,255,255,0.4)", marginTop:2 }}>songs liked</div>
                  <button onClick={()=>navigate("/profile")} style={{ marginTop:10, fontSize:11, color:"#1db954", background:"none", border:"none", cursor:"pointer", fontFamily:"inherit", fontWeight:600, padding:0 }}>View on Profile →</button>
                </div>
              </div>
            )}

            <div>
              <h3 style={{ fontSize:15, fontWeight:700, letterSpacing:"-0.02em", marginBottom:14, color:"#fff" }}>Quick Play</h3>
              <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
                {MOOD_SECTIONS.map(m => (
                  <div key={m.label} onClick={()=>fetchSongs(m.query,"main")}
                    style={{ display:"flex", alignItems:"center", gap:10, padding:"8px 10px", borderRadius:10, cursor:"pointer", background:"rgba(255,255,255,0.03)", border:"1px solid rgba(255,255,255,0.05)", transition:"all 0.15s" }}
                    onMouseEnter={e=>{ e.currentTarget.style.background="rgba(255,255,255,0.07)"; e.currentTarget.style.borderColor="rgba(29,185,84,0.2)"; }}
                    onMouseLeave={e=>{ e.currentTarget.style.background="rgba(255,255,255,0.03)"; e.currentTarget.style.borderColor="rgba(255,255,255,0.05)"; }}
                  >
                    <img src={m.img} alt={m.label} style={{ width:36, height:36, borderRadius:8, objectFit:"cover", flexShrink:0 }} />
                    <span style={{ fontSize:13, fontWeight:600, color:"rgba(255,255,255,0.7)" }}>{m.label}</span>
                    <div style={{ marginLeft:"auto", width:0, height:0, borderTop:"5px solid transparent", borderBottom:"5px solid transparent", borderLeft:"9px solid rgba(255,255,255,0.2)" }} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </aside>
      </div>

      {/* BOTTOM PLAYER BAR */}
      <div style={{ height:90, background:"#000", borderTop:"1px solid rgba(255,255,255,0.08)", display:"flex", alignItems:"center", padding:"0 24px", gap:16, flexShrink:0, zIndex:100 }}>

        <div style={{ width:220, display:"flex", alignItems:"center", gap:12, flexShrink:0 }}>
          {current
            ? <>
                <img src={current.cover} alt="" style={{ width:50, height:50, borderRadius:10, objectFit:"cover", border:"1px solid rgba(255,255,255,0.1)" }} />
                <div style={{ minWidth:0, flex:1 }}>
                  <p style={{ fontSize:13, fontWeight:700, color:"#fff", margin:0, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{current.title}</p>
                  <p style={{ fontSize:12, color:"rgba(255,255,255,0.4)", margin:"3px 0 0", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{current.artist}</p>
                </div>
                <button onClick={e=>current&&toggleLike(current,e)} style={{ background:"none", border:"none", cursor:"pointer", color: current&&liked[current.id] ? "#1db954" : "rgba(255,255,255,0.3)", flexShrink:0, padding:4, transition:"color 0.2s" }}>
                  <svg width="16" height="16" fill={current&&liked[current.id]?"currentColor":"none"} viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>
                </button>
              </>
            : <p style={{ fontSize:13, color:"rgba(255,255,255,0.25)" }}>Select a song</p>
          }
        </div>

        <div style={{ flex:1, display:"flex", flexDirection:"column", alignItems:"center", gap:8 }}>
          <div style={{ display:"flex", alignItems:"center", gap:18 }}>
            <button style={{ background:"none", border:"none", cursor:"pointer", color:"rgba(255,255,255,0.4)", padding:4, transition:"color 0.2s" }}
              onMouseEnter={e=>{ e.currentTarget.style.color="#fff"; }} onMouseLeave={e=>{ e.currentTarget.style.color="rgba(255,255,255,0.4)"; }}>
              <svg width="17" height="17" fill="currentColor" viewBox="0 0 24 24"><path d="M10.59 9.17L5.41 4 4 5.41l5.17 5.17 1.42-1.41zM14.5 4l2.04 2.04L4 18.59 5.41 20 17.96 7.46 20 9.5V4h-5.5zm.33 9.41l-1.41 1.41 3.13 3.13L14.5 20H20v-5.5l-2.04 2.04-3.13-3.13z"/></svg>
            </button>
            <button onClick={handlePrev} style={{ background:"none", border:"none", cursor:"pointer", color:"rgba(255,255,255,0.6)", padding:4, display:"flex", transition:"color 0.2s" }}
              onMouseEnter={e=>{ e.currentTarget.style.color="#fff"; }} onMouseLeave={e=>{ e.currentTarget.style.color="rgba(255,255,255,0.6)"; }}>
              <svg width="20" height="20" fill="currentColor" viewBox="0 0 24 24"><path d="M11 18V6l-8.5 6 8.5 6zm.5-6l8.5 6V6l-8.5 6z"/></svg>
            </button>
            <button onClick={togglePlay}
              style={{ width:40, height:40, borderRadius:"50%", background:"#fff", border:"none", cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", transition:"transform 0.15s, background 0.15s" }}
              onMouseEnter={e=>{ e.currentTarget.style.transform="scale(1.08)"; }}
              onMouseLeave={e=>{ e.currentTarget.style.transform="scale(1)"; }}
            >
              {isPlaying
                ? <svg width="16" height="16" fill="#000" viewBox="0 0 24 24"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>
                : <div style={{ width:0, height:0, borderTop:"8px solid transparent", borderBottom:"8px solid transparent", borderLeft:"14px solid #000", marginLeft:2 }} />
              }
            </button>
            <button onClick={handleNext} style={{ background:"none", border:"none", cursor:"pointer", color:"rgba(255,255,255,0.6)", padding:4, display:"flex", transition:"color 0.2s" }}
              onMouseEnter={e=>{ e.currentTarget.style.color="#fff"; }} onMouseLeave={e=>{ e.currentTarget.style.color="rgba(255,255,255,0.6)"; }}>
              <svg width="20" height="20" fill="currentColor" viewBox="0 0 24 24"><path d="M4 18l8.5-6L4 6v12zm9-12v12l8.5-6L13 6z"/></svg>
            </button>
            <button style={{ background:"none", border:"none", cursor:"pointer", color:"rgba(255,255,255,0.4)", padding:4, transition:"color 0.2s" }}
              onMouseEnter={e=>{ e.currentTarget.style.color="#fff"; }} onMouseLeave={e=>{ e.currentTarget.style.color="rgba(255,255,255,0.4)"; }}>
              <svg width="17" height="17" fill="currentColor" viewBox="0 0 24 24"><path d="M7 7h10v3l4-4-4-4v3H5v6h2V7zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2v4z"/></svg>
            </button>
          </div>

          <div style={{ display:"flex", alignItems:"center", gap:10, width:"100%", maxWidth:500 }}>
            <span style={{ fontSize:11, color:"rgba(255,255,255,0.3)", minWidth:30, textAlign:"right", fontVariantNumeric:"tabular-nums" }}>{fmt(elapsed)}</span>
            <div
              ref={progressRef}
              onClick={handleProgressClick}
              onMouseDown={()=>setIsDragging(true)}
              style={{ flex:1, height:4, background:"rgba(255,255,255,0.15)", borderRadius:10, cursor:"pointer", position:"relative" }}
            >
              <div style={{ height:"100%", width:progress+"%", background:"#1db954", borderRadius:10, transition:isDragging?"none":"width 1s linear", position:"relative" }}>
                <div style={{ position:"absolute", right:-5, top:"50%", transform:"translateY(-50%)", width:12, height:12, borderRadius:"50%", background:"#fff", opacity:isDragging?1:0, transition:"opacity 0.2s" }} />
              </div>
            </div>
            <span style={{ fontSize:11, color:"rgba(255,255,255,0.3)", minWidth:30, fontVariantNumeric:"tabular-nums" }}>4:00</span>
          </div>
        </div>

        <div style={{ width:160, display:"flex", alignItems:"center", gap:8, flexShrink:0, justifyContent:"flex-end" }}>
          <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} style={{ color:"rgba(255,255,255,0.4)", flexShrink:0 }}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.536 8.464a5 5 0 010 7.072M12 6a7.975 7.975 0 015.657 2.343M12 6L6.343 8.343A2 2 0 005 10.172v3.656a2 2 0 001.343 1.829L12 18V6z" />
          </svg>
          <input type="range" min="0" max="100" value={volume} onChange={e=>setVolume(e.target.value)}
            style={{ width:90, accentColor:"#1db954", cursor:"pointer" }} />
        </div>
      </div>

      <style>{`
        ::-webkit-scrollbar { display: none; }
        input::placeholder { color: rgba(255,255,255,0.25); }
        @keyframes shimmer { 0%{opacity:0.5} 50%{opacity:1} 100%{opacity:0.5} }
        * { box-sizing: border-box; }
      `}</style>
    </div>
  );
}