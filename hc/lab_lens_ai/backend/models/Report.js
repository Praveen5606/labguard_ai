const mongoose = require("mongoose");

const reportSchema = new mongoose.Schema({
  user:             { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  source:           { type: String, enum: ["manual", "upload"], default: "manual" },
  lab_values:       { type: Map, of: Number },
  interpretations:  [{ key: String, label: String, value: Number, unit: String, status: String, interpretation: String }],
  food_recommendations: { type: mongoose.Schema.Types.Mixed, default: {} },
  summary:          { type: Map, of: String },
}, { timestamps: true });

module.exports = mongoose.model("Report", reportSchema);
