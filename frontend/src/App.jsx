import { useEffect, useRef, useState } from "react";
import axios from "axios";
import { socket } from "./socket";
import Sidebar from "./components/Sidebar";
import RightPanel from "./components/RightPanel";
import TracksPage from "./pages/TracksPage";

const API = import.meta.env.VITE_API_URL || "http://localhost:5001";
const myName = `User-${Math.floor(Math.random() * 9999)}`;

// fallback assets
const PLACEHOLDER_COVER = "/assets/album-placeholder.png"; // put a small png/svg in /public/assets

// normalize a track object from API or socket event -> shape your UI expects
function normalizeTrack(t) {
  return {
    id: t.id,
    title: t.title,
    artist: t.artist ?? "Unknown",
    album: t.album ?? "Single",
    albumId: t.albumId,
    // backend might send audioUrl; UI expects url
    url: t.audioUrl || t.url || "",
    // try coverUrl, else fallback
    cover: t.cover || t.coverUrl || PLACEHOLDER_COVER,
    duration: t.duration ?? 0,
  };
}

export default function App() {
  const [albums, setAlbums] = useState([]);
  const [tracks, setTracks] = useState([]);
  const [queue, setQueue] = useState([]);
  const [idx, setIdx] = useState(-1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.8);
  const [online, setOnline] = useState([]);
  const [now, setNow] = useState([]);

  const audioRef = useRef(null);
  const current = idx >= 0 ? queue[idx] : null;

  // init + sockets
  useEffect(() => {
    // hello/presence hooks (if your backend implements them)
    socket.emit("auth:hello", { name: myName });
    socket.on("presence:update", setOnline);
    socket.on("now:playing", setNow);

    // load albums
    axios.get(`${API}/api/albums`).then((r) => setAlbums(r.data));

    // load tracks and seed queue
    axios.get(`${API}/api/tracks`).then((r) => {
      const list = (r.data || []).map(normalizeTrack);
      setTracks(list);
      setQueue(list);
    });

    // player control from other clients
    const onPlay = ({ track }) => {
      if (current?.id === track?.id) {
        audioRef.current?.play();
        setIsPlaying(true);
      }
    };
    const onPause = () => {
      audioRef.current?.pause();
      setIsPlaying(false);
    };
    socket.on("player:play", onPlay);
    socket.on("player:pause", onPause);

    // 🔴 NEW: realtime new track event
    const onTrackCreated = (payload) => {
      const t = normalizeTrack(payload);
      // prepend to tracks list
      setTracks((prev) => [t, ...prev]);
      // also add to end of queue so "next" cycles through
      setQueue((prev) => [...prev, t]);
    };
    socket.on("track:created", onTrackCreated);

    return () => {
      socket.off("presence:update", setOnline);
      socket.off("now:playing", setNow);
      socket.off("player:play", onPlay);
      socket.off("player:pause", onPause);
      socket.off("track:created", onTrackCreated);
    };
  }, [current?.id]);

  // apply volume to <audio>
  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume;
  }, [volume]);

  const playTrack = (t) => {
    const newIdx = queue.findIndex((x) => x.id === t.id);
    if (newIdx < 0) return;
    setIdx(newIdx);
    setTimeout(() => {
      audioRef.current?.play();
      setIsPlaying(true);
      socket.emit("player:play", { user: myName, track: t });
    }, 0);
  };

  const togglePlay = () => {
    if (!current || !audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
      socket.emit("player:pause", { user: myName, trackId: current.id });
    } else {
      audioRef.current.play();
      setIsPlaying(true);
      socket.emit("player:play", { user: myName, track: current });
    }
  };

  const next = () => {
    if (!queue.length) return;
    const n = (idx + 1) % queue.length;
    setIdx(n);
    setTimeout(() => {
      audioRef.current?.play();
      setIsPlaying(true);
      socket.emit("player:play", { user: myName, track: queue[n] });
    }, 0);
  };

  const prev = () => {
    if (!queue.length) return;
    const p = (idx - 1 + queue.length) % queue.length;
    setIdx(p);
    setTimeout(() => {
      audioRef.current?.play();
      setIsPlaying(true);
      socket.emit("player:play", { user: myName, track: queue[p] });
    }, 0);
  };

  // UI cards/rows
  const Card = ({ t }) => {
    const cover = t.cover || PLACEHOLDER_COVER;
    return (
      <div
        style={{
          background: "#1e1e1e",
          borderRadius: 14,
          padding: 12,
          width: 220,
          display: "flex",
          flexDirection: "column",
          gap: 10,
        }}
      >
        <img
          src={cover}
          alt={t.title}
          style={{ width: "100%", height: 160, objectFit: "cover", borderRadius: 10 }}
          onError={(e) => {
            e.currentTarget.src = PLACEHOLDER_COVER;
          }}
        />
        <div style={{ fontWeight: 800 }}>{t.title}</div>
        <div style={{ color: "#9a9a9a", fontSize: 13 }}>{t.artist}</div>
        <button
          onClick={() => playTrack(t)}
          style={{
            marginTop: 4,
            padding: "10px 14px",
            borderRadius: 10,
            border: "1px solid #2a2a2a",
            background: "#1db954",
            color: "#111",
            fontWeight: 800,
          }}
        >
          ▶ Play
        </button>
      </div>
    );
  };

  const Row = ({ title, items }) => (
    <section style={{ marginTop: 18 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h3 style={{ margin: "0 0 10px 0" }}>{title}</h3>
        <span style={{ color: "#9a9a9a", fontSize: 14, cursor: "pointer" }}>Show all</span>
      </div>
      <div className="scroll-row">
        {items.map((t) => (
          <Card key={t.id} t={t} />
        ))}
      </div>
    </section>
  );

  return (
    <div style={{ display: "flex", background: "#0e0e0e", color: "#fff", minHeight: "100vh" }}>
      {/* Left */}
      <Sidebar albums={albums} />

      {/* Middle */}
      <main style={{ flex: 1, padding: "14px 14px 100px" }}>
        <header
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 8,
          }}
        >
          <div style={{ fontWeight: 900, fontSize: 28 }}>Good afternoon</div>
          <div style={{ display: "flex", gap: 10 }}>
            <a
              href="/admin"
              style={{
                padding: "8px 12px",
                borderRadius: 999,
                background: "#1f2937",
                color: "#fff",
                textDecoration: "none",
              }}
            >
              Admin Dashboard
            </a>
          </div>
        </header>

        <Row title="Good afternoon" items={tracks.slice(0, 6)} />
        <Row title="Made For You" items={tracks.slice().reverse()} />
        <Row title="Trending" items={tracks} />

        {/* 🔵 Live feed section (no router needed) */}
        <div style={{ marginTop: 40 }}>
          <h2 style={{ fontWeight: 900, fontSize: 24, marginBottom: 10 }}>Live Track Feed</h2>
          <TracksPage />
        </div>
      </main>

      {/* Right */}
      <RightPanel online={online} now={now} />

      {/* Player bar */}
      <div className="playerbar">
        <button onClick={prev} disabled={!current} className="icon-btn">
          ⏮️
        </button>
        <button onClick={togglePlay} disabled={!current} className="pill-btn">
          {isPlaying ? "Pause" : "Play"}
        </button>
        <button onClick={next} disabled={!queue.length} className="icon-btn">
          ⏭️
        </button>

        <div className="track-label">
          {current ? `${current.title} — ${current.artist}` : "Select a track"}
        </div>

        <div className="volume">
          <span>🔈</span>
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={volume}
            onChange={(e) => setVolume(Number(e.target.value))}
          />
        </div>

        <audio ref={audioRef} src={current?.url || ""} />
      </div>
    </div>
  );
}
