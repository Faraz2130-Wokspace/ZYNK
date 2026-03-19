// src/data/database.js

export const USERS = {
  "u_carry": { id: "u_carry", username: "CarryMinati", name: "Ajey Nagar", followers: "41.2M", following: "85", profilePic: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=200", bio: "Gamer | Roaster | Content Creator 🇮🇳", cover: "https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=1200" },
  "u_prajakta": { id: "u_prajakta", username: "MostlySane", name: "Prajakta Koli", followers: "8.2M", following: "412", profilePic: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200", bio: "Actor. Creator. Making you smile everyday! ✨", cover: "https://images.unsplash.com/photo-1513151233558-d860c5398176?q=80&w=1200" },
  "u_bhuvan": { id: "u_bhuvan", username: "Bhuvan.Bam22", name: "Bhuvan Bam", followers: "19.5M", following: "340", profilePic: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=200", bio: "BB Ki Vines. Actor/Singer/Writer 🎸", cover: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?q=80&w=1200" },
  "u_ashish": { id: "u_ashish", username: "AshishChanchlani", name: "Ashish Chanchlani", followers: "30.1M", following: "150", profilePic: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=200", bio: "Making videos to make you laugh 😂", cover: "https://images.unsplash.com/photo-1511512578047-dfb367046420?q=80&w=1200" },
  "u_mrbeast": { id: "u_mrbeast", username: "MrBeast", name: "Jimmy Donaldson", followers: "250M", following: "12", profilePic: "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?q=80&w=200", bio: "I want to make the world a better place before I die. 🌍💸", cover: "https://images.unsplash.com/photo-1555861496-faa3eaf5912c?q=80&w=1200" },
  "u_emma": { id: "u_emma", username: "EmmaChamberlain", name: "Emma Chamberlain", followers: "15.8M", following: "890", profilePic: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?q=80&w=200", bio: "Coffee addict. Anything goes. ☕️🎧", cover: "https://images.unsplash.com/photo-1497935586351-b67a49e012bf?q=80&w=1200" },
  "u_mkbhd": { id: "u_mkbhd", username: "MKBHD", name: "Marques Brownlee", followers: "18.2M", following: "120", profilePic: "https://images.unsplash.com/photo-1531427186611-ecfd6d936c79?q=80&w=200", bio: "Quality Tech Videos | Web Video Producer 📱🎥", cover: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?q=80&w=1200" },
  "u_kai": { id: "u_kai", username: "KaiCenat", name: "Kai Cenat", followers: "12.4M", following: "450", profilePic: "https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?q=80&w=200", bio: "AMP. Streamer of the Year 🏆🔥", cover: "https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=1200" },
};

const vids = {
  vid1: "https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
  vid2: "https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
  vid3: "https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4",
  vid4: "https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4",
  vid5: "https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4"
};

export const REELS_DATA = [
  { _id: "r1", userId: "u_carry", caption: "New setup is insane! Let's get these dubs. 🎮🔥", likes: "2.5M", comments: "125K", mediaUrl: vids.vid1, poster: "https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=400" },
  { _id: "r2", userId: "u_mrbeast", caption: "I bought an entire island just to play hide and seek! 🏝️💰", likes: "8.9M", comments: "450K", mediaUrl: vids.vid2, poster: "https://images.unsplash.com/photo-1555861496-faa3eaf5912c?q=80&w=400" },
  { _id: "r3", userId: "u_prajakta", caption: "Desi moms when guests come over... 😂🏡", likes: "1.1M", comments: "45K", mediaUrl: vids.vid3, poster: "https://images.unsplash.com/photo-1513151233558-d860c5398176?q=80&w=400" },
  { _id: "r4", userId: "u_mkbhd", caption: "This new transparent phone concept is wild. 📱👀", likes: "950K", comments: "15K", mediaUrl: vids.vid4, poster: "https://images.unsplash.com/photo-1511385348-a52b4a160dc2?q=80&w=400" },
  { _id: "r5", userId: "u_bhuvan", caption: "Titu Mama strikes again! 😂", likes: "2.1M", comments: "30K", mediaUrl: vids.vid5, poster: "https://images.unsplash.com/photo-1445205170230-053b83016050?q=80&w=400" },
];

// 🚀 25 MASSIVE CINEMATIC MOCK POSTS
export const POSTS_DATA = [
  { _id: "p1", userId: "u_mkbhd", caption: "Testing the new matte black setup. Looks unreal. ⬛️📱", likes: "145K", mediaUrl: "https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?q=80&w=1000", createdAt: Date.now() - 3600000 },
  { _id: "p2", userId: "u_mrbeast", caption: "Who wants a Tesla? 🚗💨", likes: "5.4M", mediaUrl: "https://images.unsplash.com/photo-1560958089-b8a1929cea89?q=80&w=1000", createdAt: Date.now() - 7200000 },
  { _id: "p3", userId: "u_emma", caption: "Coffee run in NYC. ☕️🗽", likes: "1.2M", mediaUrl: "https://images.unsplash.com/photo-1497935586351-b67a49e012bf?q=80&w=1000", createdAt: Date.now() - 86400000 },
  { _id: "p4", userId: "u_carry", caption: "Late night grinds. 🎮⚡", likes: "3.2M", mediaUrl: "https://images.unsplash.com/photo-1555680202-c86f0e12f086?q=80&w=1000", createdAt: Date.now() - 172800000 },
  { _id: "p5", userId: "u_bhuvan", caption: "Mumbai sunsets hit different. 🌇❤️", likes: "2.1M", mediaUrl: "https://images.unsplash.com/photo-1529253355930-ddbe423a2ac7?q=80&w=1000", createdAt: Date.now() - 259200000 },
  { _id: "p6", userId: "u_kai", caption: "W stream tonight boys! 🔥", likes: "1.8M", mediaUrl: "https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=1000", createdAt: Date.now() - 300000000 },
  { _id: "p7", userId: "u_mkbhd", caption: "Is this the camera of the year? 🎥👀", likes: "890K", mediaUrl: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?q=80&w=1000", createdAt: Date.now() - 3600000 },
  { _id: "p8", userId: "u_ashish", caption: "When the boys link up! 😂🍔", likes: "1.4M", mediaUrl: "https://images.unsplash.com/photo-1511895426328-dc8714191300?q=80&w=1000", createdAt: Date.now() - 3600000 },
  { _id: "p9", userId: "u_prajakta", caption: "Just existing today. ✨", likes: "980K", mediaUrl: "https://images.unsplash.com/photo-1513151233558-d860c5398176?q=80&w=1000", createdAt: Date.now() - 3600000 },
  { _id: "p10", userId: "u_mrbeast", caption: "I bought a mountain. Next video is crazy! ⛰️", likes: "6.2M", mediaUrl: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?q=80&w=1000", createdAt: Date.now() - 3600000 },
  { _id: "p11", userId: "u_emma", caption: "Abstract thoughts. 🎨", likes: "1.1M", mediaUrl: "https://images.unsplash.com/photo-1541701494587-cb58502866ab?q=80&w=1000", createdAt: Date.now() - 3600000 },
  { _id: "p12", userId: "u_mkbhd", caption: "Future of design is here. 🏎️", likes: "1.5M", mediaUrl: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?q=80&w=1000", createdAt: Date.now() - 3600000 },
  { _id: "p13", userId: "u_carry", caption: "Cyberpunk vibes today. 🦾", likes: "2.8M", mediaUrl: "https://images.unsplash.com/photo-1515630278258-407f66498911?q=80&w=1000", createdAt: Date.now() - 3600000 },
  { _id: "p14", userId: "u_bhuvan", caption: "On set. Big things coming! 🎬", likes: "1.9M", mediaUrl: "https://images.unsplash.com/photo-1598899134739-24c46f58b8c0?q=80&w=1000", createdAt: Date.now() - 3600000 },
  { _id: "p15", userId: "u_kai", caption: "New kicks just arrived. 👟🔥", likes: "2.2M", mediaUrl: "https://images.unsplash.com/photo-1552346154-21d32810baa3?q=80&w=1000", createdAt: Date.now() - 3600000 },
  { _id: "p16", userId: "u_emma", caption: "Architecture in Europe is unmatched. 🏛️", likes: "1.4M", mediaUrl: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?q=80&w=1000", createdAt: Date.now() - 3600000 },
  { _id: "p17", userId: "u_mkbhd", caption: "Clean minimal desk setups only. 💻", likes: "1.7M", mediaUrl: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?q=80&w=1000", createdAt: Date.now() - 3600000 },
  { _id: "p18", userId: "u_mrbeast", caption: "Giving away $1M in this exact room. 💰", likes: "7.1M", mediaUrl: "https://images.unsplash.com/photo-1550565118-3a14e8d0386f?q=80&w=1000", createdAt: Date.now() - 3600000 },
  { _id: "p19", userId: "u_prajakta", caption: "Outfit of the day! 👗✨", likes: "1.2M", mediaUrl: "https://images.unsplash.com/photo-1483985988355-763728e1935b?q=80&w=1000", createdAt: Date.now() - 3600000 },
  { _id: "p20", userId: "u_ashish", caption: "Woke up and chose chaos. 🌪️", likes: "1.6M", mediaUrl: "https://images.unsplash.com/photo-1506157786151-b8491531f063?q=80&w=1000", createdAt: Date.now() - 3600000 },
  { _id: "p21", userId: "u_carry", caption: "Neon lights and late nights. 🌆", likes: "2.4M", mediaUrl: "https://images.unsplash.com/photo-1555861496-faa3eaf5912c?q=80&w=1000", createdAt: Date.now() - 3600000 },
  { _id: "p22", userId: "u_bhuvan", caption: "Lost in the wild. 🌲", likes: "1.5M", mediaUrl: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?q=80&w=1000", createdAt: Date.now() - 3600000 },
  { _id: "p23", userId: "u_mkbhd", caption: "Sound quality on these is insane. 🎧", likes: "1.1M", mediaUrl: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=1000", createdAt: Date.now() - 3600000 },
  { _id: "p24", userId: "u_emma", caption: "Quiet mornings. 📖", likes: "1.3M", mediaUrl: "https://images.unsplash.com/photo-1463320726281-696a485928c7?q=80&w=1000", createdAt: Date.now() - 3600000 },
  { _id: "p25", userId: "u_mrbeast", caption: "Just casually flying to space today. 🚀", likes: "8.5M", mediaUrl: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=1000", createdAt: Date.now() - 3600000 },
];

export const VLOGS_DATA = [
  { _id: "v1", userId: "u_mrbeast", caption: "Surviving 50 Hours In Antarctica 🥶", likes: "14M", mediaUrl: "https://storage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4", poster: "https://images.unsplash.com/photo-1517411032315-54ef2cb783bb?q=80&w=1200" },
  { _id: "v2", userId: "u_mkbhd", caption: "Studio Tour 2026", likes: "5.1M", mediaUrl: "https://storage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4", poster: "https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=1200" },
];

export const getHydratedReels = () => REELS_DATA.map(r => ({ ...r, user: USERS[r.userId] }));
export const getHydratedPosts = () => POSTS_DATA.map(p => ({ ...p, user: USERS[p.userId] }));
export const getHydratedVlogs = () => VLOGS_DATA.map(v => ({ ...v, user: USERS[v.userId] }));
export const getUserProfile = (id) => USERS[id];
export const getUserContent = (id) => ({
  posts: getHydratedPosts().filter(p => p.userId === id),
  reels: getHydratedReels().filter(r => r.userId === id),
  vlogs: getHydratedVlogs().filter(v => v.userId === id)
});