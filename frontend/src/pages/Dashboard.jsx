import { useAuth } from "../context/AuthContext";
import { Link } from "react-router-dom";

export default function Dashboard() {
  const { user, logout } = useAuth();

  return (
    <div className="container mt-5">
      <h2>User Dashboard</h2>
      {user ? (
        <>
          <div className="card p-3 mb-3">
            <h5>Welcome, {user.name}</h5>
            <p><strong>Email:</strong> {user.email}</p>
            <p><strong>Role:</strong> {user.role}</p>
          </div>

          <div className="d-flex gap-2">
            <Link to="/events" className="btn btn-primary">
              Browse Events
            </Link>
            <Link to="/mytickets" className="btn btn-success">
              My Tickets
            </Link>
            {user.role === "admin" && (
              <Link to="/admin" className="btn btn-warning">
                Admin Dashboard
              </Link>
            )}
            <button onClick={logout} className="btn btn-danger">
              Logout
            </button>
          </div>
        </>
      ) : (
        <p>Please <Link to="/login">login</Link> to view your dashboard.</p>
      )}
    </div>
  );
}

