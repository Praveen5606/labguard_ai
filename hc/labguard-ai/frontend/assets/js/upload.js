/**
 * LabGuard AI – Upload page
 *
 * Flow:
 *   Step 1 – Choose file
 *   Step 2 – Review / edit OCR-extracted values
 *   Step 3 – Inline analysis results (no page reload)
 *
 * Requires: api.js, auth.js, translations.js
 */

let selectedFile    = null;
let extractedValues = {};
let _lastResults    = [];   // for voice button

// ── Drag & drop ────────────────────────────────────────────────────────────

function handleDragOver(event) {
  event.preventDefault();
  document.getElementById("dropZone").classList.add("drag-over");
}

function handleDragLeave(event) {
  event.preventDefault();
  document.getElementById("dropZone").classList.remove("drag-over");
}

function handleDrop(event) {
  event.preventDefault();
  document.getElementById("dropZone").classList.remove("drag-over");
  const file = event.dataTransfer.files[0];
  if (file) applyFile(file);
}

function onFileChosen(event) {
  const file = event.target.files[0];
  if (file) applyFile(file);
}

function applyFile(file) {
  const allowed = ["image/png", "image/jpeg", "image/bmp", "image/tiff", "application/pdf"];
  if (!allowed.includes(file.type)) {
    alert("Unsupported file type. Please upload PNG, JPG, PDF, BMP or TIFF.");
    return;
  }
  if (file.size > 10 * 1024 * 1024) {
    alert("File is too large. Maximum size is 10 MB.");
    return;
  }
  selectedFile = file;
  document.getElementById("fileName").textContent = file.name;
  document.getElementById("fileInfo").style.display = "flex";
  document.getElementById("extractBtn").disabled = false;
}

function clearFile() {
  selectedFile    = null;
  extractedValues = {};
  _lastResults    = [];
  document.getElementById("fileInput").value = "";
  document.getElementById("fileInfo").style.display = "none";
  document.getElementById("extractBtn").disabled = true;
  document.getElementById("stepReview").style.display  = "none";
  document.getElementById("stepResults").style.display = "none";
}

// ── Step 1 → Step 2: OCR extraction ───────────────────────────────────────

async function runExtraction() {
  if (!selectedFile) return;

  const extractBtn  = document.getElementById("extractBtn");
  const alertBox    = document.getElementById("alertBox");
  const warningBox  = document.getElementById("warningBox");

  extractBtn.disabled    = true;
  extractBtn.textContent = "🔍 Extracting…";
  alertBox.style.display = "none";
  document.getElementById("stepResults").style.display = "none";

  const formData = new FormData();
  formData.append("file", selectedFile);

  try {
    const { ok, data } = await apiPostForm("/api/reports/extract", formData);

    if (ok && data.success) {
      extractedValues = data.extracted_values || {};

      // Populate review fields
      const MAP = {
        hemoglobin: "r_hemoglobin", glucose: "r_glucose",
        cholesterol: "r_cholesterol", hdl: "r_hdl",
        ldl: "r_ldl", triglycerides: "r_triglycerides",
        wbc: "r_wbc", rbc: "r_rbc", platelets: "r_platelets",
      };
      for (const [key, elId] of Object.entries(MAP)) {
        const el = document.getElementById(elId);
        el.value = (extractedValues[key] !== undefined) ? extractedValues[key] : "";
      }

      if (data.warning) {
        warningBox.textContent = "⚠️ " + data.warning;
        warningBox.style.display = "block";
      } else {
        warningBox.style.display = "none";
      }

      document.getElementById("stepReview").style.display = "block";
      document.getElementById("stepReview").scrollIntoView({ behavior: "smooth" });
    } else {
      showAlert(alertBox, data.message || "Extraction failed. Please try again.", "error");
    }
  } catch (_) {
    showAlert(alertBox, "Cannot reach the server. Is the backend running?", "error");
  } finally {
    extractBtn.disabled    = false;
    extractBtn.textContent = "🔍 Extract Values";
  }
}

// ── Step 2 → Step 3: Analyze and display results ───────────────────────────

document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("reviewForm").addEventListener("submit", handleAnalyze);
  initVoiceButton(() => _lastResults);
  // Re-render result cards when language changes
  document.addEventListener("i18nChange", () => {
    if (_lastResults.length) renderResults(_lastResults);
  });
});

async function handleAnalyze(e) {
  e.preventDefault();

  const alertBox   = document.getElementById("alertBox");
  const analyzeBtn = document.getElementById("analyzeBtn");

  // Collect confirmed values from review fields
  const KEYS = ["hemoglobin", "glucose", "cholesterol", "hdl", "ldl", "triglycerides", "wbc", "rbc", "platelets"];
  const values = {};
  for (const key of KEYS) {
    const raw = document.getElementById(`r_${key}`).value;
    if (raw !== "") {
      const num = parseFloat(raw);
      if (!isNaN(num) && num > 0) values[key] = num;
    }
  }

  if (Object.keys(values).length === 0) {
    showAlert(alertBox, "Please enter at least one lab value.", "error");
    return;
  }

  analyzeBtn.disabled    = true;
  analyzeBtn.textContent = "⏳ Analyzing…";
  document.getElementById("stepResults").style.display = "none";
  _lastResults = [];

  try {
    const { ok, data } = await apiPost("/api/reports/analyze", {
      values,
      test_date: new Date().toISOString().slice(0, 10),
    });

    if (ok && data.success) {
      _lastResults = data.results;
      renderResults(data.results, data.report_id);
    } else {
      showAlert(alertBox, data.message || "Analysis failed. Please try again.", "error");
    }
  } catch (_) {
    showAlert(alertBox, "Cannot reach the server. Is the backend running?", "error");
  } finally {
    analyzeBtn.disabled    = false;
    analyzeBtn.textContent = "🔍 Analyze Report";
  }
}

// ── Render result cards ────────────────────────────────────────────────────

function renderResults(results, reportId) {
  const grid     = document.getElementById("resultsGrid");
  const section  = document.getElementById("stepResults");
  const disc     = document.getElementById("analyzeDisclaimer");
  const voiceBtn = document.getElementById("voiceBtn");

  grid.innerHTML = "";

  for (const item of results) {
    const sc        = statusToClass(item.status);
    const sl        = statusToLabel(item.status);
    const testLabel = (typeof t === "function" ? t(item.key) : null) || item.test;
    const foodsHtml = item.foods && item.foods.length
      ? `<div class="result-foods">
           <strong>${(typeof t === "function" ? t("recommended_food") : "Recommended Foods")}:</strong>
           <ul>${item.foods.map(f => `<li>${escHtml(f)}</li>`).join("")}</ul>
         </div>`
      : "";

    const card = document.createElement("div");
    card.className = `analyze-card ${sc}`;
    card.innerHTML = `
      <div class="analyze-card-header">
        <span class="analyze-test-name">${escHtml(testLabel)}</span>
        <span class="analyze-status-badge status-${sc}">${escHtml(sl)}</span>
      </div>
      <div class="analyze-value">${item.value} <span class="analyze-unit">${escHtml(item.unit)}</span></div>
      <div class="analyze-ref">${t("reference")}: ${escHtml(item.reference_range)}</div>
      <div class="analyze-explanation">${escHtml(getInterpText(item.key, item.status, item.explanation))}</div>
      ${foodsHtml}
    `;
    grid.appendChild(card);
  }

  if (results.length > 0 && results[0].disclaimer) {
    disc.textContent = "⚠️ " + results[0].disclaimer;
  }

  // Show voice button if translations.js is loaded
  if (voiceBtn && typeof initVoiceButton === "function") {
    voiceBtn.style.display = "inline-flex";
    voiceBtn.textContent   = typeof t === "function" ? t("voice_report") : "🔊 Play Voice Report";
  }

  section.style.display = "block";
  section.scrollIntoView({ behavior: "smooth" });
}

// ── Status helpers ─────────────────────────────────────────────────────────

function statusToClass(status) {
  const s = (status || "").toLowerCase();
  if (s === "low")                   return "status-low";
  if (s === "normal")                return "status-normal";
  if (s === "high" || s === "very high") return "status-high";
  return "status-borderline";
}

function statusToLabel(status) {
  if (typeof t === "function") {
    const s = (status || "").toLowerCase();
    if (s === "low")                       return t("status_low");
    if (s === "normal")                    return t("status_normal");
    if (s === "high" || s === "very high") return t("status_high");
    return t("status_borderline");
  }
  return status || "Unknown";
}

// ── Utilities ──────────────────────────────────────────────────────────────

function showAlert(el, msg, type) {
  el.textContent   = msg;
  el.className     = `alert alert-${type}`;
  el.style.display = "block";
}

function escHtml(str) {
  const d = document.createElement("div");
  d.appendChild(document.createTextNode(String(str ?? "")));
  return d.innerHTML;
}

// ── Drag & drop ────────────────────────────────────────────────────────────

function handleDragOver(event) {
  event.preventDefault();
  document.getElementById("dropZone").classList.add("drag-over");
}

function handleDragLeave(event) {
  event.preventDefault();
  document.getElementById("dropZone").classList.remove("drag-over");
}

function handleDrop(event) {
  event.preventDefault();
  document.getElementById("dropZone").classList.remove("drag-over");
  const file = event.dataTransfer.files[0];
  if (file) applyFile(file);
}

function onFileChosen(event) {
  const file = event.target.files[0];
  if (file) applyFile(file);
}

function applyFile(file) {
  const allowed = ["image/png","image/jpeg","image/bmp","image/tiff","application/pdf"];
  if (!allowed.includes(file.type)) {
    alert("Unsupported file type. Please upload PNG, JPG, PDF, BMP or TIFF.");
    return;
  }
  if (file.size > 10 * 1024 * 1024) {
    alert("File is too large. Maximum size is 10 MB.");
    return;
  }
  selectedFile = file;
  document.getElementById("fileName").textContent = file.name;
  document.getElementById("fileInfo").style.display = "flex";
  document.getElementById("extractBtn").disabled = false;
}

function clearFile() {
  selectedFile = null;
  extractedValues = {};
  document.getElementById("fileInput").value = "";
  document.getElementById("fileInfo").style.display = "none";
  document.getElementById("extractBtn").disabled = true;
  document.getElementById("stepReview").style.display = "none";
}

// ── Extract via OCR ────────────────────────────────────────────────────────

async function runExtraction() {
  if (!selectedFile) return;

  const extractBtn  = document.getElementById("extractBtn");
  const alertBox    = document.getElementById("alertBox");
  const warningBox  = document.getElementById("warningBox");

  extractBtn.disabled    = true;
  extractBtn.textContent = "🔍 Extracting…";
  alertBox.style.display = "none";

  const formData = new FormData();
  formData.append("file", selectedFile);

  try {
    const { ok, data } = await apiPostForm("/api/reports/upload", formData);

    if (ok && data.success) {
      extractedValues = data.extracted_values || {};

      // Populate review form
      const MAP = { hemoglobin: "r_hemoglobin", glucose: "r_glucose",
                    cholesterol: "r_cholesterol", hdl: "r_hdl",
                    ldl: "r_ldl", triglycerides: "r_triglycerides" };
      for (const [key, elId] of Object.entries(MAP)) {
        const el = document.getElementById(elId);
        if (extractedValues[key] !== undefined) el.value = extractedValues[key];
        else el.value = "";
      }

      if (data.warning) {
        warningBox.textContent = "⚠️ " + data.warning;
        warningBox.style.display = "block";
      } else {
        warningBox.style.display = "none";
      }

      document.getElementById("stepReview").style.display = "block";
      document.getElementById("stepReview").scrollIntoView({ behavior: "smooth" });

      // Report was already saved during OCR upload; redirect to report page
      if (data.report_id) {
        window.location.href = `report.html?id=${data.report_id}`;
        return;
      }
    } else {
      showAlert(alertBox, data.message || "Extraction failed.", "error");
    }
  } catch (_) {
    showAlert(alertBox, "Cannot reach the server. Is the backend running?", "error");
  } finally {
    extractBtn.disabled    = false;
    extractBtn.textContent = "🔍 Extract Values";
  }
}

// ── Save confirmed values (review form submit) ─────────────────────────────

document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("reviewForm").addEventListener("submit", handleReviewSave);
});

async function handleReviewSave(e) {
  e.preventDefault();
  const alertBox = document.getElementById("alertBox");
  const saveBtn  = document.getElementById("saveBtn");

  const KEYS = ["hemoglobin","glucose","cholesterol","hdl","ldl","triglycerides"];
  const values = {};
  for (const key of KEYS) {
    const raw = document.getElementById(`r_${key}`).value;
    if (raw !== "") {
      const num = parseFloat(raw);
      if (!isNaN(num) && num > 0) values[key] = num;
    }
  }

  if (Object.keys(values).length === 0) {
    showAlert(alertBox, "Please enter at least one value.", "error");
    return;
  }

  saveBtn.disabled    = true;
  saveBtn.textContent = "Saving…";

  try {
    const { ok, data } = await apiPost("/api/reports/manual", {
      values,
      test_date: new Date().toISOString().slice(0, 10),
    });

    if (ok && data.success) {
      window.location.href = `report.html?id=${data.report_id}`;
    } else {
      showAlert(alertBox, data.message || "Save failed.", "error");
    }
  } catch (_) {
    showAlert(alertBox, "Cannot reach the server.", "error");
  } finally {
    saveBtn.disabled    = false;
    saveBtn.textContent = "💾 Save Report";
  }
}

function showAlert(el, msg, type) {
  el.textContent = msg;
  el.className   = `alert alert-${type}`;
  el.style.display = "block";
}
