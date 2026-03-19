import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

function AuroraAuthBg() {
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

    const stars = Array.from({ length: 160 }, () => ({
      x: Math.random(),
      y: Math.random(),
      size: Math.random() * 1.1 + 0.2,
      opacity: Math.random() * 0.5 + 0.1,
      twinkle: Math.random() * Math.PI * 2,
      speed: Math.random() * 0.012 + 0.004,
    }));

    const layers = [
      { baseY: 0.32, amp: 0.13, freq: 0.0018, speed: 0.00032, thickness: 0.5,  r: 0,   g: 210, b: 155, alpha: 0.5,  phase: 0 },
      { baseY: 0.22, amp: 0.10, freq: 0.0022, speed: 0.00026, thickness: 0.38, r: 0,   g: 235, b: 115, alpha: 0.42, phase: 1.3 },
      { baseY: 0.44, amp: 0.15, freq: 0.0015, speed: 0.00040, thickness: 0.48, r: 15,  g: 185, b: 205, alpha: 0.38, phase: 2.5 },
      { baseY: 0.18, amp: 0.08, freq: 0.0026, speed: 0.00020, thickness: 0.28, r: 50,  g: 225, b: 75,  alpha: 0.3,  phase: 0.7 },
      { baseY: 0.52, amp: 0.12, freq: 0.0020, speed: 0.00036, thickness: 0.42, r: 0,   g: 165, b: 225, alpha: 0.28, phase: 3.1 },
    ];

    let t = 0;

    const drawLayer = (layer, W, H) => {
      const { baseY, amp, freq, speed, thickness, r, g, b, alpha, phase } = layer;
      const steps = Math.ceil(W / 3);
      const points = [];
      for (let i = 0; i <= steps; i++) {
        const x = (i / steps) * W;
        const y = (baseY
          + amp * Math.sin(x * freq + t * speed + phase)
          + amp * 0.4 * Math.sin(x * freq * 1.7 + t * speed * 1.3 + phase * 0.7)
          + amp * 0.2 * Math.sin(x * freq * 2.9 + t * speed * 0.8 + phase * 1.4)
        ) * H;
        points.push({ x, y });
      }
      const ribbonH = thickness * H * 0.28;
      ctx.beginPath();
      points.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y - ribbonH) : ctx.lineTo(p.x, p.y - ribbonH));
      for (let i = points.length - 1; i >= 0; i--) ctx.lineTo(points[i].x, points[i].y + ribbonH * 0.55);
      ctx.closePath();
      const midY = points.reduce((s, p) => s + p.y, 0) / points.length;
      const grd = ctx.createLinearGradient(0, midY - ribbonH, 0, midY + ribbonH * 0.55);
      grd.addColorStop(0,    `rgba(${r},${g},${b},0)`);
      grd.addColorStop(0.25, `rgba(${r},${g},${b},${alpha * 0.55})`);
      grd.addColorStop(0.5,  `rgba(${r},${g},${b},${alpha})`);
      grd.addColorStop(0.75, `rgba(${r},${g},${b},${alpha * 0.38})`);
      grd.addColorStop(1,    `rgba(${r},${g},${b},0)`);
      ctx.fillStyle = grd;
      ctx.fill();
      ctx.beginPath();
      points.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
      const lg = ctx.createLinearGradient(0, 0, W, 0);
      for (let i = 0; i <= 8; i++) {
        const pct = i / 8;
        const intensity = 0.3 + 0.7 * Math.sin(pct * Math.PI + t * speed * 50 + phase);
        lg.addColorStop(pct, `rgba(${r},${g},${b},${alpha * intensity * 0.75})`);
      }
      ctx.strokeStyle = lg;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    };

    const draw = () => {
      const W = canvas.width, H = canvas.height;
      ctx.clearRect(0, 0, W, H);

      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, "#010508");
      bg.addColorStop(0.5, "#020b0f");
      bg.addColorStop(1, "#010406");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      stars.forEach(s => {
        s.twinkle += s.speed;
        const a = s.opacity * (0.45 + 0.55 * Math.sin(s.twinkle));
        ctx.beginPath();
        ctx.arc(s.x * W, s.y * H, s.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${a})`;
        ctx.fill();
      });

      const hgrd = ctx.createRadialGradient(W * 0.5, H * 0.38, 0, W * 0.5, H * 0.38, W * 0.65);
      hgrd.addColorStop(0, "rgba(0,55,45,0.16)");
      hgrd.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = hgrd;
      ctx.fillRect(0, 0, W, H);

      layers.forEach(l => drawLayer(l, W, H));

      const vgrd = ctx.createRadialGradient(W * 0.5, H * 0.4, W * 0.08, W * 0.5, H * 0.4, W * 0.88);
      vgrd.addColorStop(0, "rgba(0,0,0,0)");
      vgrd.addColorStop(1, "rgba(0,0,0,0.6)");
      ctx.fillStyle = vgrd;
      ctx.fillRect(0, 0, W, H);

      t++;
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

export default function AuthPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { login, register } = useAuth();

  const mode = useMemo(() => {
    const m = (searchParams.get("mode") || "signup").toLowerCase();
    return m === "login" ? "login" : "signup";
  }, [searchParams]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [loginForm, setLoginForm] = useState({ email: "", password: "" });
  const [signupForm, setSignupForm] = useState({ username: "", email: "", password: "" });

  useEffect(() => { setError(""); }, [mode]);

  const onToggle = (nextMode) => setSearchParams({ mode: nextMode });

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(loginForm);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data?.errors?.[0]?.msg || err.message || "Failed to log in";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleSignupSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if ((signupForm.password || "").length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }
    setLoading(true);
    try {
      await register(signupForm);
      await login({ email: signupForm.email, password: signupForm.password });
      navigate("/dashboard", { replace: true });
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data?.errors?.[0]?.msg || err.message || "Failed to sign up";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    width: "100%",
    padding: "12px 16px",
    borderRadius: 12,
    border: "1px solid rgba(0,200,150,0.15)",
    background: "rgba(0,0,0,0.35)",
    color: "#fff",
    fontSize: 14,
    letterSpacing: "-0.01em",
    outline: "none",
    transition: "border-color 0.2s, box-shadow 0.2s",
    fontFamily: "'Inter', system-ui, sans-serif",
    backdropFilter: "blur(8px)",
    boxSizing: "border-box",
  };

  const labelStyle = {
    fontSize: 13,
    fontWeight: 500,
    color: "rgba(255,255,255,0.55)",
    letterSpacing: "-0.01em",
    marginBottom: 8,
    display: "block",
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "#010508",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "24px",
      fontFamily: "'Inter', 'SF Pro Display', -apple-system, system-ui, sans-serif",
      position: "relative",
    }}>
      <AuroraAuthBg />

      {/* Back to landing */}
      <Link
        to="/"
        style={{
          position: "fixed", top: 20, left: 24, zIndex: 10,
          display: "flex", alignItems: "center", gap: 8,
          fontSize: 13, fontWeight: 500,
          color: "rgba(255,255,255,0.45)",
          textDecoration: "none",
          transition: "color 0.2s",
          padding: "8px 12px",
          borderRadius: 100,
          background: "rgba(0,0,0,0.3)",
          backdropFilter: "blur(12px)",
          border: "1px solid rgba(255,255,255,0.07)",
        }}
        onMouseEnter={(e) => { e.currentTarget.style.color = "rgba(0,220,160,0.9)"; e.currentTarget.style.borderColor = "rgba(0,200,150,0.2)"; }}
        onMouseLeave={(e) => { e.currentTarget.style.color = "rgba(255,255,255,0.45)"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.07)"; }}
      >
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
          <path d="M9 2L4 7L9 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
        Back
      </Link>

      {/* Z logo top center */}
      <div
        onClick={() => navigate("/")}
        style={{
          position: "fixed", top: 20, left: "50%", transform: "translateX(-50%)",
          zIndex: 10, cursor: "pointer",
          width: 36, height: 36,
          background: "linear-gradient(135deg, rgba(0,200,150,0.9), rgba(0,180,220,0.9))",
          borderRadius: 10,
          display: "flex", alignItems: "center", justifyContent: "center",
          fontWeight: 900, fontStyle: "italic", fontSize: 17, color: "#fff",
          boxShadow: "0 0 20px rgba(0,200,150,0.3)",
          transition: "all 0.25s ease",
        }}
        onMouseEnter={(e) => { e.currentTarget.style.transform = "translateX(-50%) scale(1.1)"; e.currentTarget.style.boxShadow = "0 0 35px rgba(0,200,150,0.55)"; }}
        onMouseLeave={(e) => { e.currentTarget.style.transform = "translateX(-50%) scale(1)"; e.currentTarget.style.boxShadow = "0 0 20px rgba(0,200,150,0.3)"; }}
      >
        Z
      </div>

      {/* Card */}
      <div style={{
        position: "relative", zIndex: 2,
        width: "100%", maxWidth: 440,
      }}>
        {/* Glow behind card */}
        <div style={{
          position: "absolute", inset: -2, borderRadius: 28,
          background: "radial-gradient(ellipse at 50% 0%, rgba(0,200,150,0.12) 0%, transparent 65%)",
          filter: "blur(20px)",
          zIndex: 0,
        }} />

        <div style={{
          position: "relative", zIndex: 1,
          borderRadius: 24,
          border: "1px solid rgba(0,200,150,0.15)",
          background: "rgba(0,8,10,0.75)",
          backdropFilter: "blur(32px)",
          WebkitBackdropFilter: "blur(32px)",
          padding: "36px 32px 32px",
          boxShadow: "0 40px 80px rgba(0,0,0,0.7), inset 0 1px 0 rgba(255,255,255,0.05)",
        }}>

          {/* Header */}
          <div style={{ marginBottom: 28, textAlign: "left" }}>
            <h1 style={{
              fontSize: 26, fontWeight: 800,
              letterSpacing: "-0.04em",
              color: "#fff",
              margin: "0 0 6px",
              lineHeight: 1.1,
            }}>
              {mode === "login" ? "Welcome back" : "Create account"}
            </h1>
            <p style={{ fontSize: 13, color: "rgba(255,255,255,0.38)", margin: 0, letterSpacing: "-0.01em" }}>
              {mode === "login" ? "Sign in to continue to Zynk." : "Start your journey on Zynk."}
            </p>
          </div>

          {/* Toggle tabs */}
          <div style={{
            display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6,
            background: "rgba(0,0,0,0.3)",
            border: "1px solid rgba(255,255,255,0.06)",
            borderRadius: 14, padding: 4, marginBottom: 28,
          }}>
            {["login", "signup"].map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => onToggle(m)}
                disabled={loading}
                style={{
                  padding: "9px 0",
                  borderRadius: 10,
                  fontSize: 13,
                  fontWeight: 600,
                  letterSpacing: "-0.015em",
                  border: "none",
                  cursor: loading ? "not-allowed" : "pointer",
                  transition: "all 0.25s cubic-bezier(0.16,1,0.3,1)",
                  fontFamily: "inherit",
                  color: mode === m ? "#fff" : "rgba(255,255,255,0.4)",
                  background: mode === m
                    ? "linear-gradient(135deg, rgba(0,200,150,0.75), rgba(0,180,220,0.75))"
                    : "transparent",
                  boxShadow: mode === m ? "0 0 20px rgba(0,200,150,0.2)" : "none",
                }}
              >
                {m === "login" ? "Log In" : "Sign Up"}
              </button>
            ))}
          </div>

          {/* Error */}
          {error && (
            <div style={{
              borderRadius: 10,
              background: "rgba(239,68,68,0.08)",
              border: "1px solid rgba(239,68,68,0.2)",
              padding: "10px 14px",
              fontSize: 13,
              color: "rgba(252,165,165,0.9)",
              marginBottom: 20,
              letterSpacing: "-0.005em",
            }}>
              {error}
            </div>
          )}

          {/* Forms */}
          {mode === "login" ? (
            <form onSubmit={handleLoginSubmit} style={{ display: "flex", flexDirection: "column", gap: 18 }}>
              <div>
                <label style={labelStyle}>Email</label>
                <input
                  type="email"
                  value={loginForm.email}
                  onChange={(e) => setLoginForm(p => ({ ...p, email: e.target.value }))}
                  placeholder="you@example.com"
                  required
                  disabled={loading}
                  style={inputStyle}
                  onFocus={(e) => { e.target.style.borderColor = "rgba(0,200,150,0.45)"; e.target.style.boxShadow = "0 0 0 3px rgba(0,200,150,0.08)"; }}
                  onBlur={(e) => { e.target.style.borderColor = "rgba(0,200,150,0.15)"; e.target.style.boxShadow = "none"; }}
                />
              </div>
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                  <label style={{ ...labelStyle, marginBottom: 0 }}>Password</label>
                </div>
                <input
                  type="password"
                  value={loginForm.password}
                  onChange={(e) => setLoginForm(p => ({ ...p, password: e.target.value }))}
                  placeholder="••••••••"
                  required
                  disabled={loading}
                  style={inputStyle}
                  onFocus={(e) => { e.target.style.borderColor = "rgba(0,200,150,0.45)"; e.target.style.boxShadow = "0 0 0 3px rgba(0,200,150,0.08)"; }}
                  onBlur={(e) => { e.target.style.borderColor = "rgba(0,200,150,0.15)"; e.target.style.boxShadow = "none"; }}
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                style={{
                  width: "100%", padding: "13px 0",
                  borderRadius: 12, border: "none",
                  fontSize: 14, fontWeight: 700,
                  letterSpacing: "-0.015em",
                  color: "#fff",
                  background: loading
                    ? "rgba(0,150,110,0.4)"
                    : "linear-gradient(135deg, rgba(0,200,150,0.85), rgba(0,180,220,0.85))",
                  cursor: loading ? "not-allowed" : "pointer",
                  transition: "all 0.25s ease",
                  fontFamily: "inherit",
                  boxShadow: loading ? "none" : "0 0 24px rgba(0,200,150,0.25)",
                  marginTop: 4,
                }}
                onMouseEnter={(e) => { if (!loading) { e.currentTarget.style.transform = "translateY(-1px)"; e.currentTarget.style.boxShadow = "0 0 40px rgba(0,200,150,0.45)"; } }}
                onMouseLeave={(e) => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = loading ? "none" : "0 0 24px rgba(0,200,150,0.25)"; }}
              >
                {loading ? "Signing in..." : "Sign in"}
              </button>

              <p style={{ textAlign: "center", fontSize: 13, color: "rgba(255,255,255,0.3)", margin: "4px 0 0", letterSpacing: "-0.01em" }}>
                Don't have an account?{" "}
                <button
                  type="button"
                  onClick={() => onToggle("signup")}
                  style={{ background: "none", border: "none", cursor: "pointer", color: "rgba(0,220,160,0.8)", fontWeight: 600, fontSize: 13, fontFamily: "inherit", letterSpacing: "-0.01em", padding: 0 }}
                  onMouseEnter={(e) => { e.currentTarget.style.color = "rgba(0,220,160,1)"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.color = "rgba(0,220,160,0.8)"; }}
                >
                  Sign up
                </button>
              </p>
            </form>
          ) : (
            <form onSubmit={handleSignupSubmit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div>
                <label style={labelStyle}>Username</label>
                <input
                  type="text"
                  value={signupForm.username}
                  onChange={(e) => setSignupForm(p => ({ ...p, username: e.target.value }))}
                  placeholder="yourname"
                  required
                  disabled={loading}
                  style={inputStyle}
                  onFocus={(e) => { e.target.style.borderColor = "rgba(0,200,150,0.45)"; e.target.style.boxShadow = "0 0 0 3px rgba(0,200,150,0.08)"; }}
                  onBlur={(e) => { e.target.style.borderColor = "rgba(0,200,150,0.15)"; e.target.style.boxShadow = "none"; }}
                />
              </div>
              <div>
                <label style={labelStyle}>Email</label>
                <input
                  type="email"
                  value={signupForm.email}
                  onChange={(e) => setSignupForm(p => ({ ...p, email: e.target.value }))}
                  placeholder="you@example.com"
                  required
                  disabled={loading}
                  style={inputStyle}
                  onFocus={(e) => { e.target.style.borderColor = "rgba(0,200,150,0.45)"; e.target.style.boxShadow = "0 0 0 3px rgba(0,200,150,0.08)"; }}
                  onBlur={(e) => { e.target.style.borderColor = "rgba(0,200,150,0.15)"; e.target.style.boxShadow = "none"; }}
                />
              </div>
              <div>
                <label style={labelStyle}>Password</label>
                <input
                  type="password"
                  value={signupForm.password}
                  onChange={(e) => setSignupForm(p => ({ ...p, password: e.target.value }))}
                  placeholder="Min. 6 characters"
                  required
                  disabled={loading}
                  style={inputStyle}
                  onFocus={(e) => { e.target.style.borderColor = "rgba(0,200,150,0.45)"; e.target.style.boxShadow = "0 0 0 3px rgba(0,200,150,0.08)"; }}
                  onBlur={(e) => { e.target.style.borderColor = "rgba(0,200,150,0.15)"; e.target.style.boxShadow = "none"; }}
                />
                <p style={{ fontSize: 12, color: "rgba(255,255,255,0.25)", margin: "6px 0 0", letterSpacing: "-0.005em" }}>
                  Must be at least 6 characters
                </p>
              </div>

              <button
                type="submit"
                disabled={loading}
                style={{
                  width: "100%", padding: "13px 0",
                  borderRadius: 12, border: "none",
                  fontSize: 14, fontWeight: 700,
                  letterSpacing: "-0.015em",
                  color: "#fff",
                  background: loading
                    ? "rgba(0,150,110,0.4)"
                    : "linear-gradient(135deg, rgba(0,200,150,0.85), rgba(0,180,220,0.85))",
                  cursor: loading ? "not-allowed" : "pointer",
                  transition: "all 0.25s ease",
                  fontFamily: "inherit",
                  boxShadow: loading ? "none" : "0 0 24px rgba(0,200,150,0.25)",
                  marginTop: 4,
                }}
                onMouseEnter={(e) => { if (!loading) { e.currentTarget.style.transform = "translateY(-1px)"; e.currentTarget.style.boxShadow = "0 0 40px rgba(0,200,150,0.45)"; } }}
                onMouseLeave={(e) => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = loading ? "none" : "0 0 24px rgba(0,200,150,0.25)"; }}
              >
                {loading ? "Creating account..." : "Create account"}
              </button>

              <p style={{ textAlign: "center", fontSize: 13, color: "rgba(255,255,255,0.3)", margin: "4px 0 0", letterSpacing: "-0.01em" }}>
                Already have an account?{" "}
                <button
                  type="button"
                  onClick={() => onToggle("login")}
                  style={{ background: "none", border: "none", cursor: "pointer", color: "rgba(0,220,160,0.8)", fontWeight: 600, fontSize: 13, fontFamily: "inherit", letterSpacing: "-0.01em", padding: 0 }}
                  onMouseEnter={(e) => { e.currentTarget.style.color = "rgba(0,220,160,1)"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.color = "rgba(0,220,160,0.8)"; }}
                >
                  Log in
                </button>
              </p>
            </form>
          )}
        </div>
      </div>

      <style>{`
        input::placeholder { color: rgba(255,255,255,0.2); }
        input:-webkit-autofill {
          -webkit-box-shadow: 0 0 0 100px rgba(0,20,15,0.95) inset !important;
          -webkit-text-fill-color: #fff !important;
          caret-color: #fff;
        }
        * { box-sizing: border-box; }
      `}</style>
    </div>
  );
}