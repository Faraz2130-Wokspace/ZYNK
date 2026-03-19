import React, { useState } from "react";
import { IMAGE_BASE_URL } from "../constants/index.js";

export default function PostCard({ post, onProfileClick }) {
  const [isLiked, setIsLiked] = useState(false);

  // Safe fallbacks until we link the MongoDB Users to the MongoDB Posts
  const username = post.user?.username || "zynk_creator";
  const displayName = post.user?.name || "ZYNK User";
  const avatar = post.user?.profilePic || "https://i.pravatar.cc/150?u=placeholder";
  const postDate = post.createdAt ? new Date(post.createdAt).toLocaleDateString() : "Just now";

  return (
    <div className="bg-[#0a1210]/40 backdrop-blur-xl border border-white/10 rounded-[2.5rem] p-4 md:p-5 shadow-[0_15px_40px_rgba(0,0,0,0.4)] transition-all hover:border-white/20 hover:shadow-[0_15px_50px_rgba(16,185,129,0.1)] group">
      
      {/* 👤 Header: Avatar & Name */}
      <div className="flex items-center justify-between mb-4 px-2">
        <div className="flex items-center gap-3 cursor-pointer group/avatar" onClick={onProfileClick}>
          <div className="relative">
            <img src={avatar} alt="Avatar" className="w-12 h-12 rounded-full border border-white/20 object-cover group-hover/avatar:border-emerald-500 transition-colors shadow-md" />
            <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full border-2 border-[#0a1210]"></div>
          </div>
          <div>
            <h3 className="font-bold text-white text-[15px] group-hover/avatar:underline tracking-tight">{displayName}</h3>
            <p className="text-xs text-emerald-400/80 font-medium">@{username} • {postDate}</p>
          </div>
        </div>
        <button className="text-gray-400 hover:text-white transition-colors bg-white/5 p-2 rounded-full hover:bg-white/10">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" /></svg>
        </button>
      </div>

      {/* 📝 Clean Text Caption */}
      {post.caption && (
        <p className="text-gray-200 text-sm mb-4 px-2 font-medium leading-relaxed">{post.caption}</p>
      )}

      {/* 🖼️ Edge-to-Edge Media (Only renders if an image actually exists) */}
      {post.media && (
        <div className="relative w-full rounded-[2rem] overflow-hidden border border-white/10 shadow-inner bg-black/50">
          <img 
            src={`${IMAGE_BASE_URL}/${post.media}`} 
            alt="Post" 
            className="w-full h-auto max-h-[600px] object-cover group-hover:scale-[1.02] transition-transform duration-700 ease-out" 
          />
          
          {/* ✨ THE FLOATING GLASS PILL ✨ */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-[90%] md:w-[75%] bg-black/40 backdrop-blur-xl border border-white/15 rounded-full px-6 py-3 flex items-center justify-between shadow-[0_10px_30px_rgba(0,0,0,0.5)]">
            
            <div className="flex items-center gap-6">
              <button onClick={() => setIsLiked(!isLiked)} className="flex items-center gap-2 group/btn">
                <svg fill={isLiked ? "#10b981" : "none"} viewBox="0 0 24 24" strokeWidth={isLiked ? 0 : 2} stroke={isLiked ? "#10b981" : "currentColor"} className={`w-6 h-6 transition-transform group-hover/btn:scale-110 ${isLiked ? 'text-emerald-500 drop-shadow-[0_0_12px_rgba(16,185,129,0.8)]' : 'text-gray-300'}`}><path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" /></svg>
                <span className={`text-sm font-bold tracking-wide ${isLiked ? 'text-emerald-400' : 'text-gray-300'}`}>{isLiked ? "1" : "0"}</span>
              </button>
              <button className="flex items-center gap-2 group/btn text-gray-300 hover:text-white transition-colors">
                <svg fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6 transition-transform group-hover/btn:scale-110"><path strokeLinecap="round" strokeLinejoin="round" d="M12 20.25c4.97 0 9-3.694 9-8.25s-4.03-8.25-9-8.25S3 7.436 3 11.998c0 2.26.966 4.31 2.532 5.83A8.97 8.97 0 005.25 21.75c0 .083.045.158.118.194a.225.225 0 00.228-.016c.86-.532 1.83-1.077 2.898-1.57A8.973 8.973 0 0012 20.25z" /></svg>
                <span className="text-sm font-bold tracking-wide">0</span>
              </button>
            </div>

            <button className="text-gray-300 hover:text-emerald-400 hover:scale-110 transition-all">
               <svg fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6"><path strokeLinecap="round" strokeLinejoin="round" d="M17.593 3.322c1.1.128 1.907 1.077 1.907 2.185V21L12 17.25 4.5 21V5.507c0-1.108.806-2.057 1.907-2.185a48.507 48.507 0 0111.186 0z" /></svg>
            </button>

          </div>
        </div>
      )}
    </div>
  );
}