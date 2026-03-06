const router  = require("express").Router();
const jwt      = require("jsonwebtoken");
const User     = require("../models/User");
const authMw   = require("../middleware/auth");

const JWT_SECRET = process.env.JWT_SECRET || "change_me_in_production";

function signToken(userId) {
  return jwt.sign({ sub: userId }, JWT_SECRET, { expiresIn: "7d" });
}

/* POST /api/auth/signup */
router.post("/signup", async (req, res) => {
  try {
    const { name, email, password, age, gender, height, weight, bloodGroup } = req.body;
    if (!name || !email || !password)
      return res.status(400).json({ code: "errGeneric", message: "Missing required fields" });

    const exists = await User.findOne({ email });
    if (exists) return res.status(409).json({ code: "errEmailExists" });

    const user = await User.create({ name, email, password, age, gender, height, weight, bloodGroup });
    res.status(201).json({ token: signToken(user._id) });
  } catch (err) {
    res.status(500).json({ code: "errGeneric", message: err.message });
  }
});

/* POST /api/auth/login */
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || !(await user.comparePassword(password)))
      return res.status(401).json({ code: "errInvalidCredentials" });

    res.json({ token: signToken(user._id) });
  } catch (err) {
    res.status(500).json({ code: "errGeneric", message: err.message });
  }
});

/* POST /api/auth/forgot-password  (stub — implement email sending as needed) */
router.post("/forgot-password", async (req, res) => {
  // Always respond 200 so we don't leak which emails exist
  res.json({ message: "If an account exists, a reset link was sent." });
});

/* GET /api/auth/profile */
router.get("/profile", authMw, async (req, res) => {
  const user = await User.findById(req.userId).select("-password");
  if (!user) return res.status(404).json({ code: "errNotFound" });
  res.json(user);
});

/* PATCH /api/auth/profile */
router.patch("/profile", authMw, async (req, res) => {
  try {
    const allowed = ["name", "age", "gender", "height", "weight", "bloodGroup"];
    const updates = Object.fromEntries(
      Object.entries(req.body).filter(([k]) => allowed.includes(k))
    );
    const user = await User.findByIdAndUpdate(req.userId, updates, { new: true }).select("-password");
    res.json(user);
  } catch (err) {
    res.status(500).json({ code: "errGeneric", message: err.message });
  }
});

module.exports = router;
