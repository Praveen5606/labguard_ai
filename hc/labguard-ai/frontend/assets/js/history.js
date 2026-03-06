/**
 * LabGuard AI – Report history page
 * Calls GET /api/reports/history and renders a card per report.
 */

async function loadHistory() {
  const loadingMsg  = document.getElementById("loadingMsg");
  const emptyMsg    = document.getElementById("emptyMsg");
  const container   = document.getElementById("historyList");

  try {
    const { ok, data } = await apiGet("/api/reports/history");

    if (loadingMsg) loadingMsg.style.display = "none";

    if (!ok) {
      container.innerHTML = `<p class="alert alert-error">${data.message || "Failed to load reports."}</p>`;
      return;
    }

    const reports = data.reports || [];
    if (reports.length === 0) {
      if (emptyMsg) emptyMsg.style.display = "block";
      return;
    }

    container.innerHTML = "";

    reports.forEach(report => {
      const card = document.createElement("div");
      card.className = "report-card";

      // Build parameter lines — only show values that exist
      const paramLines = [];
      if (report.hemoglobin  != null) paramLines.push(`<p>Hemoglobin: <strong>${report.hemoglobin}</strong> g/dL</p>`);
      if (report.glucose     != null) paramLines.push(`<p>Glucose: <strong>${report.glucose}</strong> mg/dL</p>`);
      if (report.cholesterol != null) paramLines.push(`<p>Cholesterol: <strong>${report.cholesterol}</strong> mg/dL</p>`);
      if (report.hdl         != null) paramLines.push(`<p>HDL: <strong>${report.hdl}</strong> mg/dL</p>`);
      if (report.ldl         != null) paramLines.push(`<p>LDL: <strong>${report.ldl}</strong> mg/dL</p>`);
      if (report.triglycerides != null) paramLines.push(`<p>Triglycerides: <strong>${report.triglycerides}</strong> mg/dL</p>`);

      const sourceBadge = report.source === "upload"
        ? `<span class="badge badge-upload">Upload</span>`
        : `<span class="badge badge-manual">Manual</span>`;

      card.innerHTML = `
        <div class="report-card-header">
          <h3>Report Date: ${escHtml(report.date)}</h3>
          ${sourceBadge}
        </div>
        <div class="report-card-params">
          ${paramLines.length ? paramLines.join("") : "<p>No parameter values recorded.</p>"}
        </div>
        <a href="report.html?id=${escHtml(report.id)}" class="btn btn-sm btn-primary">View Full Report →</a>
      `;

      container.appendChild(card);
    });

  } catch (_) {
    const loadingMsg = document.getElementById("loadingMsg");
    if (loadingMsg) loadingMsg.style.display = "none";
    document.getElementById("historyList").innerHTML =
      `<p class="alert alert-error">Cannot reach the server. Is the backend running?</p>`;
  }
}

function escHtml(str) {
  const d = document.createElement("div");
  d.appendChild(document.createTextNode(String(str ?? "")));
  return d.innerHTML;
}

document.addEventListener("DOMContentLoaded", loadHistory);
