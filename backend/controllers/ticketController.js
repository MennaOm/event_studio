const Ticket = require("../models/Ticket");
const Event = require("../models/Event");

exports.bookTicket = async (req, res) => {
  try {
    const { eventId, seatNumber } = req.body;
    const event = await Event.findById(eventId);

    if (!event) return res.status(404).json({ msg: "Event not found" });
    if (event.seatsBooked >= event.capacity) return res.status(400).json({ msg: "Event is full" });

    const ticket = await Ticket.create({
      userId: req.user.id,
      eventId,
      seatNumber,
      qrCode: `QR-${Date.now()}-${req.user.id}` // Placeholder QR code
    });

    event.seatsBooked += 1;
    await event.save();

    res.status(201).json(ticket);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getMyTickets = async (req, res) => {
  try {
    const tickets = await Ticket.find({ userId: req.user.id }).populate("eventId");
    res.json(tickets);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
