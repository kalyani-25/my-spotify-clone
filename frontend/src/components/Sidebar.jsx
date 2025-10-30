import { Link, useLocation } from "react-router-dom";

export default function Sidebar({ albums = [] }) {
  const { pathname } = useLocation();
  const Item = ({ to, children }) => (
    <Link
      to={to}
      style={{
        display: "flex", alignItems: "center", gap: 10,
        padding: "10px 12px", borderRadius: 10,
        color: pathname === to ? "#111" : "#ddd",
        background: pathname === to ? "#1db954" : "transparent",
        fontWeight: 600, textDecoration: "none"
      }}
    >
      {children}
    </Link>
  );

  return (
    <aside style={{ width: 260, flex: "0 0 260px", padding: 14 }}>
      <div style={{ background: "#161616", borderRadius: 14, padding: 12 }}>
        <div style={{ display: "grid", gap: 6 }}>
          <Item to="/">🏠 Home</Item>
          <Item to="/chat">💬 Messages</Item>
          <Item to="/admin">🧑‍💼 Admin</Item>
          <Item to="/analytics">📊 Analytics</Item>
        </div>
      </div>

      <div style={{ marginTop: 12, background: "#161616", borderRadius: 14, padding: 12 }}>
        <div style={{ fontWeight: 700, color: "#aaa", marginBottom: 8 }}>Playlists</div>
        <div style={{ display: "grid", gap: 8 }}>
          {albums.length ? albums.map(a => (
            <div key={a.id} style={{ display: "flex", gap: 10, alignItems: "center" }}>
              <img src={a.cover || `https://picsum.photos/seed/${a.id}/48`} alt="" width="40" height="40" style={{ borderRadius: 6, objectFit: "cover" }}/>
              <div style={{ lineHeight: 1.2 }}>
                <div style={{ color: "#fff" }}>{a.title}</div>
                <div style={{ color: "#888", fontSize: 12 }}>Album • Various Artists</div>
              </div>
            </div>
          )) : <div style={{ color: "#777", fontSize: 14 }}>No playlists yet</div>}
        </div>
      </div>
    </aside>
  );
}
