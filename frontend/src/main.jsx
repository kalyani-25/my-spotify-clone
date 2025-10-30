import React from "react";
import ReactDOM from "react-dom/client";
import { createBrowserRouter, RouterProvider, Link } from "react-router-dom";
import App from "./App.jsx";
import Chat from "./pages/Chat.jsx";
import Admin from "./pages/Admin.jsx";
import Analytics from "./pages/Analytics.jsx";
import "./index.css";

const Layout = ({ children }) => (
  <div style={{ background:"#0e0e0e", color:"#fff", minHeight:"100vh", fontFamily:"system-ui" }}>
    <nav style={{ display:"flex", gap:16, padding:12, borderBottom:"1px solid #222" }}>
      <Link to="/" style={{ color:"#1db954", fontWeight:700 }}>Home</Link>
      <Link to="/chat" style={{ color:"#fff" }}>Chat</Link>
      <Link to="/admin" style={{ color:"#fff" }}>Admin</Link>
      <Link to="/analytics" style={{ color:"#fff" }}>Analytics</Link>
    </nav>
    <div>{children}</div>
  </div>
);

const router = createBrowserRouter([
  { path: "/", element: <Layout><App/></Layout> },
  { path: "/chat", element: <Layout><Chat/></Layout> },
  { path: "/admin", element: <Layout><Admin/></Layout> },
  { path: "/analytics", element: <Layout><Analytics/></Layout> }
]);

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <RouterProvider router={router} />
  </React.StrictMode>
);

