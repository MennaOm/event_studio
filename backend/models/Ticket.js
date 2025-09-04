const mongoose = require("mongoose");

const ticketSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    eventId: { type: mongoose.Schema.Types.ObjectId, ref: "Event", required: true },
    seatNumber: { type: String },
    pricePaid: { type: Number, required: true },
    qrCode: { type: String },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Ticket", ticketSchema);
