const Event = require("../models/Event");
const Ticket = require("../models/Ticket");
const User = require("../models/User");

exports.getDashboardStats = async (req, res) => {
  try {
    const totalEvents = await Event.countDocuments();
    const totalTickets = await Ticket.countDocuments();
    const totalRevenue = await Event.aggregate([
      { $lookup: { from: "tickets", localField: "_id", foreignField: "eventId", as: "bookedTickets" } },
      { $unwind: "$bookedTickets" },
      { $group: { _id: null, revenue: { $sum: "$price" } } }
    ]);

    const attendeesByGender = await User.aggregate([
      { $group: { _id: "$gender", count: { $sum: 1 } } }
    ]);

    res.json({
      totalEvents,
      totalTickets,
      totalRevenue: totalRevenue[0]?.revenue || 0,
      attendeesByGender
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
