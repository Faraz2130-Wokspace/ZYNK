import React, { useEffect, useState, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import PostCard from "../components/PostCard.jsx";
import { getPostsRequest } from "../services/post.service.js";
import { getAllUsers, followUser } from "../services/user.service.js";
import { useAuth } from "../context/AuthContext.jsx";
import api from "../services/api.js";

const GNEWS_KEY      = import.meta.env.VITE_GNEWS_API_KEY;
const IMAGE_BASE_URL = "http://localhost:5001/images";

function timeAgo(utc) {
  const diff = Date.now() / 1000 - utc;
  if (diff < 3600)  return Math.floor(diff / 60)  + "m ago";
  if (diff < 86400) return Math.floor(diff / 3600) + "h ago";
  return Math.floor(diff / 86400) + "d ago";
}

function buildAvatarUrl(pic) {
  if (!pic) return null;
  // If it's already a full URL or a base64 preview, don't touch it.
  if (pic.startsWith("http") || pic.startsWith("data:")) return pic;
  // Otherwise, it's a raw filename from the DB. Attach the backend URL.
  return `${IMAGE_BASE_URL}/${pic}`;
}

function getInitials(username, userId) {
  const colors = ["#6366f1","#8b5cf6","#ec4899","#10b981","#f59e0b","#3b82f6","#ef4444","#14b8a6"];
  const color  = colors[(userId || "").split("").reduce((a, c) => a + c.charCodeAt(0), 0) % colors.length];
  return { color, initials: (username || "U")[0].toUpperCase() };
}

function UserAvatar({ src, username, userId, size = 32, style = {} }) {
  const [err, setErr]      = useState(false);
  const fullSrc            = buildAvatarUrl(src);
  const { color, initials } = getInitials(username, userId);
  useEffect(() => { setErr(false); }, [src]);
  if (fullSrc && !err) {
    return (
      <img src={fullSrc} alt={username}
        style={{ width: size, height: size, borderRadius: "50%", objectFit: "cover", flexShrink: 0, ...style }}
        onError={() => setErr(true)}
      />
    );
  }
  return (
    <div style={{ width: size, height: size, borderRadius: "50%", background: color, display: "flex", alignItems: "center", justifyContent: "center", fontSize: size * 0.38, fontWeight: 800, color: "#fff", flexShrink: 0, ...style }}>
      {initials}
    </div>
  );
}

// ── Galaxy canvas background ──────────────────────────────
function GalaxyBg() {
  const canvasRef = useRef(null);
  const animRef   = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
    resize();
    window.addEventListener("resize", resize);

    const stars = Array.from({ length: 320 }, () => {
      const s = Math.random();
      return {
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        r: s < 0.65 ? Math.random() * 0.6 + 0.3 : s < 0.9 ? Math.random() * 0.8 + 0.9 : Math.random() * 1.2 + 1.8,
        alpha: s < 0.65 ? Math.random() * 0.35 + 0.15 : s < 0.9 ? Math.random() * 0.45 + 0.35 : Math.random() * 0.3 + 0.65,
        tp: Math.random() * Math.PI * 2,
        ts: Math.random() * 0.018 + 0.006,
        ta: Math.random() * 0.4 + 0.1,
      };
    });

    const shooters = [];
    const spawn = () => {
      shooters.push({
        x: Math.random() * canvas.width, y: -10,
        angle: Math.PI / 4 + (Math.random() - 0.5) * 0.5,
        speed: Math.random() * 6 + 5,
        trailLen: Math.random() * 120 + 60,
        brightness: Math.random() * 0.5 + 0.6,
        history: [],
      });
    };

    let fc = 0, next = Math.floor(Math.random() * 140 + 60);
    const draw = () => {
      const W = canvas.width, H = canvas.height;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = "#080810";
      ctx.fillRect(0, 0, W, H);

      const vig = ctx.createRadialGradient(W / 2, H / 2, W * 0.25, W / 2, H / 2, W * 0.85);
      vig.addColorStop(0, "rgba(0,0,0,0)");
      vig.addColorStop(1, "rgba(0,0,0,0.45)");
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, W, H);

      stars.forEach(s => {
        s.tp += s.ts;
        const a = Math.max(0, Math.min(1, s.alpha * (1 - s.ta + s.ta * Math.sin(s.tp))));
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${a})`;
        ctx.fill();
      });

      if (++fc >= next) { spawn(); fc = 0; next = Math.floor(Math.random() * 140 + 60); }

      for (let i = shooters.length - 1; i >= 0; i--) {
        const s = shooters[i];
        s.x += Math.cos(s.angle) * s.speed;
        s.y += Math.sin(s.angle) * s.speed;
        s.history.push({ x: s.x, y: s.y });
        if (s.history.length > Math.floor(s.trailLen / s.speed) + 2) s.history.shift();
        if (s.x > W + 50 || s.y > H + 50) { shooters.splice(i, 1); continue; }
        if (s.history.length < 2) continue;
        const tail = s.history[0], head = s.history[s.history.length - 1];
        const g = ctx.createLinearGradient(tail.x, tail.y, head.x, head.y);
        g.addColorStop(0, "rgba(255,255,255,0)");
        g.addColorStop(1, `rgba(255,255,255,${s.brightness})`);
        ctx.beginPath();
        ctx.moveTo(tail.x, tail.y);
        s.history.forEach(p => ctx.lineTo(p.x, p.y));
        ctx.strokeStyle = g;
        ctx.lineWidth = 1.8;
        ctx.lineCap = "round";
        ctx.stroke();
      }
      animRef.current = requestAnimationFrame(draw);
    };
    animRef.current = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(animRef.current); window.removeEventListener("resize", resize); };
  }, []);
  return <canvas ref={canvasRef} style={{ position: "fixed", inset: 0, width: "100%", height: "100%", zIndex: 0, pointerEvents: "none" }} />;
}

// ── Notifications dropdown ────────────────────────────────
function NotificationsDropdown({ onClose }) {
  const [items,   setItems]   = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/notifications")
      .then(res => {
        const d = res.data?.data || res.data || [];
        setItems(Array.isArray(d) ? d : []);
      })
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
    api.put("/notifications/read-all").catch(() => {});
  }, []);

  const iconFor = type => {
    if (type === "follow")  return { bg: "#10b981", icon: "👤" };
    if (type === "like")    return { bg: "#ec4899", icon: "❤️" };
    if (type === "comment") return { bg: "#6366f1", icon: "💬" };
    if (type === "message") return { bg: "#f59e0b", icon: "✉️" };
    return { bg: "#666", icon: "🔔" };
  };

  return (
    <div style={{ position: "absolute", top: "calc(100% + 10px)", right: 0, width: 320, background: "rgba(8,8,20,0.98)", backdropFilter: "blur(40px)", WebkitBackdropFilter: "blur(40px)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 20, boxShadow: "0 30px 80px rgba(0,0,0,0.8)", zIndex: 600, overflow: "hidden", animation: "popIn 0.2s cubic-bezier(0.16,1,0.3,1)" }}>
      <div style={{ padding: "15px 18px 10px", borderBottom: "1px solid rgba(255,255,255,0.06)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ fontSize: 14, fontWeight: 800, color: "#fff" }}>Notifications</span>
        <button onClick={onClose} style={{ background: "none", border: "none", color: "rgba(255,255,255,0.4)", cursor: "pointer", fontSize: 16 }}>✕</button>
      </div>
      <div style={{ maxHeight: 360, overflowY: "auto" }}>
        {loading
          ? Array(4).fill(0).map((_, i) => (
              <div key={i} style={{ display: "flex", gap: 10, padding: "12px 18px", alignItems: "center" }}>
                <div style={{ width: 36, height: 36, borderRadius: "50%", background: "rgba(255,255,255,0.05)", animation: "pulse 1.5s infinite", flexShrink: 0 }} />
                <div style={{ flex: 1 }}>
                  <div style={{ height: 10, background: "rgba(255,255,255,0.05)", borderRadius: 4, marginBottom: 6, animation: "pulse 1.5s infinite" }} />
                  <div style={{ height: 8, background: "rgba(255,255,255,0.03)", borderRadius: 4, width: "50%", animation: "pulse 1.5s infinite" }} />
                </div>
              </div>
            ))
          : items.length === 0
            ? (
                <div style={{ textAlign: "center", padding: "30px 20px", color: "rgba(255,255,255,0.25)" }}>
                  <div style={{ fontSize: 28, marginBottom: 8 }}>🔔</div>
                  <p style={{ margin: 0, fontSize: 12 }}>No notifications yet</p>
                </div>
              )
            : items.map(n => {
                const { bg, icon } = iconFor(n.type);
                return (
                  <div key={n._id} style={{ display: "flex", gap: 11, padding: "10px 18px", alignItems: "flex-start", background: n.read ? "transparent" : "rgba(16,185,129,0.04)", borderLeft: n.read ? "3px solid transparent" : "3px solid rgba(16,185,129,0.4)", cursor: "pointer", transition: "background 0.2s" }}
                    onMouseEnter={e => e.currentTarget.style.background = "rgba(255,255,255,0.04)"}
                    onMouseLeave={e => e.currentTarget.style.background = n.read ? "transparent" : "rgba(16,185,129,0.04)"}
                  >
                    <div style={{ width: 36, height: 36, borderRadius: "50%", background: `${bg}20`, border: `1px solid ${bg}40`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15, flexShrink: 0 }}>{icon}</div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ fontSize: 12, color: "rgba(255,255,255,0.85)", margin: "0 0 3px", lineHeight: 1.45 }}>
                        <span style={{ fontWeight: 700 }}>{n.sender?.username}</span>{" "}
                        <span style={{ color: "rgba(255,255,255,0.5)" }}>{n.message}</span>
                      </p>
                      <p style={{ fontSize: 10, color: "rgba(255,255,255,0.28)", margin: 0 }}>
                        {timeAgo(new Date(n.createdAt).getTime() / 1000)}
                      </p>
                    </div>
                  </div>
                );
              })
        }
      </div>
    </div>
  );
}

// ── Search dropdown ───────────────────────────────────────
function SearchDropdown({ results, loading, query, onSelect }) {
  if (!query) return null;
  return (
    <div style={{ position: "absolute", top: "calc(100% + 6px)", left: 0, width: "100%", background: "rgba(8,8,20,0.98)", backdropFilter: "blur(40px)", WebkitBackdropFilter: "blur(40px)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 16, boxShadow: "0 20px 60px rgba(0,0,0,0.7)", zIndex: 600, overflow: "hidden", animation: "popIn 0.18s ease" }}>
      {loading
        ? <div style={{ padding: "14px 16px", fontSize: 12, color: "rgba(255,255,255,0.35)" }}>Searching...</div>
        : results.length === 0
          ? <div style={{ padding: "14px 16px", fontSize: 12, color: "rgba(255,255,255,0.3)" }}>No users found for "{query}"</div>
          : results.map(u => (
              <div key={u._id} onClick={() => onSelect(u)}
                style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 14px", cursor: "pointer", borderBottom: "1px solid rgba(255,255,255,0.04)", transition: "background 0.15s" }}
                onMouseEnter={e => e.currentTarget.style.background = "rgba(255,255,255,0.06)"}
                onMouseLeave={e => e.currentTarget.style.background = "transparent"}
              >
                <UserAvatar src={u.profilePic} username={u.username} userId={u._id} size={34} />
                <div>
                  <p style={{ fontSize: 13, fontWeight: 700, color: "#fff", margin: 0 }}>{u.username}</p>
                  <p style={{ fontSize: 10, color: "rgba(255,255,255,0.3)", margin: "2px 0 0" }}>{u.email}</p>
                </div>
              </div>
            ))
      }
    </div>
  );
}

// ── Hover nav ─────────────────────────────────────────────
function HoverNav({ navigate, authUser, onRefresh }) {
  const [open, setOpen] = useState(false);
  const NAV = [
    { label: "Home",     icon: "M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6", route: "/home",     active: true },
    { label: "Reels",    icon: "M21 12a9 9 0 11-18 0 9 9 0 0118 0zM15.91 11.672a.375.375 0 010 .656l-5.603 3.113a.375.375 0 01-.557-.328V8.887c0-.286.307-.466.557-.327l5.603 3.112z", route: "/reels" },
    { label: "Vlogs",    icon: "M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z", route: "/vlogs" },
    { label: "Music",    icon: "M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3", route: "/music" },
    { label: "Chat",     icon: "M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z", route: "/chat" },
    { label: "Profile",  icon: "M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z", route: "/profile" },
    { label: "Settings", icon: "M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065zM15 12a3 3 0 11-6 0 3 3 0 016 0z", route: "/settings" },
  ];
  return (
    <>
      <div style={{ position: "fixed", top: 22, left: 22, zIndex: 300 }} onMouseEnter={() => setOpen(true)}>
        <div onClick={onRefresh} style={{ width: 42, height: 42, background: "linear-gradient(135deg,#10b981,#059669)", borderRadius: 13, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 900, fontStyle: "italic", fontSize: 19, color: "#fff", cursor: "pointer", boxShadow: "0 0 22px rgba(16,185,129,0.55)", transition: "all 0.2s", userSelect: "none" }}
          onMouseEnter={e => e.currentTarget.style.transform = "scale(1.1)"}
          onMouseLeave={e => e.currentTarget.style.transform = "scale(1)"}
        >Z</div>
      </div>
      <div onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}
        style={{ position: "fixed", left: 0, top: 0, bottom: 0, zIndex: 299, width: open ? 210 : 0, opacity: open ? 1 : 0, transform: open ? "translateX(0)" : "translateX(-20px)", transition: "width 0.3s cubic-bezier(0.16,1,0.3,1), opacity 0.26s ease, transform 0.3s cubic-bezier(0.16,1,0.3,1)", pointerEvents: open ? "auto" : "none", overflow: "hidden" }}>
        <div style={{ width: 210, height: "100%", background: "rgba(3,3,10,0.92)", backdropFilter: "blur(36px)", WebkitBackdropFilter: "blur(36px)", borderRight: "1px solid rgba(255,255,255,0.06)", display: "flex", flexDirection: "column", padding: "96px 14px 28px", boxShadow: "10px 0 50px rgba(0,0,0,0.7)" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 3, flex: 1 }}>
            {NAV.map((item, i) => (
              <div key={item.label} onClick={() => { navigate(item.route); setOpen(false); }}
                style={{ display: "flex", alignItems: "center", gap: 11, padding: "10px 13px", borderRadius: 13, cursor: "pointer", background: item.active ? "rgba(16,185,129,0.1)" : "transparent", border: item.active ? "1px solid rgba(16,185,129,0.2)" : "1px solid transparent", color: item.active ? "#10b981" : "rgba(255,255,255,0.48)", transition: "all 0.18s", animation: open ? `navIn 0.28s ease ${i * 0.035}s both` : "none" }}
                onMouseEnter={e => { if (!item.active) { e.currentTarget.style.background = "rgba(255,255,255,0.06)"; e.currentTarget.style.color = "#fff"; } }}
                onMouseLeave={e => { if (!item.active) { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "rgba(255,255,255,0.48)"; } }}
              >
                <svg width="17" height="17" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round"><path d={item.icon} /></svg>
                <span style={{ fontSize: 13, fontWeight: 600, letterSpacing: "-0.01em", whiteSpace: "nowrap" }}>{item.label}</span>
              </div>
            ))}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 9, padding: "11px 13px", borderTop: "1px solid rgba(255,255,255,0.06)", cursor: "pointer" }} onClick={() => navigate("/profile")}>
            <UserAvatar src={authUser?.profilePic} username={authUser?.username} userId={authUser?._id || authUser?.id} size={34} style={{ border: "2px solid rgba(16,185,129,0.4)" }} />
            <div>
              <p style={{ fontSize: 12, fontWeight: 700, color: "#fff", margin: 0 }}>My Profile</p>
              <p style={{ fontSize: 10, color: "rgba(255,255,255,0.28)", margin: "1px 0 0" }}>View →</p>
            </div>
          </div>
        </div>
      </div>
      {!open && <div onMouseEnter={() => setOpen(true)} style={{ position: "fixed", left: 0, top: 0, bottom: 0, width: 18, zIndex: 298 }} />}
    </>
  );
}

// ── SideCard ──────────────────────────────────────────────
function SideCard({ children, accentColor = "#10b981", title, titleIcon }) {
  return (
    <div style={{ position: "relative", background: "rgba(255,255,255,0.032)", backdropFilter: "blur(16px)", WebkitBackdropFilter: "blur(16px)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 20, padding: "16px 16px 13px", overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, top: 16, bottom: 16, width: 3, borderRadius: "0 3px 3px 0", background: accentColor, opacity: 0.7 }} />
      {title && (
        <h2 style={{ fontSize: 13, fontWeight: 800, color: "#fff", marginBottom: 12, display: "flex", alignItems: "center", gap: 7, paddingLeft: 10 }}>
          {titleIcon}{title}
        </h2>
      )}
      <div style={{ paddingLeft: 10 }}>{children}</div>
    </div>
  );
}

// ── NewsCard ──────────────────────────────────────────────
function NewsCard({ article, onShare, onClick }) {
  const [liked, setLiked] = useState(false);
  return (
    <div onClick={onClick} style={{ background: "rgba(255,255,255,0.028)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 18, overflow: "hidden", cursor: "pointer", transition: "all 0.22s" }}
      onMouseEnter={e => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.13)"; e.currentTarget.style.transform = "translateY(-2px)"; }}
      onMouseLeave={e => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.07)"; e.currentTarget.style.transform = "translateY(0)"; }}
    >
      {article.image && (
        <div style={{ width: "100%", height: 175, overflow: "hidden" }}>
          <img src={article.image} alt={article.title} style={{ width: "100%", height: "100%", objectFit: "cover" }} onError={e => e.target.parentElement.style.display = "none"} />
        </div>
      )}
      <div style={{ padding: "13px 16px 11px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 7, marginBottom: 7 }}>
          <span style={{ fontSize: 11, fontWeight: 600, color: "rgba(255,255,255,0.42)" }}>{article.source?.name}</span>
          <span style={{ fontSize: 10, color: "rgba(255,255,255,0.18)", marginLeft: "auto" }}>{article.publishedAt ? timeAgo(new Date(article.publishedAt).getTime() / 1000) : "Recent"}</span>
        </div>
        <h3 style={{ fontSize: 14, fontWeight: 700, color: "rgba(255,255,255,0.9)", margin: "0 0 9px", lineHeight: 1.45 }}>{article.title}</h3>
        <div style={{ display: "flex", gap: 6, paddingTop: 8, borderTop: "1px solid rgba(255,255,255,0.05)" }}>
          <button onClick={e => { e.stopPropagation(); setLiked(p => !p); }}
            style={{ display: "flex", alignItems: "center", gap: 4, padding: "5px 11px", borderRadius: 100, background: "none", border: "none", cursor: "pointer", fontSize: 11, fontWeight: 600, color: liked ? "#10b981" : "rgba(255,255,255,0.38)", fontFamily: "inherit" }}>
            <svg width="13" height="13" fill={liked ? "currentColor" : "none"} viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>
            {liked ? "Liked" : "Like"}
          </button>
          <button onClick={e => { e.stopPropagation(); onShare({ title: article.title }); }}
            style={{ marginLeft: "auto", padding: "5px 13px", borderRadius: 100, background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)", cursor: "pointer", fontSize: 10, fontWeight: 700, color: "rgba(255,255,255,0.42)", fontFamily: "inherit" }}>
            Share
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Feed skeleton ─────────────────────────────────────────
function FeedSkeleton() {
  return (
    <div style={{ background: "rgba(255,255,255,0.022)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 18, padding: 18 }}>
      <div style={{ height: 160, borderRadius: 12, background: "rgba(255,255,255,0.04)", marginBottom: 14, animation: "pulse 1.5s infinite" }} />
      <div style={{ height: 10, borderRadius: 5, background: "rgba(255,255,255,0.05)", marginBottom: 8, animation: "pulse 1.5s infinite" }} />
      <div style={{ height: 10, borderRadius: 5, background: "rgba(255,255,255,0.04)", width: "60%", animation: "pulse 1.5s infinite" }} />
    </div>
  );
}

// ── Share modal ───────────────────────────────────────────
function ShareModal({ item, contacts, onClose }) {
  const [selected, setSelected] = useState([]);
  const [sent, setSent]         = useState(false);
  const toggle = id => setSelected(p => p.includes(id) ? p.filter(x => x !== id) : [...p, id]);
  return (
    <div onClick={onClose} style={{ position: "fixed", inset: 0, zIndex: 800, background: "rgba(0,0,0,0.88)", backdropFilter: "blur(24px)", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div onClick={e => e.stopPropagation()} style={{ width: "100%", maxWidth: 400, borderRadius: 24, background: "rgba(6,6,16,0.99)", border: "1px solid rgba(255,255,255,0.09)", overflow: "hidden", boxShadow: "0 40px 100px rgba(0,0,0,0.9)", animation: "popIn 0.24s cubic-bezier(0.16,1,0.3,1)" }}>
        <div style={{ padding: "20px 20px 14px", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
            <h3 style={{ fontSize: 17, fontWeight: 800, color: "#fff", margin: 0 }}>Share to friends</h3>
            <button onClick={onClose} style={{ background: "rgba(255,255,255,0.07)", border: "none", borderRadius: "50%", width: 30, height: 30, cursor: "pointer", color: "rgba(255,255,255,0.55)", fontSize: 14 }}>✕</button>
          </div>
          <p style={{ fontSize: 11, color: "rgba(255,255,255,0.35)", margin: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{item?.title || "Content"}</p>
        </div>
        <div style={{ maxHeight: 280, overflowY: "auto", padding: "8px 12px" }}>
          {contacts.length === 0
            ? <p style={{ textAlign: "center", color: "rgba(255,255,255,0.28)", fontSize: 12, padding: 20 }}>No other users yet.</p>
            : contacts.map(c => (
                <div key={c._id} onClick={() => toggle(c._id)}
                  style={{ display: "flex", alignItems: "center", gap: 11, padding: "9px 7px", borderRadius: 12, cursor: "pointer", background: selected.includes(c._id) ? "rgba(16,185,129,0.1)" : "transparent", border: selected.includes(c._id) ? "1px solid rgba(16,185,129,0.25)" : "1px solid transparent", marginBottom: 3, transition: "all 0.15s" }}>
                  <UserAvatar src={c.profilePic} username={c.username} userId={c._id} size={38} />
                  <div style={{ flex: 1 }}>
                    <p style={{ fontSize: 13, fontWeight: 700, color: "#fff", margin: 0 }}>{c.username}</p>
                  </div>
                  <div style={{ width: 20, height: 20, borderRadius: "50%", border: selected.includes(c._id) ? "none" : "2px solid rgba(255,255,255,0.18)", background: selected.includes(c._id) ? "#10b981" : "transparent", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    {selected.includes(c._id) && <svg width="11" height="11" fill="none" viewBox="0 0 24 24" stroke="white" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>}
                  </div>
                </div>
              ))
          }
        </div>
        <div style={{ padding: "12px 20px 20px" }}>
          {sent
            ? <div style={{ textAlign: "center", padding: 12, background: "rgba(16,185,129,0.1)", borderRadius: 12, color: "#10b981", fontWeight: 700, fontSize: 13 }}>Sent!</div>
            : <button onClick={() => setSent(true)} disabled={selected.length === 0}
                style={{ width: "100%", padding: 13, borderRadius: 100, background: selected.length > 0 ? "linear-gradient(135deg,#10b981,#059669)" : "rgba(255,255,255,0.05)", border: "none", color: selected.length > 0 ? "#fff" : "rgba(255,255,255,0.22)", fontSize: 13, fontWeight: 700, cursor: selected.length > 0 ? "pointer" : "not-allowed", fontFamily: "inherit" }}>
                {selected.length > 0 ? `Send to ${selected.length} friend${selected.length > 1 ? "s" : ""}` : "Select someone"}
              </button>
          }
        </div>
      </div>
    </div>
  );
}

// ── Detail popup ──────────────────────────────────────────
function DetailPopup({ data, onClose }) {
  if (!data) return null;
  return (
    <div onClick={onClose} style={{ position: "fixed", inset: 0, zIndex: 900, background: "rgba(0,0,0,0.92)", backdropFilter: "blur(30px)", display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
      <div onClick={e => e.stopPropagation()} style={{ width: "100%", maxWidth: 480, borderRadius: 26, background: "rgba(6,6,16,0.99)", border: "1px solid rgba(255,255,255,0.09)", overflow: "hidden", boxShadow: "0 50px 120px rgba(0,0,0,0.95)", animation: "popIn 0.24s cubic-bezier(0.16,1,0.3,1)" }}>
        <div style={{ display: "flex", justifyContent: "flex-end", padding: "14px 16px 0" }}>
          <button onClick={onClose} style={{ width: 30, height: 30, borderRadius: "50%", background: "rgba(255,255,255,0.07)", border: "none", color: "rgba(255,255,255,0.5)", cursor: "pointer", fontSize: 14, display: "flex", alignItems: "center", justifyContent: "center" }}>✕</button>
        </div>
        {data.type === "story" && (
          <div style={{ padding: "0 22px 26px" }}>
            <div style={{ fontSize: 9, fontWeight: 700, color: "rgba(251,191,36,0.7)", letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: 8 }}>{data.article.source?.name}</div>
            {data.article.image && <img src={data.article.image} alt="" style={{ width: "100%", borderRadius: 14, objectFit: "cover", maxHeight: 220, marginBottom: 14 }} onError={e => e.target.style.display = "none"} />}
            <h2 style={{ fontSize: 17, fontWeight: 800, color: "#fff", lineHeight: 1.4, marginBottom: 8 }}>{data.article.title}</h2>
            <p style={{ fontSize: 12, color: "rgba(255,255,255,0.42)", lineHeight: 1.65, marginBottom: 14 }}>{data.article.description}</p>
            <a href={data.article.url} rel="noopener noreferrer" style={{ display: "inline-block", padding: "9px 22px", borderRadius: 100, background: "linear-gradient(135deg,#f59e0b,#d97706)", color: "#000", fontSize: 12, fontWeight: 700, textDecoration: "none" }}>Read full article →</a>
          </div>
        )}
        {data.type === "trending" && (
          <div style={{ padding: "0 22px 26px" }}>
            <div style={{ fontSize: 9, fontWeight: 700, color: "rgba(245,158,11,0.7)", letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: 8 }}>Trending · {data.item.cat}</div>
            <h2 style={{ fontSize: 19, fontWeight: 800, color: "#fff", lineHeight: 1.3, marginBottom: 12 }}>{data.item.tag}</h2>
            {data.item.image && <img src={data.item.image} alt="" style={{ width: "100%", borderRadius: 14, objectFit: "cover", maxHeight: 200, marginBottom: 12 }} onError={e => e.target.style.display = "none"} />}
            <p style={{ fontSize: 13, color: "rgba(255,255,255,0.42)", lineHeight: 1.65, marginBottom: 12 }}>{data.item.description || "This story is trending right now."}</p>
            {data.item.url && <a href={data.item.url} rel="noopener noreferrer" style={{ padding: "8px 18px", borderRadius: 100, background: "rgba(245,158,11,0.15)", border: "1px solid rgba(245,158,11,0.3)", color: "#f59e0b", fontSize: 12, fontWeight: 700, textDecoration: "none" }}>Read full story →</a>}
          </div>
        )}
        {data.type === "space" && (
          <div style={{ padding: "0 22px 26px", textAlign: "center" }}>
            <div style={{ fontSize: 34, marginBottom: 6 }}>{data.space.emoji}</div>
            <h2 style={{ fontSize: 19, fontWeight: 800, color: "#fff", marginBottom: 5 }}>{data.space.title}</h2>
            <p style={{ fontSize: 12, color: "rgba(255,255,255,0.35)", marginBottom: 16 }}>{data.space.listeners} people live</p>
            <div style={{ display: "flex", gap: 8, justifyContent: "center" }}>
              <button style={{ flex: 1, padding: "11px", borderRadius: 100, background: "linear-gradient(135deg,#8b5cf6,#6d28d9)", color: "#fff", fontSize: 12, fontWeight: 700, border: "none", cursor: "pointer", fontFamily: "inherit" }}>Join Space</button>
              <button style={{ flex: 1, padding: "11px", borderRadius: 100, background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.55)", fontSize: 12, fontWeight: 700, cursor: "pointer", fontFamily: "inherit" }}>Remind Me</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

const SPACES_DATA = [
  { title: "Future of AI & AGI",     emoji: "🤖", listeners: "12.4k" },
  { title: "Space Exploration 2026", emoji: "🚀", listeners: "8.6k"  },
  { title: "Tech Founders Meetup",   emoji: "🎥", listeners: "5.2k"  },
  { title: "Science & Discovery",    emoji: "🔬", listeners: "9.1k"  },
];

// ── Main ──────────────────────────────────────────────────
export default function Home() {
  const navigate           = useNavigate();
  const { user: authUser } = useAuth() || {};

  const [posts,           setPosts]           = useState([]);
  const [postsLoading,    setPostsLoading]    = useState(true);
  const [feedNews,        setFeedNews]        = useState([]);
  const [sideNews,        setSideNews]        = useState([]);
  const [newsLoading,     setNewsLoading]     = useState(true);
  const [trending,        setTrending]        = useState([]);
  const [allUsers,        setAllUsers]        = useState([]);
  const [feedFilter,      setFeedFilter]      = useState("All");
  const [shareModal,      setShareModal]      = useState(null);
  const [detailPopup,     setDetailPopup]     = useState(null);
  const [searchQuery,     setSearchQuery]     = useState("");
  const [searchResults,   setSearchResults]   = useState([]);
  const [searchLoading,   setSearchLoading]   = useState(false);
  const [searchOpen,      setSearchOpen]      = useState(false);
  const [showNotifs,      setShowNotifs]      = useState(false);
  const [unreadCount,     setUnreadCount]     = useState(0);
  const [networkActivity, setNetworkActivity] = useState([]);
  const [followedUsers,   setFollowedUsers]   = useState(() => {
    const map = {};
    (authUser?.following || []).forEach(id => { map[String(id)] = true; });
    return map;
  });

  const searchRef   = useRef(null);
  const notifRef    = useRef(null);
  const debounceRef = useRef(null);

  const userId   = authUser?._id || authUser?.id || "default";
  const userName = authUser?.username || "You";
  const FILTERS  = ["All", "News", "My Posts"];

  // ── Data fetchers ──────────────────────────────────────
  const fetchPosts = useCallback(async () => {
    try {
      const res = await getPostsRequest();
      setPosts(res.data?.posts || res.data || []);
    } catch { setPosts([]); }
    finally { setPostsLoading(false); }
  }, []);

  const fetchNews = useCallback(async () => {
    const key = `zynk_news_${userId}`;
    const cached = sessionStorage.getItem(key);
    if (cached) {
      try {
        const { feedArticles, sideArticles, trendItems, ts } = JSON.parse(cached);
        if (Date.now() - ts < 10 * 60 * 1000) {
          setFeedNews(feedArticles); setSideNews(sideArticles); setTrending(trendItems);
          setNewsLoading(false); return;
        }
      } catch {}
    }
    setNewsLoading(true);
    try {
      const cats = ["technology", "science", "world", "health", "business", "entertainment"];
      const cat  = cats[userId.charCodeAt(0) % cats.length];
      const res  = await fetch(`https://gnews.io/api/v4/top-headlines?category=${cat}&lang=en&max=20&apikey=${GNEWS_KEY}`);
      const data = await res.json();
      const all  = (data.articles || []).filter(a => a.title && a.title.length > 15);
      const withImg     = all.filter(a => a.image && a.description);
      const feedArticles = withImg.slice(0, 10);
      const sideArticles = withImg.slice(0, 6);
      const trendItems   = all.slice(0, 5).map((a, i) => ({ tag: a.title, cat: a.source?.name || "News", source: a.source?.name, image: a.image, description: a.description, url: a.url, rank: i + 1 }));
      setFeedNews(feedArticles); setSideNews(sideArticles); setTrending(trendItems);
      sessionStorage.setItem(key, JSON.stringify({ feedArticles, sideArticles, trendItems, ts: Date.now() }));
    } catch { setFeedNews([]); setSideNews([]); setTrending([]); }
    finally { setNewsLoading(false); }
  }, [userId]);

  const fetchUsers = useCallback(async () => {
    try {
      const users = await getAllUsers();
      setAllUsers((Array.isArray(users) ? users : []).filter(u => u._id !== authUser?._id && u._id !== authUser?.id));
    } catch { setAllUsers([]); }
  }, [authUser]);

  const fetchNetworkActivity = useCallback(async () => {
    try {
      const res  = await api.get("/users/network-activity");
      const data = res.data?.data || res.data || [];
      setNetworkActivity(Array.isArray(data) ? data : []);
    } catch { setNetworkActivity([]); }
  }, []);

  const fetchUnreadCount = useCallback(async () => {
    try {
      const res  = await api.get("/notifications");
      const data = res.data?.data || res.data || [];
      setUnreadCount(Array.isArray(data) ? data.filter(n => !n.read).length : 0);
    } catch {}
  }, []);

  useEffect(() => {
    fetchPosts();
    fetchNews();
    fetchUsers();
    fetchNetworkActivity();
    fetchUnreadCount();
  }, [userId]);

  // ── Debounced search ───────────────────────────────────
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      setSearchOpen(false);
      return;
    }
    setSearchLoading(true);
    setSearchOpen(true);
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      try {
        const res  = await api.get(`/users/search?q=${encodeURIComponent(searchQuery.trim())}`);
        const data = res.data?.data || res.data || [];
        setSearchResults(Array.isArray(data) ? data : []);
      } catch { setSearchResults([]); }
      finally { setSearchLoading(false); }
    }, 320);
    return () => clearTimeout(debounceRef.current);
  }, [searchQuery]);

  // ── Click outside to close dropdowns ──────────────────
  useEffect(() => {
    const handler = e => {
      if (searchRef.current && !searchRef.current.contains(e.target)) setSearchOpen(false);
      if (notifRef.current  && !notifRef.current.contains(e.target))  setShowNotifs(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // ── Follow handler ─────────────────────────────────────
  const handleFollow = async id => {
    const was = !!followedUsers[String(id)];
    setFollowedUsers(p => ({ ...p, [String(id)]: !was }));
    try {
      const res  = await followUser(id);
      const data = res?.data || res;
      setFollowedUsers(p => ({ ...p, [String(id)]: data?.following ?? !was }));
    } catch {
      setFollowedUsers(p => ({ ...p, [String(id)]: was }));
    }
  };

  // ── Build feed ─────────────────────────────────────────
  const buildFeed = () => {
    if (feedFilter === "My Posts") return posts.filter(p => p.userId === userId || p.userId === authUser?._id).map(p => ({ type: "post", data: p }));
    if (feedFilter === "News")     return feedNews.map(n => ({ type: "news", data: n }));
    const combined = [];
    const max = Math.max(feedNews.length, posts.length);
    for (let i = 0; i < max; i++) {
      if (posts[i])              combined.push({ type: "post", data: posts[i] });
      if (feedNews[i] && i % 3 === 0) combined.push({ type: "news", data: feedNews[i] });
    }
    return combined;
  };

  const feed      = buildFeed();
  const isLoading = postsLoading && newsLoading;

  return (
    <div style={{ minHeight: "100vh", color: "#fff", fontFamily: "inherit", background: "#080810", overflowX: "hidden" }}>
      <GalaxyBg />
      <HoverNav navigate={navigate} authUser={authUser}
        onRefresh={() => { fetchPosts(); fetchNews(); fetchNetworkActivity(); window.scrollTo({ top: 0, behavior: "smooth" }); }}
      />

      <div style={{ position: "relative", zIndex: 10, minHeight: "100vh", display: "flex", alignItems: "flex-start", justifyContent: "center", padding: "14px 12px 40px 68px" }}>
        <div style={{ width: "100%", maxWidth: 1340, background: "rgba(10,10,22,0.55)", backdropFilter: "blur(52px)", WebkitBackdropFilter: "blur(52px)", borderRadius: 24, border: "1px solid rgba(255,255,255,0.1)", borderTop: "1px solid rgba(255,255,255,0.16)", boxShadow: "0 24px 80px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.08)", overflow: "hidden", minHeight: "calc(100vh - 36px)" }}>

          {/* ── TOP NAV ── */}
          <div style={{ position: "relative", padding: "16px 24px 0", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingBottom: 16 }}>

              {/* Search */}
              <div style={{ paddingLeft: 38 }} ref={searchRef}>
                <div style={{ position: "relative" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 9, background: "rgba(255,255,255,0.055)", border: "1px solid rgba(255,255,255,0.09)", borderRadius: 100, padding: "8px 16px", width: 280, transition: "all 0.2s" }}
                    onFocusCapture={e => { e.currentTarget.style.borderColor = "rgba(16,185,129,0.45)"; e.currentTarget.style.background = "rgba(255,255,255,0.08)"; }}
                    onBlurCapture={e  => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.09)"; e.currentTarget.style.background = "rgba(255,255,255,0.055)"; }}
                  >
                    <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="rgba(255,255,255,0.3)" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                    <input type="text" placeholder="Search users..."
                      value={searchQuery}
                      onChange={e => setSearchQuery(e.target.value)}
                      onFocus={() => { if (searchQuery) setSearchOpen(true); }}
                      style={{ background: "none", border: "none", outline: "none", color: "#fff", fontSize: 12, fontFamily: "inherit", width: "100%" }}
                    />
                    {searchQuery && (
                      <button onClick={() => { setSearchQuery(""); setSearchOpen(false); }}
                        style={{ background: "none", border: "none", cursor: "pointer", color: "rgba(255,255,255,0.35)", fontSize: 14, padding: 0, flexShrink: 0 }}>✕</button>
                    )}
                  </div>
                  {searchOpen && (
                    <SearchDropdown
                      results={searchResults}
                      loading={searchLoading}
                      query={searchQuery}
                      onSelect={u => { navigate(`/profile/${u._id}`); setSearchQuery(""); setSearchOpen(false); }}
                    />
                  )}
                </div>
              </div>

              {/* Right controls */}
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                {/* Profile pill */}
                <div onClick={() => navigate("/profile")}
                  style={{ display: "flex", alignItems: "center", gap: 7, background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 100, padding: "5px 12px 5px 5px", cursor: "pointer", transition: "all 0.2s" }}
                  onMouseEnter={e => e.currentTarget.style.borderColor = "rgba(16,185,129,0.35)"}
                  onMouseLeave={e => e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)"}
                >
                  <UserAvatar src={authUser?.profilePic} username={authUser?.username} userId={userId} size={26} style={{ border: "1px solid rgba(255,255,255,0.15)" }} />
                  <span style={{ fontSize: 12, fontWeight: 600, color: "rgba(255,255,255,0.78)" }}>{userName}</span>
                </div>

                {/* Bell */}
                <div style={{ position: "relative" }} ref={notifRef}>
                  <button onClick={() => { setShowNotifs(p => !p); if (!showNotifs) setUnreadCount(0); }}
                    style={{ width: 36, height: 36, borderRadius: "50%", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)", cursor: "pointer", color: "rgba(255,255,255,0.42)", display: "flex", alignItems: "center", justifyContent: "center", position: "relative", transition: "all 0.2s" }}
                    onMouseEnter={e => { e.currentTarget.style.background = "rgba(255,255,255,0.09)"; e.currentTarget.style.color = "#fff"; }}
                    onMouseLeave={e => { e.currentTarget.style.background = "rgba(255,255,255,0.04)"; e.currentTarget.style.color = "rgba(255,255,255,0.42)"; }}
                  >
                    <svg width="15" height="15" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>
                    {unreadCount > 0 && (
                      <span style={{ position: "absolute", top: 6, right: 6, minWidth: 8, height: 8, borderRadius: "50%", background: "#10b981", border: "1.5px solid #080810", fontSize: 8, fontWeight: 800, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", padding: "0 2px" }}>
                        {unreadCount > 9 ? "9+" : unreadCount}
                      </span>
                    )}
                  </button>
                  {showNotifs && <NotificationsDropdown onClose={() => setShowNotifs(false)} />}
                </div>

                {/* Settings */}
                <button onClick={() => navigate("/settings")}
                  style={{ width: 36, height: 36, borderRadius: "50%", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)", cursor: "pointer", color: "rgba(255,255,255,0.42)", display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.2s" }}
                  onMouseEnter={e => { e.currentTarget.style.background = "rgba(255,255,255,0.09)"; e.currentTarget.style.color = "#fff"; }}
                  onMouseLeave={e => { e.currentTarget.style.background = "rgba(255,255,255,0.04)"; e.currentTarget.style.color = "rgba(255,255,255,0.42)"; }}
                >
                  <svg width="15" height="15" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                </button>

                {/* Create */}
                <button onClick={() => navigate("/upload")}
                  style={{ padding: "8px 20px", borderRadius: 100, background: "#fff", border: "none", color: "#000", fontSize: 12, fontWeight: 800, cursor: "pointer", fontFamily: "inherit", boxShadow: "0 4px 14px rgba(255,255,255,0.16)", transition: "all 0.2s" }}
                  onMouseEnter={e => e.currentTarget.style.transform = "scale(1.04)"}
                  onMouseLeave={e => e.currentTarget.style.transform = "scale(1)"}
                >+ Create</button>
              </div>
            </div>
            <div style={{ position: "absolute", bottom: 0, left: "10%", right: "10%", height: 1, background: "linear-gradient(to right, transparent, rgba(16,185,129,0.35), rgba(16,185,129,0.5), rgba(16,185,129,0.35), transparent)" }} />
          </div>

          {/* ── BODY ── */}
          <div style={{ display: "flex", gap: 0, padding: "20px 0 28px", alignItems: "flex-start" }}>

            {/* CENTER FEED */}
            <div style={{ flex: "0 0 auto", width: "62%", padding: "0 20px 0 24px" }}>

              {/* Composer */}
              <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 16, padding: 14, marginBottom: 16, transition: "border-color 0.2s" }}
                onMouseEnter={e => e.currentTarget.style.borderColor = "rgba(16,185,129,0.2)"}
                onMouseLeave={e => e.currentTarget.style.borderColor = "rgba(255,255,255,0.07)"}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
                  <UserAvatar src={authUser?.profilePic} username={authUser?.username} userId={userId} size={36} style={{ border: "1px solid rgba(255,255,255,0.12)" }} />
                  <div onClick={() => navigate("/upload")} style={{ flex: 1, background: "rgba(255,255,255,0.04)", borderRadius: 100, padding: "9px 16px", cursor: "text", fontSize: 12, color: "rgba(255,255,255,0.28)", border: "1px solid rgba(255,255,255,0.06)" }}>
                    What's on your mind, {userName}?
                  </div>
                </div>
                <div style={{ display: "flex", gap: 7, paddingLeft: 46 }}>
                  {["📸 Photo", "🎬 Reel", "📹 Vlog"].map(label => (
                    <button key={label} onClick={() => navigate("/upload")}
                      style={{ fontSize: 10, fontWeight: 600, color: "rgba(255,255,255,0.38)", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)", padding: "4px 11px", borderRadius: 100, cursor: "pointer", fontFamily: "inherit", transition: "all 0.15s" }}
                      onMouseEnter={e => { e.currentTarget.style.color = "#fff"; e.currentTarget.style.background = "rgba(255,255,255,0.08)"; }}
                      onMouseLeave={e => { e.currentTarget.style.color = "rgba(255,255,255,0.38)"; e.currentTarget.style.background = "rgba(255,255,255,0.04)"; }}
                    >{label}</button>
                  ))}
                  <button onClick={() => navigate("/upload")}
                    style={{ marginLeft: "auto", fontSize: 10, fontWeight: 700, background: "rgba(16,185,129,0.12)", border: "1px solid rgba(16,185,129,0.25)", color: "#10b981", padding: "4px 13px", borderRadius: 100, cursor: "pointer", fontFamily: "inherit", transition: "all 0.15s" }}
                    onMouseEnter={e => { e.currentTarget.style.background = "#10b981"; e.currentTarget.style.color = "#000"; }}
                    onMouseLeave={e => { e.currentTarget.style.background = "rgba(16,185,129,0.12)"; e.currentTarget.style.color = "#10b981"; }}
                  >Post</button>
                </div>
              </div>

              {/* Filters */}
              <div style={{ display: "flex", gap: 7, marginBottom: 16 }}>
                {FILTERS.map(f => (
                  <button key={f} onClick={() => setFeedFilter(f)}
                    style={{ padding: "6px 16px", borderRadius: 100, fontSize: 11, fontWeight: 700, border: `1px solid ${feedFilter === f ? "rgba(255,255,255,0.2)" : "rgba(255,255,255,0.07)"}`, background: feedFilter === f ? "rgba(255,255,255,0.1)" : "rgba(255,255,255,0.02)", color: feedFilter === f ? "#fff" : "rgba(255,255,255,0.38)", cursor: "pointer", fontFamily: "inherit", transition: "all 0.2s" }}>
                    {f}
                  </button>
                ))}
              </div>

              {/* Feed */}
              <div style={{ display: "flex", flexDirection: "column", gap: 13 }}>
                {isLoading
                  ? Array(3).fill(0).map((_, i) => <FeedSkeleton key={i} />)
                  : feed.length === 0
                    ? (
                        <div style={{ textAlign: "center", padding: "70px 20px", color: "rgba(255,255,255,0.2)" }}>
                          <div style={{ fontSize: 44, marginBottom: 14 }}>🌌</div>
                          <p style={{ fontSize: 15, fontWeight: 700, marginBottom: 5 }}>Your feed is empty</p>
                          <p style={{ fontSize: 12 }}>Be the first to post something!</p>
                        </div>
                      )
                    : feed.map((item, i) => {
                        if (item.type === "post") return (
                          <PostCard key={"p_" + item.data._id} post={item.data} allUsers={allUsers}
                            onProfileClick={() => navigate(`/profile/${item.data.userId}`)}
                            onShare={() => setShareModal({ title: item.data.caption || "Post" })}
                          />
                        );
                        if (item.type === "news") return (
                          <NewsCard key={"n_" + i} article={item.data} onShare={setShareModal}
                            onClick={() => setDetailPopup({ type: "story", article: item.data })}
                          />
                        );
                        return null;
                      })
                }
              </div>

              <div style={{ marginTop: 50, paddingTop: 24, borderTop: "1px solid rgba(255,255,255,0.05)", textAlign: "center" }}>
                <p style={{ fontSize: 11, color: "rgba(255,255,255,0.2)", fontWeight: 600 }}>You're all caught up ✓</p>
              </div>
            </div>

            {/* RIGHT SIDEBAR */}
            <div style={{ flex: 1, minWidth: 0, borderLeft: "1px solid rgba(255,255,255,0.07)", padding: "0 24px 0 20px", position: "sticky", top: 20, display: "flex", flexDirection: "column", gap: 12, alignSelf: "flex-start" }}>

              {/* Trending */}
              <SideCard accentColor="#f59e0b" title="Trending Now"
                titleIcon={<span style={{ width: 7, height: 7, borderRadius: "50%", background: "#f59e0b", display: "inline-block", animation: "pulseDot 1.5s infinite" }} />}>
                {newsLoading
                  ? Array(4).fill(0).map((_, i) => <div key={i} style={{ height: 50, borderRadius: 8, background: "rgba(255,255,255,0.04)", marginBottom: 6, animation: "pulse 1.5s infinite" }} />)
                  : trending.length === 0
                    ? <p style={{ fontSize: 11, color: "rgba(255,255,255,0.25)" }}>Loading stories...</p>
                    : trending.map((item, idx) => (
                        <div key={idx} onClick={() => setDetailPopup({ type: "trending", item })}
                          style={{ cursor: "pointer", padding: "9px 8px", borderBottom: idx < trending.length - 1 ? "1px solid rgba(255,255,255,0.05)" : "none", transition: "background 0.2s", borderRadius: 8 }}
                          onMouseEnter={e => e.currentTarget.style.background = "rgba(245,158,11,0.06)"}
                          onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                        >
                          <div style={{ fontSize: 8, fontWeight: 800, color: "rgba(245,158,11,0.55)", letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: 3 }}>
                            <span style={{ color: "rgba(255,255,255,0.22)" }}>{idx + 1}</span> · {item.cat?.toUpperCase()}
                          </div>
                          <div style={{ fontSize: 12, fontWeight: 700, color: "rgba(255,255,255,0.85)", lineHeight: 1.4, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{item.tag}</div>
                        </div>
                      ))
                }
              </SideCard>

              {/* Top Stories */}
              <SideCard accentColor="#fbbf24" title="Top Stories">
                {newsLoading
                  ? Array(3).fill(0).map((_, i) => <div key={i} style={{ height: 50, borderRadius: 9, background: "rgba(255,255,255,0.04)", marginBottom: 6, animation: "pulse 1.5s infinite" }} />)
                  : sideNews.slice(0, 5).map((a, idx) => (
                      <div key={idx} onClick={() => setDetailPopup({ type: "story", article: a })}
                        style={{ display: "flex", gap: 10, cursor: "pointer", padding: "8px", borderRadius: 12, border: "1px solid rgba(255,255,255,0.04)", marginBottom: 6, background: "rgba(255,255,255,0.02)", transition: "all 0.2s" }}
                        onMouseEnter={e => { e.currentTarget.style.background = "rgba(251,191,36,0.07)"; e.currentTarget.style.borderColor = "rgba(251,191,36,0.18)"; }}
                        onMouseLeave={e => { e.currentTarget.style.background = "rgba(255,255,255,0.02)"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.04)"; }}
                      >
                        {a.image && <img src={a.image} alt="" style={{ width: 48, height: 40, borderRadius: 8, objectFit: "cover", flexShrink: 0 }} onError={e => e.target.style.display = "none"} />}
                        <div>
                          <p style={{ fontSize: 11, fontWeight: 700, color: "rgba(255,255,255,0.85)", margin: "0 0 3px", lineHeight: 1.4, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{a.title}</p>
                          <p style={{ fontSize: 9, color: "rgba(255,255,255,0.3)", margin: 0 }}>{a.source?.name}</p>
                        </div>
                      </div>
                    ))
                }
              </SideCard>

              {/* Who to Follow */}
              <SideCard accentColor="#10b981" title="Who to Follow">
                {allUsers.length === 0
                  ? <p style={{ fontSize: 11, color: "rgba(255,255,255,0.24)", textAlign: "center" }}>No other users yet.</p>
                  : allUsers.slice(0, 5).map((u, idx) => (
                      <div key={u._id || idx} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 7, marginBottom: 9 }}>
                        <div onClick={() => navigate(`/profile/${u._id}`)} style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer", flex: 1, minWidth: 0 }}>
                          <UserAvatar src={u.profilePic} username={u.username} userId={u._id} size={32} style={{ border: "1px solid rgba(255,255,255,0.1)" }} />
                          <div style={{ minWidth: 0 }}>
                            <div style={{ fontSize: 12, fontWeight: 700, color: "#fff", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{u.username}</div>
                            <div style={{ fontSize: 9, color: "rgba(255,255,255,0.28)" }}>{(u.followers || []).length} followers</div>
                          </div>
                        </div>
                        <button onClick={() => handleFollow(u._id)}
                          style={{ padding: "4px 11px", borderRadius: 100, fontSize: 10, fontWeight: 700, border: "none", background: followedUsers[String(u._id)] ? "rgba(16,185,129,0.12)" : "#fff", color: followedUsers[String(u._id)] ? "#10b981" : "#000", cursor: "pointer", fontFamily: "inherit", transition: "all 0.2s", flexShrink: 0, outline: followedUsers[String(u._id)] ? "1px solid rgba(16,185,129,0.3)" : "none" }}>
                          {followedUsers[String(u._id)] ? "Following" : "Follow"}
                        </button>
                      </div>
                    ))
                }
              </SideCard>

              {/* Network Activity */}
              <SideCard accentColor="#ec4899" title="Network Activity">
                {networkActivity.length === 0
                  ? <p style={{ fontSize: 11, color: "rgba(255,255,255,0.24)" }}>Follow people to see their activity.</p>
                  : networkActivity.slice(0, 5).map((item, idx) => (
                      <div key={idx} onClick={() => navigate(item.route)}
                        style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 10px", borderRadius: 12, border: "1px solid rgba(255,255,255,0.04)", background: "rgba(255,255,255,0.02)", cursor: "pointer", transition: "all 0.2s", marginBottom: 6 }}
                        onMouseEnter={e => { e.currentTarget.style.background = "rgba(236,72,153,0.07)"; e.currentTarget.style.borderColor = "rgba(236,72,153,0.18)"; }}
                        onMouseLeave={e => { e.currentTarget.style.background = "rgba(255,255,255,0.02)"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.04)"; }}
                      >
                        <UserAvatar src={item.profilePic} username={item.username} userId={item.userId} size={32} style={{ border: "1px solid rgba(255,255,255,0.07)", flexShrink: 0 }} />
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <p style={{ fontSize: 10, color: "rgba(255,255,255,0.36)", margin: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                            <span style={{ color: "#fff", fontWeight: 700 }}>{item.username}</span> {item.action}
                          </p>
                          <p style={{ fontSize: 11, fontWeight: 700, color: "rgba(255,255,255,0.72)", margin: "1px 0 0", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{item.target}</p>
                        </div>
                        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.16)" strokeWidth="2"><path strokeLinecap="round" d="M9 18l6-6-6-6" /></svg>
                      </div>
                    ))
                }
              </SideCard>

              {/* Active Spaces */}
              <SideCard accentColor="#8b5cf6" title="Active Spaces"
                titleIcon={<span style={{ width: 7, height: 7, borderRadius: "50%", background: "#8b5cf6", display: "inline-block", animation: "pulseDot 1.5s infinite" }} />}>
                {SPACES_DATA.map((space, idx) => (
                  <div key={idx} onClick={() => setDetailPopup({ type: "space", space })}
                    style={{ padding: "10px 11px", borderRadius: 13, border: "1px solid rgba(255,255,255,0.04)", background: "rgba(255,255,255,0.02)", cursor: "pointer", transition: "all 0.2s", marginBottom: 6 }}
                    onMouseEnter={e => { e.currentTarget.style.background = "rgba(139,92,246,0.08)"; e.currentTarget.style.borderColor = "rgba(139,92,246,0.2)"; }}
                    onMouseLeave={e => { e.currentTarget.style.background = "rgba(255,255,255,0.02)"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.04)"; }}
                  >
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 4 }}>
                      <span style={{ fontSize: 11, fontWeight: 700, color: "#fff" }}>{space.emoji} {space.title}</span>
                    </div>
                    <span style={{ fontSize: 9, color: "rgba(255,255,255,0.3)", display: "flex", alignItems: "center", gap: 3 }}>
                      <span style={{ width: 5, height: 5, borderRadius: "50%", background: "#10b981", display: "inline-block", animation: "pulseDot 1.5s infinite" }} />
                      {space.listeners} live
                    </span>
                  </div>
                ))}
              </SideCard>

              <div style={{ padding: "0 12px" }}>
                <span style={{ fontSize: 9, color: "rgba(255,255,255,0.1)", fontWeight: 700, letterSpacing: "0.05em" }}>© 2026 ZYNK CORP.</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {shareModal  && <ShareModal item={shareModal} contacts={allUsers} onClose={() => setShareModal(null)} />}
      {detailPopup && <DetailPopup data={detailPopup} onClose={() => setDetailPopup(null)} />}

      <style>{`
        @keyframes pulseDot { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:0.4;transform:scale(0.8)} }
        @keyframes pulse    { 0%,100%{opacity:1} 50%{opacity:0.5} }
        @keyframes popIn    { from{opacity:0;transform:scale(0.93) translateY(16px)} to{opacity:1;transform:scale(1) translateY(0)} }
        @keyframes navIn    { from{opacity:0;transform:translateX(-10px)} to{opacity:1;transform:translateX(0)} }
        ::-webkit-scrollbar { display:none }
        input::placeholder  { color:rgba(255,255,255,0.2) }
        * { box-sizing:border-box }
      `}</style>
    </div>
  );
}