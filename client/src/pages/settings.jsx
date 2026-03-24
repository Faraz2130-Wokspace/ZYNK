import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

// ─── Appearance context (applied to the whole page) ────────
const AppCtx = React.createContext({});

// ─── Platform data ─────────────────────────────────────────
const PLATFORMS = [
  { name: "Instagram", desc: "Photos, stories & reels", color: "#E1306C", bg: "rgba(225,48,108,0.10)", border: "rgba(225,48,108,0.25)", icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><rect x="2" y="2" width="20" height="20" rx="5" stroke="#E1306C" strokeWidth="2"/><circle cx="12" cy="12" r="4" stroke="#E1306C" strokeWidth="2"/><circle cx="17.5" cy="6.5" r="1.5" fill="#E1306C"/></svg> },
  { name: "YouTube", desc: "Videos, shorts & vlogs", color: "#FF4444", bg: "rgba(255,68,68,0.10)", border: "rgba(255,68,68,0.25)", icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><rect x="2" y="5" width="20" height="14" rx="4" stroke="#FF4444" strokeWidth="2"/><polygon points="10,9 16,12 10,15" fill="#FF4444"/></svg> },
  { name: "Spotify", desc: "Music & playlists", color: "#1DB954", bg: "rgba(29,185,84,0.10)", border: "rgba(29,185,84,0.25)", icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" stroke="#1DB954" strokeWidth="2"/><path d="M8 10.5c2.5-1 5.5-1 8 0" stroke="#1DB954" strokeWidth="1.5" strokeLinecap="round"/><path d="M8.5 13c2-0.8 4.5-0.8 7 0" stroke="#1DB954" strokeWidth="1.5" strokeLinecap="round"/><path d="M9 15.5c1.5-0.6 3.5-0.6 6 0" stroke="#1DB954" strokeWidth="1.5" strokeLinecap="round"/></svg> },
  { name: "Twitter / X", desc: "Tweets & threads", color: "rgba(255,255,255,0.85)", bg: "rgba(255,255,255,0.06)", border: "rgba(255,255,255,0.18)", icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M4 4l16 16M4 20L20 4" stroke="rgba(255,255,255,0.85)" strokeWidth="2" strokeLinecap="round"/></svg> },
  { name: "WhatsApp", desc: "Messages & status", color: "#25D366", bg: "rgba(37,211,102,0.10)", border: "rgba(37,211,102,0.25)", icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" stroke="#25D366" strokeWidth="2"/><path d="M8 13c.5 1.5 2 3 4 3 .8 0 1.5-.2 2.1-.5l2.4.6-.6-2.3c.3-.6.5-1.3.5-2C16.4 9.5 14.4 8 12 8c-2.2 0-4 1.5-4 4 0 .4.05.8.15 1.2L8 13z" stroke="#25D366" strokeWidth="1.5" strokeLinejoin="round"/></svg> },
];

const THEMES = {
  dark:     { bg: "#050505", orb1: "#0f766e", orb2: "#047857", orb3: "#064e3b", cardBg: "rgba(10,12,16,0.5)",  label: "Dark" },
  midnight: { bg: "#080810", orb1: "#4c1d95", orb2: "#3730a3", orb3: "#1e1b4b", cardBg: "rgba(8,8,20,0.5)",  label: "Midnight" },
  forest:   { bg: "#030d06", orb1: "#14532d", orb2: "#166534", orb3: "#052e16", cardBg: "rgba(3,10,5,0.5)",  label: "Forest" },
};

const FONT_SIZES = { small: "13px", medium: "15px", large: "17px" };
const ACCENT_COLORS = ["#10b981", "#06b6d4", "#8b5cf6", "#f59e0b", "#ef4444", "#ec4899"];

// ─── Premium UI Components ───────────────────────────────────────────────
function Toggle({ value, onChange, accent }) {
  const color = accent || "#10b981";
  return (
    <div onClick={() => onChange(!value)} className="w-11 h-6 rounded-full cursor-pointer shrink-0 relative transition-all duration-300 border" style={{ background: value ? color : "rgba(255,255,255,0.05)", borderColor: value ? color : "rgba(255,255,255,0.1)", boxShadow: value ? `0 0 15px ${color}66` : "none" }}>
      <div className="absolute top-[2px] w-[18px] h-[18px] rounded-full bg-white shadow-md transition-all duration-300" style={{ left: value ? "22px" : "2px" }} />
    </div>
  );
}

// ─── Account Tab ───────────────────────────────────────────
function AccountTab() {
  const { accent, fontSize } = React.useContext(AppCtx);
  const { user: authUser, updateUser } = useAuth(); 

  const [name, setName] = useState(authUser?.name || authUser?.username || "");
  const [username, setUsername] = useState(authUser?.username || "");
  const [bio, setBio] = useState(authUser?.bio || "");
  const [saved, setSaved] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [focusField, setFocusField] = useState(null); // For custom glow
  
  const fileInputRef = useRef(null);
  const IMAGE_BASE_URL = "http://localhost:5001/images";

  const getAvatarUrl = (pic) => {
    if (!pic) return null;
    if (pic.startsWith("http") || pic.startsWith("data:")) return pic;
    return `${IMAGE_BASE_URL}/${pic}`;
  };

  const avatarSrc = getAvatarUrl(authUser?.profilePic) || null;
  const initials = (authUser?.username || "U")[0].toUpperCase();

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("profilePic", file);
      const token = localStorage.getItem("token");
      const res = await fetch(`http://localhost:5001/api/users/${authUser._id || authUser.id}`, {
        method: "PUT", headers: { Authorization: `Bearer ${token}` }, body: formData
      });
      const data = await res.json();
      const updated = data?.data || data;
      if (updated?.profilePic) updateUser({ profilePic: updated.profilePic });
    } catch (err) { console.error("Upload error:", err); } finally { setUploading(false); }
  };

  const handleSave = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`http://localhost:5001/api/users/${authUser._id || authUser.id}`, {
        method: "PUT", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ name, username, bio })
      });
      const data = await res.json();
      const updated = data?.data || data;
      updateUser({ name: updated.name, username: updated.username, bio: updated.bio });
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (error) { console.error("Save error", error); }
  };

  return (
    <div className="flex flex-col gap-8 max-w-2xl animate-[fadeIn_0.3s_ease]">
      
      {/* Profile Section */}
      <div className="flex items-center gap-6 p-6 rounded-2xl bg-white/[0.02] border border-white/[0.05] backdrop-blur-xl shadow-lg">
        <div className="relative shrink-0 cursor-pointer group" onClick={() => fileInputRef.current?.click()}>
          {/* Glowing Ring */}
          <div className="absolute -inset-1 rounded-full opacity-50 blur-md group-hover:opacity-100 transition-opacity duration-300" style={{ background: accent }} />
          
          <div className="relative w-20 h-20 rounded-full p-[3px] bg-[#0a0c10] z-10">
            {avatarSrc ? (
              <img src={avatarSrc} className="w-full h-full rounded-full object-cover border border-white/10" />
            ) : (
              <div className="w-full h-full rounded-full flex items-center justify-center text-3xl font-black text-black" style={{ background: accent }}>{initials}</div>
            )}
          </div>
          <div className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-[#0a0c10] border border-white/10 flex items-center justify-center z-20 group-hover:scale-110 transition-transform">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3"><path d="M12 5v14M5 12h14"/></svg>
          </div>
        </div>
        
        <div>
          <h3 className="text-lg font-bold text-white mb-1">{authUser?.username || "Your Name"}</h3>
          <p className="text-sm text-white/40 mb-3">@{authUser?.username}</p>
          <button onClick={() => fileInputRef.current?.click()} className="px-5 py-2 rounded-full text-xs font-bold text-black bg-white hover:bg-white/90 hover:scale-105 active:scale-95 transition-all shadow-[0_0_15px_rgba(255,255,255,0.2)]">
            {uploading ? "Uploading..." : "Change Photo"}
          </button>
          <input type="file" accept="image/*" ref={fileInputRef} className="hidden" onChange={handleImageUpload} />
        </div>
      </div>

      {/* Input Fields */}
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-2 relative">
          <label className="text-[11px] font-bold text-white/40 uppercase tracking-widest ml-1">Username</label>
          <div className="relative transition-all duration-300 rounded-xl" style={{ boxShadow: focusField === 'username' ? `0 0 0 1px ${accent}44, 0 0 20px ${accent}1a` : 'none' }}>
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30 font-medium">@</span>
            <input value={username} onChange={e => setUsername(e.target.value)} onFocus={() => setFocusField('username')} onBlur={() => setFocusField(null)}
              className="w-full bg-white/[0.03] border border-white/[0.06] rounded-xl pl-10 pr-4 py-3.5 text-white outline-none focus:bg-white/[0.05] transition-colors" style={{ fontSize }} />
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-[11px] font-bold text-white/40 uppercase tracking-widest ml-1">Email Address</label>
          <input disabled value={authUser?.email || ""} className="w-full bg-black/40 border border-white/[0.03] rounded-xl px-4 py-3.5 text-white/30 cursor-not-allowed" style={{ fontSize }} />
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-[11px] font-bold text-white/40 uppercase tracking-widest ml-1">Bio</label>
          <div className="relative transition-all duration-300 rounded-xl" style={{ boxShadow: focusField === 'bio' ? `0 0 0 1px ${accent}44, 0 0 20px ${accent}1a` : 'none' }}>
            <textarea value={bio} onChange={e => setBio(e.target.value)} rows={3} onFocus={() => setFocusField('bio')} onBlur={() => setFocusField(null)}
              className="w-full bg-white/[0.03] border border-white/[0.06] rounded-xl px-4 py-3.5 text-white outline-none resize-none glass-scroll focus:bg-white/[0.05] transition-colors" style={{ fontSize }} />
          </div>
          <div className="text-[10px] text-white/30 text-right font-medium">{bio.length}/150</div>
        </div>
      </div>

      {/* Save Button */}
      <div className="pt-6 border-t border-white/[0.05] flex justify-end">
        <button onClick={handleSave} className="px-8 py-3.5 rounded-full text-black text-sm font-bold transition-all duration-300 hover:-translate-y-1 active:translate-y-0"
          style={{ background: saved ? "white" : accent, boxShadow: saved ? `0 0 30px rgba(255,255,255,0.4)` : `0 10px 30px -10px ${accent}` }}>
          {saved ? "✓ Saved Perfectly!" : "Save Changes"}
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
    <div className="flex flex-col gap-3 max-w-2xl animate-[fadeIn_0.3s_ease]">
      {rows.map(r => (
        <div key={r.key} className="flex items-center justify-between gap-4 p-5 rounded-2xl border transition-all duration-300 hover:bg-white/[0.04]"
          style={{ background: r.highlight && s[r.key] ? `${accent}10` : "rgba(255,255,255,0.02)", borderColor: r.highlight && s[r.key] ? `${accent}33` : "rgba(255,255,255,0.05)" }}>
          <div>
            <div className="text-[14px] font-bold mb-1 transition-colors" style={{ color: r.highlight && s[r.key] ? accent : "white" }}>{r.label}</div>
            <div className="text-[12px] text-white/40 leading-relaxed font-medium">{r.desc}</div>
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
  ];

  return (
    <div className="flex flex-col gap-8 max-w-2xl animate-[fadeIn_0.3s_ease]">
      {groups.map(g => (
        <div key={g.label}>
          <div className="text-[10px] font-bold uppercase tracking-[0.15em] mb-4 pl-1" style={{ color: accent }}>{g.label}</div>
          <div className="flex flex-col gap-3">
            {g.items.map(r => (
              <div key={r.key} className="flex items-center justify-between gap-4 p-5 rounded-2xl bg-white/[0.02] border border-white/[0.05] hover:bg-white/[0.04] transition-all duration-300">
                <div>
                  <div className="text-[14px] font-bold text-white mb-1">{r.label}</div>
                  <div className="text-[12px] text-white/40 font-medium">{r.desc}</div>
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

// ─── Appearance Tab ───────────────────────────────────────
function AppearanceTab({ appearance, setAppearance }) {
  const { accent } = React.useContext(AppCtx);
  const themes = Object.entries(THEMES).map(([id, t]) => ({ id, ...t }));

  return (
    <div className="flex flex-col gap-10 max-w-2xl animate-[fadeIn_0.3s_ease]">
      {/* Theme */}
      <div>
        <div className="text-[10px] font-bold text-white/40 uppercase tracking-[0.15em] mb-4 pl-1">Theme</div>
        <div className="grid grid-cols-3 gap-4">
          {themes.map(t => {
            const active = appearance.theme === t.id;
            return (
              <div key={t.id} onClick={() => setAppearance(p => ({ ...p, theme: t.id }))} 
                className="p-5 rounded-2xl cursor-pointer text-center transition-all duration-300 hover:scale-[1.02]"
                style={{ background: `linear-gradient(135deg, ${t.bg}, ${t.orb1}33)`, border: `2px solid ${active ? accent : "rgba(255,255,255,0.05)"}`, boxShadow: active ? `0 10px 30px -10px ${accent}66` : "none" }}>
                <div className="relative w-12 h-8 mx-auto mb-4 rounded-xl overflow-hidden bg-black/50 border border-white/10">
                  <div className="absolute -top-2 -left-2 w-8 h-8 rounded-full blur-md opacity-80" style={{ background: t.orb1 }} />
                  <div className="absolute top-2 -right-2 w-6 h-6 rounded-full blur-md opacity-80" style={{ background: t.orb2 }} />
                </div>
                <div className="text-sm font-bold transition-colors" style={{ color: active ? "white" : "rgba(255,255,255,0.4)" }}>{t.label}</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Accent colour */}
      <div>
        <div className="text-[10px] font-bold text-white/40 uppercase tracking-[0.15em] mb-4 pl-1">Accent Colour</div>
        <div className="flex flex-wrap gap-4 items-center p-5 rounded-2xl bg-white/[0.02] border border-white/[0.05]">
          {ACCENT_COLORS.map(c => (
            <div key={c} onClick={() => setAppearance(p => ({ ...p, accent: c }))} 
              className="w-10 h-10 rounded-full cursor-pointer transition-all duration-300 hover:scale-110"
              style={{ background: c, border: `3px solid ${accent === c ? "white" : "transparent"}`, boxShadow: accent === c ? `0 0 20px ${c}88` : "none", transform: accent === c ? "scale(1.15)" : "scale(1)" }} />
          ))}
        </div>
      </div>

      {/* Toggles */}
      <div className="flex flex-col gap-3">
        {[
          { label: "Smooth Animations", desc: "Enable physics-based motion across the app", key: "animations" },
          { label: "Compact Mode", desc: "Reduce padding to fit more content on screen", key: "compact" },
        ].map(r => (
          <div key={r.key} className="flex items-center justify-between gap-4 p-5 rounded-2xl border transition-all duration-300"
            style={{ background: appearance[r.key] ? `${accent}10` : "rgba(255,255,255,0.02)", borderColor: appearance[r.key] ? `${accent}33` : "rgba(255,255,255,0.05)" }}>
            <div>
              <div className="text-[14px] font-bold mb-1 transition-colors" style={{ color: appearance[r.key] ? accent : "white" }}>{r.label}</div>
              <div className="text-[12px] text-white/40 font-medium">{r.desc}</div>
            </div>
            <Toggle value={appearance[r.key]} onChange={v => setAppearance(p => ({ ...p, [r.key]: v }))} accent={accent} />
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Connected Apps & Billing & Help (Premium Upgrades) ─────────
// Using similar structural upgrades to make them match the glassmorphism theme
function ConnectedAppsTab() {
  const { accent } = React.useContext(AppCtx);
  const [connected, setConnected] = useState({});
  const toggle = name => setConnected(p => ({ ...p, [name]: !p[name] }));
  
  return (
    <div className="flex flex-col gap-4 max-w-2xl animate-[fadeIn_0.3s_ease]">
      {PLATFORMS.map(p => { 
        const on = connected[p.name]; 
        return (
        <div key={p.name} className="flex items-center gap-4 p-5 rounded-2xl border transition-all duration-300 hover:bg-white/[0.04]"
          style={{ background: on ? p.bg : "rgba(255,255,255,0.02)", borderColor: on ? p.border : "rgba(255,255,255,0.05)" }}>
          <div className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0 border" style={{ background: on ? p.bg : "rgba(255,255,255,0.02)", borderColor: on ? p.border : "rgba(255,255,255,0.05)" }}>{p.icon}</div>
          <div className="flex-1">
            <div className="text-[15px] font-bold transition-colors" style={{ color: on ? p.color : "white" }}>{p.name}</div>
            <div className="text-[12px] text-white/40 mt-1">{on ? "Connected • Profile link active" : p.desc}</div>
          </div>
          <button onClick={() => toggle(p.name)} className="px-5 py-2 rounded-full text-xs font-bold transition-all duration-300 hover:scale-105 active:scale-95 border"
            style={{ background: on ? p.bg : "rgba(255,255,255,0.05)", borderColor: on ? p.border : "rgba(255,255,255,0.1)", color: on ? p.color : "white" }}>
            {on ? "Disconnect" : "Connect"}
          </button>
        </div>
      ); })}
    </div>
  );
}

function CreatorToolsTab() {
  const { accent } = React.useContext(AppCtx);
  const [s, setS] = useState({ analytics: true, collab: true, monetization: false });
  const set = (k, v) => setS(p => ({ ...p, [k]: v }));
  return (
    <div className="flex flex-col gap-6 max-w-2xl animate-[fadeIn_0.3s_ease]">
      <div className="grid grid-cols-3 gap-4">
        {[{ label: "Total Views", val: "24.8K" }, { label: "Followers", val: "1,204" }, { label: "Engagement", val: "6.4%" }].map(st => (
          <div key={st.label} className="p-5 rounded-2xl border text-center" style={{ background: `${accent}10`, borderColor: `${accent}33` }}>
            <div className="text-2xl font-black mb-1 drop-shadow-md" style={{ color: accent }}>{st.val}</div>
            <div className="text-xs font-bold text-white/50 uppercase tracking-wider">{st.label}</div>
          </div>
        ))}
      </div>
      <div className="flex flex-col gap-3">
        {[{ key: "analytics", label: "Creator Analytics", desc: "Detailed stats on your posts, reels and vlogs" }, { key: "monetization", label: "Monetisation", desc: "Enable future monetisation features", badge: "Soon" }].map(r => (
          <div key={r.key} className="flex items-center justify-between gap-4 p-5 rounded-2xl bg-white/[0.02] border border-white/[0.05]">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[14px] font-bold text-white">{r.label}</span>
                {r.badge && <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded-full border" style={{ background: `${accent}20`, color: accent, borderColor: `${accent}40` }}>{r.badge}</span>}
              </div>
              <div className="text-[12px] text-white/40">{r.desc}</div>
            </div>
            <Toggle value={s[r.key]} onChange={v => set(r.key, v)} accent={accent} />
          </div>
        ))}
      </div>
    </div>
  );
}

function BillingTab() {
  const { accent } = React.useContext(AppCtx);
  return (
    <div className="flex flex-col gap-6 max-w-2xl animate-[fadeIn_0.3s_ease]">
      <div className="p-8 rounded-3xl border relative overflow-hidden" style={{ background: `linear-gradient(135deg, ${accent}15, rgba(0,0,0,0.4))`, borderColor: `${accent}33` }}>
        <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full blur-2xl" style={{ background: accent, opacity: 0.2 }} />
        <div className="text-[10px] font-black uppercase tracking-[0.2em] mb-2" style={{ color: accent }}>Current Plan</div>
        <div className="text-3xl font-black text-white mb-2">Free Forever</div>
        <div className="text-sm text-white/60 font-medium">All core features included. No credit card required. Ever.</div>
      </div>
      <div className="flex flex-col gap-3">
        {["Unlimited posts, reels & vlogs", "Real-time chat with Socket.io", "Global feed & discovery", "500MB file uploads"].map(f => (
          <div key={f} className="flex items-center gap-4 p-4 rounded-2xl bg-white/[0.02] border border-white/[0.05]">
            <div className="w-6 h-6 rounded-full flex items-center justify-center border" style={{ background: `${accent}20`, borderColor: `${accent}50` }}>
              <svg width="10" height="10" viewBox="0 0 12 12" fill="none"><path d="M2 6l3 3 5-5" stroke={accent} strokeWidth="2" strokeLinecap="round"/></svg>
            </div>
            <span className="text-[14px] font-semibold text-white/70">{f}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function HelpTab() {
  return (
    <div className="flex flex-col items-center justify-center text-center p-10 h-full animate-[fadeIn_0.3s_ease]">
      <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-6">
        <span className="text-2xl">👋</span>
      </div>
      <h2 className="text-xl font-bold text-white mb-2">Need help?</h2>
      <p className="text-white/40 text-sm max-w-sm mb-8">If you experience any issues or bugs with the ZYNK platform, our team is here to assist you.</p>
      <button className="px-8 py-3 rounded-full bg-white text-black font-bold hover:scale-105 active:scale-95 transition-transform shadow-[0_10px_30px_rgba(255,255,255,0.15)]">
        Contact Support
      </button>
    </div>
  );
}

// ─── Tab registry ──────────────────────────────────────────
const TABS = [
  { id: "Account", icon: "M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z", Comp: AccountTab },
  { id: "Privacy", icon: "M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z", Comp: PrivacyTab },
  { id: "Notifications", icon: "M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9", Comp: NotificationsTab },
  { id: "Appearance", icon: "M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01", Comp: null },
  { id: "Connections", icon: "M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1", Comp: ConnectedAppsTab },
  { id: "Creator Tools", icon: "M11 4a2 2 0 114 0v1a1 1 0 001 1h3a1 1 0 011 1v3a1 1 0 01-1 1h-1a2 2 0 100 4h1a1 1 0 011 1v3a1 1 0 01-1 1h-3a1 1 0 01-1-1v-1a2 2 0 10-4 0v1a1 1 0 01-1 1H7a1 1 0 01-1-1v-3a1 1 0 00-1-1H4a2 2 0 110-4h1a1 1 0 001-1V7a1 1 0 011-1h3a1 1 0 001-1V4z", Comp: CreatorToolsTab },
  { id: "Billing", icon: "M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z", Comp: BillingTab },
  { id: "Support", icon: "M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z", Comp: HelpTab },
];

// ─── MAIN SETTINGS SHELL ──────────────────────────────────────────────────
export default function Settings() {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const [activeTab, setActiveTab] = useState("Account");
  const contentRef = useRef(null);

  const [appearance, setAppearance] = useState({ theme: "dark", accent: "#10b981", fontSize: "medium", animations: true, compact: false });
  const theme = THEMES[appearance.theme];
  const accent = appearance.accent;

  const handleTab = id => { setActiveTab(id); if (contentRef.current) contentRef.current.scrollTop = 0; };
  const Active = TABS.find(t => t.id === activeTab);

  return (
    <AppCtx.Provider value={{ accent, fontSize: FONT_SIZES[appearance.fontSize], animations: appearance.animations, compact: appearance.compact }}>
      <div className="min-h-screen font-sans flex items-center justify-center p-4 md:p-8 overflow-hidden relative transition-colors duration-500" style={{ background: theme.bg }}>
        
        {/* ── Abstract Background Glows ── */}
        <div className="absolute top-[-10%] left-[-10%] w-[50vw] h-[50vw] rounded-full blur-[140px] pointer-events-none opacity-40 mix-blend-screen transition-colors duration-700" style={{ background: theme.orb1 }} />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40vw] h-[40vw] rounded-full blur-[120px] pointer-events-none opacity-30 mix-blend-screen transition-colors duration-700" style={{ background: theme.orb2 }} />
        <div className="absolute inset-0 bg-black/60 pointer-events-none" /> {/* Noise/Darkener */}

        {/* ── FLOATING GLASS CONTAINER ── */}
        <div className="w-full max-w-6xl h-[85vh] min-h-[650px] flex rounded-[32px] bg-[#0a0c10]/40 backdrop-blur-2xl border border-white/[0.06] shadow-[0_30px_80px_rgba(0,0,0,0.8)] relative z-10 overflow-hidden">
          
          <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-white/10 to-transparent z-20 pointer-events-none" />

          {/* ── SECONDARY SIDEBAR (Settings Nav) ── */}
          <div className="w-64 md:w-72 border-r border-white/[0.05] bg-black/20 flex flex-col p-6 z-10 shrink-0">
            <h2 className="text-xl font-black text-white mb-8 tracking-tight pl-2">Settings</h2>
            
            <nav className="flex flex-col gap-1.5 flex-1">
              {TABS.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button key={tab.id} onClick={() => handleTab(tab.id)} 
                    className="flex items-center gap-3 px-4 py-3.5 rounded-xl transition-all duration-300 font-semibold text-[13px] outline-none group"
                    style={{ background: isActive ? `${accent}15` : "transparent", color: isActive ? accent : "rgba(255,255,255,0.4)" }}
                    onMouseEnter={e => { if(!isActive) { e.currentTarget.style.background = "rgba(255,255,255,0.03)"; e.currentTarget.style.color = "white"; } }}
                    onMouseLeave={e => { if(!isActive) { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "rgba(255,255,255,0.4)"; } }}>
                    
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" 
                      className={`transition-transform duration-300 ${isActive ? "scale-110" : "group-hover:scale-110"}`} style={{ filter: isActive ? `drop-shadow(0 0 8px ${accent})` : "none" }}>
                      <path d={tab.icon} />
                    </svg>
                    <span>{tab.id}</span>
                  </button>
                );
              })}
            </nav>

            <div className="pt-6 border-t border-white/[0.05] mt-auto">
              <button onClick={async () => { await logout(); navigate("/", { replace: true }); }} 
                className="flex items-center gap-3 w-full px-4 py-3 rounded-xl font-bold text-[13px] text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-colors duration-300">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/></svg>
                Log Out
              </button>
            </div>
          </div>

          {/* ── MAIN CONTENT AREA ── */}
          <div ref={contentRef} className="flex-1 flex flex-col overflow-y-auto glass-scroll relative">
            <style>{`.glass-scroll::-webkit-scrollbar { width: 5px; } .glass-scroll::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.08); border-radius: 10px; }`}</style>
            
            <div className="p-8 md:p-12 pb-20 w-full max-w-4xl mx-auto">
              <div className="mb-10 animate-[fadeIn_0.3s_ease]">
                <h1 className="text-3xl font-black text-white tracking-tight mb-2">{activeTab}</h1>
                <p className="text-[14px] text-white/40 font-medium">Manage your ZYNK {activeTab.toLowerCase()} preferences.</p>
              </div>
              
              <div key={activeTab}>
                {activeTab === "Appearance" ? <AppearanceTab appearance={appearance} setAppearance={setAppearance} /> : Active?.Comp ? <Active.Comp /> : null}
              </div>
            </div>
          </div>

        </div>
      </div>
    </AppCtx.Provider>
  );
}