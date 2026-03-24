import React, { useState, useEffect, useRef, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { getUserRequest, followUser, getAllUsers } from "../services/user.service.js";
import { getPostsRequest } from "../services/post.service.js";

const IMAGE_BASE_URL = "http://localhost:5001/images";

function fnum(n) {
  if (!n) return "0";
  if (n >= 1e6) return (n / 1e6).toFixed(1) + "M";
  if (n >= 1e3) return (n / 1e3).toFixed(1) + "K";
  return String(n);
}
function murl(post) {
  if (!post?.media) return null;
  return post.media.startsWith("http") ? post.media : `${IMAGE_BASE_URL}/${post.media}`;
}

// Unique color per user based on ID — no random Unsplash fallback
function initialsAvatar(name, id) {
  const initials = (name || "U").split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2);
  const colors = ["#6366f1","#8b5cf6","#ec4899","#10b981","#f59e0b","#3b82f6","#ef4444","#14b8a6"];
  const color = colors[(id || "").split("").reduce((a, c) => a + c.charCodeAt(0), 0) % colors.length];
  return { initials, color };
}

const Icons = {
  followers: <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"/></svg>,
  following: <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z"/></svg>,
  posts:     <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>,
  likes:     <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/></svg>,
  music:     <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3"/></svg>,
  reels:     <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"/></svg>,
  vlogs:     <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M7 4v16M17 4v16M3 8h4m10 0h4M3 12h18M3 16h4m10 0h4M4 20h16a1 1 0 001-1V5a1 1 0 00-1-1H4a1 1 0 00-1 1v14a1 1 0 001 1z"/></svg>,
  imgpost:   <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>,
  chevron:   <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth="2" strokeLinecap="round"><path d="M6 9l6 6 6-6"/></svg>,
  chevronR:  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="2" strokeLinecap="round"><path d="M9 18l6-6-6-6"/></svg>,
  edit:      <svg width="12" height="12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path strokeLinecap="round" strokeLinejoin="round" d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>,
  share:     <svg width="12" height="12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4 12v8a2 2 0 002 2h12a2 2 0 002-2v-8M16 6l-4-4-4 4M12 2v13"/></svg>,
  plus:      <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round"><path d="M12 4v16m8-8H4"/></svg>,
  msg:       <svg width="11" height="11" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"/></svg>,
  camera:    <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"/><path strokeLinecap="round" strokeLinejoin="round" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"/></svg>,
  settings:  <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"/><path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/></svg>,
  dot:       <svg width="6" height="6" viewBox="0 0 6 6"><circle cx="3" cy="3" r="3" fill="#10b981"/></svg>,
};

function AnimatedBg() {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current; if (!c) return;
    const ctx = c.getContext("2d");
    let t = 0, raf;
    const resize = () => { c.width = window.innerWidth; c.height = window.innerHeight; };
    resize(); window.addEventListener("resize", resize);
    const draw = () => {
      const W = c.width, H = c.height;
      const bg = ctx.createLinearGradient(0,0,W,H);
      bg.addColorStop(0,"#0a0f1f"); bg.addColorStop(0.45,"#0f172a"); bg.addColorStop(1,"#020617");
      ctx.fillStyle = bg; ctx.fillRect(0,0,W,H);
      [{cx:0.22+0.04*Math.sin(t*0.38),cy:0.28+0.03*Math.cos(t*0.3),r:W*0.42,c:"rgba(99,102,241,0.13)"},
       {cx:0.72+0.03*Math.cos(t*0.32),cy:0.62+0.04*Math.sin(t*0.26),r:W*0.38,c:"rgba(139,92,246,0.10)"},
       {cx:0.5+0.05*Math.sin(t*0.20),cy:0.82+0.02*Math.cos(t*0.45),r:W*0.28,c:"rgba(56,189,248,0.08)"},
       {cx:0.5,cy:0.45,r:W*0.35,c:"rgba(99,102,241,0.06)"},
      ].forEach(b=>{
        const g=ctx.createRadialGradient(b.cx*W,b.cy*H,0,b.cx*W,b.cy*H,b.r);
        g.addColorStop(0,b.c); g.addColorStop(1,"rgba(0,0,0,0)");
        ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
      });
      t+=0.010; raf=requestAnimationFrame(draw);
    };
    draw();
    return ()=>{cancelAnimationFrame(raf);window.removeEventListener("resize",resize);};
  },[]);
  return <canvas ref={ref} style={{position:"fixed",inset:0,zIndex:0,pointerEvents:"none"}}/>;
}

function GlassCard({children,style={},onClick,hover=true}){
  const [hovered,setHovered]=useState(false);
  return(
    <div onClick={onClick} onMouseEnter={()=>hover&&setHovered(true)} onMouseLeave={()=>setHovered(false)}
      style={{borderRadius:18,background:hovered?"rgba(255,255,255,0.10)":"rgba(255,255,255,0.07)",backdropFilter:"blur(32px)",WebkitBackdropFilter:"blur(32px)",border:hovered?"1px solid rgba(99,102,241,0.3)":"1px solid rgba(255,255,255,0.12)",borderTop:"1px solid rgba(255,255,255,0.20)",boxShadow:hovered?"0 12px 40px rgba(0,0,0,0.32),0 0 0 1px rgba(99,102,241,0.12),inset 0 1px 0 rgba(255,255,255,0.18)":"0 8px 28px rgba(0,0,0,0.22),inset 0 1px 0 rgba(255,255,255,0.14)",transform:hovered?"translateY(-2px) scale(1.01)":"translateY(0) scale(1)",transition:"all 0.28s cubic-bezier(0.16,1,0.3,1)",cursor:onClick?"pointer":"default",...style}}>
      {children}
    </div>
  );
}

// Avatar: shows image if valid, else colored initials block
function Avatar({src, name, userId, size=30, style={}}){
  const [err, setErr] = useState(false);
  const {initials, color} = initialsAvatar(name, userId);
  useEffect(()=>{ setErr(false); },[src]);
  if(src && !err){
    return <img src={src} alt="" style={{width:size,height:size,borderRadius:"50%",objectFit:"cover",flexShrink:0,...style}} onError={()=>setErr(true)}/>;
  }
  return(
    <div style={{width:size,height:size,borderRadius:"50%",background:color,display:"flex",alignItems:"center",justifyContent:"center",fontSize:size*0.36,fontWeight:800,color:"#fff",flexShrink:0,...style}}>
      {initials}
    </div>
  );
}

function UserRow({u,onMessage,onUnfollow,showUnfollow,navigate}){
  const {initials,color}=initialsAvatar(u.username||u.name,u._id);
  return(
    <div style={{display:"flex",alignItems:"center",gap:9,padding:"8px 10px",borderRadius:11,background:"rgba(255,255,255,0.04)",border:"1px solid rgba(255,255,255,0.07)",marginBottom:5,transition:"background 0.15s"}} onMouseEnter={e=>e.currentTarget.style.background="rgba(255,255,255,0.08)"} onMouseLeave={e=>e.currentTarget.style.background="rgba(255,255,255,0.04)"}>
      <Avatar src={u.profilePic||u.profilePicture||null} name={u.username||u.name} userId={u._id} size={32} style={{border:"1.5px solid rgba(99,102,241,0.3)",cursor:"pointer"}}/>
      <div style={{flex:1,minWidth:0,cursor:"pointer"}} onClick={()=>navigate(`/profile/${u._id}`)}>
        <div style={{fontSize:12,fontWeight:700,color:"#fff",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{u.username||u.name||"User"}</div>
        <div style={{fontSize:9,color:"rgba(255,255,255,0.28)"}}>{u.email||""}</div>
      </div>
      <button onClick={()=>onMessage(u)} style={{display:"flex",alignItems:"center",gap:5,padding:"5px 10px",borderRadius:100,background:"rgba(99,102,241,0.15)",border:"1px solid rgba(99,102,241,0.3)",color:"#a5b4fc",fontSize:10,fontWeight:700,cursor:"pointer",fontFamily:"inherit",transition:"all 0.18s",flexShrink:0}} onMouseEnter={e=>{e.currentTarget.style.background="rgba(99,102,241,0.28)";e.currentTarget.style.color="#fff";}} onMouseLeave={e=>{e.currentTarget.style.background="rgba(99,102,241,0.15)";e.currentTarget.style.color="#a5b4fc";}}>
        {Icons.msg} Msg
      </button>
      {showUnfollow&&(
        <button onClick={()=>onUnfollow(u._id)} style={{padding:"5px 9px",borderRadius:100,background:"rgba(255,255,255,0.05)",border:"1px solid rgba(255,255,255,0.1)",color:"rgba(255,255,255,0.4)",fontSize:10,fontWeight:700,cursor:"pointer",fontFamily:"inherit",transition:"all 0.18s",flexShrink:0,marginLeft:3}} onMouseEnter={e=>{e.currentTarget.style.background="rgba(239,68,68,0.14)";e.currentTarget.style.borderColor="rgba(239,68,68,0.3)";e.currentTarget.style.color="#fca5a5";}} onMouseLeave={e=>{e.currentTarget.style.background="rgba(255,255,255,0.05)";e.currentTarget.style.borderColor="rgba(255,255,255,0.1)";e.currentTarget.style.color="rgba(255,255,255,0.4)";}}>
          Unfollow
        </button>
      )}
    </div>
  );
}

function StatCard({icon,label,value,color,active,onClick,children}){
  return(
    <div style={{position:"relative",marginBottom:8}}>
      <div onClick={onClick} style={{display:"flex",alignItems:"center",gap:12,padding:"12px 14px",borderRadius:14,cursor:"pointer",background:active?"rgba(99,102,241,0.14)":"rgba(255,255,255,0.05)",border:active?"1px solid rgba(99,102,241,0.35)":"1px solid rgba(255,255,255,0.09)",transition:"all 0.2s",boxShadow:active?"0 0 20px rgba(99,102,241,0.18)":"none"}} onMouseEnter={e=>{if(!active){e.currentTarget.style.background="rgba(255,255,255,0.08)";e.currentTarget.style.borderColor="rgba(255,255,255,0.15)";}}} onMouseLeave={e=>{if(!active){e.currentTarget.style.background="rgba(255,255,255,0.05)";e.currentTarget.style.borderColor="rgba(255,255,255,0.09)";}}} >
        <div style={{width:36,height:36,borderRadius:11,background:active?"rgba(99,102,241,0.22)":"rgba(255,255,255,0.07)",border:active?"1px solid rgba(99,102,241,0.4)":"1px solid rgba(255,255,255,0.1)",display:"flex",alignItems:"center",justifyContent:"center",color:active?"#a5b4fc":color,flexShrink:0}}>{icon}</div>
        <div style={{flex:1,minWidth:0}}>
          <div style={{fontSize:17,fontWeight:900,color:active?"#a5b4fc":color,letterSpacing:"-0.03em"}}>{value}</div>
          <div style={{fontSize:9,color:"rgba(255,255,255,0.35)",fontWeight:600,textTransform:"uppercase",letterSpacing:"0.07em",marginTop:1}}>{label}</div>
        </div>
        <div style={{color:"rgba(255,255,255,0.25)",transition:"transform 0.2s",transform:active?"rotate(180deg)":"rotate(0deg)"}}>{Icons.chevron}</div>
      </div>
      {active&&(
        <div style={{position:"absolute",top:"calc(100% + 8px)",left:0,right:0,zIndex:100,background:"rgba(8,12,28,0.97)",backdropFilter:"blur(32px)",WebkitBackdropFilter:"blur(32px)",border:"1px solid rgba(99,102,241,0.25)",borderRadius:16,boxShadow:"0 20px 60px rgba(0,0,0,0.7)",animation:"popDown 0.22s cubic-bezier(0.16,1,0.3,1)",overflow:"hidden"}}>
          <div style={{padding:"11px 13px 8px",borderBottom:"1px solid rgba(255,255,255,0.07)",display:"flex",alignItems:"center",justifyContent:"space-between"}}>
            <span style={{fontSize:11,fontWeight:800,color:"#fff"}}>{label}</span>
            <span style={{fontSize:13,fontWeight:900,color:"#a5b4fc"}}>{value}</span>
          </div>
          <div style={{maxHeight:260,overflowY:"auto",padding:"8px"}}>{children}</div>
        </div>
      )}
    </div>
  );
}

function Slider({items,start,type,onClose}){
  const [idx,setIdx]=useState(start||0);
  const [anim,setAnim]=useState(false);
  const go=useCallback(d=>{if(anim)return;const n=d==="n"?idx+1:idx-1;if(n<0||n>=items.length)return;setAnim(true);setTimeout(()=>{setIdx(n);setAnim(false);},260);},[idx,items.length,anim]);
  useEffect(()=>{const h=e=>{if(e.key==="ArrowRight")go("n");if(e.key==="ArrowLeft")go("p");if(e.key==="Escape")onClose();};window.addEventListener("keydown",h);return()=>window.removeEventListener("keydown",h);},[go,onClose]);
  const post=items[idx],url=murl(post),isVid=type==="reel"||type==="vlog";
  const accent=type==="reel"?"#f472b6":type==="vlog"?"#34d399":"#818cf8";
  return(
    <div onClick={onClose} style={{position:"fixed",inset:0,zIndex:9999,background:"rgba(0,0,0,0.94)",backdropFilter:"blur(40px)",display:"flex",alignItems:"center",justifyContent:"center",padding:20}}>
      <div onClick={e=>e.stopPropagation()} style={{width:"100%",maxWidth:type==="reel"?360:660,borderRadius:24,background:"#0a0a14",border:"1px solid rgba(255,255,255,0.1)",boxShadow:"0 60px 200px rgba(0,0,0,1)",overflow:"hidden",opacity:anim?0:1,transition:"opacity 0.26s ease"}}>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"13px 16px 0"}}>
          <span style={{fontSize:9,fontWeight:800,letterSpacing:"0.1em",textTransform:"uppercase",padding:"2px 9px",borderRadius:100,background:`${accent}20`,color:accent,border:`1px solid ${accent}40`}}>{type}</span>
          <div style={{display:"flex",alignItems:"center",gap:10}}><span style={{fontSize:10,color:"rgba(255,255,255,0.3)"}}>{idx+1}/{items.length}</span><button onClick={onClose} style={{width:26,height:26,borderRadius:"50%",background:"rgba(255,255,255,0.07)",border:"none",color:"rgba(255,255,255,0.5)",cursor:"pointer",fontSize:12,display:"flex",alignItems:"center",justifyContent:"center"}}>✕</button></div>
        </div>
        <div style={{margin:"10px 0 0",position:"relative",aspectRatio:type==="reel"?"9/16":type==="vlog"?"16/9":"1/1",maxHeight:type==="reel"?"72vh":"52vh",overflow:"hidden"}}>
          {url?isVid?<video src={url} controls autoPlay muted style={{width:"100%",height:"100%",objectFit:"cover",display:"block"}}/>:<img src={url} alt="" style={{width:"100%",height:"100%",objectFit:"cover",display:"block"}}/>:<div style={{width:"100%",height:"100%",background:"rgba(255,255,255,0.02)",display:"flex",alignItems:"center",justifyContent:"center",color:"rgba(255,255,255,0.2)",fontSize:13}}>No media</div>}
          <div style={{position:"absolute",bottom:0,left:0,right:0,height:"30%",background:"linear-gradient(to top,rgba(0,0,0,0.8),transparent)",pointerEvents:"none"}}/>
        </div>
        {post?.caption&&<div style={{padding:"10px 16px 14px"}}><p style={{fontSize:13,color:"rgba(255,255,255,0.7)",margin:"0 0 4px",lineHeight:1.5}}>{post.caption}</p><span style={{fontSize:10,color:"rgba(255,255,255,0.3)"}}>+ {post.likes?.length||0} likes</span></div>}
      </div>
      {idx>0&&<button onClick={e=>{e.stopPropagation();go("p");}} style={{position:"fixed",left:16,top:"50%",transform:"translateY(-50%)",width:42,height:42,borderRadius:"50%",background:"rgba(255,255,255,0.1)",backdropFilter:"blur(12px)",border:"1px solid rgba(255,255,255,0.15)",color:"#fff",cursor:"pointer",fontSize:20,display:"flex",alignItems:"center",justifyContent:"center",zIndex:10000}}>‹</button>}
      {idx<items.length-1&&<button onClick={e=>{e.stopPropagation();go("n");}} style={{position:"fixed",right:16,top:"50%",transform:"translateY(-50%)",width:42,height:42,borderRadius:"50%",background:"rgba(255,255,255,0.1)",backdropFilter:"blur(12px)",border:"1px solid rgba(255,255,255,0.15)",color:"#fff",cursor:"pointer",fontSize:20,display:"flex",alignItems:"center",justifyContent:"center",zIndex:10000}}>›</button>}
      {items.length>1&&<div style={{position:"fixed",bottom:20,left:"50%",transform:"translateX(-50%)",display:"flex",gap:5,zIndex:10000}}>{items.map((_,k)=><div key={k} onClick={e=>{e.stopPropagation();setIdx(k);}} style={{height:4,width:k===idx?18:4,borderRadius:100,background:k===idx?accent:"rgba(255,255,255,0.2)",cursor:"pointer",transition:"all 0.3s"}}/>)}</div>}
    </div>
  );
}

export default function Profile(){
  const {id}=useParams();
  const navigate=useNavigate();
  const {user:authUser, updateUser:updateAuthUser}=useAuth()||{};

  const authId    = authUser?._id || authUser?.id;
  const profileId = id || authId;
  const isOwn     = !id || id === authId;

  const [user,setUser]               = useState(null);
  const [posts,setPosts]             = useState([]);
  const [loading,setLoading]         = useState(true);
  const [slider,setSlider]           = useState(null);
  const [openPanel,setOpenPanel]     = useState(null);
  const [followerUsers,setFollowerUsers] = useState([]);
  const [followingUsers,setFollowingUsers] = useState([]);
  const [allUsers,setAllUsers]       = useState([]);
  const [imgHovered,setImgHovered]   = useState(false);
  const [uploadPreview,setUploadPreview] = useState(null); // base64 preview while uploading
  const fileInputRef = useRef(null);
  const panelRef     = useRef(null);

  // Liked songs — keyed per user in localStorage
  const [likedSongs,setLikedSongs] = useState([]);
  useEffect(()=>{
    if(!profileId) return;
    try{
      const stored = localStorage.getItem(`zynk_liked_songs_${profileId}`);
      setLikedSongs(stored ? JSON.parse(stored) : []);
    }catch{ setLikedSongs([]); }
  },[profileId]);

  useEffect(()=>{
    const h=e=>{if(panelRef.current&&!panelRef.current.contains(e.target))setOpenPanel(null);};
    document.addEventListener("mousedown",h);
    return()=>document.removeEventListener("mousedown",h);
  },[]);

  // Fetch real data — always from backend, no fake defaults
  useEffect(()=>{
    if(!profileId) return;
    (async()=>{
      setLoading(true);
      setUser(null);
      setPosts([]);
      setOpenPanel(null);
      setUploadPreview(null);
      try{
        const [ur,pr,users] = await Promise.all([
          getUserRequest(profileId),
          getPostsRequest({ userId: profileId }),
          getAllUsers()
        ]);
        const ud = ur.data || ur;
        setUser({ followers:[], following:[], bio:"", profilePic:"", ...ud });
        setPosts(pr.data?.posts || pr.data || []);
        setAllUsers(Array.isArray(users) ? users : []);
      }catch(err){
        console.error("Profile load error:", err);
        setUser({ followers:[], following:[], bio:"", profilePic:"", username:"Unknown" });
        setPosts([]);
      }finally{ setLoading(false); }
    })();
  },[profileId]);

  useEffect(()=>{
    if(!user||!allUsers.length) return;
    const fIds = Array.isArray(user.followers) ? user.followers.map(String) : [];
    const gIds = Array.isArray(user.following) ? user.following.map(String) : [];
    setFollowerUsers(allUsers.filter(u=>fIds.includes(String(u._id))));
    setFollowingUsers(allUsers.filter(u=>gIds.includes(String(u._id))));
  },[user,allUsers]);

  // Profile pic upload — multipart to backend
  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if(!file) return;

    // Show instant preview
    const reader = new FileReader();
    reader.onload = ev => setUploadPreview(ev.target.result);
    reader.readAsDataURL(file);

    try{
      const formData = new FormData();
      formData.append("profilePic", file);
      const token = localStorage.getItem("token");
      const res = await fetch(`http://localhost:5001/api/users/${profileId}`, {
        method:"PUT",
        headers:{ Authorization:`Bearer ${token}` },
        body: formData
      });
      const data = await res.json();
      const updated = data?.data || data;
      if(updated?.profilePic){
        // FIX: backend returns filename only — build full URL like PostCard does
        const rawPic = updated.profilePic;
        const fullPicUrl = rawPic.startsWith("http") ? rawPic : `${IMAGE_BASE_URL}/${rawPic}`;
        setUser(prev=>({ ...prev, profilePic: fullPicUrl }));
        setUploadPreview(null); // clear base64 preview, use real served URL
        // Sync to AuthContext + localStorage so nav avatar updates everywhere instantly
        if(updateAuthUser) updateAuthUser({ profilePic: fullPicUrl, profilePicture: fullPicUrl });
      }
    }catch(err){
      console.error("Profile pic upload error:", err);
      // Preview stays visible so user sees their pic even if upload failed
    }
  };

  const handleFollow = async targetId => {
    try{
      await followUser(targetId);
      const ur = await getUserRequest(profileId);
      setUser(prev=>({ ...prev, ...(ur.data||ur) }));
    }catch(err){ console.error("Follow error:", err); }
  };

  const handleMessage = u => navigate(`/chat?userId=${u._id}&userName=${encodeURIComponent(u.username||u.name||"")}`);
  const togglePanel   = key => setOpenPanel(prev => prev===key ? null : key);

  const myPosts    = posts.filter(p=>p.type==="post"||!p.type);
  const myReels    = posts.filter(p=>p.type==="reel");
  const myVlogs    = posts.filter(p=>p.type==="vlog");
  const totalLikes = posts.reduce((a,p)=>a+(p.likes?.length||0),0);

  const fc = Array.isArray(user?.followers) ? user.followers.length : (user?.followers||0);
  const fg = Array.isArray(user?.following) ? user.following.length : (user?.following||0);

  // Avatar priority: upload preview > backend profilePic > initials (never random external image)
  const avatarSrc = uploadPreview || user?.profilePic || user?.profilePicture || null;
  const name      = user?.name || user?.username || "ZYNK User";
  const handle    = user?.username || "user";
  const bio       = user?.bio || "";

  const isFollowing = Array.isArray(user?.followers) && user.followers.map(String).includes(String(authId));

  const NAV_LINKS = ["Home","Reels","Vlogs","Music","Discover","Messages","Settings","Explore","Trending","Upload"];

  if(loading) return(
    <div style={{minHeight:"100vh",background:"#0a0f1f",display:"flex",alignItems:"center",justifyContent:"center"}}>
      <AnimatedBg/>
      <div style={{position:"relative",zIndex:10,textAlign:"center"}}>
        <div style={{width:34,height:34,border:"3px solid rgba(99,102,241,0.15)",borderTop:"3px solid #6366f1",borderRadius:"50%",animation:"sp 0.8s linear infinite",margin:"0 auto 12px"}}/>
        <p style={{color:"rgba(255,255,255,0.3)",fontSize:12,fontWeight:600}}>Loading profile...</p>
      </div>
      <style>{`@keyframes sp{to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  return(
    <div style={{minHeight:"100vh",fontFamily:"'DM Sans','Sora',system-ui,sans-serif",color:"#fff",position:"relative",overflow:"hidden"}}>
      <AnimatedBg/>
      <div style={{position:"fixed",inset:0,zIndex:1,pointerEvents:"none",background:"radial-gradient(ellipse at center,transparent 40%,rgba(2,6,23,0.6) 100%)"}}/>

      <div style={{position:"relative",zIndex:10,minHeight:"100vh",display:"flex",flexDirection:"column",animation:"fadeUp 0.5s ease both"}}>

        {/* NAV */}
        <div style={{padding:"15px 28px",borderBottom:"1px solid rgba(255,255,255,0.06)",backdropFilter:"blur(24px)",WebkitBackdropFilter:"blur(24px)",background:"rgba(10,15,31,0.7)",display:"flex",alignItems:"center",justifyContent:"space-between",flexShrink:0}}>
          <div style={{display:"flex",alignItems:"center",gap:8,cursor:"pointer"}} onClick={()=>navigate("/home")}>
            <div style={{width:34,height:34,background:"linear-gradient(135deg,#6366f1,#8b5cf6)",borderRadius:10,display:"flex",alignItems:"center",justifyContent:"center",fontWeight:900,fontStyle:"italic",fontSize:16,color:"#fff",boxShadow:"0 0 20px rgba(99,102,241,0.55)"}}>Z</div>
            <span style={{fontSize:15,fontWeight:800,color:"rgba(255,255,255,0.9)",letterSpacing:"-0.03em"}}>YNK</span>
          </div>
          <nav style={{display:"flex",gap:0}}>
            {NAV_LINKS.map(n=>(
              <button key={n} onClick={()=>navigate("/"+n.toLowerCase())} style={{padding:"5px 10px",border:"none",background:"transparent",color:"rgba(255,255,255,0.3)",fontSize:11,fontWeight:500,cursor:"pointer",fontFamily:"inherit",transition:"color 0.2s",whiteSpace:"nowrap"}} onMouseEnter={e=>e.currentTarget.style.color="#fff"} onMouseLeave={e=>e.currentTarget.style.color="rgba(255,255,255,0.3)"}>{n}</button>
            ))}
          </nav>
          <div style={{display:"flex",alignItems:"center",gap:8}}>
            {isOwn&&<button onClick={()=>navigate("/upload")} style={{padding:"7px 18px",borderRadius:100,background:"rgba(99,102,241,0.14)",border:"1px solid rgba(99,102,241,0.3)",color:"#a5b4fc",fontSize:11,fontWeight:700,cursor:"pointer",fontFamily:"inherit",transition:"all 0.2s"}} onMouseEnter={e=>e.currentTarget.style.background="rgba(99,102,241,0.25)"} onMouseLeave={e=>e.currentTarget.style.background="rgba(99,102,241,0.14)"}>+ Create</button>}
            <div style={{cursor:"pointer"}} onClick={()=>navigate("/profile")}>
              <Avatar src={uploadPreview||authUser?.profilePic||null} name={authUser?.username||authUser?.name} userId={authId} size={30} style={{border:"2px solid rgba(99,102,241,0.5)"}}/>
            </div>
          </div>
        </div>

        {/* BODY */}
        <div style={{flex:1,display:"grid",gridTemplateColumns:"236px 1fr 216px",gap:0,padding:"22px 22px 80px 18px",alignItems:"start"}}>

          {/* LEFT */}
          <div style={{paddingRight:16,display:"flex",flexDirection:"column",gap:10}}>
            <div style={{marginBottom:6,paddingLeft:2}}>
              <h1 style={{fontSize:23,fontWeight:900,color:"#fff",margin:"0 0 2px",letterSpacing:"-0.04em",lineHeight:1.15}}>{name}</h1>
              <p style={{fontSize:11,color:"rgba(255,255,255,0.32)",margin:"0 0 6px",fontWeight:500}}>@{handle}</p>
              <p style={{fontSize:10.5,color:"rgba(255,255,255,0.32)",lineHeight:1.65,maxWidth:210}}>{bio||"No bio yet."}</p>
            </div>

            {/* Activity */}
            <GlassCard style={{padding:"14px"}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
                <span style={{fontSize:9,color:"rgba(255,255,255,0.45)",fontWeight:700,textTransform:"uppercase",letterSpacing:"0.09em"}}>Activity</span>
                <span style={{fontSize:8,padding:"2px 7px",borderRadius:100,background:"rgba(16,185,129,0.12)",color:"#6ee7b7",border:"1px solid rgba(16,185,129,0.22)",fontWeight:700}}>Live</span>
              </div>
              <div style={{fontSize:26,fontWeight:900,color:"#fff",letterSpacing:"-0.05em",lineHeight:1}}>{fnum(totalLikes)}</div>
              <div style={{fontSize:9,color:"rgba(255,255,255,0.35)",marginBottom:12,marginTop:2}}>Total Likes</div>
              {[{l:"Posts",v:myPosts.length,c:"linear-gradient(90deg,#818cf8,#6366f1)"},{l:"Reels",v:myReels.length,c:"linear-gradient(90deg,#f472b6,#ec4899)"},{l:"Vlogs",v:myVlogs.length,c:"linear-gradient(90deg,#34d399,#10b981)"}].map(s=>{
                const mx=Math.max(myPosts.length,myReels.length,myVlogs.length,1);
                return(
                  <div key={s.l} style={{marginBottom:7}}>
                    <div style={{display:"flex",justifyContent:"space-between",marginBottom:3}}><span style={{fontSize:9,color:"rgba(255,255,255,0.4)",fontWeight:600}}>{s.l}</span><span style={{fontSize:9,color:"rgba(255,255,255,0.6)",fontWeight:700}}>{s.v}</span></div>
                    <div style={{height:3,borderRadius:2,background:"rgba(255,255,255,0.08)"}}><div style={{height:"100%",borderRadius:2,background:s.c,width:`${Math.min(100,(s.v/mx)*100)}%`,transition:"width 0.7s cubic-bezier(0.16,1,0.3,1)"}}/></div>
                  </div>
                );
              })}
            </GlassCard>

            {/* Liked Songs box */}
            <GlassCard style={{padding:"14px"}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
                <span style={{fontSize:9,color:"rgba(255,255,255,0.45)",fontWeight:700,textTransform:"uppercase",letterSpacing:"0.09em"}}>Liked Songs</span>
                <span style={{color:"rgba(99,102,241,0.6)",cursor:"pointer",display:"flex"}} onClick={()=>navigate("/music")}>{Icons.music}</span>
              </div>
              {likedSongs.length===0
                ? <p style={{fontSize:10,color:"rgba(255,255,255,0.2)",margin:"4px 0 8px"}}>No liked songs yet</p>
                : likedSongs.slice(0,4).map((song,i)=>(
                    <div key={song.id||i} style={{display:"flex",alignItems:"center",gap:9,marginBottom:i<Math.min(likedSongs.length,4)-1?8:0}}>
                      <div style={{width:30,height:30,borderRadius:8,overflow:"hidden",flexShrink:0,background:"rgba(255,255,255,0.07)",border:"1px solid rgba(255,255,255,0.08)"}}>
                        {song.cover
                          ? <img src={song.cover} style={{width:"100%",height:"100%",objectFit:"cover"}} alt=""/>
                          : <div style={{width:"100%",height:"100%",display:"flex",alignItems:"center",justifyContent:"center",color:"rgba(255,255,255,0.3)"}}>{Icons.music}</div>
                        }
                      </div>
                      <div style={{flex:1,minWidth:0}}>
                        <div style={{fontSize:10,fontWeight:700,color:"rgba(255,255,255,0.7)",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{song.title||"Unknown"}</div>
                        <div style={{fontSize:8,color:"rgba(255,255,255,0.28)"}}>{song.artist||""}</div>
                      </div>
                    </div>
                  ))
              }
              {likedSongs.length>4&&<div style={{marginTop:8,fontSize:9,color:"rgba(99,102,241,0.6)",cursor:"pointer",textAlign:"center"}} onClick={()=>navigate("/music")}>+{likedSongs.length-4} more</div>}
              <div style={{marginTop:10,height:2,borderRadius:2,background:"rgba(255,255,255,0.06)"}}><div style={{height:"100%",width:`${Math.min(100,(likedSongs.length/10)*100)}%`,borderRadius:2,background:"linear-gradient(to right,#6366f1,#8b5cf6)",transition:"width 0.7s"}}/></div>
            </GlassCard>

            {/* Content */}
            <GlassCard style={{padding:"14px"}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:11}}>
                <span style={{fontSize:10,fontWeight:800,color:"rgba(255,255,255,0.6)"}}>Content</span>
                <span style={{fontSize:8,padding:"2px 8px",borderRadius:100,background:"rgba(99,102,241,0.14)",color:"#a5b4fc",border:"1px solid rgba(99,102,241,0.25)",fontWeight:700}}>Creator</span>
              </div>
              {[{label:"Posts",val:myPosts.length,color:"#818cf8",icon:Icons.imgpost,items:myPosts,type:"post"},{label:"Reels",val:myReels.length,color:"#f472b6",icon:Icons.reels,items:myReels,type:"reel"},{label:"Vlogs",val:myVlogs.length,color:"#34d399",icon:Icons.vlogs,items:myVlogs,type:"vlog"}].map((s,i)=>(
                <div key={s.label} onClick={()=>s.items.length>0&&setSlider({items:s.items,start:0,type:s.type})} style={{display:"flex",alignItems:"center",gap:9,padding:"7px 0",borderBottom:i<2?"1px solid rgba(255,255,255,0.05)":"none",cursor:s.items.length>0?"pointer":"default",transition:"all 0.18s"}} onMouseEnter={e=>{if(s.items.length>0)e.currentTarget.style.paddingLeft="4px";}} onMouseLeave={e=>{e.currentTarget.style.paddingLeft="0";}}>
                  <span style={{color:s.color,display:"flex"}}>{s.icon}</span>
                  <span style={{flex:1,fontSize:11,fontWeight:600,color:"rgba(255,255,255,0.52)"}}>{s.label}</span>
                  <span style={{fontSize:15,fontWeight:900,color:s.color,letterSpacing:"-0.03em"}}>{s.val}</span>
                  {s.items.length>0&&<span style={{color:"rgba(255,255,255,0.2)",display:"flex"}}>{Icons.chevronR}</span>}
                </div>
              ))}
              <div style={{marginTop:11,paddingTop:10,borderTop:"1px solid rgba(255,255,255,0.06)",display:"flex",alignItems:"center",gap:9}}>
                <Avatar src={avatarSrc} name={name} userId={profileId} size={26} style={{border:"2px solid rgba(99,102,241,0.4)"}}/>
                <div><div style={{fontSize:10,fontWeight:700,color:"rgba(255,255,255,0.65)"}}>{name}</div><div style={{fontSize:8,color:"rgba(255,255,255,0.25)"}}>ZYNK Creator · Member</div></div>
              </div>
            </GlassCard>
          </div>

          {/* CENTER */}
          <div style={{padding:"0 14px"}}>
            <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:14}}>
              <div style={{display:"flex",alignItems:"center",gap:6,background:"rgba(255,255,255,0.06)",border:"1px solid rgba(255,255,255,0.09)",borderRadius:100,padding:"5px 13px"}}>
                <span style={{display:"inline-block",animation:"pd 1.5s infinite"}}>{Icons.dot}</span>
                <span style={{fontSize:10,color:"rgba(255,255,255,0.45)",fontWeight:600}}>@{handle}</span>
              </div>
              <div style={{marginLeft:"auto",display:"flex",gap:6}}>
                {["◻","⊡"].map((ic,i)=>(
                  <button key={i} style={{width:28,height:28,borderRadius:8,background:"rgba(255,255,255,0.06)",border:"1px solid rgba(255,255,255,0.09)",color:"rgba(255,255,255,0.32)",fontSize:12,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",transition:"all 0.18s"}} onMouseEnter={e=>{e.currentTarget.style.background="rgba(255,255,255,0.12)";e.currentTarget.style.color="#fff";}} onMouseLeave={e=>{e.currentTarget.style.background="rgba(255,255,255,0.06)";e.currentTarget.style.color="rgba(255,255,255,0.32)";}}>
                    {ic}
                  </button>
                ))}
              </div>
            </div>

            <div style={{position:"relative",borderRadius:28,overflow:"hidden",display:"grid",gridTemplateColumns:"45% 55%",boxShadow:"0 40px 100px rgba(0,0,0,0.65),0 0 0 1px rgba(255,255,255,0.07),0 0 80px rgba(99,102,241,0.08)",minHeight:609,width:"100%",maxWidth:"900px",margin:"0 auto"}}>

              {/* Photo / initials panel */}
              <div style={{position:"relative",overflow:"hidden",cursor:isOwn?"pointer":"default"}}
                onMouseEnter={()=>isOwn&&setImgHovered(true)}
                onMouseLeave={()=>isOwn&&setImgHovered(false)}
                onClick={()=>isOwn&&fileInputRef.current?.click()}
              >
                {avatarSrc
                  ? <img src={avatarSrc} alt="profile" style={{width:"100%",height:"100%",objectFit:"cover",objectPosition:"center top",display:"block"}} onError={e=>{e.target.style.display="none";}}/>
                  : <div style={{width:"100%",height:"100%",background:initialsAvatar(name,profileId).color,display:"flex",alignItems:"center",justifyContent:"center",fontSize:80,fontWeight:900,color:"rgba(255,255,255,0.85)"}}>
                      {initialsAvatar(name,profileId).initials}
                    </div>
                }
                <div style={{position:"absolute",inset:0,background:"linear-gradient(135deg,rgba(99,102,241,0.1) 0%,transparent 42%)"}}/>
                {/* white bleed gradient removed — was overshadowing profile photo */}
                {isOwn&&(
                  <div style={{position:"absolute",inset:0,background:"rgba(0,0,0,0.55)",backdropFilter:"blur(2px)",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:10,opacity:imgHovered?1:0,transition:"opacity 0.25s ease"}}>
                    <div style={{width:52,height:52,borderRadius:"50%",background:"rgba(255,255,255,0.15)",border:"2px solid rgba(255,255,255,0.5)",display:"flex",alignItems:"center",justifyContent:"center",color:"#fff"}}>{Icons.camera}</div>
                    <span style={{fontSize:12,fontWeight:700,color:"#fff",letterSpacing:"0.03em"}}>Change Photo</span>
                    <span style={{fontSize:10,color:"rgba(255,255,255,0.5)"}}>Click to upload</span>
                  </div>
                )}
                <input ref={fileInputRef} type="file" accept="image/*" style={{display:"none"}} onChange={handleImageUpload}/>
              </div>

              {/* White info panel */}
              <div style={{background:"rgba(255,255,255,0.97)",padding:"24px",display:"flex",flexDirection:"column",justifyContent:"space-between"}}>
                <div style={{display:"flex",justifyContent:"flex-end",marginBottom:5}}><div style={{width:8,height:8,borderRadius:"50%",background:"#e5e7eb"}}/></div>

                <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:13,paddingBottom:12,borderBottom:"1px solid rgba(0,0,0,0.07)"}}>
                  <Avatar src={avatarSrc} name={name} userId={profileId} size={30} style={{border:"2px solid rgba(99,102,241,0.3)"}}/>
                  <div>
                    <div style={{fontSize:11,fontWeight:700,color:"#1a1a2e"}}>{name}</div>
                    <div style={{fontSize:9,color:"#a5b4fc",fontWeight:600}}>@{handle}</div>
                  </div>
                  <div style={{marginLeft:"auto",fontSize:8,padding:"2px 8px",borderRadius:100,background:"rgba(99,102,241,0.1)",color:"#6366f1",border:"1px solid rgba(99,102,241,0.2)",fontWeight:700}}>Creator</div>
                </div>

                <h2 style={{fontSize:21,fontWeight:900,color:"#0f0f1e",margin:"0 0 4px",letterSpacing:"-0.04em",lineHeight:1.1}}>{name}</h2>
                <p style={{fontSize:11,color:"#888",lineHeight:1.65,margin:"0 0 14px",maxWidth:240}}>{bio||"No bio yet."}</p>

                {/* Stats — clean SVG icons, no emojis */}
                <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:5,marginBottom:14,paddingBottom:13,borderBottom:"1px solid rgba(0,0,0,0.07)"}}>
                  {[
                    {icon:Icons.followers,label:"Followers",val:fnum(fc),    color:"#6366f1"},
                    {icon:Icons.following,label:"Following",val:fnum(fg),    color:"#ec4899"},
                    {icon:Icons.posts,    label:"Posts",    val:fnum(posts.length), color:"#10b981"},
                    {icon:Icons.likes,    label:"Likes",    val:fnum(totalLikes),   color:"#f59e0b"},
                  ].map(s=>(
                    <div key={s.label} style={{textAlign:"center",padding:"7px 3px",borderRadius:11,background:"rgba(0,0,0,0.025)",transition:"background 0.18s"}} onMouseEnter={e=>e.currentTarget.style.background="rgba(0,0,0,0.05)"} onMouseLeave={e=>e.currentTarget.style.background="rgba(0,0,0,0.025)"}>
                      <div style={{display:"flex",justifyContent:"center",color:s.color,marginBottom:3}}>{s.icon}</div>
                      <div style={{fontSize:15,fontWeight:900,color:s.color,letterSpacing:"-0.04em"}}>{s.val}</div>
                      <div style={{fontSize:7,color:"#bbb",textTransform:"uppercase",letterSpacing:"0.06em",fontWeight:700}}>{s.label}</div>
                    </div>
                  ))}
                </div>

                <div style={{marginBottom:16}}>
                  <div style={{fontSize:8,fontWeight:700,color:"#bbb",textTransform:"uppercase",letterSpacing:"0.1em",marginBottom:8}}>Content</div>
                  {[
                    {label:"Posts",count:myPosts.length,color:"#6366f1",bg:"rgba(99,102,241,0.07)",border:"rgba(99,102,241,0.18)",items:myPosts,type:"post"},
                    {label:"Reels",count:myReels.length,color:"#ec4899",bg:"rgba(236,72,153,0.07)",border:"rgba(236,72,153,0.18)",items:myReels,type:"reel"},
                    {label:"Vlogs",count:myVlogs.length,color:"#10b981",bg:"rgba(16,185,129,0.07)",border:"rgba(16,185,129,0.18)",items:myVlogs,type:"vlog"},
                  ].map(c=>(
                    <div key={c.label} onClick={()=>c.items.length>0&&setSlider({items:c.items,start:0,type:c.type})} style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"7px 11px",borderRadius:10,background:c.bg,border:`1px solid ${c.border}`,marginBottom:5,cursor:c.items.length>0?"pointer":"default",transition:"all 0.2s"}} onMouseEnter={e=>{if(c.items.length>0){e.currentTarget.style.transform="translateX(4px)";e.currentTarget.style.boxShadow=`0 0 12px ${c.border}`;} }} onMouseLeave={e=>{e.currentTarget.style.transform="translateX(0)";e.currentTarget.style.boxShadow="none";}}>
                      <span style={{fontSize:11,fontWeight:700,color:"#1a1a2e"}}>{c.label}</span>
                      <span style={{fontSize:15,fontWeight:900,color:c.color,letterSpacing:"-0.03em"}}>{c.count}</span>
                    </div>
                  ))}
                </div>

                {isOwn
                  ? <button onClick={()=>navigate("/upload")} style={{width:"100%",padding:"12px",borderRadius:13,background:"#0f0f1e",border:"none",color:"#fff",fontSize:12,fontWeight:800,cursor:"pointer",fontFamily:"inherit",marginTop:"auto",transition:"all 0.22s"}} onMouseEnter={e=>{e.currentTarget.style.background="#1e1b4b";e.currentTarget.style.boxShadow="0 4px 20px rgba(99,102,241,0.3)";}} onMouseLeave={e=>{e.currentTarget.style.background="#0f0f1e";e.currentTarget.style.boxShadow="none";}}>+ Create New Post</button>
                  : <div style={{display:"flex",gap:7,marginTop:"auto"}}>
                      <button onClick={async()=>{try{await handleFollow(profileId);}catch{}}}
                        style={{flex:1,padding:"12px",borderRadius:13,background:isFollowing?"rgba(99,102,241,0.15)":"#0f0f1e",border:isFollowing?"1px solid rgba(99,102,241,0.4)":"none",color:isFollowing?"#a5b4fc":"#fff",fontSize:12,fontWeight:800,cursor:"pointer",fontFamily:"inherit",transition:"all 0.22s"}}
                        onMouseEnter={e=>e.currentTarget.style.opacity="0.8"}
                        onMouseLeave={e=>e.currentTarget.style.opacity="1"}
                      >{isFollowing?"Following":"Follow"}</button>
                      <button onClick={()=>handleMessage({_id:profileId,username:handle})} style={{padding:"12px 16px",borderRadius:13,background:"#f3f4f6",border:"none",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",color:"#333"}}>
                        {Icons.msg}
                      </button>
                    </div>
                }
              </div>
            </div>
          </div>

          {/* RIGHT */}
          <div ref={panelRef} style={{paddingLeft:14,borderLeft:"1px solid rgba(255,255,255,0.06)"}}>
            <div style={{marginBottom:16}}>
              <div style={{fontSize:11,fontWeight:800,color:"#f59e0b",letterSpacing:"-0.01em",marginBottom:2}}>Profile Overview</div>
              <div style={{fontSize:9,color:"rgba(255,255,255,0.22)",letterSpacing:"0.05em"}}>@{handle}</div>
            </div>

            <StatCard icon={Icons.followers} label="Followers" value={fnum(fc)} color="#a5b4fc" active={openPanel==="followers"} onClick={()=>togglePanel("followers")}>
              {followerUsers.length===0
                ?<p style={{fontSize:11,color:"rgba(255,255,255,0.3)",textAlign:"center",padding:"14px 0"}}>No followers yet</p>
                :followerUsers.map(u=><UserRow key={u._id} u={u} navigate={navigate} onMessage={handleMessage} onUnfollow={()=>{}} showUnfollow={false}/>)
              }
            </StatCard>

            <StatCard icon={Icons.following} label="Following" value={fnum(fg)} color="#f9a8d4" active={openPanel==="following"} onClick={()=>togglePanel("following")}>
              {followingUsers.length===0
                ?<p style={{fontSize:11,color:"rgba(255,255,255,0.3)",textAlign:"center",padding:"14px 0"}}>Not following anyone yet</p>
                :followingUsers.map(u=><UserRow key={u._id} u={u} navigate={navigate} onMessage={handleMessage} onUnfollow={handleFollow} showUnfollow={isOwn}/>)
              }
            </StatCard>

            <StatCard icon={Icons.likes} label="Total Likes" value={fnum(totalLikes)} color="#fcd34d" active={openPanel==="likes"} onClick={()=>togglePanel("likes")}>
              <div style={{padding:"6px 4px"}}>
                <div style={{fontSize:30,fontWeight:900,color:"#fcd34d",textAlign:"center",letterSpacing:"-0.05em",marginBottom:3}}>{fnum(totalLikes)}</div>
                <div style={{fontSize:10,color:"rgba(255,255,255,0.32)",textAlign:"center",marginBottom:12}}>across all content</div>
                {[{label:"Posts",val:myPosts.reduce((a,p)=>a+(p.likes?.length||0),0),color:"#818cf8"},{label:"Reels",val:myReels.reduce((a,p)=>a+(p.likes?.length||0),0),color:"#f472b6"},{label:"Vlogs",val:myVlogs.reduce((a,p)=>a+(p.likes?.length||0),0),color:"#34d399"}].map(s=>(
                  <div key={s.label} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"7px 10px",borderRadius:10,background:"rgba(255,255,255,0.04)",marginBottom:5}}>
                    <span style={{fontSize:11,color:"rgba(255,255,255,0.5)",fontWeight:600}}>{s.label}</span>
                    <span style={{fontSize:13,fontWeight:800,color:s.color}}>{s.val}</span>
                  </div>
                ))}
              </div>
            </StatCard>

            <div style={{height:1,background:"rgba(255,255,255,0.06)",margin:"12px 0 14px"}}/>
            <button onClick={()=>navigate("/settings")} style={{width:"100%",marginBottom:8,padding:"10px",borderRadius:100,background:"linear-gradient(135deg,#f59e0b,#f97316)",border:"none",color:"#fff",fontSize:11,fontWeight:800,cursor:"pointer",fontFamily:"inherit",boxShadow:"0 4px 18px rgba(245,158,11,0.38)",transition:"all 0.22s",display:"flex",alignItems:"center",justifyContent:"center",gap:7}} onMouseEnter={e=>{e.currentTarget.style.transform="scale(1.03)";}} onMouseLeave={e=>{e.currentTarget.style.transform="scale(1)";}}>
              {Icons.settings} Settings
            </button>
            <div style={{textAlign:"center"}}><span style={{fontSize:10,color:"#22d3ee",cursor:"pointer",fontWeight:600}} onClick={()=>navigate("/chat")} onMouseEnter={e=>e.currentTarget.style.opacity="0.7"} onMouseLeave={e=>e.currentTarget.style.opacity="1"}>Open Messages →</span></div>
          </div>
        </div>

        {/* FLOATING DOCK */}
        <div style={{position:"fixed",bottom:36,left:"50%",transform:"translateX(-50%)",zIndex:200}}>
          <div style={{display:"flex",alignItems:"center",gap:6,background:"rgba(10,15,31,0.82)",backdropFilter:"blur(32px)",WebkitBackdropFilter:"blur(32px)",border:"1px solid rgba(255,255,255,0.1)",borderTop:"1px solid rgba(255,255,255,0.16)",borderRadius:100,padding:"8px 10px",boxShadow:"0 20px 60px rgba(0,0,0,0.6),0 0 0 1px rgba(99,102,241,0.12)"}}>
            {isOwn&&<button onClick={()=>navigate("/upload")} style={{display:"flex",alignItems:"center",gap:7,padding:"9px 18px",borderRadius:100,background:"linear-gradient(135deg,#6366f1,#8b5cf6)",border:"none",color:"#fff",fontSize:12,fontWeight:800,cursor:"pointer",fontFamily:"inherit",boxShadow:"0 4px 14px rgba(99,102,241,0.45)",transition:"all 0.22s",whiteSpace:"nowrap"}} onMouseEnter={e=>{e.currentTarget.style.transform="scale(1.05)";}} onMouseLeave={e=>{e.currentTarget.style.transform="scale(1)";}}>
              {Icons.plus} New Post
            </button>}
            <div style={{width:1,height:28,background:"rgba(255,255,255,0.1)",margin:"0 2px"}}/>
            {isOwn&&<button onClick={()=>navigate("/settings")} style={{display:"flex",alignItems:"center",gap:6,padding:"9px 16px",borderRadius:100,background:"rgba(255,255,255,0.07)",border:"1px solid rgba(255,255,255,0.1)",color:"rgba(255,255,255,0.7)",fontSize:12,fontWeight:700,cursor:"pointer",fontFamily:"inherit",transition:"all 0.22s",whiteSpace:"nowrap"}} onMouseEnter={e=>{e.currentTarget.style.background="rgba(255,255,255,0.13)";e.currentTarget.style.color="#fff";}} onMouseLeave={e=>{e.currentTarget.style.background="rgba(255,255,255,0.07)";e.currentTarget.style.color="rgba(255,255,255,0.7)";}}>
              {Icons.edit} Edit Profile
            </button>}
            <button onClick={()=>navigator.clipboard?.writeText(window.location.href)} style={{display:"flex",alignItems:"center",gap:6,padding:"9px 16px",borderRadius:100,background:"rgba(255,255,255,0.07)",border:"1px solid rgba(255,255,255,0.1)",color:"rgba(255,255,255,0.7)",fontSize:12,fontWeight:700,cursor:"pointer",fontFamily:"inherit",transition:"all 0.22s",whiteSpace:"nowrap"}} onMouseEnter={e=>{e.currentTarget.style.background="rgba(255,255,255,0.13)";e.currentTarget.style.color="#fff";}} onMouseLeave={e=>{e.currentTarget.style.background="rgba(255,255,255,0.07)";e.currentTarget.style.color="rgba(255,255,255,0.7)";}}>
              {Icons.share} Share
            </button>
            <div style={{width:1,height:28,background:"rgba(255,255,255,0.1)",margin:"0 2px"}}/>
            <div style={{cursor:"pointer",transition:"transform 0.2s"}} onClick={()=>navigate("/profile")} onMouseEnter={e=>e.currentTarget.style.transform="scale(1.1)"} onMouseLeave={e=>e.currentTarget.style.transform="scale(1)"}>
              <Avatar src={uploadPreview||authUser?.profilePic||null} name={authUser?.username||authUser?.name} userId={authId} size={32} style={{border:"2px solid rgba(99,102,241,0.5)"}}/>
            </div>
          </div>
        </div>
      </div>

      {slider&&<Slider items={slider.items} start={slider.start} type={slider.type} onClose={()=>setSlider(null)}/>}

      <style>{`
        @keyframes fadeUp  {from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}
        @keyframes popDown {from{opacity:0;transform:translateY(-8px) scaleY(0.95)}to{opacity:1;transform:translateY(0) scaleY(1)}}
        @keyframes pd      {0%,100%{opacity:1;transform:scale(1)}50%{opacity:0.4;transform:scale(0.8)}}
        @keyframes sp      {to{transform:rotate(360deg)}}
        *{box-sizing:border-box}
        ::-webkit-scrollbar{display:none}
      `}</style>
    </div>
  );
}