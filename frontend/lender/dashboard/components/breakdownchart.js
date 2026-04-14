// breakdownchart.js — FIXED

window.breakdownChartInstance = null;

window.renderBreakdownChart = function (data) {

  if (!data || typeof data !== "object") {
    console.error("Invalid breakdown data:", data);
    return;
  }

  const container = document.getElementById("breakdown-chart");
  const legendContainer = document.getElementById("breakdown-legend");

  if (!container || !legendContainer) {
    console.error("Missing breakdown containers");
    return;
  }

  // clear old content
  container.innerHTML = "";
  legendContainer.innerHTML = "";

  // destroy previous chart
  if (window.breakdownChartInstance) {
    window.breakdownChartInstance.destroy();
  }

  const labels = Object.keys(data);
  const values = Object.values(data).map(v => Number(v) || 0);

  if (labels.length === 0 || values.every(v => v === 0)) {
    container.innerHTML = "No income data available";
    legendContainer.innerHTML = "";
    return;
  }

  // create canvas INSIDE the box
  const canvas = document.createElement("canvas");
  container.appendChild(canvas);

  const ctx = canvas.getContext("2d");

  const colors = [
    "#00B4A6",
    "#F59E0B",
    "#3B82F6",
    "#6B7280",
    "#8B5CF6",
    "#EF4444"
  ];

  // -----------------------------
  // CHART
  // -----------------------------
  window.breakdownChartInstance = new Chart(ctx, {
    type: "doughnut",
    data: {
      labels,
      datasets: [{
        data: values,
        backgroundColor: colors.slice(0, labels.length),
        borderWidth: 0
      }]
    },
    options: {
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: function (context) {
              const total = context.dataset.data.reduce((a, b) => a + b, 0);
              const value = context.raw;
              const pct = total > 0 ? ((value / total) * 100).toFixed(1) : 0;
              return `${context.label}: ${pct}%`;
            }
          }
        }
      },
      cutout: "70%"
    }
  });

  // -----------------------------
  // LEGEND
  // -----------------------------
  labels.forEach((label, i) => {
    const total = values.reduce((a, b) => a + b, 0);

    let pct = 0;
    if (total > 0) {
      pct = Math.round((values[i] / total) * 100);
    }

    const row = document.createElement("div");
    row.className = "legend-row";

    row.innerHTML = `
      <div class="legend-dot" style="background:${colors[i]}"></div>
      <span class="legend-label">${label}</span>
      <span class="legend-pct">${pct}%</span>
    `;

    legendContainer.appendChild(row);
  });
};