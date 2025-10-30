import { useEffect, useRef, useState } from "react";
import { socket } from "../socket";

const myName = `User-${Math.floor(Math.random()*9999)}`;

export default function Chat() {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const listRef = useRef(null);

  useEffect(() => {
    socket.emit("auth:hello", { name: myName });
    const onMsg = (m) => setMessages(prev => [...prev, m]);
    socket.on("chat:message", onMsg);
    return () => socket.off("chat:message", onMsg);
  }, []);

  useEffect(() => {
    listRef.current?.scrollTo(0, listRef.current.scrollHeight);
  }, [messages]);

  const send = () => {
    const t = text.trim();
    if (!t) return;
    socket.emit("chat:message", { from: myName, text: t });
    setText("");
  };

  const onKey = (e) => { if (e.key === "Enter") send(); };

  return (
    <div style={{ padding:16 }}>
      <h2>💬 Real-time Chat</h2>
      <p style={{ opacity:.7 }}>Tip: use <code>/bot your question</code> to ask the helper bot.</p>

      <div ref={listRef} style={{ background:"#131313", borderRadius:8, height:"60vh", overflow:"auto", padding:12, marginTop:12 }}>
        {messages.map(m => (
          <div key={m.id} style={{ marginBottom:8 }}>
            <b>{m.from}</b>: {m.text}
          </div>
        ))}
      </div>

      <div style={{ marginTop:12, display:"flex", gap:8 }}>
        <input
          value={text}
          onChange={e=>setText(e.target.value)}
          onKeyDown={onKey}
          placeholder="Type a message or /bot help"
          style={{ flex:1, padding:10, borderRadius:8, border:"1px solid #2a2a2a", background:"#181818", color:"#fff" }}
        />
        <button onClick={send} style={{ padding:"10px 16px", borderRadius:8, background:"#1db954", color:"#000", fontWeight:700 }}>
          Send
        </button>
      </div>
    </div>
  );
}
