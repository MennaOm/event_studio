const User = require("../models/User");
const jwt = require("jsonwebtoken");

const genToken = (id, role) => jwt.sign({ id, role }, process.env.JWT_SECRET, { expiresIn: "30d" });

exports.register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    if (!name || !email || !password) return res.status(400).json({ msg: "Please provide all fields" });

    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ msg: "User already exists" });

    const user = await User.create({ name, email, password, role: role || "user" }); // pre save hashes
    res.status(201).json({
      token: genToken(user._id, user.role),
      user: { _id: user._id, name: user.name, email: user.email, role: user.role }
    });
  } catch (err) {
    console.error("Register error:", err.message);
    res.status(500).json({ msg: "Server error" });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ msg: "Please provide email and password" });

    const user = await User.findOne({ email });
    if (!user) {
      console.log(" User not found:", email);
      return res.status(400).json({ msg: "Invalid credentials" });
    }

    console.log(" Entered password:", password);
    console.log(" Stored password hash:", user.password);

    const isMatch = await user.matchPassword(password);
    console.log(" Password match result:", isMatch);

    if (!isMatch) return res.status(400).json({ msg: "Invalid credentials" });

    res.json({
      token: genToken(user._id, user.role),
      user: { _id: user._id, name: user.name, email: user.email, role: user.role }
    });
  } catch (err) {
    console.error("Login error:", err.message);
    res.status(500).json({ msg: "Server error" });
  }
};
