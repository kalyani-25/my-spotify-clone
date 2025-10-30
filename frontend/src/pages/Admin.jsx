import { useEffect, useState } from "react";
import axios from "axios";
const API = import.meta.env.VITE_API_URL || "http://localhost:5001";
const TOKEN = "local-admin";

export default function Admin() {
  const [albums, setAlbums] = useState([]);
  const [albumTitle, setAlbumTitle] = useState("");
  const [albumCover, setAlbumCover] = useState("");
  const [t, setT] = useState({ albumId:"", title:"", artist:"", url:"", cover:"" });

  useEffect(() => { axios.get(`${API}/api/albums`).then(r => setAlbums(r.data)); }, []);

  const addAlbum = async () => {
    const res = await axios.post(`${API}/api/albums`,
      { title: albumTitle, cover: albumCover },
      { headers: { "X-ADMIN-TOKEN": TOKEN } }
    );
    setAlbums(a => [...a, res.data]);
    setAlbumTitle(""); setAlbumCover("");
  };

  const addTrack = async () => {
    await axios.post(`${API}/api/tracks`, t, { headers: { "X-ADMIN-TOKEN": TOKEN } });
    alert("Track added!");
    setT({ albumId:"", title:"", artist:"", url:"", cover:"" });
  };

  const inp = { display:"block", width:"100%", margin:"6px 0", padding:"10px 12px", borderRadius:8, border:"1px solid #2a2a2a", background:"#181818", color:"#fff" };
  const btn = { padding:"10px 16px", borderRadius:8, background:"#1db954", color:"#000", fontWeight:700, marginTop:8 };

  return (
    <div style={{ padding:16 }}>
      <h2>👨🏼‍💼 Admin (Local)</h2>

      <div style={{ marginTop:16, background:"#151515", padding:12, borderRadius:8 }}>
        <h3>Add Album</h3>
        <input value={albumTitle} onChange={e=>setAlbumTitle(e.target.value)} placeholder="Title" style={inp}/>
        <input value={albumCover} onChange={e=>setAlbumCover(e.target.value)} placeholder="Cover URL (optional)" style={inp}/>
        <button onClick={addAlbum} style={btn}>Create Album</button>
      </div>

      <div style={{ marginTop:16, background:"#151515", padding:12, borderRadius:8 }}>
        <h3>Add Track</h3>
        <select value={t.albumId} onChange={e=>setT(p=>({...p, albumId:e.target.value}))} style={inp}>
          <option value="">Select album</option>
          {albums.map(a => <option key={a.id} value={a.id}>{a.title}</option>)}
        </select>
        <input value={t.title} onChange={e=>setT(p=>({...p, title:e.target.value}))} placeholder="Title" style={inp}/>
        <input value={t.artist} onChange={e=>setT(p=>({...p, artist:e.target.value}))} placeholder="Artist" style={inp}/>
        <input value={t.url} onChange={e=>setT(p=>({...p, url:e.target.value}))} placeholder="MP3 URL" style={inp}/>
        <input value={t.cover} onChange={e=>setT(p=>({...p, cover:e.target.value}))} placeholder="Cover URL (optional)" style={inp}/>
        <button onClick={addTrack} style={btn}>Create Track</button>
      </div>
    </div>
  );
}
