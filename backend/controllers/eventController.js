const Event = require("../models/Event");

exports.getAll = async (req, res) => {
  try {
    const events = await Event.find().sort({ date: 1 });
    res.json(events);
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Server error" });
  }
};

exports.getOne = async (req, res) => {
  try {
    const ev = await Event.findById(req.params.id);
    if (!ev) return res.status(404).json({ msg: "Event not found" });
    res.json(ev);
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Server error" });
  }
};

exports.create = async (req, res) => {
  try {
    const { title, description, date, venue, price, capacity } = req.body;
    const seats = capacity ? Array.from({ length: capacity }, (_, i) => ({ seatNumber: i + 1, isBooked: false })) : [];
    const event = await Event.create({
      title, description, date, venue, price, capacity, seats, organizerId: req.user._id
    });
    res.status(201).json(event);
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Server error" });
  }
};

