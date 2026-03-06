/**
 * LabGuard AI – Single report detail page
 * Supports multilingual UI (translations.js) and Web Speech API voice report.
 */

// Module-level cache for voice button
let _reportResults = [];
let _reportSource  = "manual"; // stores raw source value for meta re-render

document.addEventListener("DOMContentLoaded", async () => {
  // Boot i18n: wire language selector + data-i18n elements
  initLangSelector();
  const loadingMsg    = document.getElementById("loadingMsg");
  const reportMeta    = document.getElementById("reportMeta");
  const resultsGrid   = document.getElementById("resultsGrid");
  const reportActions = document.getElementById("reportActions");
  const disclaimerEl  = document.getElementById("disclaimer");

  const params = new URLSearchParams(window.location.search);
  const id     = params.get("id");

  if (!id) {
    loadingMsg.textContent = "No report ID specified.";
    return;
  }

  try {
    const { ok, data } = await apiGet(`/api/reports/${id}`);

    loadingMsg.style.display = "none";

    if (!ok) {
      resultsGrid.innerHTML = `<p class="alert alert-error">${data.message || "Report not found."}</p>`;
      return;
    }

    const report = data.report || data;

    _reportSource = report.source || "manual";

    // Meta row
    const date = report.test_date
      ? new Date(report.test_date).toLocaleDateString(undefined, { year:"numeric", month:"short", day:"numeric" })
      : "Unknown date";
    const renderMeta = () => {
      const srcText = _reportSource === "upload" ? t("source_upload") : t("source_manual");
      reportMeta.innerHTML = `<span class="report-date">\uD83D\uDCC5 ${date}</span> <span class="meta-source">${srcText}</span>`;
      reportMeta.style.display = "flex";
    };
    renderMeta();

    // Result cards
    const results = Array.isArray(report.interpreted) ? report.interpreted : [];
    if (results.length === 0) {
      resultsGrid.innerHTML = "<p>No interpreted results found.</p>";
    } else {
      renderReportCards(results);

      if (results[0] && results[0].disclaimer) {
        disclaimerEl.textContent = results[0].disclaimer;
        disclaimerEl.style.display = "block";
      }

      // Store for voice and wire the voice button
      _reportResults = results.map(r => ({
        key:             r.key || "",
        test:            t(r.key) || r.label || r.test || r.key,
        value:           r.value,
        unit:            r.unit  || "",
        status:          r.status || "",
        foods:           r.foods  || [],
        reference_range: r.reference_range || "\u2013",
        explanation:     r.explanation || "",
      }));
      initVoiceButton(() => _reportResults);
      // Re-render cards and meta when language changes
      document.addEventListener("i18nChange", () => {
        if (_reportResults.length) renderReportCards(_reportResults);
        renderMeta();
      });
    }

    reportActions.style.display = "flex";
  } catch (_) {
    loadingMsg.style.display = "none";
    resultsGrid.innerHTML = `<p class="alert alert-error">Cannot reach the server. Is the backend running?</p>`;
  }
});

function statusToLabel(status) {
  const s = (status || "").toLowerCase();
  if (s === "low")    return t("status_low");
  if (s === "normal") return t("status_normal");
  if (s === "high" || s === "very high") return t("status_high");
  return t("status_borderline");
}

function escapeHtml(str) {
  const div   = document.createElement("div");
  div.appendChild(document.createTextNode(str));
  return div.innerHTML;
}

function renderReportCards(results) {
  const grid = document.getElementById("resultsGrid");
  grid.innerHTML = "";
  for (const item of results) {
    const statusLabel = statusToLabel(item.status);
    const testLabel   = t(item.key) || item.test;
    const interpText  = getInterpText(item.key, item.status, item.explanation);
    const foodsHtml   = item.foods && item.foods.length
      ? `<div class="result-foods">
           <strong>${t("recommended_food")}:</strong>
           <ul>${item.foods.map(f => `<li>${escapeHtml(f)}</li>`).join("")}</ul>
         </div>`
      : "";
    const card = document.createElement("div");
    card.className = `result-card status-${item.status}`;
    card.innerHTML = `
      <div class="result-card-header">
        <span class="result-label">${escapeHtml(testLabel)}</span>
        <span class="status-badge status-${item.status}">${escapeHtml(statusLabel)}</span>
      </div>
      <div class="result-value">${item.value} <span class="result-unit">${escapeHtml(item.unit || "")}</span></div>
      <div class="result-ref">${t("reference")}: ${escapeHtml(item.reference_range || "\u2013")}</div>
      <div class="result-explanation">${escapeHtml(interpText)}</div>
      ${foodsHtml}
    `;
    grid.appendChild(card);
  }
}
