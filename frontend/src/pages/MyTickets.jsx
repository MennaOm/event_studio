import React, { useEffect, useState } from "react";
import api from "../api/axios";
import { QRCodeCanvas } from "qrcode.react";

export default function MyTickets() {
  const [tickets, setTickets] = useState([]);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTickets = async () => {
      try {
        const token = localStorage.getItem("token");
        const { data } = await api.get("/tickets/my-tickets", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setTickets(data);
      } catch (e) {
        setErr(e.response?.data?.msg || "Failed to load tickets");
      } finally {
        setLoading(false);
      }
    };
    fetchTickets();
  }, []);

  if (loading) return <p className="text-center mt-4">Loading...</p>;

  return (
    <div className="container mt-4">
      <h2>My Tickets</h2>
      {err && <div className="alert alert-danger">{err}</div>}
      {tickets.length === 0 && <p className="mt-3">You have no tickets yet.</p>}

      <div className="row mt-3">
        {tickets.map((ticket) => (
          <div key={ticket._id} className="col-md-4 mb-4">
            <div className="card shadow bg-light">
              <div className="card-body">
                <h5 className="card-title">{ticket.eventId?.title}</h5>
                <p>
                  <strong>Date:</strong>{" "}
                  {ticket.eventId?.date
                    ? new Date(ticket.eventId.date).toLocaleString()
                    : "N/A"}
                </p>
                <p>
                  <strong>Venue:</strong> {ticket.eventId?.venue}
                </p>
                <p>
                  <strong>Seat:</strong> {ticket.seatNumber}
                </p>
                <p>
                  <strong>Price Paid:</strong> ${ticket.pricePaid}
                </p>
                <div className="text-center">
                  <QRCodeCanvas value={ticket.qrCode} size={128} />
                  <p className="mt-2">
                    <small>{ticket.qrCode}</small>
                  </p>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
