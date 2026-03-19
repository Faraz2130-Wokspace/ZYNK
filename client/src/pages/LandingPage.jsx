import React from "react";
import { Link } from "react-router-dom";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#0a0c10] text-white font-sans">
      <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-30%] left-[5%] w-[90vw] h-[70vw] bg-[#0f766e]/30 rounded-[100%] blur-[130px] mix-blend-screen rotate-12"></div>
        <div className="absolute top-[-10%] left-[-20%] w-[50vw] h-[50vw] bg-[#047857]/30 rounded-full blur-[140px] mix-blend-screen"></div>
        <div className="absolute top-[40%] right-[-10%] w-[60vw] h-[60vw] bg-[#064e3b]/25 rounded-full blur-[150px] mix-blend-screen"></div>
      </div>

      <main className="relative z-10">
        {/* 1. Hero */}
        <section className="mx-auto max-w-6xl px-6 pt-20 pb-16">
          <div className="flex flex-col items-start gap-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-emerald-500 text-black rounded-[1.2rem] flex items-center justify-center font-extrabold italic shadow-[0_0_25px_rgba(16,185,129,0.5)]">
                Z
              </div>
              <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight">
                Zynk
              </h1>
            </div>
            <p className="text-lg md:text-xl text-gray-300 max-w-2xl leading-relaxed">
              Connect, share, and chat in a next‑gen social space built for
              creators and communities.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
              <Link
                to="/auth?mode=login"
                className="bg-white text-black font-extrabold px-8 py-3 rounded-full hover:scale-105 transition-all shadow-[0_5px_15px_rgba(255,255,255,0.2)] text-sm text-center"
              >
                Log In
              </Link>
              <Link
                to="/auth?mode=signup"
                className="bg-emerald-500 text-black font-extrabold px-8 py-3 rounded-full hover:scale-105 transition-all shadow-[0_5px_15px_rgba(16,185,129,0.3)] text-sm text-center"
              >
                Sign Up
              </Link>
            </div>
          </div>
        </section>

        {/* 2. What is Zynk */}
        <section className="mx-auto max-w-6xl px-6 py-16">
          <div className="bg-[#0a1210]/60 backdrop-blur-2xl border border-white/10 rounded-[2rem] p-8 md:p-12 shadow-[0_30px_60px_rgba(0,0,0,0.6)]">
            <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight mb-4">
              What is Zynk
            </h2>
            <p className="text-gray-300 leading-relaxed max-w-3xl">
              Zynk is a social-style app that blends a modern feed, profiles,
              and real‑time chat into one smooth experience.
            </p>
          </div>
        </section>

        {/* 3. How it works */}
        <section className="mx-auto max-w-6xl px-6 py-16">
          <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight mb-8">
            How it works
          </h2>
          <div className="grid gap-6 md:grid-cols-3">
            {[
              { title: "Connect", desc: "Find people and build your network." },
              { title: "Chat", desc: "Message instantly with real‑time updates." },
              { title: "Done", desc: "Share posts and stay in the loop." },
            ].map((s) => (
              <div
                key={s.title}
                className="bg-[#0a1210]/40 backdrop-blur-2xl border border-white/10 rounded-[2rem] p-7 shadow-xl"
              >
                <div className="w-10 h-10 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 font-extrabold mb-4">
                  {s.title[0]}
                </div>
                <h3 className="text-lg font-extrabold mb-2">{s.title}</h3>
                <p className="text-sm text-gray-400 leading-relaxed">
                  {s.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 4. Features */}
        <section className="mx-auto max-w-6xl px-6 py-16">
          <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight mb-8">
            Features
          </h2>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {[
              { title: "Real-time chat", desc: "Socket-powered messaging." },
              { title: "Creator-first", desc: "Built for sharing and discovery." },
              { title: "Immersive UI", desc: "A sleek, aurora-style experience." },
              { title: "Fast feed", desc: "A smooth, modern home feed." },
            ].map((f) => (
              <div
                key={f.title}
                className="bg-[#0a1210]/40 backdrop-blur-2xl border border-white/10 rounded-[2rem] p-6 shadow-xl"
              >
                <h3 className="text-base font-extrabold mb-2">{f.title}</h3>
                <p className="text-sm text-gray-400 leading-relaxed">
                  {f.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 5. Footer */}
        <footer className="mx-auto max-w-6xl px-6 py-12">
          <div className="border-t border-white/10 pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div className="text-gray-500 text-sm font-semibold">
              © 2026 ZYNK CORP.
            </div>
            <div className="flex gap-4">
              <Link to="/auth?mode=login" className="text-sm font-bold text-gray-300 hover:text-white transition-colors">
                Log In
              </Link>
              <Link to="/auth?mode=signup" className="text-sm font-bold text-gray-300 hover:text-white transition-colors">
                Sign Up
              </Link>
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
}

