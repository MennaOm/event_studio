const express = require("express");
const router = express.Router();
const Event = require("../models/Event");
const { protect, admin } = require("../middleware/authMiddleware");

//  Get all events
router.get("/", async (req, res) => {
  try {
    const events = await Event.find().sort({ date: 1 });
    res.json(events);
  } catch (err) {
    console.error("Fetch events error:", err.message);
    res.status(500).json({ msg: "Server error" });
  }
});

//  Get single event by ID
router.get("/:id", async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ msg: "Event not found" });
    res.json(event);
  } catch (err) {
    console.error("Fetch event error:", err.message);
    res.status(500).json({ msg: "Server error" });
  }
});

//  Create event (Admin only)
router.post("/", protect, admin, async (req, res) => {
  try {
    const { title, description, date, venue, price, capacity } = req.body;
    const seats = Array.from({ length: capacity }, (_, idx) => ({
      seatNumber: idx + 1,
      isBooked: false,
    }));

    const event = await Event.create({
      title,
      description,
      date,
      venue,
      price,
      capacity,
      seats,
      organizerId: req.user._id,
    });

    res.status(201).json(event);
  } catch (err) {
    console.error("Create event error:", err.message);
    res.status(500).json({ msg: "Server error" });
  }
});

//  Update event (Admin only)
router.put("/:id", protect, admin, async (req, res) => {
  try {
    const { title, description, date, venue, price, capacity } = req.body;
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ msg: "Event not found" });

    event.title = title || event.title;
    event.description = description || event.description;
    event.date = date || event.date;
    event.venue = venue || event.venue;
    event.price = price || event.price;
    event.capacity = capacity || event.capacity;

    await event.save();
    res.json(event);
  } catch (err) {
    console.error("Update event error:", err.message);
    res.status(500).json({ msg: "Server error" });
  }
});

//  Delete event (Admin only)
router.delete("/:id", protect, admin, async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ msg: "Event not found" });

    await event.deleteOne();
    res.json({ msg: "Event deleted successfully" });
  } catch (err) {
    console.error("Delete event error:", err.message);
    res.status(500).json({ msg: "Server error" });
  }
});


router.get("/upcoming", async (req, res) => {
  try {
    const now = new Date();
    const soon = new Date();
    soon.setDate(now.getDate() + 2); // next 2 days
    const events = await Event.find({ date: { $gte: now, $lte: soon } }).sort({ date: 1 });
    res.json(events);
  } catch (err) { console.error(err); res.status(500).json({ msg: "Server error" }); }
});


module.exports = router;

