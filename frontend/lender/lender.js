(function () {

  var RISK_CLASS = {
    Low:    'risk-low',
    Medium: 'risk-medium',
    High:   'risk-high',
  };

  function fmt(n) {
    return '$' + Number(n).toLocaleString('en-US', { maximumFractionDigits: 0 });
  }

  function diversificationLabel(sourceCount) {
    if (sourceCount >= 3) return 'High';
    if (sourceCount === 2) return 'Medium';
    return 'Low';
  }

  // ── Same score formula as dashboard.js ────────────────────────────────────

  function calcFinalScore(record, assets, credit, applications) {
    var baseGSS = typeof record.gss_score === 'number' ? record.gss_score : 0;
    var income  = Array.isArray(record.monthly_income) ? record.monthly_income : [];
    var avgInc  = income.length ? income.reduce(function (a, b) { return a + b; }, 0) / income.length : 1;

    var totalAssets = assets.reduce(function (s, a) { return s + (Number(a.value) || 0); }, 0);
    var totalCredit = credit.reduce(function (s, c) { return s + (Number(c.amount) || 0); }, 0);

    var approved = applications
      .filter(function (a) { return a.status === 'approved'; })
      .reduce(function (s, a) { return s + (Number(a.amount) || 0); }, 0);
    var rejected = applications
      .filter(function (a) { return a.status === 'rejected'; })
      .reduce(function (s, a) { return s + (Number(a.amount) || 0); }, 0);

    var assetScore       = Math.min((totalAssets / avgInc) * 100, 100);
    var creditScore      = 100 - Math.min((totalCredit / avgInc) * 100, 100);
    var applicationScore = (approved + rejected > 0) ? (approved / (approved + rejected)) * 100 : 0;

    var wApp    = (approved + rejected > 0) ? 0.1 : 0;
    var wAsset  = (totalAssets > 0) ? 0.1 : 0;
    var wCredit = (totalCredit > 0) ? 0.1 : 0;
    var wBase   = 1 - wApp - wAsset - wCredit;

    return Math.round(baseGSS * wBase + assetScore * wAsset + creditScore * wCredit + applicationScore * wApp);
  }

  // ── Build a single table row ───────────────────────────────────────────────

  function buildRow(record, user, assets, credit, applications) {
    var income      = Array.isArray(record.monthly_income) ? record.monthly_income : [];
    var breakdown   = record.income_breakdown && typeof record.income_breakdown === 'object'
      ? record.income_breakdown : {};
    var sourceCount = Object.keys(breakdown).length;
    var avg         = income.length
      ? income.reduce(function (a, b) { return a + b; }, 0) / income.length : 0;
    var floor       = income.length ? Math.min.apply(null, income) : 0;
    var riskLevel   = typeof record.risk_level === 'string' ? record.risk_level : 'Medium';
    var userId      = typeof record.user_id    === 'string' ? record.user_id    : '';
    var name        = (user && typeof user.name  === 'string') ? user.name  : userId;
    var email       = (user && typeof user.email === 'string') ? user.email : userId;

    var finalScore = calcFinalScore(record, assets, credit, applications);

    var tr = document.createElement('tr');
    tr.dataset.name      = name.toLowerCase();
    tr.dataset.email     = email.toLowerCase();
    tr.dataset.riskLevel = riskLevel;

    tr.innerHTML =
      '<td>' +
        '<div class="cell-name">'  + name  + '</div>' +
        '<div class="cell-email">' + email + '</div>' +
      '</td>' +
      '<td><span class="gss-num">' + finalScore + '</span></td>' +
      '<td><span class="risk-badge ' + (RISK_CLASS[riskLevel] || 'risk-medium') + '">' + riskLevel + '</span></td>' +
      '<td>' + fmt(avg)   + '</td>' +
      '<td>' + fmt(floor) + '</td>' +
      '<td>' + diversificationLabel(sourceCount) + '</td>' +
      '<td>' + sourceCount + '</td>' +
      '<td>' +
        '<a class="action-btn" href="applicant.html?id=' + encodeURIComponent(userId) + '">' +
          'View Report &rarr;' +
        '</a>' +
      '</td>';

    return tr;
  }

  // ── Render aggregate header counts ────────────────────────────────────────

  function renderAggregates(records) {
    var counts = { total: records.length, Low: 0, Medium: 0, High: 0 };
    records.forEach(function (r) {
      var level = r.risk_level;
      if (counts[level] !== undefined) counts[level]++;
    });
    document.getElementById('agg-total').textContent  = counts.total;
    document.getElementById('agg-low').textContent    = counts.Low;
    document.getElementById('agg-medium').textContent = counts.Medium;
    document.getElementById('agg-high').textContent   = counts.High;
  }

  // ── Filter + search ───────────────────────────────────────────────────────

  function applyFilters() {
    var query     = document.getElementById('search-input').value.trim().toLowerCase();
    var riskValue = document.getElementById('risk-filter').value;
    var rows      = document.querySelectorAll('#pipeline-tbody tr');
    var visible   = 0;

    rows.forEach(function (row) {
      if (row.classList.contains('table-empty-row')) {
        row.parentNode.removeChild(row);
        return;
      }
      var matchesSearch = !query ||
        row.dataset.name.includes(query) ||
        row.dataset.email.includes(query);
      var matchesRisk = !riskValue || row.dataset.riskLevel === riskValue;

      if (matchesSearch && matchesRisk) {
        row.style.display = '';
        visible++;
      } else {
        row.style.display = 'none';
      }
    });

    var tbody = document.getElementById('pipeline-tbody');
    var existingEmpty = tbody.querySelector('.table-empty-row');
    if (existingEmpty) tbody.removeChild(existingEmpty);

    if (visible === 0) {
      var emptyRow = document.createElement('tr');
      emptyRow.className = 'table-empty-row';
      emptyRow.innerHTML = '<td colspan="8" class="table-empty">No applicants match your search.</td>';
      tbody.appendChild(emptyRow);
    }
  }

  // ── Init ──────────────────────────────────────────────────────────────────

  function init() {
    document.getElementById('report-date').textContent =
      'Generated ' + new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

    // load analytics, users, shared relationships, assets, credit, applications
    Promise.all([
      fetch('../data/analytics.json').then(function (r) { return r.json(); }),
      fetch('../data/users.json').then(function (r) { return r.json(); }),
      fetch('../data/shared.json').then(function (r) { return r.json(); }),
      fetch('../data/assets.json').then(function (r) { return r.json(); }),
      fetch('../data/credit.json').then(function (r) { return r.json(); }),
      fetch('../data/applications.json').then(function (r) { return r.json(); })
    ])
      .then(function (results) {
        var analytics    = Array.isArray(results[0]) ? results[0] : [];
        var users        = Array.isArray(results[1]) ? results[1] : [];
        var shared       = Array.isArray(results[2]) ? results[2] : [];
        var allAssets    = Array.isArray(results[3]) ? results[3] : [];
        var allCredit    = Array.isArray(results[4]) ? results[4] : [];
        var allApps      = Array.isArray(results[5]) ? results[5] : [];

        // determine current lender from localStorage (normalize)
        var current = null;
        try { current = JSON.parse(localStorage.getItem('currentUser')); } catch (e) { current = null; }
        var lenderEmail = current && typeof current.email === 'string' ? current.email.toLowerCase() : null;

        // build set of user_ids who have shared with this lender
        var allowed = null;
        if (lenderEmail) {
          allowed = {};
          shared.forEach(function (s) {
            if (!s || !s.lender_id) return;
            if (String(s.lender_id).toLowerCase() === lenderEmail && s.user_id) {
              allowed[String(s.user_id).toLowerCase()] = true;
            }
          });
        }

        var userMap = {};
        users.forEach(function (u) {
          if (u && typeof u.email === 'string') {
            userMap[String(u.email).toLowerCase()] = u;
          }
        });

        // Filter analytics to only those applicants who shared with this lender (if lender present)
        var filteredAnalytics = analytics;
        if (allowed !== null) {
          filteredAnalytics = analytics.filter(function (rec) {
            return rec && rec.user_id && allowed[String(rec.user_id).toLowerCase()];
          });
        }

        // Keep only the latest analytics record per user (same as dashboard's .slice(-1)[0])
        var latestByUser = {};
        filteredAnalytics.forEach(function (rec) {
          var uid = rec.user_id ? String(rec.user_id).toLowerCase() : '';
          if (!uid) return;
          latestByUser[uid] = rec; // later entries overwrite earlier ones
        });
        var shownAnalytics = Object.values(latestByUser);

        renderAggregates(shownAnalytics);

        var tbody = document.getElementById('pipeline-tbody');
        if (shownAnalytics.length === 0) {
          var emptyRow = document.createElement('tr');
          emptyRow.className = 'table-empty-row';
          emptyRow.innerHTML = '<td colspan="8" class="table-empty">No applicants in pipeline.</td>';
          tbody.appendChild(emptyRow);
          return;
        }

        shownAnalytics.forEach(function (record) {
          var uid  = record.user_id ? String(record.user_id).toLowerCase() : '';
          var user = uid ? userMap[uid] : null;
          var assets = allAssets.filter(function (a) { return String(a.user_id).toLowerCase() === uid; });
          var credit = allCredit.filter(function (c) { return String(c.user_id).toLowerCase() === uid; });
          var apps   = allApps.filter(function (a) { return String(a.user_id).toLowerCase() === uid; });
          tbody.appendChild(buildRow(record, user, assets, credit, apps));
        });

        // ensure clicks on "View Report" remember the selected applicant (fallback when query param missing)
        tbody.addEventListener('click', function (ev) {
          var anchor = ev.target.closest && ev.target.closest('.action-btn');
          if (!anchor) return;
          var href = anchor.getAttribute('href') || '';
          var m = href.match(/[?&]id=([^&]+)/);
          if (m && m[1]) {
            try { localStorage.setItem('selectedApplicant', decodeURIComponent(m[1])); } catch (e) { /* ignore */ }
          }
        });

        document.getElementById('search-input').addEventListener('input', applyFilters);
        document.getElementById('risk-filter').addEventListener('change', applyFilters);
      })
      .catch(function (err) {
        console.error('Failed to load pipeline data:', err);
      });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
}());
