(async function () {
  'use strict';

  // -----------------------------
  // LENDER (current user)
  // -----------------------------
  const lender = JSON.parse(localStorage.getItem("currentUser"));
  if (lender) {
    document.getElementById("user-name").textContent = lender.name || "Lender";
    document.getElementById("role-badge").textContent = lender.role || "Lender";
  }

  // -----------------------------
  // APPLICANT (from ?id= param)
  // -----------------------------
  const params = new URLSearchParams(window.location.search);
  let userId = params.get("id");
  // fallback: if id param missing (some setups strip querystrings), try recent selection stored by lender page
  if (!userId) {
    try { userId = localStorage.getItem('selectedApplicant'); } catch (e) { userId = null; }
  }

  if (!userId) {
    document.getElementById("applicant-name").textContent = "No applicant selected";
    const content = document.querySelector(".content");
    if (content) {
      content.insertAdjacentHTML("afterbegin",
        '<div style="text-align:center;padding:40px;color:#8A9BB8;">' +
        'No applicant selected. <a href="Lender.html" style="color:#00B4A6;">Return to Pipeline</a>' +
        '</div>'
      );
    }
    return;
  }

  // Fetch applicant display name
  let users = [];
  try {
    // load the static users file directly (works when backend isn't running)
    const usersRes = await fetch('../data/users.json');
    if (usersRes.ok) users = await usersRes.json();
  } catch (e) {
    console.warn("Could not load users list:", e);
  }
  const applicantUser = (users || []).find(u => String(u.email).toLowerCase() === String(userId).toLowerCase());
  document.getElementById("applicant-name").textContent =
    applicantUser ? applicantUser.name : userId;

  // -----------------------------
  // FETCH DATA (load analytics.json and pick latest record for this applicant)
  // -----------------------------
  let analytics = null;
  let assets = [];
  let credit = [];
  let applications = [];
  let transactions = [];

  try {
    const results = await Promise.all([
      fetch('../data/analytics.json').then(r => r.ok ? r.json() : []),
      fetch('../data/assets.json').then(r => r.ok ? r.json() : []),
      fetch('../data/credit.json').then(r => r.ok ? r.json() : []),
      fetch('../data/applications.json').then(r => r.ok ? r.json() : []),
      fetch('../data/transactions.json').then(r => r.ok ? r.json() : [])
    ]);

    const allAnalytics = Array.isArray(results[0]) ? results[0] : [];
    const allAssets = Array.isArray(results[1]) ? results[1] : [];
    const allCredit = Array.isArray(results[2]) ? results[2] : [];
  const allApps = Array.isArray(results[3]) ? results[3] : [];
  const allTransactions = Array.isArray(results[4]) ? results[4] : [];

    const uid = String(userId).toLowerCase();

    // pick the latest analytics entry for this user (analytics.json may contain history)
    const userAn = allAnalytics.filter(a => a && a.user_id && String(a.user_id).toLowerCase() === uid);
    if (userAn.length > 0) {
      analytics = userAn.slice(-1)[0];
    }

  assets = allAssets.filter(a => a && String(a.user_id).toLowerCase() === uid);
  credit = allCredit.filter(c => c && String(c.user_id).toLowerCase() === uid);
  applications = allApps.filter(ap => ap && String(ap.user_id).toLowerCase() === uid);
  transactions = allTransactions.filter(t => t && String(t.user_id).toLowerCase() === uid);

  } catch (e) {
    console.error('Failed to load applicant data files:', e);
    document.querySelector('.score-number').textContent = '—';
    document.querySelector('.score-badge').textContent = 'Error';
    document.getElementById('income-chart').innerHTML =
      '<div style="padding:32px;text-align:center;color:#EF4444;">Failed to load applicant data. Is the server/static host running?</div>';
    return;
  }

  if (!analytics) {
    document.querySelector('.score-number').textContent = '—';
    document.querySelector('.score-badge').textContent = 'No Data';
    document.getElementById('income-chart').innerHTML =
      '<div style="padding:32px;text-align:center;color:#8A9BB8;">No analytics data available for this applicant yet.</div>';
    return;
  }

  const baseGSS = analytics.gss_score || 0;

  // -----------------------------
  // HELPERS
  // -----------------------------
  function avg(arr) {
    if (!arr || arr.length === 0) return 1;
    return arr.reduce((a, b) => a + b, 0) / arr.length;
  }

  const avgIncome = avg(analytics.monthly_income || []);

  // -----------------------------
  // SCORES
  // -----------------------------
  const totalAssets = assets.reduce((s, a) => s + (Number(a.value) || 0), 0);
  const totalCredit = credit.reduce((s, c) => s + (Number(c.amount) || 0), 0);

  const approved = applications
    .filter(a => a.status === "approved")
    .reduce((sum, a) => sum + (Number(a.amount) || 0), 0);

  const rejected = applications
    .filter(a => a.status === "rejected")
    .reduce((sum, a) => sum + (Number(a.amount) || 0), 0);

  let assetScore = Math.min((totalAssets / avgIncome) * 100, 100);
  let creditScore = 100 - Math.min((totalCredit / avgIncome) * 100, 100);

  let applicationScore = 0;
  if (approved + rejected > 0) {
    applicationScore = (approved / (approved + rejected)) * 100;
  }

  // -----------------------------
  // FINAL SCORE
  // -----------------------------
  let finalScore = baseGSS;

  let weightApplication = 0;
  let weightAsset = 0;
  let weightCredit = 0;

  if (approved + rejected > 0) weightApplication = 0.1;
  if (totalAssets > 0) weightAsset = 0.1;
  if (totalCredit > 0) weightCredit = 0.1;

  const weightBase = 1 - weightApplication - weightAsset - weightCredit;

  finalScore = finalScore * weightBase +
    assetScore * weightAsset +
    creditScore * weightCredit +
    applicationScore * weightApplication;

  finalScore = Math.round(finalScore);

  // -----------------------------
  // UPDATE UI
  // -----------------------------
  document.querySelector(".score-number").textContent = finalScore;

  const badge = document.querySelector(".score-badge");

  if (finalScore >= 75) {
    badge.textContent = "Strong";
    badge.className = "score-badge badge-strong";
  } else if (finalScore >= 50) {
    badge.textContent = "Moderate";
    badge.className = "score-badge badge-moderate";
  } else {
    badge.textContent = "Risk";
    badge.className = "score-badge badge-risk";
  }

  // -----------------------------
  // GSS BREAKDOWN BARS
  // -----------------------------
  const gssMetrics = [
    { key: "stability",       barId: "gss-bar-stability",       valId: "gss-val-stability" },
    { key: "growth",          barId: "gss-bar-growth",          valId: "gss-val-growth" },
    { key: "diversification", barId: "gss-bar-diversification", valId: "gss-val-diversification" },
    { key: "income_floor",    barId: "gss-bar-income-floor",    valId: "gss-val-income-floor" }
  ];

  gssMetrics.forEach(({ key, barId, valId }) => {
    const raw = analytics[key];
    if (raw == null) return;
    const pct = Math.round(Math.min(raw * 100, 100));
    document.getElementById(barId).style.width = pct + "%";
    document.getElementById(valId).textContent = pct + "%";
  });

  // -----------------------------
  // COMPONENTS
  // -----------------------------
  window.renderIncomeChart(analytics.monthly_income || []);
  window.renderBreakdownChart(analytics.income_breakdown || {});
  window.renderInsightsBox({ insights: analytics.insights || [] });
  window.renderAssetTracker(assets, credit);

  // -----------------------------
  // EXPORT HELPERS
  // -----------------------------
  function downloadJSON(filename, dataObj) {
    const blob = new Blob([JSON.stringify(dataObj, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  // Export PDF
  document.getElementById("btn-export-pdf").addEventListener("click", async () => {
    const { jsPDF } = window.jspdf;
    const element = document.querySelector(".content");
    const canvas = await html2canvas(element, { scale: 2, useCORS: true });
    const imgData = canvas.toDataURL("image/png");
    const pdf = new jsPDF("p", "mm", "a4");
    const pageWidth = 210;
    const pageHeight = 297;
    const imgWidth = pageWidth;
    const imgHeight = (canvas.height * imgWidth) / canvas.width;
    let position = 0;
    if (imgHeight > pageHeight) {
      let heightLeft = imgHeight;
      while (heightLeft > 0) {
        pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
        if (heightLeft > 0) { pdf.addPage(); position -= pageHeight; }
      }
    } else {
      pdf.addImage(imgData, "PNG", 0, 0, imgWidth, imgHeight);
    }
    pdf.save(`${userId}_profile.pdf`);
  });

  // Export Transactions
  document.getElementById("btn-export-transactions").addEventListener("click", () => {
    const filename = `${(applicantUser && applicantUser.name) ? applicantUser.name.replace(/\s+/g,'_') : userId}_transactions.json`;
    downloadJSON(filename, transactions || []);
  });

  // Export Assets
  document.getElementById("btn-export-assets").addEventListener("click", () => {
    const filename = `${(applicantUser && applicantUser.name) ? applicantUser.name.replace(/\s+/g,'_') : userId}_assets.json`;
    downloadJSON(filename, assets);
  });

  // Export Credit
  document.getElementById("btn-export-credit").addEventListener("click", () => {
    const filename = `${(applicantUser && applicantUser.name) ? applicantUser.name.replace(/\s+/g,'_') : userId}_credit.json`;
    downloadJSON(filename, credit);
  });

})();
