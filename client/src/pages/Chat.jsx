import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useSocket } from "../context/SocketContext.jsx";
import { getMessages, sendMessage } from "../services/message.service.js";
import { useAuth } from "../context/AuthContext.jsx";

// ==========================================
// 🚀 1. MOCK DATABASE (Users & Initial Chats)
// ==========================================
const CONTACTS_BASE = [
  { id: "u1", name: "Marques Brownlee", avatar: "https://images.unsplash.com/photo-1531427186611-ecfd6d936c79?q=80&w=150", online: true },
  { id: "u2", name: "Jimmy Donaldson", avatar: "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?q=80&w=150", online: true },
  { id: "u3", name: "Emma Chamberlain", avatar: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?q=80&w=150", online: false },
  { id: "u4", name: "Alexander Jameson", avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=150", online: true },
  { id: "u5", name: "Kate Rose", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=150", online: false },
  { id: "u6", name: "Travis Barker", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=150", online: true },
  { id: "u7", name: "Emily Johnson", avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?q=80&w=150", online: true },
  { id: "u8", name: "Robert Parker", avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=150", online: false },
];

const INITIAL_CHATS = [
  { id: "chat_1", isGroup: false, participants: ["u4"], name: "Alexander Jameson", avatar: CONTACTS_BASE[3].avatar, lastMsg: "Looks good 👍. I want to sign up for a viewing", time: "12:25 pm", unread: 0 },
  { id: "chat_2", isGroup: false, participants: ["u6"], name: "Travis Barker", avatar: CONTACTS_BASE[5].avatar, lastMsg: "Are we still on for tomorrow?", time: "5:38 pm", unread: 1 },
  { id: "chat_3", isGroup: false, participants: ["u5"], name: "Kate Rose", avatar: CONTACTS_BASE[4].avatar, lastMsg: "Looking forward to discussing real estate...", time: "5:04 pm", unread: 0 },
  { id: "chat_4", isGroup: false, participants: ["u8"], name: "Robert Parker", avatar: CONTACTS_BASE[7].avatar, lastMsg: "That's fantastic news about the new...", time: "4:22 pm", unread: 1 },
];

// ==========================================
// 🎬 2. MAIN CHAT COMPONENT
// ==========================================
export default function Chat() {
  const navigate = useNavigate();
  const { socket, onlineUsers } = useSocket() || {};
  const { user } = useAuth();

  const INITIAL_MESSAGES = {
    "chat_1": [
      { id: "m1", senderId: "u4", text: "I'm a manager that's here to help", time: "10:37 am" },
      { id: "m2", senderId: "u4", text: "This is a modern townhouse in a quiet neighborhood. It has 3 bedrooms, 2 bathrooms, a spacious kitchen and living room 🏡", time: "11:19 am" },
      { id: "m3", senderId: user?._id, text: "Looks good 👍. I want to sign up for a viewing", time: "12:25 pm" }
    ],
    "chat_2": [
      { id: "m4", senderId: "u6", text: "Are we still on for tomorrow?", time: "5:38 pm" }
    ],
    "chat_3": [
      { id: "m5", senderId: "u5", text: "Looking forward to discussing real estate...", time: "5:04 pm" }
    ],
    "chat_4": [
      { id: "m6", senderId: "u8", text: "That's fantastic news about the new...", time: "4:22 pm" }
    ]
  };
  
  // -- State Management --
  const [CONTACTS, setCONTACTS] = useState(CONTACTS_BASE);
  const [chats, setChats] = useState(INITIAL_CHATS);
  const [messages, setMessages] = useState(INITIAL_MESSAGES);
  const [activeChatId, setActiveChatId] = useState("chat_1");
  const [inputValue, setInputValue] = useState("");
  
  // -- Group Creation State --
  const [isCreatingGroup, setIsCreatingGroup] = useState(false);
  const [groupName, setGroupName] = useState("");
  const [selectedContacts, setSelectedContacts] = useState([]);

  // Auto-scroll ref
  const messagesEndRef = useRef(null);
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, activeChatId]);

  useEffect(() => {
    if (!onlineUsers || onlineUsers.length === 0) return;
    setCONTACTS((prev) =>
      prev.map((c) => ({
        ...c,
        online: onlineUsers.includes(c.id),
      }))
    );
  }, [onlineUsers]);

  const activeChatInfo = chats.find((c) => c.id === activeChatId);

  useEffect(() => {
    const receiverId = activeChatInfo?.participants?.[0];
    if (!receiverId || activeChatInfo?.isGroup) return;

    const load = async () => {
      try {
        const history = await getMessages(receiverId);
        const mapped = (history || []).map((m) => ({
          id: m._id || m.id,
          senderId: m.senderId,
          text: m.text,
          time: new Date(m.createdAt || Date.now()).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
        }));
        setMessages((prev) => ({ ...prev, [activeChatId]: mapped }));
      } catch (e) {
        // Keep existing mock messages as fallback
      }
    };

    load();
  }, [activeChatId, activeChatInfo?.participants, activeChatInfo?.isGroup]);

  useEffect(() => {
    if (!socket) return;
    const handler = (message) => {
      const senderId = message?.senderId;
      const receiverId = message?.receiverId;
      const otherId = senderId === user?._id ? receiverId : senderId;

      const targetChat = chats.find(
        (c) => !c.isGroup && c.participants?.[0] === otherId
      );
      const chatId = targetChat?.id || activeChatId;
      const mapped = {
        id: message?._id || message?.id || Date.now().toString(),
        senderId: senderId,
        text: message?.text,
        time: new Date(message?.createdAt || Date.now()).toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      };

      setMessages((prev) => ({
        ...prev,
        [chatId]: [...(prev[chatId] || []), mapped],
      }));
    };

    socket.on("newMessage", handler);
    return () => socket.off("newMessage", handler);
  }, [socket, chats, activeChatId, user?._id]);

  // ==========================================
  // ⚙️ 3. CORE FUNCTIONS
  // ==========================================
  
  // Send a message
  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputValue.trim() || !activeChatId) return;

    const newMessage = {
      id: Date.now().toString(),
      senderId: user?._id,
      text: inputValue.trim(),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    // Update Messages
    setMessages(prev => ({
      ...prev,
      [activeChatId]: [...(prev[activeChatId] || []), newMessage]
    }));

    // Update Last Message in Sidebar
    setChats(prev => prev.map(chat => 
      chat.id === activeChatId 
        ? { ...chat, lastMsg: newMessage.text, time: newMessage.time } 
        : chat
    ));

    const receiverId = activeChatInfo?.participants?.[0];
    if (receiverId && !activeChatInfo?.isGroup) {
      try {
        const created = await sendMessage(receiverId, newMessage.text);
        socket?.emit("sendMessage", { receiverId, message: created });
      } catch (e) {
        // keep optimistic message
      }
    }

    setInputValue("");
  };

  // Toggle user selection for group
  const toggleContactSelection = (contactId) => {
    setSelectedContacts(prev => 
      prev.includes(contactId) ? prev.filter(id => id !== contactId) : [...prev, contactId]
    );
  };

  // Finalize & Create Group
  const handleCreateGroupSubmit = () => {
    if (selectedContacts.length === 0 || !groupName.trim()) return;

    const newChatId = `chat_group_${Date.now()}`;
    const newGroupChat = {
      id: newChatId,
      isGroup: true,
      participants: selectedContacts,
      name: groupName.trim(),
      avatar: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?q=80&w=150", // Generic group icon
      lastMsg: "Group created",
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      unread: 0
    };

    setChats([newGroupChat, ...chats]);
    setMessages({ ...messages, [newChatId]: [] });
    
    // Reset and switch to new group
    setIsCreatingGroup(false);
    setGroupName("");
    setSelectedContacts([]);
    setActiveChatId(newChatId);
  };

  // Start 1-on-1 chat from scratch if it doesn't exist
  const startDirectChat = (contact) => {
    const existingChat = chats.find(c => !c.isGroup && c.participants.includes(contact.id));
    if (existingChat) {
      setActiveChatId(existingChat.id);
    } else {
      const newChatId = `chat_${Date.now()}`;
      const newChat = {
        id: newChatId,
        isGroup: false,
        participants: [contact.id],
        name: contact.name,
        avatar: contact.avatar,
        lastMsg: "Say hello!",
        time: "",
        unread: 0
      };
      setChats([newChat, ...chats]);
      setMessages({ ...messages, [newChatId]: [] });
      setActiveChatId(newChatId);
    }
    setIsCreatingGroup(false); // Close group UI if open
  };

  const activeMessages = messages[activeChatId] || [];

  return (
    <div className="min-h-screen bg-[#0a0c10] flex font-sans text-white overflow-hidden relative">
      
      {/* 🌌 THE ZYNK AURORA BACKGROUND 🌌 */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[50vw] h-[50vw] bg-[#0f766e]/10 rounded-full blur-[120px] mix-blend-screen"></div>
      </div>

      {/* 🌟 1. LEFT SIDEBAR (CHATS LIST) 🌟 */}
      <div className="w-full max-w-[380px] bg-[#12161b]/90 backdrop-blur-2xl border-r border-white/5 flex flex-col z-10 shadow-2xl">
        
        {/* Header & Actions */}
        <div className="p-6 pb-4 flex flex-col gap-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button onClick={() => navigate('/home')} className="w-10 h-10 bg-white/5 rounded-full flex items-center justify-center hover:bg-emerald-500 hover:text-black transition-colors text-white">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" /></svg>
              </button>
              <h1 className="text-2xl font-extrabold tracking-tight">Messages</h1>
            </div>
            
            {/* ✨ NEW GROUP BUTTON ✨ */}
            <button 
              onClick={() => setIsCreatingGroup(!isCreatingGroup)} 
              className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${isCreatingGroup ? 'bg-emerald-500 text-black shadow-[0_0_15px_rgba(16,185,129,0.4)]' : 'bg-white/5 text-emerald-400 hover:bg-white/10'}`}
              title="New Group"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" /></svg>
            </button>
          </div>

          <div className="relative">
            <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
            <input type="text" placeholder="Search chats..." className="w-full bg-[#1a1f26] text-sm text-white placeholder-gray-500 rounded-full py-3 pl-11 pr-4 border border-white/5 focus:outline-none focus:border-emerald-500/50 transition-colors" />
          </div>
        </div>

        {/* Chat List */}
        <div className="flex-1 overflow-y-auto custom-sidebar-scroll px-3 pb-6">
          {chats.map((chat) => (
            <div 
              key={chat.id} 
              onClick={() => { setActiveChatId(chat.id); setIsCreatingGroup(false); }}
              className={`flex items-center gap-4 p-3 rounded-2xl cursor-pointer transition-all mb-1 ${activeChatId === chat.id && !isCreatingGroup ? 'bg-[#1a1f26] border border-white/5 shadow-md' : 'hover:bg-white/5 border border-transparent'}`}
            >
              <div className="relative shrink-0">
                <img src={chat.avatar} alt={chat.name} className="w-12 h-12 rounded-full object-cover border border-[#2a303c]" />
                {chat.isGroup ? (
                   <div className="absolute bottom-0 right-0 w-4 h-4 bg-purple-500 border-2 border-[#12161b] rounded-full flex items-center justify-center text-[8px] font-bold text-white">G</div>
                ) : (
                   CONTACTS.find(c => c.id === chat.participants[0])?.online && <div className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-emerald-500 border-2 border-[#12161b] rounded-full"></div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-baseline mb-0.5">
                  <h3 className={`font-bold text-[15px] truncate ${activeChatId === chat.id ? 'text-white' : 'text-gray-200'}`}>{chat.name}</h3>
                  <span className="text-[11px] text-gray-500 shrink-0 ml-2">{chat.time}</span>
                </div>
                <p className={`text-sm truncate ${chat.unread > 0 ? 'text-white font-semibold' : 'text-gray-500 font-medium'}`}>{chat.lastMsg}</p>
              </div>
              {chat.unread > 0 && (
                <div className="w-5 h-5 bg-orange-500 rounded-full flex items-center justify-center text-[10px] font-bold text-white shrink-0 shadow-[0_0_10px_rgba(249,115,22,0.4)]">
                  {chat.unread}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* 🌟 2. MAIN AREA (CHAT OR GROUP CREATION) 🌟 */}
      <div className="flex-1 flex flex-col relative z-10 bg-[#0a0c10]/40 backdrop-blur-sm">
        
        {/* ==== VIEW A: GROUP CREATION MODE ==== */}
        {isCreatingGroup ? (
          <div className="flex flex-col h-full items-center pt-20 px-8">
            <div className="w-full max-w-2xl bg-[#12161b] border border-white/10 rounded-[2rem] p-8 shadow-2xl">
              <h2 className="text-3xl font-extrabold mb-2 text-white">Create New Group</h2>
              <p className="text-gray-400 mb-8">Select contacts to add to your new network.</p>
              
              <input 
                type="text" 
                placeholder="Name your group..." 
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
                className="w-full bg-[#0a0c10] text-lg text-white font-bold placeholder-gray-600 rounded-2xl py-4 px-6 mb-8 border border-white/10 focus:outline-none focus:border-emerald-500/50 focus:shadow-[0_0_20px_rgba(16,185,129,0.1)] transition-all" 
              />

              <div className="max-h-[40vh] overflow-y-auto custom-sidebar-scroll pr-4 mb-8 space-y-2">
                {CONTACTS.map(contact => (
                  <div 
                    key={contact.id} 
                    onClick={() => toggleContactSelection(contact.id)}
                    className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/5 cursor-pointer hover:bg-white/10 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <img src={contact.avatar} className="w-10 h-10 rounded-full object-cover" />
                      <span className="font-bold text-white">{contact.name}</span>
                    </div>
                    <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${selectedContacts.includes(contact.id) ? 'bg-emerald-500 border-emerald-500' : 'border-gray-500'}`}>
                      {selectedContacts.includes(contact.id) && <svg className="w-4 h-4 text-black" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>}
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex justify-end gap-4">
                <button onClick={() => setIsCreatingGroup(false)} className="px-6 py-3 rounded-full text-sm font-bold text-gray-400 hover:text-white transition-colors">Cancel</button>
                <button 
                  onClick={handleCreateGroupSubmit}
                  disabled={selectedContacts.length === 0 || !groupName.trim()}
                  className="px-8 py-3 bg-white text-black rounded-full text-sm font-extrabold hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-[0_5px_20px_rgba(255,255,255,0.2)]"
                >
                  Create Group
                </button>
              </div>
            </div>
          </div>
        ) : 

        /* ==== VIEW B: ACTIVE CHAT UI ==== */
        activeChatInfo ? (
          <>
            {/* Top Header */}
            <div className="h-[88px] border-b border-white/5 bg-[#12161b]/80 backdrop-blur-md px-8 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-4">
                <img src={activeChatInfo.avatar} alt="Avatar" className="w-12 h-12 rounded-full object-cover border border-white/10" />
                <div>
                  <h2 className="text-lg font-bold text-white leading-tight">{activeChatInfo.name}</h2>
                  {activeChatInfo.isGroup ? (
                    <p className="text-xs text-emerald-400 font-medium">{activeChatInfo.participants.length} Members</p>
                  ) : (
                    <p className="text-xs text-emerald-400 font-medium flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span> Online
                    </p>
                  )}
                </div>
              </div>
              <div className="flex gap-4">
                <button className="w-10 h-10 rounded-full flex items-center justify-center text-gray-400 hover:text-white hover:bg-white/5 transition-colors">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                </button>
                <button className="w-10 h-10 rounded-full flex items-center justify-center text-gray-400 hover:text-white hover:bg-white/5 transition-colors">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" /></svg>
                </button>
              </div>
            </div>

            {/* Chat History Area */}
            <div className="flex-1 overflow-y-auto px-4 md:px-8 py-6 space-y-6">
              {activeMessages.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-gray-500">
                  <p>No messages yet.</p>
                  <p className="text-sm mt-1">Send a message to start the conversation.</p>
                </div>
              ) : (
                activeMessages.map((msg, idx) => {
                  const isMe = msg.senderId === user?._id;
                  const showAvatar = !isMe && (idx === 0 || activeMessages[idx - 1].senderId !== msg.senderId);

                  return (
                    <div key={msg.id} className={`flex items-end gap-3 ${isMe ? 'justify-end' : 'justify-start'}`}>
                      {!isMe && (
                        <div className="w-8 shrink-0">
                          {showAvatar && <img src={CONTACTS.find(c => c.id === msg.senderId)?.avatar || activeChatInfo.avatar} className="w-8 h-8 rounded-full object-cover" />}
                        </div>
                      )}
                      
                      <div className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} max-w-[70%]`}>
                        <div className={`px-5 py-3.5 rounded-[1.2rem] shadow-md text-[15px] leading-relaxed ${
                          isMe 
                          ? 'bg-white text-black font-medium rounded-br-sm' 
                          : 'bg-[#1e2532] text-gray-100 font-medium rounded-bl-sm border border-white/5'
                        }`}>
                          {msg.text}
                        </div>
                        <span className="text-[10px] text-gray-500 font-semibold mt-1.5 px-1">{msg.time}</span>
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="p-6 bg-gradient-to-t from-[#0a0c10] to-transparent shrink-0">
              <form onSubmit={handleSendMessage} className="max-w-4xl mx-auto flex items-center gap-3 bg-[#161a22] p-2 pr-3 rounded-[2rem] border border-white/10 shadow-lg focus-within:border-emerald-500/30 focus-within:shadow-[0_0_15px_rgba(16,185,129,0.1)] transition-all">
                <button type="button" className="w-10 h-10 shrink-0 bg-white/5 hover:bg-emerald-500 hover:text-black rounded-full flex items-center justify-center text-gray-400 transition-colors ml-1">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" /></svg>
                </button>
                <button type="button" className="p-2 text-gray-400 hover:text-white transition-colors shrink-0">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                </button>
                
                <input 
                  type="text" 
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder="Type a message..." 
                  className="flex-1 bg-transparent border-none outline-none text-white placeholder-gray-500 font-medium px-2"
                />
                
                <button 
                  type="submit" 
                  disabled={!inputValue.trim()}
                  className="w-10 h-10 shrink-0 bg-white text-black rounded-full flex items-center justify-center hover:scale-105 disabled:opacity-50 disabled:hover:scale-100 transition-transform shadow-md"
                >
                  <svg className="w-4 h-4 ml-0.5" fill="currentColor" viewBox="0 0 24 24"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg>
                </button>
              </form>
            </div>
          </>
        ) : null}

      </div>
    </div>
  );
}