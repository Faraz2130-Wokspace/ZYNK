import React from "react";
import { Outlet } from "react-router-dom";

export default function AuthLayout() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-900 via-background to-slate-900">
      <div className="glass-card w-full max-w-md p-8">
        <div className="mb-6 text-center">
          <h1 className="text-3xl font-bold tracking-tight text-slate-50">
            ZYNK
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Connect. Share. Experience Real-Time.
          </p>
        </div>
        <Outlet />
      </div>
    </div>
  );
}

