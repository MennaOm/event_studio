import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../api/axios";

export default function EventForm({ mode }) {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    date: "",
    venue: "",
    price: "",
    capacity: "",
  });

  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  
  useEffect(() => {
    if (mode === "edit" && id) {
      const fetchEvent = async () => {
        try {
          const { data } = await api.get(`/events/${id}`);
          setFormData({
            title: data.title,
            description: data.description,
            date: new Date(data.date).toISOString().slice(0, 16), // لعرضها في input datetime-local
            venue: data.venue,
            price: data.price,
            capacity: data.capacity,
          });
        } catch (e) {
          setErr(e.response?.data?.msg || "Failed to load event data");
        }
      };
      fetchEvent();
    }
  }, [mode, id]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErr("");
    setLoading(true);

    try {
      if (mode === "create") {
        await api.post("/events", formData);
        alert("Event created successfully!");
      } else {
        await api.put(`/events/${id}`, formData);
        alert("Event updated successfully!");
      }
      navigate("/events");
    } catch (e) {
      setErr(e.response?.data?.msg || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mt-4" style={{ maxWidth: "600px" }}>
      <h2>{mode === "create" ? "Create New Event" : "Edit Event"}</h2>
      {err && <div className="alert alert-danger">{err}</div>}

      <form onSubmit={handleSubmit}>
        <div className="mb-3">
          <label className="form-label">Title</label>
          <input
            type="text"
            name="title"
            className="form-control"
            value={formData.title}
            onChange={handleChange}
            required
          />
        </div>

        <div className="mb-3">
          <label className="form-label">Description</label>
          <textarea
            name="description"
            className="form-control"
            rows="3"
            value={formData.description}
            onChange={handleChange}
            required
          />
        </div>

        <div className="mb-3">
          <label className="form-label">Date & Time</label>
          <input
            type="datetime-local"
            name="date"
            className="form-control"
            value={formData.date}
            onChange={handleChange}
            required
          />
        </div>

        <div className="mb-3">
          <label className="form-label">Venue</label>
          <input
            type="text"
            name="venue"
            className="form-control"
            value={formData.venue}
            onChange={handleChange}
            required
          />
        </div>

        <div className="mb-3">
          <label className="form-label">Price</label>
          <input
            type="number"
            name="price"
            className="form-control"
            value={formData.price}
            onChange={handleChange}
            required
          />
        </div>

        <div className="mb-3">
          <label className="form-label">Capacity</label>
          <input
            type="number"
            name="capacity"
            className="form-control"
            value={formData.capacity}
            onChange={handleChange}
            required
          />
        </div>

        <button className="btn btn-primary" type="submit" disabled={loading}>
          {loading ? "Saving..." : mode === "create" ? "Create Event" : "Update Event"}
        </button>
      </form>
    </div>
  );
}
