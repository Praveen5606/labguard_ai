"""
LabGuard AI – Food Recommendation Service
------------------------------------------
Returns food suggestions based on a test's status.
Rules are intentional guidance only, not medical advice.
"""

# (test_key, status) --> list of food suggestions
# test_key matches the internal report key (e.g. "hemoglobin", "glucose")
_FOOD_RULES: dict[tuple[str, str], list[str]] = {
    # ── Hemoglobin ────────────────────────────────────────────────────────────
    ("hemoglobin", "LOW"): [
        "Spinach", "Beetroot", "Pomegranate", "Red meat (lean)",
        "Lentils", "Kidney beans", "Tofu", "Fortified cereals",
    ],
    ("hemoglobin", "HIGH"): [
        "Stay well-hydrated", "Reduce red meat intake",
        "Increase fruits and vegetables", "Avoid iron supplements (unless prescribed)",
    ],

    # ── Fasting Glucose ───────────────────────────────────────────────────────
    ("glucose", "LOW"): [
        "Fast-acting carbohydrates (fruit juice, glucose tablets)",
        "Whole grain bread", "Banana", "Rice",
    ],
    ("glucose", "Borderline"): [
        "Whole grains (oats, brown rice)", "Green leafy vegetables",
        "Beans and legumes", "Nuts and seeds",
        "Reduce sugary drinks and refined carbs",
    ],
    ("glucose", "HIGH"): [
        "Whole grains", "Green vegetables (broccoli, spinach)",
        "Beans and lentils", "Nuts", "Cinnamon (in food)",
        "Avoid sugary beverages and white bread",
    ],

    # ── Total Cholesterol ─────────────────────────────────────────────────────
    ("cholesterol", "Borderline High"): [
        "Oats and oat bran", "Avocado", "Olive oil",
        "Almonds and walnuts", "Fatty fish (salmon, mackerel)",
        "Reduce saturated fats",
    ],
    ("cholesterol", "HIGH"): [
        "Oats", "Avocado", "Olive oil (extra virgin)",
        "Almonds", "Fatty fish", "Flaxseeds",
        "Avoid trans fats and fried foods",
    ],

    # ── HDL Cholesterol ───────────────────────────────────────────────────────
    ("hdl", "LOW"): [
        "Olive oil", "Fatty fish (salmon, tuna)", "Nuts (almonds, walnuts)",
        "Seeds (chia, flax)", "Avocado", "Regular aerobic exercise",
    ],

    # ── LDL Cholesterol ───────────────────────────────────────────────────────
    ("ldl", "Borderline High"): [
        "Soluble fibre foods (oats, apples)", "Almonds", "Olive oil",
        "Reduce red meat", "Limit dairy fat",
    ],
    ("ldl", "HIGH"): [
        "Soluble fibre (oats, barley, psyllium)", "Almonds and walnuts",
        "Olive oil", "Fatty fish", "Soy products",
        "Avoid processed and fried foods",
    ],

    # ── Triglycerides ─────────────────────────────────────────────────────────
    ("triglycerides", "Borderline High"): [
        "Reduce added sugar and refined carbs", "High-fibre foods (vegetables, whole grains)",
        "Omega-3 rich fish (salmon, sardines)", "Limit alcohol intake",
    ],
    ("triglycerides", "HIGH"): [
        "Reduce sugar and sweets", "Eat fibre-rich foods",
        "Omega-3 fish (salmon, mackerel, sardines)", "Flaxseeds and chia seeds",
        "Avoid alcohol and sugary drinks",
    ],
    ("triglycerides", "Very High"): [
        "Strict reduction of sugars and refined carbohydrates",
        "Omega-3 fish oil supplementation (consult doctor)",
        "High-fibre vegetables", "Avoid alcohol completely",
        "Low-fat diet – seek immediate medical advice",
    ],

    # ── WBC (White Blood Cells) ───────────────────────────────────────────────
    ("wbc", "LOW"): [
        "Zinc-rich foods (oysters, pumpkin seeds, beef)",
        "Vitamin B12 (eggs, dairy, meat, fish)",
        "Folate (leafy greens, legumes, fortified cereals)",
        "Vitamin C (citrus fruits, bell peppers)",
        "Protein-rich foods (chicken, fish, tofu, lentils)",
        "Avoid raw or undercooked foods to reduce infection risk",
    ],
    ("wbc", "HIGH"): [
        "Anti-inflammatory foods (turmeric, ginger, garlic)",
        "Berries (blueberries, strawberries, cherries)",
        "Leafy greens (spinach, kale)",
        "Green tea",
        "Omega-3 rich fish (salmon, mackerel)",
        "Reduce processed and fried foods",
    ],

    # ── RBC (Red Blood Cells) ─────────────────────────────────────────────────
    ("rbc", "LOW"): [
        "Iron-rich foods (spinach, red meat, lentils, fortified cereals)",
        "Vitamin B12 (meat, fish, dairy, eggs)",
        "Folate (legumes, leafy greens, avocado)",
        "Vitamin C to enhance iron absorption (citrus, bell peppers)",
        "Beetroot juice",
        "Pomegranate",
    ],
    ("rbc", "HIGH"): [
        "Stay well-hydrated (water, low-sugar fluids)",
        "Reduce red meat and iron supplements (unless prescribed)",
        "Increase fruits and vegetables",
        "Avoid dehydration-causing beverages (excess alcohol, caffeine)",
    ],

    # ── Platelets ─────────────────────────────────────────────────────────────
    ("platelets", "LOW"): [
        "Papaya and papaya leaf (traditionally used to support platelets)",
        "Vitamin K foods (leafy greens, brocolli, kale)",
        "Folate-rich foods (legumes, leafy greens)",
        "Pumpkin seeds and sesame seeds",
        "Vitamin C (oranges, guava, bell peppers)",
        "Avoid NSAIDs (aspirin, ibuprofen) unless directed by a doctor",
    ],
    ("platelets", "HIGH"): [
        "Stay well-hydrated",
        "Omega-3 rich foods (fatty fish, flaxseeds, chia seeds)",
        "Anti-inflammatory foods (turmeric, ginger, berries)",
        "Garlic and onions",
        "Low-fat dairy",
        "Reduce red meat and processed foods",
    ],
}


def get_food_recommendations(test_key: str, status: str) -> list[str]:
    """
    Return a list of food recommendations for a given test key and status.

    Args:
        test_key: Internal key (e.g. "hemoglobin", "glucose", "cholesterol").
        status:   Status string returned by the interpreter (e.g. "LOW", "HIGH",
                  "Borderline", "Borderline High", "Very High", "NORMAL").

    Returns:
        List of food recommendation strings, or an empty list for NORMAL status.
    """
    return list(_FOOD_RULES.get((test_key, status), []))
