import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { createPostRequest } from "../services/post.service.js";

export default function Upload() {
  const navigate = useNavigate();
  const [type, setType] = useState("post");
  const [caption, setCaption] = useState("");
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const canSubmit = useMemo(() => {
    if (!type) return false;
    if ((type === "reel" || type === "vlog") && !file) return false;
    if (!file && !caption.trim()) return false;
    return true;
  }, [type, file, caption]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append("type", type);
      fd.append("caption", caption);
      if (file) fd.append("media", file);

      await createPostRequest(fd);
      setCaption("");
      setFile(null);
      setSuccess("Uploaded successfully.");

      if (type === "reel") navigate("/reels");
      else if (type === "vlog") navigate("/vlogs");
      else navigate("/home");
    } catch (err) {
      setError(err.response?.data?.message || "Upload failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <h1 className="text-lg font-semibold text-slate-100">Upload</h1>

      {error && (
        <div className="glass-card border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
          {error}
        </div>
      )}
      {success && (
        <div className="glass-card border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-200">
          {success}
        </div>
      )}

      <form onSubmit={handleSubmit} className="glass-card space-y-4 p-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="text-sm text-slate-300">Type</label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-700 bg-slate-900/60 px-3 py-2 text-sm text-slate-100 outline-none focus:border-accent"
            >
              <option value="post">Post</option>
              <option value="reel">Reel</option>
              <option value="vlog">Vlog</option>
            </select>
          </div>
          <div>
            <label className="text-sm text-slate-300">Media</label>
            <input
              type="file"
              accept="image/*,video/*"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="mt-1 w-full rounded-md border border-slate-700 bg-slate-900/60 px-3 py-2 text-sm text-slate-100 file:mr-3 file:rounded-md file:border-0 file:bg-slate-800 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-slate-100 hover:file:bg-slate-700"
            />
            <p className="mt-1 text-[11px] text-slate-500">
              Reels/Vlogs require a video. Posts can be text-only.
            </p>
          </div>
        </div>

        <div>
          <label className="text-sm text-slate-300">Caption</label>
          <textarea
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            rows={4}
            placeholder="Write a caption…"
            className="mt-1 w-full resize-none rounded-md border border-slate-700 bg-slate-900/60 px-3 py-2 text-sm text-slate-100 outline-none focus:border-accent"
          />
        </div>

        <button
          type="submit"
          disabled={!canSubmit || loading}
          className="w-full rounded-md bg-accent py-2 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Uploading..." : "Submit"}
        </button>
      </form>
    </div>
  );
}

