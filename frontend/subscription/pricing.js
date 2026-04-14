const PLANS = {
  gigWorker: [
    {
      name: "Free",
      title: "Basic Income Snapshot",
      price: "$0",
      period: "forever",
      features: [
        "1 income report per month",
        "Manual upload only",
        "Basic stability score",
      ],
      recommended: false,
    },
    {
      name: "Pro",
      title: "Full Income Identity",
      price: "$9.99",
      period: "per month",
      features: [
        "Unlimited income reports",
        "Open banking sync",
        "Full GSS score",
        "Lender-ready PDF export",
      ],
      recommended: true,
    },
  ],
  business: [
    {
      name: "Starter",
      title: "Lender Essentials",
      price: "$49",
      period: "per month",
      features: [
        "Up to 10 verifications/month",
        "Underwriting dashboard",
        "API access",
      ],
      recommended: false,
    },
    {
      name: "Growth",
      title: "Scale Underwriting",
      price: "$199",
      period: "per month",
      features: [
        "Unlimited verifications",
        "Batch processing",
        "Priority support",
        "Custom branding",
      ],
      recommended: true,
    },
  ],
};

const REDIRECT_TARGETS = {
  gigWorker: "/frontend/dashboard/worker.html",
  business: "/frontend/dashboard/lender.html",
};

const VALID_ROLES = new Set(Object.keys(PLANS));

function getRole() {
  const params = new URLSearchParams(window.location.search);
  const role = params.get("role");

  if (!role || !VALID_ROLES.has(role)) {
    console.warn("Pricing page: missing or invalid role param. Defaulting to gigWorker.");
    return "gigWorker";
  }

  return role;
}

function buildPlanCard(plan, role) {
  const card = document.createElement("div");
  card.className = "plan-card" + (plan.recommended ? " recommended" : "");

  if (plan.recommended) {
    const badge = document.createElement("div");
    badge.className = "badge";
    badge.textContent = "Most Popular";
    card.appendChild(badge);
  }

  const planName = document.createElement("div");
  planName.className = "plan-name";
  planName.textContent = plan.name;

  const planTitle = document.createElement("div");
  planTitle.className = "plan-title";
  planTitle.textContent = plan.title;

  const planPrice = document.createElement("div");
  planPrice.className = "plan-price";
  planPrice.textContent = plan.price;

  const planPeriod = document.createElement("div");
  planPeriod.className = "plan-period";
  planPeriod.textContent = plan.period;

  const divider = document.createElement("hr");
  divider.className = "divider";

  const featureList = document.createElement("ul");
  featureList.className = "feature-list";

  for (const feature of plan.features) {
    const li = document.createElement("li");
    li.textContent = feature;
    featureList.appendChild(li);
  }

  const btn = document.createElement("button");
  btn.className = "select-btn";
  btn.textContent = "Select Plan";
  btn.addEventListener("click", () => handleSelectPlan(plan.name, role));

  card.appendChild(planName);
  card.appendChild(planTitle);
  card.appendChild(planPrice);
  card.appendChild(planPeriod);
  card.appendChild(divider);
  card.appendChild(featureList);
  card.appendChild(btn);

  return card;
}

function handleSelectPlan(planName, role) {
  console.log("Plan selected:", { plan: planName, role });

  localStorage.setItem("selectedPlan", planName);
  localStorage.setItem("userRole", role);

  const isFree = planName.toLowerCase().includes("free");

  if (isFree) {
    redirectToApp(role);
  } else {
    showPaymentModal(role);
  }
}

function redirectToApp(role) {
  if (role === "gigWorker") {
    window.location.href = "/frontend/landing/landing.html";
  } else {
    window.location.href = "/frontend/lender/lender.html";
  }
}

function renderPlans(role) {
  const grid = document.getElementById("plans-grid");
  const plans = PLANS[role];

  for (const plan of plans) {
    grid.appendChild(buildPlanCard(plan, role));
  }
}

function init() {
  const role = getRole();
  console.log("Pricing page loaded. Role:", role);
  renderPlans(role);
}

init();

function showPaymentModal(role) {
  const modal = document.getElementById("payment-modal");

  // 🔒 Ensure it starts hidden properly then show
  modal.classList.remove("hidden");

  const closeBtn = document.getElementById("close-modal");
  const payBtn = document.getElementById("pay-btn");

  // 🧹 Remove previous handlers (prevents stacking clicks)
  closeBtn.onclick = null;
  payBtn.onclick = null;

  // ❌ Close modal
  closeBtn.onclick = () => {
    modal.classList.add("hidden");
  };

  // 💳 Handle payment
  payBtn.onclick = () => {
    const name = document.getElementById("card-name").value.trim();
    const number = document.getElementById("card-number").value.trim();
    const expiry = document.getElementById("card-expiry").value.trim();
    const cvv = document.getElementById("card-cvv").value.trim();

    if (!name || !number || !expiry || !cvv) {
      alert("Please fill in all fields");
      return;
    }

    if (number.length < 12) {
      alert("Invalid card number");
      return;
    }

    console.log("Payment info:", { name, number, expiry, cvv });

    // ✅ Clear inputs after payment
    document.getElementById("card-name").value = "";
    document.getElementById("card-number").value = "";
    document.getElementById("card-expiry").value = "";
    document.getElementById("card-cvv").value = "";

    // 🔒 Hide modal
    modal.classList.add("hidden");

    alert("Payment successful!");

    redirectToApp(role);
  };
}