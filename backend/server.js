const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const mongoose = require("mongoose");

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// routes
const authRoutes = require("./routes/authRoutes");
const eventRoutes = require("./routes/eventRoutes");
const ticketRoutes = require("./routes/ticketRoutes");
const adminRoutes = require("./routes/adminRoutes");
app.use("/api/admin", adminRoutes);

app.use("/api/auth", authRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/tickets", ticketRoutes);


// connect db
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Connected:", process.env.MONGO_URI.split("@")[1]?.split("/")[0] || "ok"))
  .catch((err) => console.error("DB connect error:", err.message));

const PORT = process.env.PORT || 5000;
app.listen(5000, () => console.log(`Server running on port 5000`));

