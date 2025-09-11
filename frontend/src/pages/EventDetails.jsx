import React, { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import api from "../api/axios";

export default function EventDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [selectedSeat, setSelectedSeat] = useState(null);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) setUser(JSON.parse(storedUser));

    const fetchEvent = async () => {
      try {
        const { data } = await api.get(`/events/${id}`);
        setEvent(data);
      } catch (e) {
        setErr(e.response?.data?.msg || "Failed to load event");
      } finally {
        setLoading(false);
      }
    };
    fetchEvent();
  }, [id]);

  const handleBook = async () => {
    if (!selectedSeat) {
      alert("Please select a seat before booking!");
      return;
    }
    try {
      await api.post("/tickets/book", { eventId: id, seatNumber: selectedSeat });
      alert("Ticket booked successfully!");
      navigate("/my-tickets");
    } catch (e) {
      alert(e.response?.data?.msg || "Booking failed");
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this event?")) return;
    try {
      await api.delete(`/events/${id}`);
      alert("Event deleted successfully!");
      navigate("/events");
    } catch (e) {
      alert(e.response?.data?.msg || "Delete failed");
    }
  };

  if (loading) return <p className="text-center mt-4">Loading...</p>;
  if (err) return <div className="alert alert-danger">{err}</div>;
  if (!event) return <p className="text-center mt-4">Event not found</p>;

  return (
    <div className="container mt-4">
      <h2>{event.title}</h2>
      <p>{event.description}</p>
      <p>
        <strong>Date:</strong> {new Date(event.date).toLocaleString()}
      </p>
      <p>
        <strong>Venue:</strong> {event.venue}
      </p>
      <p>
        <strong>Price:</strong> ${event.price}
      </p>
      <p>
        <strong>Seats Available:</strong>{" "}
        {event.seats.filter((s) => !s.isBooked).length} / {event.capacity}
      </p>

      {/* ===== Seat Selection Grid ===== */}
      <h5 className="mt-4">Select Your Seat:</h5>
      <div
        className="d-flex flex-wrap gap-2 mt-2"
        style={{ maxWidth: "500px" }}
      >
        {event.seats.map((seat) => (
          <button
            key={seat.seatNumber}
            className={`btn ${
              seat.isBooked
                ? "btn-secondary"
                : selectedSeat === seat.seatNumber
                ? "btn-success"
                : "btn-outline-primary"
            }`}
            disabled={seat.isBooked}
            onClick={() => setSelectedSeat(seat.seatNumber)}
          >
            {seat.seatNumber}
          </button>
        ))}
      </div>

      {/* ===== Buttons ===== */}
      <div className="mt-4">
        {user?.role === "user" && (
          <button className="btn btn-success me-2" onClick={handleBook}>
            Confirm Booking
          </button>
        )}

        {user?.role === "admin" && (
          <>
            <Link
              to={`/events/edit/${event._id}`}
              className="btn btn-warning me-2"
            >
              Edit
            </Link>
            <button className="btn btn-danger" onClick={handleDelete}>
              Delete
            </button>
          </>
        )}
      </div>
    </div>
  );
}




