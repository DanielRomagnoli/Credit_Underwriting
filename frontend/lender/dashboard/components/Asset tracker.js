(function () {
  // ─── Inject styles ────────────────────────────────────────────────────────

  const STYLE = `
    .asset-tracker-wrapper {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
      margin-top: 14px;
    }

    @media (max-width: 768px) {
      .asset-tracker-wrapper {
        grid-template-columns: 1fr;
      }
    }

    .asset-tracker-subsection-title {
      font-size: 10px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.1em;
      color: var(--text-secondary);
      margin-bottom: 8px;
    }

    .asset-tracker-row {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      gap: 8px;
      padding: 5px 0;
      border-bottom: 1px solid var(--navy-light);
    }

    .asset-tracker-row:last-child {
      border-bottom: none;
    }

    .asset-tracker-name {
      font-size: 12px;
      font-weight: 400;
      color: var(--text-secondary);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      max-width: 120px;
    }

    .asset-tracker-value {
      font-size: 12px;
      font-weight: 600;
      white-space: nowrap;
      flex-shrink: 0;
    }

    .asset-tracker-value.positive {
      color: var(--green);
    }

    .asset-tracker-value.negative {
      color: var(--red);
    }

    .asset-tracker-empty {
      font-size: 12px;
      color: var(--text-secondary);
      padding: 6px 0;
    }
  `;

  if (!document.getElementById('asset-tracker-styles')) {
    const styleEl = document.createElement('style');
    styleEl.id = 'asset-tracker-styles';
    styleEl.textContent = STYLE;
    document.head.appendChild(styleEl);
  }

  // ─── Helpers ──────────────────────────────────────────────────────────────

  function formatCurrency(val) {
    const num = Number(val);
    if (isNaN(num)) return '—';
    return '$' + num.toLocaleString('en-CA', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
  }

  // ─── Build DOM ────────────────────────────────────────────────────────────

  function buildTopAssets(assets) {
    const col = document.createElement('div');

    const title = document.createElement('div');
    title.className = 'asset-tracker-subsection-title';
    title.textContent = 'Top Assets';
    col.appendChild(title);

    const sorted = Array.isArray(assets)
      ? assets
          .filter(function (a) { return a && (Number(a.value) || 0) > 0; })
          .slice()
          .sort(function (a, b) { return (Number(b.value) || 0) - (Number(a.value) || 0); })
          .slice(0, 3)
      : [];

    if (sorted.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'asset-tracker-empty';
      empty.textContent = '—';
      col.appendChild(empty);
      return col;
    }

    sorted.forEach(function (asset) {
      const row = document.createElement('div');
      row.className = 'asset-tracker-row';

      const name = document.createElement('span');
      name.className = 'asset-tracker-name';
      name.textContent = asset.description || asset.type || '—';

      const val = document.createElement('span');
      val.className = 'asset-tracker-value positive';
      val.textContent = formatCurrency(asset.value);

      row.appendChild(name);
      row.appendChild(val);
      col.appendChild(row);
    });

    return col;
  }

  function buildTopCredit(credit) {
    const col = document.createElement('div');

    const title = document.createElement('div');
    title.className = 'asset-tracker-subsection-title';
    title.textContent = 'Credit Lines';
    col.appendChild(title);

    const sorted = Array.isArray(credit)
      ? credit
          .filter(function (c) { return c && (Number(c.amount) || Number(c.balance) || 0) > 0; })
          .slice()
          .sort(function (a, b) {
            return (Number(b.amount) || Number(b.balance) || 0) - (Number(a.amount) || Number(a.balance) || 0);
          })
          .slice(0, 3)
      : [];

    if (sorted.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'asset-tracker-empty';
      empty.textContent = '—';
      col.appendChild(empty);
      return col;
    }

    sorted.forEach(function (line) {
      const balance = Number(line.amount) || Number(line.balance) || 0;

      const row = document.createElement('div');
      row.className = 'asset-tracker-row';

      const name = document.createElement('span');
      name.className = 'asset-tracker-name';
      name.textContent = line.institution || line.name || line.type || '—';

      const val = document.createElement('span');
      val.className = 'asset-tracker-value negative';
      val.textContent = formatCurrency(balance);

      row.appendChild(name);
      row.appendChild(val);
      col.appendChild(row);
    });

    return col;
  }

  // ─── Render function ──────────────────────────────────────────────────────

  window.renderAssetTracker = function renderAssetTracker(assets, credit) {
    const mount = document.getElementById('asset-tracker-mount');
    if (!mount) {
      console.error('AssetTracker: no #asset-tracker-mount element found.');
      return;
    }

    mount.innerHTML = '';

    const wrapper = document.createElement('div');
    wrapper.className = 'asset-tracker-wrapper';

    wrapper.appendChild(buildTopAssets(assets));
    wrapper.appendChild(buildTopCredit(credit));

    mount.appendChild(wrapper);
  };

  // ─── Init ─────────────────────────────────────────────────────────────────

  function init() {
    const mount = document.getElementById('asset-tracker-mount');
    if (!mount) return;
    // Render empty placeholders until dashboard.js calls renderAssetTracker with real data
    window.renderAssetTracker([], []);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
