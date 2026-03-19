import React from "react";
import { Link } from "react-router-dom";

export default function Navbar() {
  // HARDCODED USER for Dev Mode
  const user = { username: "Faraz", id: "dev_id" };

  return (
    <header className="fixed inset-x-0 top-0 z-20 border-b border-slate-800/60 bg-background/80 backdrop-blur-md">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link to="/home" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-accent/20 text-accent">
            Z
          </div>
          <span className="text-sm font-semibold tracking-tight text-slate-100">
            ZYNK
          </span>
        </Link>
        <div className="flex items-center gap-3">
          <Link
            to="/profile"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-800 text-xs font-semibold text-slate-100 border border-slate-700"
          >
            {user.username[0].toUpperCase()}
          </Link>
        </div>
      </nav>
    </header>
  );
}