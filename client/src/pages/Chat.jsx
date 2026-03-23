import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useSocket } from "../context/SocketContext.jsx";
import { getMessages, sendMessage } from "../services/message.service.js";
import { useAuth } from "../context/AuthContext.jsx";

const IMAGE_BASE_URL = "http://localhost:5001/images";

const CONTACTS_BASE = [
  { id: "u1", name: "Marques Brownlee",  avatar: "https://images.unsplash.com/photo-1531427186611-ecfd6d936c79?q=80&w=150", online: true },
  { id: "u2", name: "Jimmy Donaldson",   avatar: "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?q=80&w=150", online: true },
  { id: "u3", name: "Emma Chamberlain",  avatar: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?q=80&w=150", online: false },
  { id: "u4", name: "Alexander Jameson", avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=150", online: true },
  { id: "u5", name: "Kate Rose",         avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=150", online: false },
  { id: "u6", name: "Travis Barker",     avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=150", online: true },
  { id: "u7", name: "Emily Johnson",     avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?q=80&w=150", online: true },
  { id: "u8", name: "Robert Parker",     avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=150", online: false },
];

const INITIAL_CHATS = [
  { id: "chat_1", isGroup: false, participants: ["u4"], name: "Alexander Jameson", avatar: CONTACTS_BASE[3].avatar, lastMsg: "Looks good 👍", time: "12:25 pm", unread: 0 },
  { id: "chat_2", isGroup: false, participants: ["u6"], name: "Travis Barker",     avatar: CONTACTS_BASE[5].avatar, lastMsg: "Are we still on for tomorrow?", time: "5:38 pm", unread: 2 },
  { id: "chat_3", isGroup: false, participants: ["u5"], name: "Kate Rose",         avatar: CONTACTS_BASE[4].avatar, lastMsg: "Looking forward to it!", time: "5:04 pm", unread: 0 },
  { id: "chat_4", isGroup: false, participants: ["u8"], name: "Robert Parker",     avatar: CONTACTS_BASE[7].avatar, lastMsg: "That's fantastic news!", time: "4:22 pm", unread: 1 },
];

// ── Shared POST card — renders when msg.postShare is set ─────────────────────
// Clicking navigates to the post on Home feed
function SharedPostCard({ postShare, isMe, navigate }) {
  const mediaUrl = postShare.mediaUrl
    ? postShare.mediaUrl.startsWith("http") ? postShare.mediaUrl : `${IMAGE_BASE_URL}/${postShare.mediaUrl}`
    : null;
  const isVideo  = postShare.type === "reel" || postShare.type === "vlog";
  const typeColor = { post:"#818cf8", reel:"#f472b6", vlog:"#34d399" }[postShare.type] || "#818cf8";

  const handleClick = () => {
    if (postShare.postId) {
      navigate(`/home?postId=${postShare.postId}`);
    } else {
      navigate("/home");
    }
  };

  return (
    <div onClick={handleClick}
      style={{ width:230, borderRadius:16, overflow:"hidden", border:`1px solid ${typeColor}30`, background: isMe ? "rgba(255,255,255,0.07)" : "rgba(255,255,255,0.04)", cursor:"pointer", transition:"all 0.22s" }}
      onMouseEnter={e => { e.currentTarget.style.transform="scale(1.02)"; e.currentTarget.style.boxShadow=`0 8px 32px rgba(0,0,0,0.5)`; e.currentTarget.style.borderColor=`${typeColor}55`; }}
      onMouseLeave={e => { e.currentTarget.style.transform="scale(1)"; e.currentTarget.style.boxShadow="none"; e.currentTarget.style.borderColor=`${typeColor}30`; }}
    >
      {/* Thumbnail */}
      {mediaUrl ? (
        <div style={{ position:"relative", paddingTop: postShare.type==="reel" ? "75%" : "52%", background:"#000", overflow:"hidden" }}>
          {isVideo
            ? <video src={mediaUrl} muted style={{ position:"absolute", inset:0, width:"100%", height:"100%", objectFit:"cover" }} />
            : <img src={mediaUrl} alt="" style={{ position:"absolute", inset:0, width:"100%", height:"100%", objectFit:"cover" }} onError={e => e.target.style.display="none"} />
          }
          <div style={{ position:"absolute", inset:0, background:"linear-gradient(to top, rgba(0,0,0,0.65), transparent 55%)" }} />
          <div style={{ position:"absolute", top:7, left:7, fontSize:8, fontWeight:800, letterSpacing:"0.08em", textTransform:"uppercase", padding:"2px 7px", borderRadius:100, background:typeColor, color:"#fff" }}>{postShare.type || "post"}</div>
          <div style={{ position:"absolute", top:"50%", left:"50%", transform:"translate(-50%,-50%)", width:32, height:32, borderRadius:"50%", background:"rgba(255,255,255,0.18)", backdropFilter:"blur(8px)", display:"flex", alignItems:"center", justifyContent:"center" }}>
            <svg width="11" height="11" viewBox="0 0 24 24" fill="white"><polygon points="5 3 19 12 5 21 5 3"/></svg>
          </div>
        </div>
      ) : (
        <div style={{ height:60, background:`${typeColor}18`, display:"flex", alignItems:"center", justifyContent:"center" }}>
          <span style={{ fontSize:24 }}>{postShare.type==="reel"?"🎬":postShare.type==="vlog"?"📹":"🖼️"}</span>
        </div>
      )}

      {/* Info */}
      <div style={{ padding:"10px 12px 11px" }}>
        <div style={{ display:"flex", alignItems:"center", gap:5, marginBottom:5 }}>
          {postShare.avatar && <img src={postShare.avatar} alt="" style={{ width:16, height:16, borderRadius:"50%", objectFit:"cover", flexShrink:0 }} />}
          <span style={{ fontSize:10, color:"rgba(255,255,255,0.4)", fontWeight:600 }}>@{postShare.username}</span>
        </div>
        <p style={{ fontSize:12, fontWeight:700, color:"#fff", margin:"0 0 7px", overflow:"hidden", textOverflow:"ellipsis", display:"-webkit-box", WebkitLineClamp:2, WebkitBoxOrient:"vertical", lineHeight:1.4 }}>
          {postShare.caption || "View this post"}
        </p>
        <div style={{ display:"flex", alignItems:"center", gap:5 }}>
          <div style={{ flex:1, height:1, background:"rgba(255,255,255,0.07)" }} />
          <span style={{ fontSize:9, color:typeColor, fontWeight:700 }}>Tap to open →</span>
          <div style={{ flex:1, height:1, background:"rgba(255,255,255,0.07)" }} />
        </div>
      </div>
    </div>
  );
}

// ── Shared media card (YouTube content) ─────────────────────────────────────
function SharedMediaCard({ media, isMe, onOpen }) {
  const typeColors = { reel: "#10b981", vlog: "#6366f1", music: "#f59e0b" };
  const typeIcons  = {
    reel:  <svg width="12" height="12" fill="currentColor" viewBox="0 0 24 24"><path d="M21 12a9 9 0 11-18 0 9 9 0 0118 0zM15.91 11.672a.375.375 0 010 .656l-5.603 3.113a.375.375 0 01-.557-.328V8.887c0-.286.307-.466.557-.327l5.603 3.112z"/></svg>,
    vlog:  <svg width="12" height="12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"/></svg>,
    music: <svg width="12" height="12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3"/></svg>,
  };

  return (
    <div onClick={() => onOpen && onOpen(media)}
      style={{ width:240, borderRadius:16, overflow:"hidden", border:"1px solid rgba(255,255,255,0.1)", background:isMe?"rgba(255,255,255,0.08)":"rgba(255,255,255,0.05)", cursor:"pointer", transition:"transform 0.2s,box-shadow 0.2s" }}
      onMouseEnter={e => { e.currentTarget.style.transform="scale(1.02)"; e.currentTarget.style.boxShadow="0 8px 32px rgba(0,0,0,0.5)"; }}
      onMouseLeave={e => { e.currentTarget.style.transform="scale(1)"; e.currentTarget.style.boxShadow="none"; }}
    >
      <div style={{ position:"relative", paddingTop:media.type==="reel"?"177%":"56.25%", background:"#000" }}>
        <img src={media.thumbnail} alt={media.title} style={{ position:"absolute", inset:0, width:"100%", height:"100%", objectFit:"cover" }} />
        <div style={{ position:"absolute", inset:0, background:"linear-gradient(to top,rgba(0,0,0,0.7),transparent)" }} />
        <div style={{ position:"absolute", top:"50%", left:"50%", transform:"translate(-50%,-50%)", width:40, height:40, borderRadius:"50%", background:"rgba(255,255,255,0.9)", display:"flex", alignItems:"center", justifyContent:"center" }}>
          <div style={{ width:0, height:0, borderTop:"7px solid transparent", borderBottom:"7px solid transparent", borderLeft:"12px solid #111", marginLeft:2 }} />
        </div>
        <div style={{ position:"absolute", top:8, left:8, display:"flex", alignItems:"center", gap:4, background:typeColors[media.type], padding:"3px 8px", borderRadius:100, fontSize:10, fontWeight:700, color:"#fff", textTransform:"uppercase", letterSpacing:"0.06em" }}>
          {typeIcons[media.type]}{media.type}
        </div>
      </div>
      <div style={{ padding:"10px 12px 12px" }}>
        <p style={{ fontSize:13, fontWeight:700, color:"#fff", margin:0, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap", letterSpacing:"-0.01em" }}>{media.title}</p>
        {media.artist && <p style={{ fontSize:11, color:"rgba(255,255,255,0.45)", margin:"3px 0 0" }}>{media.artist}</p>}
        <div style={{ display:"flex", alignItems:"center", gap:6, marginTop:8 }}>
          <div style={{ flex:1, height:2, background:"rgba(255,255,255,0.1)", borderRadius:2 }} />
          <span style={{ fontSize:10, color:"rgba(255,255,255,0.3)", fontWeight:600 }}>Tap to open</span>
          <div style={{ flex:1, height:2, background:"rgba(255,255,255,0.1)", borderRadius:2 }} />
        </div>
      </div>
    </div>
  );
}

// ── Share picker modal ────────────────────────────────────────────────────────
function SharePicker({ contacts, chats, onShare, onClose }) {
  const [selected, setSelected] = useState([]);
  const [tab, setTab] = useState("chats");
  const toggle = id => setSelected(p => p.includes(id) ? p.filter(x => x !== id) : [...p, id]);

  return (
    <div style={{ position:"fixed", inset:0, zIndex:500, background:"rgba(0,0,0,0.8)", backdropFilter:"blur(16px)", display:"flex", alignItems:"center", justifyContent:"center", padding:20 }} onClick={onClose}>
      <div onClick={e => e.stopPropagation()} style={{ width:"100%", maxWidth:420, borderRadius:24, background:"rgba(18,22,27,0.98)", border:"1px solid rgba(255,255,255,0.08)", overflow:"hidden", boxShadow:"0 40px 80px rgba(0,0,0,0.8)", animation:"slideUp 0.3s cubic-bezier(0.16,1,0.3,1)" }}>
        <div style={{ padding:"20px 20px 0" }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:16 }}>
            <h3 style={{ fontSize:18, fontWeight:800, color:"#fff", margin:0, letterSpacing:"-0.03em" }}>Send to...</h3>
            <button onClick={onClose} style={{ background:"rgba(255,255,255,0.07)", border:"none", borderRadius:"50%", width:32, height:32, cursor:"pointer", color:"rgba(255,255,255,0.6)", display:"flex", alignItems:"center", justifyContent:"center" }}>✕</button>
          </div>
          <div style={{ display:"flex", gap:4, background:"rgba(255,255,255,0.05)", borderRadius:10, padding:3, marginBottom:14 }}>
            {["chats","contacts"].map(t => (
              <button key={t} onClick={() => setTab(t)} style={{ flex:1, padding:"7px 0", borderRadius:8, border:"none", cursor:"pointer", fontSize:13, fontWeight:600, background:tab===t?"rgba(255,255,255,0.12)":"transparent", color:tab===t?"#fff":"rgba(255,255,255,0.4)", transition:"all 0.2s", fontFamily:"inherit" }}>
                {t.charAt(0).toUpperCase()+t.slice(1)}
              </button>
            ))}
          </div>
        </div>
        <div style={{ maxHeight:320, overflowY:"auto", padding:"0 12px", scrollbarWidth:"none" }}>
          {(tab==="chats"?chats:contacts).map(item => (
            <div key={item.id} onClick={() => toggle(item.id)}
              style={{ display:"flex", alignItems:"center", gap:12, padding:"10px 8px", borderRadius:12, cursor:"pointer", background:selected.includes(item.id)?"rgba(16,185,129,0.1)":"transparent", border:selected.includes(item.id)?"1px solid rgba(16,185,129,0.25)":"1px solid transparent", marginBottom:3, transition:"all 0.15s" }}>
              <div style={{ position:"relative", flexShrink:0 }}>
                <img src={item.avatar} alt={item.name} style={{ width:44, height:44, borderRadius:"50%", objectFit:"cover", border:"1px solid rgba(255,255,255,0.08)" }} />
                {item.online && <div style={{ position:"absolute", bottom:1, right:1, width:10, height:10, borderRadius:"50%", background:"#10b981", border:"2px solid rgba(18,22,27,1)" }} />}
              </div>
              <div style={{ flex:1, minWidth:0 }}>
                <p style={{ fontSize:14, fontWeight:700, color:"#fff", margin:0, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{item.name}</p>
                {item.lastMsg && <p style={{ fontSize:12, color:"rgba(255,255,255,0.35)", margin:"2px 0 0", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{item.lastMsg}</p>}
              </div>
              <div style={{ width:22, height:22, borderRadius:"50%", border:selected.includes(item.id)?"none":"2px solid rgba(255,255,255,0.2)", background:selected.includes(item.id)?"#10b981":"transparent", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0, transition:"all 0.15s" }}>
                {selected.includes(item.id) && <svg width="12" height="12" fill="none" viewBox="0 0 24 24" stroke="white" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7"/></svg>}
              </div>
            </div>
          ))}
        </div>
        <div style={{ padding:"16px 20px 20px" }}>
          <button onClick={() => { if(selected.length>0){onShare(selected);onClose();} }} disabled={selected.length===0}
            style={{ width:"100%", padding:"13px", borderRadius:100, background:selected.length>0?"linear-gradient(135deg,#10b981,#059669)":"rgba(255,255,255,0.05)", border:"none", color:selected.length>0?"#fff":"rgba(255,255,255,0.25)", fontSize:14, fontWeight:700, cursor:selected.length>0?"pointer":"not-allowed", fontFamily:"inherit", transition:"all 0.2s", boxShadow:selected.length>0?"0 4px 20px rgba(16,185,129,0.35)":"none" }}>
            {selected.length>0?"Send to "+selected.length+" chat"+(selected.length>1?"s":""):"Select someone"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Media viewer modal ────────────────────────────────────────────────────────
function MediaViewer({ media, onClose }) {
  useEffect(() => {
    const fn = e => { if(e.key==="Escape") onClose(); };
    document.addEventListener("keydown", fn);
    return () => document.removeEventListener("keydown", fn);
  }, [onClose]);

  const embedUrl = "https://www.youtube.com/embed/" + media.videoId + "?autoplay=1&rel=0&modestbranding=1";

  return (
    <div onClick={onClose} style={{ position:"fixed", inset:0, zIndex:600, background:"rgba(0,0,0,0.95)", backdropFilter:"blur(24px)", display:"flex", alignItems:"center", justifyContent:"center", padding:20 }}>
      <div onClick={e => e.stopPropagation()} style={{ width:"100%", maxWidth:media.type==="reel"?400:900, borderRadius:20, overflow:"hidden", border:"1px solid rgba(255,255,255,0.1)", background:"#000", boxShadow:"0 40px 100px rgba(0,0,0,0.9)", animation:"slideUp 0.3s cubic-bezier(0.16,1,0.3,1)" }}>
        <div style={{ position:"relative", paddingTop:media.type==="reel"?"177%":"56.25%" }}>
          <iframe src={embedUrl} title={media.title} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen style={{ position:"absolute", inset:0, width:"100%", height:"100%", border:"none" }} />
        </div>
        <div style={{ padding:"14px 18px 18px", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
          <div>
            <p style={{ fontSize:14, fontWeight:700, color:"#fff", margin:0 }}>{media.title}</p>
            {media.artist && <p style={{ fontSize:12, color:"rgba(255,255,255,0.4)", margin:"3px 0 0" }}>{media.artist}</p>}
          </div>
          <button onClick={onClose} style={{ padding:"8px 18px", borderRadius:100, background:"rgba(255,255,255,0.07)", border:"1px solid rgba(255,255,255,0.1)", color:"rgba(255,255,255,0.6)", fontSize:12, fontWeight:600, cursor:"pointer", fontFamily:"inherit" }}>Close</button>
        </div>
      </div>
    </div>
  );
}

// ── Attach media panel ────────────────────────────────────────────────────────
function AttachPanel({ onAttach, onClose }) {
  const [tab, setTab]       = useState("reels");
  const [items, setItems]   = useState([]);
  const [loading, setLoading] = useState(false);
  const API_KEY = import.meta.env.VITE_YOUTUBE_API_KEY;

  const QUERIES = {
    reels: { q:"trending shorts 2026", duration:"short",  type:"reel"  },
    vlogs: { q:"trending vlogs 2026",  duration:"medium", type:"vlog"  },
    music: { q:"top songs 2026",       duration:"any",    type:"music" },
  };

  useEffect(() => {
    const fetchItems = async () => {
      setLoading(true);
      try {
        const { q, duration, type } = QUERIES[tab];
        const params = new URLSearchParams({ part:"snippet", q, type:"video", maxResults:"12", videoDuration:duration, key:API_KEY });
        const res  = await fetch("https://www.googleapis.com/youtube/v3/search?" + params.toString());
        const data = await res.json();
        if (data.error) throw new Error(data.error.message);
        setItems((data.items||[]).map(item => ({
          videoId:   item.id.videoId,
          title:     item.snippet.title.replace(/&quot;/g,'"').replace(/&amp;/g,'&').replace(/&#39;/g,"'").replace(/\|.*/g,"").trim(),
          artist:    item.snippet.channelTitle.replace(/VEVO/gi,"").replace(/Official/gi,"").trim(),
          thumbnail: item.snippet.thumbnails?.high?.url || item.snippet.thumbnails?.medium?.url,
          type,
        })));
      } catch { setItems([]); }
      finally { setLoading(false); }
    };
    fetchItems();
  }, [tab]);

  return (
    <div style={{ position:"absolute", bottom:"100%", left:0, right:0, marginBottom:8, borderRadius:20, background:"rgba(18,22,27,0.98)", border:"1px solid rgba(255,255,255,0.08)", overflow:"hidden", boxShadow:"0 -20px 60px rgba(0,0,0,0.7)", animation:"slideUp 0.25s ease", zIndex:50 }}>
      <div style={{ padding:"16px 16px 0" }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:12 }}>
          <span style={{ fontSize:14, fontWeight:700, color:"#fff", letterSpacing:"-0.02em" }}>Share Content</span>
          <button onClick={onClose} style={{ background:"none", border:"none", cursor:"pointer", color:"rgba(255,255,255,0.4)", fontSize:16, padding:4 }}>✕</button>
        </div>
        <div style={{ display:"flex", gap:6, marginBottom:12 }}>
          {["reels","vlogs","music"].map(t => (
            <button key={t} onClick={() => setTab(t)} style={{ padding:"6px 16px", borderRadius:100, border:"none", cursor:"pointer", fontSize:12, fontWeight:700, textTransform:"capitalize", fontFamily:"inherit", transition:"all 0.2s", background:tab===t?(t==="reels"?"#10b981":t==="vlogs"?"#6366f1":"#f59e0b"):"rgba(255,255,255,0.06)", color:tab===t?"#fff":"rgba(255,255,255,0.45)" }}>{t}</button>
          ))}
        </div>
      </div>
      <div style={{ display:"flex", gap:10, overflowX:"auto", padding:"0 16px 16px", scrollbarWidth:"none" }}>
        {loading
          ? Array(5).fill(0).map((_,i) => <div key={i} style={{ width:tab==="reels"?120:200, flexShrink:0, borderRadius:12, background:"rgba(255,255,255,0.04)", height:tab==="reels"?213:130, position:"relative", overflow:"hidden" }}><div style={{ position:"absolute", inset:0, background:"linear-gradient(90deg,transparent,rgba(255,255,255,0.04),transparent)", animation:"shimmer 1.5s infinite" }}/></div>)
          : items.map(item => (
              <div key={item.videoId} onClick={() => { onAttach(item); onClose(); }}
                style={{ width:tab==="reels"?120:200, flexShrink:0, borderRadius:12, overflow:"hidden", cursor:"pointer", border:"1px solid rgba(255,255,255,0.07)", transition:"transform 0.2s" }}
                onMouseEnter={e => e.currentTarget.style.transform="scale(1.04)"}
                onMouseLeave={e => e.currentTarget.style.transform="scale(1)"}
              >
                <div style={{ position:"relative", paddingTop:tab==="reels"?"177%":"56.25%", background:"#000" }}>
                  <img src={item.thumbnail} alt={item.title} style={{ position:"absolute", inset:0, width:"100%", height:"100%", objectFit:"cover" }} />
                  <div style={{ position:"absolute", inset:0, background:"linear-gradient(to top,rgba(0,0,0,0.7),transparent)" }} />
                </div>
                <div style={{ padding:"8px 10px" }}>
                  <p style={{ fontSize:11, fontWeight:700, color:"#fff", margin:0, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{item.title}</p>
                  <p style={{ fontSize:10, color:"rgba(255,255,255,0.35)", margin:"2px 0 0", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{item.artist}</p>
                </div>
              </div>
            ))
        }
      </div>
    </div>
  );
}

// ── Main Chat ─────────────────────────────────────────────────────────────────
export default function Chat() {
  const navigate = useNavigate();
  const { socket, onlineUsers } = useSocket() || {};
  const { user } = useAuth();

  // ── Auto-open chat from profile ?userId= query param ──
  const [_location] = useState(() => typeof window !== "undefined" ? window.location : {});
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const targetUserId = params.get("userId");
    const targetUserName = params.get("userName") || "User";
    if (!targetUserId) return;

    // Check if a chat with this real user ID already exists
    setChats(prev => {
      const existing = prev.find(c => !c.isGroup && c.participants.includes(targetUserId));
      if (existing) {
        setActiveChatId(existing.id);
        return prev;
      }
      // Create a new chat entry for this real user
      const newId = "chat_real_" + targetUserId;
      const alreadyByRealId = prev.find(c => c.id === newId);
      if (alreadyByRealId) { setActiveChatId(newId); return prev; }
      const newChat = {
        id: newId,
        isGroup: false,
        participants: [targetUserId],
        name: decodeURIComponent(targetUserName),
        avatar: `https://i.pravatar.cc/150?u=${targetUserId}`,
        lastMsg: "Say hello!",
        time: "",
        unread: 0,
      };
      setActiveChatId(newId);
      return [newChat, ...prev];
    });
    setMessages(prev => {
      const newId = "chat_real_" + targetUserId;
      if (prev[newId]) return prev;
      return { ...prev, [newId]: [] };
    });
    // Clean URL so refreshing doesn't re-trigger
    window.history.replaceState({}, "", "/chat");
  }, []);

  const INITIAL_MESSAGES = {
    "chat_1": [
      { id:"m1", senderId:"u4", text:"Hey! Check this out 🔥", time:"10:37 am" },
      { id:"m2", senderId:"u4", text:"I'm a manager that's here to help", time:"11:19 am" },
      { id:"m3", senderId:user?._id, text:"Looks good 👍. Let's connect!", time:"12:25 pm" },
    ],
    "chat_2": [{ id:"m4", senderId:"u6", text:"Are we still on for tomorrow?", time:"5:38 pm" }],
    "chat_3": [{ id:"m5", senderId:"u5", text:"Looking forward to it!", time:"5:04 pm" }],
    "chat_4": [{ id:"m6", senderId:"u8", text:"That's fantastic news!", time:"4:22 pm" }],
  };

  const [contacts, setContacts]               = useState(CONTACTS_BASE);
  const [chats, setChats]                     = useState(INITIAL_CHATS);
  const [messages, setMessages]               = useState(INITIAL_MESSAGES);
  const [activeChatId, setActiveChatId]       = useState("chat_1");
  const [inputValue, setInputValue]           = useState("");
  const [isCreatingGroup, setIsCreatingGroup] = useState(false);
  const [groupName, setGroupName]             = useState("");
  const [selectedContacts, setSelectedContacts] = useState([]);
  const [searchQuery, setSearchQuery]         = useState("");
  const [showAttach, setShowAttach]           = useState(false);
  const [sharePicker, setSharePicker]         = useState(null);
  const [viewingMedia, setViewingMedia]       = useState(null);
  const [activeEmoji, setActiveEmoji]         = useState(false);

  const messagesEndRef = useRef(null);
  const inputRef       = useRef(null);

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior:"smooth" }); }, [messages, activeChatId]);

  useEffect(() => {
    if (!onlineUsers?.length) return;
    setContacts(prev => prev.map(c => ({ ...c, online: onlineUsers.includes(c.id) })));
  }, [onlineUsers]);

  const activeChatInfo = chats.find(c => c.id === activeChatId);

  useEffect(() => {
    const receiverId = activeChatInfo?.participants?.[0];
    if (!receiverId || activeChatInfo?.isGroup) return;
    getMessages(receiverId).then(history => {
      const mapped = (history || []).map(m => ({
        id:        m._id || m.id,
        senderId:  m.senderId,
        text:      m.text || "",
        postShare: m.postShare || null,
        media:     m.media || null,
        time:      new Date(m.createdAt || Date.now()).toLocaleTimeString([], { hour:"2-digit", minute:"2-digit" }),
      }));
      if (mapped.length) setMessages(prev => ({ ...prev, [activeChatId]: mapped }));
    }).catch(() => {});
  }, [activeChatId]);

  useEffect(() => {
    if (!socket) return;
    const handler = (message) => {
      const otherId    = message.senderId === user?._id ? message.receiverId : message.senderId;
      const targetChat = chats.find(c => !c.isGroup && c.participants?.[0] === otherId);
      const chatId     = targetChat?.id || activeChatId;
      setMessages(prev => ({
        ...prev,
        [chatId]: [...(prev[chatId] || []), {
          id:        message._id || Date.now().toString(),
          senderId:  message.senderId,
          text:      message.text || "",
          postShare: message.postShare || null,
          media:     message.media || null,
          time:      new Date(message.createdAt || Date.now()).toLocaleTimeString([], { hour:"2-digit", minute:"2-digit" }),
        }],
      }));
    };
    socket.on("newMessage", handler);
    return () => socket.off("newMessage", handler);
  }, [socket, chats, activeChatId, user?._id]);

  const sendMsg = async (text, media = null, postShare = null) => {
    if (!text?.trim() && !media && !postShare) return;
    const newMsg = {
      id:        Date.now().toString(),
      senderId:  user?._id,
      text:      text?.trim() || "",
      media:     media || null,
      postShare: postShare || null,
      time:      new Date().toLocaleTimeString([], { hour:"2-digit", minute:"2-digit" }),
    };
    setMessages(prev => ({ ...prev, [activeChatId]: [...(prev[activeChatId]||[]), newMsg] }));
    const previewText = postShare ? `📎 Shared a ${postShare.type}` : media ? `📎 ${media.type}` : newMsg.text;
    setChats(prev => prev.map(c => c.id===activeChatId ? { ...c, lastMsg:previewText, time:newMsg.time, unread:0 } : c));

    const receiverId = activeChatInfo?.participants?.[0];
    if (receiverId && !activeChatInfo?.isGroup) {
      try {
        const payload = { receiverId, text: newMsg.text };
        if (postShare) payload.postShare = postShare;
        const created = await sendMessage(receiverId, newMsg.text, postShare);
        socket?.emit("sendMessage", { receiverId, message: { ...created, media, postShare } });
      } catch {}
    }
  };

  const handleSendMessage = async e => {
    e.preventDefault();
    await sendMsg(inputValue);
    setInputValue("");
    inputRef.current?.focus();
  };

  const handleAttachMedia     = media      => { sendMsg("", media, null); setShowAttach(false); };
  const handleShareToChats    = (media, chatIds) => {
    chatIds.forEach(chatId => {
      const msg = { id:Date.now().toString()+chatId, senderId:user?._id, text:"", media, postShare:null, time:new Date().toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"}) };
      setMessages(prev => ({ ...prev, [chatId]:[...(prev[chatId]||[]), msg] }));
      setChats(prev => prev.map(c => c.id===chatId ? { ...c, lastMsg:"📎 Shared "+media.type, time:msg.time } : c));
    });
  };

  const startDirectChat = contact => {
    const existing = chats.find(c => !c.isGroup && c.participants.includes(contact.id));
    if (existing) { setActiveChatId(existing.id); }
    else {
      const newId = "chat_" + Date.now();
      setChats(prev => [{ id:newId, isGroup:false, participants:[contact.id], name:contact.name, avatar:contact.avatar, lastMsg:"Say hello!", time:"", unread:0 }, ...prev]);
      setMessages(prev => ({ ...prev, [newId]:[] }));
      setActiveChatId(newId);
    }
    setIsCreatingGroup(false);
  };

  const handleCreateGroup = () => {
    if (!selectedContacts.length || !groupName.trim()) return;
    const newId = "chat_group_" + Date.now();
    setChats(prev => [{ id:newId, isGroup:true, participants:selectedContacts, name:groupName.trim(), avatar:"https://images.unsplash.com/photo-1522071820081-009f0129c71c?q=80&w=150", lastMsg:"Group created", time:new Date().toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"}), unread:0 }, ...prev]);
    setMessages(prev => ({ ...prev, [newId]:[] }));
    setIsCreatingGroup(false); setGroupName(""); setSelectedContacts([]); setActiveChatId(newId);
  };

  const filteredChats  = chats.filter(c => c.name.toLowerCase().includes(searchQuery.toLowerCase()));
  const activeMessages = messages[activeChatId] || [];
  const EMOJIS = ["😂","❤️","🔥","👍","😭","🙏","😍","🤣","💯","✨","😎","🎵","🎬","🚀","💪"];

  return (
    <div style={{ height:"100vh", background:"#0a0c10", display:"flex", color:"#fff", fontFamily:"'Inter',system-ui,sans-serif", overflow:"hidden" }}>

      {/* bg glow */}
      <div style={{ position:"fixed", inset:0, zIndex:0, pointerEvents:"none" }}>
        <div style={{ position:"absolute", top:"-20%", left:"-10%", width:"50vw", height:"50vw", background:"radial-gradient(ellipse,rgba(15,118,110,0.06),transparent 70%)", borderRadius:"50%", filter:"blur(80px)" }} />
        <div style={{ position:"absolute", bottom:0, right:0, width:"40vw", height:"40vw", background:"radial-gradient(ellipse,rgba(99,102,241,0.04),transparent 70%)", borderRadius:"50%", filter:"blur(100px)" }} />
      </div>

      {/* ── LEFT SIDEBAR ── */}
      <div style={{ width:340, background:"rgba(18,22,27,0.95)", backdropFilter:"blur(24px)", borderRight:"1px solid rgba(255,255,255,0.05)", display:"flex", flexDirection:"column", zIndex:10, flexShrink:0 }}>
        <div style={{ padding:"20px 16px 0" }}>
          <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:16 }}>
            <div style={{ display:"flex", alignItems:"center", gap:10 }}>
              <button onClick={() => navigate("/home")} style={{ width:36, height:36, borderRadius:"50%", background:"rgba(255,255,255,0.06)", border:"none", cursor:"pointer", color:"rgba(255,255,255,0.6)", display:"flex", alignItems:"center", justifyContent:"center", transition:"all 0.2s" }}
                onMouseEnter={e => { e.currentTarget.style.background="rgba(255,255,255,0.12)"; e.currentTarget.style.color="#fff"; }}
                onMouseLeave={e => { e.currentTarget.style.background="rgba(255,255,255,0.06)"; e.currentTarget.style.color="rgba(255,255,255,0.6)"; }}>
                <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7"/></svg>
              </button>
              <h1 style={{ fontSize:20, fontWeight:800, color:"#fff", margin:0, letterSpacing:"-0.04em" }}>Messages</h1>
            </div>
            <button onClick={() => setIsCreatingGroup(!isCreatingGroup)} style={{ width:36, height:36, borderRadius:"50%", background:isCreatingGroup?"#10b981":"rgba(255,255,255,0.06)", border:"none", cursor:"pointer", color:isCreatingGroup?"#fff":"rgba(16,185,129,0.8)", display:"flex", alignItems:"center", justifyContent:"center", transition:"all 0.2s", boxShadow:isCreatingGroup?"0 0 16px rgba(16,185,129,0.4)":"none" }}>
              <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4"/></svg>
            </button>
          </div>

          {/* Search */}
          <div style={{ position:"relative", marginBottom:14 }}>
            <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} style={{ position:"absolute", left:13, top:"50%", transform:"translateY(-50%)", color:"rgba(255,255,255,0.3)", pointerEvents:"none" }}><path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
            <input type="text" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder="Search chats..."
              style={{ width:"100%", padding:"10px 12px 10px 34px", borderRadius:12, background:"rgba(255,255,255,0.05)", border:"1px solid rgba(255,255,255,0.07)", color:"#fff", fontSize:13, outline:"none", fontFamily:"inherit", boxSizing:"border-box", transition:"border-color 0.2s" }}
              onFocus={e => e.target.style.borderColor="rgba(16,185,129,0.3)"}
              onBlur={e => e.target.style.borderColor="rgba(255,255,255,0.07)"}
            />
          </div>

          {/* Online contacts strip */}
          <div>
            <p style={{ fontSize:11, fontWeight:600, color:"rgba(255,255,255,0.25)", letterSpacing:"0.1em", textTransform:"uppercase", margin:"0 0 10px" }}>Online</p>
            <div style={{ display:"flex", gap:12, overflowX:"auto", paddingBottom:12, scrollbarWidth:"none" }}>
              {contacts.filter(c => c.online).map(c => (
                <div key={c.id} onClick={() => startDirectChat(c)} style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:5, cursor:"pointer", flexShrink:0 }}>
                  <div style={{ position:"relative" }}>
                    <img src={c.avatar} alt={c.name} style={{ width:44, height:44, borderRadius:"50%", objectFit:"cover", border:"2px solid rgba(16,185,129,0.4)" }} />
                    <div style={{ position:"absolute", bottom:1, right:1, width:10, height:10, borderRadius:"50%", background:"#10b981", border:"2px solid rgba(18,22,27,1)" }} />
                  </div>
                  <span style={{ fontSize:10, fontWeight:600, color:"rgba(255,255,255,0.5)", whiteSpace:"nowrap", maxWidth:48, overflow:"hidden", textOverflow:"ellipsis" }}>{c.name.split(" ")[0]}</span>
                </div>
              ))}
            </div>
          </div>
          <div style={{ height:1, background:"rgba(255,255,255,0.05)", marginBottom:8 }} />
        </div>

        {/* Chat list */}
        <div style={{ flex:1, overflowY:"auto", padding:"4px 10px 16px", scrollbarWidth:"none" }}>
          {filteredChats.map(chat => {
            const isActive = activeChatId===chat.id && !isCreatingGroup;
            const contactOnline = !chat.isGroup && contacts.find(c => c.id===chat.participants[0])?.online;
            return (
              <div key={chat.id} onClick={() => { setActiveChatId(chat.id); setIsCreatingGroup(false); setShowAttach(false); }}
                style={{ display:"flex", alignItems:"center", gap:12, padding:"10px 10px", borderRadius:14, cursor:"pointer", marginBottom:2, background:isActive?"rgba(255,255,255,0.07)":"transparent", border:isActive?"1px solid rgba(255,255,255,0.06)":"1px solid transparent", transition:"all 0.15s" }}
                onMouseEnter={e => { if(!isActive) e.currentTarget.style.background="rgba(255,255,255,0.04)"; }}
                onMouseLeave={e => { if(!isActive) e.currentTarget.style.background="transparent"; }}
              >
                <div style={{ position:"relative", flexShrink:0 }}>
                  <img src={chat.avatar} alt={chat.name} style={{ width:46, height:46, borderRadius:"50%", objectFit:"cover", border:"1px solid rgba(255,255,255,0.08)" }} />
                  {chat.isGroup
                    ? <div style={{ position:"absolute", bottom:0, right:0, width:16, height:16, background:"#6366f1", borderRadius:"50%", border:"2px solid rgba(18,22,27,1)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:8, fontWeight:700 }}>G</div>
                    : contactOnline && <div style={{ position:"absolute", bottom:0, right:0, width:12, height:12, background:"#10b981", borderRadius:"50%", border:"2px solid rgba(18,22,27,1)" }} />
                  }
                </div>
                <div style={{ flex:1, minWidth:0 }}>
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"baseline", marginBottom:2 }}>
                    <span style={{ fontSize:14, fontWeight:700, color:"#fff", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{chat.name}</span>
                    <span style={{ fontSize:11, color:"rgba(255,255,255,0.28)", flexShrink:0, marginLeft:8 }}>{chat.time}</span>
                  </div>
                  <p style={{ fontSize:12, color:chat.unread>0?"rgba(255,255,255,0.75)":"rgba(255,255,255,0.35)", margin:0, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap", fontWeight:chat.unread>0?600:400 }}>{chat.lastMsg}</p>
                </div>
                {chat.unread>0 && <div style={{ width:20, height:20, borderRadius:"50%", background:"#f97316", display:"flex", alignItems:"center", justifyContent:"center", fontSize:10, fontWeight:700, flexShrink:0, boxShadow:"0 0 10px rgba(249,115,22,0.5)" }}>{chat.unread}</div>}
              </div>
            );
          })}
        </div>
      </div>

      {/* ── MAIN AREA ── */}
      <div style={{ flex:1, display:"flex", flexDirection:"column", position:"relative", zIndex:10, minWidth:0 }}>
        {isCreatingGroup ? (
          <div style={{ flex:1, display:"flex", alignItems:"center", justifyContent:"center", padding:32 }}>
            <div style={{ width:"100%", maxWidth:520, background:"rgba(18,22,27,0.95)", border:"1px solid rgba(255,255,255,0.08)", borderRadius:28, padding:36, boxShadow:"0 30px 80px rgba(0,0,0,0.6)" }}>
              <h2 style={{ fontSize:26, fontWeight:800, color:"#fff", margin:"0 0 6px", letterSpacing:"-0.04em" }}>Create Group</h2>
              <p style={{ fontSize:14, color:"rgba(255,255,255,0.4)", margin:"0 0 24px" }}>Add members and name your group.</p>
              <input type="text" placeholder="Group name..." value={groupName} onChange={e => setGroupName(e.target.value)}
                style={{ width:"100%", padding:"14px 18px", borderRadius:14, background:"rgba(255,255,255,0.05)", border:"1px solid rgba(255,255,255,0.08)", color:"#fff", fontSize:15, fontWeight:700, outline:"none", fontFamily:"inherit", marginBottom:20, boxSizing:"border-box" }} />
              <div style={{ maxHeight:"40vh", overflowY:"auto", marginBottom:24, scrollbarWidth:"none" }}>
                {contacts.map(c => (
                  <div key={c.id} onClick={() => setSelectedContacts(p => p.includes(c.id)?p.filter(x=>x!==c.id):[...p,c.id])}
                    style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"10px 12px", borderRadius:12, background:selectedContacts.includes(c.id)?"rgba(16,185,129,0.1)":"rgba(255,255,255,0.03)", border:selectedContacts.includes(c.id)?"1px solid rgba(16,185,129,0.25)":"1px solid rgba(255,255,255,0.05)", cursor:"pointer", marginBottom:6, transition:"all 0.15s" }}>
                    <div style={{ display:"flex", alignItems:"center", gap:12 }}>
                      <img src={c.avatar} style={{ width:38, height:38, borderRadius:"50%", objectFit:"cover" }} alt=""/>
                      <span style={{ fontSize:14, fontWeight:600, color:"#fff" }}>{c.name}</span>
                    </div>
                    <div style={{ width:22, height:22, borderRadius:"50%", background:selectedContacts.includes(c.id)?"#10b981":"transparent", border:selectedContacts.includes(c.id)?"none":"2px solid rgba(255,255,255,0.2)", display:"flex", alignItems:"center", justifyContent:"center", transition:"all 0.15s" }}>
                      {selectedContacts.includes(c.id) && <svg width="12" height="12" fill="none" viewBox="0 0 24 24" stroke="white" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7"/></svg>}
                    </div>
                  </div>
                ))}
              </div>
              <div style={{ display:"flex", gap:10 }}>
                <button onClick={() => setIsCreatingGroup(false)} style={{ flex:1, padding:"12px", borderRadius:100, background:"rgba(255,255,255,0.06)", border:"1px solid rgba(255,255,255,0.08)", color:"rgba(255,255,255,0.6)", fontSize:13, fontWeight:600, cursor:"pointer", fontFamily:"inherit" }}>Cancel</button>
                <button onClick={handleCreateGroup} disabled={!selectedContacts.length||!groupName.trim()}
                  style={{ flex:2, padding:"12px", borderRadius:100, background:selectedContacts.length&&groupName.trim()?"#fff":"rgba(255,255,255,0.06)", border:"none", color:selectedContacts.length&&groupName.trim()?"#000":"rgba(255,255,255,0.25)", fontSize:13, fontWeight:700, cursor:selectedContacts.length&&groupName.trim()?"pointer":"not-allowed", fontFamily:"inherit" }}>
                  Create Group
                </button>
              </div>
            </div>
          </div>
        ) : activeChatInfo ? (
          <>
            {/* Chat header */}
            <div style={{ height:72, background:"rgba(18,22,27,0.9)", backdropFilter:"blur(20px)", borderBottom:"1px solid rgba(255,255,255,0.05)", padding:"0 24px", display:"flex", alignItems:"center", justifyContent:"space-between", flexShrink:0 }}>
              <div style={{ display:"flex", alignItems:"center", gap:12 }}>
                <div style={{ position:"relative" }}>
                  <img src={activeChatInfo.avatar} alt="" style={{ width:44, height:44, borderRadius:"50%", objectFit:"cover", border:"1px solid rgba(255,255,255,0.1)" }} />
                  {!activeChatInfo.isGroup && contacts.find(c=>c.id===activeChatInfo.participants[0])?.online && (
                    <div style={{ position:"absolute", bottom:1, right:1, width:11, height:11, borderRadius:"50%", background:"#10b981", border:"2px solid rgba(18,22,27,1)" }} />
                  )}
                </div>
                <div>
                  <p style={{ fontSize:15, fontWeight:700, color:"#fff", margin:0, letterSpacing:"-0.02em" }}>{activeChatInfo.name}</p>
                  <p style={{ fontSize:12, color:"#10b981", margin:"2px 0 0", display:"flex", alignItems:"center", gap:4 }}>
                    {activeChatInfo.isGroup
                      ? activeChatInfo.participants.length + " members"
                      : <><span style={{ width:6, height:6, borderRadius:"50%", background:"#10b981", display:"inline-block", animation:"pulseDot 1.5s infinite" }}/> Active now</>
                    }
                  </p>
                </div>
              </div>
              <div style={{ display:"flex", gap:6 }}>
                {["M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z","M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z","M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z"].map((d,i) => (
                  <button key={i} style={{ width:36, height:36, borderRadius:"50%", background:"rgba(255,255,255,0.05)", border:"none", cursor:"pointer", color:"rgba(255,255,255,0.45)", display:"flex", alignItems:"center", justifyContent:"center", transition:"all 0.2s" }}
                    onMouseEnter={e=>{e.currentTarget.style.background="rgba(255,255,255,0.1)";e.currentTarget.style.color="#fff";}}
                    onMouseLeave={e=>{e.currentTarget.style.background="rgba(255,255,255,0.05)";e.currentTarget.style.color="rgba(255,255,255,0.45)";}}>
                    <svg width="15" height="15" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d={d}/></svg>
                  </button>
                ))}
              </div>
            </div>

            {/* Messages */}
            <div style={{ flex:1, overflowY:"auto", padding:"20px 24px", scrollbarWidth:"none", display:"flex", flexDirection:"column", gap:4 }}>
              {activeMessages.length===0 ? (
                <div style={{ flex:1, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", color:"rgba(255,255,255,0.2)" }}>
                  <div style={{ fontSize:40, marginBottom:12 }}>💬</div>
                  <p style={{ fontSize:14, margin:0 }}>No messages yet. Say hello!</p>
                </div>
              ) : activeMessages.map((msg, idx) => {
                const isMe       = msg.senderId === user?._id;
                const showAvatar = !isMe && (idx===0 || activeMessages[idx-1].senderId!==msg.senderId);
                const isLast     = idx===activeMessages.length-1 || activeMessages[idx+1].senderId!==msg.senderId;

                return (
                  <div key={msg.id} style={{ display:"flex", alignItems:"flex-end", gap:8, justifyContent:isMe?"flex-end":"flex-start", marginBottom:isLast?10:2 }}>
                    {!isMe && (
                      <div style={{ width:30, flexShrink:0 }}>
                        {showAvatar && <img src={contacts.find(c=>c.id===msg.senderId)?.avatar||activeChatInfo.avatar} style={{ width:30, height:30, borderRadius:"50%", objectFit:"cover" }} alt=""/>}
                      </div>
                    )}
                    <div style={{ display:"flex", flexDirection:"column", alignItems:isMe?"flex-end":"flex-start", maxWidth: msg.postShare||msg.media ? 260 : "65%" }}>
                      {/* Text bubble */}
                      {msg.text && (
                        <div style={{ padding:"10px 16px", borderRadius:isMe?"18px 18px 4px 18px":"18px 18px 18px 4px", background:isMe?"#fff":"rgba(255,255,255,0.07)", color:isMe?"#000":"#fff", fontSize:14, fontWeight:500, lineHeight:1.5, border:isMe?"none":"1px solid rgba(255,255,255,0.06)", marginBottom:msg.postShare||msg.media?6:0 }}>
                          {msg.text}
                        </div>
                      )}

                      {/* Shared POST card — clickable, navigates to the post */}
                      {msg.postShare && (
                        <SharedPostCard postShare={msg.postShare} isMe={isMe} navigate={navigate} />
                      )}

                      {/* YouTube media card */}
                      {msg.media && !msg.postShare && (
                        <div style={{ position:"relative" }}>
                          <SharedMediaCard media={msg.media} isMe={isMe} onOpen={setViewingMedia} />
                          <button onClick={e => { e.stopPropagation(); setSharePicker({ media:msg.media }); }}
                            style={{ position:"absolute", top:8, right:8, width:28, height:28, borderRadius:"50%", background:"rgba(0,0,0,0.6)", backdropFilter:"blur(8px)", border:"1px solid rgba(255,255,255,0.2)", cursor:"pointer", color:"#fff", display:"flex", alignItems:"center", justifyContent:"center", zIndex:2 }}>
                            <svg width="12" height="12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M7.217 10.907a2.25 2.25 0 100 2.186m0-2.186c.18.324.283.696.283 1.093s-.103.77-.283 1.093m0-2.186l9.566-5.314m-9.566 7.5l9.566 5.314m0 0a2.25 2.25 0 103.935 2.186 2.25 2.25 0 00-3.935-2.186zm0-12.814a2.25 2.25 0 103.933-2.185 2.25 2.25 0 00-3.933 2.185z"/></svg>
                          </button>
                        </div>
                      )}

                      <span style={{ fontSize:10, color:"rgba(255,255,255,0.25)", marginTop:3, fontWeight:500 }}>{msg.time}</span>
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            {/* Input area */}
            <div style={{ padding:"12px 20px 20px", flexShrink:0, position:"relative" }}>
              {showAttach && <AttachPanel onAttach={handleAttachMedia} onClose={() => setShowAttach(false)} />}
              {activeEmoji && (
                <div style={{ position:"absolute", bottom:"100%", left:20, marginBottom:8, background:"rgba(18,22,27,0.98)", border:"1px solid rgba(255,255,255,0.08)", borderRadius:16, padding:12, display:"flex", gap:8, flexWrap:"wrap", maxWidth:280, boxShadow:"0 -16px 40px rgba(0,0,0,0.5)", zIndex:40 }}>
                  {EMOJIS.map(emoji => (
                    <button key={emoji} onClick={() => { setInputValue(p=>p+emoji); setActiveEmoji(false); inputRef.current?.focus(); }}
                      style={{ background:"none", border:"none", cursor:"pointer", fontSize:22, padding:"2px", borderRadius:6, transition:"transform 0.15s" }}
                      onMouseEnter={e => e.currentTarget.style.transform="scale(1.3)"}
                      onMouseLeave={e => e.currentTarget.style.transform="scale(1)"}
                    >{emoji}</button>
                  ))}
                </div>
              )}
              <form onSubmit={handleSendMessage} style={{ display:"flex", alignItems:"center", gap:8, background:"rgba(255,255,255,0.05)", border:"1px solid rgba(255,255,255,0.08)", borderRadius:24, padding:"6px 6px 6px 8px", transition:"border-color 0.2s,box-shadow 0.2s" }}
                onFocusCapture={e => { e.currentTarget.style.borderColor="rgba(16,185,129,0.3)"; e.currentTarget.style.boxShadow="0 0 0 3px rgba(16,185,129,0.06)"; }}
                onBlurCapture={e => { e.currentTarget.style.borderColor="rgba(255,255,255,0.08)"; e.currentTarget.style.boxShadow="none"; }}
              >
                <button type="button" onClick={() => { setActiveEmoji(p=>!p); setShowAttach(false); }}
                  style={{ width:36, height:36, borderRadius:"50%", background:activeEmoji?"rgba(16,185,129,0.2)":"rgba(255,255,255,0.05)", border:"none", cursor:"pointer", color:activeEmoji?"#10b981":"rgba(255,255,255,0.4)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:18, flexShrink:0, transition:"all 0.2s" }}>
                  😊
                </button>
                <button type="button" onClick={() => { setShowAttach(p=>!p); setActiveEmoji(false); }}
                  style={{ width:36, height:36, borderRadius:"50%", background:showAttach?"rgba(16,185,129,0.2)":"rgba(255,255,255,0.05)", border:"none", cursor:"pointer", color:showAttach?"#10b981":"rgba(255,255,255,0.4)", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0, transition:"all 0.2s" }}>
                  <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"/></svg>
                </button>
                <input ref={inputRef} type="text" value={inputValue} onChange={e => setInputValue(e.target.value)} placeholder="Type a message..."
                  style={{ flex:1, background:"none", border:"none", outline:"none", color:"#fff", fontSize:14, fontFamily:"inherit", padding:"4px 8px" }} />
                <button type="submit" disabled={!inputValue.trim()}
                  style={{ width:38, height:38, borderRadius:"50%", background:inputValue.trim()?"#fff":"rgba(255,255,255,0.08)", border:"none", cursor:inputValue.trim()?"pointer":"not-allowed", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0, transition:"all 0.2s", transform:inputValue.trim()?"scale(1)":"scale(0.9)" }}>
                  <svg width="14" height="14" fill={inputValue.trim()?"#000":"rgba(255,255,255,0.2)"} viewBox="0 0 24 24"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg>
                </button>
              </form>
            </div>
          </>
        ) : (
          <div style={{ flex:1, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", color:"rgba(255,255,255,0.2)" }}>
            <div style={{ fontSize:48, marginBottom:16 }}>💬</div>
            <p style={{ fontSize:16, fontWeight:600, margin:0 }}>Select a conversation</p>
          </div>
        )}
      </div>

      {sharePicker && <SharePicker contacts={contacts} chats={chats} onShare={chatIds => handleShareToChats(sharePicker.media, chatIds)} onClose={() => setSharePicker(null)} />}
      {viewingMedia && <MediaViewer media={viewingMedia} onClose={() => setViewingMedia(null)} />}

      <style>{`
        ::-webkit-scrollbar{display:none}
        input::placeholder{color:rgba(255,255,255,0.22)}
        @keyframes slideUp{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}
        @keyframes shimmer{0%{transform:translateX(-100%)}100%{transform:translateX(100%)}}
        @keyframes pulseDot{0%,100%{opacity:1;transform:scale(1)}50%{opacity:0.4;transform:scale(0.8)}}
        *{box-sizing:border-box}
      `}</style>
    </div>
  );
}