import React, { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../api/axios";
import { useEffect } from "react";

export default function AddEvent() {
  const { id } = useParams(); // for edit mode
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState("");
  const [venue, setVenue] = useState("");
  const [price, setPrice] = useState("");
  const [capacity, setCapacity] = useState("");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  // Load existing event for editing
  useEffect(() => {
    if (id && id !== "new") {
      const fetchEvent = async () => {
        try {
          const { data } = await api.get(`/events/${id}`);
          setTitle(data.title);
          setDescription(data.description);
          setDate(new Date(data.date).toISOString().slice(0, 16));
          setVenue(data.venue);
          setPrice(data.price);
          setCapacity(data.capacity);
        } catch (e) {
          console.error(e);
          setErr(e.response?.data?.msg || "Failed to load event");
        }
      };
      fetchEvent();
    }
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErr("");
    try {
      const body = { title, description, date, venue, price, capacity };
      if (id && id !== "new") {
        await api.put(`/events/${id}`, body);
        alert("Event updated successfully!");
      } else {
        await api.post("/events", body);
        alert("Event created successfully!");
      }
      navigate("/events");
    } catch (e) {
      console.error(e);
      setErr(e.response?.data?.msg || "Failed to save event");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mt-4" style={{ maxWidth: "600px" }}>
      <h2>{id && id !== "new" ? "Edit Event" : "Create Event"}</h2>
      {err && <div className="alert alert-danger">{err}</div>}
      <form onSubmit={handleSubmit}>
        <input
          className="form-control mb-2"
          type="text"
          placeholder="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
        <textarea
          className="form-control mb-2"
          placeholder="Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          required
        />
        <input
          className="form-control mb-2"
          type="datetime-local"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          required
        />
        <input
          className="form-control mb-2"
          type="text"
          placeholder="Venue"
          value={venue}
          onChange={(e) => setVenue(e.target.value)}
          required
        />
        <input
          className="form-control mb-2"
          type="number"
          placeholder="Price"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          required
        />
        <input
          className="form-control mb-2"
          type="number"
          placeholder="Capacity"
          value={capacity}
          onChange={(e) => setCapacity(e.target.value)}
          required
        />
        <button className="btn btn-primary w-100" disabled={loading}>
          {loading ? "Saving..." : "Save Event"}
        </button>
      </form>
    </div>
  );
}
