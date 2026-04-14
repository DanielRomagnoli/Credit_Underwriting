(function () {
  // Inject styles once
  if (!document.getElementById('insights-box-styles')) {
    const style = document.createElement('style');
    style.id = 'insights-box-styles';
    style.textContent = `
      .insights-box {
        font-family: 'DM Sans', system-ui, sans-serif;
        background: transparent;
        border-radius: 12px;
        padding: 0;
        width: 100%;
        box-sizing: border-box;
      }
      .insights-box__title {
        color: #1A1A2E;
        font-size: 1.25rem;
        font-weight: 700;
        margin: 0 0 4px 0;
      }
      .insights-box__subtitle {
        color: #546E7A;
        font-size: 0.875rem;
        margin: 0 0 20px 0;
      }
      .insights-box__list {
        display: flex;
        flex-direction: row;
        gap: 12px;
        overflow-x: auto;
        padding-bottom: 6px;
        scrollbar-width: thin;
        scrollbar-color: #E0E0E0 transparent;
      }
      .insights-box__list::-webkit-scrollbar {
        height: 4px;
      }
      .insights-box__list::-webkit-scrollbar-track {
        background: transparent;
      }
      .insights-box__list::-webkit-scrollbar-thumb {
        background: #E0E0E0;
        border-radius: 2px;
      }
      .insight-card {
        display: flex;
        flex-direction: column;
        background: #F5F5F5;
        border: 1px solid #E0E0E0;
        border-radius: 8px;
        overflow: hidden;
        flex: 0 0 220px;
        min-height: 120px;
        opacity: 0;
        transform: translateX(-20px);
        animation: insightSlideIn 0.35s ease forwards;
      }
      .insight-card__accent {
        height: 4px;
        width: 100%;
        flex-shrink: 0;
      }
      .insight-card__icon {
        font-size: 1.3rem;
        padding: 14px 16px 6px;
        flex-shrink: 0;
      }
      .insight-card__text {
        color: #1A1A2E;
        font-size: 0.875rem;
        line-height: 1.5;
        padding: 0 16px 16px;
        flex: 1;
      }
      @keyframes insightSlideIn {
        to {
          opacity: 1;
          transform: translateX(0);
        }
      }
    `;
    document.head.appendChild(style);
  }

  const TYPES = {
    warning: { icon: '⚠', colour: '#F59E0B', label: 'warning' },
    tip:     { icon: '💡', colour: '#3B82F6', label: 'tip' },
    positive:{ icon: '✓',  colour: '#00B4A6', label: 'positive' },
    info:    { icon: 'ℹ',  colour: '#64748B', label: 'info' },
  };

  const WARNING_KEYWORDS  = ['volatility', 'risk', 'gap', 'missing', 'low'];
  const TIP_KEYWORDS      = ['improve', 'diversif', 'could', 'consider'];
  const POSITIVE_KEYWORDS = ['growth', 'increas', 'strong', 'consistent'];

  function classifyInsight(text) {
    const lower = text.toLowerCase();
    if (WARNING_KEYWORDS.some(k => lower.includes(k)))  return TYPES.warning;
    if (TIP_KEYWORDS.some(k => lower.includes(k)))      return TYPES.tip;
    if (POSITIVE_KEYWORDS.some(k => lower.includes(k))) return TYPES.positive;
    return TYPES.info;
  }

  function renderInsightsBox(data) {
    // TODO: Replace with API call to backend — mockData used for now
    const container = document.getElementById('insights-box');
    if (!container) {
      console.warn('InsightsBox: #insights-box element not found in DOM');
      return;
    }

    let insights = (data && data.insights);
    if (!Array.isArray(insights)) {
      console.warn('Missing field: insights — using fallback []');
      insights = [];
    }

    console.log('InsightsBox rendered:', insights.length, 'insights');

    // Clear previous render
    container.innerHTML = '';

    const box = document.createElement('div');
    box.className = 'insights-box';

    // Header
    const title = document.createElement('h2');
    title.className = 'insights-box__title';
    title.textContent = 'Basis Insights';

    const subtitle = document.createElement('p');
    subtitle.className = 'insights-box__subtitle';
    subtitle.textContent = 'Personalised observations based on your income data';

    box.appendChild(title);
    box.appendChild(subtitle);

    const list = document.createElement('div');
    list.className = 'insights-box__list';

    if (insights.length === 0) {
      console.warn('Insights array is empty — showing empty state');
      list.appendChild(buildCard('No insights available at this time.', TYPES.info, 0));
    } else {
      insights.forEach((text, i) => {
        const type = classifyInsight(text);
        console.log(`Insight ${i}:`, { text, type: type.label, colour: type.colour });
        list.appendChild(buildCard(text, type, i));
      });
    }

    box.appendChild(list);
    container.appendChild(box);
  }

  function buildCard(text, type, index) {
    const card = document.createElement('div');
    card.className = 'insight-card';
    card.style.animationDelay = `${index * 120}ms`;

    const accent = document.createElement('div');
    accent.className = 'insight-card__accent';
    accent.style.background = type.colour;

    const icon = document.createElement('div');
    icon.className = 'insight-card__icon';
    icon.textContent = type.icon;
    icon.style.color = type.colour;

    const textEl = document.createElement('div');
    textEl.className = 'insight-card__text';
    textEl.textContent = text;

    card.appendChild(accent);  // top bar
    card.appendChild(icon);
    card.appendChild(textEl);
    return card;
  }

  // Attach to global scope
  window.renderInsightsBox = renderInsightsBox;

  // Auto-render on load — only if mockData is available (user dashboard uses this)
  document.addEventListener('DOMContentLoaded', function () {
    if (typeof mockData !== 'undefined') {
      console.log('InsightsBox loaded. Count:', mockData.insights.length);
      renderInsightsBox(mockData);
    }
  });
})();
