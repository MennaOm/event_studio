const mongoose = require("mongoose");

const TicketSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  eventId: { type: mongoose.Schema.Types.ObjectId, ref: "Event", required: true },
  seatNumber: { type: Number, required: true },
  pricePaid: { type: Number, required: true },
  qrCode: { type: String },
  checkedIn: { type: Boolean, default: false },
}, { timestamps: true });

module.exports = mongoose.model("Ticket", TicketSchema);
