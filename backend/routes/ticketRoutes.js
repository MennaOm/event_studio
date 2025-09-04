const express = require("express");
const { bookTicket, getMyTickets } = require("../controllers/ticketController");
const { protect } = require("../middleware/authMiddleware");
const router = express.Router();

router.post("/book", protect, bookTicket);
router.get("/my", protect, getMyTickets);

module.exports = router;
