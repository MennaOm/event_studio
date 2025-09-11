const User = require("../models/User");
const Event = require("../models/Event");
const Ticket = require("../models/Ticket");

exports.getStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalEvents = await Event.countDocuments();
    const totalTickets = await Ticket.countDocuments();

    const revenuePerEvent = await Ticket.aggregate([
      { $group: { _id: "$eventId", revenue: { $sum: "$pricePaid" } } },
      {
        $lookup: {
          from: "events",
          localField: "_id",
          foreignField: "_id",
          as: "event"
        }
      },
      { $unwind: "$event" },
      { $project: { event: "$event.title", revenue: 1 } }
    ]);

    // sample demographics (could be real if you store profile fields)
    const demographics = [
      { label: "18-25", value: 40 },
      { label: "26-35", value: 30 },
      { label: "36-50", value: 20 },
      { label: "50+", value: 10 },
    ];

    res.json({ totalUsers, totalEvents, totalTickets, revenuePerEvent, demographics });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Server error" });
  }
};

