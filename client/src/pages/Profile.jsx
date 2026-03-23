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

/* ── Animated background ── */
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

/* ── GlassCard ── */
function GlassCard({children,style={},onClick,hover=true}){
  const [hovered,setHovered]=useState(false);
  return(
    <div onClick={onClick} onMouseEnter={()=>hover&&setHovered(true)} onMouseLeave={()=>setHovered(false)}
      style={{borderRadius:18,background:hovered?"rgba(255,255,255,0.10)":"rgba(255,255,255,0.07)",backdropFilter:"blur(32px)",WebkitBackdropFilter:"blur(32px)",border:hovered?"1px solid rgba(99,102,241,0.3)":"1px solid rgba(255,255,255,0.12)",borderTop:"1px solid rgba(255,255,255,0.20)",boxShadow:hovered?"0 12px 40px rgba(0,0,0,0.32),0 0 0 1px rgba(99,102,241,0.12),inset 0 1px 0 rgba(255,255,255,0.18)":"0 8px 28px rgba(0,0,0,0.22),inset 0 1px 0 rgba(255,255,255,0.14)",transform:hovered?"translateY(-2px) scale(1.01)":"translateY(0) scale(1)",transition:"all 0.28s cubic-bezier(0.16,1,0.3,1)",cursor:onClick?"pointer":"default",...style}}>
      {children}
    </div>
  );
}

/* ── User row inside popup ── */
function UserRow({u,onMessage,onUnfollow,showUnfollow,navigate}){
  const av=u.profilePic||u.profilePicture||`https://i.pravatar.cc/40?u=${u._id}`;
  return(
    <div style={{display:"flex",alignItems:"center",gap:9,padding:"8px 10px",borderRadius:11,background:"rgba(255,255,255,0.04)",border:"1px solid rgba(255,255,255,0.07)",marginBottom:5,transition:"background 0.15s"}} onMouseEnter={e=>e.currentTarget.style.background="rgba(255,255,255,0.08)"} onMouseLeave={e=>e.currentTarget.style.background="rgba(255,255,255,0.04)"}>
      <img src={av} alt="" style={{width:32,height:32,borderRadius:"50%",objectFit:"cover",border:"1.5px solid rgba(99,102,241,0.3)",flexShrink:0,cursor:"pointer"}} onClick={()=>navigate(`/profile/${u._id}`)}/>
      <div style={{flex:1,minWidth:0}}>
        <div style={{fontSize:12,fontWeight:700,color:"#fff",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",cursor:"pointer"}} onClick={()=>navigate(`/profile/${u._id}`)}>{u.username||u.name||"User"}</div>
        <div style={{fontSize:9,color:"rgba(255,255,255,0.28)"}}>{u.email||""}</div>
      </div>
      {/* Message button */}
      <button onClick={()=>onMessage(u)} style={{display:"flex",alignItems:"center",gap:5,padding:"5px 10px",borderRadius:100,background:"rgba(99,102,241,0.15)",border:"1px solid rgba(99,102,241,0.3)",color:"#a5b4fc",fontSize:10,fontWeight:700,cursor:"pointer",fontFamily:"inherit",transition:"all 0.18s",flexShrink:0}} onMouseEnter={e=>{e.currentTarget.style.background="rgba(99,102,241,0.28)";e.currentTarget.style.color="#fff";}} onMouseLeave={e=>{e.currentTarget.style.background="rgba(99,102,241,0.15)";e.currentTarget.style.color="#a5b4fc";}}>
        <svg width="11" height="11" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"/></svg>
        Msg
      </button>
      {showUnfollow&&(
        <button onClick={()=>onUnfollow(u._id)} style={{padding:"5px 9px",borderRadius:100,background:"rgba(255,255,255,0.05)",border:"1px solid rgba(255,255,255,0.1)",color:"rgba(255,255,255,0.4)",fontSize:10,fontWeight:700,cursor:"pointer",fontFamily:"inherit",transition:"all 0.18s",flexShrink:0,marginLeft:3}} onMouseEnter={e=>{e.currentTarget.style.background="rgba(239,68,68,0.14)";e.currentTarget.style.borderColor="rgba(239,68,68,0.3)";e.currentTarget.style.color="#fca5a5";}} onMouseLeave={e=>{e.currentTarget.style.background="rgba(255,255,255,0.05)";e.currentTarget.style.borderColor="rgba(255,255,255,0.1)";e.currentTarget.style.color="rgba(255,255,255,0.4)";}}>
          Unfollow
        </button>
      )}
    </div>
  );
}

/* ── Stat card that opens a popup below itself ── */
function StatCard({icon,label,value,color,active,onClick,children}){
  return(
    <div style={{position:"relative",marginBottom:8}}>
      <div onClick={onClick} style={{display:"flex",alignItems:"center",gap:12,padding:"12px 14px",borderRadius:14,cursor:"pointer",background:active?"rgba(99,102,241,0.14)":"rgba(255,255,255,0.05)",border:active?"1px solid rgba(99,102,241,0.35)":"1px solid rgba(255,255,255,0.09)",transition:"all 0.2s",boxShadow:active?"0 0 20px rgba(99,102,241,0.18)":"none"}} onMouseEnter={e=>{if(!active){e.currentTarget.style.background="rgba(255,255,255,0.08)";e.currentTarget.style.borderColor="rgba(255,255,255,0.15)";}}} onMouseLeave={e=>{if(!active){e.currentTarget.style.background="rgba(255,255,255,0.05)";e.currentTarget.style.borderColor="rgba(255,255,255,0.09)";}}} >
        <div style={{width:36,height:36,borderRadius:11,background:active?"rgba(99,102,241,0.22)":"rgba(255,255,255,0.07)",border:active?"1px solid rgba(99,102,241,0.4)":"1px solid rgba(255,255,255,0.1)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:16,flexShrink:0,boxShadow:active?"0 0 14px rgba(99,102,241,0.3)":"none"}}>{icon}</div>
        <div style={{flex:1,minWidth:0}}>
          <div style={{fontSize:17,fontWeight:900,color:active?"#a5b4fc":color,letterSpacing:"-0.03em"}}>{value}</div>
          <div style={{fontSize:9,color:"rgba(255,255,255,0.35)",fontWeight:600,textTransform:"uppercase",letterSpacing:"0.07em",marginTop:1}}>{label}</div>
        </div>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth="2" strokeLinecap="round" style={{transition:"transform 0.2s",transform:active?"rotate(180deg)":"rotate(0deg)",flexShrink:0}}><path d="M6 9l6 6 6-6"/></svg>
      </div>

      {/* Animated popup panel */}
      {active&&(
        <div style={{position:"absolute",top:"calc(100% + 8px)",left:0,right:0,zIndex:100,background:"rgba(8,12,28,0.97)",backdropFilter:"blur(32px)",WebkitBackdropFilter:"blur(32px)",border:"1px solid rgba(99,102,241,0.25)",borderRadius:16,boxShadow:"0 20px 60px rgba(0,0,0,0.7),0 0 0 1px rgba(99,102,241,0.1)",animation:"popDown 0.22s cubic-bezier(0.16,1,0.3,1)",overflow:"hidden"}}>
          <div style={{padding:"11px 13px 8px",borderBottom:"1px solid rgba(255,255,255,0.07)",display:"flex",alignItems:"center",justifyContent:"space-between"}}>
            <span style={{fontSize:11,fontWeight:800,color:"#fff",letterSpacing:"-0.01em"}}>{label}</span>
            <span style={{fontSize:13,fontWeight:900,color:"#a5b4fc"}}>{value}</span>
          </div>
          <div style={{maxHeight:260,overflowY:"auto",padding:"8px 8px 8px"}}>
            {children}
          </div>
        </div>
      )}
    </div>
  );
}

/* ── Slider ── */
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
        {post?.caption&&<div style={{padding:"10px 16px 14px"}}><p style={{fontSize:13,color:"rgba(255,255,255,0.7)",margin:"0 0 4px",lineHeight:1.5}}>{post.caption}</p><span style={{fontSize:10,color:"rgba(255,255,255,0.3)"}}>♥ {post.likes?.length||0}</span></div>}
      </div>
      {idx>0&&<button onClick={e=>{e.stopPropagation();go("p");}} style={{position:"fixed",left:16,top:"50%",transform:"translateY(-50%)",width:42,height:42,borderRadius:"50%",background:"rgba(255,255,255,0.1)",backdropFilter:"blur(12px)",border:"1px solid rgba(255,255,255,0.15)",color:"#fff",cursor:"pointer",fontSize:20,display:"flex",alignItems:"center",justifyContent:"center",zIndex:10000}}>‹</button>}
      {idx<items.length-1&&<button onClick={e=>{e.stopPropagation();go("n");}} style={{position:"fixed",right:16,top:"50%",transform:"translateY(-50%)",width:42,height:42,borderRadius:"50%",background:"rgba(255,255,255,0.1)",backdropFilter:"blur(12px)",border:"1px solid rgba(255,255,255,0.15)",color:"#fff",cursor:"pointer",fontSize:20,display:"flex",alignItems:"center",justifyContent:"center",zIndex:10000}}>›</button>}
      {items.length>1&&<div style={{position:"fixed",bottom:20,left:"50%",transform:"translateX(-50%)",display:"flex",gap:5,zIndex:10000}}>{items.map((_,k)=><div key={k} onClick={e=>{e.stopPropagation();setIdx(k);}} style={{height:4,width:k===idx?18:4,borderRadius:100,background:k===idx?accent:"rgba(255,255,255,0.2)",cursor:"pointer",transition:"all 0.3s"}}/>)}</div>}
    </div>
  );
}

/* ── Main ── */
export default function Profile(){
  const {id}=useParams();
  const navigate=useNavigate();
  const {user:authUser}=useAuth()||{};
  const isOwn=!id||id===authUser?._id||id===authUser?.id;
  const uid=id||authUser?._id||authUser?.id;

  const [user,setUser]=useState(null);
  const [posts,setPosts]=useState([]);
  const [loading,setLoading]=useState(true);
  const [slider,setSlider]=useState(null);
  const [openPanel,setOpenPanel]=useState(null); // "followers"|"following"|"likes"|null
  const [followerUsers,setFollowerUsers]=useState([]);
  const [followingUsers,setFollowingUsers]=useState([]);
  const [allUsers,setAllUsers]=useState([]);
  const [customAvatar,setCustomAvatar]=useState(()=>{try{return localStorage.getItem(`zynk_avatar_${id||"own"}`)||null;}catch{return null;}});
  const [imgHovered,setImgHovered]=useState(false);
  const fileInputRef=useRef(null);
  const panelRef=useRef(null);

  // Close panel on outside click
  useEffect(()=>{
    const h=e=>{if(panelRef.current&&!panelRef.current.contains(e.target))setOpenPanel(null);};
    document.addEventListener("mousedown",h);
    return()=>document.removeEventListener("mousedown",h);
  },[]);

  // Load data
  useEffect(()=>{
    (async()=>{
      setLoading(true);
      try{
        if(isOwn&&authUser){
          setUser({username:"zynk_user",bio:"Creator ✨",profilePic:"https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=600",followers:[],following:[],...authUser});
          const[r,users]=await Promise.all([getPostsRequest({userId:authUser._id||authUser.id}),getAllUsers()]);
          setPosts(r.data?.posts||r.data||[]);
          setAllUsers(Array.isArray(users)?users:[]);
        }else if(uid){
          const[ur,pr,users]=await Promise.all([getUserRequest(uid),getPostsRequest({userId:uid}),getAllUsers()]);
          const ud=ur.data||ur;
          setUser({username:"zynk_user",bio:"",profilePic:"https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=600",followers:[],following:[],...ud});
          setPosts(pr.data?.posts||pr.data||[]);
          setAllUsers(Array.isArray(users)?users:[]);
        }
      }catch{setUser({username:"zynk_user",bio:"",profilePic:"https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=600",followers:[],following:[]});setPosts([]);}
      finally{setLoading(false);}
    })();
  },[uid,isOwn]);

  // Resolve IDs to full user objects
  useEffect(()=>{
    if(!user||!allUsers.length)return;
    const fIds=Array.isArray(user.followers)?user.followers.map(String):[];
    const gIds=Array.isArray(user.following)?user.following.map(String):[];
    setFollowerUsers(allUsers.filter(u=>fIds.includes(String(u._id))));
    setFollowingUsers(allUsers.filter(u=>gIds.includes(String(u._id))));
  },[user,allUsers]);

  const handleImageUpload=e=>{
    const file=e.target.files?.[0];if(!file)return;
    const reader=new FileReader();
    reader.onload=ev=>{const d=ev.target.result;setCustomAvatar(d);try{localStorage.setItem(`zynk_avatar_${id||"own"}`,d);}catch{}};
    reader.readAsDataURL(file);
  };

  // Follow/unfollow then re-fetch user so lists update live
  const handleFollow=async targetId=>{
    try{
      await followUser(targetId);
      const ur=await getUserRequest(uid);
      const ud=ur.data||ur;
      setUser(prev=>({...prev,...ud}));
    }catch{}
  };

  // Navigate to chat with this user pre-selected
  const handleMessage=u=>{
    navigate(`/chat?userId=${u._id}&userName=${encodeURIComponent(u.username||u.name||"")}`);
  };

  const togglePanel=key=>setOpenPanel(prev=>prev===key?null:key);

  const myPosts=posts.filter(p=>p.type==="post"||!p.type);
  const myReels=posts.filter(p=>p.type==="reel");
  const myVlogs=posts.filter(p=>p.type==="vlog");
  const totalLikes=posts.reduce((a,p)=>a+(p.likes?.length||0),0);
  const recentPosts=posts.slice(0,3);
  const fc=Array.isArray(user?.followers)?user.followers.length:(user?.followers||0);
  const fg=Array.isArray(user?.following)?user.following.length:(user?.following||0);
  const av=customAvatar||user?.profilePic||user?.profilePicture||`https://i.pravatar.cc/300?u=${uid}`;
  const name=user?.name||user?.username||"ZYNK User";
  const handle=user?.username||"zynk_user";
  const bio=user?.bio||"Creating content, building communities, and living the ZYNK life ✨";
  const NAV_LINKS=["Home","Reels","Vlogs","Music","Discover","Messages","Settings","Explore","Trending","Upload"];

  if(loading)return(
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
            <img src={av} style={{width:30,height:30,borderRadius:"50%",objectFit:"cover",border:"2px solid rgba(99,102,241,0.5)",cursor:"pointer"}} alt="" onClick={()=>navigate("/profile")}/>
          </div>
        </div>

        {/* BODY */}
        <div style={{flex:1,display:"grid",gridTemplateColumns:"236px 1fr 216px",gap:0,padding:"22px 22px 80px 18px",alignItems:"start"}}>

          {/* LEFT */}
          <div style={{paddingRight:16,display:"flex",flexDirection:"column",gap:10}}>
            <div style={{marginBottom:6,paddingLeft:2}}>
              <h1 style={{fontSize:23,fontWeight:900,color:"#fff",margin:"0 0 2px",letterSpacing:"-0.04em",lineHeight:1.15}}>{name}</h1>
              <p style={{fontSize:11,color:"rgba(255,255,255,0.32)",margin:"0 0 6px",fontWeight:500}}>@{handle}</p>
              <p style={{fontSize:10.5,color:"rgba(255,255,255,0.32)",lineHeight:1.65,maxWidth:210}}>{bio}</p>
            </div>

            <GlassCard style={{padding:"14px 14px"}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
                <span style={{fontSize:9,color:"rgba(255,255,255,0.45)",fontWeight:700,textTransform:"uppercase",letterSpacing:"0.09em"}}>Activity</span>
                <span style={{fontSize:8,padding:"2px 7px",borderRadius:100,background:"rgba(16,185,129,0.12)",color:"#6ee7b7",border:"1px solid rgba(16,185,129,0.22)",fontWeight:700}}>Live</span>
              </div>
              <div style={{fontSize:26,fontWeight:900,color:"#fff",letterSpacing:"-0.05em",lineHeight:1}}>{fnum(totalLikes)}</div>
              <div style={{fontSize:9,color:"rgba(255,255,255,0.35)",marginBottom:12,marginTop:2}}>Total Likes</div>
              {[{l:"Posts",v:myPosts.length,max:Math.max(myPosts.length,myReels.length,1),c:"linear-gradient(90deg,#818cf8,#6366f1)"},{l:"Reels",v:myReels.length,max:Math.max(myPosts.length,myReels.length,1),c:"linear-gradient(90deg,#f472b6,#ec4899)"},{l:"Vlogs",v:myVlogs.length,max:Math.max(myPosts.length,myReels.length,1),c:"linear-gradient(90deg,#34d399,#10b981)"}].map(s=>(
                <div key={s.l} style={{marginBottom:7}}>
                  <div style={{display:"flex",justifyContent:"space-between",marginBottom:3}}><span style={{fontSize:9,color:"rgba(255,255,255,0.4)",fontWeight:600}}>{s.l}</span><span style={{fontSize:9,color:"rgba(255,255,255,0.6)",fontWeight:700}}>{s.v}</span></div>
                  <div style={{height:3,borderRadius:2,background:"rgba(255,255,255,0.08)"}}><div style={{height:"100%",borderRadius:2,background:s.c,width:`${Math.min(100,(s.v/s.max)*100)}%`,transition:"width 0.7s cubic-bezier(0.16,1,0.3,1)"}}/></div>
                </div>
              ))}
            </GlassCard>

            <GlassCard style={{padding:"14px 14px"}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
                <span style={{fontSize:9,color:"rgba(255,255,255,0.45)",fontWeight:700,textTransform:"uppercase",letterSpacing:"0.09em"}}>Recent</span>
                <span style={{fontSize:9,color:"rgba(255,255,255,0.18)"}}>···</span>
              </div>
              {recentPosts.length===0?<p style={{fontSize:10,color:"rgba(255,255,255,0.2)",margin:"4px 0 8px"}}>No posts yet</p>:recentPosts.map((p,i)=>{
                const u=murl(p);
                return(<div key={p._id||i} style={{display:"flex",alignItems:"center",gap:9,marginBottom:i<recentPosts.length-1?8:0}}>
                  <div style={{width:30,height:30,borderRadius:8,overflow:"hidden",flexShrink:0,background:"rgba(255,255,255,0.07)",border:"1px solid rgba(255,255,255,0.08)"}}>
                    {u?<img src={u} style={{width:"100%",height:"100%",objectFit:"cover"}} alt=""/>:<div style={{width:"100%",height:"100%",display:"flex",alignItems:"center",justifyContent:"center",fontSize:12}}>📄</div>}
                  </div>
                  <div style={{flex:1,minWidth:0}}>
                    <div style={{fontSize:10,fontWeight:700,color:"rgba(255,255,255,0.7)",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{p.caption||"Post"}</div>
                    <div style={{fontSize:8,color:"rgba(255,255,255,0.28)"}}>♥ {p.likes?.length||0}</div>
                  </div>
                </div>);
              })}
              <div style={{marginTop:10,height:2,borderRadius:2,background:"rgba(255,255,255,0.06)"}}><div style={{height:"100%",width:`${Math.min(100,(recentPosts.length/3)*100)}%`,borderRadius:2,background:"linear-gradient(to right,#f59e0b,#f97316)",transition:"width 0.7s"}}/></div>
            </GlassCard>

            <GlassCard style={{padding:"14px 14px"}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:11}}>
                <span style={{fontSize:10,fontWeight:800,color:"rgba(255,255,255,0.6)"}}>Content</span>
                <span style={{fontSize:8,padding:"2px 8px",borderRadius:100,background:"rgba(99,102,241,0.14)",color:"#a5b4fc",border:"1px solid rgba(99,102,241,0.25)",fontWeight:700}}>Creator</span>
              </div>
              {[{label:"Posts",val:myPosts.length,color:"#818cf8",icon:"🖼️",items:myPosts,type:"post"},{label:"Reels",val:myReels.length,color:"#f472b6",icon:"🎬",items:myReels,type:"reel"},{label:"Vlogs",val:myVlogs.length,color:"#34d399",icon:"📹",items:myVlogs,type:"vlog"}].map((s,i)=>(
                <div key={s.label} onClick={()=>s.items.length>0&&setSlider({items:s.items,start:0,type:s.type})} style={{display:"flex",alignItems:"center",gap:9,padding:"7px 0",borderBottom:i<2?"1px solid rgba(255,255,255,0.05)":"none",cursor:s.items.length>0?"pointer":"default",transition:"all 0.18s"}} onMouseEnter={e=>{if(s.items.length>0)e.currentTarget.style.paddingLeft="4px";}} onMouseLeave={e=>{e.currentTarget.style.paddingLeft="0";}}>
                  <span style={{fontSize:14}}>{s.icon}</span>
                  <span style={{flex:1,fontSize:11,fontWeight:600,color:"rgba(255,255,255,0.52)"}}>{s.label}</span>
                  <span style={{fontSize:15,fontWeight:900,color:s.color,letterSpacing:"-0.03em"}}>{s.val}</span>
                  {s.items.length>0&&<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="2" strokeLinecap="round"><path d="M9 18l6-6-6-6"/></svg>}
                </div>
              ))}
              <div style={{marginTop:11,paddingTop:10,borderTop:"1px solid rgba(255,255,255,0.06)",display:"flex",alignItems:"center",gap:9}}>
                <img src={av} style={{width:26,height:26,borderRadius:"50%",objectFit:"cover",border:"2px solid rgba(99,102,241,0.4)",flexShrink:0}} alt=""/>
                <div><div style={{fontSize:10,fontWeight:700,color:"rgba(255,255,255,0.65)"}}>{name}</div><div style={{fontSize:8,color:"rgba(255,255,255,0.25)"}}>ZYNK Creator · Member</div></div>
              </div>
            </GlassCard>
          </div>

          {/* CENTER */}
          <div style={{padding:"0 14px"}}>
            <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:14}}>
              <div style={{display:"flex",alignItems:"center",gap:6,background:"rgba(255,255,255,0.06)",border:"1px solid rgba(255,255,255,0.09)",borderRadius:100,padding:"5px 13px"}}>
                <span style={{width:6,height:6,borderRadius:"50%",background:"#10b981",display:"inline-block",animation:"pd 1.5s infinite"}}/>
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

            <div style={{position:"relative",borderRadius:28,overflow:"hidden",display:"grid",gridTemplateColumns:"42% 58%",boxShadow:"0 40px 100px rgba(0,0,0,0.65),0 0 0 1px rgba(255,255,255,0.07),0 0 80px rgba(99,102,241,0.08)",minHeight:609,width:"100%",maxWidth:"900px",margin:"0 auto"}}>
              {/* Photo */}
              <div style={{position:"relative",overflow:"hidden",cursor:isOwn?"pointer":"default"}} onMouseEnter={()=>isOwn&&setImgHovered(true)} onMouseLeave={()=>setImgHovered(false)} onClick={()=>isOwn&&fileInputRef.current?.click()}>
                <img src={av} alt="profile" style={{width:"100%",height:"100%",objectFit:"cover",objectPosition:"center top",display:"block",transition:"transform 0.4s ease"}} onError={e=>e.target.src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=600"}/>
                <div style={{position:"absolute",inset:0,background:"linear-gradient(135deg,rgba(99,102,241,0.1) 0%,transparent 42%)"}}/>
                <div style={{position:"absolute",top:0,right:0,bottom:0,width:"8%",background:"linear-gradient(to right,transparent,rgba(255,255,255,0.95))"}}/>
                {isOwn&&(
                  <div style={{position:"absolute",inset:0,background:"rgba(0,0,0,0.52)",backdropFilter:"blur(2px)",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:8,opacity:imgHovered?1:0,transition:"opacity 0.25s ease"}}>
                    <div style={{width:44,height:44,borderRadius:"50%",background:"rgba(255,255,255,0.15)",border:"2px solid rgba(255,255,255,0.4)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:18}}>✏️</div>
                    <span style={{fontSize:11,fontWeight:700,color:"#fff",letterSpacing:"0.03em"}}>Change Photo</span>
                  </div>
                )}
                <input ref={fileInputRef} type="file" accept="image/*" style={{display:"none"}} onChange={handleImageUpload}/>
              </div>

              {/* White panel */}
              <div style={{background:"rgba(255,255,255,0.97)",padding:"24px 24px 24px",display:"flex",flexDirection:"column",justifyContent:"space-between"}}>
                <div style={{display:"flex",justifyContent:"flex-end",marginBottom:5}}><div style={{width:8,height:8,borderRadius:"50%",background:"#e5e7eb"}}/></div>
                <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:13,paddingBottom:12,borderBottom:"1px solid rgba(0,0,0,0.07)"}}>
                  <img src={av} style={{width:30,height:30,borderRadius:"50%",objectFit:"cover",border:"2px solid rgba(99,102,241,0.3)",flexShrink:0}} alt=""/>
                  <div><div style={{fontSize:11,fontWeight:700,color:"#1a1a2e"}}>{name}</div><div style={{fontSize:9,color:"#a5b4fc",fontWeight:600}}>@{handle}</div></div>
                  <div style={{marginLeft:"auto",fontSize:8,padding:"2px 8px",borderRadius:100,background:"rgba(99,102,241,0.1)",color:"#6366f1",border:"1px solid rgba(99,102,241,0.2)",fontWeight:700}}>Creator ✓</div>
                </div>
                <h2 style={{fontSize:21,fontWeight:900,color:"#0f0f1e",margin:"0 0 4px",letterSpacing:"-0.04em",lineHeight:1.1}}>{name}</h2>
                <p style={{fontSize:11,color:"#888",lineHeight:1.65,margin:"0 0 14px",maxWidth:240}}>{bio}</p>
                <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:5,marginBottom:14,paddingBottom:13,borderBottom:"1px solid rgba(0,0,0,0.07)"}}>
                  {[{icon:"👥",label:"Followers",val:fnum(fc),color:"#6366f1"},{icon:"🔁",label:"Following",val:fnum(fg),color:"#ec4899"},{icon:"📸",label:"Posts",val:fnum(posts.length),color:"#10b981"},{icon:"♥",label:"Likes",val:fnum(totalLikes),color:"#f59e0b"}].map(s=>(
                    <div key={s.label} style={{textAlign:"center",padding:"7px 3px",borderRadius:11,background:"rgba(0,0,0,0.025)",transition:"background 0.18s"}} onMouseEnter={e=>e.currentTarget.style.background="rgba(0,0,0,0.05)"} onMouseLeave={e=>e.currentTarget.style.background="rgba(0,0,0,0.025)"}>
                      <div style={{fontSize:14}}>{s.icon}</div>
                      <div style={{fontSize:15,fontWeight:900,color:s.color,letterSpacing:"-0.04em"}}>{s.val}</div>
                      <div style={{fontSize:7,color:"#bbb",textTransform:"uppercase",letterSpacing:"0.06em",fontWeight:700}}>{s.label}</div>
                    </div>
                  ))}
                </div>
                <div style={{marginBottom:16}}>
                  <div style={{fontSize:8,fontWeight:700,color:"#bbb",textTransform:"uppercase",letterSpacing:"0.1em",marginBottom:8}}>My Content</div>
                  {[{label:"Posts",count:myPosts.length,color:"#6366f1",bg:"rgba(99,102,241,0.07)",border:"rgba(99,102,241,0.18)",items:myPosts,type:"post"},{label:"Reels",count:myReels.length,color:"#ec4899",bg:"rgba(236,72,153,0.07)",border:"rgba(236,72,153,0.18)",items:myReels,type:"reel"},{label:"Vlogs",count:myVlogs.length,color:"#10b981",bg:"rgba(16,185,129,0.07)",border:"rgba(16,185,129,0.18)",items:myVlogs,type:"vlog"}].map(c=>(
                    <div key={c.label} onClick={()=>c.items.length>0&&setSlider({items:c.items,start:0,type:c.type})} style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"7px 11px",borderRadius:10,background:c.bg,border:`1px solid ${c.border}`,marginBottom:5,cursor:c.items.length>0?"pointer":"default",transition:"all 0.2s"}} onMouseEnter={e=>{if(c.items.length>0){e.currentTarget.style.transform="translateX(4px)";e.currentTarget.style.boxShadow=`0 0 12px ${c.border}`;} }} onMouseLeave={e=>{e.currentTarget.style.transform="translateX(0)";e.currentTarget.style.boxShadow="none";}}>
                      <span style={{fontSize:11,fontWeight:700,color:"#1a1a2e"}}>{c.label}</span>
                      <span style={{fontSize:15,fontWeight:900,color:c.color,letterSpacing:"-0.03em"}}>{c.count}</span>
                    </div>
                  ))}
                </div>
                {isOwn
                  ?<button onClick={()=>navigate("/upload")} style={{width:"100%",padding:"12px",borderRadius:13,background:"#0f0f1e",border:"none",color:"#fff",fontSize:12,fontWeight:800,cursor:"pointer",fontFamily:"inherit",marginTop:"auto",transition:"all 0.22s",letterSpacing:"-0.01em"}} onMouseEnter={e=>{e.currentTarget.style.background="#1e1b4b";e.currentTarget.style.boxShadow="0 4px 20px rgba(99,102,241,0.3)";}} onMouseLeave={e=>{e.currentTarget.style.background="#0f0f1e";e.currentTarget.style.boxShadow="none";}}>+ Create New Post</button>
                  :<div style={{display:"flex",gap:7,marginTop:"auto"}}>
                    <button onClick={async()=>{try{await handleFollow(uid);}catch{}}} style={{flex:1,padding:"12px",borderRadius:13,background:"#0f0f1e",border:"none",color:"#fff",fontSize:12,fontWeight:800,cursor:"pointer",fontFamily:"inherit"}}>Follow</button>
                    <button onClick={()=>handleMessage({_id:uid,username:handle})} style={{padding:"12px 16px",borderRadius:13,background:"#f3f4f6",border:"none",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center"}}>
                      <svg width="15" height="15" fill="none" viewBox="0 0 24 24" stroke="#333" strokeWidth={2}><path d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"/></svg>
                    </button>
                  </div>
                }
              </div>
            </div>
          </div>

          {/* ══ RIGHT — only 3 stat cards ══ */}
          <div ref={panelRef} style={{paddingLeft:14,borderLeft:"1px solid rgba(255,255,255,0.06)"}}>
            <div style={{marginBottom:16}}>
              <div style={{fontSize:11,fontWeight:800,color:"#f59e0b",letterSpacing:"-0.01em",marginBottom:2}}>Profile Overview</div>
              <div style={{fontSize:9,color:"rgba(255,255,255,0.22)",letterSpacing:"0.05em"}}>@{handle}</div>
            </div>

            {/* Followers */}
            <StatCard icon="👥" label="Followers" value={fnum(fc)} color="#a5b4fc" active={openPanel==="followers"} onClick={()=>togglePanel("followers")}>
              {followerUsers.length===0
                ?<p style={{fontSize:11,color:"rgba(255,255,255,0.3)",textAlign:"center",padding:"14px 0"}}>No followers yet</p>
                :followerUsers.map(u=><UserRow key={u._id} u={u} navigate={navigate} onMessage={handleMessage} onUnfollow={()=>{}} showUnfollow={false}/>)
              }
            </StatCard>

            {/* Following */}
            <StatCard icon="🔁" label="Following" value={fnum(fg)} color="#f9a8d4" active={openPanel==="following"} onClick={()=>togglePanel("following")}>
              {followingUsers.length===0
                ?<p style={{fontSize:11,color:"rgba(255,255,255,0.3)",textAlign:"center",padding:"14px 0"}}>Not following anyone yet</p>
                :followingUsers.map(u=><UserRow key={u._id} u={u} navigate={navigate} onMessage={handleMessage} onUnfollow={handleFollow} showUnfollow={isOwn}/>)
              }
            </StatCard>

            {/* Total Likes */}
            <StatCard icon="♥" label="Total Likes" value={fnum(totalLikes)} color="#fcd34d" active={openPanel==="likes"} onClick={()=>togglePanel("likes")}>
              <div style={{padding:"6px 4px"}}>
                <div style={{fontSize:30,fontWeight:900,color:"#fcd34d",textAlign:"center",letterSpacing:"-0.05em",marginBottom:3}}>{fnum(totalLikes)}</div>
                <div style={{fontSize:10,color:"rgba(255,255,255,0.32)",textAlign:"center",marginBottom:12}}>across all your content</div>
                {[{label:"Posts",val:myPosts.reduce((a,p)=>a+(p.likes?.length||0),0),color:"#818cf8"},{label:"Reels",val:myReels.reduce((a,p)=>a+(p.likes?.length||0),0),color:"#f472b6"},{label:"Vlogs",val:myVlogs.reduce((a,p)=>a+(p.likes?.length||0),0),color:"#34d399"}].map(s=>(
                  <div key={s.label} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"7px 10px",borderRadius:10,background:"rgba(255,255,255,0.04)",marginBottom:5}}>
                    <span style={{fontSize:11,color:"rgba(255,255,255,0.5)",fontWeight:600}}>{s.label}</span>
                    <span style={{fontSize:13,fontWeight:800,color:s.color}}>{s.val}</span>
                  </div>
                ))}
              </div>
            </StatCard>

            <div style={{height:1,background:"rgba(255,255,255,0.06)",margin:"12px 0 14px"}}/>
            <button onClick={()=>navigate("/settings")} style={{width:"100%",marginBottom:8,padding:"10px",borderRadius:100,background:"linear-gradient(135deg,#f59e0b,#f97316)",border:"none",color:"#fff",fontSize:11,fontWeight:800,cursor:"pointer",fontFamily:"inherit",boxShadow:"0 4px 18px rgba(245,158,11,0.38)",transition:"all 0.22s"}} onMouseEnter={e=>{e.currentTarget.style.transform="scale(1.03)";e.currentTarget.style.boxShadow="0 6px 24px rgba(245,158,11,0.5)";}} onMouseLeave={e=>{e.currentTarget.style.transform="scale(1)";e.currentTarget.style.boxShadow="0 4px 18px rgba(245,158,11,0.38)";}}>⚙ Settings</button>
            <div style={{textAlign:"center"}}><span style={{fontSize:10,color:"#22d3ee",cursor:"pointer",fontWeight:600}} onClick={()=>navigate("/chat")} onMouseEnter={e=>e.currentTarget.style.opacity="0.7"} onMouseLeave={e=>e.currentTarget.style.opacity="1"}>Open Messages →</span></div>
          </div>
        </div>

        {/* FLOATING DOCK */}
        <div style={{position:"fixed",bottom:36,left:"50%",transform:"translateX(-50%)",zIndex:200}}>
          <div style={{display:"flex",alignItems:"center",gap:6,background:"rgba(10,15,31,0.82)",backdropFilter:"blur(32px)",WebkitBackdropFilter:"blur(32px)",border:"1px solid rgba(255,255,255,0.1)",borderTop:"1px solid rgba(255,255,255,0.16)",borderRadius:100,padding:"8px 10px",boxShadow:"0 20px 60px rgba(0,0,0,0.6),0 0 0 1px rgba(99,102,241,0.12),0 0 40px rgba(99,102,241,0.08)"}}>
            <button onClick={()=>navigate("/upload")} style={{display:"flex",alignItems:"center",gap:7,padding:"9px 18px",borderRadius:100,background:"linear-gradient(135deg,#6366f1,#8b5cf6)",border:"none",color:"#fff",fontSize:12,fontWeight:800,cursor:"pointer",fontFamily:"inherit",boxShadow:"0 4px 14px rgba(99,102,241,0.45)",transition:"all 0.22s",whiteSpace:"nowrap"}} onMouseEnter={e=>{e.currentTarget.style.transform="scale(1.05)";e.currentTarget.style.boxShadow="0 6px 20px rgba(99,102,241,0.6)";}} onMouseLeave={e=>{e.currentTarget.style.transform="scale(1)";e.currentTarget.style.boxShadow="0 4px 14px rgba(99,102,241,0.45)";}}>
              <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round"><path d="M12 4v16m8-8H4"/></svg>
              New Post
            </button>
            <div style={{width:1,height:28,background:"rgba(255,255,255,0.1)",margin:"0 2px"}}/>
            <button onClick={()=>navigate("/settings")} style={{display:"flex",alignItems:"center",gap:6,padding:"9px 16px",borderRadius:100,background:"rgba(255,255,255,0.07)",border:"1px solid rgba(255,255,255,0.1)",color:"rgba(255,255,255,0.7)",fontSize:12,fontWeight:700,cursor:"pointer",fontFamily:"inherit",transition:"all 0.22s",whiteSpace:"nowrap"}} onMouseEnter={e=>{e.currentTarget.style.background="rgba(255,255,255,0.13)";e.currentTarget.style.color="#fff";e.currentTarget.style.transform="scale(1.04)";}} onMouseLeave={e=>{e.currentTarget.style.background="rgba(255,255,255,0.07)";e.currentTarget.style.color="rgba(255,255,255,0.7)";e.currentTarget.style.transform="scale(1)";}}>
              <svg width="12" height="12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} strokeLinecap="round"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
              Edit Profile
            </button>
            <button onClick={()=>{navigator.clipboard?.writeText(window.location.href);}} style={{display:"flex",alignItems:"center",gap:6,padding:"9px 16px",borderRadius:100,background:"rgba(255,255,255,0.07)",border:"1px solid rgba(255,255,255,0.1)",color:"rgba(255,255,255,0.7)",fontSize:12,fontWeight:700,cursor:"pointer",fontFamily:"inherit",transition:"all 0.22s",whiteSpace:"nowrap"}} onMouseEnter={e=>{e.currentTarget.style.background="rgba(255,255,255,0.13)";e.currentTarget.style.color="#fff";e.currentTarget.style.transform="scale(1.04)";}} onMouseLeave={e=>{e.currentTarget.style.background="rgba(255,255,255,0.07)";e.currentTarget.style.color="rgba(255,255,255,0.7)";e.currentTarget.style.transform="scale(1)";}}>
              <svg width="12" height="12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} strokeLinecap="round"><path d="M4 12v8a2 2 0 002 2h12a2 2 0 002-2v-8M16 6l-4-4-4 4M12 2v13"/></svg>
              Share
            </button>
            <div style={{width:1,height:28,background:"rgba(255,255,255,0.1)",margin:"0 2px"}}/>
            <img src={av} style={{width:32,height:32,borderRadius:"50%",objectFit:"cover",border:"2px solid rgba(99,102,241,0.5)",cursor:"pointer",transition:"transform 0.2s",flexShrink:0}} onClick={()=>navigate("/profile")} onMouseEnter={e=>e.currentTarget.style.transform="scale(1.1)"} onMouseLeave={e=>e.currentTarget.style.transform="scale(1)"} alt=""/>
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