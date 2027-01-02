(function () {
  'use strict';

  const E = window.NBodyEngine;
  const PRESETS = E.getPresets();

  const EXPLAINERS = {
    shape: {
      title: 'Montgomery Shape Space (S²)',
      html: `
        <p>Every configuration of <strong>3 bodies</strong> forms a triangle. If we ignore overall position, rotation, and scale, the space of all possible triangle shapes is a <strong>2-sphere (S²)</strong>.</p>
        <ul>
          <li><strong>North &amp; South Poles (L₊, L₋):</strong> Equilateral triangles (counter-clockwise and clockwise orientations).</li>
          <li><strong>Gold Equator (Syzygy):</strong> Collinear "eclipse" alignments where all 3 bodies lie on a straight line. Each crossing appends the middle body's number to the live <strong>Syzygy Word</strong>.</li>
          <li><strong>Three Marked Equator Dots (C₁₂, C₂₃, C₃₁):</strong> Binary collisions where two bodies coincide.</li>
        </ul>
        <p>Periodic choreographies like the Figure-Eight and Moth I trace closed loops that weave cleanly around these three collision punctures.</p>
        <div class="modal-links">
          <span class="modal-links-label">Wikipedia:</span>
          <a href="https://en.wikipedia.org/wiki/Three-body_problem" target="_blank" rel="noopener noreferrer">Three-body problem</a>
          <a href="https://en.wikipedia.org/wiki/Syzygy_(astronomy)" target="_blank" rel="noopener noreferrer">Syzygy (astronomy)</a>
          <a href="https://en.wikipedia.org/wiki/N-body_choreography" target="_blank" rel="noopener noreferrer">N-body choreography</a>
        </div>
      `,
    },
    aa: {
      title: 'Agekyan–Anosova Free-Fall Map',
      html: `
        <p>This curvilinear wedge parameterizes <strong>every possible 3-body triangle dropped from rest</strong> (zero initial velocity, equal masses) up to scaling, rotation, and relabeling:</p>
        <ul>
          <li><strong>Bodies 1 &amp; 2</strong> are fixed along the horizontal axis at <strong>(&minus;0.5, 0)</strong> and <strong>(+0.5, 0)</strong> (the longest side of the triangle).</li>
          <li><strong>Body 3</strong> is placed wherever you click inside the wedge <strong>(&xi;, &eta;) &isin; D</strong>, then all three are centered at their center of mass and released from rest.</li>
        </ul>
        <p>Clicking across the wedge lets you explore how tiny changes in the initial triangle lead to chaotic scatterings, close binary encounters, and escapes.</p>
        <div class="modal-links">
          <span class="modal-links-label">Wikipedia:</span>
          <a href="https://en.wikipedia.org/wiki/Three-body_problem" target="_blank" rel="noopener noreferrer">Three-body problem</a>
          <a href="https://en.wikipedia.org/wiki/N-body_problem" target="_blank" rel="noopener noreferrer">N-body problem</a>
          <a href="https://en.wikipedia.org/wiki/Chaos_theory" target="_blank" rel="noopener noreferrer">Chaos theory</a>
        </div>
      `,
    },
  };

  // --- Application State ---
  const state = {
    presetId: 'moth',
    mode: 'powerlaw',
    alpha: 1.0,
    integrator: 'yoshida4',
    softening: 0.0,
    dt: 0.002,
    speed: 1.0,
    running: true,
    is3D: false,
    time: 0,

    // Custom Place-Body mode
    placeMode: false,
    customSnapshot: null,

    // Close-Up panel visibility
    showCloseup: true,

    bodies: [],
    initialDiag: null,
    trails: [],
    maxTrail: 4500,

    // Shape sphere trail & syzygy word
    shapeTrail: [],
    maxShapeTrail: 3500,
    syzygyWord: [],
    lastShape: null,

    // Physical space camera (pan + zoom + 3D orbit)
    viewRadius: 1.6,
    defaultViewRadius: 1.6,
    panX: 0,
    panY: 0,
    physYaw: 0.65,
    physPitch: 0.42,

    // Close-Up Encounter camera (log-scale rate-limited zoom + damped center)
    closeup: {
      initialized: false,
      lockZoom: false,
      cx: 0,
      cy: 0,
      cz: 0,
      halfW: 0.45,
      pairA: 0,
      pairB: 1,
      rMin: 1.0,
    },

    // Shape sphere camera
    shapeYaw: 0.55,
    shapePitch: 0.35,

    // Agekyan-Anosova selected point
    aaPoint: null,
  };

  // Live placement preview while dragging in Place mode
  const placePreview = {
    active: false,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    dragPx: 0,
  };

  // --- DOM Elements ---
  const el = {
    statusText: document.getElementById('statusText'),
    modePill: document.getElementById('modePill'),
    presetSelect: document.getElementById('presetSelect'),
    modeBtns: Array.from(document.querySelectorAll('[data-mode]')),
    alphaWrap: document.getElementById('alphaWrap'),
    alphaSlider: document.getElementById('alphaSlider'),
    alphaVal: document.getElementById('alphaVal'),
    alphaBtnCrit: document.getElementById('alphaBtnCrit'),
    alphaBtn1: document.getElementById('alphaBtn1'),
    alphaBtn2: document.getElementById('alphaBtn2'),
    lawClarifier: document.getElementById('lawClarifier'),
    alphaLawFormula: document.getElementById('alphaLawFormula'),
    regimeBadge: document.getElementById('regimeBadge'),
    regimeDetail: document.getElementById('regimeDetail'),
    phaseDimLabel: document.getElementById('phaseDimLabel'),
    phaseSegGreen: document.getElementById('phaseSegGreen'),
    phaseSegOpen: document.getElementById('phaseSegOpen'),
    phaseSegBlue: document.getElementById('phaseSegBlue'),
    phaseAlpha1Marker: document.getElementById('phaseAlpha1Marker'),
    phaseTickCrit: document.getElementById('phaseTickCrit'),
    phaseTickCritText: document.getElementById('phaseTickCritText'),
    phaseDot: document.getElementById('phaseDot'),
    integratorSelect: document.getElementById('integratorSelect'),
    btnPlay: document.getElementById('btnPlay'),
    btnReset: document.getElementById('btnReset'),
    btnPlaceMode: document.getElementById('btnPlaceMode'),
    btnClearAll: document.getElementById('btnClearAll'),
    btnClearTrails: document.getElementById('btnClearTrails'),
    btnCloseupToggle: document.getElementById('btnCloseupToggle'),
    btnCloseCloseup: document.getElementById('btnCloseCloseup'),
    btn3D: document.getElementById('btn3D'),
    btnResetView: document.getElementById('btnResetView'),
    speedSlider: document.getElementById('speedSlider'),
    speedVal: document.getElementById('speedVal'),

    physTitle: document.getElementById('physTitle'),
    physSub: document.getElementById('physSub'),
    physCanvas: document.getElementById('physCanvas'),
    physHint: document.getElementById('physHint'),

    rightTopPair: document.getElementById('rightTopPair'),
    closeupCard: document.getElementById('closeupCard'),
    closeupCanvas: document.getElementById('closeupCanvas'),
    closeupDisabled: document.getElementById('closeupDisabled'),
    btnTurnOnCloseup: document.getElementById('btnTurnOnCloseup'),
    btnLockCloseupZoom: document.getElementById('btnLockCloseupZoom'),
    closeupMag: document.getElementById('closeupMag'),
    closeupPair: document.getElementById('closeupPair'),
    closeupRmin: document.getElementById('closeupRmin'),

    diagLabel1: document.getElementById('diagLabel1'),
    diagVal1: document.getElementById('diagVal1'),
    diagDrift1: document.getElementById('diagDrift1'),
    diagLabel2: document.getElementById('diagLabel2'),
    diagVal2: document.getElementById('diagVal2'),
    diagDrift2: document.getElementById('diagDrift2'),
    diagLabel3: document.getElementById('diagLabel3'),
    diagVal3: document.getElementById('diagVal3'),
    diagDrift3: document.getElementById('diagDrift3'),
    diagLabel4: document.getElementById('diagLabel4'),
    diagVal4: document.getElementById('diagVal4'),
    diagDrift4: document.getElementById('diagDrift4'),

    shapeCanvas: document.getElementById('shapeCanvas'),
    shapeDisabled: document.getElementById('shapeDisabled'),
    syzygyTicker: document.getElementById('syzygyTicker'),

    tabAA: document.getElementById('tabAA'),
    tabBodies: document.getElementById('tabBodies'),
    rightTabHint: document.getElementById('rightTabHint'),
    paneAA: document.getElementById('paneAA'),
    paneBodies: document.getElementById('paneBodies'),
    aaCanvas: document.getElementById('aaCanvas'),
    aaCoords: document.getElementById('aaCoords'),
    massColHeader: document.getElementById('massColHeader'),
    bodyTableBody: document.getElementById('bodyTableBody'),
    btnAddBody: document.getElementById('btnAddBody'),
    btnZeroCom: document.getElementById('btnZeroCom'),

    btnHelpShape: document.getElementById('btnHelpShape'),
    btnHelpAA: document.getElementById('btnHelpAA'),
    helpModal: document.getElementById('helpModal'),
    helpModalTitle: document.getElementById('helpModalTitle'),
    helpModalBody: document.getElementById('helpModalBody'),
    btnCloseHelp: document.getElementById('btnCloseHelp'),
  };

  // --- Helpers ---
  function getOpts() {
    return {
      mode: state.mode,
      alpha: state.alpha,
      integrator: state.integrator,
      softening: state.softening,
      tol: 1e-10,
    };
  }

  function resizeCanvas(canvas) {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.round(rect.width * dpr));
    const h = Math.max(1, Math.round(rect.height * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    return { w, h, dpr, cssW: rect.width, cssH: rect.height };
  }

  function project3D(x, y, z, yaw, pitch, cx, cy, scale) {
    const cyaw = Math.cos(yaw), syaw = Math.sin(yaw);
    const cp = Math.cos(pitch), sp = Math.sin(pitch);
    const x1 = x * cyaw - y * syaw;
    const y1 = x * syaw + y * cyaw;
    const z1 = z;

    const y2 = y1 * cp - z1 * sp;
    const z2 = y1 * sp + z1 * cp;

    const dist = 6.0;
    const persp = dist / (dist - y2 * 0.45);
    return {
      sx: cx + x1 * scale * persp,
      sy: cy - z2 * scale * persp,
      depth: y2,
    };
  }

  function hexToRgba(hex, alpha) {
    const h = hex.replace('#', '');
    const r = parseInt(h.substring(0, 2), 16);
    const g = parseInt(h.substring(2, 4), 16);
    const b = parseInt(h.substring(4, 6), 16);
    return `rgba(${r},${g},${b},${alpha})`;
  }

  /**
   * Draw a luminous star-like point mass (crisp 3-4.5px core + subtle radial glow halo).
   */
  function drawStarBody(ctx, sx, sy, b, r, showLabel) {
    const glowR = r * 3.4;
    const grad = ctx.createRadialGradient(sx, sy, r * 0.25, sx, sy, glowR);
    grad.addColorStop(0, hexToRgba(b.color, 0.55));
    grad.addColorStop(0.5, hexToRgba(b.color, 0.16));
    grad.addColorStop(1, hexToRgba(b.color, 0));
    ctx.beginPath();
    ctx.arc(sx, sy, glowR, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(sx, sy, r, 0, Math.PI * 2);
    ctx.fillStyle = b.color;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(sx, sy, Math.max(1.1, r * 0.36), 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();

    if (showLabel) {
      ctx.fillStyle = 'rgba(236, 234, 228, 0.94)';
      ctx.font = '600 12px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      const lbl = state.mode === 'vortex' ? (b.m >= 0 ? `+${b.id}` : `−${b.id}`) : String(b.id);
      ctx.fillText(lbl, sx + r + 5, sy - r - 1);
    }
  }

  function drawVelocityArrow(ctx, x0, y0, x1, y1, color, speedLabel) {
    const dx = x1 - x0;
    const dy = y1 - y0;
    const len = Math.hypot(dx, dy);
    if (len < 2) return;
    const ux = dx / len, uy = dy / len;
    const head = Math.min(10, Math.max(6, len * 0.22));

    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x1 - ux * head - uy * head * 0.5, y1 - uy * head + ux * head * 0.5);
    ctx.lineTo(x1 - ux * head + uy * head * 0.5, y1 - uy * head - ux * head * 0.5);
    ctx.closePath();
    ctx.fill();

    if (speedLabel) {
      ctx.font = '600 12px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'bottom';
      ctx.fillText(speedLabel, x1 + 6, y1 - 4);
    }
    ctx.restore();
  }

  function drawFadingTrail(ctx, trail, color, mapPoint, lineWidth) {
    const len = trail.length;
    if (len < 2) return;
    // 32 fine overlapping opacity buckets with quadratic ease-in (0.02 -> 0.85) for seamless fade
    const bands = Math.min(len - 1, 32);
    ctx.lineWidth = lineWidth || 1.3;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    for (let band = 0; band < bands; band++) {
      const start = Math.floor((band * (len - 1)) / bands);
      const end = Math.floor(((band + 1) * (len - 1)) / bands);
      if (end <= start) continue;
      const frac = (band + 0.5) / bands;
      const alpha = 0.02 + 0.83 * frac * frac;
      ctx.strokeStyle = hexToRgba(color, alpha);
      ctx.beginPath();
      for (let i = start; i <= end; i++) {
        const pt = mapPoint(trail[i]);
        if (i === start) ctx.moveTo(pt.sx, pt.sy);
        else ctx.lineTo(pt.sx, pt.sy);
      }
      ctx.stroke();
    }
  }

  function drawScaleBar(ctx, cssH, scalePxPerUnit) {
    if (!Number.isFinite(scalePxPerUnit) || scalePxPerUnit <= 0) return;
    const targetPx = 82;
    const rawUnits = targetPx / scalePxPerUnit;
    const mag = Math.pow(10, Math.floor(Math.log10(rawUnits)));
    const norm = rawUnits / mag;
    let nice;
    if (norm < 1.5) nice = 1;
    else if (norm < 3.5) nice = 2;
    else if (norm < 7.5) nice = 5;
    else nice = 10;
    const units = nice * mag;
    const barPx = units * scalePxPerUnit;

    const x0 = 14;
    const y0 = cssH - 16;
    ctx.save();
    ctx.strokeStyle = 'rgba(236, 234, 228, 0.72)';
    ctx.fillStyle = 'rgba(236, 234, 228, 0.88)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(x0, y0 - 5);
    ctx.lineTo(x0, y0);
    ctx.lineTo(x0 + barPx, y0);
    ctx.lineTo(x0 + barPx, y0 - 5);
    ctx.stroke();

    const label = units >= 1 ? units.toFixed(units % 1 === 0 ? 0 : 1) : units.toPrecision(1);
    ctx.font = '500 12px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'bottom';
    ctx.fillText(`${label} u`, x0, y0 - 7);
    ctx.restore();
  }

  function clearTrails() {
    state.trails = state.bodies.map((b) => [{ x: b.x, y: b.y, z: b.z }]);
    state.shapeTrail = [];
    state.syzygyWord = [];
    state.closeup.initialized = false;
    state.lastShape = state.bodies.length === 3 ? E.computeShapeSphere(state.bodies) : null;
    if (state.lastShape) {
      state.shapeTrail.push({ x: state.lastShape.x, y: state.lastShape.y, z: state.lastShape.z });
    }
    renderSyzygyTicker();
  }

  function resetDiagnosticsBaseline() {
    state.initialDiag = state.bodies.length > 0 ? E.computeDiagnostics(state.bodies, getOpts()) : null;
  }

  function updateAlphaClarifier() {
    const a = state.alpha;
    const fExp = a + 1;
    let desc = '';
    if (Math.abs(a - 1.0) < 1e-6) desc = ' (Newtonian inverse-square)';
    else if (Math.abs(a - 2.0) < 1e-6) desc = ' (inverse-cube force)';
    el.alphaLawFormula.textContent = `Potential U ∝ 1/r^${a.toFixed(3).replace(/0+$/, '').replace(/\.$/, '')} → Force F ∝ 1/r^${fExp.toFixed(3).replace(/0+$/, '').replace(/\.$/, '')}${desc}`;

    const N = Math.max(2, state.bodies.length);
    const dim = state.is3D ? 3 : 2;
    const reg = E.getCompletenessRegime(N, dim, a);

    el.regimeBadge.textContent = reg.label;
    el.regimeBadge.className = `regime-badge ${reg.status}`;
    el.regimeDetail.textContent = reg.detail;
    el.phaseDimLabel.textContent = `N=${N} · ${dim}D`;
    el.alphaBtnCrit.textContent = `α_c (${reg.alphaCritLabel})`;
    el.alphaBtnCrit.dataset.crit = String(reg.alphaCrit);

    // Phase bar spans alpha in [0, 2.5]
    const maxA = 2.5;
    const pct = (v) => `${Math.max(0, Math.min(100, (v / maxA) * 100)).toFixed(2)}%`;
    const critClamped = Math.min(2.0, reg.alphaCrit);
    el.phaseSegGreen.style.width = pct(critClamped);
    el.phaseSegOpen.style.left = pct(critClamped);
    el.phaseSegOpen.style.width = pct(Math.max(0, 2.0 - critClamped));
    el.phaseSegBlue.style.left = pct(2.0);
    el.phaseSegBlue.style.width = pct(maxA - 2.0);

    // Exact alpha = 1 isolated point markers: red blowup for N>=6, green complete for N=5 2D
    if (N >= 6) {
      el.phaseAlpha1Marker.hidden = false;
      el.phaseAlpha1Marker.className = 'phase-alpha1-marker is-blowup';
      el.phaseAlpha1Marker.title = 'Blowup proven (α = 1, OpenAI)';
    } else if (N === 5 && dim === 2) {
      el.phaseAlpha1Marker.hidden = false;
      el.phaseAlpha1Marker.className = 'phase-alpha1-marker is-complete';
      el.phaseAlpha1Marker.title = 'Proven a.e. complete at exact α = 1 (OpenAI (log log W)⁻²)';
    } else {
      el.phaseAlpha1Marker.hidden = true;
      el.phaseAlpha1Marker.className = 'phase-alpha1-marker';
    }

    el.phaseTickCrit.style.left = pct(critClamped);
    el.phaseTickCritText.textContent = reg.alphaCritLabel;
    el.phaseDot.style.left = pct(Math.min(maxA, Math.max(0, a)));
  }

  function updatePlaceStatus() {
    if (state.placeMode) {
      const nextId = state.bodies.length + 1;
      el.statusText.textContent = `Place Mode: Click to place Body ${nextId}, drag to set velocity — press Play when ready`;
      el.statusText.classList.add('place-active');
    } else {
      el.statusText.classList.remove('place-active');
    }
  }

  function syncCloseupVisibility() {
    // Gray out Close-Up in place rather than collapsing layout
    el.closeupCard.classList.toggle('is-off', !state.showCloseup);
    el.closeupDisabled.hidden = state.showCloseup;
    el.closeupDisabled.style.display = state.showCloseup ? 'none' : 'flex';
    el.btnCloseupToggle.textContent = state.showCloseup ? 'Close-Up: On' : 'Close-Up: Off';
    el.btnCloseupToggle.classList.toggle('active', state.showCloseup);
    el.btnLockCloseupZoom.classList.toggle('active', state.closeup.lockZoom);
    el.btnLockCloseupZoom.textContent = state.closeup.lockZoom ? 'Zoom Locked' : 'Lock Zoom';
  }

  function syncModeUI() {
    const activeBtnMode = state.mode === 'newton' ? 'powerlaw' : state.mode;
    el.modeBtns.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.mode === activeBtnMode);
    });
    const isPower = state.mode === 'powerlaw' || state.mode === 'newton';
    el.alphaWrap.hidden = !isPower;
    el.lawClarifier.hidden = !isPower;
    el.alphaSlider.value = String(state.alpha);
    el.alphaVal.textContent = state.alpha.toFixed(2);
    if (isPower) updateAlphaClarifier();
    el.integratorSelect.value = state.integrator;

    el.modePill.className = `meta-pill ${isPower && Math.abs(state.alpha - 1.0) < 1e-6 ? 'newton' : state.mode}`;
    if (isPower) {
      el.modePill.textContent = `U ∝ 1/r^${state.alpha.toFixed(2)} (F ∝ 1/r^${(state.alpha + 1).toFixed(2)})`;
    } else if (state.mode === 'vortex') {
      el.modePill.textContent = 'Point Vortices (Γ)';
    } else if (state.mode === 'sphere') {
      el.modePill.textContent = 'Curved S² (cot d)';
    }

    el.btn3D.classList.toggle('active', state.is3D);
    el.btnPlaceMode.classList.toggle('warn-active', state.placeMode);
    el.btnPlaceMode.textContent = state.placeMode ? 'Placing Bodies…' : 'Place Bodies';
    el.btnClearAll.hidden = !state.placeMode;
    el.physCanvas.classList.toggle('placing', state.placeMode);

    el.physTitle.textContent = state.mode === 'sphere'
      ? 'Physical Space — Unit Sphere S² (3D)'
      : (state.is3D ? 'Physical Space (3D Rotatable)' : 'Physical Space (2D)');
    if (state.placeMode) {
      el.physSub.textContent = 'Click to place next body · Drag to set velocity · Release to confirm';
    } else if (state.is3D) {
      el.physSub.textContent = 'Drag to orbit 3D · Shift+drag to pan · Scroll to zoom';
    } else {
      el.physSub.textContent = 'Drag background to pan · Drag body to move · Shift+drag velocity · Scroll to zoom';
    }
    el.massColHeader.textContent = state.mode === 'vortex' ? 'Γ' : 'm';

    const isThree = state.bodies.length === 3;
    el.shapeDisabled.hidden = isThree;
    el.shapeDisabled.style.display = isThree ? 'none' : 'flex';
    syncCloseupVisibility();
    updatePlaceStatus();
  }

  function resetCameraView() {
    state.panX = 0;
    state.panY = 0;
    state.viewRadius = state.defaultViewRadius;
    state.physYaw = 0.65;
    state.physPitch = 0.42;
  }

  function loadPreset(presetId) {
    const p = PRESETS[presetId];
    if (!p) return;
    state.presetId = presetId;
    state.placeMode = false;
    state.customSnapshot = null;
    state.mode = p.mode === 'newton' ? 'powerlaw' : p.mode;
    state.alpha = p.alpha != null ? p.alpha : 1.0;
    state.integrator = p.integrator;
    state.dt = p.dt;
    state.is3D = p.is3D;
    state.softening = p.softening || 0;
    state.defaultViewRadius = p.viewRadius || 1.6;
    state.showCloseup = Boolean(p.defaultCloseup);
    state.closeup.lockZoom = false;
    resetCameraView();
    state.time = 0;
    state.aaPoint = null;
    state.bodies = E.cloneBodies(p.bodies);

    el.presetSelect.value = presetId;
    el.statusText.textContent = p.description;
    syncModeUI();
    clearTrails();
    resetDiagnosticsBaseline();
    renderBodyTable();
    drawAgekyanAnosova();
  }

  function launchAgekyanAnosova(xi, eta) {
    state.placeMode = false;
    state.customSnapshot = null;
    state.mode = 'powerlaw';
    state.alpha = 1.0;
    state.integrator = 'rk45';
    state.dt = 0.005;
    state.is3D = false;
    state.softening = 0.005;
    state.defaultViewRadius = 1.8;
    state.showCloseup = true;
    state.closeup.lockZoom = false;
    resetCameraView();
    state.time = 0;
    state.aaPoint = { xi, eta };
    state.bodies = E.agekyanAnosovaToBodies(xi, eta, 1.5);
    state.running = true;
    el.btnPlay.textContent = 'Pause';
    el.statusText.textContent = `Agekyan–Anosova Free-Fall launched from (ξ = ${xi.toFixed(3)}, η = ${eta.toFixed(3)}) with v₀ = 0`;
    el.aaCoords.textContent = `ξ = ${xi.toFixed(3)}, η = ${eta.toFixed(3)}`;
    syncModeUI();
    clearTrails();
    resetDiagnosticsBaseline();
    renderBodyTable();
    drawAgekyanAnosova();
  }

  // --- Explainer Modal ---
  function openExplainer(key) {
    const info = EXPLAINERS[key];
    if (!info) return;
    el.helpModalTitle.textContent = info.title;
    el.helpModalBody.innerHTML = info.html;
    el.helpModal.hidden = false;
  }

  function closeExplainer() {
    el.helpModal.hidden = true;
  }

  el.btnHelpShape.addEventListener('click', () => openExplainer('shape'));
  el.btnHelpAA.addEventListener('click', () => openExplainer('aa'));
  el.btnCloseHelp.addEventListener('click', closeExplainer);
  el.helpModal.addEventListener('click', (ev) => {
    if (ev.target === el.helpModal) closeExplainer();
  });
  window.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape' && !el.helpModal.hidden) closeExplainer();
  });

  // --- Syzygy Ticker ---
  function renderSyzygyTicker() {
    if (state.syzygyWord.length === 0) {
      el.syzygyTicker.innerHTML = '<span style="color:#a5abc0">waiting...</span>';
      return;
    }
    const recent = state.syzygyWord.slice(-40);
    el.syzygyTicker.innerHTML = recent
      .map((b) => `<span class="syz-chip b${b}">${b}</span>`)
      .join('');
    el.syzygyTicker.scrollLeft = el.syzygyTicker.scrollWidth;
  }

  // --- Body Editor Table ---
  function renderBodyTable() {
    const rows = state.bodies.map((b, idx) => {
      const f = (v) => Number(v.toFixed(3));
      return `
        <tr data-idx="${idx}">
          <td><span class="body-dot" style="background:${b.color}"></span>${b.id}</td>
          <td><input type="number" step="0.1" data-field="m" value="${f(b.m)}" /></td>
          <td><input type="number" step="0.05" data-field="x" value="${f(b.x)}" /></td>
          <td><input type="number" step="0.05" data-field="y" value="${f(b.y)}" /></td>
          <td><input type="number" step="0.05" data-field="z" value="${f(b.z)}" /></td>
          <td><input type="number" step="0.05" data-field="vx" value="${f(b.vx)}" /></td>
          <td><input type="number" step="0.05" data-field="vy" value="${f(b.vy)}" /></td>
          <td><input type="number" step="0.05" data-field="vz" value="${f(b.vz)}" /></td>
          <td><button class="del-btn" data-del="${idx}" title="Remove body">&times;</button></td>
        </tr>
      `;
    });
    el.bodyTableBody.innerHTML = rows.join('');
  }

  el.bodyTableBody.addEventListener('change', (ev) => {
    const inp = ev.target;
    if (!inp.dataset || !inp.dataset.field) return;
    const tr = inp.closest('tr');
    const idx = Number(tr.dataset.idx);
    const val = parseFloat(inp.value);
    if (!Number.isFinite(val) || !state.bodies[idx]) return;
    state.bodies[idx][inp.dataset.field] = val;
    if (state.mode === 'sphere') E.projectToSphere(state.bodies);
    if (state.customSnapshot) state.customSnapshot = E.cloneBodies(state.bodies);
    clearTrails();
    resetDiagnosticsBaseline();
  });

  el.bodyTableBody.addEventListener('click', (ev) => {
    const btn = ev.target.closest('[data-del]');
    if (!btn) return;
    if (state.bodies.length <= 1) return;
    const idx = Number(btn.dataset.del);
    state.bodies.splice(idx, 1);
    state.bodies.forEach((b, i) => { b.id = i + 1; });
    if (state.customSnapshot) state.customSnapshot = E.cloneBodies(state.bodies);
    syncModeUI();
    clearTrails();
    resetDiagnosticsBaseline();
    renderBodyTable();
  });

  el.btnAddBody.addEventListener('click', () => {
    const idx = state.bodies.length;
    const ang = idx * 2.1;
    const r = 0.9;
    const newB = {
      id: idx + 1,
      m: 1.0,
      x: r * Math.cos(ang),
      y: r * Math.sin(ang),
      z: state.mode === 'sphere' ? 0.3 : 0,
      vx: -0.4 * Math.sin(ang),
      vy: 0.4 * Math.cos(ang),
      vz: 0,
      color: E.BODY_COLORS[idx % E.BODY_COLORS.length],
    };
    state.bodies.push(newB);
    if (state.mode === 'sphere') E.projectToSphere(state.bodies);
    if (state.customSnapshot) state.customSnapshot = E.cloneBodies(state.bodies);
    syncModeUI();
    clearTrails();
    resetDiagnosticsBaseline();
    renderBodyTable();
  });

  el.btnZeroCom.addEventListener('click', () => {
    let tm = 0, cx = 0, cy = 0, cz = 0, vx = 0, vy = 0, vz = 0;
    for (const b of state.bodies) {
      const m = Math.abs(b.m) || 1;
      tm += m;
      cx += m * b.x; cy += m * b.y; cz += m * b.z;
      vx += m * b.vx; vy += m * b.vy; vz += m * b.vz;
    }
    if (tm > 0) {
      for (const b of state.bodies) {
        b.x -= cx / tm; b.y -= cy / tm; b.z -= cz / tm;
        b.vx -= vx / tm; b.vy -= vy / tm; b.vz -= vz / tm;
      }
    }
    if (state.customSnapshot) state.customSnapshot = E.cloneBodies(state.bodies);
    clearTrails();
    resetDiagnosticsBaseline();
    renderBodyTable();
  });

  // --- Controls Wiring ---
  el.presetSelect.addEventListener('change', () => {
    loadPreset(el.presetSelect.value);
  });

  el.modeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const newMode = btn.dataset.mode;
      if (newMode === state.mode) return;
      state.mode = newMode;
      // Default power-law exponent starts at alpha = 1 (Newtonian 1/r potential)
      if (newMode === 'powerlaw') {
        state.alpha = 1.0;
      }
      if (newMode === 'vortex' || newMode === 'sphere') {
        state.integrator = 'rk4';
      } else if (state.integrator === 'rk4') {
        state.integrator = 'yoshida4';
      }
      if (newMode === 'sphere') {
        state.is3D = true;
        E.projectToSphere(state.bodies);
      }
      syncModeUI();
      clearTrails();
      resetDiagnosticsBaseline();
      renderBodyTable();
    });
  });

  el.alphaSlider.addEventListener('input', () => {
    state.alpha = parseFloat(el.alphaSlider.value);
    syncModeUI();
    resetDiagnosticsBaseline();
  });

  el.alphaBtnCrit.addEventListener('click', () => {
    const crit = parseFloat(el.alphaBtnCrit.dataset.crit);
    if (Number.isFinite(crit)) {
      // Jump to just below alpha_crit (or 2.0 if N <= 3) so user lands inside proven complete regime
      state.alpha = crit >= 2.0 ? 1.95 : Math.max(0.1, Number((crit - 0.005).toFixed(4)));
      syncModeUI();
      resetDiagnosticsBaseline();
    }
  });

  el.alphaBtn1.addEventListener('click', () => {
    state.alpha = 1.0;
    syncModeUI();
    resetDiagnosticsBaseline();
  });

  el.alphaBtn2.addEventListener('click', () => {
    state.alpha = 2.0;
    syncModeUI();
    resetDiagnosticsBaseline();
  });

  el.integratorSelect.addEventListener('change', () => {
    state.integrator = el.integratorSelect.value;
    resetDiagnosticsBaseline();
  });

  el.btnPlay.addEventListener('click', () => {
    if (state.placeMode && !state.running) {
      // Pressing Play exits Place mode and runs the placed configuration
      state.placeMode = false;
      state.running = true;
      el.btnPlay.textContent = 'Pause';
      if (state.customSnapshot) {
        el.statusText.textContent = `Running custom ${state.bodies.length}-body configuration (Reset restores initial placement)`;
      }
      syncModeUI();
      return;
    }
    state.running = !state.running;
    el.btnPlay.textContent = state.running ? 'Pause' : 'Play';
    if (!state.running) renderBodyTable();
  });

  el.btnReset.addEventListener('click', () => {
    if (state.customSnapshot) {
      state.bodies = E.cloneBodies(state.customSnapshot);
      state.time = 0;
      state.placeMode = false;
      clearTrails();
      resetDiagnosticsBaseline();
      syncModeUI();
      renderBodyTable();
      el.statusText.textContent = `Restored custom ${state.bodies.length}-body initial conditions`;
    } else if (state.aaPoint) {
      launchAgekyanAnosova(state.aaPoint.xi, state.aaPoint.eta);
    } else {
      loadPreset(state.presetId);
    }
  });

  el.btnPlaceMode.addEventListener('click', () => {
    state.placeMode = !state.placeMode;
    if (state.placeMode) {
      state.running = false;
      el.btnPlay.textContent = 'Play';
      if (state.is3D) state.is3D = false;
      if (state.mode === 'sphere') state.mode = 'powerlaw';
      state.customSnapshot = E.cloneBodies(state.bodies);
      clearTrails();
    } else if (state.customSnapshot) {
      el.statusText.textContent = `Custom ${state.bodies.length}-body configuration ready — press Play to run`;
    } else {
      const p = PRESETS[state.presetId];
      if (p) el.statusText.textContent = p.description;
    }
    syncModeUI();
  });

  el.btnClearAll.addEventListener('click', () => {
    state.bodies = [];
    state.time = 0;
    state.customSnapshot = [];
    clearTrails();
    resetDiagnosticsBaseline();
    syncModeUI();
    renderBodyTable();
  });

  el.btnClearTrails.addEventListener('click', () => {
    clearTrails();
  });

  el.btnCloseupToggle.addEventListener('click', () => {
    state.showCloseup = !state.showCloseup;
    syncCloseupVisibility();
  });

  el.btnCloseCloseup.addEventListener('click', () => {
    state.showCloseup = false;
    syncCloseupVisibility();
  });

  el.btnTurnOnCloseup.addEventListener('click', () => {
    state.showCloseup = true;
    syncCloseupVisibility();
  });

  el.btnLockCloseupZoom.addEventListener('click', () => {
    state.closeup.lockZoom = !state.closeup.lockZoom;
    syncCloseupVisibility();
  });

  el.btn3D.addEventListener('click', () => {
    state.is3D = !state.is3D;
    if (state.is3D && state.placeMode) state.placeMode = false;
    syncModeUI();
  });

  el.btnResetView.addEventListener('click', () => {
    resetCameraView();
  });

  el.speedSlider.addEventListener('input', () => {
    state.speed = parseFloat(el.speedSlider.value);
    el.speedVal.textContent = `${state.speed.toFixed(1)}×`;
  });

  // Right tabs
  el.tabAA.addEventListener('click', () => {
    el.tabAA.classList.add('active');
    el.tabBodies.classList.remove('active');
    el.paneAA.hidden = false;
    el.paneBodies.hidden = true;
    el.rightTabHint.textContent = 'Click domain D to launch 3-body free-fall';
    drawAgekyanAnosova();
  });

  el.tabBodies.addEventListener('click', () => {
    el.tabBodies.classList.add('active');
    el.tabAA.classList.remove('active');
    el.paneBodies.hidden = false;
    el.paneAA.hidden = true;
    el.rightTabHint.textContent = 'Edit mass/vorticity, position, or velocity';
    renderBodyTable();
  });

  // --- Physical Canvas Pointer Interaction (1-finger Place/Drag/Pan/3D-Orbit + 2-finger Pinch-Zoom) ---
  const physDrag = { active: false, mode: null, bodyIdx: -1, lastX: 0, lastY: 0, startX: 0, startY: 0 };
  const activePointers = new Map();
  let lastPinchDist = 0;

  function getPinchDistance() {
    if (activePointers.size < 2) return 0;
    const pts = Array.from(activePointers.values());
    return Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
  }

  function screenToWorld2D(clientX, clientY) {
    const rect = el.physCanvas.getBoundingClientRect();
    const cx = rect.width / 2;
    const cy = rect.height / 2;
    const scale = Math.min(rect.width, rect.height) / (2 * state.viewRadius);
    return {
      x: (clientX - rect.left - cx) / scale + state.panX,
      y: -(clientY - rect.top - cy) / scale + state.panY,
      scale,
    };
  }

  el.physCanvas.addEventListener('pointerdown', (ev) => {
    try { el.physCanvas.setPointerCapture(ev.pointerId); } catch (_) {}
    activePointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });

    // 2-finger pinch-zoom takes priority over 1-finger actions
    if (activePointers.size === 2) {
      lastPinchDist = getPinchDistance();
      placePreview.active = false;
      physDrag.mode = 'pinch';
      physDrag.active = true;
      el.physCanvas.classList.remove('panning');
      return;
    }

    physDrag.active = true;
    physDrag.lastX = ev.clientX;
    physDrag.lastY = ev.clientY;
    physDrag.startX = ev.clientX;
    physDrag.startY = ev.clientY;

    // Priority 1: Custom Place-Body mode (2D)
    if (state.placeMode && !state.is3D) {
      const w = screenToWorld2D(ev.clientX, ev.clientY);
      physDrag.mode = 'place';
      placePreview.active = true;
      placePreview.x = w.x;
      placePreview.y = w.y;
      placePreview.vx = 0;
      placePreview.vy = 0;
      placePreview.dragPx = 0;
      return;
    }

    // Priority 2: 3D mode (Shift+drag pans, normal drag orbits)
    if (state.is3D) {
      physDrag.mode = ev.shiftKey ? 'pan' : 'orbit';
      if (physDrag.mode === 'pan') el.physCanvas.classList.add('panning');
      return;
    }

    // Priority 3: 2D body hit-test vs background pan
    const w = screenToWorld2D(ev.clientX, ev.clientY);
    let best = -1, bestDist = 20 / w.scale;
    state.bodies.forEach((b, i) => {
      const d = Math.hypot(b.x - w.x, b.y - w.y);
      if (d < bestDist) {
        bestDist = d;
        best = i;
      }
    });
    if (best >= 0) {
      physDrag.bodyIdx = best;
      physDrag.mode = ev.shiftKey ? 'vel' : 'pos';
    } else {
      physDrag.mode = 'pan';
      el.physCanvas.classList.add('panning');
    }
  });

  el.physCanvas.addEventListener('pointermove', (ev) => {
    if (activePointers.has(ev.pointerId)) {
      activePointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
    }
    if (!physDrag.active) return;

    if (physDrag.mode === 'pinch' && activePointers.size >= 2) {
      const dist = getPinchDistance();
      if (lastPinchDist > 4 && dist > 4) {
        const ratio = lastPinchDist / dist;
        state.viewRadius = Math.max(0.35, Math.min(18.0, state.viewRadius * ratio));
      }
      lastPinchDist = dist;
      return;
    }

    const dx = ev.clientX - physDrag.lastX;
    const dy = ev.clientY - physDrag.lastY;
    physDrag.lastX = ev.clientX;
    physDrag.lastY = ev.clientY;

    if (physDrag.mode === 'place' && placePreview.active) {
      const w = screenToWorld2D(ev.clientX, ev.clientY);
      placePreview.dragPx = Math.hypot(ev.clientX - physDrag.startX, ev.clientY - physDrag.startY);
      if (placePreview.dragPx >= 5) {
        placePreview.vx = (w.x - placePreview.x) * 1.35;
        placePreview.vy = (w.y - placePreview.y) * 1.35;
      } else {
        placePreview.vx = 0;
        placePreview.vy = 0;
      }
    } else if (physDrag.mode === 'orbit') {
      state.physYaw += dx * 0.009;
      state.physPitch = Math.max(-1.45, Math.min(1.45, state.physPitch + dy * 0.009));
    } else if (physDrag.mode === 'pan') {
      const rect = el.physCanvas.getBoundingClientRect();
      const scale = Math.min(rect.width, rect.height) / (2 * state.viewRadius);
      state.panX -= dx / scale;
      state.panY += dy / scale;
    } else if (physDrag.mode === 'pos' && physDrag.bodyIdx >= 0) {
      const w = screenToWorld2D(ev.clientX, ev.clientY);
      state.bodies[physDrag.bodyIdx].x = w.x;
      state.bodies[physDrag.bodyIdx].y = w.y;
      if (state.customSnapshot) state.customSnapshot = E.cloneBodies(state.bodies);
      clearTrails();
      resetDiagnosticsBaseline();
    } else if (physDrag.mode === 'vel' && physDrag.bodyIdx >= 0) {
      const w = screenToWorld2D(ev.clientX, ev.clientY);
      const b = state.bodies[physDrag.bodyIdx];
      b.vx = (w.x - b.x) * 1.35;
      b.vy = (w.y - b.y) * 1.35;
      if (state.customSnapshot) state.customSnapshot = E.cloneBodies(state.bodies);
      resetDiagnosticsBaseline();
    }
  });

  function endPhysPointer(ev) {
    activePointers.delete(ev.pointerId);
    if (physDrag.mode === 'pinch') {
      if (activePointers.size < 2) {
        lastPinchDist = 0;
        physDrag.active = false;
        physDrag.mode = null;
      }
      return;
    }
    if (physDrag.mode === 'place' && placePreview.active) {
      const idx = state.bodies.length;
      const newBody = {
        id: idx + 1,
        m: 1.0,
        x: placePreview.x,
        y: placePreview.y,
        z: 0,
        vx: placePreview.dragPx >= 5 ? placePreview.vx : 0,
        vy: placePreview.dragPx >= 5 ? placePreview.vy : 0,
        vz: 0,
        color: E.BODY_COLORS[idx % E.BODY_COLORS.length],
      };
      state.bodies.push(newBody);
      state.customSnapshot = E.cloneBodies(state.bodies);
      placePreview.active = false;
      clearTrails();
      resetDiagnosticsBaseline();
      syncModeUI();
      renderBodyTable();
    } else if (physDrag.mode === 'pos' || physDrag.mode === 'vel') {
      renderBodyTable();
    }
    el.physCanvas.classList.remove('panning');
    physDrag.active = false;
    physDrag.mode = null;
    physDrag.bodyIdx = -1;
  }

  el.physCanvas.addEventListener('pointerup', endPhysPointer);
  el.physCanvas.addEventListener('pointercancel', endPhysPointer);
  el.physCanvas.addEventListener('lostpointercapture', endPhysPointer);

  el.physCanvas.addEventListener('wheel', (ev) => {
    ev.preventDefault();
    const factor = ev.deltaY > 0 ? 1.08 : 0.92;
    state.viewRadius = Math.max(0.35, Math.min(18.0, state.viewRadius * factor));
  }, { passive: false });

  // --- Shape Sphere Pointer Interaction ---
  const shapeDrag = { active: false, lastX: 0, lastY: 0 };
  el.shapeCanvas.addEventListener('pointerdown', (ev) => {
    el.shapeCanvas.setPointerCapture(ev.pointerId);
    shapeDrag.active = true;
    shapeDrag.lastX = ev.clientX;
    shapeDrag.lastY = ev.clientY;
  });
  el.shapeCanvas.addEventListener('pointermove', (ev) => {
    if (!shapeDrag.active) return;
    state.shapeYaw += (ev.clientX - shapeDrag.lastX) * 0.01;
    state.shapePitch = Math.max(-1.45, Math.min(1.45, state.shapePitch + (ev.clientY - shapeDrag.lastY) * 0.01));
    shapeDrag.lastX = ev.clientX;
    shapeDrag.lastY = ev.clientY;
  });
  el.shapeCanvas.addEventListener('pointerup', () => { shapeDrag.active = false; });

  // --- Close-Up Encounter Tracker (log-scale rate-limited zoom + damped center) ---
  function updateCloseupCamera(dtSec) {
    const n = state.bodies.length;
    if (n < 2) return;
    let bestI = 0, bestJ = 1, bestD = Infinity;
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        const bi = state.bodies[i], bj = state.bodies[j];
        const d = Math.hypot(bi.x - bj.x, bi.y - bj.y, bi.z - bj.z);
        if (d < bestD) {
          bestD = d;
          bestI = i;
          bestJ = j;
        }
      }
    }
    const bi = state.bodies[bestI], bj = state.bodies[bestJ];
    const tx = 0.5 * (bi.x + bj.x);
    const ty = 0.5 * (bi.y + bj.y);
    const tz = 0.5 * (bi.z + bj.z);
    const targetHalfW = Math.max(0.022, Math.min(state.viewRadius * 0.42, bestD * 1.45 + 0.02));

    const cu = state.closeup;
    cu.pairA = bestI;
    cu.pairB = bestJ;
    cu.rMin = bestD;

    if (!cu.initialized) {
      cu.cx = tx; cu.cy = ty; cu.cz = tz;
      cu.halfW = targetHalfW;
      cu.initialized = true;
    } else {
      const dt = Math.min(0.05, Math.max(0.001, dtSec || 0.016));
      // Gentle frame-rate-independent exponential center damping
      const kPos = 1 - Math.exp(-2.8 * dt);
      cu.cx += (tx - cu.cx) * kPos;
      cu.cy += (ty - cu.cy) * kPos;
      cu.cz += (tz - cu.cz) * kPos;

      // Log-scale zoom damping with deadband (0.20) & strict rate cap (±0.25/s)
      if (!cu.lockZoom) {
        const currentZoom = state.viewRadius / cu.halfW;
        const targetZoom = state.viewRadius / targetHalfW;
        const logDiff = Math.log(targetZoom / currentZoom);
        if (Math.abs(logDiff) > 0.20) {
          const excess = logDiff - Math.sign(logDiff) * 0.20;
          const maxStep = 0.25 * dt;
          const deltaLog = Math.max(-maxStep, Math.min(maxStep, excess));
          const nextZoom = currentZoom * Math.exp(deltaLog);
          cu.halfW = state.viewRadius / nextZoom;
        }
      }
    }
  }

  // --- Agekyan-Anosova Map Interaction & Rendering ---
  function aaLayout(cssW, cssH) {
    const padL = 42, padR = 26, padT = 22, padB = 30;
    const availW = Math.max(10, cssW - padL - padR);
    const availH = Math.max(10, cssH - padT - padB);
    const scale = Math.min(availW / 0.55, availH / 0.92);
    const originX = padL + (availW - 0.5 * scale) / 2;
    const originY = cssH - padB;
    return { originX, originY, scale };
  }

  function drawAgekyanAnosova() {
    const { dpr, cssW, cssH } = resizeCanvas(el.aaCanvas);
    const ctx = el.aaCanvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#0b0d14';
    ctx.fillRect(0, 0, cssW, cssH);

    const { originX, originY, scale } = aaLayout(cssW, cssH);
    const toX = (xi) => originX + xi * scale;
    const toY = (eta) => originY - eta * scale;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(toX(0), toY(0));
    ctx.lineTo(toX(0.5), toY(0));
    const steps = 60;
    for (let i = 0; i <= steps; i++) {
      const ang = (i / steps) * (Math.PI / 3);
      const xi = -0.5 + Math.cos(ang);
      const eta = Math.sin(ang);
      ctx.lineTo(toX(xi), toY(eta));
    }
    ctx.closePath();

    const grad = ctx.createLinearGradient(toX(0), toY(0.866), toX(0.5), toY(0));
    grad.addColorStop(0, 'rgba(134, 174, 248, 0.24)');
    grad.addColorStop(0.55, 'rgba(111, 211, 193, 0.15)');
    grad.addColorStop(1, 'rgba(255, 212, 121, 0.24)');
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 212, 121, 0.78)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();

    ctx.strokeStyle = 'rgba(165, 171, 192, 0.18)';
    ctx.lineWidth = 1;
    for (let xi = 0.1; xi < 0.5; xi += 0.1) {
      const maxE = Math.sqrt(Math.max(0, 1 - (xi + 0.5) * (xi + 0.5)));
      ctx.beginPath();
      ctx.moveTo(toX(xi), toY(0));
      ctx.lineTo(toX(xi), toY(maxE));
      ctx.stroke();
    }

    ctx.fillStyle = '#eceae4';
    ctx.font = '500 12px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText('L₊ Equilateral', toX(0) + 8, toY(Math.sqrt(3) / 2) + 4);
    ctx.fillText('Euler', toX(0) - 6, toY(0) + 17);
    ctx.fillText('C₂₃ Binary', toX(0.5) - 34, toY(0) + 17);

    if (state.aaPoint) {
      const px = toX(state.aaPoint.xi);
      const py = toY(state.aaPoint.eta);
      ctx.beginPath();
      ctx.arc(px, py, 5.5, 0, Math.PI * 2);
      ctx.fillStyle = '#ffd479';
      ctx.fill();
      ctx.strokeStyle = '#0b0d14';
      ctx.lineWidth = 1.8;
      ctx.stroke();
    }
  }

  el.aaCanvas.addEventListener('pointerdown', (ev) => {
    const rect = el.aaCanvas.getBoundingClientRect();
    const { originX, originY, scale } = aaLayout(rect.width, rect.height);
    const xi = (ev.clientX - rect.left - originX) / scale;
    const eta = (originY - (ev.clientY - rect.top)) / scale;
    if (E.isInsideAgekyanAnosova(xi, eta)) {
      launchAgekyanAnosova(xi, eta);
    }
  });

  // --- Rendering: Physical Space ---
  function drawPhysicalSpace() {
    const { dpr, cssW, cssH } = resizeCanvas(el.physCanvas);
    const ctx = el.physCanvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    ctx.fillStyle = '#0b0d14';
    ctx.fillRect(0, 0, cssW, cssH);

    const cx = cssW / 2;
    const cy = cssH / 2;
    const scale = Math.min(cssW, cssH) / (2 * state.viewRadius);
    const originSx = cx - state.panX * scale;
    const originSy = cy + state.panY * scale;

    if (state.is3D) {
      if (state.mode === 'sphere') {
        ctx.strokeStyle = 'rgba(165, 171, 192, 0.17)';
        ctx.lineWidth = 1;
        for (const lat of [-0.5, 0, 0.5]) {
          const r = Math.sqrt(1 - lat * lat);
          ctx.beginPath();
          for (let i = 0; i <= 64; i++) {
            const th = (i / 64) * Math.PI * 2;
            const p = project3D(r * Math.cos(th), r * Math.sin(th), lat, state.physYaw, state.physPitch, originSx, originSy, scale);
            if (i === 0) ctx.moveTo(p.sx, p.sy);
            else ctx.lineTo(p.sx, p.sy);
          }
          ctx.stroke();
        }
        for (let m = 0; m < 6; m++) {
          const phi = (m / 6) * Math.PI;
          ctx.beginPath();
          for (let i = 0; i <= 64; i++) {
            const th = (i / 64) * Math.PI * 2;
            const p = project3D(Math.cos(th) * Math.cos(phi), Math.cos(th) * Math.sin(phi), Math.sin(th), state.physYaw, state.physPitch, originSx, originSy, scale);
            if (i === 0) ctx.moveTo(p.sx, p.sy);
            else ctx.lineTo(p.sx, p.sy);
          }
          ctx.stroke();
        }
        ctx.strokeStyle = 'rgba(111, 211, 193, 0.35)';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.arc(originSx, originSy, scale, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        const axes = [
          { v: [1.2, 0, 0], c: 'rgba(245,158,122,0.52)', l: 'x' },
          { v: [0, 1.2, 0], c: 'rgba(111,211,193,0.52)', l: 'y' },
          { v: [0, 0, 1.2], c: 'rgba(134,174,248,0.52)', l: 'z' },
        ];
        const o = project3D(0, 0, 0, state.physYaw, state.physPitch, originSx, originSy, scale);
        axes.forEach((ax) => {
          const p = project3D(ax.v[0], ax.v[1], ax.v[2], state.physYaw, state.physPitch, originSx, originSy, scale);
          ctx.strokeStyle = ax.c;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(o.sx, o.sy);
          ctx.lineTo(p.sx, p.sy);
          ctx.stroke();
          ctx.fillStyle = ax.c;
          ctx.font = '600 13px ui-monospace, monospace';
          ctx.fillText(ax.l, p.sx + 5, p.sy + 4);
        });
      }
    } else {
      // Faint editorial coordinate grid respecting pan
      ctx.strokeStyle = 'rgba(165, 171, 192, 0.09)';
      ctx.lineWidth = 1;
      const step = state.viewRadius > 5 ? 1.0 : (state.viewRadius > 2.2 ? 0.5 : 0.25);
      const minX = Math.floor((state.panX - (cssW / 2) / scale) / step) * step;
      const maxX = Math.ceil((state.panX + (cssW / 2) / scale) / step) * step;
      const minY = Math.floor((state.panY - (cssH / 2) / scale) / step) * step;
      const maxY = Math.ceil((state.panY + (cssH / 2) / scale) / step) * step;

      for (let gxW = minX; gxW <= maxX + 1e-9; gxW += step) {
        const gx = cx + (gxW - state.panX) * scale;
        ctx.beginPath();
        ctx.moveTo(gx, 0); ctx.lineTo(gx, cssH);
        ctx.stroke();
      }
      for (let gyW = minY; gyW <= maxY + 1e-9; gyW += step) {
        const gy = cy - (gyW - state.panY) * scale;
        ctx.beginPath();
        ctx.moveTo(0, gy); ctx.lineTo(cssW, gy);
        ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(165, 171, 192, 0.2)';
      ctx.beginPath();
      ctx.moveTo(0, originSy); ctx.lineTo(cssW, originSy);
      ctx.moveTo(originSx, 0); ctx.lineTo(originSx, cssH);
      ctx.stroke();
    }

    // Smooth fading hairline orbital trails
    const mapPt = state.is3D
      ? (pt) => project3D(pt.x, pt.y, pt.z, state.physYaw, state.physPitch, originSx, originSy, scale)
      : (pt) => ({ sx: cx + (pt.x - state.panX) * scale, sy: cy - (pt.y - state.panY) * scale });

    state.trails.forEach((trail, idx) => {
      const color = state.bodies[idx] ? state.bodies[idx].color : '#86aef8';
      drawFadingTrail(ctx, trail, color, mapPt, 1.3);
    });

    // Draw bodies (depth-sorted in 3D)
    const drawList = state.bodies.map((b, idx) => {
      if (state.is3D) {
        const p = project3D(b.x, b.y, b.z, state.physYaw, state.physPitch, originSx, originSy, scale);
        return { b, idx, sx: p.sx, sy: p.sy, depth: p.depth };
      }
      return { b, idx, sx: cx + (b.x - state.panX) * scale, sy: cy - (b.y - state.panY) * scale, depth: 0 };
    });
    if (state.is3D) drawList.sort((a, b) => a.depth - b.depth);

    drawList.forEach(({ b, sx, sy }) => {
      const r = Math.max(3.0, Math.min(4.5, 3.2 + 0.7 * Math.cbrt(Math.abs(b.m))));
      if ((!state.running || state.placeMode) && !state.is3D && (b.vx !== 0 || b.vy !== 0)) {
        drawVelocityArrow(
          ctx,
          sx,
          sy,
          sx + (b.vx / 1.35) * scale,
          sy - (b.vy / 1.35) * scale,
          'rgba(236, 234, 228, 0.72)',
          null
        );
      }
      drawStarBody(ctx, sx, sy, b, r, true);
    });

    // Live Place-Body drag preview (new body + velocity arrow + live speed readout)
    if (placePreview.active && !state.is3D) {
      const nextIdx = state.bodies.length;
      const color = E.BODY_COLORS[nextIdx % E.BODY_COLORS.length];
      const sx = cx + (placePreview.x - state.panX) * scale;
      const sy = cy - (placePreview.y - state.panY) * scale;
      if (placePreview.dragPx >= 5) {
        const ex = sx + (placePreview.vx / 1.35) * scale;
        const ey = sy - (placePreview.vy / 1.35) * scale;
        const spd = Math.hypot(placePreview.vx, placePreview.vy);
        drawVelocityArrow(ctx, sx, sy, ex, ey, color, `|v| = ${spd.toFixed(2)}`);
      }
      drawStarBody(ctx, sx, sy, { id: nextIdx + 1, m: 1, color }, 3.9, true);
    }

    drawScaleBar(ctx, cssH, scale);
    el.physHint.textContent = `t = ${state.time.toFixed(2)}`;
  }

  // --- Rendering: Close-Up Encounter View ---
  function drawCloseupView() {
    if (!state.showCloseup) return;
    const { dpr, cssW, cssH } = resizeCanvas(el.closeupCanvas);
    const ctx = el.closeupCanvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    ctx.fillStyle = '#0b0d14';
    ctx.fillRect(0, 0, cssW, cssH);

    if (!state.closeup.initialized || state.bodies.length < 2) return;

    const cu = state.closeup;
    const cx = cssW / 2;
    const cy = cssH / 2;
    const scale = Math.min(cssW, cssH) / (2 * cu.halfW);

    ctx.strokeStyle = 'rgba(165, 171, 192, 0.12)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, cy); ctx.lineTo(cssW, cy);
    ctx.moveTo(cx, 0); ctx.lineTo(cx, cssH);
    ctx.stroke();

    const mapPt = state.is3D
      ? (pt) => project3D(pt.x - cu.cx, pt.y - cu.cy, pt.z - cu.cz, state.physYaw, state.physPitch, cx, cy, scale)
      : (pt) => ({ sx: cx + (pt.x - cu.cx) * scale, sy: cy - (pt.y - cu.cy) * scale });

    const ba = state.bodies[cu.pairA];
    const bb = state.bodies[cu.pairB];
    if (ba && bb) {
      const pa = mapPt(ba);
      const pb = mapPt(bb);
      ctx.save();
      ctx.setLineDash([3, 3]);
      ctx.strokeStyle = 'rgba(255, 212, 121, 0.38)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(pa.sx, pa.sy);
      ctx.lineTo(pb.sx, pb.sy);
      ctx.stroke();
      ctx.restore();
    }

    state.trails.forEach((trail, idx) => {
      const color = state.bodies[idx] ? state.bodies[idx].color : '#86aef8';
      const recent = trail.length > 900 ? trail.slice(-900) : trail;
      drawFadingTrail(ctx, recent, color, mapPt, 1.35);
    });

    state.bodies.forEach((b) => {
      const p = mapPt(b);
      if (p.sx < -20 || p.sx > cssW + 20 || p.sy < -20 || p.sy > cssH + 20) return;
      const r = Math.max(3.2, Math.min(4.6, 3.4 + 0.7 * Math.cbrt(Math.abs(b.m))));
      drawStarBody(ctx, p.sx, p.sy, b, r, true);
    });

    drawScaleBar(ctx, cssH, scale);

    const mag = state.viewRadius / cu.halfW;
    el.closeupMag.textContent = `${mag >= 100 ? mag.toFixed(0) : mag.toFixed(1)}×`;
    el.closeupPair.textContent = `pair (${ba ? ba.id : 1}, ${bb ? bb.id : 2})`;
    el.closeupRmin.textContent = `r_min = ${cu.rMin < 0.01 ? cu.rMin.toExponential(2) : cu.rMin.toFixed(4)}`;
  }

  // --- Rendering: Montgomery Shape Sphere (S^2) ---
  function drawShapeSphere() {
    const { dpr, cssW, cssH } = resizeCanvas(el.shapeCanvas);
    const ctx = el.shapeCanvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    ctx.fillStyle = '#0b0d14';
    ctx.fillRect(0, 0, cssW, cssH);

    if (state.bodies.length !== 3) return;

    const cx = cssW / 2;
    const cy = cssH / 2;
    const R = Math.min(cssW, cssH) * 0.4;

    const proj = (x, y, z) => project3D(x, y, z, state.shapeYaw, state.shapePitch, cx, cy, R);

    const sphereGrad = ctx.createRadialGradient(cx - R * 0.3, cy - R * 0.3, R * 0.1, cx, cy, R);
    sphereGrad.addColorStop(0, 'rgba(134, 174, 248, 0.16)');
    sphereGrad.addColorStop(1, 'rgba(11, 13, 20, 0.92)');
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.fillStyle = sphereGrad;
    ctx.fill();
    ctx.strokeStyle = 'rgba(165, 171, 192, 0.3)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.strokeStyle = 'rgba(165, 171, 192, 0.13)';
    ctx.lineWidth = 1;
    for (let m = 0; m < 6; m++) {
      const phi = (m / 6) * Math.PI;
      ctx.beginPath();
      for (let i = 0; i <= 60; i++) {
        const th = (i / 60) * Math.PI * 2;
        const p = proj(Math.cos(th) * Math.cos(phi), Math.cos(th) * Math.sin(phi), Math.sin(th));
        if (i === 0) ctx.moveTo(p.sx, p.sy);
        else ctx.lineTo(p.sx, p.sy);
      }
      ctx.stroke();
    }

    ctx.strokeStyle = 'rgba(255, 212, 121, 0.62)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let i = 0; i <= 72; i++) {
      const th = (i / 72) * Math.PI * 2;
      const p = proj(Math.cos(th), Math.sin(th), 0);
      if (i === 0) ctx.moveTo(p.sx, p.sy);
      else ctx.lineTo(p.sx, p.sy);
    }
    ctx.stroke();

    const lm = E.getShapeSphereLandmarks(state.bodies);
    const drawMarker = (pt, fill, stroke, radius, textColor) => {
      const p = proj(pt.x, pt.y, pt.z);
      ctx.globalAlpha = p.depth >= -0.1 ? 1.0 : 0.35;
      ctx.beginPath();
      ctx.arc(p.sx, p.sy, radius, 0, Math.PI * 2);
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.fillStyle = textColor;
      ctx.font = '600 12px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(pt.label, p.sx + radius + 4, p.sy);
      ctx.globalAlpha = 1.0;
    };

    drawMarker(lm.C12, '#0b0d14', '#f59e7a', 4.0, '#f59e7a');
    drawMarker(lm.C23, '#0b0d14', '#f59e7a', 4.0, '#f59e7a');
    drawMarker(lm.C31, '#0b0d14', '#f59e7a', 4.0, '#f59e7a');
    drawMarker(lm.Lplus, '#ffd479', '#eceae4', 4.0, '#ffd479');
    drawMarker(lm.Lminus, '#ffd479', '#eceae4', 4.0, '#ffd479');

    if (state.shapeTrail.length > 1) {
      drawFadingTrail(ctx, state.shapeTrail, '#6fd3c1', (pt) => proj(pt.x, pt.y, pt.z), 1.5);
    }

    const curr = state.lastShape || E.computeShapeSphere(state.bodies);
    if (curr) {
      const p = proj(curr.x, curr.y, curr.z);
      drawStarBody(ctx, p.sx, p.sy, { color: '#6fd3c1', id: '' }, 4.0, false);
    }
  }

  // --- Diagnostics HUD ---
  function updateDiagnostics() {
    if (state.bodies.length === 0) {
      el.diagVal1.textContent = '—'; el.diagDrift1.textContent = 'place bodies';
      el.diagVal2.textContent = '—'; el.diagDrift2.textContent = '—';
      el.diagVal3.textContent = '—'; el.diagDrift3.textContent = '—';
      el.diagVal4.textContent = 'N = 0'; el.diagDrift4.textContent = '—';
      return;
    }

    const d = E.computeDiagnostics(state.bodies, getOpts());
    const d0 = state.initialDiag || d;

    if (state.mode === 'vortex') {
      el.diagLabel1.textContent = 'Vortex H';
      el.diagVal1.textContent = d.H.toFixed(6);
      const dH = Math.abs(d.H - d0.H);
      el.diagDrift1.textContent = `ΔH = ${dH.toExponential(1)}`;
      el.diagDrift1.className = `diag-drift${dH > 1e-4 ? ' warn' : ''}`;

      el.diagLabel2.textContent = 'Impulse (Px, Py)';
      el.diagVal2.textContent = `${d.Px.toFixed(3)}, ${d.Py.toFixed(3)}`;
      const dP = Math.hypot(d.Px - d0.Px, d.Py - d0.Py);
      el.diagDrift2.textContent = `ΔP = ${dP.toExponential(1)}`;
      el.diagDrift2.className = `diag-drift${dP > 1e-4 ? ' warn' : ''}`;

      el.diagLabel3.textContent = 'Ang. Impulse L';
      el.diagVal3.textContent = d.L.toFixed(6);
      const dL = Math.abs(d.L - d0.L);
      el.diagDrift3.textContent = `ΔL = ${dL.toExponential(1)}`;
      el.diagDrift3.className = `diag-drift${dL > 1e-4 ? ' warn' : ''}`;

      el.diagLabel4.textContent = 'Vortices';
      el.diagVal4.textContent = `N = ${state.bodies.length} (ΣΓ=${d.totalGamma.toFixed(1)})`;
      el.diagDrift4.textContent = state.integrator.toUpperCase();
      return;
    }

    el.diagLabel1.textContent = 'Energy H';
    el.diagVal1.textContent = d.H.toFixed(6);
    const dH = Math.abs(d.H - d0.H);
    el.diagDrift1.textContent = `ΔH = ${dH.toExponential(1)}`;
    el.diagDrift1.className = `diag-drift${dH > 1e-4 ? ' warn' : ''}`;

    el.diagLabel2.textContent = 'Ang. Mom. |J|';
    el.diagVal2.textContent = d.J.toFixed(6);
    const dJ = Math.abs(d.J - d0.J);
    el.diagDrift2.textContent = `ΔJ = ${dJ.toExponential(1)}`;
    el.diagDrift2.className = `diag-drift${dJ > 1e-4 ? ' warn' : ''}`;

    el.diagLabel3.textContent = 'Inertia I(t)';
    el.diagVal3.textContent = d.I.toFixed(6);
    const dI = Math.abs(d.I - d0.I);
    el.diagDrift3.textContent = `ΔI = ${dI.toExponential(2)}`;
    el.diagDrift3.className = 'diag-drift';

    el.diagLabel4.textContent = 'Min Dist / N';
    el.diagVal4.textContent = `${d.minDist < 100 ? d.minDist.toFixed(4) : '—'} (N=${state.bodies.length})`;
    el.diagDrift4.textContent = `${state.integrator.toUpperCase()} · dt=${state.dt}`;
  }

  // --- Main Animation Loop ---
  let frameCount = 0;
  let lastFrameTs = performance.now();

  function tick(now) {
    const ts = typeof now === 'number' ? now : performance.now();
    const dtSec = Math.min(0.05, Math.max(0.001, (ts - lastFrameTs) / 1000));
    lastFrameTs = ts;

    if (state.running && state.bodies.length >= 2) {
      const opts = getOpts();
      // Calibrated 5x calmer base speed (1.0x equals previous 0.2x)
      const targetDt = 0.0032 * state.speed;
      const substeps = Math.max(4, Math.min(32, Math.round(targetDt / state.dt)));
      const h = targetDt / substeps;

      for (let s = 0; s < substeps; s++) {
        const prevBodies = state.bodies.length === 3 ? E.cloneBodies(state.bodies) : null;
        const prevShape = state.lastShape;

        E.step(state.bodies, h, opts);
        state.time += h;

        for (let i = 0; i < state.bodies.length; i++) {
          if (!state.trails[i]) state.trails[i] = [];
          const b = state.bodies[i];
          state.trails[i].push({ x: b.x, y: b.y, z: b.z });
          if (state.trails[i].length > state.maxTrail) state.trails[i].shift();
        }

        if (state.bodies.length === 3) {
          const currShape = E.computeShapeSphere(state.bodies);
          if (prevBodies && prevShape && currShape) {
            const syz = E.detectSyzygy(prevBodies, state.bodies, prevShape, currShape);
            if (syz) {
              state.syzygyWord.push(syz.middleBody);
              if (state.syzygyWord.length > 120) state.syzygyWord.shift();
              renderSyzygyTicker();
            }
          }
          state.lastShape = currShape;
          if (currShape) {
            state.shapeTrail.push({ x: currShape.x, y: currShape.y, z: currShape.z });
            if (state.shapeTrail.length > state.maxShapeTrail) state.shapeTrail.shift();
          }
        }
      }
    }

    updateCloseupCamera(dtSec);
    drawPhysicalSpace();
    drawCloseupView();
    drawShapeSphere();
    frameCount++;
    if (frameCount % 3 === 0) {
      updateDiagnostics();
    }

    requestAnimationFrame(tick);
  }

  function resizeCanvases() {
    resizeCanvas(el.physCanvas);
    resizeCanvas(el.closeupCanvas);
    resizeCanvas(el.shapeCanvas);
    drawAgekyanAnosova();
  }

  window.addEventListener('resize', resizeCanvases);
  window.addEventListener('orientationchange', resizeCanvases);
  if (typeof ResizeObserver === 'function') {
    const ro = new ResizeObserver(() => drawAgekyanAnosova());
    ro.observe(el.aaCanvas);
  }

  // Boot on Moth I choreography
  loadPreset('moth');
  updateDiagnostics();
  requestAnimationFrame(tick);
})();
