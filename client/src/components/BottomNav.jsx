import React from "react";
import { NavLink } from "react-router-dom";

const Tab = ({ to, label, children }) => (
  <NavLink
    to={to}
    className={({ isActive }) =>
      "flex flex-1 flex-col items-center justify-center gap-1 py-2 text-[11px] font-medium transition " +
      (isActive ? "text-white" : "text-slate-400 hover:text-slate-200")
    }
  >
    {children}
    <span>{label}</span>
  </NavLink>
);

export default function BottomNav() {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-slate-800/60 bg-background/90 backdrop-blur-md sm:hidden">
      <div className="mx-auto flex max-w-6xl px-2">
        <Tab to="/home" label="Home">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path
              d="M3 10.5 12 3l9 7.5V21a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1v-10.5Z"
              stroke="currentColor"
              strokeWidth="1.5"
            />
          </svg>
        </Tab>
        <Tab to="/reels" label="Reels">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path
              d="M4 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7Z"
              stroke="currentColor"
              strokeWidth="1.5"
            />
            <path
              d="M10 9.5 15 12l-5 2.5v-5Z"
              fill="currentColor"
            />
          </svg>
        </Tab>
        <Tab to="/vlogs" label="Vlogs">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path
              d="M4 6a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6Z"
              stroke="currentColor"
              strokeWidth="1.5"
            />
            <path
              d="M16 9l4-2v10l-4-2V9Z"
              fill="currentColor"
            />
          </svg>
        </Tab>
        <Tab to="/upload" label="Upload">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path
              d="M12 5v14M5 12h14"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
        </Tab>
        <Tab to="/profile" label="Profile">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path
              d="M12 12a4 4 0 1 0-4-4 4 4 0 0 0 4 4Z"
              stroke="currentColor"
              strokeWidth="1.5"
            />
            <path
              d="M20 21a8 8 0 1 0-16 0"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
        </Tab>
      </div>
    </nav>
  );
}

