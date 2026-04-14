(function () {
  // ─── Inject styles ────────────────────────────────────────────────────────

  const STYLE = `
    @import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display&family=Inter:wght@400;600;700&display=swap');

    .scorecard-wrapper {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 12px;
      font-family: 'Inter', sans-serif;
      width: clamp(300px, 90vw, 480px);
      margin: 0 auto;
    }

    .scorecard-title {
      font-size: 1.1rem;
      font-weight: 700;
      color: #E2E8F0;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      margin-bottom: 8px;
      text-align: center;
    }

    .scorecard-dial-container {
      position: relative;
      width: 100%;
      max-width: 320px;
    }

    .scorecard-dial-container svg {
      width: 100%;
      height: auto;
      overflow: visible;
    }

    .scorecard-number {
      font-family: 'DM Serif Display', serif;
      font-size: 64px;
      fill: #F8FAFC;
      dominant-baseline: middle;
      text-anchor: middle;
    }

    .scorecard-number-label {
      font-family: 'Inter', sans-serif;
      font-size: 14px;
      fill: #94A3B8;
      dominant-baseline: middle;
      text-anchor: middle;
      font-weight: 600;
      letter-spacing: 0.1em;
      text-transform: uppercase;
    }

    .scorecard-badge {
      display: inline-block;
      padding: 8px 28px;
      border-radius: 999px;
      font-size: 0.95rem;
      font-weight: 700;
      color: #0A1628;
      letter-spacing: 0.04em;
      margin-top: 24px;
    }

    .scorecard-subtext {
      font-size: 0.78rem;
      color: #64748B;
      text-align: center;
      margin-top: 20px;
    }

    .scorecard-scale {
      font-size: 0.72rem;
      color: #475569;
      letter-spacing: 0.05em;
      text-align: center;
    }
  `;

  if (!document.getElementById('scorecard-styles')) {
    const styleEl = document.createElement('style');
    styleEl.id = 'scorecard-styles';
    styleEl.textContent = STYLE;
    document.head.appendChild(styleEl);
  }

  // ─── Constants ────────────────────────────────────────────────────────────

  const RISK_COLOURS = {
    Low:    '#00B4A6',
    Medium: '#F59E0B',
    High:   '#EF4444',
  };

  const FALLBACK_SCORE     = 0;
  const FALLBACK_RISK      = 'Medium';
  const ARC_RADIUS         = 90;
  const ARC_STROKE_WIDTH   = 18;
  const ANIM_DURATION_MS   = 1000;

  // SVG viewBox centres at (160, 160); arc sits in upper semicircle + sides
  // We use a 240° arc (−120° to +120° from bottom, or start at 210° end at −30°)
  const START_ANGLE_DEG = 210; // degrees, clockwise from 3 o'clock
  const SWEEP_DEG       = 240; // total arc span in degrees

  function degToRad(deg) {
    return (deg * Math.PI) / 180;
  }

  function polarToCartesian(cx, cy, r, angleDeg) {
    const rad = degToRad(angleDeg);
    return {
      x: cx + r * Math.cos(rad),
      y: cy + r * Math.sin(rad),
    };
  }

  /**
   * Build an SVG arc path.
   * angleDeg is measured clockwise from 3 o'clock (standard SVG/math convention).
   */
  function arcPath(cx, cy, r, startDeg, endDeg) {
    const start    = polarToCartesian(cx, cy, r, startDeg);
    const end      = polarToCartesian(cx, cy, r, endDeg);
    const largeArc = Math.abs(endDeg - startDeg) > 180 ? 1 : 0;
    return [
      `M ${start.x} ${start.y}`,
      `A ${r} ${r} 0 ${largeArc} 1 ${end.x} ${end.y}`,
    ].join(' ');
  }

  // ─── Animation state ─────────────────────────────────────────────────────

  let _animFrame = null;

  function animateDial(arcEl, textEl, targetScore, colour) {
    if (_animFrame) cancelAnimationFrame(_animFrame);

    const start     = performance.now();
    const CX        = 160;
    const CY        = 120;
    const startDeg  = START_ANGLE_DEG;       // 210°
    const totalSweep = SWEEP_DEG;            // 240°

    function step(now) {
      const elapsed  = now - start;
      const progress = Math.min(elapsed / ANIM_DURATION_MS, 1);
      // ease-out cubic
      const eased    = 1 - Math.pow(1 - progress, 3);

      const currentScore = Math.round(eased * targetScore);
      const sweepFraction = (currentScore / 100) * totalSweep;
      const endDeg = startDeg + sweepFraction;

      if (sweepFraction > 0.01) {
        arcEl.setAttribute('d', arcPath(CX, CY, ARC_RADIUS, startDeg, endDeg));
        arcEl.setAttribute('stroke', colour);
      } else {
        arcEl.setAttribute('d', '');
      }

      textEl.textContent = currentScore;

      if (progress < 1) {
        _animFrame = requestAnimationFrame(step);
      }
    }

    _animFrame = requestAnimationFrame(step);
  }

  // ─── Build DOM (once) ────────────────────────────────────────────────────

  let _arcFill     = null;
  let _scoreText   = null;
  let _badge       = null;

  function buildScorecard(mountEl) {
    const CX  = 160;
    const CY  = 120;  // arc centre moved up — bottom endpoints land ~y=165, leaving clear space
    const R   = ARC_RADIUS;
    const SW  = ARC_STROKE_WIDTH;

    // Track arc (full 240°)
    const trackEnd  = START_ANGLE_DEG + SWEEP_DEG;
    const trackPath = arcPath(CX, CY, R, START_ANGLE_DEG, trackEnd);

    const wrapper = document.createElement('div');
    wrapper.className = 'scorecard-wrapper';

    wrapper.innerHTML = `
      <div class="scorecard-title">Gig Stability Score</div>

      <div class="scorecard-dial-container">
        <svg viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg">
          <!-- Track -->
          <path
            class="scorecard-arc-track"
            d="${trackPath}"
            fill="none"
            stroke="#1E293B"
            stroke-width="${SW}"
            stroke-linecap="round"
          />
          <!-- Filled arc (animated) -->
          <path
            class="scorecard-arc-fill"
            d=""
            fill="none"
            stroke="#F59E0B"
            stroke-width="${SW}"
            stroke-linecap="round"
          />
          <!-- Score number -->
          <text class="scorecard-number" x="${CX}" y="${CY + 10}" id="scorecard-number">0</text>
          <text class="scorecard-number-label" x="${CX}" y="${CY + 56}">/ 100</text>
        </svg>
      </div>

      <span class="scorecard-badge" id="scorecard-badge">Medium</span>
      <div class="scorecard-subtext">Based on verified income data</div>
    `;

    mountEl.appendChild(wrapper);

    _arcFill   = wrapper.querySelector('.scorecard-arc-fill');
    _scoreText = wrapper.querySelector('#scorecard-number');
    _badge     = wrapper.querySelector('#scorecard-badge');
  }

  // ─── Render function ──────────────────────────────────────────────────────

  // TODO: Replace with API call to backend — mockData used for now
  window.renderScorecard = function renderScorecard(data) {
    // Validate fields
    let gss_score = data && typeof data.gss_score === 'number' ? data.gss_score : null;
    let risk_level = data && typeof data.risk_level === 'string' ? data.risk_level : null;

    if (gss_score === null) {
      console.warn('Missing field: gss_score — using fallback value');
      gss_score = FALLBACK_SCORE;
    }
    if (risk_level === null) {
      console.warn('Missing field: risk_level — using fallback value');
      risk_level = FALLBACK_RISK;
    }

    // Clamp score to [0, 100]
    gss_score = Math.max(0, Math.min(100, gss_score));

    const colour = RISK_COLOURS[risk_level] || RISK_COLOURS[FALLBACK_RISK];

    // Badge
    _badge.textContent        = risk_level;
    _badge.style.background   = colour;

    // Animate dial
    animateDial(_arcFill, _scoreText, gss_score, colour);

    console.log('Scorecard rendered:', { gss_score, risk_level });
  };

  // ─── Init ─────────────────────────────────────────────────────────────────

  function init() {
    const mount = document.getElementById('scorecard-mount');
    if (!mount) {
      console.error('Scorecard: no #scorecard-mount element found.');
      return;
    }

    buildScorecard(mount);

    // TODO: Replace with API call to backend — mockData used for now
    if (typeof mockData === 'undefined') {
      console.warn('Missing field: mockData — using fallback value');
      window.renderScorecard({ gss_score: FALLBACK_SCORE, risk_level: FALLBACK_RISK });
    } else {
      console.log('Scorecard loaded. Score:', mockData.gss_score, 'Risk:', mockData.risk_level);
      window.renderScorecard(mockData);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
