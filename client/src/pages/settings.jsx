import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

// ─── Appearance context (applied to the whole page) ────────
const AppCtx = React.createContext({});

// ─── Platform data ─────────────────────────────────────────
const PLATFORMS = [
  { name: "Instagram", desc: "Photos, stories & reels", color: "#E1306C", bg: "rgba(225,48,108,0.10)", border: "rgba(225,48,108,0.25)",
    icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><rect x="2" y="2" width="20" height="20" rx="5" stroke="#E1306C" strokeWidth="2"/><circle cx="12" cy="12" r="4" stroke="#E1306C" strokeWidth="2"/><circle cx="17.5" cy="6.5" r="1.5" fill="#E1306C"/></svg> },
  { name: "YouTube", desc: "Videos, shorts & vlogs", color: "#FF4444", bg: "rgba(255,68,68,0.10)", border: "rgba(255,68,68,0.25)",
    icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><rect x="2" y="5" width="20" height="14" rx="4" stroke="#FF4444" strokeWidth="2"/><polygon points="10,9 16,12 10,15" fill="#FF4444"/></svg> },
  { name: "Spotify", desc: "Music & playlists", color: "#1DB954", bg: "rgba(29,185,84,0.10)", border: "rgba(29,185,84,0.25)",
    icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" stroke="#1DB954" strokeWidth="2"/><path d="M8 10.5c2.5-1 5.5-1 8 0" stroke="#1DB954" strokeWidth="1.5" strokeLinecap="round"/><path d="M8.5 13c2-0.8 4.5-0.8 7 0" stroke="#1DB954" strokeWidth="1.5" strokeLinecap="round"/><path d="M9 15.5c1.5-0.6 3.5-0.6 6 0" stroke="#1DB954" strokeWidth="1.5" strokeLinecap="round"/></svg> },
  { name: "Twitter / X", desc: "Tweets & threads", color: "rgba(255,255,255,0.85)", bg: "rgba(255,255,255,0.06)", border: "rgba(255,255,255,0.18)",
    icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M4 4l16 16M4 20L20 4" stroke="rgba(255,255,255,0.85)" strokeWidth="2" strokeLinecap="round"/></svg> },
  { name: "WhatsApp", desc: "Messages & status", color: "#25D366", bg: "rgba(37,211,102,0.10)", border: "rgba(37,211,102,0.25)",
    icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" stroke="#25D366" strokeWidth="2"/><path d="M8 13c.5 1.5 2 3 4 3 .8 0 1.5-.2 2.1-.5l2.4.6-.6-2.3c.3-.6.5-1.3.5-2C16.4 9.5 14.4 8 12 8c-2.2 0-4 1.5-4 4 0 .4.05.8.15 1.2L8 13z" stroke="#25D366" strokeWidth="1.5" strokeLinejoin="round"/></svg> },
];

// ─── Theme configs ─────────────────────────────────────────
const THEMES = {
  dark:     { bg: "#020806", orb1: "#0f766e", orb2: "#047857", orb3: "#064e3b", cardBg: "rgba(5,16,12,0.78)",  label: "Dark" },
  midnight: { bg: "#080810", orb1: "#4c1d95", orb2: "#3730a3", orb3: "#1e1b4b", cardBg: "rgba(8,8,20,0.80)",  label: "Midnight" },
  forest:   { bg: "#030d06", orb1: "#14532d", orb2: "#166534", orb3: "#052e16", cardBg: "rgba(3,10,5,0.80)",  label: "Forest" },
};

const FONT_SIZES = { small: "13px", medium: "15px", large: "17px" };
const ACCENT_COLORS = ["#10b981", "#06b6d4", "#8b5cf6", "#f59e0b", "#ef4444", "#ec4899"];

// ─── Toggle ────────────────────────────────────────────────
function Toggle({ value, onChange, accent }) {
  const color = accent || "#10b981";
  return (
    <div onClick={() => onChange(!value)} style={{ width: 44, height: 24, borderRadius: 100, cursor: "pointer", flexShrink: 0, background: value ? color : "rgba(255,255,255,0.1)", border: `1px solid ${value ? color : "rgba(255,255,255,0.12)"}`, position: "relative", transition: "all 0.3s cubic-bezier(0.16,1,0.3,1)", boxShadow: value ? `0 0 10px ${color}55` : "none" }}>
      <div style={{ position: "absolute", top: 2, left: value ? 22 : 2, width: 18, height: 18, borderRadius: "50%", background: "#fff", transition: "left 0.3s cubic-bezier(0.16,1,0.3,1)", boxShadow: "0 1px 4px rgba(0,0,0,0.4)" }} />
    </div>
  );
}

// ─── Account Tab ───────────────────────────────────────────
// ─── Account Tab ───────────────────────────────────────────
function AccountTab() {
  const { accent, fontSize } = React.useContext(AppCtx);
  const { user: authUser, updateUser } = useAuth(); // Grabs REAL user data

  const [name, setName] = useState(authUser?.name || authUser?.username || "");
  const [username, setUsername] = useState(authUser?.username || "");
  const [bio, setBio] = useState(authUser?.bio || "");
  const [saved, setSaved] = useState(false);
  const [uploading, setUploading] = useState(false);
  
  const fileInputRef = useRef(null);
  const IMAGE_BASE_URL = "http://localhost:5001/images";

  // Safely construct the avatar URL
  const getAvatarUrl = (pic) => {
    if (!pic) return null;
    if (pic.startsWith("http") || pic.startsWith("data:")) return pic;
    return `${IMAGE_BASE_URL}/${pic}`;
  };

  const avatarSrc = getAvatarUrl(authUser?.profilePic) || null;
  const initials = (authUser?.username || "U")[0].toUpperCase();

  // REAL Image Upload Logic
  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("profilePic", file);
      const token = localStorage.getItem("token");
      
      const res = await fetch(`http://localhost:5001/api/users/${authUser._id || authUser.id}`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}` },
        body: formData
      });
      
      const data = await res.json();
      const updated = data?.data || data;
      
      if (updated?.profilePic) {
        // This updates your global state instantly!
        updateUser({ profilePic: updated.profilePic });
      }
    } catch (err) {
      console.error("Upload error:", err);
    } finally {
      setUploading(false);
    }
  };

  // REAL Text Save Logic
  const handleSave = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`http://localhost:5001/api/users/${authUser._id || authUser.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ name, username, bio })
      });
      
      const data = await res.json();
      const updated = data?.data || data;
      
      updateUser({ name: updated.name, username: updated.username, bio: updated.bio });

      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (error) {
      console.error("Save error", error);
    }
  };

  const inputStyle = { width: "100%", padding: "12px 14px", background: "rgba(0,0,0,0.3)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 12, color: "#fff", fontSize: fontSize, outline: "none", fontFamily: "inherit", boxSizing: "border-box", transition: "border-color 0.2s" };
  const labelStyle = { fontSize: "10px", fontWeight: 700, color: "rgba(255,255,255,0.35)", letterSpacing: "0.1em", textTransform: "uppercase" };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18, padding: "16px 18px", borderRadius: 16, background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}>
        <div style={{ position: "relative", flexShrink: 0, cursor: "pointer" }} onClick={() => fileInputRef.current?.click()}>
          {avatarSrc ? (
             <img src={avatarSrc} style={{ width: 64, height: 64, borderRadius: "50%", objectFit: "cover", border: `3px solid ${accent}55`, boxShadow: `0 0 18px ${accent}22` }} />
          ) : (
             <div style={{ width: 64, height: 64, borderRadius: "50%", background: accent, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28, fontWeight: 800, color: "#000" }}>{initials}</div>
          )}
          <div style={{ position: "absolute", bottom: 0, right: 0, width: 20, height: 20, borderRadius: "50%", background: accent, border: "2px solid #0a1210", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="#000" strokeWidth="3"><path d="M12 5v14M5 12h14"/></svg>
          </div>
        </div>
        <div>
          <div style={{ fontSize: fontSize, fontWeight: 700, color: "#fff" }}>{authUser?.username || "Your Name"}</div>
          <div style={{ fontSize: "11px", color: "rgba(255,255,255,0.35)", marginTop: 2 }}>@{authUser?.username}</div>
          <button onClick={() => fileInputRef.current?.click()} style={{ marginTop: 8, fontSize: "11px", fontWeight: 700, color: "#000", background: "#fff", border: "none", padding: "4px 12px", borderRadius: 100, cursor: "pointer" }}>
            {uploading ? "Uploading..." : "Change Photo"}
          </button>
          <input type="file" accept="image/*" ref={fileInputRef} style={{ display: "none" }} onChange={handleImageUpload} />
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        <label style={labelStyle}>Username</label>
        <div style={{ position: "relative" }}>
          <span style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", fontSize: fontSize, color: "rgba(255,255,255,0.3)" }}>@</span>
          <input value={username} onChange={e => setUsername(e.target.value)} style={{ ...inputStyle, paddingLeft: 26 }}
            onFocus={e => e.target.style.borderColor = `${accent}88`} onBlur={e => e.target.style.borderColor = "rgba(255,255,255,0.08)"} />
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        <label style={labelStyle}>Email Address</label>
        <input disabled value={authUser?.email || ""} style={{ ...inputStyle, color: "rgba(255,255,255,0.3)", cursor: "not-allowed", background: "rgba(0,0,0,0.15)" }} />
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        <label style={labelStyle}>Bio</label>
        <textarea value={bio} onChange={e => setBio(e.target.value)} rows={3} style={{ ...inputStyle, resize: "none" }}
          onFocus={e => e.target.style.borderColor = `${accent}88`} onBlur={e => e.target.style.borderColor = "rgba(255,255,255,0.08)"} />
        <div style={{ fontSize: "10px", color: "rgba(255,255,255,0.2)", textAlign: "right" }}>{bio.length}/150</div>
      </div>
      <div style={{ display: "flex", justifyContent: "flex-end", paddingTop: 6, borderTop: "1px solid rgba(255,255,255,0.06)" }}>
        <button onClick={handleSave} style={{ padding: "11px 28px", borderRadius: 100, fontSize: "13px", fontWeight: 700, background: saved ? `${accent}22` : `linear-gradient(135deg, ${accent}, #06b6d4)`, color: saved ? accent : "#000", border: saved ? `1px solid ${accent}55` : "none", cursor: "pointer", transition: "all 0.3s", boxShadow: saved ? "none" : `0 4px 18px ${accent}44`, fontFamily: "inherit" }}>
          {saved ? "✓ Saved!" : "Save Changes"}
        </button>
      </div>
    </div>
  );
}

// ─── Privacy Tab ───────────────────────────────────────────
function PrivacyTab() {
  const { accent } = React.useContext(AppCtx);
  const [s, setS] = useState({ privateAccount: false, showActivity: true, allowDMs: true, showFollowers: true, dataCollection: false, twoFactor: false });
  const set = (k, v) => setS(p => ({ ...p, [k]: v }));
  const rows = [
    { key: "privateAccount", label: "Private Account", desc: "Only approved followers can see your posts." },
    { key: "showActivity", label: "Show Activity Status", desc: "Let others see when you were last active." },
    { key: "allowDMs", label: "Allow Direct Messages", desc: "Restrict messages to followers only when off." },
    { key: "showFollowers", label: "Show Follower Count", desc: "Display follower/following counts on your profile." },
    { key: "dataCollection", label: "Personalised Recommendations", desc: "Use activity to improve content suggestions." },
    { key: "twoFactor", label: "Two-Factor Authentication", desc: "Extra security layer for your account.", highlight: true },
  ];
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      {rows.map(r => (
        <div key={r.key} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, padding: "15px 16px", borderRadius: 13, background: r.highlight && s[r.key] ? `${accent}10` : "rgba(255,255,255,0.02)", border: `1px solid ${r.highlight && s[r.key] ? `${accent}33` : "rgba(255,255,255,0.06)"}`, transition: "all 0.3s" }}>
          <div>
            <div style={{ fontSize: "13px", fontWeight: 600, color: r.highlight ? (s[r.key] ? accent : "#fff") : "#fff", marginBottom: 3, transition: "color 0.3s" }}>{r.label}</div>
            <div style={{ fontSize: "11px", color: "rgba(255,255,255,0.33)", lineHeight: 1.5 }}>{r.desc}</div>
          </div>
          <Toggle value={s[r.key]} onChange={v => set(r.key, v)} accent={accent} />
        </div>
      ))}
    </div>
  );
}

// ─── Notifications Tab ─────────────────────────────────────
function NotificationsTab() {
  const { accent } = React.useContext(AppCtx);
  const [n, setN] = useState({ likes: true, comments: true, follows: true, messages: true, reels: false, news: false, email: true, push: true });
  const set = (k, v) => setN(p => ({ ...p, [k]: v }));
  const groups = [
    { label: "Activity", items: [{ key: "likes", label: "Likes", desc: "When someone likes your post or reel" }, { key: "comments", label: "Comments", desc: "When someone comments on your content" }, { key: "follows", label: "New Followers", desc: "When someone starts following you" }, { key: "messages", label: "Direct Messages", desc: "New messages and chat activity" }] },
    { label: "Content", items: [{ key: "reels", label: "Trending Reels", desc: "When content you might like is trending" }, { key: "news", label: "Breaking News", desc: "ZYNK curated news alerts in your feed" }] },
    { label: "Delivery", items: [{ key: "push", label: "Push Notifications", desc: "Browser and mobile push alerts" }, { key: "email", label: "Email Digest", desc: "Weekly summary of your activity" }] },
  ];
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {groups.map(g => (
        <div key={g.label}>
          <div style={{ fontSize: "10px", fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", color: `${accent}99`, marginBottom: 8 }}>{g.label}</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {g.items.map(r => (
              <div key={r.key} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, padding: "13px 16px", borderRadius: 12, background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)" }}>
                <div>
                  <div style={{ fontSize: "13px", fontWeight: 600, color: "#fff", marginBottom: 2 }}>{r.label}</div>
                  <div style={{ fontSize: "11px", color: "rgba(255,255,255,0.3)" }}>{r.desc}</div>
                </div>
                <Toggle value={n[r.key]} onChange={v => set(r.key, v)} accent={accent} />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── Appearance Tab — FULLY WORKING ───────────────────────
function AppearanceTab({ appearance, setAppearance }) {
  const { accent } = React.useContext(AppCtx);

  const themes = Object.entries(THEMES).map(([id, t]) => ({ id, ...t }));

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>

      {/* Theme */}
      <div>
        <div style={{ fontSize: "10px", fontWeight: 700, color: "rgba(255,255,255,0.35)", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 12 }}>Theme</div>
        <div style={{ display: "flex", gap: 10 }}>
          {themes.map(t => {
            const active = appearance.theme === t.id;
            return (
              <div key={t.id} onClick={() => setAppearance(p => ({ ...p, theme: t.id }))} style={{ flex: 1, padding: "16px 10px", borderRadius: 14, cursor: "pointer", background: `linear-gradient(135deg, ${t.bg}, ${t.orb1}22)`, border: `2px solid ${active ? accent : "rgba(255,255,255,0.08)"}`, textAlign: "center", transition: "all 0.25s", boxShadow: active ? `0 0 20px ${accent}44` : "none", transform: active ? "scale(1.03)" : "scale(1)" }}>
                {/* Mini preview of orbs */}
                <div style={{ position: "relative", width: 36, height: 28, margin: "0 auto 8px", overflow: "hidden", borderRadius: 8 }}>
                  <div style={{ position: "absolute", top: -8, left: -4, width: 28, height: 28, borderRadius: "50%", background: t.orb1, filter: "blur(10px)", opacity: 0.7 }} />
                  <div style={{ position: "absolute", top: 4, right: -4, width: 20, height: 20, borderRadius: "50%", background: t.orb2, filter: "blur(8px)", opacity: 0.6 }} />
                </div>
                <div style={{ fontSize: "12px", fontWeight: 700, color: active ? "#fff" : "rgba(255,255,255,0.4)", transition: "color 0.2s" }}>{t.label}</div>
                {active && <div style={{ width: 16, height: 3, borderRadius: 2, background: accent, margin: "6px auto 0" }} />}
              </div>
            );
          })}
        </div>
      </div>

      {/* Accent colour */}
      <div>
        <div style={{ fontSize: "10px", fontWeight: 700, color: "rgba(255,255,255,0.35)", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 12 }}>Accent Colour</div>
        <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
          {ACCENT_COLORS.map(c => (
            <div key={c} onClick={() => setAppearance(p => ({ ...p, accent: c }))} style={{ width: 34, height: 34, borderRadius: "50%", background: c, cursor: "pointer", border: `3px solid ${accent === c ? "#fff" : "transparent"}`, boxShadow: accent === c ? `0 0 14px ${c}aa` : "none", transition: "all 0.22s", transform: accent === c ? "scale(1.18)" : "scale(1)" }} />
          ))}
          {/* Live preview swatch */}
          <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 8, padding: "6px 14px", borderRadius: 100, background: `${accent}18`, border: `1px solid ${accent}44` }}>
            <div style={{ width: 10, height: 10, borderRadius: "50%", background: accent }} />
            <span style={{ fontSize: "11px", color: accent, fontWeight: 600, fontFamily: "monospace" }}>{accent}</span>
          </div>
        </div>
      </div>

      {/* Font size */}
      <div>
        <div style={{ fontSize: "10px", fontWeight: 700, color: "rgba(255,255,255,0.35)", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 12 }}>Font Size</div>
        <div style={{ display: "flex", gap: 8 }}>
          {Object.entries(FONT_SIZES).map(([key, val]) => {
            const active = appearance.fontSize === key;
            return (
              <button key={key} onClick={() => setAppearance(p => ({ ...p, fontSize: key }))} style={{ flex: 1, padding: "12px", borderRadius: 12, cursor: "pointer", border: `1px solid ${active ? accent : "rgba(255,255,255,0.08)"}`, background: active ? `${accent}18` : "rgba(255,255,255,0.03)", color: active ? accent : "rgba(255,255,255,0.45)", fontSize: val, fontWeight: 700, fontFamily: "inherit", transition: "all 0.22s", boxShadow: active ? `0 0 14px ${accent}33` : "none", textTransform: "capitalize" }}>
                {key}
                <div style={{ fontSize: "9px", fontWeight: 400, opacity: 0.6, marginTop: 2 }}>{val}</div>
              </button>
            );
          })}
        </div>
        {/* Live preview */}
        <div style={{ marginTop: 10, padding: "12px 16px", borderRadius: 12, background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}>
          <span style={{ fontSize: "9px", fontWeight: 700, color: "rgba(255,255,255,0.28)", letterSpacing: "0.1em", textTransform: "uppercase", display: "block", marginBottom: 6 }}>Preview</span>
          <span style={{ fontSize: appearance.fontSize === "small" ? "13px" : appearance.fontSize === "large" ? "17px" : "15px", color: "#fff", fontWeight: 500 }}>The quick brown fox jumps over the lazy dog.</span>
        </div>
      </div>

      {/* Toggles */}
      {[
        { label: "Animations & Transitions", desc: "Smooth motion effects across the entire app", key: "animations" },
        { label: "Compact Mode", desc: "Reduce spacing — more content visible on screen", key: "compact" },
      ].map(r => (
        <div key={r.key} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, padding: "15px 18px", borderRadius: 13, background: appearance[r.key] ? `${accent}0d` : "rgba(255,255,255,0.02)", border: `1px solid ${appearance[r.key] ? `${accent}2a` : "rgba(255,255,255,0.06)"}`, transition: "all 0.3s" }}>
          <div>
            <div style={{ fontSize: "13px", fontWeight: 600, color: appearance[r.key] ? accent : "#fff", transition: "color 0.3s" }}>{r.label}</div>
            <div style={{ fontSize: "11px", color: "rgba(255,255,255,0.3)", marginTop: 2 }}>{r.desc}</div>
          </div>
          <Toggle value={appearance[r.key]} onChange={v => setAppearance(p => ({ ...p, [r.key]: v }))} accent={accent} />
        </div>
      ))}
    </div>
  );
}

// ─── Connected Apps Tab ────────────────────────────────────
function ConnectedAppsTab() {
  const { accent } = React.useContext(AppCtx);
  const [pulse, setPulse] = useState(0);
  const [connected, setConnected] = useState({});
  const [flash, setFlash] = useState(null);
  useEffect(() => { const id = setInterval(() => setPulse(p => (p + 1) % PLATFORMS.length), 1600); return () => clearInterval(id); }, []);
  const toggle = name => { setConnected(p => ({ ...p, [name]: !p[name] })); if (!connected[name]) { setFlash(name); setTimeout(() => setFlash(null), 2000); } };
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <div style={{ borderRadius: 16, border: "1px solid rgba(255,255,255,0.07)", background: "rgba(0,0,0,0.2)", padding: "20px 16px", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at 50% 0%, ${accent}0d 0%, transparent 65%)`, pointerEvents: "none" }} />
        <div style={{ fontSize: "10px", fontWeight: 700, letterSpacing: "0.12em", color: `${accent}88`, textTransform: "uppercase", textAlign: "center", marginBottom: 14 }}>Stop juggling. Start creating.</div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 7, justifyContent: "center", marginBottom: 16 }}>
          {PLATFORMS.map((p, i) => { const active = pulse === i; return <div key={p.name} style={{ display: "flex", alignItems: "center", gap: 6, padding: "5px 12px", borderRadius: 100, border: `1px solid ${active ? p.border : "rgba(255,255,255,0.07)"}`, background: active ? p.bg : "rgba(255,255,255,0.02)", transition: "all 0.4s cubic-bezier(0.16,1,0.3,1)", transform: active ? "translateY(-3px) scale(1.05)" : "scale(1)" }}>{p.icon}<span style={{ fontSize: "11px", fontWeight: 500, color: active ? p.color : "rgba(255,255,255,0.3)", transition: "color 0.4s" }}>{p.name}</span></div>; })}
        </div>
        <div style={{ display: "flex", alignItems: "center", marginBottom: 14 }}>
          <div style={{ flex: 1, height: 1, background: `linear-gradient(to right, transparent, ${accent}33)` }} />
          <div style={{ padding: "3px 12px", margin: "0 10px", borderRadius: 100, border: `1px solid ${accent}2a`, background: `${accent}0d`, fontSize: "9px", color: `${accent}bb`, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase" }}>All in ZYNK</div>
          <div style={{ flex: 1, height: 1, background: `linear-gradient(to left, transparent, ${accent}33)` }} />
        </div>
        <div style={{ display: "flex", justifyContent: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 20px", borderRadius: 100, background: `linear-gradient(135deg, ${accent}22, rgba(6,182,212,0.12))`, border: `1px solid ${accent}3a` }}>
            <div style={{ width: 20, height: 20, borderRadius: 6, background: `linear-gradient(135deg, ${accent}, #06b6d4)`, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 900, fontStyle: "italic", fontSize: "11px", color: "#000" }}>Z</div>
            <span style={{ fontSize: "13px", fontWeight: 700, color: "#fff" }}>ZYNK</span>
            <span style={{ fontSize: "10px", color: `${accent}88`, fontWeight: 500 }}>— your only app</span>
          </div>
        </div>
      </div>
      <div style={{ fontSize: "10px", fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", color: "rgba(255,255,255,0.25)" }}>Manage Connections</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
        {PLATFORMS.map(p => { const on = connected[p.name]; return (
          <div key={p.name} style={{ display: "flex", alignItems: "center", gap: 12, padding: "13px 15px", borderRadius: 13, border: `1px solid ${on ? p.border : "rgba(255,255,255,0.06)"}`, background: on ? p.bg : "rgba(0,0,0,0.1)", transition: "all 0.35s" }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: on ? p.bg : "rgba(255,255,255,0.04)", border: `1px solid ${on ? p.border : "rgba(255,255,255,0.07)"}`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{p.icon}</div>
            <div style={{ flex: 1 }}><div style={{ fontSize: "13px", fontWeight: 700, color: on ? p.color : "#fff", transition: "color 0.3s" }}>{p.name}</div><div style={{ fontSize: "11px", color: "rgba(255,255,255,0.3)", marginTop: 2 }}>{flash === p.name ? "✓ Link saved to profile" : on ? "Connected · Profile link active" : p.desc}</div></div>
            <button onClick={() => toggle(p.name)} style={{ padding: "6px 16px", borderRadius: 100, fontSize: "11px", fontWeight: 700, cursor: "pointer", border: `1px solid ${on ? p.border : "rgba(255,255,255,0.1)"}`, background: on ? p.bg : "rgba(255,255,255,0.04)", color: on ? p.color : "rgba(255,255,255,0.5)", fontFamily: "inherit", transition: "all 0.25s" }} onMouseEnter={e => e.currentTarget.style.transform = "scale(1.06)"} onMouseLeave={e => e.currentTarget.style.transform = "scale(1)"}>{on ? "Disconnect" : "Connect"}</button>
          </div>
        ); })}
      </div>
      <p style={{ fontSize: "11px", color: "rgba(255,255,255,0.16)", textAlign: "center", lineHeight: 1.7 }}>Connecting adds the platform link to your public ZYNK profile.<br/>We never post or read messages on your behalf.</p>
    </div>
  );
}

// ─── Creator Tools Tab ─────────────────────────────────────
function CreatorToolsTab() {
  const { accent } = React.useContext(AppCtx);
  const [s, setS] = useState({ analytics: true, collab: true, tips: true, monetization: false });
  const set = (k, v) => setS(p => ({ ...p, [k]: v }));
  const stats = [{ label: "Total Views", val: "24.8K", change: "+12%" }, { label: "Followers", val: "1,204", change: "+8%" }, { label: "Engagement", val: "6.4%", change: "+2.1%" }];
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 8 }}>
        {stats.map(st => <div key={st.label} style={{ padding: "14px 10px", borderRadius: 14, background: `${accent}0d`, border: `1px solid ${accent}22`, textAlign: "center" }}><div style={{ fontSize: "18px", fontWeight: 800, color: accent, letterSpacing: "-0.04em" }}>{st.val}</div><div style={{ fontSize: "10px", color: "rgba(255,255,255,0.35)", marginTop: 3 }}>{st.label}</div><div style={{ fontSize: "10px", color: accent, fontWeight: 600, marginTop: 3 }}>{st.change}</div></div>)}
      </div>
      {[{ key: "analytics", label: "Creator Analytics", desc: "Detailed stats on your posts, reels and vlogs" }, { key: "collab", label: "Collaboration Requests", desc: "Allow other creators to send you collab invites" }, { key: "tips", label: "Creator Tips", desc: "Best practices for growing your audience" }, { key: "monetization", label: "Monetisation", desc: "Enable future monetisation features when they launch", badge: "Soon" }].map(r => (
        <div key={r.key} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, padding: "14px 16px", borderRadius: 12, background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)" }}>
          <div><div style={{ display: "flex", alignItems: "center", gap: 8 }}><span style={{ fontSize: "13px", fontWeight: 600, color: "#fff" }}>{r.label}</span>{r.badge && <span style={{ fontSize: "8px", fontWeight: 700, padding: "2px 6px", borderRadius: 100, background: `${accent}1a`, color: `${accent}cc`, border: `1px solid ${accent}33`, letterSpacing: "0.06em" }}>{r.badge}</span>}</div><div style={{ fontSize: "11px", color: "rgba(255,255,255,0.3)", marginTop: 2 }}>{r.desc}</div></div>
          <Toggle value={s[r.key]} onChange={v => set(r.key, v)} accent={accent} />
        </div>
      ))}
    </div>
  );
}

// ─── Billing Tab ───────────────────────────────────────────
function BillingTab() {
  const { accent } = React.useContext(AppCtx);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <div style={{ padding: "22px", borderRadius: 16, background: `linear-gradient(135deg, ${accent}12, rgba(6,182,212,0.06))`, border: `1px solid ${accent}2a`, position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", top: -20, right: -20, width: 100, height: 100, borderRadius: "50%", background: `radial-gradient(circle, ${accent}14, transparent)` }} />
        <div style={{ fontSize: "10px", fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", color: `${accent}aa`, marginBottom: 6 }}>Current Plan</div>
        <div style={{ fontSize: "22px", fontWeight: 800, color: "#fff", letterSpacing: "-0.04em", marginBottom: 4 }}>Free Forever</div>
        <div style={{ fontSize: "12px", color: "rgba(255,255,255,0.35)", lineHeight: 1.5 }}>All core features included. No credit card required. Ever.</div>
      </div>
      <div style={{ fontSize: "10px", fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", color: "rgba(255,255,255,0.25)" }}>What's included</div>
      {["Unlimited posts, reels & vlogs", "Real-time chat with Socket.io", "Music profile integration", "Global feed & discovery", "Creator analytics dashboard", "500MB file uploads"].map(f => (
        <div key={f} style={{ display: "flex", alignItems: "center", gap: 12, padding: "11px 14px", borderRadius: 10, background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.05)" }}>
          <div style={{ width: 16, height: 16, borderRadius: "50%", background: `${accent}22`, border: `1px solid ${accent}44`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
            <svg width="8" height="8" viewBox="0 0 12 12" fill="none"><path d="M2 6l3 3 5-5" stroke={accent} strokeWidth="2" strokeLinecap="round"/></svg>
          </div>
          <span style={{ fontSize: "13px", color: "rgba(255,255,255,0.6)" }}>{f}</span>
        </div>
      ))}
    </div>
  );
}

// ─── Help Tab ──────────────────────────────────────────────
function HelpTab() {
  const { accent } = React.useContext(AppCtx);
  const [open, setOpen] = useState(null);
  const faqs = [
    { q: "How do I reset my password?", a: "Go to the login page and click 'Forgot password'. You'll receive a reset link at your registered email." },
    { q: "Why isn't my video uploading?", a: "Check that your file is under 500MB. Supported formats are MP4, MOV, and WebM. Make sure your connection is stable." },
    { q: "How do real-time messages work?", a: "ZYNK uses Socket.io WebSockets so messages are delivered instantly with no page refresh." },
    { q: "Can I delete my account?", a: "Yes. Contact support below and we'll permanently delete all your data within 48 hours." },
    { q: "How do I report a user?", a: "Visit their profile, tap the three-dot menu, and select 'Report'. Our team reviews all reports within 24 hours." },
  ];
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 4 }}>
        {[{ label: "Contact Support", icon: "M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z", color: accent }, { label: "Community Discord", icon: "M17 8h2a2 2 0 012 2v6a2 2 0 01-2 2h-2v4l-4-4H9a1.994 1.994 0 01-1.414-.586m0 0L11 14h4a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2v4l.586-.586z", color: "#8b5cf6" }].map(b => (
          <button key={b.label} style={{ padding: "14px", borderRadius: 12, background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", gap: 7, transition: "all 0.2s", fontFamily: "inherit" }} onMouseEnter={e => { e.currentTarget.style.background = "rgba(255,255,255,0.06)"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.13)"; }} onMouseLeave={e => { e.currentTarget.style.background = "rgba(255,255,255,0.03)"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.07)"; }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={b.color} strokeWidth="1.5" strokeLinecap="round"><path d={b.icon}/></svg>
            <span style={{ fontSize: "12px", fontWeight: 600, color: "rgba(255,255,255,0.55)" }}>{b.label}</span>
          </button>
        ))}
      </div>
      <div style={{ fontSize: "10px", fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", color: "rgba(255,255,255,0.25)" }}>FAQs</div>
      {faqs.map((f, i) => (
        <div key={i} onClick={() => setOpen(open === i ? null : i)} style={{ borderRadius: 12, background: "rgba(255,255,255,0.02)", border: `1px solid ${open === i ? `${accent}33` : "rgba(255,255,255,0.06)"}`, overflow: "hidden", cursor: "pointer", transition: "border-color 0.25s" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "13px 16px", gap: 12 }}>
            <span style={{ fontSize: "13px", fontWeight: 600, color: open === i ? "#fff" : "rgba(255,255,255,0.6)" }}>{f.q}</span>
            <span style={{ color: "rgba(255,255,255,0.3)", fontSize: "17px", flexShrink: 0, display: "inline-block", transform: open === i ? "rotate(45deg)" : "rotate(0)", transition: "transform 0.3s" }}>+</span>
          </div>
          {open === i && <div style={{ padding: "0 16px 14px", fontSize: "12px", color: "rgba(255,255,255,0.38)", lineHeight: 1.65 }}>{f.a}</div>}
        </div>
      ))}
    </div>
  );
}

// ─── Tab registry ──────────────────────────────────────────
const TABS = [
  { id: "Account",          icon: "M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z",                                                                                                                                          Comp: AccountTab },
  { id: "Privacy & Safety", icon: "M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z",              Comp: PrivacyTab },
  { id: "Notifications",    icon: "M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9",             Comp: NotificationsTab },
  { id: "Appearance",       icon: "M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01",         Comp: null },
  { id: "Connected Apps",   icon: "M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1",                                                                          Comp: ConnectedAppsTab, badge: "NEW" },
  { id: "Creator Tools",    icon: "M11 4a2 2 0 114 0v1a1 1 0 001 1h3a1 1 0 011 1v3a1 1 0 01-1 1h-1a2 2 0 100 4h1a1 1 0 011 1v3a1 1 0 01-1 1h-3a1 1 0 01-1-1v-1a2 2 0 10-4 0v1a1 1 0 01-1 1H7a1 1 0 01-1-1v-3a1 1 0 00-1-1H4a2 2 0 110-4h1a1 1 0 001-1V7a1 1 0 011-1h3a1 1 0 001-1V4z", Comp: CreatorToolsTab },
  { id: "Billing",          icon: "M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z",                                                                                                                      Comp: BillingTab },
  { id: "Help & Support",   icon: "M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z",                                                  Comp: HelpTab },
];

// ─── Main ──────────────────────────────────────────────────
export default function Settings() {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const [activeTab, setActiveTab] = useState("Account");
  const contentRef = useRef(null);

  // All appearance state lives here so it applies to the whole page
  const [appearance, setAppearance] = useState({
    theme: "dark",
    accent: "#10b981",
    fontSize: "medium",
    animations: true,
    compact: false,
  });

  const theme = THEMES[appearance.theme];
  const fontSize = FONT_SIZES[appearance.fontSize];
  const accent = appearance.accent;

  const handleTab = id => { setActiveTab(id); if (contentRef.current) contentRef.current.scrollTop = 0; };

  const navCls = "w-7 h-7 text-gray-400 transition-all duration-300 cursor-pointer hover:scale-110";

  const Active = TABS.find(t => t.id === activeTab);

  return (
    <AppCtx.Provider value={{ accent, fontSize, animations: appearance.animations, compact: appearance.compact }}>
      <div style={{ minHeight: "100vh", color: "#fff", overflowX: "hidden", fontFamily: "inherit", background: theme.bg, fontSize, transition: "background 0.5s, font-size 0.3s" }}>

        {/* ── Aurora background — NO grain, just smooth orbs ── */}
        <div style={{ position: "fixed", inset: 0, zIndex: 0, overflow: "hidden" }}>
          {/* Main orbs — smooth, no texture */}
          <div style={{ position: "absolute", top: "-25%", left: "10%", width: "75vw", height: "65vw", borderRadius: "50%", background: theme.orb1, filter: "blur(120px)", opacity: 0.35, transition: "background 0.6s" }} />
          <div style={{ position: "absolute", top: "-5%", left: "-15%", width: "45vw", height: "45vw", borderRadius: "50%", background: theme.orb2, filter: "blur(130px)", opacity: 0.3, transition: "background 0.6s" }} />
          <div style={{ position: "absolute", top: "45%", right: "-10%", width: "55vw", height: "55vw", borderRadius: "50%", background: theme.orb3, filter: "blur(140px)", opacity: 0.25, transition: "background 0.6s" }} />
          {/* Accent orb that changes with accent colour */}
          <div style={{ position: "absolute", bottom: "10%", left: "30%", width: "40vw", height: "30vw", borderRadius: "50%", background: accent, filter: "blur(150px)", opacity: 0.06, transition: "background 0.4s" }} />
          {/* Dark overlay to deepen — NO noise/grain */}
          <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.45)" }} />
        </div>

        {/* Left nav */}
        <aside style={{ position: "fixed", left: 16, top: 32, bottom: 32, width: 80, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "space-between", paddingTop: 40, paddingBottom: 40, background: "rgba(10,18,16,0.65)", backdropFilter: "blur(32px)", border: "1px solid rgba(255,255,255,0.08)", boxShadow: "0 30px 60px rgba(0,0,0,0.7)", zIndex: 100, borderRadius: 48 }}>
          <div onClick={() => navigate('/home')} style={{ width: 46, height: 46, background: accent, color: "#000", borderRadius: 14, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 900, fontStyle: "italic", fontSize: 18, cursor: "pointer", boxShadow: `0 0 22px ${accent}66`, transition: "transform 0.2s, box-shadow 0.2s, background 0.4s" }} onMouseEnter={e => e.currentTarget.style.transform = "scale(1.1)"} onMouseLeave={e => e.currentTarget.style.transform = "scale(1)"}>Z</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 36 }}>
            {[
              { path: '/home',    d: "M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" },
              { path: '/reels',   d: "M21 12a9 9 0 11-18 0 9 9 0 0118 0zM15.91 11.672a.375.375 0 010 .656l-5.603 3.113a.375.375 0 01-.557-.328V8.887c0-.286.307-.466.557-.327l5.603 3.112z" },
              { path: '/vlogs',   d: "M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" },
              { path: '/music',   d: "M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" },
              { path: '/chat',    d: "M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" },
            ].map(({ path, d }) => (
              <svg key={path} onClick={() => navigate(path)} width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ cursor: "pointer", transition: "all 0.2s" }} onMouseEnter={e => { e.currentTarget.style.stroke = accent; e.currentTarget.style.transform = "scale(1.12)"; e.currentTarget.style.filter = `drop-shadow(0 0 8px ${accent})`; }} onMouseLeave={e => { e.currentTarget.style.stroke = "rgba(255,255,255,0.4)"; e.currentTarget.style.transform = "scale(1)"; e.currentTarget.style.filter = "none"; }}>
                <path d={d} />
              </svg>
            ))}
          </div>
          <div style={{ width: 42, height: 42, borderRadius: "50%", border: "2px solid rgba(255,255,255,0.15)", overflow: "hidden", cursor: "pointer", transition: "all 0.2s" }} onClick={() => navigate('/profile')} onMouseEnter={e => { e.currentTarget.style.borderColor = accent; e.currentTarget.style.transform = "scale(1.1)"; }} onMouseLeave={e => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.15)"; e.currentTarget.style.transform = "scale(1)"; }}>
            <img src="https://i.pravatar.cc/150?u=me" alt="Me" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </div>
        </aside>

        {/* Main */}
        <main style={{ position: "relative", zIndex: 10, minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "32px 24px 32px 128px" }}>

          {/* ── BIG UNIFIED FLOATING CARD ── */}
          <div style={{
            width: "100%", maxWidth: 1060,
            borderRadius: 30,
            border: "1px solid rgba(255,255,255,0.07)",
            background: theme.cardBg,
            backdropFilter: "blur(52px)",
            WebkitBackdropFilter: "blur(52px)",
            boxShadow: `0 50px 130px rgba(0,0,0,0.8), 0 0 0 1px ${accent}0a, inset 0 1px 0 rgba(255,255,255,0.05)`,
            display: "flex",
            overflow: "hidden",
            minHeight: 680,
            transition: "background 0.5s, box-shadow 0.4s",
          }}>

            {/* SIDEBAR */}
            <div style={{ width: 220, flexShrink: 0, borderRight: "1px solid rgba(255,255,255,0.05)", background: "rgba(0,0,0,0.15)", display: "flex", flexDirection: "column", padding: "28px 12px 22px" }}>
              <div style={{ paddingLeft: 10, marginBottom: 24 }}>
                <div style={{ fontSize: "17px", fontWeight: 800, color: "#fff", letterSpacing: "-0.03em" }}>Settings</div>
                <div style={{ fontSize: "11px", color: "rgba(255,255,255,0.22)", marginTop: 2 }}>Manage your account</div>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 2, flex: 1 }}>
                {TABS.map(tab => {
                  const isActive = activeTab === tab.id;
                  return (
                    <button key={tab.id} onClick={() => handleTab(tab.id)} style={{ display: "flex", alignItems: "center", gap: 9, padding: "9px 10px", borderRadius: 10, border: "none", cursor: "pointer", background: isActive ? `${accent}18` : "transparent", color: isActive ? accent : "rgba(255,255,255,0.4)", fontFamily: "inherit", fontSize: "12px", fontWeight: isActive ? 700 : 500, letterSpacing: "-0.01em", textAlign: "left", transition: "all 0.2s", outline: "none", boxShadow: isActive ? `inset 0 0 0 1px ${accent}2a` : "none" }}
                      onMouseEnter={e => { if (!isActive) { e.currentTarget.style.background = "rgba(255,255,255,0.04)"; e.currentTarget.style.color = "rgba(255,255,255,0.7)"; }}}
                      onMouseLeave={e => { if (!isActive) { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "rgba(255,255,255,0.4)"; }}}
                    >
                      <div style={{ width: 3, height: 16, borderRadius: 2, background: isActive ? accent : "transparent", flexShrink: 0, transition: "background 0.2s" }} />
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}><path d={tab.icon} /></svg>
                      <span style={{ flex: 1 }}>{tab.id}</span>
                      {tab.badge && <span style={{ fontSize: "7px", fontWeight: 800, padding: "2px 5px", borderRadius: 100, background: `${accent}1a`, color: `${accent}cc`, border: `1px solid ${accent}2a`, letterSpacing: "0.06em" }}>{tab.badge}</span>}
                    </button>
                  );
                })}
              </div>
              <div style={{ borderTop: "1px solid rgba(255,255,255,0.05)", paddingTop: 14, marginTop: 8 }}>
                <button onClick={async () => { await logout(); navigate("/", { replace: true }); }} style={{ display: "flex", alignItems: "center", gap: 9, width: "100%", padding: "9px 10px", borderRadius: 10, border: "none", cursor: "pointer", background: "transparent", color: "rgba(239,68,68,0.6)", fontFamily: "inherit", fontSize: "12px", fontWeight: 600, transition: "all 0.2s" }} onMouseEnter={e => { e.currentTarget.style.background = "rgba(239,68,68,0.08)"; e.currentTarget.style.color = "#ef4444"; }} onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "rgba(239,68,68,0.6)"; }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/></svg>
                  Log Out
                </button>
              </div>
            </div>

            {/* CONTENT PANEL */}
            <div ref={contentRef} style={{ flex: 1, padding: "30px 36px", overflowY: "auto", maxHeight: "90vh" }}>
              <div style={{ marginBottom: 22, paddingBottom: 16, borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                <h2 style={{ fontSize: "19px", fontWeight: 800, color: "#fff", letterSpacing: "-0.03em", margin: 0 }}>{activeTab}</h2>
              </div>
              <div key={activeTab} style={{ animation: appearance.animations ? "fadeIn 0.22s ease" : "none" }}>
                {activeTab === "Appearance"
                  ? <AppearanceTab appearance={appearance} setAppearance={setAppearance} />
                  : Active?.Comp ? <Active.Comp /> : null}
              </div>
            </div>

          </div>
        </main>

        <style>{`
          @keyframes fadeIn { from { opacity:0; transform:translateY(8px); } to { opacity:1; transform:translateY(0); } }
          ::-webkit-scrollbar { width: 3px; }
          ::-webkit-scrollbar-track { background: transparent; }
          ::-webkit-scrollbar-thumb { background: ${accent}33; border-radius: 10px; }
          ::-webkit-scrollbar-thumb:hover { background: ${accent}66; }
          * { box-sizing: border-box; }
        `}</style>
      </div>
    </AppCtx.Provider>
  );
}