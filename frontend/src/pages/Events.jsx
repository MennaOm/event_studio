import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";

export default function Events() {
  const [events, setEvents] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [err, setErr] = useState("");

  const [search, setSearch] = useState("");
  const [venue, setVenue] = useState("");
  const [filterDate, setFilterDate] = useState("all");

  const user = JSON.parse(localStorage.getItem("user"));

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const { data } = await api.get("/events");
        setEvents(data);
        setFiltered(data);
      } catch (e) {
        setErr(e.response?.data?.msg || "Failed to load events");
      }
    };
    fetchEvents();
  }, []);

  // Apply filters
  useEffect(() => {
    let res = [...events];

    if (search.trim() !== "") {
      res = res.filter(ev =>
        ev.title.toLowerCase().includes(search.toLowerCase())
      );
    }

    if (venue.trim() !== "") {
      res = res.filter(ev =>
        ev.venue.toLowerCase().includes(venue.toLowerCase())
      );
    }

    if (filterDate === "upcoming") {
      res = res.filter(ev => new Date(ev.date) > new Date());
    } else if (filterDate === "past") {
      res = res.filter(ev => new Date(ev.date) <= new Date());
    }

    setFiltered(res);
  }, [search, venue, filterDate, events]);

  return (
    <div className="container mt-4">
      <div className="d-flex justify-content-between align-items-center">
        <h2>Available Events</h2>
        {user?.role === "admin" && (
          <Link to="/events/new" className="btn btn-success">
            + Create Event
          </Link>
        )}
      </div>

      {err && <div className="alert alert-danger">{err}</div>}

      {/* Filters */}
      <div className="row mb-3 mt-2">
        <div className="col-md-4">
          <input
            type="text"
            className="form-control"
            placeholder="Search by title..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="col-md-4">
          <input
            type="text"
            className="form-control"
            placeholder="Filter by venue..."
            value={venue}
            onChange={(e) => setVenue(e.target.value)}
          />
        </div>
        <div className="col-md-4">
          <select
            className="form-select"
            value={filterDate}
            onChange={(e) => setFilterDate(e.target.value)}
          >
            <option value="all">All Events</option>
            <option value="upcoming">Upcoming</option>
            <option value="past">Past</option>
          </select>
        </div>
      </div>

      {/* Event List */}
      <div className="row mt-3">
        {filtered.length > 0 ? (
          filtered.map((ev) => (
            <div key={ev._id} className="col-md-4 mb-3">
              <div className="card bg-dark text-light h-100 shadow">
                <div className="card-body">
                  <h5 className="card-title">{ev.title}</h5>
                  <p>{ev.description}</p>
                  <p>
                    <strong>Date:</strong>{" "}
                    {new Date(ev.date).toLocaleDateString()}
                  </p>
                  <p>
                    <strong>Venue:</strong> {ev.venue}
                  </p>
                  <Link to={`/events/${ev._id}`} className="btn btn-primary">
                    View
                  </Link>
                  {user?.role === "admin" && (
                    <Link
                      to={`/events/edit/${ev._id}`}
                      className="btn btn-warning ms-2"
                    >
                      Edit
                    </Link>
                  )}
                </div>
              </div>
            </div>
          ))
        ) : (
          <p className="text-muted mt-3">No events match your criteria.</p>
        )}
      </div>
    </div>
  );
}
