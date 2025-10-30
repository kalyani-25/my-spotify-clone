import { useEffect, useState } from "react";
import axios from "axios";
const API = import.meta.env.VITE_API_URL || "http://localhost:5001";

export default function Analytics() {
  const [data, setData] = useState(null);
  useEffect(() => { axios.get(`${API}/api/analytics`).then(r => setData(r.data)); }, []);

  if (!data) return <div style={{ padding:16 }}>Loading…</div>;

  return (
    <div style={{ padding:16 }}>
      <h2>📊 Analytics (in-memory)</h2>
      <div style={{ marginTop:12, background:"#151515", padding:12, borderRadius:8 }}>
        <div>Total play events: <b>{data.totalPlayEvents}</b></div>
        <div>Messages sent: <b>{data.messagesSent}</b></div>
        <div>Online users: <b>{data.onlineCount}</b></div>
      </div>
      <h3 style={{ marginTop:16 }}>Plays per Track</h3>
      <div style={{ background:"#151515", padding:12, borderRadius:8 }}>
        {Object.keys(data.playsPerTrack).length === 0 ? (
          <div style={{ opacity:.6 }}>No plays yet</div>
        ) : (
          Object.entries(data.playsPerTrack).map(([trackId, count]) => (
            <div key={trackId} style={{ marginBottom:6 }}>
              Track {trackId}: <b>{count}</b>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
