// incomeChart.js — FIXED VERSION

window.incomeChartInstance = null;

// -----------------------------
// STYLES (keep yours)
// -----------------------------
(function injectStyles() {
  const style = document.createElement('style');
  style.textContent = `
    .income-chart-wrapper {
      width: 100%;
    }

    .income-summary-bar {
      display: flex;
      gap: 12px;
      margin-top: 16px;
    }

    .income-stat-tile {
      flex: 1;
      background: #0D1F35;
      border: 1px solid #1E2D45;
      border-radius: 8px;
      padding: 10px;
    }

    .income-stat-value {
      color: #00B4A6;
      font-weight: 700;
    }

    .income-stat-label {
      color: #94A3B8;
      font-size: 12px;
    }
  `;
  document.head.appendChild(style);
})();

// -----------------------------
// HELPERS
// -----------------------------
function formatDollar(n) {
  return '$' + Math.round(n).toLocaleString();
}

// -----------------------------
// MAIN FUNCTION 🔥
// -----------------------------
window.renderIncomeChart = function (monthly_income) {

  if (!Array.isArray(monthly_income)) {
    console.error("Income chart received invalid data:", monthly_income);
    return;
  }

  // destroy old chart
  if (window.incomeChartInstance) {
    window.incomeChartInstance.destroy();
  }

  const container = document.getElementById("income-chart");

  if (!container) {
    console.error("Missing #income-chart container");
    return;
  }

  container.innerHTML = ""; // clear placeholder

  // -----------------------------
  // CREATE CANVAS
  // -----------------------------
  const canvas = document.createElement("canvas");
  container.appendChild(canvas);

  const ctx = canvas.getContext("2d");

  // -----------------------------
  // STATS
  // -----------------------------
  const avg = monthly_income.length
    ? monthly_income.reduce((a, b) => a + b, 0) / monthly_income.length
    : 0;

  const peak = monthly_income.length ? Math.max(...monthly_income) : 0;
  const latest = monthly_income.length ? monthly_income[monthly_income.length - 1] : 0;

  // -----------------------------
  // CHART
  // -----------------------------
  window.incomeChartInstance = new Chart(ctx, {
    type: 'line',
    data: {
      labels: monthly_income.map((_, i) => `M${i + 1}`),
      datasets: [{
        data: monthly_income,
        borderColor: '#00B4A6',
        backgroundColor: 'rgba(0,180,166,0.15)',
        fill: true,
        tension: 0.4
      }]
    },
    options: {
      plugins: { legend: { display: false } },
      scales: {
        x: { ticks: { color: '#94A3B8' } },
        y: {
          ticks: {
            color: '#94A3B8',
            callback: v => formatDollar(v)
          }
        }
      }
    }
  });

};