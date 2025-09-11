import React, { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";

export default function Home() {
  const raw = localStorage.getItem("user");
  const user = raw ? JSON.parse(raw) : null;
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      if (user.role === "admin") {
        navigate("/admin/dashboard");
      } else {
        navigate("/events");
      }
    }
  }, [user, navigate]);

  return (
    <div className="container mt-5">
      <div className="jumbotron p-4 bg-dark text-white rounded shadow-sm text-center">
        <h1 className="display-6">Welcome to EventX Studio</h1>
        <p className="lead">
          Manage and attend events easily — book seats, generate QR tickets, and
          view analytics.
        </p>

        {!user && (
          <div>
            <Link className="btn btn-primary me-2" to="/login">
              Login
            </Link>
            <Link className="btn btn-success" to="/register">
              Register
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}





