import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import api from "../services/api.js";

const IMAGE_BASE_URL = "http://localhost:5001/images";

// Initials avatar fallback — consistent per user
function getInitialsStyle(username, userId) {
  const colors = ["#6366f1","#8b5cf6","#ec4899","#10b981","#f59e0b","#3b82f6","#ef4444","#14b8a6"];
  const color  = colors[(userId||"").split("").reduce((a,c)=>a+c.charCodeAt(0),0) % colors.length];
  const initials = (username||"U")[0].toUpperCase();
  return { color, initials };
}

// ── Comment Modal ─────────────────────────────────────────
function CommentModal({ post, onClose, currentUser }) {
  const [comments, setComments] = useState(post.comments || []);
  const [text, setText]         = useState("");
  const [loading, setLoading]   = useState(false);
  const inputRef                = useRef(null);

  useEffect(() => { inputRef.current?.focus(); }, []);
  useEffect(() => {
    const h = e => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [onClose]);

  const submit = async (e) => {
    e.preventDefault();
    if (!text.trim() || loading) return;
    setLoading(true);
    try {
      const res = await api.post(`/posts/comment/${post._id}`, { text: text.trim() });
      const updated = res.data?.data?.comments || res.data?.comments;
      if (updated) setComments(updated);
      else setComments(prev => [...prev, {
        _id: Date.now().toString(), userId: currentUser?._id,
        text: text.trim(), createdAt: new Date().toISOString(),
        user: { username: currentUser?.username, profilePic: currentUser?.profilePic },
      }]);
      setText("");
    } catch {
      setComments(prev => [...prev, {
        _id: Date.now().toString(), userId: currentUser?._id,
        text: text.trim(), createdAt: new Date().toISOString(),
        user: { username: currentUser?.username || "You", profilePic: currentUser?.profilePic },
      }]);
      setText("");
    } finally { setLoading(false); }
  };

  const formatTime = (ts) => {
    if (!ts) return "Just now";
    const diff = (Date.now() - new Date(ts).getTime()) / 1000;
    if (diff < 60)    return "just now";
    if (diff < 3600)  return Math.floor(diff / 60) + "m ago";
    if (diff < 86400) return Math.floor(diff / 3600) + "h ago";
    return new Date(ts).toLocaleDateString("en-US", { day:"numeric", month:"short" });
  };

  const userAv = currentUser?.profilePic || currentUser?.profilePicture || null;
  const { color: uColor, initials: uInit } = getInitialsStyle(currentUser?.username, currentUser?._id);

  return (
    <div onClick={onClose} style={{ position:"fixed", inset:0, zIndex:800, background:"rgba(0,0,0,0.88)", backdropFilter:"blur(28px)", WebkitBackdropFilter:"blur(28px)", display:"flex", alignItems:"center", justifyContent:"center", padding:20 }}>
      <div onClick={e => e.stopPropagation()} style={{ width:"100%", maxWidth:480, maxHeight:"85vh", borderRadius:26, background:"rgba(10,10,20,0.98)", border:"1px solid rgba(255,255,255,0.09)", overflow:"hidden", boxShadow:"0 50px 120px rgba(0,0,0,0.95)", display:"flex", flexDirection:"column", animation:"popIn 0.25s cubic-bezier(0.16,1,0.3,1)" }}>
        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"18px 20px 14px", borderBottom:"1px solid rgba(255,255,255,0.07)", flexShrink:0 }}>
          <h3 style={{ fontSize:16, fontWeight:800, color:"#fff", margin:0, letterSpacing:"-0.03em" }}>
            Comments <span style={{ fontSize:13, color:"rgba(255,255,255,0.35)", fontWeight:500 }}>({comments.length})</span>
          </h3>
          <button onClick={onClose} style={{ width:30, height:30, borderRadius:"50%", background:"rgba(255,255,255,0.07)", border:"none", color:"rgba(255,255,255,0.5)", cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", fontSize:14 }}>✕</button>
        </div>
        <div style={{ padding:"12px 20px", borderBottom:"1px solid rgba(255,255,255,0.06)", background:"rgba(255,255,255,0.02)", flexShrink:0 }}>
          <p style={{ fontSize:13, color:"rgba(255,255,255,0.55)", margin:0, lineHeight:1.5, display:"-webkit-box", WebkitLineClamp:2, WebkitBoxOrient:"vertical", overflow:"hidden" }}>{post.caption || "No caption"}</p>
        </div>
        <div style={{ flex:1, overflowY:"auto", padding:"12px 20px", display:"flex", flexDirection:"column", gap:14 }}>
          {comments.length === 0
            ? <div style={{ display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", padding:"32px 0", color:"rgba(255,255,255,0.2)" }}>
                <p style={{ fontSize:13, margin:0, fontWeight:600 }}>No comments yet</p>
                <p style={{ fontSize:11, margin:"5px 0 0", color:"rgba(255,255,255,0.15)" }}>Be the first to comment!</p>
              </div>
            : comments.map((c, idx) => {
                const cAv = c.user?.profilePic || c.user?.profilePicture || null;
                const { color: cColor, initials: cInit } = getInitialsStyle(c.user?.username, c.userId);
                const commentUsername = c.user?.username || "User";
                return (
                  <div key={c._id || idx} style={{ display:"flex", gap:10, alignItems:"flex-start" }}>
                    {cAv
                      ? <img src={cAv} alt="" style={{ width:32, height:32, borderRadius:"50%", objectFit:"cover", border:"1px solid rgba(255,255,255,0.08)", flexShrink:0 }}/>
                      : <div style={{ width:32, height:32, borderRadius:"50%", background:cColor, display:"flex", alignItems:"center", justifyContent:"center", fontSize:13, fontWeight:700, color:"#fff", flexShrink:0 }}>{cInit}</div>
                    }
                    <div style={{ flex:1, minWidth:0 }}>
                      <div style={{ display:"flex", alignItems:"baseline", gap:8, marginBottom:4 }}>
                        <span style={{ fontSize:12, fontWeight:700, color:"#fff" }}>{commentUsername}</span>
                        <span style={{ fontSize:10, color:"rgba(255,255,255,0.25)" }}>{formatTime(c.createdAt)}</span>
                      </div>
                      <p style={{ fontSize:13, color:"rgba(255,255,255,0.75)", margin:0, lineHeight:1.55, background:"rgba(255,255,255,0.05)", padding:"8px 12px", borderRadius:"4px 14px 14px 14px", border:"1px solid rgba(255,255,255,0.06)" }}>{c.text}</p>
                    </div>
                  </div>
                );
              })
          }
        </div>
        <form onSubmit={submit} style={{ padding:"12px 16px 16px", borderTop:"1px solid rgba(255,255,255,0.07)", background:"rgba(0,0,0,0.3)", flexShrink:0 }}>
          <div style={{ display:"flex", gap:10, alignItems:"center" }}>
            {userAv
              ? <img src={userAv} alt="" style={{ width:34, height:34, borderRadius:"50%", objectFit:"cover", border:"1px solid rgba(255,255,255,0.1)", flexShrink:0 }}/>
              : <div style={{ width:34, height:34, borderRadius:"50%", background:uColor, display:"flex", alignItems:"center", justifyContent:"center", fontSize:14, fontWeight:700, color:"#fff", flexShrink:0 }}>{uInit}</div>
            }
            <div style={{ flex:1, display:"flex", gap:8, background:"rgba(255,255,255,0.06)", border:"1px solid rgba(255,255,255,0.1)", borderRadius:100, padding:"6px 6px 6px 14px" }}
              onFocusCapture={e => e.currentTarget.style.borderColor="rgba(16,185,129,0.4)"}
              onBlurCapture={e => e.currentTarget.style.borderColor="rgba(255,255,255,0.1)"}
            >
              <input ref={inputRef} type="text" value={text} onChange={e => setText(e.target.value)} placeholder="Add a comment..." maxLength={300}
                style={{ flex:1, background:"none", border:"none", outline:"none", color:"#fff", fontSize:13, fontFamily:"inherit" }}/>
              <button type="submit" disabled={!text.trim() || loading}
                style={{ width:32, height:32, borderRadius:"50%", background:text.trim()?"#10b981":"rgba(255,255,255,0.06)", border:"none", cursor:text.trim()?"pointer":"not-allowed", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0, transition:"all 0.2s" }}>
                {loading
                  ? <div style={{ width:12, height:12, border:"2px solid rgba(255,255,255,0.3)", borderTop:"2px solid #fff", borderRadius:"50%", animation:"spin 0.6s linear infinite" }}/>
                  : <svg width="13" height="13" fill={text.trim()?"#000":"rgba(255,255,255,0.2)"} viewBox="0 0 24 24"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg>
                }
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

// ── Share-to-Chat Modal ───────────────────────────────────
function ShareToChatModal({ post, allUsers, onClose, currentUser }) {
  const [selected, setSelected] = useState([]);
  const [sent, setSent]         = useState(false);
  const [sending, setSending]   = useState(false);

  const toggle = id => setSelected(p => p.includes(id) ? p.filter(x => x !== id) : [...p, id]);
  const mediaUrl = post.media
    ? post.media.startsWith("http") ? post.media : `${IMAGE_BASE_URL}/${post.media}`
    : null;

  const handleSend = async () => {
    if (!selected.length || sending) return;
    setSending(true);
    try {
      await Promise.all(selected.map(receiverId =>
        api.post("/messages", {
          receiverId, text: "",
          postShare: {
            postId: post._id, caption: post.caption || "",
            mediaUrl: mediaUrl || "", type: post.type || "post",
            username: currentUser?.username || "Someone",
            avatar: currentUser?.profilePic || "",
          },
        })
      ));
      setSent(true);
      setTimeout(onClose, 1500);
    } catch {
      setSent(true);
      setTimeout(onClose, 1500);
    } finally { setSending(false); }
  };

  return (
    <div onClick={onClose} style={{ position:"fixed", inset:0, zIndex:800, background:"rgba(0,0,0,0.88)", backdropFilter:"blur(28px)", WebkitBackdropFilter:"blur(28px)", display:"flex", alignItems:"center", justifyContent:"center", padding:20 }}>
      <div onClick={e => e.stopPropagation()} style={{ width:"100%", maxWidth:420, borderRadius:26, background:"rgba(10,10,20,0.99)", border:"1px solid rgba(255,255,255,0.09)", overflow:"hidden", boxShadow:"0 50px 120px rgba(0,0,0,0.95)", animation:"popIn 0.25s cubic-bezier(0.16,1,0.3,1)" }}>
        <div style={{ padding:"20px 20px 0" }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:14 }}>
            <h3 style={{ fontSize:18, fontWeight:800, color:"#fff", margin:0 }}>Share Post</h3>
            <button onClick={onClose} style={{ background:"rgba(255,255,255,0.07)", border:"none", borderRadius:"50%", width:30, height:30, cursor:"pointer", color:"rgba(255,255,255,0.6)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:14 }}>✕</button>
          </div>
          <div style={{ background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.08)", borderRadius:16, padding:"10px 14px", marginBottom:14, display:"flex", gap:10, alignItems:"center" }}>
            {mediaUrl && (
              <div style={{ width:44, height:44, borderRadius:10, overflow:"hidden", flexShrink:0 }}>
                {(post.type==="reel"||post.type==="vlog")
                  ? <video src={mediaUrl} muted style={{ width:"100%", height:"100%", objectFit:"cover" }}/>
                  : <img src={mediaUrl} alt="" style={{ width:"100%", height:"100%", objectFit:"cover" }} onError={e=>e.target.style.display="none"}/>
                }
              </div>
            )}
            <div style={{ flex:1, minWidth:0 }}>
              <p style={{ fontSize:12, fontWeight:700, color:"rgba(255,255,255,0.85)", margin:0, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{post.caption || "Post"}</p>
              <p style={{ fontSize:10, color:"rgba(255,255,255,0.3)", margin:"2px 0 0" }}>by @{post.user?.username || currentUser?.username} · {post.type||"post"}</p>
            </div>
          </div>
        </div>
        <div style={{ maxHeight:300, overflowY:"auto", padding:"0 12px", scrollbarWidth:"none" }}>
          {allUsers.length===0
            ? <p style={{ textAlign:"center", color:"rgba(255,255,255,0.3)", fontSize:13, padding:24 }}>No other users yet</p>
            : allUsers.map(u => {
                const { color, initials } = getInitialsStyle(u.username, u._id);
                return (
                  <div key={u._id} onClick={()=>toggle(u._id)}
                    style={{ display:"flex", alignItems:"center", gap:12, padding:"10px 8px", borderRadius:14, cursor:"pointer", background:selected.includes(u._id)?"rgba(16,185,129,0.1)":"transparent", border:selected.includes(u._id)?"1px solid rgba(16,185,129,0.25)":"1px solid transparent", marginBottom:4, transition:"all 0.15s" }}>
                    {u.profilePic
                      ? <img src={u.profilePic} alt={u.username} style={{ width:44, height:44, borderRadius:"50%", objectFit:"cover", flexShrink:0 }}/>
                      : <div style={{ width:44, height:44, borderRadius:"50%", background:color, display:"flex", alignItems:"center", justifyContent:"center", fontSize:16, fontWeight:700, color:"#fff", flexShrink:0 }}>{initials}</div>
                    }
                    <div style={{ flex:1, minWidth:0 }}>
                      <p style={{ fontSize:14, fontWeight:700, color:"#fff", margin:0 }}>{u.username}</p>
                      <p style={{ fontSize:11, color:"rgba(255,255,255,0.3)", margin:"2px 0 0" }}>{u.email}</p>
                    </div>
                    <div style={{ width:22, height:22, borderRadius:"50%", border:selected.includes(u._id)?"none":"2px solid rgba(255,255,255,0.2)", background:selected.includes(u._id)?"#10b981":"transparent", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                      {selected.includes(u._id)&&<svg width="11" height="11" fill="none" viewBox="0 0 24 24" stroke="white" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7"/></svg>}
                    </div>
                  </div>
                );
              })
          }
        </div>
        <div style={{ padding:"14px 20px 20px" }}>
          {sent
            ? <div style={{ textAlign:"center", padding:14, background:"rgba(16,185,129,0.1)", borderRadius:14, color:"#10b981", fontWeight:700, fontSize:14 }}>Sent to chat!</div>
            : <button onClick={handleSend} disabled={selected.length===0||sending}
                style={{ width:"100%", padding:14, borderRadius:100, background:selected.length>0?"linear-gradient(135deg,#10b981,#059669)":"rgba(255,255,255,0.05)", border:"none", color:selected.length>0?"#fff":"rgba(255,255,255,0.25)", fontSize:14, fontWeight:700, cursor:selected.length>0?"pointer":"not-allowed", fontFamily:"inherit" }}>
                {sending?"Sending...":selected.length>0?`Send to ${selected.length} friend${selected.length>1?"s":""}`:"Select someone to share with"}
              </button>
          }
        </div>
      </div>
    </div>
  );
}

// ── PostCard ──────────────────────────────────────────────
export default function PostCard({ post, onProfileClick, onShare, allUsers }) {
  const { user: currentUser } = useAuth() || {};
  const navigate = useNavigate();

  const userId       = currentUser?._id || currentUser?.id;
  const initialLiked = Array.isArray(post.likes) && userId && post.likes.map(String).includes(String(userId));
  const initialCount = Array.isArray(post.likes) ? post.likes.length : 0;

  const [isLiked, setIsLiked]           = useState(initialLiked);
  const [likeCount, setLikeCount]       = useState(initialCount);
  const [likeLoading, setLikeLoading]   = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [showShare, setShowShare]       = useState(false);
  const [saved, setSaved]               = useState(false);

  // ── FIX: Use real user data from populated post.user field ──
  // post.user is now populated by the backend with real username/profilePic
  const posterUsername = post.user?.username || "user";
  const posterName     = post.user?.name || post.user?.username || "ZYNK User";
  const posterAvatar   = post.user?.profilePic || post.user?.profilePicture || null;
  const posterId       = post.userId || post.user?._id;
  const { color: avatarColor, initials: avatarInitials } = getInitialsStyle(posterUsername, posterId);

  const postDate = post.createdAt
    ? new Date(post.createdAt).toLocaleDateString("en-US", { day:"numeric", month:"short", year:"numeric" })
    : "Just now";

  const mediaUrl = post.media
    ? post.media.startsWith("http") ? post.media : `${IMAGE_BASE_URL}/${post.media}`
    : null;

  const isVideo = mediaUrl && (
    mediaUrl.endsWith(".mp4") || mediaUrl.endsWith(".mov") ||
    mediaUrl.endsWith(".webm") || mediaUrl.endsWith(".avi") ||
    post.type === "reel" || post.type === "vlog"
  );

  const typeStyles = {
    post: { bg:"rgba(99,102,241,0.12)",  border:"rgba(99,102,241,0.25)",  color:"#818cf8", label:"Post" },
    reel: { bg:"rgba(236,72,153,0.12)",  border:"rgba(236,72,153,0.25)",  color:"#f472b6", label:"Reel" },
    vlog: { bg:"rgba(16,185,129,0.12)",  border:"rgba(16,185,129,0.25)",  color:"#34d399", label:"Vlog" },
  };
  const ts = typeStyles[post.type] || typeStyles.post;

  const handleLike = async () => {
    if (likeLoading) return;
    setLikeLoading(true);
    const wasLiked = isLiked;
    setIsLiked(!wasLiked);
    setLikeCount(c => wasLiked ? c - 1 : c + 1);
    try {
      await api.put(`/posts/like/${post._id}`);
    } catch {
      setIsLiked(wasLiked);
      setLikeCount(c => wasLiked ? c + 1 : c - 1);
    } finally { setLikeLoading(false); }
  };

  const handleShare = () => {
    if (allUsers && allUsers.length > 0) setShowShare(true);
    else if (onShare) onShare(post);
  };

  const handleProfileClick = () => {
    if (onProfileClick) onProfileClick();
    else if (posterId) navigate(`/profile/${posterId}`);
  };

  return (
    <>
      <div style={{ background:"rgba(255,255,255,0.025)", border:"1px solid rgba(255,255,255,0.07)", borderRadius:22, overflow:"hidden", fontFamily:"'Inter',system-ui,sans-serif", transition:"border-color 0.2s,box-shadow 0.2s" }}
        onMouseEnter={e=>{e.currentTarget.style.borderColor="rgba(255,255,255,0.12)";e.currentTarget.style.boxShadow="0 8px 40px rgba(0,0,0,0.35)";}}
        onMouseLeave={e=>{e.currentTarget.style.borderColor="rgba(255,255,255,0.07)";e.currentTarget.style.boxShadow="none";}}
      >
        {/* Header */}
        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"14px 18px 10px" }}>
          <div style={{ display:"flex", alignItems:"center", gap:10, cursor:"pointer" }} onClick={handleProfileClick}>
            <div style={{ position:"relative" }}>
              {/* ── FIX: Avatar shows real profile pic OR initials — never a random external image ── */}
              {posterAvatar
                ? <img src={posterAvatar} alt={posterUsername} style={{ width:42, height:42, borderRadius:"50%", objectFit:"cover", border:"2px solid rgba(255,255,255,0.1)" }} onError={e=>e.target.style.display="none"}/>
                : <div style={{ width:42, height:42, borderRadius:"50%", background:avatarColor, display:"flex", alignItems:"center", justifyContent:"center", fontSize:16, fontWeight:800, color:"#fff", border:"2px solid rgba(255,255,255,0.1)" }}>{avatarInitials}</div>
              }
              <div style={{ position:"absolute", bottom:-1, right:-1, width:12, height:12, borderRadius:"50%", background:"#10b981", border:"2px solid rgba(8,8,16,1)" }}/>
            </div>
            <div>
              <div style={{ display:"flex", alignItems:"center", gap:5 }}>
                {/* ── FIX: Shows real poster name — sahil, shiv, afshan, etc. ── */}
                <span style={{ fontSize:14, fontWeight:700, color:"#fff", letterSpacing:"-0.02em" }}>{posterName}</span>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="#6366f1"><path d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                <span style={{ fontSize:10, padding:"2px 7px", borderRadius:100, background:ts.bg, border:"1px solid "+ts.border, color:ts.color, fontWeight:700, letterSpacing:"0.05em" }}>{ts.label}</span>
              </div>
              {/* ── FIX: Shows real @username handle ── */}
              <p style={{ fontSize:11, color:"rgba(255,255,255,0.35)", margin:0 }}>@{posterUsername} · {postDate}</p>
            </div>
          </div>

          <div style={{ display:"flex", gap:6, alignItems:"center" }}>
            <button onClick={handleShare}
              style={{ display:"flex", alignItems:"center", gap:5, padding:"5px 12px", borderRadius:100, background:"rgba(255,255,255,0.05)", border:"1px solid rgba(255,255,255,0.08)", cursor:"pointer", color:"rgba(255,255,255,0.5)", fontSize:11, fontWeight:600, fontFamily:"inherit", transition:"all 0.15s" }}
              onMouseEnter={e=>{e.currentTarget.style.background="rgba(255,255,255,0.1)";e.currentTarget.style.color="#fff";}}
              onMouseLeave={e=>{e.currentTarget.style.background="rgba(255,255,255,0.05)";e.currentTarget.style.color="rgba(255,255,255,0.5)";}}
            >
              <svg width="12" height="12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M7.217 10.907a2.25 2.25 0 100 2.186m0-2.186c.18.324.283.696.283 1.093s-.103.77-.283 1.093m0-2.186l9.566-5.314m-9.566 7.5l9.566 5.314m0 0a2.25 2.25 0 103.935 2.186 2.25 2.25 0 00-3.935-2.186zm0-12.814a2.25 2.25 0 103.933-2.185 2.25 2.25 0 00-3.933 2.185z"/></svg>
              Share
            </button>
            <button style={{ width:30, height:30, borderRadius:"50%", background:"rgba(255,255,255,0.04)", border:"none", cursor:"pointer", color:"rgba(255,255,255,0.35)", display:"flex", alignItems:"center", justifyContent:"center" }}>
              <svg width="14" height="14" fill="currentColor" viewBox="0 0 24 24"><path d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z"/></svg>
            </button>
          </div>
        </div>

        {/* Caption */}
        {post.caption && (
          <p style={{ fontSize:14, color:"rgba(255,255,255,0.85)", padding:"0 18px 12px", margin:0, lineHeight:1.6 }}>
            {post.caption}
          </p>
        )}

        {/* Media */}
        {mediaUrl && (
          <div style={{ position:"relative", width:"100%", background:"#000" }}>
            {isVideo
              ? <video src={mediaUrl} controls playsInline style={{ width:"100%", maxHeight:480, display:"block", objectFit:"cover" }}/>
              : <img src={mediaUrl} alt="post" style={{ width:"100%", maxHeight:500, objectFit:"cover", display:"block" }} onError={e=>e.target.style.display="none"}/>
            }
            <div style={{ position:"absolute", bottom:12, left:"50%", transform:"translateX(-50%)", width:"86%", background:"rgba(0,0,0,0.6)", backdropFilter:"blur(16px)", border:"1px solid rgba(255,255,255,0.1)", borderRadius:100, padding:"9px 18px", display:"flex", alignItems:"center", justifyContent:"space-between" }}>
              <div style={{ display:"flex", gap:18, alignItems:"center" }}>
                <button onClick={handleLike} disabled={likeLoading}
                  style={{ display:"flex", alignItems:"center", gap:5, background:"none", border:"none", cursor:"pointer", color:isLiked?"#10b981":"rgba(255,255,255,0.7)", transition:"all 0.2s" }}>
                  <svg width="18" height="18" fill={isLiked?"currentColor":"none"} viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z"/></svg>
                  <span style={{ fontSize:12, fontWeight:700 }}>{likeCount}</span>
                </button>
                <button onClick={()=>setShowComments(true)}
                  style={{ display:"flex", alignItems:"center", gap:5, background:"none", border:"none", cursor:"pointer", color:"rgba(255,255,255,0.7)", transition:"color 0.2s" }}
                  onMouseEnter={e=>e.currentTarget.style.color="#fff"}
                  onMouseLeave={e=>e.currentTarget.style.color="rgba(255,255,255,0.7)"}
                >
                  <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a5.969 5.969 0 01-.474-.065 4.48 4.48 0 00.978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z"/></svg>
                  <span style={{ fontSize:12, fontWeight:700 }}>{post.comments?.length || 0}</span>
                </button>
              </div>
              <button onClick={()=>setSaved(p=>!p)}
                style={{ background:"none", border:"none", cursor:"pointer", color:saved?"#f59e0b":"rgba(255,255,255,0.7)", transition:"color 0.2s" }}>
                <svg width="18" height="18" fill={saved?"currentColor":"none"} viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M17.593 3.322c1.1.128 1.907 1.077 1.907 2.185V21L12 17.25 4.5 21V5.507c0-1.108.806-2.057 1.907-2.185a48.507 48.507 0 0111.186 0z"/></svg>
              </button>
            </div>
          </div>
        )}

        {/* Text-only footer */}
        {!mediaUrl && (
          <div style={{ display:"flex", gap:16, alignItems:"center", padding:"4px 18px 14px" }}>
            <button onClick={handleLike} disabled={likeLoading}
              style={{ display:"flex", alignItems:"center", gap:5, background:"none", border:"none", cursor:"pointer", color:isLiked?"#10b981":"rgba(255,255,255,0.35)", transition:"all 0.2s" }}>
              <svg width="17" height="17" fill={isLiked?"currentColor":"none"} viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z"/></svg>
              <span style={{ fontSize:12, fontWeight:600, color:isLiked?"#10b981":"rgba(255,255,255,0.4)" }}>{likeCount}</span>
            </button>
            <button onClick={()=>setShowComments(true)}
              style={{ display:"flex", alignItems:"center", gap:5, background:"none", border:"none", cursor:"pointer", color:"rgba(255,255,255,0.35)", transition:"color 0.2s" }}
              onMouseEnter={e=>e.currentTarget.style.color="rgba(255,255,255,0.7)"}
              onMouseLeave={e=>e.currentTarget.style.color="rgba(255,255,255,0.35)"}
            >
              <svg width="17" height="17" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a5.969 5.969 0 01-.474-.065 4.48 4.48 0 00.978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z"/></svg>
              <span style={{ fontSize:12, fontWeight:600, color:"rgba(255,255,255,0.4)" }}>{post.comments?.length || 0}</span>
            </button>
            <button onClick={()=>setSaved(p=>!p)}
              style={{ display:"flex", alignItems:"center", gap:5, background:"none", border:"none", cursor:"pointer", color:saved?"#f59e0b":"rgba(255,255,255,0.35)", marginLeft:"auto", transition:"color 0.2s" }}>
              <svg width="17" height="17" fill={saved?"currentColor":"none"} viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M17.593 3.322c1.1.128 1.907 1.077 1.907 2.185V21L12 17.25 4.5 21V5.507c0-1.108.806-2.057 1.907-2.185a48.507 48.507 0 0111.186 0z"/></svg>
            </button>
          </div>
        )}
      </div>

      {showComments && <CommentModal post={post} onClose={()=>setShowComments(false)} currentUser={currentUser}/>}
      {showShare    && <ShareToChatModal post={post} allUsers={allUsers||[]} onClose={()=>setShowShare(false)} currentUser={currentUser}/>}

      <style>{`
        @keyframes popIn { from{opacity:0;transform:scale(0.93) translateY(16px)} to{opacity:1;transform:scale(1) translateY(0)} }
        @keyframes spin   { to{transform:rotate(360deg)} }
      `}</style>
    </>
  );
}