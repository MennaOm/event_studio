import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../api/axios";

export default function EditEvent() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [event, setEvent] = useState({
    title: "",
    description: "",
    date: "",
    venue: "",
    price: "",
    capacity: "",
  });
  const [err, setErr] = useState("");

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const { data } = await api.get(`/events/${id}`);
        setEvent({
          title: data.title,
          description: data.description,
          date: new Date(data.date).toISOString().slice(0, 16), // input type datetime-local
          venue: data.venue,
          price: data.price,
          capacity: data.capacity,
        });
      } catch (e) {
        setErr(e.response?.data?.msg || "Failed to load event");
      }
    };
    fetchEvent();
  }, [id]);

  const handleChange = (e) => {
    setEvent({ ...event, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/events/${id}`, event);
      alert("Event updated successfully!");
      navigate(`/events/${id}`);
    } catch (e) {
      alert(e.response?.data?.msg || "Update failed");
    }
  };

  return (
    <div className="container mt-5">
      <h2 className="mb-4">Edit Event</h2>
      {err && <div className="alert alert-danger">{err}</div>}
      <form onSubmit={handleSubmit} className="card p-4 shadow-lg">
        <div className="mb-3">
          <label className="form-label">Title</label>
          <input
            className="form-control"
            type="text"
            name="title"
            value={event.title}
            onChange={handleChange}
            required
          />
        </div>
        <div className="mb-3">
          <label className="form-label">Description</label>
          <textarea
            className="form-control"
            name="description"
            value={event.description}
            onChange={handleChange}
            required
          />
        </div>
        <div className="mb-3">
          <label className="form-label">Date & Time</label>
          <input
            className="form-control"
            type="datetime-local"
            name="date"
            value={event.date}
            onChange={handleChange}
            required
          />
        </div>
        <div className="mb-3">
          <label className="form-label">Venue</label>
          <input
            className="form-control"
            type="text"
            name="venue"
            value={event.venue}
            onChange={handleChange}
            required
          />
        </div>
        <div className="row">
          <div className="col-md-6 mb-3">
            <label className="form-label">Price</label>
            <input
              className="form-control"
              type="number"
              name="price"
              value={event.price}
              onChange={handleChange}
              required
            />
          </div>
          <div className="col-md-6 mb-3">
            <label className="form-label">Capacity</label>
            <input
              className="form-control"
              type="number"
              name="capacity"
              value={event.capacity}
              onChange={handleChange}
              required
            />
          </div>
        </div>
        <button className="btn btn-primary mt-3">Save Changes</button>
      </form>
    </div>
  );
}
