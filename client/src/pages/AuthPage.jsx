import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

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
  const [signupForm, setSignupForm] = useState({
    username: "",
    email: "",
    password: "",
  });

  useEffect(() => {
    setError("");
  }, [mode]);

  const onToggle = (nextMode) => {
    setSearchParams({ mode: nextMode });
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(loginForm);
      navigate("/dashboard", { replace: true });
   } catch (err) {
  const msg =
    err.response?.data?.message ||
    err.response?.data?.errors?.[0]?.msg ||
    err.message ||
    "Failed to sign up";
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
      setError(err.response?.data?.message || "Failed to sign up");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0c10] text-white font-sans flex items-center justify-center px-6">
      <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-30%] left-[5%] w-[90vw] h-[70vw] bg-[#0f766e]/30 rounded-[100%] blur-[130px] mix-blend-screen rotate-12"></div>
        <div className="absolute top-[-10%] left-[-20%] w-[50vw] h-[50vw] bg-[#047857]/30 rounded-full blur-[140px] mix-blend-screen"></div>
        <div className="absolute top-[40%] right-[-10%] w-[60vw] h-[60vw] bg-[#064e3b]/25 rounded-full blur-[150px] mix-blend-screen"></div>
      </div>

      <div className="relative z-10 w-full max-w-md">
        <div className="bg-[#0a1210]/60 backdrop-blur-2xl border border-white/10 rounded-[2rem] p-8 shadow-[0_30px_60px_rgba(0,0,0,0.6)]">
          <div className="flex items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-emerald-500 text-black rounded-[1.1rem] flex items-center justify-center font-extrabold italic shadow-[0_0_25px_rgba(16,185,129,0.5)]">
                Z
              </div>
              <div>
                <h1 className="text-xl font-extrabold tracking-tight">
                  {mode === "login" ? "Welcome back" : "Create your account"}
                </h1>
                <p className="text-xs text-gray-400 font-medium">
                  {mode === "login"
                    ? "Log in to continue to Zynk."
                    : "Sign up to start using Zynk."}
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 mb-6">
            <button
              type="button"
              onClick={() => onToggle("login")}
              className={`rounded-xl px-4 py-2 text-sm font-extrabold transition-all border ${
                mode === "login"
                  ? "bg-white text-black border-white/10"
                  : "bg-white/5 text-gray-300 border-white/10 hover:bg-white/10"
              }`}
              disabled={loading}
            >
              Log In
            </button>
            <button
              type="button"
              onClick={() => onToggle("signup")}
              className={`rounded-xl px-4 py-2 text-sm font-extrabold transition-all border ${
                mode === "signup"
                  ? "bg-emerald-500 text-black border-emerald-500/20"
                  : "bg-white/5 text-gray-300 border-white/10 hover:bg-white/10"
              }`}
              disabled={loading}
            >
              Sign Up
            </button>
          </div>

          {error && (
            <div className="rounded-md bg-red-500/10 p-2 text-sm text-red-400 mb-4 border border-red-500/20">
              {error}
            </div>
          )}

          {mode === "login" ? (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="text-sm text-slate-300">Email</label>
                <input
                  type="email"
                  name="email"
                  value={loginForm.email}
                  onChange={(e) =>
                    setLoginForm((p) => ({ ...p, email: e.target.value }))
                  }
                  className="mt-1 w-full rounded-md border border-slate-700 bg-slate-900/60 px-3 py-2 text-sm text-slate-100 outline-none focus:border-accent"
                  required
                  disabled={loading}
                />
              </div>
              <div>
                <label className="text-sm text-slate-300">Password</label>
                <input
                  type="password"
                  name="password"
                  value={loginForm.password}
                  onChange={(e) =>
                    setLoginForm((p) => ({ ...p, password: e.target.value }))
                  }
                  className="mt-1 w-full rounded-md border border-slate-700 bg-slate-900/60 px-3 py-2 text-sm text-slate-100 outline-none focus:border-accent"
                  required
                  disabled={loading}
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="mt-2 w-full rounded-md bg-accent py-2 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Logging in..." : "Login"}
              </button>
            </form>
          ) : (
            <form onSubmit={handleSignupSubmit} className="space-y-4">
              <div>
                <label className="text-sm text-slate-300">Username</label>
                <input
                  type="text"
                  name="username"
                  value={signupForm.username}
                  onChange={(e) =>
                    setSignupForm((p) => ({ ...p, username: e.target.value }))
                  }
                  className="mt-1 w-full rounded-md border border-slate-700 bg-slate-900/60 px-3 py-2 text-sm text-slate-100 outline-none focus:border-accent"
                  required
                  disabled={loading}
                />
              </div>
              <div>
                <label className="text-sm text-slate-300">Email</label>
                <input
                  type="email"
                  name="email"
                  value={signupForm.email}
                  onChange={(e) =>
                    setSignupForm((p) => ({ ...p, email: e.target.value }))
                  }
                  className="mt-1 w-full rounded-md border border-slate-700 bg-slate-900/60 px-3 py-2 text-sm text-slate-100 outline-none focus:border-accent"
                  required
                  disabled={loading}
                />
              </div>
              <div>
                <label className="text-sm text-slate-300">Password</label>
                <input
                  type="password"
                  name="password"
                  value={signupForm.password}
                  onChange={(e) =>
                    setSignupForm((p) => ({ ...p, password: e.target.value }))
                  }
                  className="mt-1 w-full rounded-md border border-slate-700 bg-slate-900/60 px-3 py-2 text-sm text-slate-100 outline-none focus:border-accent"
                  required
                  disabled={loading}
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="mt-2 w-full rounded-md bg-accent py-2 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Creating account..." : "Create account"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

