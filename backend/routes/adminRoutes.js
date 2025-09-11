const express = require("express");
const router = express.Router();
const User = require("../models/User");
const Event = require("../models/Event");
const Ticket = require("../models/Ticket");
const { protect, admin } = require("../middleware/authMiddleware");
const { Parser } = require("json2csv");
const ExcelJS = require("exceljs");

//  1. Dashboard Stats
router.get("/stats", protect, admin, async (req, res) => {
  try {
    const users = await User.countDocuments();
    const events = await Event.countDocuments();
    const tickets = await Ticket.countDocuments();
    const revenueAgg = await Ticket.aggregate([
      { $group: { _id: null, total: { $sum: "$pricePaid" } } }
    ]);
    const revenue = revenueAgg[0]?.total || 0;

    res.json({ users, events, tickets, revenue });
  } catch (err) {
    console.error("Dashboard error:", err);
    res.status(500).json({ msg: "Server error" });
  }
});

//  2. Tickets per Event
router.get("/tickets-per-event", protect, admin, async (req, res) => {
  try {
    const data = await Ticket.aggregate([
      {
        $lookup: {
          from: "events",
          localField: "eventId",
          foreignField: "_id",
          as: "event"
        }
      },
      { $unwind: "$event" },
      {
        $group: {
          _id: "$event.title",
          tickets: { $sum: 1 }
        }
      },
      { $project: { eventTitle: "$_id", tickets: 1, _id: 0 } }
    ]);
    res.json(data);
  } catch (err) {
    console.error("Tickets per event error:", err);
    res.status(500).json({ msg: "Server error" });
  }
});

//  3. Revenue per Event
router.get("/revenue-per-event", protect, admin, async (req, res) => {
  try {
    const data = await Ticket.aggregate([
      {
        $lookup: {
          from: "events",
          localField: "eventId",
          foreignField: "_id",
          as: "event"
        }
      },
      { $unwind: "$event" },
      {
        $group: {
          _id: "$event.title",
          revenue: { $sum: "$pricePaid" }
        }
      },
      { $project: { eventTitle: "$_id", revenue: 1, _id: 0 } }
    ]);
    res.json(data);
  } catch (err) {
    console.error("Revenue per event error:", err);
    res.status(500).json({ msg: "Server error" });
  }
});

//  4. Tickets Over Time
router.get("/tickets-over-time", protect, admin, async (req, res) => {
  try {
    const data = await Ticket.aggregate([
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          tickets: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } },
      { $project: { date: "$_id", tickets: 1, _id: 0 } }
    ]);
    res.json(data);
  } catch (err) {
    console.error("Tickets over time error:", err);
    res.status(500).json({ msg: "Server error" });
  }
});

//  5. Demographics - Age
router.get("/demographics/age", protect, admin, async (req, res) => {
  try {
    const data = await User.aggregate([
      { $match: { age: { $exists: true } } },
      {
        $bucket: {
          groupBy: "$age",
          boundaries: [0, 18, 25, 35, 45, 60, 120],
          default: "unknown",
          output: { count: { $sum: 1 } }
        }
      }
    ]);
    res.json(data);
  } catch (err) {
    console.error("Age demographics error:", err);
    res.status(500).json({ msg: "Server error" });
  }
});

//  6. Demographics - Gender
router.get("/demographics/gender", protect, admin, async (req, res) => {
  try {
    const data = await User.aggregate([
      { $match: { gender: { $exists: true } } },
      { $group: { _id: "$gender", count: { $sum: 1 } } }
    ]);
    res.json(data);
  } catch (err) {
    console.error("Gender demographics error:", err);
    res.status(500).json({ msg: "Server error" });
  }
});

//  7. Demographics - Location
router.get("/demographics/location", protect, admin, async (req, res) => {
  try {
    const data = await User.aggregate([
      { $match: { location: { $exists: true } } },
      { $group: { _id: "$location", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);
    res.json(data);
  } catch (err) {
    console.error("Location demographics error:", err);
    res.status(500).json({ msg: "Server error" });
  }
});

//  8. Export CSV
router.get("/export/csv", protect, admin, async (req, res) => {
  try {
    const users = await User.find().select("-password");
    const events = await Event.find();
    const tickets = await Ticket.find();

    const parser = new Parser();
    const csv = parser.parse({ users, events, tickets });

    res.header("Content-Type", "text/csv");
    res.attachment("report.csv");
    return res.send(csv);
  } catch (err) {
    console.error("CSV export error:", err);
    res.status(500).json({ msg: "Server error" });
  }
});

//  9. Export Excel
router.get("/export/excel", protect, admin, async (req, res) => {
  try {
    const users = await User.find().select("-password");
    const events = await Event.find();
    const tickets = await Ticket.find();

    const workbook = new ExcelJS.Workbook();
    const userSheet = workbook.addWorksheet("Users");
    const eventSheet = workbook.addWorksheet("Events");
    const ticketSheet = workbook.addWorksheet("Tickets");

    // headers
    userSheet.addRow(["ID", "Name", "Email", "Role"]);
    eventSheet.addRow(["ID", "Title", "Venue", "Price"]);
    ticketSheet.addRow(["ID", "User", "Event", "Price Paid"]);

    // data
    userSheet.addRows(users.map(u => [u._id.toString(), u.name, u.email, u.role]));
    eventSheet.addRows(events.map(e => [e._id.toString(), e.title, e.venue, e.price]));
    ticketSheet.addRows(tickets.map(t => [t._id.toString(), t.userId, t.eventId, t.pricePaid]));

    res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    res.setHeader("Content-Disposition", "attachment; filename=report.xlsx");

    await workbook.xlsx.write(res);
    res.end();
  } catch (err) {
    console.error("Excel export error:", err);
    res.status(500).json({ msg: "Server error" });
  }
});

module.exports = router;
