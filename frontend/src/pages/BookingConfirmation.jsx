
import React from "react";
import { useLocation, Link } from "react-router-dom";
import { QRCodeCanvas } from "qrcode.react";

export default function BookingConfirmation(){
  const { state } = useLocation();
  const ticket = state?.ticket;

  if (!ticket) return (
    <div className="container mt-4">
      <h4>No booking data</h4>
      <Link to="/events" className="btn btn-primary mt-2">Browse Events</Link>
    </div>
  );

  return (
    <div className="container mt-4">
      <div className="card shadow-sm p-4" style={{ maxWidth: 720 }}>
        <h3 className="mb-3">Booking Confirmed </h3>
        <p><strong>Event:</strong> {ticket.eventId?.title || ticket.eventTitle}</p>
        <p><strong>Seat:</strong> {ticket.seatNumber}</p>
        <p><strong>Price:</strong> ${ticket.pricePaid}</p>

        <div className="my-3">
          <QRCodeCanvas value={ticket.qrCode || ticket._id} size={160} />
        </div>

        <Link to="/my-tickets" className="btn btn-success">View My Tickets</Link>
      </div>
    </div>
  );
}
