const router  = require("express").Router();
const authMw  = require("../middleware/auth");
const Report  = require("../models/Report");
const { analyzeLabValues } = require("../services/analyzer");

/* POST /api/reports/analyze  — analyze without saving */
router.post("/analyze", authMw, (req, res) => {
  try {
    const { lab_values, source = "manual" } = req.body;
    if (!lab_values || !Object.keys(lab_values).length)
      return res.status(400).json({ code: "errGeneric", message: "No lab values provided" });

    const result = analyzeLabValues(lab_values, source);
    res.json(result);
  } catch (err) {
    res.status(500).json({ code: "errGeneric", message: err.message });
  }
});

/* POST /api/reports  — save a report */
router.post("/", authMw, async (req, res) => {
  try {
    const { lab_values, interpretations, food_recommendations, source } = req.body;
    const summary = {};
    (interpretations || []).forEach(i => { summary[i.key] = i.status; });
    const report = await Report.create({
      user: req.userId, source, lab_values, interpretations, food_recommendations, summary,
    });
    res.status(201).json(report);
  } catch (err) {
    res.status(500).json({ code: "errGeneric", message: err.message });
  }
});

/* GET /api/reports/history */
router.get("/history", authMw, async (req, res) => {
  try {
    const reports = await Report.find({ user: req.userId }).sort({ createdAt: -1 }).limit(50);
    res.json(reports);
  } catch (err) {
    res.status(500).json({ code: "errGeneric", message: err.message });
  }
});

/* GET /api/reports/:id */
router.get("/:id", authMw, async (req, res) => {
  try {
    const report = await Report.findOne({ _id: req.params.id, user: req.userId });
    if (!report) return res.status(404).json({ code: "errNotFound" });
    res.json(report);
  } catch (err) {
    res.status(500).json({ code: "errGeneric", message: err.message });
  }
});

/* DELETE /api/reports/:id */
router.delete("/:id", authMw, async (req, res) => {
  try {
    await Report.findOneAndDelete({ _id: req.params.id, user: req.userId });
    res.json({ message: "Deleted" });
  } catch (err) {
    res.status(500).json({ code: "errGeneric", message: err.message });
  }
});

module.exports = router;
