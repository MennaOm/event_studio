const Ticket = require("../models/Ticket");
const Event = require("../models/Event");

exports.createTicket = async (req, res) => {
  try {
    const { eventId, seatNumber } = req.body;
    const userId = req.user._id;

    const event = await Event.findById(eventId);
    if (!event) return res.status(404).json({ msg: "Event not found" });
    // simple seat allocation: if seatNumber provided check availability else find first free
    let seat = null;
    if (seatNumber) {
      seat = event.seats.find(s => s.seatNumber === seatNumber);
      if (!seat || seat.isBooked) return res.status(400).json({ msg: "Seat not available" });
    } else {
      seat = event.seats.find(s => !s.isBooked);
      if (!seat) return res.status(400).json({ msg: "No seats available" });
    }

    // mark seat booked
    event.seats = event.seats.map(s => (s.seatNumber === seat.seatNumber ? { ...s, isBooked: true } : s));
    await event.save();

    const ticket = await Ticket.create({
      userId,
      eventId,
      seatNumber: seat.seatNumber,
      pricePaid: event.price,
      qrCode: `evt-${eventId}-${userId}-${Date.now()}`
    });

    res.status(201).json(ticket);
  } catch (err) {
    console.error("Ticket create error:", err);
    res.status(500).json({ msg: "Server error" });
  }
};

exports.getMyTickets = async (req, res) => {
  try {
    const tickets = await Ticket.find({ userId: req.user._id }).populate("eventId");
    res.json(tickets);
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Server error" });
  }
};

exports.getAllTickets = async (req, res) => {
  try {
    const tickets = await Ticket.find().populate("eventId").populate("userId");
    res.json(tickets);
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Server error" });
  }
};

