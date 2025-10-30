export default function RightPanel({ online = [], now = [] }) {
  return (
    <aside style={{ width: 300, flex: "0 0 300px", padding: 14 }}>
      <div style={{ background: "#161616", borderRadius: 14, padding: 12 }}>
        <div style={{ fontWeight: 800, marginBottom: 10 }}>What they’re listening to</div>
        <div style={{ display: "grid", gap: 10 }}>
          {now.length ? now.map(n => (
            <div key={n.user} style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{
                width: 36, height: 36, borderRadius: "50%",
                background: "#222", display: "grid", placeItems: "center",
                color: "#1db954", fontWeight: 800
              }}>
                {n.user.slice(0,1).toUpperCase()}
              </div>
              <div style={{ lineHeight: 1.2 }}>
                <div style={{ color: "#fff", fontWeight: 700 }}>{n.user}</div>
                <div style={{ color: "#9a9a9a", fontSize: 13 }}>{n.title} — {n.artist}</div>
              </div>
            </div>
          )) : <div style={{ color: "#888" }}>No one is listening right now</div>}
        </div>
      </div>

      <div style={{ background: "#161616", borderRadius: 14, padding: 12, marginTop: 12 }}>
        <div style={{ fontWeight: 800, marginBottom: 10 }}>Online ({online.length})</div>
        <div style={{ display: "grid", gap: 8 }}>
          {online.length ? online.map(u => (
            <div key={u} style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span style={{ width: 8, height: 8, background: "#22c55e", borderRadius: "50%" }} />
              <div style={{ color: "#ddd" }}>{u}</div>
            </div>
          )) : <div style={{ color: "#888" }}>Nobody online</div>}
        </div>
      </div>
    </aside>
  );
}
