(function () {
  const BANKS = [
    { name: 'RBC',        accent: '#E31837', logo: 'https://www.google.com/s2/favicons?domain=rbc.com&sz=64' },
    { name: 'TD',         accent: '#34A853', logo: 'https://www.google.com/s2/favicons?domain=td.com&sz=64' },
    { name: 'Scotiabank', accent: '#C8102E', logo: 'https://www.google.com/s2/favicons?domain=scotiabank.com&sz=64' },
    { name: 'BMO',        accent: '#0079C1', logo: 'https://www.google.com/s2/favicons?domain=bmo.com&sz=64' },
    { name: 'CIBC',       accent: '#AC0535', logo: 'https://www.google.com/s2/favicons?domain=cibc.com&sz=64' },
    { name: 'Tangerine',  accent: '#FF6B00', logo: 'https://www.google.com/s2/favicons?domain=tangerine.ca&sz=64' },
    { name: 'Desjardins', accent: '#009A44', logo: 'https://www.google.com/s2/favicons?domain=desjardins.com&sz=64' },
    { name: 'Simplii',    accent: '#DA291C', logo: 'https://www.google.com/s2/favicons?domain=simplii.com&sz=64' },
    { name: 'Other',      accent: '#6B7280', logo: null },
  ];

  const CSS = `
    #basis-modal-overlay {
      position: fixed;
      inset: 0;
      background: rgba(0,0,0,0.55);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 9999;
      opacity: 0;
      transition: opacity 0.22s ease;
    }
    #basis-modal-overlay.basis-visible {
      opacity: 1;
    }
    #basis-modal-card {
      background: #fff;
      border-radius: 16px;
      box-shadow: 0 8px 40px rgba(0,0,0,0.22);
      width: 100%;
      max-width: 680px;
      margin: 16px;
      overflow: hidden;
      transform: scale(0.97);
      transition: transform 0.22s ease;
    }
    #basis-modal-overlay.basis-visible #basis-modal-card {
      transform: scale(1);
    }
    #basis-modal-header {
      padding: 28px 28px 20px;
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 12px;
    }
    #basis-modal-header-text h2 {
      margin: 0 0 4px;
      font-size: 1.2rem;
      font-weight: 700;
      color: #111;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
    }
    #basis-modal-header-text p {
      margin: 0;
      font-size: 0.875rem;
      color: #555;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
    }
    #basis-modal-close {
      background: none;
      border: none;
      font-size: 1.4rem;
      line-height: 1;
      color: #666;
      cursor: pointer;
      padding: 4px 8px;
      border-radius: 6px;
      transition: background 0.15s, color 0.15s;
      flex-shrink: 0;
    }
    #basis-modal-close:hover {
      background: #f0f0f0;
      color: #111;
    }
    #basis-modal-search-wrap {
      padding: 0 28px 16px;
      position: relative;
    }
    #basis-modal-search {
      width: 100%;
      box-sizing: border-box;
      padding: 10px 40px 10px 14px;
      border: 1.5px solid #ddd;
      border-radius: 10px;
      font-size: 0.95rem;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      color: #111;
      outline: none;
      transition: border-color 0.15s;
    }
    #basis-modal-search:focus {
      border-color: #00B4A6;
    }
    #basis-modal-search-icon {
      position: absolute;
      right: 42px;
      top: 50%;
      transform: translateY(-50%);
      color: #aaa;
      pointer-events: none;
      font-size: 1rem;
      line-height: 1;
    }
    #basis-modal-grid-wrap {
      background: #F5F5F5;
      padding: 16px 28px 28px;
    }
    #basis-modal-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 12px;
    }
    @media (max-width: 480px) {
      #basis-modal-grid { grid-template-columns: repeat(2, 1fr); }
    }
    .basis-bank-tile {
      background: #fff;
      border: 1.5px solid #e8e8e8;
      border-radius: 12px;
      padding: 16px 12px;
      display: flex;
      align-items: center;
      gap: 12px;
      cursor: pointer;
      transition: box-shadow 0.18s, transform 0.18s, border-color 0.18s, background 0.18s;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      user-select: none;
    }
    .basis-bank-tile:hover {
      box-shadow: 0 4px 16px rgba(0,0,0,0.12);
      transform: translateY(-2px);
    }
    .basis-bank-tile.basis-selected {
      border-color: #00B4A6;
      background: #E6F9F8;
    }
    .basis-bank-badge {
      width: 40px;
      height: 40px;
      border-radius: 10px;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      overflow: hidden;
      background: #f3f4f6;
      border: 1px solid #e5e7eb;
    }
    .basis-bank-badge img {
      width: 28px;
      height: 28px;
      object-fit: contain;
    }
    .basis-bank-badge.basis-badge-fallback {
      font-size: 1rem;
      font-weight: 700;
      color: #fff;
      border: none;
    }
    .basis-bank-name {
      font-size: 0.875rem;
      font-weight: 600;
      color: #111;
    }
    #basis-modal-confirm {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 56px 28px;
      gap: 14px;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
    }
    #basis-modal-confirm-icon {
      width: 64px;
      height: 64px;
      border-radius: 50%;
      background: #E6F9F8;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 2rem;
      color: #00B4A6;
      font-weight: 700;
    }
    #basis-modal-confirm h3 {
      margin: 0;
      font-size: 1.1rem;
      font-weight: 700;
      color: #111;
      text-align: center;
    }
    #basis-modal-confirm p {
      margin: 0;
      font-size: 0.875rem;
      color: #555;
      text-align: center;
    }
  `;

  let searchTimer = null;

  function injectStyles() {
    if (document.getElementById('basis-modal-styles')) return;
    const style = document.createElement('style');
    style.id = 'basis-modal-styles';
    style.textContent = CSS;
    document.head.appendChild(style);
  }

  function buildHeader() {
    const header = document.createElement('div');
    header.id = 'basis-modal-header';

    const headerText = document.createElement('div');
    headerText.id = 'basis-modal-header-text';

    const title = document.createElement('h2');
    title.textContent = 'Connect Your Financial Institution';

    const subtitle = document.createElement('p');
    subtitle.textContent = 'Securely link your bank to verify income via open banking';

    headerText.appendChild(title);
    headerText.appendChild(subtitle);

    const closeBtn = document.createElement('button');
    closeBtn.id = 'basis-modal-close';
    closeBtn.setAttribute('aria-label', 'Close');
    closeBtn.textContent = '\u2715';
    closeBtn.addEventListener('click', () => {
      console.log('Modal closed');
      window.closeConnectModal();
    });

    header.appendChild(headerText);
    header.appendChild(closeBtn);
    return header;
  }

  function buildSearch() {
    const wrap = document.createElement('div');
    wrap.id = 'basis-modal-search-wrap';

    const input = document.createElement('input');
    input.id = 'basis-modal-search';
    input.type = 'text';
    input.placeholder = 'Search your bank...';
    input.autocomplete = 'off';
    input.addEventListener('input', onSearch);

    const icon = document.createElement('span');
    icon.id = 'basis-modal-search-icon';
    // magnifying glass SVG inline
    icon.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>';

    wrap.appendChild(input);
    wrap.appendChild(icon);
    return wrap;
  }

  const OTHER_SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#6B7280" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/><line x1="12" y1="12" x2="12" y2="16"/><line x1="10" y1="14" x2="14" y2="14"/></svg>';

  function buildBadge(bank) {
    const badge = document.createElement('div');
    badge.className = 'basis-bank-badge';

    if (bank.name === 'Other') {
      badge.innerHTML = OTHER_SVG;
      return badge;
    }

    if (bank.logo) {
      const img = document.createElement('img');
      img.src = bank.logo;
      img.alt = bank.name + ' logo';
      img.onerror = () => {
        // fallback to letter badge on load failure
        badge.innerHTML = '';
        badge.classList.add('basis-badge-fallback');
        badge.style.background = bank.accent;
        badge.textContent = bank.name[0];
      };
      badge.appendChild(img);
    } else {
      badge.classList.add('basis-badge-fallback');
      badge.style.background = bank.accent;
      badge.textContent = bank.name[0];
    }

    return badge;
  }

  function renderTiles(grid, banks) {
    grid.innerHTML = '';
    banks.forEach((bank) => {
      const tile = document.createElement('div');
      tile.className = 'basis-bank-tile';
      tile.dataset.bank = bank.name;

      const label = document.createElement('span');
      label.className = 'basis-bank-name';
      label.textContent = bank.name;

      tile.appendChild(buildBadge(bank));
      tile.appendChild(label);
      tile.addEventListener('click', () => onBankSelect(bank.name));
      grid.appendChild(tile);
    });
  }

  function buildGridWrap(banks) {
    const gridWrap = document.createElement('div');
    gridWrap.id = 'basis-modal-grid-wrap';

    const grid = document.createElement('div');
    grid.id = 'basis-modal-grid';
    renderTiles(grid, banks);

    gridWrap.appendChild(grid);
    return gridWrap;
  }

  function buildOverlay() {
    const el = document.createElement('div');
    el.id = 'basis-modal-overlay';

    const card = document.createElement('div');
    card.id = 'basis-modal-card';
    card.appendChild(buildHeader());
    card.appendChild(buildSearch());
    card.appendChild(buildGridWrap(BANKS));

    el.appendChild(card);

    el.addEventListener('click', (e) => {
      if (e.target === el) {
        console.log('Modal closed');
        window.closeConnectModal();
      }
    });

    return el;
  }

  function onSearch(e) {
    clearTimeout(searchTimer);
    const query = e.target.value.trim();
    searchTimer = setTimeout(() => {
      console.log('Searching:', query);
      const filtered = BANKS.filter((b) =>
        b.name.toLowerCase().includes(query.toLowerCase())
      );
      const grid = document.getElementById('basis-modal-grid');
      if (grid) renderTiles(grid, filtered);
    }, 300);
  }

  function onBankSelect(bankName) {
    console.log('Bank selected:', bankName);

    // Highlight selected tile briefly before switching view
    const tiles = document.querySelectorAll('.basis-bank-tile');
    tiles.forEach((t) => t.classList.remove('basis-selected'));
    // Use attribute selector safely
    const chosen = Array.from(tiles).find((t) => t.dataset.bank === bankName);
    if (chosen) chosen.classList.add('basis-selected');

    setTimeout(() => showConfirmView(bankName), 300);
  }

  function showConfirmView(bankName) {
    const card = document.getElementById('basis-modal-card');
    if (!card) return;

    card.innerHTML = '';

    const confirm = document.createElement('div');
    confirm.id = 'basis-modal-confirm';

    const icon = document.createElement('div');
    icon.id = 'basis-modal-confirm-icon';
    icon.textContent = '\u2713';

    const title = document.createElement('h3');
    title.textContent = bankName + ' connected successfully';

    const sub = document.createElement('p');
    sub.textContent = 'Fetching your income data...';

    confirm.appendChild(icon);
    confirm.appendChild(title);
    confirm.appendChild(sub);
    card.appendChild(confirm);

    console.log('Bank connected:', bankName);
    setTimeout(() => window.closeConnectModal(), 2000);
  }

  window.openConnectModal = function () {
    injectStyles();
    if (document.getElementById('basis-modal-overlay')) return;

    const overlay = buildOverlay();
    document.body.appendChild(overlay);

    // Double rAF to ensure paint before transition
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        overlay.classList.add('basis-visible');
      });
    });

    console.log('Connect modal opened');
  };

  window.closeConnectModal = function () {
    const el = document.getElementById('basis-modal-overlay');
    if (!el) return;

    el.classList.remove('basis-visible');
    el.addEventListener('transitionend', () => el.remove(), { once: true });
  };
})();
