import React, { useState, useRef, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useSocket } from "../context/SocketContext.jsx";
import { getMessages, sendMessage } from "../services/message.service.js";
import { useAuth } from "../context/AuthContext.jsx";
import api from "../services/api.js";

const EMOJIS = ["😂","❤️","🔥","👍","😭","🙏","😍","🤣","💯","✨","😎","🎵","🎬","🚀","💪"];

// ── AVATAR URL BUILDER & FALLBACK ─────────────────────────────────────────────
const IMAGE_BASE_URL = "http://localhost:5001/images";

function buildAvatarUrl(pic) {
  if (!pic) return null;
  if (pic.startsWith("http") || pic.startsWith("data:")) return pic;
  return `${IMAGE_BASE_URL}/${pic}`;
}

function getInitials(username, userId) {
  const colors = ["#00ffa3", "#00cfff", "#8b5cf6", "#f59e0b"]; // Premium ZYNK Palette
  const color  = colors[(userId || "").split("").reduce((a, c) => a + c.charCodeAt(0), 0) % colors.length];
  return { color, initials: (username || "U")[0].toUpperCase() };
}

function UserAvatar({ src, username, userId, size = 48, className = "" }) {
  const [err, setErr] = useState(false);
  const fullSrc = buildAvatarUrl(src);
  const { color, initials } = getInitials(username, userId);
  
  useEffect(() => { setErr(false); }, [src]);
  
  if (fullSrc && !err) {
    return (
      <img 
        src={fullSrc} 
        alt={username}
        className={`object-cover bg-black/50 ${className}`}
        style={{ width: size, height: size, borderRadius: "50%", flexShrink: 0 }}
        onError={() => setErr(true)}
      />
    );
  }
  return (
    <div 
      className={`flex items-center justify-center font-black text-black ${className}`}
      style={{ width: size, height: size, borderRadius: "50%", background: color, fontSize: size * 0.4, flexShrink: 0 }}
    >
      {initials}
    </div>
  );
}


// ── UI COMPONENTS ─────────────────────────────────────────────────────────────
function MessageContextMenu({ x, y, isMe, onClose, onAction }) {
  const safeX = Math.min(x, window.innerWidth - 220);
  const safeY = Math.min(y, window.innerHeight - 300);

  return (
    <div onClick={onClose} className="fixed inset-0 z-[1000]">
      <div 
        onClick={e => e.stopPropagation()} 
        style={{ left: safeX, top: safeY }}
        className="absolute w-48 bg-[#1a2228]/95 backdrop-blur-xl border border-white/10 rounded-2xl py-2 shadow-glass flex flex-col animate-message-pop"
      >
        <button onClick={() => onAction("copy")} className="flex justify-between w-full px-4 py-2.5 text-sm text-slate-200 hover:bg-white/5 hover:text-white transition-colors">
          <span>Copy Text</span><span>📄</span>
        </button>
        {isMe && (
          <button onClick={() => onAction("delete")} className="flex justify-between w-full px-4 py-2.5 text-sm text-red-400 hover:bg-red-400/10 hover:text-red-300 transition-colors">
            <span>Delete</span><span>🗑️</span>
          </button>
        )}
      </div>
    </div>
  );
}

function SharedMediaCard({ media, isMe, onOpen }) {
  const typeColors = { reel: "bg-emerald-500", vlog: "bg-indigo-500", music: "bg-amber-500" };
  return (
    <div onClick={() => onOpen && onOpen(media)} className={`w-60 rounded-xl overflow-hidden mt-1 mb-2 cursor-pointer transition-transform hover:scale-[1.02] active:scale-95 ${isMe ? 'bg-black/20' : 'bg-black/40'} border border-white/5`}>
      <div className={`relative ${media.type === "reel" ? "pt-[177%]" : "pt-[56.25%]"} bg-black`}>
        <img src={media.thumbnail} alt={media.title} className="absolute inset-0 w-full h-full object-cover opacity-90" />
        <div className={`absolute top-2 left-2 ${typeColors[media.type] || 'bg-zynk-primary'} px-2 py-0.5 rounded text-[9px] font-bold text-white uppercase tracking-wider shadow-md`}>
          {media.type}
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex items-end p-3">
           <svg className="w-8 h-8 text-white/80 drop-shadow-lg" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
        </div>
      </div>
      <div className="p-3">
        <p className="text-sm font-semibold text-white truncate">{media.title}</p>
        <p className="text-[11px] text-white/50 mt-0.5">Tap to play video</p>
      </div>
    </div>
  );
}

function MediaViewer({ media, onClose }) {
  const embedUrl = "https://www.youtube.com/embed/" + media.videoId + "?autoplay=1";
  return (
    <div onClick={onClose} className="fixed inset-0 z-[1000] bg-black/90 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
      <div className={`w-full ${media.type === "reel" ? "max-w-md" : "max-w-4xl"} rounded-2xl overflow-hidden bg-black shadow-2xl border border-white/10`}>
        <div className={`relative ${media.type === "reel" ? "pt-[177%]" : "pt-[56.25%]"}`}>
          <iframe src={embedUrl} allowFullScreen className="absolute inset-0 w-full h-full border-none" />
        </div>
        <button onClick={onClose} className="w-full py-4 bg-white/5 hover:bg-white/10 text-white font-medium transition-colors">
          Close Player
        </button>
      </div>
    </div>
  );
}

function AttachPanel({ onAttach, onClose }) {
  const [tab, setTab] = useState("reels");
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const API_KEY = import.meta.env.VITE_YOUTUBE_API_KEY;
  const QUERIES = { reels: { q:"trending shorts", duration:"short", type:"reel" }, vlogs: { q:"trending vlogs", duration:"medium", type:"vlog" }, music: { q:"top songs", duration:"any", type:"music" } };
  
  useEffect(() => {
    const fetchItems = async () => {
      setLoading(true);
      try {
        const { q, duration, type } = QUERIES[tab];
        const res = await fetch(`https://www.googleapis.com/youtube/v3/search?part=snippet&q=${q}&type=video&maxResults=10&videoDuration=${duration}&key=${API_KEY}`);
        const data = await res.json();
        setItems((data.items||[]).map(item => ({ videoId: item.id.videoId, title: item.snippet.title.replace(/&quot;/g,'"').replace(/&#39;/g,"'"), thumbnail: item.snippet.thumbnails?.high?.url, type })));
      } catch { setItems([]); } finally { setLoading(false); }
    };
    fetchItems();
  }, [tab]);

  return (
    <div className="absolute bottom-[110%] left-4 lg:left-6 mb-2 rounded-2xl bg-[#111b21]/95 backdrop-blur-xl border border-white/10 shadow-glass w-[340px] z-50 overflow-hidden animate-message-pop">
      <div className="flex gap-2 p-3 bg-white/5 border-b border-white/5">
        {["reels","vlogs","music"].map(t => (
          <button key={t} onClick={() => setTab(t)} className={`px-4 py-1.5 rounded-full text-xs font-semibold capitalize transition-all ${tab===t ? 'bg-zynk-primary text-black shadow-neon' : 'bg-white/5 text-white/70 hover:bg-white/10'}`}>
            {t}
          </button>
        ))}
        <button onClick={onClose} className="ml-auto text-white/50 hover:text-white px-2">✕</button>
      </div>
      <div className="flex gap-3 overflow-x-auto glass-scroll p-4">
        {loading ? <p className="text-white/40 text-sm animate-pulse w-full text-center py-8">Loading trending media...</p> : items.map(item => (
          <div key={item.videoId} onClick={() => { onAttach(item); onClose(); }} className="w-28 shrink-0 cursor-pointer group">
            <div className="overflow-hidden rounded-xl border border-white/10 group-hover:border-zynk-primary/50 transition-colors">
              <img src={item.thumbnail} className={`w-full ${tab==="reels" ? "h-48" : "h-20"} object-cover group-hover:scale-105 transition-transform duration-500`} />
            </div>
            <p className="text-[10px] text-white/80 mt-2 truncate group-hover:text-white transition-colors">{item.title}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── MAIN CHAT ─────────────────────────────────────────────────────────────────
export default function Chat() {
  const navigate = useNavigate();
  const { socket, onlineUsers } = useSocket() || {};
  const { user } = useAuth();

  const [contacts, setContacts] = useState([]); 
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [messages, setMessages] = useState({}); 
  const [activeUserId, setActiveUserId] = useState(null); 
  const [inputValue, setInputValue] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [contextMenu, setContextMenu] = useState(null); 
  
  const [showAttach, setShowAttach] = useState(false);
  const [activeEmoji, setActiveEmoji] = useState(false);
  const [viewingMedia, setViewingMedia] = useState(null);

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior:"smooth" }); }, [messages, activeUserId]);

  // 1. FETCH & SORT USERS
  useEffect(() => {
    const fetchUsersAndConversations = async () => {
      setLoadingUsers(true);
      try {
        const usersRes = await api.get("/users");
        let allUsers = Array.isArray(usersRes.data) ? usersRes.data : (usersRes.data?.data || usersRes.data?.users || []);
        
        const convRes = await api.get(`/messages/conversations/list?senderId=${user?._id}`);
        const conversations = convRes.data || [];

        const mergedUsers = allUsers
          .filter(u => u && String(u._id) !== String(user?._id))
          .map(u => {
            const conv = conversations.find(c => String(c.userId) === String(u._id));
            return {
              id: String(u._id), 
              name: u.username || u.name || "ZYNK User",
              avatar: u.profilePic || u.profilePicture || null, // 🔥 FIX: Passed raw DB string to UserAvatar component
              lastMessage: conv ? conv.lastMessage : null,
              unreadCount: conv ? conv.unreadCount : 0,
            };
          });

        mergedUsers.sort((a, b) => {
          const dateA = a.lastMessage ? new Date(a.lastMessage.createdAt).getTime() : 0;
          const dateB = b.lastMessage ? new Date(b.lastMessage.createdAt).getTime() : 0;
          return dateB - dateA; 
        });

        setContacts(mergedUsers);
      } catch (error) { console.error("Failed to fetch users"); } 
      finally { setLoadingUsers(false); }
    };
    if (user) fetchUsersAndConversations();
  }, [user]);

  // 2. FETCH HISTORY & CLEAR UNREAD BADGE
  useEffect(() => {
    if (!activeUserId) return;
    
    setContacts(prev => prev.map(c => c.id === activeUserId ? { ...c, unreadCount: 0 } : c));
    api.put(`/messages/mark-read/${activeUserId}`, { receiverId: user?._id }).catch(()=>{});

    getMessages(activeUserId).then(history => {
      const mapped = (history || []).map(m => ({
        id: String(m._id),
        senderId: String(m.senderId),
        text: m.text || "",
        media: m.media || null,
        time: new Date(m.createdAt || Date.now()).toLocaleTimeString([], { hour:"2-digit", minute:"2-digit" }),
      }));
      setMessages(prev => ({ ...prev, [activeUserId]: mapped }));
    }).catch(() => {});
  }, [activeUserId, user]);

  // 3. REAL-TIME SOCKET LISTENER
  useEffect(() => {
    if (!socket || !user) return;
    const messageHandler = (message) => {
      const otherId = String(message.senderId) === String(user._id) ? String(message.receiverId) : String(message.senderId);
      
      const newMsg = {
        id: String(message._id || Date.now()),
        senderId: String(message.senderId),
        text: message.text || "",
        media: message.media || null,
        time: new Date(message.createdAt || Date.now()).toLocaleTimeString([], { hour:"2-digit", minute:"2-digit" }),
        createdAt: message.createdAt || new Date().toISOString()
      };

      setMessages(prev => ({ ...prev, [otherId]: [...(prev[otherId] || []), newMsg] }));

      setContacts(prev => {
        const updated = [...prev];
        const contactIdx = updated.findIndex(c => String(c.id) === otherId);
        
        if (contactIdx > -1) {
          const contact = updated.splice(contactIdx, 1)[0]; 
          contact.lastMessage = newMsg; 
          if (String(message.receiverId) === String(user._id) && String(activeUserId) !== otherId) {
            contact.unreadCount = (contact.unreadCount || 0) + 1;
          }
          updated.unshift(contact); 
        }
        return updated;
      });
    };

    socket.on("newMessage", messageHandler);
    return () => socket.off("newMessage", messageHandler);
  }, [socket, user, activeUserId]);

  // 4. SEND MESSAGE LOGIC
  const sendMsg = async (text, media = null) => {
    if ((!text?.trim() && !media) || !activeUserId) return;

    const optimisticMsg = { 
      id: Date.now().toString(), 
      senderId: String(user?._id), 
      text: text?.trim() || "", 
      media, 
      time: new Date().toLocaleTimeString([], { hour:"2-digit", minute:"2-digit" }),
      createdAt: new Date().toISOString()
    };
    
    setMessages(prev => ({ ...prev, [activeUserId]: [...(prev[activeUserId]||[]), optimisticMsg] }));

    setContacts(prev => {
      const updated = [...prev];
      const contactIdx = updated.findIndex(c => String(c.id) === String(activeUserId));
      if (contactIdx > -1) {
        const contact = updated.splice(contactIdx, 1)[0];
        contact.lastMessage = optimisticMsg;
        updated.unshift(contact);
      }
      return updated;
    });

    try {
      const createdMessage = await sendMessage(activeUserId, text, media);
      const actualMessage = createdMessage?.data || createdMessage?.message || createdMessage;
      
      const safeMessage = {
        ...actualMessage,
        senderId: String(user?._id),
        receiverId: String(activeUserId),
        text: text,
        media: media
      };

      socket?.emit("sendMessage", { receiverId: activeUserId, message: safeMessage });
    } catch (err) { console.error("Failed to send message:", err); }
  };

  const handleSendMessage = e => {
    e.preventDefault();
    sendMsg(inputValue);
    setInputValue("");
    inputRef.current?.focus();
  };

  const handleMenuAction = async (action) => {
    const { msg } = contextMenu;
    setContextMenu(null);
    if (action === "copy") navigator.clipboard.writeText(msg.text);
    else if (action === "delete") {
      setMessages(prev => ({ ...prev, [activeUserId]: prev[activeUserId].filter(m => m.id !== msg.id) }));
      try { await api.delete(`/messages/${msg.id}`); } catch(e) {}
    }
  };

  const activeContact = contacts.find(c => String(c.id) === String(activeUserId));
  const activeMessages = activeUserId ? (messages[activeUserId] || []) : [];
  const filteredContacts = contacts.filter(c => (c.name || "").toLowerCase().includes((searchQuery || "").toLowerCase()));

  return (
    <div className="zynk-chat-theme min-h-screen bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-slate-900 via-black to-black flex items-center justify-center p-0 sm:p-4 md:p-8">
      
      {/* ── MAIN GLASS CONTAINER ── */}
      <div className="w-full max-w-7xl h-screen sm:h-[90vh] sm:max-h-[900px] flex sm:rounded-[2rem] overflow-hidden glass-panel shadow-glass relative z-10">
        
        {/* Subtle Top Glow */}
        <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-white/10 to-transparent z-50 pointer-events-none" />

        {/* ── LEFT SIDEBAR ── */}
        <div className={`w-full md:w-[380px] shrink-0 flex flex-col border-r border-white/5 bg-black/20 z-20 transition-transform duration-300 ${activeUserId ? 'hidden md:flex' : 'flex'}`}>
          
          <div className="h-20 px-6 flex items-center justify-between border-b border-white/5 shrink-0">
            <div className="flex items-center gap-3">
              <button onClick={() => navigate("/home")} className="group relative">
                <div className="absolute inset-0 bg-zynk-primary rounded-full blur opacity-20 group-hover:opacity-40 transition-opacity" />
                {/* 🔥 FIX: Passed current user avatar to custom component */}
                <UserAvatar src={user?.profilePic} username={user?.username} userId={user?._id} size={40} className="border border-white/10 relative z-10" />
              </button>
              <h1 className="text-xl font-bold text-white tracking-tight">Chats</h1>
            </div>
            <button className="w-10 h-10 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-white/70 hover:text-white transition-all border border-white/5 active:scale-95">
              <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4"/></svg>
            </button>
          </div>

          <div className="px-5 py-4 shrink-0">
            <div className="relative group">
              <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40 group-focus-within:text-zynk-primary transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
              <input 
                type="text" value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search messages..." 
                className="w-full bg-black/40 border border-white/5 rounded-xl py-3 pl-11 pr-4 text-sm text-white placeholder-white/30 outline-none focus:border-zynk-primary/50 focus:bg-black/60 focus:shadow-[0_0_15px_rgba(0,168,132,0.1)] transition-all"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto glass-scroll px-3 pb-4 space-y-1">
            {loadingUsers ? <p className="text-white/40 text-center py-8 text-sm animate-pulse">Syncing chats...</p> : contacts.length === 0 ? (
              <p className="text-white/30 text-center py-8 text-sm">No friends found.</p>
            ) : filteredContacts.map(contact => {
              const isActive = String(activeUserId) === String(contact.id);
              const isOnline = onlineUsers?.includes(contact.id);
              let preview = "Tap to chat";
              let timeStr = "";
              if (contact.lastMessage) {
                preview = contact.lastMessage.media ? `🎥 ${contact.lastMessage.media.type}` : contact.lastMessage.text;
                if (String(contact.lastMessage.senderId) === String(user?._id)) preview = `✓ ${preview}`;
                timeStr = new Date(contact.lastMessage.createdAt).toLocaleTimeString([], { hour:"2-digit", minute:"2-digit" });
              }
              
              return (
                <div key={contact.id} onClick={() => { setActiveUserId(String(contact.id)); setShowAttach(false); setActiveEmoji(false); }}
                  className={`relative group flex items-center gap-4 p-3.5 rounded-2xl cursor-pointer transition-all duration-300 ${isActive ? 'bg-white/[0.08] shadow-[0_0_20px_rgba(255,255,255,0.03)] border border-white/5' : 'hover:bg-white/[0.04] border border-transparent'}`}>
                  
                  <div className="relative shrink-0">
                    {/* 🔥 FIX: Passed contact avatar to custom component */}
                    <UserAvatar src={contact.avatar} username={contact.name} userId={contact.id} size={48} className="shadow-sm" />
                    {isOnline && <span className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-zynk-primary border-2 border-[#121820] rounded-full shadow-[0_0_8px_rgba(0,168,132,0.5)]"></span>}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-baseline mb-0.5">
                      <span className={`font-semibold truncate pr-2 ${isActive ? 'text-white' : 'text-slate-200'}`}>{contact.name}</span>
                      {timeStr && <span className={`text-[11px] font-medium shrink-0 ${contact.unreadCount > 0 ? 'text-zynk-primary' : 'text-slate-500'}`}>{timeStr}</span>}
                    </div>
                    <div className="flex justify-between items-center">
                      <p className={`text-[13px] truncate pr-2 ${isActive ? 'text-white/80' : 'text-white/50 group-hover:text-white/70'} transition-colors`}>{preview}</p>
                      {contact.unreadCount > 0 && <span className="shrink-0 bg-zynk-primary text-black text-[10px] font-bold px-2 py-0.5 rounded-full shadow-neon animate-message-pop">{contact.unreadCount}</span>}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* ── RIGHT PANEL (ACTIVE CHAT) ── */}
        <div className={`flex-1 flex flex-col relative z-20 bg-[#070a0d] w-full ${!activeUserId ? 'hidden md:flex' : 'flex'}`}>
          {activeContact ? (
            <>
              {/* Header */}
              <div className="h-20 px-6 md:px-8 flex items-center gap-4 border-b border-white/5 shrink-0 bg-white/[0.02] backdrop-blur-md z-30">
                <button onClick={() => setActiveUserId(null)} className="md:hidden text-white/70 hover:text-white p-2 -ml-2">
                  <svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7"/></svg>
                </button>
                {/* 🔥 FIX: Passed active contact avatar to custom component */}
                <UserAvatar src={activeContact.avatar} username={activeContact.name} userId={activeContact.id} size={40} className="border border-white/10" />
                <div className="flex-1">
                  <h2 className="text-base font-semibold text-white leading-tight">{activeContact.name}</h2>
                  <p className={`text-[11px] font-medium flex items-center gap-1.5 mt-0.5 ${onlineUsers?.includes(activeContact.id) ? 'text-zynk-primary' : 'text-white/40'}`}>
                    {onlineUsers?.includes(activeContact.id) ? <><span className="w-1.5 h-1.5 rounded-full bg-zynk-primary animate-pulse" /> Active now</> : "Offline"}
                  </p>
                </div>
              </div>

              {/* Messages Area */}
              <div className="flex-1 overflow-y-auto glass-scroll p-4 md:p-8 space-y-3 flex flex-col">
                {activeMessages.length === 0 && (
                  <div className="m-auto text-center p-6 bg-white/5 rounded-2xl backdrop-blur-sm border border-white/5 max-w-sm">
                    <p className="text-white/60 text-sm">Start a conversation with <span className="text-white font-semibold">{activeContact.name}</span>. Messages are end-to-end secured.</p>
                  </div>
                )}
                
                {activeMessages.map((msg, idx) => {
                  const isMe = String(msg.senderId) === String(user?._id);
                  const isLast = idx === activeMessages.length - 1 || String(activeMessages[idx + 1].senderId) !== String(msg.senderId);

                  return (
                    <div key={msg.id} className={`flex flex-col ${isMe ? "items-end" : "items-start"} animate-message`}>
                      <div 
                        onContextMenu={(e) => { e.preventDefault(); setContextMenu({ x: e.clientX, y: e.clientY, msg, isMe }); }}
                        className={`max-w-[85%] md:max-w-[70%] relative group ${isLast ? (isMe ? 'mb-2' : 'mb-4') : 'mb-0.5'}`}
                      >
                        <div className={`px-4 py-2.5 shadow-md relative ${isMe ? `bg-gradient-to-br from-zynk-primary to-[#008c6a] text-[#0b141a] rounded-2xl ${isLast ? 'rounded-br-sm' : ''} shadow-zynk-primary/10` : `bg-[#202c33] text-slate-100 rounded-2xl ${isLast ? 'rounded-bl-sm' : ''} border border-white/5`}`}>
                          
                          {msg.media && <SharedMediaCard media={msg.media} isMe={isMe} onOpen={setViewingMedia} />}
                          {msg.text && <p className={`text-[14.5px] leading-relaxed ${isMe ? 'font-medium' : ''}`}>{msg.text}</p>}
                          
                          <div className={`text-[9px] font-bold mt-1 flex items-center justify-end gap-1 ${isMe ? "text-[#0b141a]/60" : "text-white/40"}`}>
                            {msg.time}
                            {isMe && <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M.41 13.41L6 19l1.41-1.42L1.83 12m20.41-6.42L11.66 16.17 7.5 12l-1.43 1.41L11.66 19l12-12M18 7l-1.41-1.42-6.35 6.35 1.42 1.41z"/></svg>}
                          </div>
                        </div>

                        <button onClick={(e) => { e.stopPropagation(); setContextMenu({ x: e.clientX, y: e.clientY, msg, isMe }); }}
                          className={`absolute top-1 right-1 p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity bg-black/20 ${isMe ? 'text-black' : 'text-white'}`}>
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M7 10l5 5 5-5H7z"/></svg>
                        </button>
                      </div>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>

              {/* Floating Glass Input Box */}
              <div className="p-4 md:p-6 pb-6 md:pb-8 w-full bg-gradient-to-t from-[#070a0d] via-[#070a0d]/90 to-transparent z-40 relative">
                
                {showAttach && <AttachPanel onAttach={(media) => { sendMsg("", media); setShowAttach(false); }} onClose={() => setShowAttach(false)} />}
                {activeEmoji && (
                  <div className="absolute bottom-[110%] left-4 lg:left-6 mb-2 bg-[#111b21]/95 backdrop-blur-xl border border-white/10 rounded-2xl p-4 flex gap-2 flex-wrap w-[280px] shadow-glass z-50 animate-message-pop">
                    {EMOJIS.map(e => <button key={e} onClick={() => { setInputValue(p=>p+e); setActiveEmoji(false); inputRef.current?.focus(); }} className="text-2xl hover:scale-125 transition-transform">{e}</button>)}
                  </div>
                )}

                <form onSubmit={handleSendMessage} className="flex items-center gap-2 md:gap-3 bg-[#202c33]/80 backdrop-blur-2xl border border-white/10 rounded-full p-1.5 shadow-2xl transition-all duration-300 focus-within:bg-[#202c33] focus-within:border-zynk-primary/40 focus-within:shadow-[0_10px_40px_rgba(0,168,132,0.1)]">
                  
                  <button type="button" onClick={() => { setActiveEmoji(!activeEmoji); setShowAttach(false); }} className={`w-10 h-10 flex shrink-0 items-center justify-center rounded-full transition-colors ${activeEmoji ? 'bg-white/10 text-zynk-primary' : 'text-white/50 hover:text-white hover:bg-white/5'}`}>
                    <svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                  </button>
                  <button type="button" onClick={() => { setShowAttach(!showAttach); setActiveEmoji(false); }} className={`w-10 h-10 flex shrink-0 items-center justify-center rounded-full transition-all duration-300 ${showAttach ? 'bg-white/10 text-zynk-primary rotate-45' : 'text-white/50 hover:text-white hover:bg-white/5'}`}>
                    <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13"/></svg>
                  </button>

                  <input 
                    ref={inputRef} type="text" value={inputValue} onChange={e => setInputValue(e.target.value)}
                    placeholder="Type a message..." 
                    className="flex-1 bg-transparent border-none outline-none px-2 text-[15px] text-white placeholder-white/30 font-medium"
                  />

                  <button type="submit" disabled={!inputValue.trim()}
                    className={`w-10 h-10 shrink-0 rounded-full flex items-center justify-center transition-all duration-300 ${inputValue.trim() ? 'bg-zynk-primary text-black shadow-neon hover:bg-zynk-primaryGlow hover:scale-105 active:scale-95' : 'bg-white/5 text-white/30 cursor-not-allowed'}`}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" className="ml-0.5"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg>
                  </button>
                </form>
              </div>
            </>
          ) : (
            /* EMPTY STATE */
            <div className="flex-1 flex flex-col items-center justify-center relative overflow-hidden hidden md:flex">
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-zynk-primary/10 blur-[100px] rounded-full pointer-events-none" />
              <div className="relative z-10 flex flex-col items-center animate-message">
                <div className="w-20 h-20 mb-6 rounded-3xl bg-white/[0.03] border border-white/10 flex items-center justify-center shadow-glass backdrop-blur-xl">
                  <span className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-br from-white to-slate-500">Z</span>
                </div>
                <h2 className="text-2xl font-bold text-white mb-2 tracking-tight">ZYNK Messages</h2>
                <p className="text-white/40 max-w-sm text-center text-[15px] leading-relaxed">Select a conversation from the sidebar or start a new chat to begin exploring.</p>
                <div className="mt-8 px-4 py-1.5 rounded-full bg-white/5 border border-white/5 text-[10px] text-white/30 font-bold uppercase tracking-widest flex items-center gap-2">
                  <svg className="w-3 h-3 text-zynk-primary" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd"/></svg>
                  End-to-End Encrypted
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {contextMenu && <MessageContextMenu {...contextMenu} onClose={() => setContextMenu(null)} onAction={handleMenuAction} />}
      {viewingMedia && <MediaViewer media={viewingMedia} onClose={() => setViewingMedia(null)} />}
    </div>
  );
}