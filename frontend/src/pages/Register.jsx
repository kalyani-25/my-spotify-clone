import { useState } from "react";
import axios from "axios";
const API = import.meta.env.VITE_API_URL || "http://localhost:5001";

export default function Register() {
  const [name,setName]=useState("");
  const [email,setEmail]=useState("");
  const [password,setPassword]=useState("");
  const submit=async()=>{
    try{
      await axios.post(`${API}/api/auth/register`,{name,email,password});
      alert("Registered! Please log in."); window.location.href="/login";
    }catch(e){alert(e.response?.data?.error||"Error");}
  };
  return (
    <div style={{padding:40}}>
      <h2>Create Account</h2>
      <input value={name} onChange={e=>setName(e.target.value)} placeholder="Name"/><br/>
      <input value={email} onChange={e=>setEmail(e.target.value)} placeholder="Email"/><br/>
      <input type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Password"/><br/>
      <button onClick={submit}>Sign Up</button>
    </div>
  );
}
