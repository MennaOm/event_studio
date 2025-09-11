
const express = require("express");
const router = express.Router();
const Ticket = require("../models/Ticket");
const Event = require("../models/Event");
const User = require("../models/User");
const { protect, admin } = require("../middleware/authMiddleware");
const { Parser } = require("json2csv");
const ExcelJS = require("exceljs");

// stats route
router.get("/stats", protect, admin, async (req, res) => {
  try {
    const totalEvents = await Event.countDocuments();
    const totalTickets = await Ticket.countDocuments();
    const totalRevenueAgg = await Ticket.aggregate([{ $group: { _id: null, total: { $sum: "$pricePaid" } } }]);
    const totalRevenue = totalRevenueAgg[0]?.total || 0;
    res.json({ totalEvents, totalTickets, totalRevenue });
  } catch (err) {
    console.error(err); res.status(500).json({ msg: "Server error" });
  }
});

// demographics: age groups
router.get("/demographics/age", protect, admin, async (req, res) => {
  try {
    // assumes User.age exists as number
    const data = await User.aggregate([
      { $match: { age: { $exists: true } } },
      { $bucket: {
          groupBy: "$age",
          boundaries: [0,18,25,35,45,60,120],
          default: "unknown",
          output: { count: { $sum: 1 } }
      } }
    ]);
    res.json(data);
  } catch (err) { console.error(err); res.status(500).json({ msg: "Server error" }); }
});

// gender
router.get("/demographics/gender", protect, admin, async (req, res) => {
  try {
    const data = await User.aggregate([
      { $match: { gender: { $exists: true } } },
      { $group: { _id: "$gender", count: { $sum: 1 } } }
    ]);
    res.json(data);
  } catch (err) { console.error(err); res.status(500).json({ msg: "Server error" }); }
});

// location
router.get("/demographics/location", protect, admin, async (req, res) => {
  try {
    const data = await User.aggregate([
      { $match: { location: { $exists: true } } },
      { $group: { _id: "$location", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);
    res.json(data);
  } catch (err) { console.error(err); res.status(500).json({ msg: "Server error" }); }
});

// Export CSV & Excel 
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
  } catch (err) { console.error(err); res.status(500).json({ msg: "Server error" }); }
});

router.get("/export/excel", protect, admin, async (req, res) => {
  try {
    const users = await User.find().select("-password");
    const events = await Event.find();
    const tickets = await Ticket.find();

    const workbook = new ExcelJS.Workbook();
    const userSheet = workbook.addWorksheet("Users");
    const eventSheet = workbook.addWorksheet("Events");
    const ticketSheet = workbook.addWorksheet("Tickets");

    userSheet.addRows(users.map(u => [u._id, u.name, u.email, u.role]));
    eventSheet.addRows(events.map(e => [e._id, e.title, e.venue, e.price]));
    ticketSheet.addRows(tickets.map(t => [t._id, t.userId, t.eventId, t.pricePaid]));

    res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    res.setHeader("Content-Disposition", "attachment; filename=report.xlsx");
    await workbook.xlsx.write(res);
    res.end();
  } catch (err) { console.error(err); res.status(500).json({ msg: "Server error" }); }
});

module.exports = router;
