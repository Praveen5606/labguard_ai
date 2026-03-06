/**
 * LabGuard AI – Comparison & trends page
 * Requires Chart.js loaded via CDN in compare.html
 */

let trendsData   = {};
let barChartInst = null;
let lineChartInst = null;

const PARAM_LABELS = {
  hemoglobin:    "Hemoglobin",
  glucose:       "Glucose",
  cholesterol:   "Total Cholesterol",
  hdl:           "HDL",
  ldl:           "LDL",
  triglycerides: "Triglycerides",
  wbc:           "WBC",
  rbc:           "RBC",
  platelets:     "Platelets",
};

const PARAM_UNITS = {
  hemoglobin:    "g/dL",
  glucose:       "mg/dL",
  cholesterol:   "mg/dL",
  hdl:           "mg/dL",
  ldl:           "mg/dL",
  triglycerides: "mg/dL",
  wbc:           "×10³/µL",
  rbc:           "×10⁶/µL",
  platelets:     "×10³/µL",
};

document.addEventListener("DOMContentLoaded", async () => {
  // Fetch both endpoints in parallel
  const [cmpRes, trendRes] = await Promise.all([
    apiGet("/api/reports/compare/latest"),
    apiGet("/api/reports/trends/all"),
  ]);

  renderComparison(cmpRes);
  renderTrends(trendRes);

  document.getElementById("trendSelect").addEventListener("change", (e) => {
    renderLineChart(e.target.value);
  });
});

// ── Comparison table ───────────────────────────────────────────────────────

function renderComparison({ ok, data }) {
  const dateBadges  = document.getElementById("dateBadges");
  const compareCard = document.getElementById("compareCard");
  const compareBody = document.getElementById("compareBody");
  const noCompare   = document.getElementById("noCompare");

  if (!ok || !data) {
    noCompare.style.display = "block";
    return;
  }

  const { latest_date, previous_date, comparisons } = data;

  if (!comparisons || comparisons.length === 0) {
    noCompare.style.display = "block";
    return;
  }

  if (latest_date) {
    document.getElementById("latestDate").textContent =
      new Date(latest_date).toLocaleDateString(undefined, { year:"numeric", month:"short", day:"numeric" });
  }
  if (previous_date) {
    document.getElementById("prevDate").textContent =
      new Date(previous_date).toLocaleDateString(undefined, { year:"numeric", month:"short", day:"numeric" });
  }
  dateBadges.style.display = "flex";

  compareBody.innerHTML = "";
  for (const row of comparisons) {
    const trendClass = `trend-${row.trend}`;
    const trendIcon  = { UP: "▲", DOWN: "▼", SAME: "→", NO_PREVIOUS: "–" }[row.trend] || "";
    const diff = row.difference !== undefined && row.difference !== null
      ? (row.difference > 0 ? `+${row.difference}` : row.difference)
      : "–";

    const tr = document.createElement("tr");
    tr.className = trendClass;
    tr.innerHTML = `
      <td>${escapeHtml(row.label)}</td>
      <td>${row.latest_value !== undefined ? row.latest_value + " " + (row.unit || "") : "–"}</td>
      <td>${row.previous_value !== undefined ? row.previous_value + " " + (row.unit || "") : "–"}</td>
      <td>${diff}</td>
      <td class="${trendClass}">${trendIcon} ${row.trend.replace("_", " ")}</td>
    `;
    compareBody.appendChild(tr);
  }

  compareCard.style.display = "block";

  // Bar chart
  renderBarChart(comparisons);
}

function renderBarChart(comparisons) {
  const ctx = document.getElementById("barChart").getContext("2d");

  const labels   = comparisons.map(r => r.label);
  const latestV  = comparisons.map(r => r.latest_value   ?? null);
  const prevV    = comparisons.map(r => r.previous_value ?? null);

  if (barChartInst) barChartInst.destroy();

  barChartInst = new Chart(ctx, {
    type: "bar",
    data: {
      labels,
      datasets: [
        {
          label: "Latest",
          data: latestV,
          backgroundColor: "rgba(99, 179, 237, 0.8)",
          borderColor: "rgba(66, 153, 225, 1)",
          borderWidth: 1,
        },
        {
          label: "Previous",
          data: prevV,
          backgroundColor: "rgba(154, 230, 180, 0.8)",
          borderColor: "rgba(72, 187, 120, 1)",
          borderWidth: 1,
        },
      ],
    },
    options: {
      responsive: true,
      plugins: {
        legend: { position: "top" },
        title:  { display: true, text: "Latest vs Previous Report" },
      },
      scales: {
        y: { beginAtZero: false },
      },
    },
  });
}

// ── Trend line chart ───────────────────────────────────────────────────────

function renderTrends({ ok, data }) {
  if (!ok || !data) return;
  trendsData = data.trends || data;

  // Populate select
  const sel = document.getElementById("trendSelect");
  sel.innerHTML = "";
  for (const key of Object.keys(PARAM_LABELS)) {
    if (trendsData[key] && trendsData[key].length > 0) {
      const opt    = document.createElement("option");
      opt.value    = key;
      opt.textContent = PARAM_LABELS[key];
      sel.appendChild(opt);
    }
  }

  if (sel.options.length > 0) {
    renderLineChart(sel.value);
    document.getElementById("trendsCard").style.display = "block";
  }
}

function renderLineChart(paramKey) {
  const ctx    = document.getElementById("lineChart").getContext("2d");
  const series = trendsData[paramKey] || [];

  const labels = series.map(p => {
    const d = new Date(p.date);
    return d.toLocaleDateString(undefined, { month:"short", day:"numeric" });
  });
  const values = series.map(p => p.value);

  if (lineChartInst) lineChartInst.destroy();

  lineChartInst = new Chart(ctx, {
    type: "line",
    data: {
      labels,
      datasets: [
        {
          label: `${PARAM_LABELS[paramKey] || paramKey} (${PARAM_UNITS[paramKey] || ""})`,
          data: values,
          borderColor: "rgba(99, 179, 237, 1)",
          backgroundColor: "rgba(99, 179, 237, 0.15)",
          tension: 0.3,
          fill: true,
          pointRadius: 4,
        },
      ],
    },
    options: {
      responsive: true,
      plugins: {
        legend: { position: "top" },
        title:  { display: true, text: `${PARAM_LABELS[paramKey] || paramKey} Over Time` },
      },
      scales: {
        y: { beginAtZero: false },
      },
    },
  });
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.appendChild(document.createTextNode(String(str)));
  return div.innerHTML;
}
