/**
 * Lightweight lab-value analyzer.
 * Returns the same shape as the Python labguard-ai backend.
 */

const REFERENCE = {
  hemoglobin:   { unit: "g/dL",      male: [13.5, 17.5], female: [12.0, 15.5], any: [12.0, 17.5] },
  glucose:      { unit: "mg/dL",     any: [70, 100] },
  cholesterol:  { unit: "mg/dL",     any: [0, 200] },
  hdl:          { unit: "mg/dL",     any: [40, 200] },
  ldl:          { unit: "mg/dL",     any: [0, 130] },
  triglycerides:{ unit: "mg/dL",     any: [0, 150] },
  wbc:          { unit: "×10³/µL",   any: [4.0, 11.0] },
  rbc:          { unit: "×10⁶/µL",   male: [4.5, 5.9], female: [4.0, 5.2], any: [4.0, 5.9] },
  platelets:    { unit: "×10³/µL",   any: [150, 450] },
};

const LABELS = {
  hemoglobin: "Hemoglobin", glucose: "Glucose", cholesterol: "Total Cholesterol",
  hdl: "HDL", ldl: "LDL", triglycerides: "Triglycerides",
  wbc: "WBC", rbc: "RBC", platelets: "Platelets",
};

const FOOD_RULES = {
  hemoglobin: {
    LOW:  { include: ["Iron-rich foods (spinach, lentils)", "Vitamin C", "Beetroot", "Pomegranate"], avoid: ["Tea/coffee after meals", "Calcium-heavy foods with iron"] },
    HIGH: { include: ["Increase hydration", "Low-iron vegetables"], avoid: ["Red meat", "Iron supplements"] },
  },
  wbc: {
    LOW:  { include: ["Zinc-rich foods", "Vitamin B12", "Folate", "Vitamin C", "Protein-rich foods"], avoid: ["Raw/undercooked foods"] },
    HIGH: { include: ["Turmeric", "Berries", "Leafy greens", "Omega-3 fish"], avoid: ["Processed foods", "Excess sugar"] },
  },
  rbc: {
    LOW:  { include: ["Iron-rich foods", "Vitamin B12", "Folate", "Vitamin C", "Beetroot"], avoid: ["Junk food", "Alcohol"] },
    HIGH: { include: ["Hydration", "Fruits and vegetables"], avoid: ["Red meat excess"] },
  },
  platelets: {
    LOW:  { include: ["Papaya leaf extract", "Vitamin K foods", "Pumpkin seeds", "Sesame"], avoid: ["NSAIDs", "Alcohol"] },
    HIGH: { include: ["Omega-3", "Anti-inflammatory foods", "Hydration"], avoid: ["Red meat excess"] },
  },
  glucose: {
    LOW:  { include: ["Complex carbs", "Regular small meals", "Fruit juice (in emergency)"], avoid: ["Fasting", "Alcohol"] },
    HIGH: { include: ["Whole grains", "Leafy greens", "Cinnamon", "Fiber-rich foods"], avoid: ["Sugary drinks", "White rice/bread", "Sweets"] },
  },
  cholesterol: {
    HIGH: { include: ["Oats", "Omega-3 fish", "Nuts", "Olive oil"], avoid: ["Trans fats", "Fried foods", "Full-fat dairy"] },
  },
  ldl: {
    HIGH: { include: ["Soluble fiber", "Plant sterols", "Fatty fish"], avoid: ["Saturated fats", "Processed meats"] },
  },
  hdl: {
    LOW:  { include: ["Olive oil", "Avocado", "Nuts", "Exercise"], avoid: ["Trans fats", "Smoking"] },
  },
  triglycerides: {
    HIGH: { include: ["Omega-3", "Fiber", "Lean proteins"], avoid: ["Refined carbs", "Alcohol", "Sugary drinks"] },
  },
};

function getStatus(key, value, gender) {
  const ref = REFERENCE[key];
  if (!ref) return "NORMAL";
  const range = (gender && ref[gender]) || ref.any;
  if (value < range[0]) return "LOW";
  if (value > range[1]) return "HIGH";
  return "NORMAL";
}

function analyzeLabValues(lab_values, source = "manual", gender = null) {
  const interpretations = [];
  const food_recommendations = {};

  Object.entries(lab_values).forEach(([key, value]) => {
    const ref = REFERENCE[key];
    if (!ref) return;
    const status = getStatus(key, value, gender);
    interpretations.push({
      key, label: LABELS[key] || key, value, unit: ref.unit, status,
      interpretation: status === "NORMAL" ? "Within normal range." : `${status === "LOW" ? "Below" : "Above"} normal range.`,
    });
    const rules = FOOD_RULES[key];
    if (rules && rules[status]) food_recommendations[LABELS[key]] = rules[status];
  });

  return { interpretations, food_recommendations, source, lab_values };
}

module.exports = { analyzeLabValues };
