import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

const FEATURES = [
  { title: "Real-time chat", desc: "Socket-powered messaging that feels instant. Live conversation as it happens." },
  { title: "Reels & Vlogs", desc: "Short-form video and long-form content in one seamless creator feed." },
  { title: "Music profiles", desc: "Add a soundtrack to your profile. Let your taste speak before you do." },
  { title: "Creator-first", desc: "Every tool built around people who make things. Grow an audience that cares." },
  { title: "Secure by default", desc: "JWT auth, encrypted sessions, protected routes. Your data stays yours." },
  { title: "Immersive UI", desc: "Cinematic dark interface with transitions that make every interaction feel premium." },
];

const STEPS = [
  { num: "01", title: "Create your account", desc: "Sign up in seconds. No credit card, no friction — pick a username and you're in." },
  { num: "02", title: "Build your profile", desc: "Add a bio, photo, and music. Make your corner of Zynk feel like home." },
  { num: "03", title: "Connect & create", desc: "Follow people, post content, start chats. The rest takes care of itself." },
];

const FAQS = [
  { q: "Is Zynk free to use?", a: "Yes, completely free. No hidden charges, no premium tiers that lock core features." },
  { q: "How does real-time chat work?", a: "Zynk uses WebSockets (Socket.io) so messages are delivered instantly without any page refresh." },
  { q: "Can I share videos and music?", a: "Post reels, upload vlogs, and add music to your profile so followers always know what you're into." },
  { q: "Is my data private?", a: "Stored securely with JWT-based authentication. We don't sell data or run ads. Ever." },
  { q: "How do I follow other creators?", a: "Search for users, visit their profile, and hit Follow. Their posts appear in your feed immediately." },
];

const CHANGELOG = [
  { version: "v0.3", date: "Mar 2026", note: "Real-time chat with Socket.io shipped." },
  { version: "v0.2", date: "Feb 2026", note: "Reels feed and music profile integration launched." },
  { version: "v0.1", date: "Jan 2026", note: "Beta launched — auth, profiles, and home feed live." },
];

// Platform icons as inline SVGs — clean, recognizable
const PLATFORMS = [
  {
    name: "Instagram",
    color: "#E1306C",
    bg: "rgba(225,48,108,0.12)",
    border: "rgba(225,48,108,0.25)",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
        <rect x="2" y="2" width="20" height="20" rx="5" stroke="#E1306C" strokeWidth="2"/>
        <circle cx="12" cy="12" r="4" stroke="#E1306C" strokeWidth="2"/>
        <circle cx="17.5" cy="6.5" r="1.5" fill="#E1306C"/>
      </svg>
    ),
  },
  {
    name: "YouTube",
    color: "#FF0000",
    bg: "rgba(255,0,0,0.10)",
    border: "rgba(255,0,0,0.22)",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
        <rect x="2" y="5" width="20" height="14" rx="4" stroke="#FF0000" strokeWidth="2"/>
        <polygon points="10,9 16,12 10,15" fill="#FF0000"/>
      </svg>
    ),
  },
  {
    name: "Spotify",
    color: "#1DB954",
    bg: "rgba(29,185,84,0.10)",
    border: "rgba(29,185,84,0.22)",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="12" r="9" stroke="#1DB954" strokeWidth="2"/>
        <path d="M8 10.5c2.5-1 5.5-1 8 0" stroke="#1DB954" strokeWidth="1.5" strokeLinecap="round"/>
        <path d="M8.5 13c2-0.8 4.5-0.8 7 0" stroke="#1DB954" strokeWidth="1.5" strokeLinecap="round"/>
        <path d="M9 15.5c1.5-0.6 3.5-0.6 6 0" stroke="#1DB954" strokeWidth="1.5" strokeLinecap="round"/>
      </svg>
    ),
  },
  {
    name: "Twitter / X",
    color: "#fff",
    bg: "rgba(255,255,255,0.07)",
    border: "rgba(255,255,255,0.15)",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
        <path d="M4 4l16 16M4 20L20 4" stroke="white" strokeWidth="2" strokeLinecap="round"/>
      </svg>
    ),
  },
  {
    name: "WhatsApp",
    color: "#25D366",
    bg: "rgba(37,211,102,0.10)",
    border: "rgba(37,211,102,0.22)",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="12" r="9" stroke="#25D366" strokeWidth="2"/>
        <path d="M8 13c.5 1.5 2 3 4 3 .8 0 1.5-.2 2.1-.5l2.4.6-.6-2.3c.3-.6.5-1.3.5-2C16.4 9.5 14.4 8 12 8c-2.2 0-4 1.5-4 4 0 .4.05.8.15 1.2L8 13z" stroke="#25D366" strokeWidth="1.5" strokeLinejoin="round"/>
      </svg>
    ),
  },
];

function useInView(threshold = 0.1) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) setVisible(true); },
      { threshold }
    );
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);
  return [ref, visible];
}

function FadeIn({ children, delay = 0, from = "bottom" }) {
  const [ref, visible] = useInView();
  const t = {
    bottom: visible ? "translateY(0)" : "translateY(36px)",
    left:   visible ? "translateX(0)" : "translateX(-36px)",
    right:  visible ? "translateX(0)" : "translateX(36px)",
  };
  return (
    <div ref={ref} style={{
      opacity: visible ? 1 : 0,
      transform: t[from],
      transition: `opacity 0.9s cubic-bezier(0.16,1,0.3,1) ${delay}ms, transform 0.9s cubic-bezier(0.16,1,0.3,1) ${delay}ms`,
    }}>
      {children}
    </div>
  );
}

function FAQItem({ q, a }) {
  const [open, setOpen] = useState(false);
  return (
    <div onClick={() => setOpen(o => !o)} style={{ borderBottom: "1px solid rgba(255,255,255,0.07)", cursor: "pointer" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "20px 0", gap: 16 }}>
        <span style={{ fontSize: 14, fontWeight: 500, letterSpacing: "-0.02em", color: open ? "#fff" : "rgba(255,255,255,0.7)" }}>{q}</span>
        <span style={{ color: "rgba(255,255,255,0.4)", fontSize: 20, flexShrink: 0, transform: open ? "rotate(45deg)" : "rotate(0)", display: "inline-block", transition: "transform 0.3s cubic-bezier(0.16,1,0.3,1)" }}>+</span>
      </div>
      <div style={{ maxHeight: open ? "200px" : 0, opacity: open ? 1 : 0, overflow: "hidden", transition: "max-height 0.4s cubic-bezier(0.16,1,0.3,1), opacity 0.3s ease" }}>
        <p style={{ fontSize: 13, lineHeight: 1.7, color: "rgba(255,255,255,0.38)", paddingBottom: 20, margin: 0 }}>{a}</p>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// LIVING AURORA — now truly breathes and flows
// ─────────────────────────────────────────────
function AuroraBg() {
  const canvasRef = useRef(null);
  const animRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const layers = [
      { baseY: 0.38, amp: 0.14, freq: 0.0018, speed: 0.00035, breatheSpeed: 0.0008, thickness: 0.55, r: 0,   g: 200, b: 160, alpha: 0.55, phase: 0,   driftSpeed: 0.00012 },
      { baseY: 0.28, amp: 0.11, freq: 0.0022, speed: 0.00028, breatheSpeed: 0.0011, thickness: 0.4,  r: 0,   g: 230, b: 120, alpha: 0.45, phase: 1.2, driftSpeed: 0.00009 },
      { baseY: 0.48, amp: 0.16, freq: 0.0015, speed: 0.00042, breatheSpeed: 0.0007, thickness: 0.5,  r: 20,  g: 180, b: 200, alpha: 0.4,  phase: 2.4, driftSpeed: 0.00015 },
      { baseY: 0.22, amp: 0.09, freq: 0.0025, speed: 0.00022, breatheSpeed: 0.0013, thickness: 0.3,  r: 60,  g: 220, b: 80,  alpha: 0.35, phase: 0.6, driftSpeed: 0.00007 },
      { baseY: 0.55, amp: 0.13, freq: 0.0019, speed: 0.00038, breatheSpeed: 0.0009, thickness: 0.45, r: 0,   g: 160, b: 220, alpha: 0.3,  phase: 3.0, driftSpeed: 0.00018 },
      { baseY: 0.18, amp: 0.08, freq: 0.0028, speed: 0.00018, breatheSpeed: 0.0015, thickness: 0.25, r: 100, g: 255, b: 100, alpha: 0.25, phase: 1.8, driftSpeed: 0.00006 },
    ];

    const stars = Array.from({ length: 180 }, () => ({
      x: Math.random(),
      y: Math.random() * 0.5,
      size: Math.random() * 1.2 + 0.2,
      opacity: Math.random() * 0.6 + 0.1,
      twinkle: Math.random() * Math.PI * 2,
      speed: Math.random() * 0.015 + 0.005,
    }));

    let t = 0;

    const drawAuroraLayer = (layer, W, H) => {
      const { baseY, amp, freq, speed, breatheSpeed, thickness, r, g, b, alpha, phase, driftSpeed } = layer;

      // Breathing: amplitude and alpha pulse slowly over time
      const breathe = 0.75 + 0.25 * Math.sin(t * breatheSpeed + phase * 0.5);
      const liveAmp = amp * breathe;
      const liveAlpha = alpha * (0.7 + 0.3 * Math.sin(t * breatheSpeed * 1.3 + phase));

      // Slow horizontal drift shifts the whole wave left/right
      const drift = Math.sin(t * driftSpeed + phase) * 0.04 * W;

      const points = [];
      const steps = Math.ceil(W / 3);

      for (let i = 0; i <= steps; i++) {
        const x = (i / steps) * W;
        const xd = x + drift;
        const y = (
          baseY
          + liveAmp * Math.sin(xd * freq + t * speed + phase)
          + liveAmp * 0.4 * Math.sin(xd * freq * 1.7 + t * speed * 1.3 + phase * 0.7)
          + liveAmp * 0.2 * Math.sin(xd * freq * 2.9 + t * speed * 0.8 + phase * 1.4)
          // extra low-freq roll for big sweeping motion
          + liveAmp * 0.15 * Math.sin(xd * freq * 0.4 + t * speed * 0.5 + phase * 1.1)
        ) * H;
        points.push({ x, y });
      }

      const ribbonH = thickness * H * 0.3;

      ctx.beginPath();
      points.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y - ribbonH) : ctx.lineTo(p.x, p.y - ribbonH));
      for (let i = points.length - 1; i >= 0; i--) {
        ctx.lineTo(points[i].x, points[i].y + ribbonH * 0.6);
      }
      ctx.closePath();

      const midY = points.reduce((sum, p) => sum + p.y, 0) / points.length;
      const grd = ctx.createLinearGradient(0, midY - ribbonH, 0, midY + ribbonH * 0.6);
      grd.addColorStop(0,    `rgba(${r},${g},${b},0)`);
      grd.addColorStop(0.25, `rgba(${r},${g},${b},${liveAlpha * 0.6})`);
      grd.addColorStop(0.5,  `rgba(${r},${g},${b},${liveAlpha})`);
      grd.addColorStop(0.75, `rgba(${r},${g},${b},${liveAlpha * 0.4})`);
      grd.addColorStop(1,    `rgba(${r},${g},${b},0)`);
      ctx.fillStyle = grd;
      ctx.fill();

      // Bright core line — brightness also pulses
      ctx.beginPath();
      points.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
      const lineGrd = ctx.createLinearGradient(0, 0, W, 0);
      for (let i = 0; i <= 10; i++) {
        const pct = i / 10;
        const intensity = breathe * (0.3 + 0.7 * Math.sin(pct * Math.PI + t * speed * 50 + phase));
        lineGrd.addColorStop(pct, `rgba(${r},${g},${b},${liveAlpha * intensity * 0.8})`);
      }
      ctx.strokeStyle = lineGrd;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    };

    const draw = () => {
      const W = canvas.width;
      const H = canvas.height;
      ctx.clearRect(0, 0, W, H);

      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, "#010508");
      bg.addColorStop(0.4, "#020a0e");
      bg.addColorStop(1, "#010406");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      stars.forEach(s => {
        s.twinkle += s.speed;
        const alpha = s.opacity * (0.5 + 0.5 * Math.sin(s.twinkle));
        ctx.beginPath();
        ctx.arc(s.x * W, s.y * H, s.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${alpha})`;
        ctx.fill();
      });

      const hgrd = ctx.createRadialGradient(W * 0.5, H * 0.42, 0, W * 0.5, H * 0.42, W * 0.7);
      hgrd.addColorStop(0, "rgba(0,60,50,0.18)");
      hgrd.addColorStop(0.5, "rgba(0,40,35,0.08)");
      hgrd.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = hgrd;
      ctx.fillRect(0, 0, W, H);

      layers.forEach(layer => drawAuroraLayer(layer, W, H));

      const vgrd = ctx.createRadialGradient(W * 0.5, H * 0.4, W * 0.1, W * 0.5, H * 0.4, W * 0.9);
      vgrd.addColorStop(0, "rgba(0,0,0,0)");
      vgrd.addColorStop(1, "rgba(0,0,0,0.55)");
      ctx.fillStyle = vgrd;
      ctx.fillRect(0, 0, W, H);

      const bfade = ctx.createLinearGradient(0, H * 0.55, 0, H);
      bfade.addColorStop(0, "rgba(1,4,6,0)");
      bfade.addColorStop(1, "rgba(1,4,6,0.92)");
      ctx.fillStyle = bfade;
      ctx.fillRect(0, H * 0.55, W, H * 0.45);

      // Increment t faster for more visible motion
      t += 1.8;
      animRef.current = requestAnimationFrame(draw);
    };

    draw();
    return () => {
      cancelAnimationFrame(animRef.current);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas ref={canvasRef} style={{ position: "fixed", top: 0, left: 0, width: "100%", height: "100%", zIndex: 0, pointerEvents: "none" }} />
  );
}

function ZynkHero() {
  const canvasRef = useRef(null);
  const animRef = useRef(null);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let t = 0;
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      [
        { amp: 5, freq: 0.02, speed: 0.022, color: "rgba(0,220,160,0.5)", w: 1.5 },
        { amp: 3, freq: 0.032, speed: 0.038, color: "rgba(0,200,220,0.3)", w: 1 },
        { amp: 7, freq: 0.013, speed: 0.016, color: "rgba(60,240,120,0.2)", w: 0.8 },
      ].forEach(({ amp, freq, speed, color, w }) => {
        ctx.beginPath();
        ctx.strokeStyle = color;
        ctx.lineWidth = w;
        for (let x = 0; x <= canvas.width; x += 2) {
          const y = canvas.height / 2
            + Math.sin(x * freq + t * speed) * amp
            + Math.sin(x * freq * 1.9 + t * speed * 1.3) * (amp * 0.3);
          x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        }
        ctx.stroke();
      });
      t++;
      animRef.current = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(animRef.current);
  }, []);

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: "100%", animation: "fadeUp 1s cubic-bezier(0.16,1,0.3,1) 0.15s both" }}>
      <div style={{ position: "relative", display: "inline-flex" }}>
        <div style={{
          position: "absolute", top: "50%", left: "50%",
          transform: "translate(-50%,-50%)",
          width: "140%", height: "280%",
          background: "radial-gradient(ellipse at center, rgba(0,200,150,0.12) 0%, rgba(0,180,220,0.06) 40%, transparent 70%)",
          filter: "blur(40px)",
          animation: "breatheGlow 4s ease-in-out infinite",
          pointerEvents: "none", zIndex: 0,
        }} />
        {["Z", "Y", "N", "K"].map((letter, i) => (
          <span
            key={letter}
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            style={{
              fontSize: "clamp(48px, 10vw, 96px)",
              fontWeight: 800,
              letterSpacing: "-0.04em",
              lineHeight: 1,
              color: "#fff",
              fontFamily: "'Inter', 'SF Pro Display', system-ui, sans-serif",
              display: "inline-block",
              position: "relative", zIndex: 1,
              cursor: "default",
              animation: `letterFloat 3.8s ease-in-out ${i * 0.2}s infinite`,
              transition: "text-shadow 0.4s ease, transform 0.4s cubic-bezier(0.16,1,0.3,1)",
              textShadow: hovered
                ? "0 0 40px rgba(0,220,160,0.7), 0 0 80px rgba(0,200,220,0.4), 0 0 12px rgba(255,255,255,0.6)"
                : "0 0 30px rgba(0,200,150,0.2), 0 0 60px rgba(0,180,200,0.1)",
              transform: hovered
                ? `translateY(-${3 + i * 1.5}px) scale(1.035)`
                : "translateY(0) scale(1)",
            }}
          >
            {letter}
          </span>
        ))}
      </div>
      <canvas ref={canvasRef} width={700} height={40}
        style={{ width: "100%", maxWidth: 560, marginTop: 4, opacity: 0.9 }} />
      <div style={{
        height: 1,
        background: "linear-gradient(to right, transparent, rgba(0,220,160,0.4), rgba(0,200,220,0.3), transparent)",
        marginTop: 8,
        animation: "shimmerLine 3.5s ease-in-out infinite",
      }} />
    </div>
  );
}

// ─────────────────────────────────────────────
// PLATFORM CONSOLIDATION WIDGET
// Replaces the notification mock — shows what ZYNK replaces
// ─────────────────────────────────────────────
function PlatformConsolidation() {
  const [activePlatform, setActivePlatform] = useState(null);
  const [pulse, setPulse] = useState(0);

  // Cycle through platforms automatically to show they "flow into" ZYNK
  useEffect(() => {
    const interval = setInterval(() => {
      setPulse(p => (p + 1) % PLATFORMS.length);
    }, 1400);
    return () => clearInterval(interval);
  }, []);

  return (
    <div style={{
      position: "relative",
      width: "100%",
      maxWidth: 680,
      marginTop: 72,
      animation: "fadeUp 1s ease 0.6s both",
    }}>
      {/* Ambient glow behind widget */}
      <div style={{
        position: "absolute", inset: 0,
        borderRadius: 28,
        background: "radial-gradient(ellipse at center, rgba(0,200,150,0.07) 0%, transparent 65%)",
        filter: "blur(40px)",
        transform: "scale(1.1)",
        pointerEvents: "none",
      }} />

      <div style={{
        position: "relative",
        borderRadius: 24,
        border: "1px solid rgba(0,200,150,0.13)",
        background: "rgba(0,0,0,0.45)",
        backdropFilter: "blur(24px)",
        padding: "36px 32px 32px",
        transition: "border-color 0.3s",
      }}>

        {/* Header label */}
        <div style={{
          fontSize: 11, fontWeight: 600, letterSpacing: "0.14em",
          color: "rgba(0,220,160,0.6)", textTransform: "uppercase",
          marginBottom: 28, textAlign: "center",
        }}>
          Stop juggling. Start creating.
        </div>

        {/* Platform pills row */}
        <div style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 10,
          flexWrap: "wrap",
          marginBottom: 28,
        }}>
          {PLATFORMS.map((p, i) => {
            const isActive = pulse === i || activePlatform === p.name;
            return (
              <div
                key={p.name}
                onMouseEnter={() => setActivePlatform(p.name)}
                onMouseLeave={() => setActivePlatform(null)}
                style={{
                  display: "flex", alignItems: "center", gap: 8,
                  padding: "9px 16px",
                  borderRadius: 100,
                  border: `1px solid ${isActive ? p.border : "rgba(255,255,255,0.07)"}`,
                  background: isActive ? p.bg : "rgba(255,255,255,0.03)",
                  cursor: "default",
                  transition: "all 0.35s cubic-bezier(0.16,1,0.3,1)",
                  transform: isActive ? "translateY(-3px) scale(1.04)" : "translateY(0) scale(1)",
                  boxShadow: isActive ? `0 8px 28px ${p.bg}, 0 0 0 1px ${p.border}` : "none",
                }}
              >
                {p.icon}
                <span style={{
                  fontSize: 12, fontWeight: 500,
                  color: isActive ? p.color : "rgba(255,255,255,0.35)",
                  letterSpacing: "-0.01em",
                  transition: "color 0.3s",
                }}>
                  {p.name}
                </span>
              </div>
            );
          })}
        </div>

        {/* Arrow / flow indicator */}
        <div style={{
          display: "flex", alignItems: "center", justifyContent: "center",
          gap: 0, marginBottom: 24,
        }}>
          <div style={{ flex: 1, height: 1, background: "linear-gradient(to right, transparent, rgba(0,200,150,0.2))" }} />
          <div style={{
            display: "flex", alignItems: "center", gap: 6,
            padding: "6px 18px",
            background: "rgba(0,200,150,0.06)",
            border: "1px solid rgba(0,200,150,0.18)",
            borderRadius: 100,
            margin: "0 12px",
          }}>
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
              <path d="M2 6h8M7 3l3 3-3 3" stroke="rgba(0,220,160,0.8)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <span style={{ fontSize: 11, color: "rgba(0,220,160,0.7)", fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase" }}>All in one</span>
          </div>
          <div style={{ flex: 1, height: 1, background: "linear-gradient(to left, transparent, rgba(0,200,150,0.2))" }} />
        </div>

        {/* ZYNK destination pill */}
        <div style={{ display: "flex", justifyContent: "center" }}>
          <div style={{
            display: "flex", alignItems: "center", gap: 10,
            padding: "12px 28px",
            borderRadius: 100,
            background: "linear-gradient(135deg, rgba(0,200,150,0.18), rgba(0,180,220,0.14))",
            border: "1px solid rgba(0,220,160,0.3)",
            boxShadow: "0 0 40px rgba(0,200,150,0.12), inset 0 1px 0 rgba(0,220,160,0.12)",
            animation: "breatheGlow 3s ease-in-out infinite",
          }}>
            <div style={{
              width: 26, height: 26,
              background: "linear-gradient(135deg, rgba(0,200,150,0.9), rgba(0,180,220,0.9))",
              borderRadius: 8,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontWeight: 900, fontStyle: "italic", fontSize: 13, color: "#fff",
              boxShadow: "0 0 14px rgba(0,200,150,0.5)",
            }}>Z</div>
            <span style={{
              fontSize: 15, fontWeight: 700,
              letterSpacing: "-0.03em",
              color: "#fff",
            }}>
              ZYNK
            </span>
            <span style={{
              fontSize: 11,
              color: "rgba(0,220,160,0.6)",
              fontWeight: 500,
              letterSpacing: "-0.01em",
            }}>
              — your only app
            </span>
          </div>
        </div>

      </div>
    </div>
  );
}

export default function LandingPage() {
  const [activeNav, setActiveNav] = useState(null);
  const [mousePos, setMousePos] = useState({ x: -9999, y: -9999 });

  const discoverRef  = useRef(null);
  const featuresRef  = useRef(null);
  const creatorsRef  = useRef(null);
  const faqRef       = useRef(null);
  const changelogRef = useRef(null);

  useEffect(() => {
    const onMove = (e) => setMousePos({ x: e.clientX, y: e.clientY });
    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, []);

  const scrollTo = (ref) => ref.current?.scrollIntoView({ behavior: "smooth", block: "start" });

  const NAV = [
    { label: "Discover",  ref: discoverRef },
    { label: "Features",  ref: featuresRef },
    { label: "Creators",  ref: creatorsRef },
    { label: "FAQ",       ref: faqRef },
    { label: "Changelog", ref: changelogRef },
  ];

  const S = {
    card: {
      borderRadius: 16,
      border: "1px solid rgba(255,255,255,0.08)",
      background: "rgba(0,0,0,0.35)",
      backdropFilter: "blur(12px)",
      transition: "all 0.35s cubic-bezier(0.16,1,0.3,1)",
    },
    label: {
      fontSize: 11, fontWeight: 600,
      letterSpacing: "0.14em",
      color: "rgba(0,220,160,0.7)",
      textTransform: "uppercase",
      marginBottom: 18,
    },
    h2: {
      fontSize: "clamp(28px, 5vw, 44px)",
      fontWeight: 800,
      letterSpacing: "-0.045em",
      lineHeight: 1.08,
      margin: "0 0 52px",
      color: "#fff",
      fontFamily: "'Inter', system-ui, sans-serif",
    },
  };

  return (
    <div style={{ minHeight: "100vh", background: "#010508", color: "#fff", overflowX: "hidden", fontFamily: "'Inter', 'SF Pro Display', -apple-system, system-ui, sans-serif" }}>

      <AuroraBg />

      {/* Mouse aurora glow */}
      <div style={{
        position: "fixed", zIndex: 1, pointerEvents: "none",
        width: 600, height: 600, borderRadius: "50%",
        background: "radial-gradient(circle, rgba(0,180,140,0.04) 0%, transparent 65%)",
        left: mousePos.x - 300, top: mousePos.y - 300,
        transition: "left 0.6s ease, top 0.6s ease",
      }} />

      {/* ── Navbar ── */}
      <header style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 50, padding: "14px 0" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto", padding: "0 28px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>

          <div
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            style={{
              width: 36, height: 36,
              background: "linear-gradient(135deg, rgba(0,200,150,0.9), rgba(0,180,220,0.9))",
              borderRadius: 10,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontWeight: 900, fontStyle: "italic", fontSize: 17, color: "#fff",
              cursor: "pointer", flexShrink: 0, transition: "all 0.25s ease",
              boxShadow: "0 0 20px rgba(0,200,150,0.3)",
            }}
            onMouseEnter={(e) => { e.currentTarget.style.transform = "scale(1.1)"; e.currentTarget.style.boxShadow = "0 0 35px rgba(0,200,150,0.55)"; }}
            onMouseLeave={(e) => { e.currentTarget.style.transform = "scale(1)"; e.currentTarget.style.boxShadow = "0 0 20px rgba(0,200,150,0.3)"; }}
          >
            Z
          </div>

          <nav style={{
            display: "flex", alignItems: "center", gap: 2,
            background: "rgba(0,0,0,0.4)",
            backdropFilter: "blur(24px)", WebkitBackdropFilter: "blur(24px)",
            border: "1px solid rgba(0,200,150,0.15)",
            borderRadius: 100, padding: "4px 6px",
          }}>
            {NAV.map((item) => (
              <button
                key={item.label}
                onClick={() => { scrollTo(item.ref); setActiveNav(item.label); }}
                style={{
                  padding: "7px 16px", borderRadius: 100, fontSize: 13, fontWeight: 500,
                  letterSpacing: "-0.015em",
                  color: activeNav === item.label ? "#010508" : "rgba(255,255,255,0.55)",
                  background: activeNav === item.label
                    ? "linear-gradient(135deg, rgba(0,210,155,1), rgba(0,190,220,1))"
                    : "transparent",
                  border: "none", cursor: "pointer", whiteSpace: "nowrap",
                  transition: "all 0.2s ease", fontFamily: "inherit",
                }}
                onMouseEnter={(e) => {
                  if (activeNav !== item.label) {
                    e.currentTarget.style.color = "rgba(0,220,160,0.95)";
                    e.currentTarget.style.background = "rgba(0,180,140,0.1)";
                  }
                }}
                onMouseLeave={(e) => {
                  if (activeNav !== item.label) {
                    e.currentTarget.style.color = "rgba(255,255,255,0.55)";
                    e.currentTarget.style.background = "transparent";
                  }
                }}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <Link
            to="/auth?mode=signup"
            style={{
              fontSize: 13, fontWeight: 700, color: "#fff",
              padding: "9px 22px", borderRadius: 100,
              background: "linear-gradient(135deg, rgba(0,200,150,0.85), rgba(0,180,220,0.85))",
              textDecoration: "none", transition: "all 0.25s ease",
              whiteSpace: "nowrap", letterSpacing: "-0.015em",
              boxShadow: "0 0 20px rgba(0,200,150,0.25)",
              backdropFilter: "blur(10px)",
            }}
            onMouseEnter={(e) => { e.currentTarget.style.transform = "scale(1.04)"; e.currentTarget.style.boxShadow = "0 0 35px rgba(0,200,150,0.5)"; }}
            onMouseLeave={(e) => { e.currentTarget.style.transform = "scale(1)"; e.currentTarget.style.boxShadow = "0 0 20px rgba(0,200,150,0.25)"; }}
          >
            Join us
          </Link>
        </div>
      </header>

      <main style={{ position: "relative", zIndex: 2 }}>

        {/* ── Hero ── */}
        <section style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", paddingTop: 160, paddingBottom: 100, paddingLeft: 24, paddingRight: 24 }}>

          <ZynkHero />

          <p style={{
            marginTop: 36, marginBottom: 10,
            fontSize: 15, fontWeight: 400, letterSpacing: "-0.02em",
            color: "rgba(255,255,255,0.5)", maxWidth: 440, lineHeight: 1.65,
            animation: "fadeUp 0.9s ease 0.35s both",
          }}>
            Real-time chat · short-form video · music · creator feed
          </p>
          <p style={{
            marginBottom: 48, fontSize: 13,
            color: "rgba(255,255,255,0.25)", letterSpacing: "-0.01em",
            animation: "fadeUp 0.9s ease 0.42s both",
          }}>
            One seamless experience for people who actually make stuff.
          </p>

          <div style={{ animation: "fadeUp 0.9s ease 0.5s both" }}>
            <Link
              to="/auth?mode=signup"
              style={{
                display: "inline-block", fontSize: 14, fontWeight: 700,
                color: "#fff", padding: "15px 48px", borderRadius: 100,
                background: "linear-gradient(135deg, rgba(0,200,150,0.8), rgba(0,180,220,0.8))",
                textDecoration: "none", letterSpacing: "-0.015em",
                transition: "all 0.3s cubic-bezier(0.16,1,0.3,1)",
                boxShadow: "0 0 30px rgba(0,200,150,0.3), 0 8px 40px rgba(0,0,0,0.5)",
                backdropFilter: "blur(10px)",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "scale(1.05) translateY(-3px)";
                e.currentTarget.style.boxShadow = "0 0 60px rgba(0,200,150,0.55), 0 16px 50px rgba(0,0,0,0.6)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "scale(1) translateY(0)";
                e.currentTarget.style.boxShadow = "0 0 30px rgba(0,200,150,0.3), 0 8px 40px rgba(0,0,0,0.5)";
              }}
            >
              Get started free
            </Link>
          </div>

          {/* ── PLATFORM CONSOLIDATION replaces old notification widget ── */}
          <PlatformConsolidation />

        </section>

        {/* ── Discover / Stats ── */}
        <section ref={discoverRef} style={{ maxWidth: 1100, margin: "0 auto", padding: "20px 28px 80px", scrollMarginTop: 80 }}>
          <FadeIn>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", borderRadius: 18, border: "1px solid rgba(0,200,150,0.12)", overflow: "hidden", backdropFilter: "blur(12px)" }}>
              {[{ val: "10k+", label: "Early signups" }, { val: "Real-time", label: "Socket messaging" }, { val: "100%", label: "Free forever" }].map((s, i) => (
                <div
                  key={s.label}
                  style={{ padding: "40px 28px", textAlign: "center", background: "rgba(0,0,0,0.3)", borderRight: i < 2 ? "1px solid rgba(0,200,150,0.1)" : "none", transition: "background 0.3s", cursor: "default" }}
                  onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(0,200,150,0.07)"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(0,0,0,0.3)"; }}
                >
                  <div style={{ fontSize: 28, fontWeight: 800, letterSpacing: "-0.04em", color: "rgba(0,220,160,0.95)", marginBottom: 8 }}>{s.val}</div>
                  <div style={{ fontSize: 12, color: "rgba(255,255,255,0.35)", letterSpacing: "0.02em" }}>{s.label}</div>
                </div>
              ))}
            </div>
          </FadeIn>
        </section>

        {/* ── Features ── */}
        <section ref={featuresRef} style={{ maxWidth: 1100, margin: "0 auto", padding: "40px 28px 80px", scrollMarginTop: 80 }}>
          <FadeIn>
            <div style={S.label}>Features</div>
            <h2 style={S.h2}>Everything you need.</h2>
          </FadeIn>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 10 }}>
            {FEATURES.map((f, i) => (
              <FadeIn key={f.title} delay={i * 60} from={i % 2 === 0 ? "left" : "right"}>
                <div
                  style={{ ...S.card, padding: "28px 26px", height: "100%" }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = "rgba(0,200,150,0.07)";
                    e.currentTarget.style.borderColor = "rgba(0,220,160,0.25)";
                    e.currentTarget.style.transform = "translateY(-6px)";
                    e.currentTarget.style.boxShadow = "0 24px 60px rgba(0,0,0,0.7), 0 0 30px rgba(0,200,150,0.06)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = "rgba(0,0,0,0.35)";
                    e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)";
                    e.currentTarget.style.transform = "translateY(0)";
                    e.currentTarget.style.boxShadow = "none";
                  }}
                >
                  <div style={{ width: 32, height: 32, borderRadius: 8, background: "rgba(0,200,150,0.1)", border: "1px solid rgba(0,200,150,0.2)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 18 }}>
                    <div style={{ width: 14, height: 14, borderRadius: 3, background: "rgba(0,220,160,0.6)" }} />
                  </div>
                  <h3 style={{ fontSize: 14, fontWeight: 700, letterSpacing: "-0.025em", color: "#fff", margin: "0 0 10px" }}>{f.title}</h3>
                  <p style={{ fontSize: 13, lineHeight: 1.65, color: "rgba(255,255,255,0.38)", letterSpacing: "-0.005em", margin: 0 }}>{f.desc}</p>
                </div>
              </FadeIn>
            ))}
          </div>
        </section>

        {/* ── Creators ── */}
        <section ref={creatorsRef} style={{ maxWidth: 1100, margin: "0 auto", padding: "40px 28px 80px", scrollMarginTop: 80 }}>
          <FadeIn>
            <div style={S.label}>For Creators</div>
            <h2 style={S.h2}>Three steps. That's it.</h2>
          </FadeIn>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 10 }}>
            {STEPS.map((s, i) => (
              <FadeIn key={s.num} delay={i * 100}>
                <div
                  style={{ ...S.card, padding: "32px 28px", position: "relative", overflow: "hidden" }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = "rgba(0,200,150,0.07)";
                    e.currentTarget.style.borderColor = "rgba(0,220,160,0.25)";
                    e.currentTarget.style.transform = "translateY(-6px)";
                    e.currentTarget.style.boxShadow = "0 24px 60px rgba(0,0,0,0.7)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = "rgba(0,0,0,0.35)";
                    e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)";
                    e.currentTarget.style.transform = "translateY(0)";
                    e.currentTarget.style.boxShadow = "none";
                  }}
                >
                  <div style={{ position: "absolute", top: 0, right: 0, width: 80, height: 80, background: "radial-gradient(circle at top right, rgba(0,200,150,0.08), transparent 70%)" }} />
                  <div style={{ fontSize: 52, fontWeight: 900, letterSpacing: "-0.06em", lineHeight: 1, marginBottom: 20, color: "rgba(0,220,160,0.15)" }}>{s.num}</div>
                  <h3 style={{ fontSize: 15, fontWeight: 700, letterSpacing: "-0.025em", margin: "0 0 10px", color: "#fff" }}>{s.title}</h3>
                  <p style={{ fontSize: 13, lineHeight: 1.65, color: "rgba(255,255,255,0.38)", letterSpacing: "-0.005em", margin: 0 }}>{s.desc}</p>
                </div>
              </FadeIn>
            ))}
          </div>
        </section>

        {/* ── FAQ ── */}
        <section ref={faqRef} style={{ maxWidth: 680, margin: "0 auto", padding: "40px 28px 80px", scrollMarginTop: 80 }}>
          <FadeIn>
            <div style={S.label}>FAQ</div>
            <h2 style={S.h2}>Common questions.</h2>
          </FadeIn>
          <FadeIn delay={80}>
            <div style={{ borderRadius: 18, border: "1px solid rgba(0,200,150,0.1)", background: "rgba(0,0,0,0.4)", backdropFilter: "blur(12px)", padding: "0 24px" }}>
              {FAQS.map((item) => <FAQItem key={item.q} q={item.q} a={item.a} />)}
            </div>
          </FadeIn>
        </section>

        {/* ── Changelog ── */}
        <section ref={changelogRef} style={{ maxWidth: 680, margin: "0 auto", padding: "40px 28px 80px", scrollMarginTop: 80 }}>
          <FadeIn>
            <div style={S.label}>Changelog</div>
            <h2 style={S.h2}>What's shipped.</h2>
          </FadeIn>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {CHANGELOG.map((c, i) => (
              <FadeIn key={c.version} delay={i * 80}>
                <div
                  style={{ ...S.card, padding: "18px 22px", display: "flex", alignItems: "center", gap: 18 }}
                  onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(0,200,150,0.07)"; e.currentTarget.style.borderColor = "rgba(0,220,160,0.22)"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(0,0,0,0.35)"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)"; }}
                >
                  <div style={{ fontSize: 12, fontWeight: 600, color: "rgba(0,220,160,0.9)", background: "rgba(0,200,150,0.1)", border: "1px solid rgba(0,200,150,0.2)", borderRadius: 8, padding: "4px 10px", flexShrink: 0 }}>{c.version}</div>
                  <div style={{ fontSize: 13, color: "rgba(255,255,255,0.55)", letterSpacing: "-0.01em", flex: 1 }}>{c.note}</div>
                  <div style={{ fontSize: 11, color: "rgba(0,200,150,0.35)", flexShrink: 0 }}>{c.date}</div>
                </div>
              </FadeIn>
            ))}
          </div>
        </section>

        {/* ── CTA ── */}
        <FadeIn>
          <section style={{ maxWidth: 1100, margin: "0 auto", padding: "20px 28px 80px" }}>
            <div
              style={{ borderRadius: 24, padding: "80px 32px", border: "1px solid rgba(0,200,150,0.15)", background: "rgba(0,0,0,0.4)", backdropFilter: "blur(16px)", textAlign: "center", position: "relative", overflow: "hidden", transition: "border-color 0.4s, background 0.4s" }}
              onMouseEnter={(e) => { e.currentTarget.style.borderColor = "rgba(0,220,160,0.3)"; e.currentTarget.style.background = "rgba(0,200,150,0.06)"; }}
              onMouseLeave={(e) => { e.currentTarget.style.borderColor = "rgba(0,200,150,0.15)"; e.currentTarget.style.background = "rgba(0,0,0,0.4)"; }}
            >
              <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 0%, rgba(0,200,150,0.07) 0%, transparent 65%)", pointerEvents: "none" }} />
              <div style={{ position: "relative", zIndex: 1 }}>
                <h2 style={{ fontSize: "clamp(28px, 5vw, 48px)", fontWeight: 800, letterSpacing: "-0.05em", marginBottom: 14, lineHeight: 1.05, color: "#fff" }}>Ready to join Zynk?</h2>
                <p style={{ fontSize: 14, color: "rgba(255,255,255,0.35)", margin: "0 auto 40px", maxWidth: 400, letterSpacing: "-0.01em", lineHeight: 1.6 }}>
                  Free. Fast. Built for creators who are done settling for average.
                </p>
                <Link
                  to="/auth?mode=signup"
                  style={{ display: "inline-block", fontSize: 14, fontWeight: 700, color: "#fff", padding: "14px 44px", borderRadius: 100, background: "linear-gradient(135deg, rgba(0,200,150,0.85), rgba(0,180,220,0.85))", textDecoration: "none", letterSpacing: "-0.015em", transition: "all 0.3s ease", boxShadow: "0 0 30px rgba(0,200,150,0.25)" }}
                  onMouseEnter={(e) => { e.currentTarget.style.transform = "scale(1.05) translateY(-2px)"; e.currentTarget.style.boxShadow = "0 0 50px rgba(0,200,150,0.5), 0 16px 50px rgba(0,0,0,0.5)"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.transform = "scale(1) translateY(0)"; e.currentTarget.style.boxShadow = "0 0 30px rgba(0,200,150,0.25)"; }}
                >
                  Create your account
                </Link>
              </div>
            </div>
          </section>
        </FadeIn>

        {/* ── Footer ── */}
        <footer style={{ maxWidth: 1100, margin: "0 auto", padding: "24px 28px 40px", borderTop: "1px solid rgba(0,200,150,0.08)" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 16 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ width: 28, height: 28, background: "linear-gradient(135deg, rgba(0,200,150,0.9), rgba(0,180,220,0.9))", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 900, fontStyle: "italic", fontSize: 13, color: "#fff" }}>Z</div>
              <span style={{ fontSize: 12, color: "rgba(255,255,255,0.2)" }}>© 2026 Zynk Corp.</span>
            </div>
            <div style={{ display: "flex", gap: 24 }}>
              {[{ label: "Log In", to: "/auth?mode=login" }, { label: "Sign Up", to: "/auth?mode=signup" }].map((l) => (
                <Link key={l.label} to={l.to}
                  style={{ fontSize: 12, color: "rgba(255,255,255,0.28)", textDecoration: "none", transition: "color 0.2s" }}
                  onMouseEnter={(e) => { e.currentTarget.style.color = "rgba(0,220,160,0.8)"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.color = "rgba(255,255,255,0.28)"; }}
                >
                  {l.label}
                </Link>
              ))}
            </div>
          </div>
        </footer>
      </main>

      <style>{`
        @keyframes fadeUp { from { opacity:0; transform:translateY(30px); } to { opacity:1; transform:translateY(0); } }
        @keyframes breatheGlow { 0%,100%{opacity:0.5;} 50%{opacity:1;} }
        @keyframes letterFloat { 0%,100%{transform:translateY(0px);} 50%{transform:translateY(-5px);} }
        @keyframes shimmerLine { 0%,100%{opacity:0.4;width:30%;} 50%{opacity:1;width:55%;} }
        html { scroll-behavior: smooth; }
        * { box-sizing: border-box; }
      `}</style>
    </div>
  );
}