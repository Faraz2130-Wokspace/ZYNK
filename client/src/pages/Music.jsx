import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

const ARTISTS = [
  { name: "Drake", img: "https://images.unsplash.com/photo-1493225457124-a1a2a5f5cb46?q=80&w=200" },
  { name: "Arijit Singh", img: "https://images.unsplash.com/photo-1516280440504-7c7eb465f28b?q=80&w=200" },
  { name: "Ed Sheeran", img: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?q=80&w=200" },
  { name: "Cardi B", img: "https://images.unsplash.com/photo-1502514275086-fe15456e3952?q=80&w=200" },
  { name: "The Weeknd", img: "https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?q=80&w=200" },
  { name: "Taylor Swift", img: "https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?q=80&w=200" }
];

export default function Music() {
  const navigate = useNavigate();
  
  const [showIntro, setShowIntro] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [songs, setSongs] = useState([]); 
  const [currentSongIndex, setCurrentSongIndex] = useState(0);
  
  const currentSong = songs[currentSongIndex] || {
    id: "",
    title: "Loading ZYNK Music...",
    artist: "Connecting...",
    cover: "https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?q=80&w=500",
  };

  const searchYouTubeMusic = async (term) => {
    try {
      const API_KEY = import.meta.env.VITE_YOUTUBE_API_KEY; 
      
      const safeQuery = `${term} official music video`;
      
      const response = await fetch(`https://www.googleapis.com/youtube/v3/search?part=snippet&maxResults=15&q=${safeQuery}&type=video&videoCategoryId=10&videoEmbeddable=true&videoSyndicated=true&key=${API_KEY}`);
      const data = await response.json();
      
      const realYouTubeSongs = data.items.map((item) => {
        let cleanTitle = item.snippet.title
          .replace(/&quot;/g, '"')
          .replace(/&amp;/g, '&')
          .replace(/&#39;/g, "'")
          .replace(/\(Official.*?\)/gi, "") 
          .replace(/\[Official.*?\]/gi, "")
          .replace(/\|.*/g, "")
          .trim();

        let cleanArtist = item.snippet.channelTitle.replace(/VEVO/gi, "").replace(/Official/gi, "").trim();

        return {
          id: item.id.videoId, 
          title: cleanTitle, 
          artist: cleanArtist,
          cover: item.snippet.thumbnails.high.url
        };
      });

      setSongs(realYouTubeSongs);
      setCurrentSongIndex(0); 
    } catch (error) {
      console.log("YouTube API Error:", error);
    }
  };

  useEffect(() => {
    searchYouTubeMusic("The Weeknd official");
  }, []);

  useEffect(() => {
    const introTimer = setTimeout(() => setShowIntro(false), 2000);
    return () => clearTimeout(introTimer);
  }, []);

  const filteredSongs = songs.filter(song => 
    song.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
    song.artist.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const nextTrack = () => {
    if (songs.length === 0) return;
    setCurrentSongIndex((prev) => (prev + 1) % songs.length);
  };
  
  const prevTrack = () => {
    if (songs.length === 0) return;
    setCurrentSongIndex((prev) => (prev - 1 + songs.length) % songs.length);
  };

  const playSpecificSong = (globalIndex) => {
    setCurrentSongIndex(globalIndex);
  };

  const playArtist = (artistName) => {
    setSearchQuery(""); 
    searchYouTubeMusic(artistName); 
  };

  const navIconStyles = "w-7 h-7 text-gray-400 transition-all duration-300 cursor-pointer hover:text-emerald-400 hover:scale-110 hover:drop-shadow-[0_0_12px_rgba(16,185,129,0.6)]";

  return (
    <div className="min-h-screen bg-[#020806] text-white overflow-x-hidden relative font-sans">
      
      <div className="fixed inset-0 z-0 overflow-hidden transition-all duration-1000 ease-in-out pointer-events-none bg-[#020806]">
        <img 
          src={currentSong.cover} 
          className="absolute top-[-50%] left-[-50%] w-[200vw] h-[200vh] object-cover opacity-[0.15] blur-[100px] scale-150 animate-pulse-slow mix-blend-screen"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#020806]/40 via-[#020806]/80 to-[#0a1210]"></div>
      </div>

      <div className={`fixed inset-0 z-[200] flex flex-col items-center justify-center bg-black/40 backdrop-blur-md transition-all duration-[1200ms] ease-[cubic-bezier(0.25,0.8,0.25,1)] ${showIntro ? 'opacity-100 scale-100' : 'opacity-0 scale-110 pointer-events-none'}`}>
        <div className={`flex flex-col items-center transition-all duration-[1200ms] delay-100 ${showIntro ? 'translate-y-0 opacity-100 blur-0' : '-translate-y-10 opacity-0 blur-md'}`}>
          <h1 className="text-6xl md:text-8xl font-extrabold text-transparent bg-clip-text bg-gradient-to-b from-white via-gray-200 to-gray-500 tracking-tighter drop-shadow-[0_0_40px_rgba(255,255,255,0.4)]">
            Music
          </h1>
          <p className="text-gray-300 font-semibold tracking-[0.4em] md:tracking-[0.6em] mt-8 text-xs md:text-sm uppercase opacity-90 drop-shadow-lg">
            Immersive Audio
          </p>
        </div>
      </div>

      <div className={`relative w-full min-h-screen flex flex-col transition-all duration-[1500ms] ease-[cubic-bezier(0.25,0.8,0.25,1)] delay-300 ${showIntro ? 'opacity-0 scale-95 blur-md' : 'opacity-100 scale-100 blur-0'}`}>
        
        <aside className="hidden md:flex fixed left-4 lg:left-6 top-8 bottom-8 w-20 lg:w-24 flex-col items-center justify-between py-10 bg-[#0a1210]/60 backdrop-blur-3xl border border-white/10 shadow-[0_30px_60px_rgba(0,0,0,0.8)] z-[100] rounded-[3rem]">
          <div onClick={() => navigate('/home')} className="w-12 h-12 bg-emerald-500 text-black rounded-[1.2rem] flex items-center justify-center font-extrabold italic shadow-[0_0_25px_rgba(16,185,129,0.5)] cursor-pointer hover:scale-110 transition-transform">Z</div>
          <div className="flex flex-col gap-10">
            <svg onClick={() => navigate('/home')} title="Home" className={navIconStyles} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>
            <svg onClick={() => navigate('/reels')} title="Minis" className={navIconStyles} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /><path d="M15.91 11.672a.375.375 0 010 .656l-5.603 3.113a.375.375 0 01-.557-.328V8.887c0-.286.307-.466.557-.327l5.603 3.112z" /></svg>
            <svg onClick={() => navigate('/vlogs')} title="Vlogs" className={navIconStyles} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
            <svg onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} title="Music" className={`${navIconStyles} text-emerald-400 drop-shadow-[0_0_12px_rgba(16,185,129,0.6)]`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
               <path d="M3 12h1m16 0h1M6 12c0-4.418 2.686-8 6-8s6 3.582 6 8M9 12c0-1.657 1.343-3 3-3s3 1.343 3 3m-3-1v2" /><path d="M12 7v10m-4-7v4m8-4v4m-10-2v1m12-1v1" />
            </svg>
            <svg onClick={() => navigate('/chat')} title="Chat" className={navIconStyles} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" /></svg>
          </div>
          <div className="w-11 h-11 rounded-full border-2 border-white/20 hover:border-emerald-500 hover:scale-110 transition-all cursor-pointer overflow-hidden shadow-lg">
            <img src="https://i.pravatar.cc/150?u=me" onClick={() => navigate('/profile')} alt="Me" className="w-full h-full object-cover" />
          </div>
        </aside>

        <div className="pt-6 z-50 w-full max-w-[1600px] mx-auto px-6 relative">
          <nav className="bg-[#0a1210]/60 backdrop-blur-3xl rounded-full border border-white/10 p-3 pr-6 flex items-center justify-between shadow-[0_20px_40px_rgba(0,0,0,0.5)] md:ml-[90px] lg:ml-[110px]">
            <div className="flex items-center gap-3 w-full max-w-xl">
              <div onClick={() => navigate('/home')} className="md:hidden w-10 h-10 bg-emerald-500 text-black rounded-full flex items-center justify-center font-extrabold italic shadow-[0_0_15px_rgba(16,185,129,0.4)] cursor-pointer">Z</div>
              <div className="relative w-full cursor-text hidden sm:block">
                <div className="bg-black/30 rounded-full px-5 py-2.5 w-full border border-white/5 text-sm text-white flex items-center gap-3 transition-all focus-within:bg-black/50 focus-within:border-emerald-500/50">
                  <span className="text-gray-400">🔍</span>
                  <input 
                    type="text" 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        searchYouTubeMusic(searchQuery);
                      }
                    }}
                    placeholder="Search for an artist or song... (Press Enter)" 
                    className="bg-transparent border-none outline-none w-full placeholder-gray-500" 
                  />
                </div>
              </div>
            </div>
            
            <div className="flex gap-5 lg:gap-8 items-center pr-2 shrink-0">
               <span onClick={() => navigate('/home')} className="text-gray-300 hover:text-white cursor-pointer transition-colors text-sm font-semibold hidden sm:block">Home</span>
               <span onClick={() => navigate('/reels')} className="text-gray-300 hover:text-white cursor-pointer transition-colors text-sm font-semibold hidden sm:block">Minis</span>
               <span onClick={() => navigate('/vlogs')} className="text-gray-300 hover:text-white cursor-pointer transition-colors text-sm font-semibold hidden sm:block">Vlogs</span>
               <span className="text-emerald-400 cursor-pointer text-sm font-bold hidden lg:block">Music</span>
               <img src="https://i.pravatar.cc/150?u=me" onClick={() => navigate('/profile')} className="md:hidden w-9 h-9 rounded-full border-2 border-white/20 cursor-pointer hover:border-emerald-500 transition-all shadow-md ml-2" />
            </div>
          </nav>
        </div>

        <main className="pb-20 pt-10 w-full max-w-[1600px] mx-auto px-6 md:pl-[120px] lg:pl-[140px] relative z-10 flex flex-col xl:flex-row gap-10">
          
          <div className="flex-1 flex flex-col gap-10 min-w-0">
            
            {/* ✨ FIXED LAYOUT & HIDDEN BRANDING ✨ */}
            <div className="w-full bg-white/5 backdrop-blur-[40px] border border-white/10 rounded-[2.5rem] p-6 md:p-10 shadow-[0_30px_60px_rgba(0,0,0,0.6)] flex flex-col lg:flex-row items-center gap-8 lg:gap-12 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-[50%] h-full bg-gradient-to-l from-emerald-500/10 to-transparent opacity-50 mix-blend-screen pointer-events-none"></div>
              
              {/* Sized perfectly to 380px so it doesn't push text down! */}
              <div className="w-full sm:w-[320px] lg:w-[380px] shrink-0 aspect-video rounded-[1.5rem] overflow-hidden shadow-[0_20px_40px_rgba(0,0,0,0.8)] border border-white/10 relative z-10 bg-black cursor-pointer">
                {currentSong.id ? (
                  <iframe
                    className="w-full h-full scale-[1.3] pointer-events-auto" // THE ZOOM HACK: Crops out YT Logo!
                    src={`https://www.youtube.com/embed/${currentSong.id}?autoplay=1&controls=0&modestbranding=1&rel=0&disablekb=1&playsinline=1`}
                    title="ZYNK Player"
                    frameBorder="0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  ></iframe>
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-black">
                    <span className="text-emerald-500 text-sm animate-pulse tracking-widest font-bold">LOADING...</span>
                  </div>
                )}
              </div>

              {/* The Text stays pinned to the right now! */}
              <div className="flex-1 w-full flex flex-col justify-center relative z-10 text-center lg:text-left">
                <div className="mb-6">
                  <p className="text-emerald-400 text-[11px] font-extrabold uppercase tracking-[0.2em] mb-3 flex items-center justify-center lg:justify-start gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                    Tap Video To Play/Pause
                  </p>
                  <h1 className="text-3xl md:text-4xl font-extrabold text-white tracking-tight drop-shadow-md line-clamp-2">{currentSong.title}</h1>
                  <p className="text-lg text-gray-400 font-medium mt-2">{currentSong.artist}</p>
                </div>

                {/* Track Skippers */}
                <div className="flex items-center justify-center lg:justify-start gap-6 mt-4">
                  <button onClick={prevTrack} className="text-white hover:text-emerald-400 transition-colors drop-shadow-md hover:scale-110 bg-white/5 p-3 rounded-full border border-white/10">
                    <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24"><path d="M11 18V6l-8.5 6 8.5 6zm.5-6l8.5 6V6l-8.5 6z"/></svg>
                  </button>
                  <span className="text-gray-500 text-[10px] uppercase font-bold tracking-[0.2em]">Skip Track</span>
                  <button onClick={nextTrack} className="text-white hover:text-emerald-400 transition-colors drop-shadow-md hover:scale-110 bg-white/5 p-3 rounded-full border border-white/10">
                    <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24"><path d="M4 18l8.5-6L4 6v12zm9-12v12l8.5-6L13 6z"/></svg>
                  </button>
                </div>
              </div>
            </div>

            <div className="mt-4">
              <h2 className="text-xl font-extrabold mb-6 flex items-center gap-2">Featured Artists</h2>
              <div className="flex gap-6 overflow-x-auto no-scrollbar pb-4">
                {ARTISTS.map((artist, idx) => (
                  <div key={idx} onClick={() => playArtist(artist.name)} className="flex flex-col items-center gap-3 cursor-pointer group shrink-0">
                    <div className="w-24 h-24 md:w-28 md:h-28 rounded-full overflow-hidden border-2 border-white/5 group-hover:border-emerald-500 transition-all shadow-lg group-hover:shadow-[0_0_20px_rgba(16,185,129,0.3)]">
                      <img src={artist.img} alt={artist.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                    </div>
                    <span className="text-[13px] font-bold text-gray-300 group-hover:text-white transition-colors">{artist.name}</span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <div className="flex justify-between items-end mb-6">
                <h2 className="text-xl font-extrabold flex items-center gap-2">
                  {searchQuery ? `Search Results for "${searchQuery}"` : "Top Tracks"}
                </h2>
              </div>
              
              <div className="flex flex-col gap-2">
                {filteredSongs.length > 0 ? (
                  filteredSongs.map((song, idx) => {
                    const globalIndex = songs.findIndex(s => s.id === song.id);
                    return (
                      <div 
                        key={song.id} 
                        onClick={() => playSpecificSong(globalIndex)}
                        className={`flex items-center justify-between p-3 rounded-2xl cursor-pointer transition-all border ${
                          currentSongIndex === globalIndex 
                          ? 'bg-emerald-500/10 border-emerald-500/30' 
                          : 'bg-black/20 border-white/5 hover:bg-white/5'
                        }`}
                      >
                        <div className="flex items-center gap-4">
                          <span className={`w-6 text-center font-bold text-[13px] ${currentSongIndex === globalIndex ? 'text-emerald-400' : 'text-gray-500'}`}>
                            {currentSongIndex === globalIndex ? (
                              <svg className="w-4 h-4 mx-auto animate-pulse" fill="currentColor" viewBox="0 0 24 24"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>
                            ) : (
                              globalIndex + 1
                            )}
                          </span>
                          <img src={song.cover} className="w-16 h-12 rounded-lg object-cover shadow-md" />
                          <div>
                            <h4 className={`font-bold text-[14px] line-clamp-1 ${currentSongIndex === globalIndex ? 'text-white' : 'text-gray-200'}`}>{song.title}</h4>
                            <p className="text-[12px] text-gray-400 mt-0.5">{song.artist}</p>
                          </div>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="py-12 text-center text-gray-500 font-medium bg-white/5 rounded-2xl border border-white/5">
                    No songs found. Try searching for an artist!
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="w-full xl:w-[380px] shrink-0 flex flex-col gap-8">
            <div className="bg-[#0a1210]/40 backdrop-blur-2xl border border-white/10 rounded-[2rem] p-6 shadow-xl sticky top-28 h-fit">
              <h2 className="text-lg font-extrabold text-white mb-6">Frequencies</h2>
              <div className="grid grid-cols-2 gap-4">
                <div onClick={() => searchYouTubeMusic("lofi deep focus")} className="aspect-square rounded-2xl relative overflow-hidden group cursor-pointer border border-white/10 shadow-lg">
                  <img src="https://images.unsplash.com/photo-1550684848-fac1c5b4e853?q=80&w=400" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent flex flex-col justify-end p-4">
                    <h3 className="font-extrabold text-white text-lg drop-shadow-md">DEEP FOCUS</h3>
                  </div>
                </div>
                <div onClick={() => searchYouTubeMusic("workout hype songs")} className="aspect-square rounded-2xl relative overflow-hidden group cursor-pointer border border-white/10 shadow-lg">
                  <img src="https://images.unsplash.com/photo-1514525253161-7a46d19cd819?q=80&w=400" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent flex flex-col justify-end p-4">
                    <h3 className="font-extrabold text-white text-lg drop-shadow-md">HYPE</h3>
                  </div>
                </div>
                <div onClick={() => searchYouTubeMusic("chill lofi hip hop")} className="aspect-square rounded-2xl relative overflow-hidden group cursor-pointer border border-white/10 shadow-lg">
                  <img src="https://images.unsplash.com/photo-1511895426328-dc8714191300?q=80&w=400" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent flex flex-col justify-end p-4">
                    <h3 className="font-extrabold text-white text-lg drop-shadow-md">LATE NIGHT</h3>
                  </div>
                </div>
                <div onClick={() => searchYouTubeMusic("synthwave mix")} className="aspect-square rounded-2xl relative overflow-hidden group cursor-pointer border border-white/10 shadow-lg">
                  <img src="https://images.unsplash.com/photo-1493225457124-a1a2a5f5cb46?q=80&w=400" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent flex flex-col justify-end p-4">
                    <h3 className="font-extrabold text-white text-lg drop-shadow-md">AURA</h3>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}