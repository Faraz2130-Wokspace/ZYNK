import React, { useMemo, useState, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { createPostRequest } from "../services/post.service.js";

const TYPES = [
  {
    id: "post",
    label: "Post",
    desc: "Share a photo or thought",
    icon: <svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" /></svg>,
    gradient: "linear-gradient(135deg, #00cfff, #00ffa3)",
    glow: "rgba(0,255,180,0.35)",
    accent: "#00ffa3",
    accepts: "image/*,video/*",
    tip: "Images or videos. Can also be text-only.",
  },
  {
    id: "reel",
    label: "Reel",
    desc: "Short vertical video",
    icon: <svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0zM15.91 11.672a.375.375 0 010 .656l-5.603 3.113a.375.375 0 01-.557-.328V8.887c0-.286.307-.466.557-.327l5.603 3.112z" /></svg>,
    gradient: "linear-gradient(135deg, #ec4899, #f43f5e)",
    glow: "rgba(236,72,153,0.35)",
    accent: "#ec4899",
    accepts: "video/*",
    tip: "Short vertical video under 60 seconds.",
  },
  {
    id: "vlog",
    label: "Vlog",
    desc: "Long-form video content",
    icon: <svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>,
    gradient: "linear-gradient(135deg, #f59e0b, #fbbf24)",
    glow: "rgba(245,158,11,0.35)",
    accent: "#f59e0b",
    accepts: "video/*",
    tip: "Long-form video. No time limit.",
  },
];

// ── TRENDING MUSIC LIBRARY ──
const MUSIC_LIBRARY = [
  { id: "m1", title: "Midnight City", artist: "Lofi Beats", cover: "https://i.scdn.co/image/ab67616d00001e02c3af1671fc0f8ba492f3922f", duration: "2:45" },
  { id: "m2", title: "Neon Skyline", artist: "Synthwave Pro", cover: "https://i.scdn.co/image/ab67616d00001e028b030e461aeb6c42ab012b18", duration: "3:10" },
  { id: "m3", title: "Aesthetic Vlog", artist: "Chill Vibes", cover: "https://i.scdn.co/image/ab67616d00001e02ebf92f254e2f995874de2411", duration: "1:55" },
  { id: "m4", title: "Trending TikTok", artist: "Viral Sounds", cover: "https://i.scdn.co/image/ab67616d00001e0220d9124ddb5dbb341f239f20", duration: "0:30" }
];

export default function Upload() {
  const navigate = useNavigate();
  const fileRef = useRef(null);

  const [type, setType]         = useState("post");
  const [caption, setCaption]   = useState("");
  const [file, setFile]         = useState(null);
  const [preview, setPreview]   = useState(null);
  
  // ── MUSIC STATE ──
  const [selectedMusic, setSelectedMusic] = useState(null);
  const [showMusicPicker, setShowMusicPicker] = useState(false);

  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState("");
  const [success, setSuccess]   = useState("");
  const [dragging, setDragging] = useState(false);
  const [progress, setProgress] = useState(0);
  const [charCount, setCharCount] = useState(0);

  const activeType = TYPES.find(t => t.id === type);

  const canSubmit = useMemo(() => {
    if (!type) return false;
    if ((type === "reel" || type === "vlog") && !file) return false;
    if (!file && !caption.trim()) return false;
    return true;
  }, [type, file, caption]);

  const handleFile = useCallback((f) => {
    if (!f) return;
    setError(""); // Clear errors on new file
    setFile(f);
    const url = URL.createObjectURL(f);
    setPreview({ url, isVideo: f.type.startsWith("video/"), name: f.name, size: (f.size / 1024 / 1024).toFixed(2) });
  }, []);

  // 🔥 SAFEGUARD: Prevent dragging completely unsupported files
  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const f = e.dataTransfer.files?.[0];
    if (!f) return;

    const isImage = f.type.startsWith("image/");
    const isVideo = f.type.startsWith("video/");
    
    if (type === "post" && !isImage && !isVideo) {
       setError("Please upload an image or video.");
       return;
    }
    if ((type === "reel" || type === "vlog") && !isVideo) {
       setError("Please upload a video file for this mode.");
       return;
    }
    
    handleFile(f);
  };

  const handleCaption = (e) => {
    setCaption(e.target.value);
    setCharCount(e.target.value.length);
  };

  // 🔥 BULLETPROOF UPLOAD LOGIC 🔥
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(""); setSuccess(""); setLoading(true); setProgress(0);

    const interval = setInterval(() => {
      setProgress(p => { if (p >= 85) { clearInterval(interval); return 85; } return p + 12; });
    }, 200);

    try {
      const fd = new FormData();
      fd.append("type", type);
      fd.append("caption", caption);
      
      // Send music data as a compressed JSON string to prevent backend Multer confusion
      if (selectedMusic) {
        fd.append("musicData", JSON.stringify({
          title: selectedMusic.title,
          artist: selectedMusic.artist,
          cover: selectedMusic.cover
        }));
      }

      if (file) {
        // FORCE THE MIME TYPE: Prevents the backend from seeing an empty type and rejecting it
        let mimeType = file.type;
        if (!mimeType) {
           const ext = file.name.toLowerCase();
           if (ext.endsWith('.mp4')) mimeType = 'video/mp4';
           else if (ext.endsWith('.mov')) mimeType = 'video/quicktime';
           else if (ext.endsWith('.jpg') || ext.endsWith('.jpeg')) mimeType = 'image/jpeg';
           else if (ext.endsWith('.png')) mimeType = 'image/png';
           else mimeType = 'application/octet-stream';
        }
        
        // Repackage the file with the guaranteed MIME type
        const safeFile = new File([file], file.name, { type: mimeType });
        fd.append("media", safeFile);
      }
      
      await createPostRequest(fd);
      
      clearInterval(interval);
      setProgress(100);
      setSuccess("Uploaded successfully! Redirecting...");
      setTimeout(() => {
        if (type === "reel") navigate("/reels");
        else if (type === "vlog") navigate("/vlogs");
        else navigate("/home");
      }, 1500);
    } catch (err) {
      clearInterval(interval);
      setProgress(0);
      setError(err.response?.data?.message || "Upload failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-screen w-full bg-[#000] text-white font-sans overflow-y-auto overflow-x-hidden relative">

      {/* ── 3D Premium Background ── */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[60vw] h-[60vw] rounded-full blur-[100px] opacity-40 transition-colors duration-700" style={{ background: `radial-gradient(ellipse, ${activeType.glow}, transparent 60%)` }} />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40vw] h-[40vw] rounded-full blur-[120px] opacity-30" style={{ background: "radial-gradient(ellipse, rgba(0,255,180,0.1), transparent 60%)" }} />
      </div>

      {/* ── Top Bar ── */}
      <div className="sticky top-0 z-20 px-8 py-5 flex items-center justify-between border-b border-white/[0.05] bg-black/60 backdrop-blur-2xl">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate("/home")} className="w-10 h-10 rounded-full bg-white/[0.05] border border-white/[0.08] flex items-center justify-center text-white/60 hover:bg-white/[0.1] hover:text-white transition-all cursor-pointer">
            <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" /></svg>
          </button>
          <div>
            <h1 className="text-2xl font-black tracking-tight m-0 bg-clip-text text-transparent bg-gradient-to-r from-white to-white/60">Create</h1>
            <p className="text-xs text-white/40 font-medium m-0">Share something with the world</p>
          </div>
        </div>
        <div className="flex items-center gap-2 px-4 py-1.5 rounded-full border border-white/10 bg-white/5">
          <div className="w-2 h-2 rounded-full transition-all duration-300" style={{ background: activeType.accent, boxShadow: `0 0 10px ${activeType.glow}` }} />
          <span className="text-xs font-bold text-white/70 uppercase tracking-widest">{activeType.label} mode</span>
        </div>
      </div>

      {/* ── Main Content Container ── */}
      <div className="relative z-10 w-full max-w-[800px] mx-auto px-6 py-10 pb-24">

        {/* ── Type Selector ── */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          {TYPES.map(t => (
            <button key={t.id} onClick={() => { setType(t.id); setFile(null); setPreview(null); setError(""); setSelectedMusic(null); }}
              className="p-5 rounded-2xl flex flex-col items-center gap-3 transition-all duration-300 relative overflow-hidden group cursor-pointer"
              style={{
                border: type === t.id ? `1px solid ${t.accent}80` : "1px solid rgba(255,255,255,0.05)",
                background: type === t.id ? `linear-gradient(135deg, ${t.accent}15, rgba(0,0,0,0.5))` : "rgba(255,255,255,0.02)",
                boxShadow: type === t.id ? `0 10px 30px ${t.accent}20, inset 0 1px 0 rgba(255,255,255,0.1)` : "none",
                transform: type === t.id ? "translateY(-4px)" : "translateY(0)"
              }}>
              <div className="transition-colors duration-300" style={{ color: type === t.id ? t.accent : "rgba(255,255,255,0.3)" }}>{t.icon}</div>
              <div className="text-center">
                <p className="text-base font-bold m-0 mb-1 transition-colors" style={{ color: type === t.id ? "white" : "rgba(255,255,255,0.5)" }}>{t.label}</p>
                <p className="text-[10px] text-white/30 m-0 font-medium">{t.desc}</p>
              </div>
            </button>
          ))}
        </div>

        {/* ── Main Form Card ── */}
        <form onSubmit={handleSubmit} className="bg-white/[0.02] border border-white/[0.05] rounded-3xl overflow-hidden backdrop-blur-xl shadow-[0_20px_60px_rgba(0,0,0,0.6)]">
          
          <div className="p-8 flex flex-col gap-8">
            
            {/* Media Dropzone */}
            <div>
              <label className="text-xs font-bold text-white/40 uppercase tracking-widest mb-3 block">
                Media {(type === "reel" || type === "vlog") && <span className="text-red-500 ml-1">*required</span>}
              </label>

              {preview ? (
                <div className="relative rounded-2xl overflow-hidden border bg-black flex justify-center items-center" style={{ borderColor: `${activeType.accent}40`, boxShadow: `0 0 20px ${activeType.glow}` }}>
                  {preview.isVideo
                    ? <video src={preview.url} controls className="w-full max-h-[400px] object-contain" />
                    : <img src={preview.url} alt="preview" className="w-full max-h-[400px] object-contain" />
                  }
                  <button type="button" onClick={() => { setFile(null); setPreview(null); }} className="absolute top-4 right-4 w-8 h-8 rounded-full bg-red-500/80 backdrop-blur-md text-white flex items-center justify-center hover:scale-110 transition-transform shadow-lg cursor-pointer border-none font-bold">✕</button>
                </div>
              ) : (
                <div onClick={() => fileRef.current?.click()} onDragOver={e => { e.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)} onDrop={handleDrop}
                  className="border-2 border-dashed rounded-2xl p-12 flex flex-col items-center justify-center gap-4 cursor-pointer transition-all duration-300"
                  style={{ borderColor: dragging ? activeType.accent : "rgba(255,255,255,0.1)", background: dragging ? `${activeType.accent}10` : "rgba(255,255,255,0.01)" }}>
                  <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-white shadow-xl transition-all duration-500" style={{ background: activeType.gradient, boxShadow: `0 10px 30px ${activeType.glow}` }}>
                    <svg width="28" height="28" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" /></svg>
                  </div>
                  <div className="text-center">
                    <p className="text-base font-bold text-white m-0 mb-1">{dragging ? "Drop it!" : "Click or drag to upload"}</p>
                    <p className="text-xs text-white/40 m-0 font-medium">MP4, MOV, JPG, PNG • Max 500MB</p>
                  </div>
                </div>
              )}
              <input ref={fileRef} type="file" accept={activeType.accepts} onChange={e => handleFile(e.target.files?.[0])} className="hidden" />
            </div>

            {/* ── MUSIC LIBRARY ── */}
            {(type === "post" || type === "reel") && (
              <div>
                <label className="text-xs font-bold text-white/40 uppercase tracking-widest mb-3 block">Audio & Music</label>
                
                {selectedMusic ? (
                  <div className="flex items-center justify-between p-3 rounded-xl bg-white/[0.05] border border-white/10 backdrop-blur-md">
                    <div className="flex items-center gap-3">
                      <img src={selectedMusic.cover} className="w-12 h-12 rounded-lg object-cover border border-white/10" />
                      <div>
                        <p className="text-sm font-bold text-white m-0">{selectedMusic.title}</p>
                        <p className="text-[10px] text-white/50 m-0">{selectedMusic.artist} • {selectedMusic.duration}</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <div className="px-3 py-1 rounded-full bg-[#1DB954]/20 border border-[#1DB954]/50 text-[#1DB954] text-[10px] font-bold uppercase flex items-center gap-1">
                        <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2zm4.5 14.5c-.2.3-.6.4-.9.2-2.5-1.5-5.6-1.8-7.7-1-.3.1-.7-.1-.8-.4-.1-.3.1-.7.4-.8 2.4-.9 5.8-.5 8.6 1.1.3.1.4.5.2.8zm1.2-2.7c-.2.4-.7.5-1 .3-2.9-1.8-7.3-2.3-10-1.3-.4.1-.9-.1-1-.5-.1-.4.1-.9.5-1 3.2-1.1 8.1-.6 11.4 1.1.3.1.5.6.3 1zm.1-2.9c-3.5-2.1-9.2-2.3-12.5-1.3-.5.2-1-.1-1.2-.6-.2-.5.1-1 .6-1.2 3.8-1.1 10.2-.9 14.2 1.1.5.3.6.8.4 1.3-.1.4-.7.6-1.1.4z"/></svg> Attached
                      </div>
                      <button type="button" onClick={() => setSelectedMusic(null)} className="w-8 h-8 rounded-full bg-white/10 text-white/50 hover:text-white hover:bg-red-500/50 flex items-center justify-center transition-all cursor-pointer border-none font-bold">✕</button>
                    </div>
                  </div>
                ) : (
                  <>
                    <button type="button" onClick={() => setShowMusicPicker(!showMusicPicker)} className="w-full flex items-center justify-between p-4 rounded-xl border border-white/10 bg-white/[0.02] hover:bg-white/[0.05] transition-colors cursor-pointer text-white font-semibold">
                      <div className="flex items-center gap-3 text-white/70">
                        <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" /></svg>
                        Add Trending Audio
                      </div>
                      <span className="text-xl leading-none text-white/40">{showMusicPicker ? "−" : "+"}</span>
                    </button>
                    
                    {/* Music Library Dropdown */}
                    {showMusicPicker && (
                      <div className="mt-2 p-3 rounded-xl bg-black/40 border border-white/5 grid gap-2 animate-[slideUp_0.2s_ease]">
                        {MUSIC_LIBRARY.map(track => (
                          <div key={track.id} onClick={() => { setSelectedMusic(track); setShowMusicPicker(false); }} className="flex items-center gap-3 p-2 rounded-lg hover:bg-white/10 cursor-pointer transition-colors group">
                            <div className="relative w-10 h-10 rounded overflow-hidden">
                              <img src={track.cover} className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" />
                              <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                <svg width="16" height="16" fill="white" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
                              </div>
                            </div>
                            <div className="flex-1">
                              <p className="text-[13px] font-bold text-white m-0 group-hover:text-[#00ffa3] transition-colors">{track.title}</p>
                              <p className="text-[10px] text-white/40 m-0">{track.artist}</p>
                            </div>
                            <span className="text-[10px] font-bold text-white/30">{track.duration}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>
            )}

            {/* Caption */}
            <div>
              <div className="flex justify-between items-end mb-3">
                <label className="text-xs font-bold text-white/40 uppercase tracking-widest block m-0">Caption</label>
                <span className="text-[10px] font-bold" style={{ color: charCount > 450 ? "#f43f5e" : "rgba(255,255,255,0.3)" }}>{charCount}/500</span>
              </div>
              <textarea value={caption} onChange={handleCaption} maxLength={500} rows={4} placeholder="Write a caption, add hashtags..."
                className="w-full p-4 rounded-xl border border-white/[0.05] bg-white/[0.02] text-white text-sm outline-none resize-none transition-all duration-300"
                onFocus={e => { e.target.style.borderColor = `${activeType.accent}60`; e.target.style.boxShadow = `0 0 15px ${activeType.glow}`; e.target.style.background = "rgba(255,255,255,0.05)"; }}
                onBlur={e => { e.target.style.borderColor = "rgba(255,255,255,0.05)"; e.target.style.boxShadow = "none"; e.target.style.background = "rgba(255,255,255,0.02)"; }}
              />
              <div className="flex gap-2 flex-wrap mt-3">
                {(type === "post" ? ["#trending", "#zynk", "#viral", "#photography"] : type === "reel" ? ["#reels", "#shorts", "#viral", "#trending"] : ["#vlog", "#dailyvlog", "#youtube", "#content"]).map(tag => (
                  <button key={tag} type="button" onClick={() => { setCaption(p => p + (p ? " " : "") + tag); setCharCount(c => c + tag.length + (caption ? 1 : 0)); }}
                    className="px-3 py-1.5 rounded-full text-[10px] font-bold cursor-pointer transition-colors border"
                    style={{ background: `${activeType.accent}10`, borderColor: `${activeType.accent}30`, color: activeType.accent }}
                    onMouseEnter={e => e.currentTarget.style.background = `${activeType.accent}20`}
                    onMouseLeave={e => e.currentTarget.style.background = `${activeType.accent}10`}>
                    {tag}
                  </button>
                ))}
              </div>
            </div>

            {/* Error / Success / Progress */}
            {error && <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm font-bold flex items-center gap-2"><svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/></svg>{error}</div>}
            {success && <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-sm font-bold flex items-center gap-2"><svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7"/></svg>{success}</div>}
            
            {loading && (
              <div className="h-1.5 rounded-full bg-white/5 overflow-hidden">
                <div className="h-full rounded-full transition-all duration-300 ease-out" style={{ width: `${progress}%`, background: activeType.gradient, boxShadow: `0 0 10px ${activeType.glow}` }} />
              </div>
            )}

            {/* Submit Button */}
            <button type="submit" disabled={!canSubmit || loading}
              className="w-full p-4 rounded-xl text-base font-black tracking-wide flex items-center justify-center gap-2 transition-all duration-300 border-none cursor-pointer"
              style={{
                background: canSubmit && !loading ? activeType.gradient : "rgba(255,255,255,0.05)",
                color: canSubmit && !loading ? "black" : "rgba(255,255,255,0.3)",
                boxShadow: canSubmit && !loading ? `0 10px 30px ${activeType.glow}` : "none",
                transform: canSubmit && !loading ? "translateY(0)" : "none",
                cursor: canSubmit && !loading ? "pointer" : "not-allowed"
              }}
              onMouseEnter={e => { if (canSubmit && !loading) { e.currentTarget.style.transform = "translateY(-2px) scale(1.01)"; e.currentTarget.style.boxShadow = `0 15px 40px ${activeType.glow}`; } }}
              onMouseLeave={e => { if (canSubmit && !loading) { e.currentTarget.style.transform = "translateY(0) scale(1)"; e.currentTarget.style.boxShadow = `0 10px 30px ${activeType.glow}`; } }}
            >
              {loading ? "Publishing..." : `Publish ${activeType.label}`}
            </button>

          </div>
        </form>
      </div>

      <style>{`@keyframes slideUp { from{opacity:0; transform:translateY(10px)} to{opacity:1; transform:translateY(0)} }`}</style>
    </div>
  );
}