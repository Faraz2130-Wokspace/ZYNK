import React from "react";
import { Link } from "react-router-dom";

export default function Landing() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-slate-900 via-background to-slate-900 px-4">
      <div className="glass-card max-w-xl px-8 py-10 text-center shadow-xl">
        <h1 className="text-4xl font-extrabold tracking-tight text-slate-50">
          ZYNK
        </h1>
        <p className="mt-3 text-lg text-slate-300">
          A Next Gen Social Media Connection Platform
        </p>
        <p className="mt-2 text-sm text-slate-400">
          Connect. Share. Experience Real-Time.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Link
            to="/login"
            className="rounded-full bg-accent px-6 py-2 text-sm font-semibold text-white shadow-md transition hover:bg-blue-500"
          >
            Login
          </Link>
          <Link
            to="/register"
            className="rounded-full border border-slate-600 px-6 py-2 text-sm font-semibold text-slate-200 transition hover:border-accent hover:text-accent"
          >
            Sign up
          </Link>
        </div>
      </div>
    </div>
  );
}

