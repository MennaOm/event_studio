const express = require("express");
const router = express.Router();
const Ticket = require("../models/Ticket");
const Event = require("../models/Event");
const { protect } = require("../middleware/authMiddleware");


router.post("/:eventId/book", protect, async (req, res) => {
  try {
    const { seatNumber, simulatePayment } = req.body;
    const eventId = req.params.eventId;

    if (!seatNumber || seatNumber <= 0) {
      return res.status(400).json({ msg: "Please provide a valid seat number" });
    }

    // Try to atomically mark the seat booked if it was free
    const updatedEvent = await Event.findOneAndUpdate(
      { _id: eventId, "seats.seatNumber": seatNumber, "seats.isBooked": false },
      { $set: { "seats.$.isBooked": true } },
      { new: true }
    );

    if (!updatedEvent) {
      return res.status(400).json({ msg: "Seat already booked or event not found" });
    }

    // Simulated payment (make it success just for now)
    if (simulatePayment) {
      const ok = true; 
      if (!ok) {
        // revert seat booking if payment failed
        await Event.findByIdAndUpdate(
          eventId,
          { $set: { "seats.$[s].isBooked": false } },
          { arrayFilters: [{ "s.seatNumber": seatNumber }] }
        );
        return res.status(402).json({ msg: "Payment failed" });
      }
    }

    // Create ticket
    const ticket = await Ticket.create({
      userId: req.user.id,
      eventId,
      seatNumber,
      pricePaid: updatedEvent.price,
      qrCode: `QR-${Date.now()}-${req.user.id}`,
    });

    res.status(201).json(ticket);
  } catch (err) {
    console.error("Book ticket error:", err);
    res.status(500).json({ msg: "Server error" });
  }
});

router.get("/my-tickets", protect, async (req, res) => {
  try {
    const tickets = await Ticket.find({ userId: req.user.id })
      .populate("eventId", "title date venue price");
    res.json(tickets);
  } catch (err) {
    console.error("My tickets error:", err);
    res.status(500).json({ msg: "Server error" });
  }
});

module.exports = router;
