
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErr("");
    const res = await register(name, email, password);
    if (res.ok) {
      
      const raw = localStorage.getItem("user");
      if (raw) navigate("/");
      else navigate("/login");
    } else {
      setErr(res.msg || "Register failed");
    }
  };

  return (
    <div className="container" style={{ maxWidth: 520 }}>
      <div className="card mt-5 shadow-sm">
        <div className="card-body">
          <h3 className="card-title mb-3">Create your account</h3>
          {err && <div className="alert alert-danger">{err}</div>}
          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label">Name</label>
              <input type="text" className="form-control" value={name} onChange={e=>setName(e.target.value)} required/>
            </div>
            <div className="mb-3">
              <label className="form-label">Email</label>
              <input type="email" className="form-control" value={email} onChange={e=>setEmail(e.target.value)} required/>
            </div>
            <div className="mb-3">
              <label className="form-label">Password</label>
              <input type="password" className="form-control" value={password} onChange={e=>setPassword(e.target.value)} required/>
            </div>
            <button className="btn btn-success w-100">Register</button>
          </form>
        </div>
      </div>
    </div>
  );
}



