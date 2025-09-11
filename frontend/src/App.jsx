import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Events from "./pages/Events";
import EventDetails from "./pages/EventDetails";
import MyTickets from "./pages/MyTickets";
import AdminDashboard from "./pages/AdminDashboard";
import Login from "./pages/Login";
import Register from "./pages/Register";
import AddEvent from "./pages/AddEvent";

export default function App() {
  const user = JSON.parse(localStorage.getItem("user"));

  return (
    <Router>
      {user && <Navbar />}
      <Routes>
        {/* home */}
        <Route path="/" element={user ? <Home /> : <Navigate to="/login" />} />

        {/* auth */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* user routes */}
        <Route path="/events" element={user ? <Events /> : <Navigate to="/login" />} />
        <Route path="/events/:id" element={user ? <EventDetails /> : <Navigate to="/login" />} />
        <Route path="/my-tickets" element={user ? <MyTickets /> : <Navigate to="/login" />} />

        {/* admin only */}
        <Route path="/admin-dashboard" element={user?.role === "admin" ? <AdminDashboard /> : <Navigate to="/" />} />
        <Route path="/events/new" element={user?.role === "admin" ? <AddEvent /> : <Navigate to="/" />} />
        <Route path="/events/edit/:id" element={user?.role === "admin" ? <AddEvent /> : <Navigate to="/" />} />

        {/* fallback */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
}
