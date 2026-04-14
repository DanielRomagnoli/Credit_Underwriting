(async function () {
  'use strict';

  // -----------------------------
  // USER
  // -----------------------------
  const user = JSON.parse(localStorage.getItem("currentUser"));
  // normalize user id to match server-side stored user_id (lowercase + trimmed)
  const userId = user?.email?.trim()?.toLowerCase();

  if (!userId) {
    alert("User not logged in");
    return;
  }

  document.getElementById("user-name").textContent = user.name || "User";
  document.getElementById("role-badge").textContent = user.role || "User";

  // -----------------------------
  // FETCH DATA
  // -----------------------------
  // encode the user id (email) for safe URL usage
  const res = await fetch(`http://localhost:3001/user-data/${encodeURIComponent(userId)}`);
  const data = await res.json();

  const analytics = data.analytics;
  if (!analytics) return;

  const assets = (data.assets || []).filter(a => a.user_id === userId);
  const credit = (data.credit || []).filter(c => c.user_id === userId);
  const applications = data.applications || [];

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
  let creditScore = 100 - Math.min((totalCredit / avgIncome) * 100,100);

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
  // MODAL SYSTEM
  // -----------------------------
  const modal = document.getElementById("modal");
  const body = document.getElementById("modal-body");
  const title = document.getElementById("modal-title");
  const submit = document.getElementById("modal-submit");

  function closeModal() {
    modal.classList.add("hidden");
  }

  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeModal();
  });

  async function openModal(type) {
    modal.classList.remove("hidden");

    if (type === "assets") {
      title.textContent = "Add Asset";
      body.innerHTML = `
        <input id="asset-type" placeholder="Type" />
        <input id="asset-value" placeholder="Value" />
        <input id="asset-desc" placeholder="Description" />
      `;
    }

    if (type === "credit") {
      title.textContent = "Add Credit";
      body.innerHTML = `
        <select id="credit-type">
          <option>Revolving</option>
          <option>Installment</option>
          <option>Open</option>
        </select>
        <input id="credit-amount" placeholder="Amount" />
      `;
    }

    if (type === "applications") {
      title.textContent = "Applications";
      body.innerHTML = `
        <input id="approved" placeholder="Approved amount" />
        <input id="rejected" placeholder="Rejected amount" />
      `;
    }

    if (type === "lender") {
      title.textContent = "Select Lender";

      const usersRes = await fetch("http://localhost:3001/users");
      const users = await usersRes.json();

      // show only users with role 'business_lender'
      const lenders = (users || []).filter(u => u.role === "business_lender");

      if (lenders.length === 0) {
        body.innerHTML = `<div class="muted">No business lenders available</div>`;
      } else {
        body.innerHTML = lenders.map(u => `
          <div class="user-select" data-id="${u.email}">
            ${u.name} (${u.email})
          </div>
        `).join("");

        document.querySelectorAll(".user-select").forEach(el => {
          el.onclick = () => {
            document.querySelectorAll(".user-select").forEach(e => e.classList.remove("selected"));
            el.classList.add("selected");
          };
        });
      }
    }

    submit.onclick = () => handleSubmit(type);
  }

  async function handleSubmit(type) {

    if (type === "assets") {
      await fetch("http://localhost:3001/add-asset", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({
          user_id: userId,
          type: document.getElementById("asset-type").value,
          value: Number(document.getElementById("asset-value").value),
          description: document.getElementById("asset-desc").value
        })
      });
    }

    if (type === "credit") {
      await fetch("http://localhost:3001/add-credit", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({
          user_id: userId,
          type: document.getElementById("credit-type").value,
          amount: Number(document.getElementById("credit-amount").value)
        })
      });
    }

    if (type === "applications") {
      await fetch("http://localhost:3001/add-application", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({
          user_id: userId,
          status: "approved",
          amount: Number(document.getElementById("approved").value)
        })
      });

      await fetch("http://localhost:3001/add-application", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({
          user_id: userId,
          status: "rejected",
          amount: Number(document.getElementById("rejected").value)
        })
      });
    }

    if (type === "lender") {
      const selected = document.querySelector(".user-select.selected");

      if (!selected) {
        alert("Select a user");
        return;
      }

      await fetch("http://localhost:3001/share-user", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({
          lender_id: selected.dataset.id,
          user_id: userId
        })
      });
    }

    closeModal();
    location.reload();
  }
 // PDF Export
  document.getElementById("btn-export").addEventListener("click", async () => {

    const { jsPDF } = window.jspdf;

    const element = document.querySelector(".content"); // whole dashboard

    // Capture dashboard as image
    const canvas = await html2canvas(element, {
      scale: 2, // 🔥 higher quality
      useCORS: true
    });

    const imgData = canvas.toDataURL("image/png");

    const pdf = new jsPDF("p", "mm", "a4");

    const pageWidth = 210;
    const pageHeight = 297;

    const imgWidth = pageWidth;
    const imgHeight = (canvas.height * imgWidth) / canvas.width;

    let position = 0;

    // Multi-page support 🔥
    if (imgHeight > pageHeight) {

      let heightLeft = imgHeight;

      while (heightLeft > 0) {
        pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;

        if (heightLeft > 0) {
          pdf.addPage();
          position -= pageHeight;
        }
      }

    } else {
      pdf.addImage(imgData, "PNG", 0, 0, imgWidth, imgHeight);
    }

    pdf.save("Basis_Dashboard.pdf");
  });
  // -----------------------------
  // NAV EVENTS
  // -----------------------------
  document.getElementById("nav-assets").onclick = () => openModal("assets");
  document.getElementById("nav-credit").onclick = () => openModal("credit");
  document.getElementById("nav-applications").onclick = () => openModal("applications");

  document.querySelector('[data-link="Lender Share"]')
    .addEventListener("click", () => openModal("lender"));

})();