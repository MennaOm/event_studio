import React from "react";
import { Link, useNavigate } from "react-router-dom";

export default function Navbar() {
  const navigate = useNavigate();
  const raw = localStorage.getItem("user");
  const user = raw ? JSON.parse(raw) : null;

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark px-3">
      <Link className="navbar-brand fw-bold" to="/">EventX</Link>
      <div className="ms-auto">
        {!user ? (
          <>
            <Link className="btn btn-outline-light me-2" to="/login">Login</Link>
            <Link className="btn btn-primary" to="/register">Register</Link>
          </>
        ) : (
          <>
            <Link className="btn btn-outline-light me-2" to="/events">Events</Link>
            <Link className="btn btn-outline-light me-2" to="/my-tickets">My Tickets</Link>
            {user.role === "admin" && (
              <Link className="btn btn-warning me-2" to="/admin-dashboard">Admin</Link>
            )}
            <button className="btn btn-danger" onClick={handleLogout}>Logout</button>
          </>
        )}
      </div>
    </nav>
  );
}








