import { useState } from "react";
import axios from "axios";
const API = import.meta.env.VITE_API_URL || "http://localhost:5001";

export default function Login() {
  const [email,setEmail]=useState("");
  const [password,setPassword]=useState("");
  const submit=async()=>{
    try{
      const r=await axios.post(`${API}/api/auth/login`,{email,password});
      localStorage.setItem("TOKEN",r.data.token);
      localStorage.setItem("NAME",r.data.name);
      window.location.href="/";
    }catch(e){alert(e.response?.data?.error||"Login failed");}
  };
  return (
    <div style={{padding:40}}>
      <h2>Login</h2>
      <input value={email} onChange={e=>setEmail(e.target.value)} placeholder="Email"/><br/>
      <input type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Password"/><br/>
      <button onClick={submit}>Login</button>
      <p><a href="/register">Create account</a></p>
    </div>
  );
}
