import React, { useMemo, useState, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { createPostRequest } from "../services/post.service.js";

const TYPES = [
  {
    id: "post",
    label: "Post",
    desc: "Share a photo or thought",
    icon: (
      <svg width="28" height="28" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
      </svg>
    ),
    gradient: "linear-gradient(135deg, #6366f1, #8b5cf6)",
    glow: "rgba(99,102,241,0.35)",
    accent: "#6366f1",
    accepts: "image/*,video/*",
    tip: "Images or videos. Can also be text-only.",
  },
  {
    id: "reel",
    label: "Reel",
    desc: "Short vertical video",
    icon: (
      <svg width="28" height="28" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0zM15.91 11.672a.375.375 0 010 .656l-5.603 3.113a.375.375 0 01-.557-.328V8.887c0-.286.307-.466.557-.327l5.603 3.112z" />
      </svg>
    ),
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
    icon: (
      <svg width="28" height="28" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
      </svg>
    ),
    gradient: "linear-gradient(135deg, #10b981, #059669)",
    glow: "rgba(16,185,129,0.35)",
    accent: "#10b981",
    accepts: "video/*",
    tip: "Long-form video. No time limit.",
  },
];

export default function Upload() {
  const navigate = useNavigate();
  const fileRef = useRef(null);

  const [type, setType]         = useState("post");
  const [caption, setCaption]   = useState("");
  const [file, setFile]         = useState(null);
  const [preview, setPreview]   = useState(null);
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
    setFile(f);
    const url = URL.createObjectURL(f);
    setPreview({ url, isVideo: f.type.startsWith("video/"), name: f.name, size: (f.size / 1024 / 1024).toFixed(2) });
  }, []);

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const f = e.dataTransfer.files?.[0];
    if (f) handleFile(f);
  };

  const handleCaption = (e) => {
    setCaption(e.target.value);
    setCharCount(e.target.value.length);
  };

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
      if (file) fd.append("media", file);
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
    <div style={{
      minHeight: "100vh",
      background: "#060608",
      color: "#fff",
      fontFamily: "'Inter', system-ui, sans-serif",
      display: "flex",
      flexDirection: "column",
    }}>

      {/* 3D Background */}
      <div style={{ position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none", overflow: "hidden" }}>
        <div style={{ position: "absolute", top: "-20%", left: "-10%", width: "70vw", height: "70vw", background: `radial-gradient(ellipse, ${activeType.glow}, transparent 65%)`, borderRadius: "50%", filter: "blur(80px)", transition: "background 0.6s ease" }} />
        <div style={{ position: "absolute", bottom: "-10%", right: "-10%", width: "50vw", height: "50vw", background: "radial-gradient(ellipse, rgba(99,102,241,0.06), transparent 65%)", borderRadius: "50%", filter: "blur(100px)" }} />
        {/* Grid */}
        <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(255,255,255,0.015) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.015) 1px,transparent 1px)", backgroundSize: "48px 48px" }} />
        {/* Perspective lines */}
        <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: 0.04 }} viewBox="0 0 1440 900" preserveAspectRatio="none">
          {[0,1,2,3,4,5,6,7,8].map(i => (
            <line key={i} x1={720} y1={0} x2={i * 180} y2={900} stroke="white" strokeWidth="1" />
          ))}
        </svg>
      </div>

      {/* Top bar */}
      <div style={{ position: "relative", zIndex: 10, padding: "20px 32px", display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: "1px solid rgba(255,255,255,0.05)", backdropFilter: "blur(20px)", background: "rgba(6,6,8,0.7)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <button
            onClick={() => navigate("/home")}
            style={{ width: 38, height: 38, borderRadius: "50%", background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.08)", cursor: "pointer", color: "rgba(255,255,255,0.6)", display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.2s" }}
            onMouseEnter={e => { e.currentTarget.style.background = "rgba(255,255,255,0.12)"; e.currentTarget.style.color = "#fff"; }}
            onMouseLeave={e => { e.currentTarget.style.background = "rgba(255,255,255,0.06)"; e.currentTarget.style.color = "rgba(255,255,255,0.6)"; }}
          >
            <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
            </svg>
          </button>
          <div>
            <h1 style={{ fontSize: 22, fontWeight: 900, letterSpacing: "-0.04em", margin: 0, background: "linear-gradient(135deg,#fff,rgba(255,255,255,0.6))", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>
              Create
            </h1>
            <p style={{ fontSize: 12, color: "rgba(255,255,255,0.3)", margin: 0 }}>Share something with the world</p>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{ width: 8, height: 8, borderRadius: "50%", background: activeType.accent, boxShadow: `0 0 10px ${activeType.glow}`, transition: "all 0.4s" }} />
          <span style={{ fontSize: 13, fontWeight: 600, color: "rgba(255,255,255,0.5)" }}>{activeType.label} mode</span>
        </div>
      </div>

      {/* Main content */}
      <div style={{ flex: 1, display: "flex", alignItems: "flex-start", justifyContent: "center", padding: "32px 24px 60px", position: "relative", zIndex: 1 }}>
        <div style={{ width: "100%", maxWidth: 820 }}>

          {/* Type selector */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12, marginBottom: 28 }}>
            {TYPES.map(t => (
              <button
                key={t.id}
                onClick={() => { setType(t.id); setFile(null); setPreview(null); setError(""); }}
                style={{
                  padding: "18px 16px",
                  borderRadius: 18,
                  border: type === t.id ? `1.5px solid ${t.accent}` : "1px solid rgba(255,255,255,0.07)",
                  background: type === t.id
                    ? `linear-gradient(135deg, ${t.accent}18, ${t.accent}08)`
                    : "rgba(255,255,255,0.03)",
                  cursor: "pointer",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 10,
                  transition: "all 0.25s ease",
                  boxShadow: type === t.id ? `0 0 0 1px ${t.accent}30, 0 8px 32px ${t.accent}18, inset 0 1px 0 rgba(255,255,255,0.06)` : "inset 0 1px 0 rgba(255,255,255,0.03)",
                  transform: type === t.id ? "translateY(-2px)" : "translateY(0)",
                  fontFamily: "inherit",
                }}
                onMouseEnter={e => { if (type !== t.id) { e.currentTarget.style.background = "rgba(255,255,255,0.06)"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.14)"; } }}
                onMouseLeave={e => { if (type !== t.id) { e.currentTarget.style.background = "rgba(255,255,255,0.03)"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.07)"; } }}
              >
                <div style={{ color: type === t.id ? t.accent : "rgba(255,255,255,0.35)", transition: "color 0.25s" }}>{t.icon}</div>
                <div>
                  <p style={{ fontSize: 15, fontWeight: 800, color: type === t.id ? "#fff" : "rgba(255,255,255,0.6)", margin: "0 0 3px", letterSpacing: "-0.02em" }}>{t.label}</p>
                  <p style={{ fontSize: 11, color: "rgba(255,255,255,0.3)", margin: 0 }}>{t.desc}</p>
                </div>
                {type === t.id && (
                  <div style={{ width: 6, height: 6, borderRadius: "50%", background: t.accent, boxShadow: `0 0 8px ${t.accent}` }} />
                )}
              </button>
            ))}
          </div>

          {/* Main card */}
          <form onSubmit={handleSubmit}>
            <div style={{
              background: "rgba(255,255,255,0.028)",
              border: "1px solid rgba(255,255,255,0.07)",
              borderRadius: 24,
              overflow: "hidden",
              boxShadow: "0 24px 80px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.06)",
            }}>

              {/* Card header */}
              <div style={{ padding: "20px 24px 0", display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ width: 32, height: 32, borderRadius: 10, background: activeType.gradient, display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", transition: "background 0.4s", boxShadow: `0 4px 16px ${activeType.glow}` }}>
                  {React.cloneElement(activeType.icon, { width: 18, height: 18 })}
                </div>
                <div>
                  <p style={{ fontSize: 14, fontWeight: 700, color: "#fff", margin: 0, letterSpacing: "-0.02em" }}>
                    New {activeType.label}
                  </p>
                  <p style={{ fontSize: 11, color: "rgba(255,255,255,0.3)", margin: 0 }}>{activeType.tip}</p>
                </div>
              </div>

              <div style={{ padding: "20px 24px 24px", display: "flex", flexDirection: "column", gap: 20 }}>

                {/* Drop zone */}
                <div>
                  <label style={{ fontSize: 12, fontWeight: 700, color: "rgba(255,255,255,0.45)", letterSpacing: "0.08em", textTransform: "uppercase", display: "block", marginBottom: 10 }}>
                    Media {(type === "reel" || type === "vlog") && <span style={{ color: "#f43f5e", marginLeft: 4 }}>*required</span>}
                  </label>

                  {preview ? (
                    <div style={{ position: "relative", borderRadius: 16, overflow: "hidden", border: `1px solid ${activeType.accent}30`, boxShadow: `0 0 0 1px ${activeType.accent}15` }}>
                      {preview.isVideo
                        ? <video src={preview.url} controls style={{ width: "100%", maxHeight: 340, display: "block", background: "#000" }} />
                        : <img src={preview.url} alt="preview" style={{ width: "100%", maxHeight: 400, objectFit: "cover", display: "block" }} />
                      }
                      <div style={{ position: "absolute", top: 10, right: 10, display: "flex", gap: 8 }}>
                        <div style={{ background: "rgba(0,0,0,0.7)", backdropFilter: "blur(8px)", borderRadius: 8, padding: "4px 10px", fontSize: 11, fontWeight: 600, color: "rgba(255,255,255,0.8)", border: "1px solid rgba(255,255,255,0.1)" }}>
                          {preview.size} MB
                        </div>
                        <button type="button"
                          onClick={() => { setFile(null); setPreview(null); }}
                          style={{ width: 30, height: 30, borderRadius: "50%", background: "rgba(239,68,68,0.85)", border: "none", cursor: "pointer", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, backdropFilter: "blur(8px)" }}
                        >✕</button>
                      </div>
                      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, padding: "12px 14px", background: "linear-gradient(to top, rgba(0,0,0,0.7), transparent)" }}>
                        <p style={{ fontSize: 12, color: "rgba(255,255,255,0.7)", margin: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>📎 {preview.name}</p>
                      </div>
                    </div>
                  ) : (
                    <div
                      onClick={() => fileRef.current?.click()}
                      onDragOver={e => { e.preventDefault(); setDragging(true); }}
                      onDragLeave={() => setDragging(false)}
                      onDrop={handleDrop}
                      style={{
                        border: dragging ? `2px dashed ${activeType.accent}` : "2px dashed rgba(255,255,255,0.1)",
                        borderRadius: 16,
                        padding: "48px 24px",
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: 14,
                        cursor: "pointer",
                        background: dragging ? `${activeType.accent}08` : "rgba(255,255,255,0.02)",
                        transition: "all 0.2s ease",
                        boxShadow: dragging ? `0 0 0 1px ${activeType.accent}30, inset 0 0 40px ${activeType.accent}06` : "none",
                      }}
                      onMouseEnter={e => { e.currentTarget.style.borderColor = `${activeType.accent}50`; e.currentTarget.style.background = `${activeType.accent}05`; }}
                      onMouseLeave={e => { if (!dragging) { e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)"; e.currentTarget.style.background = "rgba(255,255,255,0.02)"; } }}
                    >
                      <div style={{ width: 64, height: 64, borderRadius: 18, background: activeType.gradient, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 8px 24px ${activeType.glow}`, transition: "background 0.4s" }}>
                        <svg width="28" height="28" fill="none" viewBox="0 0 24 24" stroke="white" strokeWidth={1.5}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
                        </svg>
                      </div>
                      <div style={{ textAlign: "center" }}>
                        <p style={{ fontSize: 16, fontWeight: 700, color: "#fff", margin: "0 0 4px", letterSpacing: "-0.02em" }}>
                          {dragging ? "Drop it here!" : "Drop file or click to upload"}
                        </p>
                        <p style={{ fontSize: 13, color: "rgba(255,255,255,0.35)", margin: 0 }}>
                          {type === "post" ? "Images or videos supported" : "MP4, MOV, AVI supported"} · Max 500MB
                        </p>
                      </div>
                      <div style={{ display: "flex", gap: 8 }}>
                        {(type === "post" ? ["JPG", "PNG", "MP4", "MOV"] : ["MP4", "MOV", "AVI", "MKV"]).map(fmt => (
                          <span key={fmt} style={{ padding: "4px 10px", borderRadius: 100, background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.08)", fontSize: 11, fontWeight: 700, color: "rgba(255,255,255,0.45)" }}>{fmt}</span>
                        ))}
                      </div>
                    </div>
                  )}

                  <input ref={fileRef} type="file" accept={activeType.accepts} onChange={e => handleFile(e.target.files?.[0])} style={{ display: "none" }} />
                </div>

                {/* Caption */}
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                    <label style={{ fontSize: 12, fontWeight: 700, color: "rgba(255,255,255,0.45)", letterSpacing: "0.08em", textTransform: "uppercase" }}>Caption</label>
                    <span style={{ fontSize: 11, color: charCount > 450 ? "#f43f5e" : "rgba(255,255,255,0.25)", fontWeight: 600 }}>{charCount}/500</span>
                  </div>
                  <div style={{ position: "relative" }}>
                    <textarea
                      value={caption}
                      onChange={handleCaption}
                      maxLength={500}
                      rows={4}
                      placeholder="Write a caption, add hashtags..."
                      style={{
                        width: "100%",
                        padding: "14px 16px",
                        borderRadius: 14,
                        border: "1px solid rgba(255,255,255,0.08)",
                        background: "rgba(255,255,255,0.04)",
                        color: "#fff",
                        fontSize: 14,
                        fontFamily: "inherit",
                        outline: "none",
                        resize: "none",
                        lineHeight: 1.6,
                        boxSizing: "border-box",
                        transition: "border-color 0.2s, box-shadow 0.2s",
                      }}
                      onFocus={e => { e.target.style.borderColor = `${activeType.accent}60`; e.target.style.boxShadow = `0 0 0 3px ${activeType.accent}10`; }}
                      onBlur={e => { e.target.style.borderColor = "rgba(255,255,255,0.08)"; e.target.style.boxShadow = "none"; }}
                    />
                    {/* Quick hashtags */}
                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 8 }}>
                      {(type === "post" ? ["#trending", "#zynk", "#viral", "#photography"] :
                        type === "reel" ? ["#reels", "#shorts", "#viral", "#trending"] :
                        ["#vlog", "#dailyvlog", "#youtube", "#content"]).map(tag => (
                        <button key={tag} type="button"
                          onClick={() => { setCaption(p => p + (p ? " " : "") + tag); setCharCount(c => c + tag.length + (caption ? 1 : 0)); }}
                          style={{ padding: "4px 10px", borderRadius: 100, background: `${activeType.accent}12`, border: `1px solid ${activeType.accent}25`, color: activeType.accent, fontSize: 11, fontWeight: 700, cursor: "pointer", fontFamily: "inherit", transition: "all 0.15s" }}
                          onMouseEnter={e => { e.currentTarget.style.background = `${activeType.accent}22`; }}
                          onMouseLeave={e => { e.currentTarget.style.background = `${activeType.accent}12`; }}
                        >{tag}</button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Visibility */}
                <div>
                  <label style={{ fontSize: 12, fontWeight: 700, color: "rgba(255,255,255,0.45)", letterSpacing: "0.08em", textTransform: "uppercase", display: "block", marginBottom: 10 }}>Visibility</label>
                  <div style={{ display: "flex", gap: 8 }}>
                    {[
                      { id: "public", label: "Public", icon: "🌍", desc: "Everyone can see" },
                      { id: "followers", label: "Followers", icon: "👥", desc: "Followers only" },
                      { id: "private", label: "Private", icon: "🔒", desc: "Only you" },
                    ].map((v, i) => (
                      <div key={v.id}
                        style={{ flex: 1, padding: "12px 10px", borderRadius: 12, border: i === 0 ? `1px solid ${activeType.accent}40` : "1px solid rgba(255,255,255,0.06)", background: i === 0 ? `${activeType.accent}10` : "rgba(255,255,255,0.02)", cursor: "pointer", textAlign: "center", transition: "all 0.15s" }}
                      >
                        <div style={{ fontSize: 18, marginBottom: 4 }}>{v.icon}</div>
                        <p style={{ fontSize: 12, fontWeight: 700, color: i === 0 ? "#fff" : "rgba(255,255,255,0.45)", margin: "0 0 2px" }}>{v.label}</p>
                        <p style={{ fontSize: 10, color: "rgba(255,255,255,0.25)", margin: 0 }}>{v.desc}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Error / Success */}
                {error && (
                  <div style={{ padding: "12px 16px", borderRadius: 12, background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)", display: "flex", alignItems: "center", gap: 10 }}>
                    <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="#f87171" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" /></svg>
                    <p style={{ fontSize: 13, color: "#f87171", margin: 0, fontWeight: 600 }}>{error}</p>
                  </div>
                )}
                {success && (
                  <div style={{ padding: "12px 16px", borderRadius: 12, background: "rgba(16,185,129,0.08)", border: "1px solid rgba(16,185,129,0.2)", display: "flex", alignItems: "center", gap: 10 }}>
                    <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="#10b981" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" /></svg>
                    <p style={{ fontSize: 13, color: "#10b981", margin: 0, fontWeight: 600 }}>{success}</p>
                  </div>
                )}

                {/* Progress bar */}
                {loading && (
                  <div style={{ borderRadius: 100, background: "rgba(255,255,255,0.06)", height: 4, overflow: "hidden" }}>
                    <div style={{ height: "100%", width: progress + "%", background: activeType.gradient, borderRadius: 100, transition: "width 0.3s ease", boxShadow: `0 0 10px ${activeType.glow}` }} />
                  </div>
                )}

                {/* Submit button */}
                <button
                  type="submit"
                  disabled={!canSubmit || loading}
                  style={{
                    width: "100%",
                    padding: "15px",
                    borderRadius: 14,
                    border: "none",
                    background: canSubmit && !loading ? activeType.gradient : "rgba(255,255,255,0.06)",
                    color: canSubmit && !loading ? "#fff" : "rgba(255,255,255,0.25)",
                    fontSize: 15,
                    fontWeight: 800,
                    letterSpacing: "-0.01em",
                    cursor: canSubmit && !loading ? "pointer" : "not-allowed",
                    fontFamily: "inherit",
                    transition: "all 0.25s ease",
                    boxShadow: canSubmit && !loading ? `0 8px 32px ${activeType.glow}, inset 0 1px 0 rgba(255,255,255,0.2)` : "none",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 8,
                  }}
                  onMouseEnter={e => { if (canSubmit && !loading) { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = `0 14px 40px ${activeType.glow}, inset 0 1px 0 rgba(255,255,255,0.2)`; } }}
                  onMouseLeave={e => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = canSubmit && !loading ? `0 8px 32px ${activeType.glow}, inset 0 1px 0 rgba(255,255,255,0.2)` : "none"; }}
                >
                  {loading ? (
                    <>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} style={{ animation: "spin 1s linear infinite" }}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99" />
                      </svg>
                      Uploading {progress}%
                    </>
                  ) : (
                    <>
                      <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
                      </svg>
                      Publish {activeType.label}
                    </>
                  )}
                </button>

                {/* Bottom note */}
                <p style={{ fontSize: 12, color: "rgba(255,255,255,0.22)", textAlign: "center", margin: 0 }}>
                  Your {activeType.label.toLowerCase()} will be visible on your profile and the home feed instantly.
                </p>
              </div>
            </div>
          </form>
        </div>
      </div>

      <style>{`
        textarea::placeholder { color: rgba(255,255,255,0.2); }
        ::-webkit-scrollbar { display: none; }
        @keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
        * { box-sizing: border-box; }
      `}</style>
    </div>
  );
}