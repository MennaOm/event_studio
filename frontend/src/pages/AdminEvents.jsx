import { useEffect, useState } from "react";
import api from "../api/axios";

export default function AdminEvents() {
  const [events, setEvents] = useState([]);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const { data } = await api.get("/api/events");
        setEvents(data);
      } catch (err) {
        console.error("Error fetching events", err);
      }
    };
    fetchEvents();
  }, []);

  return (
    <div className="container mt-4">
      <h2>Manage Events</h2>
      {events.map((e) => (
        <div key={e._id} className="card mb-3">
          <div className="card-body">
            <h5>{e.title}</h5>
            <p>{e.venue} - {new Date(e.date).toLocaleDateString()}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
