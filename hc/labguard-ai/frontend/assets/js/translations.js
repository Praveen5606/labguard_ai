/**
 * LabGuard AI – Translations
 * Supports: English (en), Tamil (ta), Hindi (hi)
 */

const translations = {
  en: {
    // Nav & UI
    dashboard:        "Dashboard",
    history:          "History",
    profile:          "Profile",
    log_out:          "Log Out",
    // Form labels
    enter_lab_values: "Enter Lab Values",
    page_sub:         "Fill in the values from your lab report. Leave fields blank if not available.",
    test_date:        "Test Date",
    blood_count:      "Blood Count",
    metabolic_panel:  "Metabolic Panel",
    lipid_profile:    "Lipid Profile",
    analyze:          "Analyze Report",
    // Test names
    hemoglobin:       "Hemoglobin",
    glucose:          "Fasting Glucose",
    cholesterol:      "Total Cholesterol",
    hdl:              "HDL",
    ldl:              "LDL",
    triglycerides:    "Triglycerides",
    wbc:              "WBC",
    rbc:              "RBC",
    platelets:        "Platelets",
    // Status labels
    status_low:       "Low",
    status_normal:    "Normal",
    status_high:      "High",
    status_borderline:"Borderline",
    // Results
    analysis_results: "Analysis Results",
    reference:        "Reference",
    recommended_food: "Recommended Foods",
    view_history:     "View History",
    // Voice
    voice_report:     "🔊 Play Voice Report",
    voice_stop:       "⏹ Stop",
    voice_unsupported:"Voice playback not supported in this browser.",
    // Voice sentence templates (use {value}, {status}, {foods})
    voice_intro:      "Lab Report Analysis.",
    voice_test:       "{test} value is {value} {unit}.",
    voice_status_low: "This is below the normal range.",
    voice_status_normal: "This is within the normal range.",
    voice_status_high: "This is above the normal range.",
    voice_status_borderline: "This is in the borderline range.",
    voice_foods:      "Recommended foods are: {foods}.",
    voice_end:        "End of report. Please consult a healthcare provider for professional advice.",    // Report page
    report_details:  "Report Details",
    back_history:    "\u2190 Back to History",
    source_upload:   "\uD83D\uDCCE File Upload",
    source_manual:   "\u270F\uFE0F Manual Entry",
    // Interpretation text (key: interp_{test}_{low|normal|high|borderline})
    interp_hemoglobin_low:           "Your hemoglobin is below the normal range, which may indicate anemia. Include iron-rich foods such as spinach, lentils, dates, and pomegranate. Consult a doctor if symptoms persist.",
    interp_hemoglobin_normal:        "Your hemoglobin is within the normal range. Maintain a balanced diet with iron-rich foods like leafy greens and legumes.",
    interp_hemoglobin_high:          "Your hemoglobin is elevated. Stay well-hydrated and avoid excessive iron supplements. Consult a doctor for further evaluation.",
    interp_hemoglobin_borderline:    "Your hemoglobin is at a borderline level. Monitor your diet and consult a doctor.",
    interp_glucose_low:              "Your fasting glucose is below normal (hypoglycemia). Eat small frequent meals, include fruits like banana and apple, and avoid skipping meals.",
    interp_glucose_normal:           "Your fasting glucose is within the normal range. Maintain a balanced diet and regular physical activity.",
    interp_glucose_high:             "Your fasting glucose is elevated. Reduce sugar and refined carbohydrates. Include vegetables, whole grains, and legumes in your diet.",
    interp_glucose_borderline:       "Your fasting glucose is at a borderline level. Reduce sugar intake and exercise regularly.",
    interp_cholesterol_low:          "Your total cholesterol is below normal. Include healthy fats like avocado, nuts, and olive oil.",
    interp_cholesterol_normal:       "Your total cholesterol is within the healthy range. Continue a heart-healthy diet with fruits, vegetables, and whole grains.",
    interp_cholesterol_high:         "Your cholesterol is elevated, increasing cardiovascular risk. Reduce saturated fats, avoid fried foods, and include oats, garlic, and fish.",
    interp_cholesterol_borderline:   "Your cholesterol is at a borderline level. Reduce saturated fats and increase physical activity.",
    interp_hdl_low:                  "Your HDL (good cholesterol) is low, increasing heart disease risk. Exercise regularly and eat nuts, olive oil, and fatty fish.",
    interp_hdl_normal:               "Your HDL (good cholesterol) is in a healthy range. Maintain an active lifestyle and a diet rich in healthy fats.",
    interp_hdl_high:                 "Your HDL is high, which is generally beneficial for heart health. Continue your healthy lifestyle.",
    interp_hdl_borderline:           "Your HDL (good cholesterol) is at a borderline level. Increase physical activity and consume heart-healthy fats.",
    interp_ldl_low:                  "Your LDL (bad cholesterol) is below normal \u2014 generally favorable. Maintain a balanced diet.",
    interp_ldl_normal:               "Your LDL (bad cholesterol) is within the normal range. Continue a low-saturated-fat diet.",
    interp_ldl_high:                 "Your LDL (bad cholesterol) is elevated, increasing artery blockage risk. Avoid fried foods, reduce red meat, and include oats, almonds, and leafy greens.",
    interp_ldl_borderline:           "Your LDL (bad cholesterol) is at a borderline level. Reduce saturated fats and processed foods.",
    interp_triglycerides_low:        "Your triglycerides are below normal. Maintain a balanced diet with healthy fats.",
    interp_triglycerides_normal:     "Your triglycerides are within the normal range. Keep up a healthy diet and regular exercise.",
    interp_triglycerides_high:       "Your triglycerides are elevated. Avoid alcohol, sugary drinks, and refined carbs. Include fish, nuts, and fiber-rich foods.",
    interp_triglycerides_borderline: "Your triglycerides are at a borderline level. Reduce sugary foods and increase exercise.",
    interp_wbc_low:                  "Your white blood cell count is low, which may affect immune function. Rest well, eat nutritious food, and consult a doctor.",
    interp_wbc_normal:               "Your white blood cell count is normal, indicating a healthy immune system.",
    interp_wbc_high:                 "Your white blood cell count is high, which may indicate infection or inflammation. Consult a doctor for further evaluation.",
    interp_wbc_borderline:           "Your white blood cell count is at a borderline level. Monitor your health and consult a doctor if you have symptoms.",
    interp_rbc_low:                  "Your red blood cell count is low, which may cause fatigue. Consume iron-rich foods like spinach, red meat, and beans.",
    interp_rbc_normal:               "Your red blood cell count is within the normal range, indicating healthy oxygen transport.",
    interp_rbc_high:                 "Your red blood cell count is elevated. Stay well-hydrated and consult a doctor for further evaluation.",
    interp_rbc_borderline:           "Your red blood cell count is at a borderline level. Maintain good hydration and a nutritious diet.",
    interp_platelets_low:            "Your platelet count is low, which may increase bleeding risk. Eat papaya leaf, pomegranate, and vitamin C-rich foods.",
    interp_platelets_normal:         "Your platelet count is within the normal range, indicating healthy clotting ability.",
    interp_platelets_high:           "Your platelet count is elevated. Stay hydrated, avoid smoking, and consult a doctor.",
    interp_platelets_borderline:     "Your platelet count is at a borderline level. Monitor your health and consult a doctor.",  },

  ta: {
    dashboard:        "டாஷ்போர்டு",
    history:          "வரலாறு",
    profile:          "சுயவிவரம்",
    log_out:          "வெளியேறு",
    enter_lab_values: "ஆய்வக மதிப்புகளை உள்ளிடவும்",
    page_sub:         "உங்கள் ஆய்வக அறிக்கையிலிருந்து மதிப்புகளை நிரப்பவும். கிடைக்கவில்லை என்றால் காலியாக விடவும்.",
    test_date:        "சோதனை தேதி",
    blood_count:      "இரத்த எண்ணிக்கை",
    metabolic_panel:  "வளர்சிதை மாற்ற குழு",
    lipid_profile:    "லிப்பிட் சுயவிவரம்",
    analyze:          "அறிக்கையை பகுப்பாய்வு செய்யவும்",
    hemoglobin:       "ஹீமோகுளோபின்",
    glucose:          "உண்ணா நிலை குளுக்கோஸ்",
    cholesterol:      "மொத்த கொலஸ்ட்ரால்",
    hdl:              "எச்டிஎல்",
    ldl:              "எல்டிஎல்",
    triglycerides:    "ட்ரைகிளிசரைட்ஸ்",
    wbc:              "வெள்ளை இரத்த அணுக்கள்",
    rbc:              "சிவப்பு இரத்த அணுக்கள்",
    platelets:        "பிளேட்லெட்டுகள்",
    status_low:       "குறைவு",
    status_normal:    "சாதாரணம்",
    status_high:      "அதிகம்",
    status_borderline:"எல்லை அளவு",
    analysis_results: "பகுப்பாய்வு முடிவுகள்",
    reference:        "குறிப்பு மதிப்பு",
    recommended_food: "பரிந்துரைக்கப்பட்ட உணவுகள்",
    view_history:     "வரலாறு காண",
    voice_report:     "🔊 ஒலி அறிக்கை",
    voice_stop:       "⏹ நிறுத்து",
    voice_unsupported:"இந்த உலாவியில் ஒலி இயக்கம் ஆதரிக்கப்படவில்லை.",
    voice_intro:      "ஆய்வக அறிக்கை பகுப்பாய்வு.",
    voice_test:       "உங்கள் {test} அளவு {value} {unit} ஆக உள்ளது.",
    voice_status_low: "இது சாதாரண அளவுக்கு குறைவாக உள்ளது.",
    voice_status_normal: "இது சாதாரண அளவில் உள்ளது.",
    voice_status_high: "இது சாதாரண அளவை விட அதிகமாக உள்ளது.",
    voice_status_borderline: "இது எல்லை அளவில் உள்ளது.",
    voice_foods:      "பரிந்துரைக்கப்படும் உணவுகள்: {foods}.",
    voice_end:        "அறிக்கை முடிந்தது. தொழில்முறை ஆலோசனைக்கு மருத்துவரை அணுகவும்.",    // Report page
    report_details:  "அறிக்கை விவரங்கள்",
    back_history:    "\u2190 வரலாற்றுக்கு திரும்பு",
    source_upload:   "\uD83D\uDCCE கோப்பு பதிவேற்று",
    source_manual:   "\u270F\uFE0F கைமுறை உள்ளீடு",
    // Interpretation text
    interp_hemoglobin_low:           "உங்கள் ஹீமோகுளோபின் அளவு குறைவாக உள்ளது, இது இரத்த சோகையை குறிக்கலாம். கீரை, பருப்பு, பேரிச்சம்பழம், மாதுளை போன்ற இரும்புச்சத்து மிகுந்த உணவுகளை எடுத்துக்கொள்ளுங்கள். அறிகுறிகள் தொடர்ந்தால் மருத்துவரை அணுகவும்.",
    interp_hemoglobin_normal:        "உங்கள் ஹீமோகுளோபின் அளவு சாதாரண வரம்பில் உள்ளது. இலைக்கறிகள் மற்றும் பருப்பு வகைகளுடன் சீரான உணவை பராமரிக்கவும்.",
    interp_hemoglobin_high:          "உங்கள் ஹீமோகுளோபின் அளவு அதிகமாக உள்ளது. நீரேற்றமாக இருங்கள் மற்றும் அதிகப்படியான இரும்பு சப்ளிமெண்ட்களை தவிர்க்கவும். மேலும் மதிப்பீட்டிற்கு மருத்துவரை அணுகவும்.",
    interp_glucose_low:              "உங்கள் உண்ணா நிலை குளுக்கோஸ் குறைவாக உள்ளது (இரத்தச் சர்க்கரைக் குறைவு). சிறிய அடிக்கடி உணவுகளை சாப்பிடுங்கள், வாழைப்பழம் மற்றும் ஆப்பிள் போன்ற பழங்களை சேர்க்கவும், உணவை தவிர்க்காதீர்கள்.",
    interp_glucose_normal:           "உங்கள் உண்ணா நிலை குளுக்கோஸ் சாதாரண வரம்பில் உள்ளது. சீரான உணவு மற்றும் வழக்கமான உடற்பயிற்சியை பராமரிக்கவும்.",
    interp_glucose_high:             "உங்கள் உண்ணா நிலை குளுக்கோஸ் அதிகமாக உள்ளது. சர்க்கரை மற்றும் சுத்திகரிக்கப்பட்ட கார்போஹைட்ரேட் உட்கொள்ளலை குறைக்கவும். காய்கறிகள், முழு தானியங்கள் மற்றும் பருப்பு வகைகளை சேர்க்கவும்.",
    interp_cholesterol_low:          "உங்கள் மொத்த கொலஸ்ட்ரால் சாதாரணத்திற்கு கீழே உள்ளது. அவகேடோ, கொட்டைகள் மற்றும் ஆலிவ் எண்ணெய் போன்ற ஆரோக்கியமான கொழுப்புகளை சேர்க்கவும்.",
    interp_cholesterol_normal:       "உங்கள் மொத்த கொலஸ்ட்ரால் ஆரோக்கியமான வரம்பில் உள்ளது. பழங்கள், காய்கறிகள் மற்றும் முழு தானியங்களுடன் இதய-ஆரோக்கியமான உணவை தொடருங்கள்.",
    interp_cholesterol_high:         "உங்கள் கொலஸ்ட்ரால் அதிகமாக உள்ளது, இது இதய நோய் அபாயத்தை அதிகரிக்கிறது. நிறைவுற்ற கொழுப்புகளை குறைக்கவும், வறுத்த உணவுகளை தவிர்க்கவும், ஓட்ஸ், பூண்டு மற்றும் மீன் சேர்க்கவும்.",
    interp_hdl_low:                  "உங்கள் HDL (நல்ல கொலஸ்ட்ரால்) குறைவாக உள்ளது, இது இதய நோய் அபாயத்தை அதிகரிக்கிறது. தவறாமல் உடற்பயிற்சி செய்யுங்கள் மற்றும் கொட்டைகள், ஆலிவ் எண்ணெய் மற்றும் கொழுப்பு மீன் சாப்பிடுங்கள்.",
    interp_hdl_normal:               "உங்கள் HDL (நல்ல கொலஸ்ட்ரால்) ஆரோக்கியமான வரம்பில் உள்ளது. சுறுசுறுப்பான வாழ்க்கை முறை மற்றும் ஆரோக்கியமான கொழுப்புகளுடன் உணவை தொடருங்கள்.",
    interp_hdl_high:                 "உங்கள் HDL அதிகமாக உள்ளது, இது போதுவாக இதய ஆரோக்கியத்திற்கு நல்லது. ஆரோக்கியமான வாழ்க்கை முறையை தொடருங்கள்.",
    interp_ldl_low:                  "உங்கள் LDL (கெட்ட கொலஸ்ட்ரால்) சாதாரணத்திற்கு கீழே உள்ளது \u2014 போதுவாக நல்லது. சீரான உணவை பராமரிக்கவும்.",
    interp_ldl_normal:               "உங்கள் LDL (கெட்ட கொலஸ்ட்ரால்) சாதாரண வரம்பில் உள்ளது. குறைந்த நிறைவுற்ற கொழுப்பு உணவை தொடருங்கள்.",
    interp_ldl_high:                 "உங்கள் LDL (கெட்ட கொலஸ்ட்ரால்) அதிகமாக உள்ளது, இது தமனி அடைப்பு அபாயத்தை அதிகரிக்கிறது. வறுத்த உணவுகளை தவிர்க்கவும், சிவப்பு இறைச்சியை குறைக்கவும், ஓட்ஸ், பாதாம் மற்றும் இலைக்கறிகளை சேர்க்கவும்.",
    interp_triglycerides_low:        "உங்கள் ட்ரைகிளிசரைட்டுகள் குறைவாக உள்ளது. ஆரோக்கியமான கொழுப்புகளுடன் சீரான உணவை பராமரிக்கவும்.",
    interp_triglycerides_normal:     "உங்கள் ட்ரைகிளிசரைட்டுகள் சாதாரண வரம்பில் உள்ளது. ஆரோக்கியமான உணவு மற்றும் வழக்கமான உடற்பயிற்சியை தொடருங்கள்.",
    interp_triglycerides_high:       "உங்கள் ட்ரைகிளிசரைட்டுகள் அதிகமாக உள்ளது. மது, சர்க்கரை பானங்கள் மற்றும் சுத்திகரிக்கப்பட்ட கார்போஹைட்ரேட்களை தவிர்க்கவும். மீன், கொட்டைகள் மற்றும் நார்ச்சத்துள்ள உணவுகளை சேர்க்கவும்.",
    interp_wbc_low:                  "உங்கள் வெள்ளை இரத்த அணு எண்ணிக்கை குறைவாக உள்ளது, இது நோய் எதிர்ப்பு சக்தியை பாதிக்கலாம். நன்றாக ஓய்வெடுங்கள், சத்தான உணவு சாப்பிடுங்கள், மருத்துவரை அணுகவும்.",
    interp_wbc_normal:               "உங்கள் வெள்ளை இரத்த அணு எண்ணிக்கை சாதாரணமாக உள்ளது, இது ஆரோக்கியமான நோய் எதிர்ப்பு அமைப்பை காட்டுகிறது.",
    interp_wbc_high:                 "உங்கள் வெள்ளை இரத்த அணு எண்ணிக்கை அதிகமாக உள்ளது, இது தொற்று அல்லது வீக்கத்தை குறிக்கலாம். மேலும் மதிப்பீட்டிற்கு மருத்துவரை அணுகவும்.",
    interp_rbc_low:                  "உங்கள் சிவப்பு இரத்த அணு எண்ணிக்கை குறைவாக உள்ளது, இது சோர்வை ஏற்படுத்தலாம். கீரை, சிவப்பு இறைச்சி மற்றும் பீன்ஸ் போன்ற இரும்புச்சத்துள்ள உணவுகளை சாப்பிடுங்கள்.",
    interp_rbc_normal:               "உங்கள் சிவப்பு இரத்த அணு எண்ணிக்கை சாதாரண வரம்பில் உள்ளது, இது ஆரோக்கியமான ஆக்சிஜன் கடத்தலை காட்டுகிறது.",
    interp_rbc_high:                 "உங்கள் சிவப்பு இரத்த அணு எண்ணிக்கை அதிகமாக உள்ளது. நீரேற்றமாக இருங்கள் மற்றும் மேலும் மதிப்பீட்டிற்கு மருத்துவரை அணுகவும்.",
    interp_platelets_low:            "உங்கள் பிளேட்லெட் எண்ணிக்கை குறைவாக உள்ளது, இது இரத்தப்போக்கு அபாயத்தை அதிகரிக்கலாம். பப்பாளி இலை, மாதுளை மற்றும் வைட்டமின் C நிறைந்த உணவுகளை சாப்பிடுங்கள்.",
    interp_platelets_normal:         "உங்கள் பிளேட்லெட் எண்ணிக்கை சாதாரண வரம்பில் உள்ளது, இது ஆரோக்கியமான உறைதல் திறனை காட்டுகிறது.",
    interp_platelets_high:           "உங்கள் பிளேட்லெட் எண்ணிக்கை அதிகமாக உள்ளது. நீரேற்றமாக இருங்கள், புகைபிடிப்பை தவிர்க்கவும், மேலும் மதிப்பீட்டிற்கு மருத்துவரை அணுகவும்.",  },

  hi: {
    dashboard:        "डैशबोर्ड",
    history:          "इतिहास",
    profile:          "प्रोफ़ाइल",
    log_out:          "लॉग आउट",
    enter_lab_values: "प्रयोगशाला मान दर्ज करें",
    page_sub:         "अपनी लैब रिपोर्ट से मान भरें। यदि उपलब्ध न हो तो खाली छोड़ें।",
    test_date:        "परीक्षण तिथि",
    blood_count:      "रक्त गणना",
    metabolic_panel:  "मेटाबोलिक पैनल",
    lipid_profile:    "लिपिड प्रोफ़ाइल",
    analyze:          "रिपोर्ट का विश्लेषण करें",
    hemoglobin:       "हीमोग्लोबिन",
    glucose:          "उपवास ग्लूकोज़",
    cholesterol:      "कुल कोलेस्ट्रॉल",
    hdl:              "एचडीएल",
    ldl:              "एलडीएल",
    triglycerides:    "ट्राइग्लिसराइड्स",
    wbc:              "श्वेत रक्त कोशिकाएं",
    rbc:              "लाल रक्त कोशिकाएं",
    platelets:        "प्लेटलेट्स",
    status_low:       "कम",
    status_normal:    "सामान्य",
    status_high:      "अधिक",
    status_borderline:"सीमा रेखा",
    analysis_results: "विश्लेषण परिणाम",
    reference:        "संदर्भ मान",
    recommended_food: "अनुशंसित भोजन",
    view_history:     "इतिहास देखें",
    voice_report:     "🔊 आवाज़ रिपोर्ट",
    voice_stop:       "⏹ रोकें",
    voice_unsupported:"इस ब्राउज़र में वॉयस प्लेबैक समर्थित नहीं है।",
    voice_intro:      "प्रयोगशाला रिपोर्ट विश्लेषण।",
    voice_test:       "आपका {test} स्तर {value} {unit} है।",
    voice_status_low: "यह सामान्य सीमा से कम है।",
    voice_status_normal: "यह सामान्य सीमा के भीतर है।",
    voice_status_high: "यह सामान्य सीमा से अधिक है।",
    voice_status_borderline: "यह सीमा रेखा पर है।",
    voice_foods:      "अनुशंसित भोजन: {foods}।",
    voice_end:        "रिपोर्ट समाप्त। पेशेवर सलाह के लिए कृपया स्वास्थ्य सेवा प्रदाता से परामर्श करें।",    // Report page
    report_details:  "रिपोर्ट विवरण",
    back_history:    "\u2190 इतिहास पर वापस",
    source_upload:   "\uD83D\uDCCE फ़ाइल अपलोड",
    source_manual:   "\u270F\uFE0F मैन्युअल प्रविष्टि",
    // Interpretation text
    interp_hemoglobin_low:           "आपका हीमोग्लोबिन स्तर सामान्य से कम है जो एनीमिया का संकेत हो सकता है। पालक, दाल, खजूर और अनार जैसे आयरन युक्त भोजन लें। लक्षण बने रहने पर डॉक्टर से मिलें।",
    interp_hemoglobin_normal:        "आपका हीमोग्लोबिन स्तर सामान्य सीमा में है। हरी पत्तेदार सब्जियों और दालों के साथ संतुलित आहार बनाए रखें।",
    interp_hemoglobin_high:          "आपका हीमोग्लोबिन स्तर अधिक है। अच्छी तरह हाइड्रेटेड रहें और अत्यधिक आयरन सप्लीमेंट से बचें। आगे की जांच के लिए डॉक्टर से मिलें।",
    interp_glucose_low:              "आपका उपवास ग्लूकोज सामान्य से कम है (हाइपोग्लाइसीमिया)। छोटे-छोटे बार-बार भोजन करें, केले और सेब जैसे फल शामिल करें और भोजन न छोड़ें।",
    interp_glucose_normal:           "आपका उपवास ग्लूकोज सामान्य सीमा में है। संतुलित आहार और नियमित शारीरिक गतिविधि बनाए रखें।",
    interp_glucose_high:             "आपका उपवास ग्लूकोज अधिक है। चीनी और परिष्कृत कार्बोहाइड्रेट का सेवन कम करें। सब्जियां, साबुत अनाज और दालें शामिल करें।",
    interp_cholesterol_low:          "आपका कुल कोलेस्ट्रॉल सामान्य से कम है। एवोकाडो, नट्स और जैतून के तेल जैसे स्वस्थ वसा शामिल करें।",
    interp_cholesterol_normal:       "आपका कुल कोलेस्ट्रॉल स्वस्थ सीमा में है। फल, सब्जियां और साबुत अनाज के साथ हृदय-स्वस्थ आहार जारी रखें।",
    interp_cholesterol_high:         "आपका कोलेस्ट्रॉल अधिक है जिससे हृदय रोग का खतरा बढ़ता है। संतृप्त वसा कम करें, तले हुए खाद्य से बचें और ओट्स, लहसुन और मछली शामिल करें।",
    interp_hdl_low:                  "आपका HDL (अच्छा कोलेस्ट्रॉल) कम है जिससे हृदय रोग का खतरा बढ़ता है। नियमित व्यायाम करें और नट्स, जैतून का तेल और वसायुक्त मछली खाएं।",
    interp_hdl_normal:               "आपका HDL (अच्छा कोलेस्ट्रॉल) स्वस्थ सीमा में है। सक्रिय जीवनशैली और स्वस्थ वसा युक्त आहार बनाए रखें।",
    interp_hdl_high:                 "आपका HDL अधिक है जो आम तौर पर हृदय स्वास्थ्य के लिए फायदेमंद है। अपनी स्वस्थ जीवनशैली जारी रखें।",
    interp_ldl_low:                  "आपका LDL (खराब कोलेस्ट्रॉल) सामान्य से कम है \u2014 आम तौर पर अच्छा। संतुलित आहार बनाए रखें।",
    interp_ldl_normal:               "आपका LDL (खराब कोलेस्ट्रॉल) सामान्य सीमा में है। कम संतृप्त वसा वाला आहार जारी रखें।",
    interp_ldl_high:                 "आपका LDL (खराब कोलेस्ट्रॉल) अधिक है जिससे धमनी अवरोध का खतरा बढ़ता है। तले हुए खाद्य से बचें, लाल मांस कम करें और ओट्स, बादाम और हरी पत्तेदार सब्जियां शामिल करें।",
    interp_triglycerides_low:        "आपके ट्राइग्लिसराइड्स सामान्य से कम हैं। स्वस्थ वसा के साथ संतुलित आहार बनाए रखें।",
    interp_triglycerides_normal:     "आपके ट्राइग्लिसराइड्स सामान्य सीमा में हैं। स्वस्थ आहार और नियमित व्यायाम जारी रखें।",
    interp_triglycerides_high:       "आपके ट्राइग्लिसराइड्स अधिक हैं। शराब, मीठे पेय और परिष्कृत कार्बोहाइड्रेट से बचें। मछली, नट्स और फाइबर युक्त खाद्य शामिल करें।",
    interp_wbc_low:                  "आपकी श्वेत रक्त कोशिका संख्या कम है जो प्रतिरक्षा की कार्यक्षमता को प्रभावित कर सकती है। अच्छी तरह आराम करें, पौष्टिक भोजन खाएं और डॉक्टर से मिलें।",
    interp_wbc_normal:               "आपकी श्वेत रक्त कोशिका संख्या सामान्य है जो स्वस्थ प्रतिरक्षा तंत्र का संकेत है।",
    interp_wbc_high:                 "आपकी श्वेत रक्त कोशिका संख्या अधिक है जो संक्रमण या सूजन का संकेत हो सकता है। आगे की जांच के लिए डॉक्टर से मिलें।",
    interp_rbc_low:                  "आपकी लाल रक्त कोशिका संख्या कम है जिससे थकान हो सकती है। पालक, लाल मांस और बीन्स जैसे आयरन युक्त भोजन करें।",
    interp_rbc_normal:               "आपकी लाल रक्त कोशिका संख्या सामान्य सीमा में है जो स्वस्थ ऑक्सीजन परिवहन का संकेत है।",
    interp_rbc_high:                 "आपकी लाल रक्त कोशिका संख्या अधिक है। अच्छी तरह हाइड्रेटेड रहें और आगे की जांच के लिए डॉक्टर से मिलें।",
    interp_platelets_low:            "आपकी प्लेटलेट संख्या कम है जिससे रक्तस्राव का खतरा बढ़ सकता है। पपीते की पत्ती, अनार और विटामिन C युक्त खाद्य पदार्थ खाएं।",
    interp_platelets_normal:         "आपकी प्लेटलेट संख्या सामान्य सीमा में है जो स्वस्थ थक्का जमाने की क्षमता का संकेत है।",
    interp_platelets_high:           "आपकी प्लेटलेट संख्या अधिक है। हाइड्रेटेड रहें, धूम्रपान से बचें और डॉक्टर से मिलें।",  },
};

// ── Language helpers ──────────────────────────────────────────────────────────

/** Get the current language code (defaults to "en"). */
function getLang() {
  return localStorage.getItem("lg_lang") || "en";
}

/** Set the language and persist it. */
function setLang(code) {
  localStorage.setItem("lg_lang", code);
}

/**
 * Translate a key. Supports simple {placeholder} substitution.
 *
 * @param {string} key
 * @param {Object} [vars] - e.g. { test: "Hemoglobin", value: 11.5, unit: "g/dL" }
 */
function t(key, vars) {
  const lang  = getLang();
  let   text  = (translations[lang] && translations[lang][key]) ||
                (translations["en"][key]) || key;
  if (vars) {
    for (const [k, v] of Object.entries(vars)) {
      text = text.replaceAll(`{${k}}`, v);
    }
  }
  return text;
}

// ── Language selector initialization ─────────────────────────────────────────

/**
 * Wire the language selector dropdown (#langSelect) present in the nav.
 * Call once per page on DOMContentLoaded.
 */
function initLangSelector() {
  const sel = document.getElementById("langSelect");
  if (!sel) return;
  sel.value = getLang();
  sel.addEventListener("change", () => {
    setLang(sel.value);
    // Set html[lang] attribute
    document.documentElement.lang = sel.value;
    // Re-apply all [data-i18n] elements
    applyTranslations();
    // Re-apply submit button text
    const submitBtn = document.getElementById("submitBtn");
    if (submitBtn) submitBtn.textContent = "🔍 " + t("analyze");
    // Re-apply voice button text if visible
    const voiceBtn = document.getElementById("voiceBtn");
    if (voiceBtn) voiceBtn.textContent = t("voice_report");
    // Notify pages to re-render dynamic result cards in the new language
    document.dispatchEvent(new CustomEvent("i18nChange", { detail: { lang: sel.value } }));
  });
  // Apply on first load
  document.documentElement.lang = getLang();
  applyTranslations();
}

/**
 * Translate all elements that have a data-i18n attribute.
 * The attribute value is the translation key.
 * e.g. <label data-i18n="hemoglobin">Hemoglobin</label>
 */
function applyTranslations() {
  document.querySelectorAll("[data-i18n]").forEach(el => {
    const key = el.getAttribute("data-i18n");
    el.textContent = t(key);
  });
}

/**
 * Get the translated interpretation/explanation text for a test key + status.
 * Normalises status → low | normal | high | borderline.
 * Falls back to the provided server text if no translation key exists.
 */
function getInterpText(key, status, fallback) {
  const s    = (status || "").toLowerCase();
  const norm = s === "low" ? "low" : s === "normal" ? "normal" :
               (s === "high" || s === "very high") ? "high" : "borderline";
  const k    = "interp_" + key + "_" + norm;
  const text = t(k);
  return (text && text !== k) ? text : (fallback || "");
}

// ── Voice report ──────────────────────────────────────────────────────────────

const LANG_CODES = { en: "en-US", ta: "ta-IN", hi: "hi-IN" };

/**
 * Speak text using the Web Speech API in the selected language.
 * Returns false if speech synthesis is unsupported.
 */
function speakReport(text) {
  if (!window.speechSynthesis) return false;
  window.speechSynthesis.cancel();
  const utt  = new SpeechSynthesisUtterance(text);
  utt.lang   = LANG_CODES[getLang()] || "en-US";
  utt.rate   = 0.95;
  utt.pitch  = 1;
  window.speechSynthesis.speak(utt);
  return true;
}

function stopSpeech() {
  if (window.speechSynthesis) window.speechSynthesis.cancel();
}

/**
 * Build a spoken summary string from an array of analysis result objects.
 * Each item: { test, value, unit, status, foods }
 */
function buildReportText(results) {
  const lang = getLang();
  let parts  = [t("voice_intro")];

  for (const item of results) {
    const testName = t(item.key) || item.test;
    parts.push(t("voice_test", { test: testName, value: item.value, unit: item.unit }));

    const sLow = (item.status || "").toLowerCase();
    if (sLow === "low")  parts.push(t("voice_status_low"));
    else if (sLow === "normal") parts.push(t("voice_status_normal"));
    else if (sLow === "high" || sLow === "very high") parts.push(t("voice_status_high"));
    else parts.push(t("voice_status_borderline"));

    if (item.foods && item.foods.length) {
      parts.push(t("voice_foods", { foods: item.foods.join(", ") }));
    }
  }

  parts.push(t("voice_end"));
  return parts.join(" ");
}

/**
 * Wire the voice button (#voiceBtn).
 * Pass the latest results array so the text can be rebuilt when language changes.
 */
function initVoiceButton(getResults) {
  const btn = document.getElementById("voiceBtn");
  if (!btn) return;

  if (!window.speechSynthesis) {
    btn.textContent = t("voice_unsupported");
    btn.disabled    = true;
    return;
  }

  btn.textContent = t("voice_report");
  let speaking = false;

  btn.addEventListener("click", () => {
    if (speaking) {
      stopSpeech();
      speaking        = false;
      btn.textContent = t("voice_report");
    } else {
      const results = getResults();
      if (!results || results.length === 0) return;
      const text = buildReportText(results);
      speakReport(text);
      speaking        = true;
      btn.textContent = t("voice_stop");

      // Reset button state when speech ends
      window.speechSynthesis.addEventListener("end", () => {
        speaking        = false;
        btn.textContent = t("voice_report");
      }, { once: true });
    }
  });
}
