/**
 * LabGuard AI – Manual Entry page
 * Sends values to /api/reports/analyze and displays results inline.
 * Supports multilingual UI (translations.js) and Web Speech API voice report.
 */

// Module-level cache so the voice button can always access the latest results
let _lastResults = [];

document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("test_date").value = new Date().toISOString().slice(0, 10);
  document.getElementById("manualForm").addEventListener("submit", handleSubmit);

  // Boot i18n: wire language selector + apply data-i18n elements
  initLangSelector();

  // Set button text from translation
  const submitBtn = document.getElementById("submitBtn");
  if (submitBtn) submitBtn.textContent = "\uD83D\uDD0D " + t("analyze");

  // Wire voice button (it reads _lastResults on click)
  initVoiceButton(() => _lastResults);
  // Re-render result cards when language changes
  document.addEventListener("i18nChange", () => {
    if (_lastResults.length) renderResults(_lastResults);
  });
});

async function handleSubmit(e) {
  e.preventDefault();
  const alertBox  = document.getElementById("alertBox");
  const submitBtn = document.getElementById("submitBtn");

  const KEYS = ["hemoglobin", "glucose", "cholesterol", "hdl", "ldl", "triglycerides", "wbc", "rbc", "platelets"];
  const values = {};
  for (const key of KEYS) {
    const raw = document.getElementById(key).value;
    if (raw !== "" && raw !== null) {
      const num = parseFloat(raw);
      if (isNaN(num) || num <= 0) {
        showAlert(alertBox, `Invalid value for ${key}. Please enter a positive number.`, "error");
        return;
      }
      values[key] = num;
    }
  }

  if (Object.keys(values).length === 0) {
    showAlert(alertBox, "Please enter at least one lab value.", "error");
    return;
  }

  const test_date = document.getElementById("test_date").value;

  submitBtn.disabled    = true;
  submitBtn.textContent = "⏳ " + t("analyze") + "\u2026";
  hideAlert(alertBox);
  document.getElementById("resultsSection").style.display = "none";
  _lastResults = [];

  try {
    const { ok, data } = await apiPost("/api/reports/analyze", { values, test_date });

    if (ok && data.success) {
      _lastResults = data.results;
      renderResults(data.results);
    } else {
      showAlert(alertBox, data.message || "Analysis failed. Please try again.", "error");
    }
  } catch (_) {
    showAlert(alertBox, "Cannot reach the server. Is the backend running?", "error");
  } finally {
    submitBtn.disabled    = false;
    submitBtn.textContent = "\uD83D\uDD0D " + t("analyze");
  }
}

// ── Result rendering ───────────────────────────────────────────────────────

function renderResults(results) {
  const grid    = document.getElementById("resultsGrid");
  const section = document.getElementById("resultsSection");
  const disc    = document.getElementById("analyzeDisclaimer");

  grid.innerHTML = "";

  for (const item of results) {
    const statusClass = statusToClass(item.status);
    const statusLabel = statusToLabel(item.status);
    const testLabel   = t(item.key) || item.test;
    const foodsHtml   = item.foods && item.foods.length
      ? `<div class="result-foods">
           <strong>${t("recommended_food")}:</strong>
           <ul>${item.foods.map(f => `<li>${escHtml(f)}</li>`).join("")}</ul>
         </div>`
      : "";

    const card = document.createElement("div");
    card.className = `analyze-card ${statusClass}`;
    card.innerHTML = `
      <div class="analyze-card-header">
        <span class="analyze-test-name">${escHtml(testLabel)}</span>
        <span class="analyze-status-badge status-${statusClass}">${escHtml(statusLabel)}</span>
      </div>
      <div class="analyze-value">${item.value} <span class="analyze-unit">${escHtml(item.unit)}</span></div>
      <div class="analyze-ref">${t("reference")}: ${escHtml(item.reference_range)}</div>
      <div class="analyze-explanation">${escHtml(getInterpText(item.key, item.status, item.explanation))}</div>
      ${foodsHtml}
    `;
    grid.appendChild(card);
  }

  if (results.length > 0 && results[0].disclaimer) {
    disc.textContent = "\u26A0\uFE0F " + results[0].disclaimer;
  }

  // Refresh voice button label in case language changed while viewing
  const voiceBtn = document.getElementById("voiceBtn");
  if (voiceBtn) voiceBtn.textContent = t("voice_report");

  section.style.display = "block";
  section.scrollIntoView({ behavior: "smooth" });
}

function statusToClass(status) {
  const s = (status || "").toLowerCase();
  if (s === "low")    return "status-low";
  if (s === "normal") return "status-normal";
  if (s === "high" || s === "very high") return "status-high";
  return "status-borderline";
}

function statusToLabel(status) {
  const s = (status || "").toLowerCase();
  if (s === "low")    return t("status_low");
  if (s === "normal") return t("status_normal");
  if (s === "high" || s === "very high") return t("status_high");
  return t("status_borderline");
}

// ── Utilities ──────────────────────────────────────────────────────────────

function showAlert(el, msg, type) {
  el.textContent   = msg;
  el.className     = `alert alert-${type}`;
  el.style.display = "block";
}
function hideAlert(el) { el.style.display = "none"; }

function escHtml(str) {
  const d = document.createElement("div");
  d.appendChild(document.createTextNode(String(str)));
  return d.innerHTML;
}
