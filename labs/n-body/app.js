(function () {
  'use strict';

  const E = window.NBodyEngine;
  const PRESETS = E.getPresets();

  // --- Application State ---
  const state = {
    presetId: 'figure8',
    mode: 'newton',
    alpha: 1.0,
    integrator: 'yoshida4',
    softening: 0.0,
    dt: 0.002,
    speed: 1.0,
    running: true,
    is3D: false,
    time: 0,

    bodies: [],
    initialDiag: null,
    trails: [],
    maxTrail: 900,

    // Shape sphere trail & syzygy word
    shapeTrail: [],
    maxShapeTrail: 900,
    syzygyWord: [],
    lastShape: null,

    // Physical space camera
    viewRadius: 1.6,
    physYaw: 0.65,
    physPitch: 0.42,

    // Shape sphere camera
    shapeYaw: 0.55,
    shapePitch: 0.35,

    // Agekyan-Anosova selected point
    aaPoint: null,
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
    alphaBtn2: document.getElementById('alphaBtn2'),
    integratorSelect: document.getElementById('integratorSelect'),
    btnPlay: document.getElementById('btnPlay'),
    btnReset: document.getElementById('btnReset'),
    btnClearTrails: document.getElementById('btnClearTrails'),
    btn3D: document.getElementById('btn3D'),
    speedSlider: document.getElementById('speedSlider'),
    speedVal: document.getElementById('speedVal'),

    physTitle: document.getElementById('physTitle'),
    physSub: document.getElementById('physSub'),
    physCanvas: document.getElementById('physCanvas'),
    physHint: document.getElementById('physHint'),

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
  };

  // --- Helpers ---
  function getOpts() {
    return {
      mode: state.mode,
      alpha: state.alpha,
      integrator: state.integrator,
      softening: state.softening,
      tol: 1e-9,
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
    // Rotate around Z by yaw, then tilt by pitch
    const x1 = x * cyaw - y * syaw;
    const y1 = x * syaw + y * cyaw;
    const z1 = z;

    const y2 = y1 * cp - z1 * sp;
    const z2 = y1 * sp + z1 * cp;

    // Gentle perspective
    const dist = 6.0;
    const persp = dist / (dist - y2 * 0.45);
    return {
      sx: cx + x1 * scale * persp,
      sy: cy - z2 * scale * persp,
      depth: y2,
    };
  }

  function clearTrails() {
    state.trails = state.bodies.map((b) => [{ x: b.x, y: b.y, z: b.z }]);
    state.shapeTrail = [];
    state.syzygyWord = [];
    state.lastShape = state.bodies.length === 3 ? E.computeShapeSphere(state.bodies) : null;
    if (state.lastShape) {
      state.shapeTrail.push({ x: state.lastShape.x, y: state.lastShape.y, z: state.lastShape.z });
    }
    renderSyzygyTicker();
  }

  function resetDiagnosticsBaseline() {
    state.initialDiag = E.computeDiagnostics(state.bodies, getOpts());
  }

  function syncModeUI() {
    el.modeBtns.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.mode === state.mode);
    });
    el.alphaWrap.hidden = state.mode !== 'powerlaw';
    el.alphaSlider.value = String(state.alpha);
    el.alphaVal.textContent = state.alpha.toFixed(2);
    el.integratorSelect.value = state.integrator;

    el.modePill.className = `meta-pill ${state.mode}`;
    if (state.mode === 'newton') el.modePill.textContent = 'Newtonian 1/r';
    else if (state.mode === 'powerlaw') el.modePill.textContent = `Power-Law 1/r^${state.alpha.toFixed(2)}`;
    else if (state.mode === 'vortex') el.modePill.textContent = 'Point Vortices (Γ)';
    else if (state.mode === 'sphere') el.modePill.textContent = 'Curved S² (cot d)';

    el.btn3D.classList.toggle('active', state.is3D);
    el.physTitle.textContent = state.mode === 'sphere'
      ? 'Physical Space — Unit Sphere S² (3D)'
      : (state.is3D ? 'Physical Space (3D Rotatable)' : 'Physical Space (2D)');
    el.physSub.textContent = state.is3D
      ? 'Drag to orbit 3D camera · Scroll to zoom'
      : 'Drag bodies to reposition · Shift+drag to set velocity · Scroll to zoom';
    el.massColHeader.textContent = state.mode === 'vortex' ? 'Γ' : 'm';

    el.shapeDisabled.hidden = state.bodies.length === 3;
  }

  function loadPreset(presetId) {
    const p = PRESETS[presetId];
    if (!p) return;
    state.presetId = presetId;
    state.mode = p.mode;
    state.alpha = p.alpha;
    state.integrator = p.integrator;
    state.dt = p.dt;
    state.is3D = p.is3D;
    state.softening = p.softening || 0;
    state.viewRadius = p.viewRadius || 1.6;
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
    state.mode = 'newton';
    state.alpha = 1.0;
    state.integrator = 'rk45';
    state.dt = 0.005;
    state.is3D = false;
    state.softening = 0.005;
    state.viewRadius = 1.8;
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

  // --- Syzygy Ticker ---
  function renderSyzygyTicker() {
    if (state.syzygyWord.length === 0) {
      el.syzygyTicker.innerHTML = '<span style="color:#94a3b8">waiting for collinear crossing...</span>';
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
    clearTrails();
    resetDiagnosticsBaseline();
  });

  el.bodyTableBody.addEventListener('click', (ev) => {
    const btn = ev.target.closest('[data-del]');
    if (!btn) return;
    if (state.bodies.length <= 2) return;
    const idx = Number(btn.dataset.del);
    state.bodies.splice(idx, 1);
    state.bodies.forEach((b, i) => { b.id = i + 1; });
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
      if (newMode === 'powerlaw' && state.alpha === 1.0) state.alpha = 2.0;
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
    state.running = !state.running;
    el.btnPlay.textContent = state.running ? 'Pause' : 'Play';
    if (!state.running) renderBodyTable();
  });

  el.btnReset.addEventListener('click', () => {
    if (state.aaPoint) {
      launchAgekyanAnosova(state.aaPoint.xi, state.aaPoint.eta);
    } else {
      loadPreset(state.presetId);
    }
  });

  el.btnClearTrails.addEventListener('click', () => {
    clearTrails();
  });

  el.btn3D.addEventListener('click', () => {
    state.is3D = !state.is3D;
    syncModeUI();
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

  // --- Physical Canvas Pointer Interaction ---
  const physDrag = { active: false, mode: null, bodyIdx: -1, lastX: 0, lastY: 0 };

  function screenToWorld2D(clientX, clientY) {
    const rect = el.physCanvas.getBoundingClientRect();
    const cx = rect.width / 2;
    const cy = rect.height / 2;
    const scale = Math.min(rect.width, rect.height) / (2 * state.viewRadius);
    return {
      x: (clientX - rect.left - cx) / scale,
      y: -(clientY - rect.top - cy) / scale,
      scale,
    };
  }

  el.physCanvas.addEventListener('pointerdown', (ev) => {
    el.physCanvas.setPointerCapture(ev.pointerId);
    physDrag.active = true;
    physDrag.lastX = ev.clientX;
    physDrag.lastY = ev.clientY;

    if (state.is3D) {
      physDrag.mode = 'orbit';
      return;
    }

    const w = screenToWorld2D(ev.clientX, ev.clientY);
    let best = -1, bestDist = 22 / w.scale;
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
      physDrag.mode = null;
    }
  });

  el.physCanvas.addEventListener('pointermove', (ev) => {
    if (!physDrag.active) return;
    const dx = ev.clientX - physDrag.lastX;
    const dy = ev.clientY - physDrag.lastY;
    physDrag.lastX = ev.clientX;
    physDrag.lastY = ev.clientY;

    if (physDrag.mode === 'orbit') {
      state.physYaw += dx * 0.009;
      state.physPitch = Math.max(-1.45, Math.min(1.45, state.physPitch + dy * 0.009));
    } else if (physDrag.mode === 'pos' && physDrag.bodyIdx >= 0) {
      const w = screenToWorld2D(ev.clientX, ev.clientY);
      state.bodies[physDrag.bodyIdx].x = w.x;
      state.bodies[physDrag.bodyIdx].y = w.y;
      clearTrails();
      resetDiagnosticsBaseline();
    } else if (physDrag.mode === 'vel' && physDrag.bodyIdx >= 0) {
      const w = screenToWorld2D(ev.clientX, ev.clientY);
      const b = state.bodies[physDrag.bodyIdx];
      b.vx = (w.x - b.x) * 1.5;
      b.vy = (w.y - b.y) * 1.5;
      resetDiagnosticsBaseline();
    }
  });

  el.physCanvas.addEventListener('pointerup', () => {
    if (physDrag.mode === 'pos' || physDrag.mode === 'vel') {
      renderBodyTable();
    }
    physDrag.active = false;
    physDrag.mode = null;
    physDrag.bodyIdx = -1;
  });

  el.physCanvas.addEventListener('wheel', (ev) => {
    ev.preventDefault();
    const factor = ev.deltaY > 0 ? 1.08 : 0.92;
    state.viewRadius = Math.max(0.5, Math.min(12.0, state.viewRadius * factor));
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

  // --- Agekyan-Anosova Map Interaction & Rendering ---
  function aaLayout(cssW, cssH) {
    const padL = 36, padR = 22, padT = 18, padB = 26;
    const availW = Math.max(10, cssW - padL - padR);
    const availH = Math.max(10, cssH - padT - padB);
    // xi in [0, 0.5], eta in [0, sqrt(3)/2 ≈ 0.866]
    const scale = Math.min(availW / 0.55, availH / 0.92);
    const originX = padL + (availW - 0.5 * scale) / 2;
    const originY = cssH - padB;
    return { originX, originY, scale };
  }

  function drawAgekyanAnosova() {
    const { w, h, dpr, cssW, cssH } = resizeCanvas(el.aaCanvas);
    const ctx = el.aaCanvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cssW, cssH);

    const { originX, originY, scale } = aaLayout(cssW, cssH);
    const toX = (xi) => originX + xi * scale;
    const toY = (eta) => originY - eta * scale;

    // Fill domain D
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(toX(0), toY(0));
    ctx.lineTo(toX(0.5), toY(0));
    // Arc centered at (-0.5, 0) with radius 1 from angle 0 to pi/3
    const steps = 60;
    for (let i = 0; i <= steps; i++) {
      const ang = (i / steps) * (Math.PI / 3);
      const xi = -0.5 + Math.cos(ang);
      const eta = Math.sin(ang);
      ctx.lineTo(toX(xi), toY(eta));
    }
    ctx.closePath();

    const grad = ctx.createLinearGradient(toX(0), toY(0.866), toX(0.5), toY(0));
    grad.addColorStop(0, '#dbeafe');
    grad.addColorStop(0.55, '#eff6ff');
    grad.addColorStop(1, '#fee2e2');
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.strokeStyle = '#2563eb';
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.restore();

    // Subtle grid lines
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
    ctx.lineWidth = 1;
    for (let xi = 0.1; xi < 0.5; xi += 0.1) {
      const maxE = Math.sqrt(Math.max(0, 1 - (xi + 0.5) * (xi + 0.5)));
      ctx.beginPath();
      ctx.moveTo(toX(xi), toY(0));
      ctx.lineTo(toX(xi), toY(maxE));
      ctx.stroke();
    }

    // Landmarks
    ctx.fillStyle = '#0f172a';
    ctx.font = '600 10.5px -apple-system, sans-serif';
    ctx.fillText('Equilateral (L₊)', toX(0) + 6, toY(Math.sqrt(3) / 2) + 4);
    ctx.fillText('Euler', toX(0) - 4, toY(0) + 14);
    ctx.fillText('Binary C₂₃', toX(0.5) - 24, toY(0) + 14);

    // Selected point
    if (state.aaPoint) {
      const px = toX(state.aaPoint.xi);
      const py = toY(state.aaPoint.eta);
      ctx.beginPath();
      ctx.arc(px, py, 5.5, 0, Math.PI * 2);
      ctx.fillStyle = '#e11d48';
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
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

    // Deep slate background
    ctx.fillStyle = '#0b1120';
    ctx.fillRect(0, 0, cssW, cssH);

    const cx = cssW / 2;
    const cy = cssH / 2;
    const scale = Math.min(cssW, cssH) / (2 * state.viewRadius);

    if (state.is3D) {
      // 3D wireframe sphere if in curved S^2 mode, else 3D coordinate axes
      if (state.mode === 'sphere') {
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.2)';
        ctx.lineWidth = 1;
        // Latitude circles
        for (const lat of [-0.5, 0, 0.5]) {
          const r = Math.sqrt(1 - lat * lat);
          ctx.beginPath();
          for (let i = 0; i <= 64; i++) {
            const th = (i / 64) * Math.PI * 2;
            const p = project3D(r * Math.cos(th), r * Math.sin(th), lat, state.physYaw, state.physPitch, cx, cy, scale);
            if (i === 0) ctx.moveTo(p.sx, p.sy);
            else ctx.lineTo(p.sx, p.sy);
          }
          ctx.stroke();
        }
        // Meridians
        for (let m = 0; m < 6; m++) {
          const phi = (m / 6) * Math.PI;
          ctx.beginPath();
          for (let i = 0; i <= 64; i++) {
            const th = (i / 64) * Math.PI * 2;
            const x = Math.cos(th) * Math.cos(phi);
            const y = Math.cos(th) * Math.sin(phi);
            const z = Math.sin(th);
            const p = project3D(x, y, z, state.physYaw, state.physPitch, cx, cy, scale);
            if (i === 0) ctx.moveTo(p.sx, p.sy);
            else ctx.lineTo(p.sx, p.sy);
          }
          ctx.stroke();
        }
        // Outer silhouette circle
        ctx.strokeStyle = 'rgba(94, 234, 212, 0.35)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(cx, cy, scale, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        // 3D Axes
        const axes = [
          { v: [1.2, 0, 0], c: 'rgba(248,113,113,0.45)', l: 'x' },
          { v: [0, 1.2, 0], c: 'rgba(74,222,128,0.45)', l: 'y' },
          { v: [0, 0, 1.2], c: 'rgba(96,165,250,0.45)', l: 'z' },
        ];
        const o = project3D(0, 0, 0, state.physYaw, state.physPitch, cx, cy, scale);
        axes.forEach((ax) => {
          const p = project3D(ax.v[0], ax.v[1], ax.v[2], state.physYaw, state.physPitch, cx, cy, scale);
          ctx.strokeStyle = ax.c;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(o.sx, o.sy);
          ctx.lineTo(p.sx, p.sy);
          ctx.stroke();
          ctx.fillStyle = ax.c;
          ctx.font = '600 11px sans-serif';
          ctx.fillText(ax.l, p.sx + 4, p.sy + 4);
        });
      }
    } else {
      // 2D Subtle Grid
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.12)';
      ctx.lineWidth = 1;
      const step = state.viewRadius > 4 ? 1.0 : 0.5;
      const maxG = Math.ceil(state.viewRadius * 1.5);
      for (let g = -maxG; g <= maxG; g += step) {
        const gx = cx + g * scale;
        const gy = cy - g * scale;
        ctx.beginPath();
        ctx.moveTo(gx, 0); ctx.lineTo(gx, cssH);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, gy); ctx.lineTo(cssW, gy);
        ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.28)';
      ctx.beginPath();
      ctx.moveTo(0, cy); ctx.lineTo(cssW, cy);
      ctx.moveTo(cx, 0); ctx.lineTo(cx, cssH);
      ctx.stroke();
    }

    // Draw trails
    state.trails.forEach((trail, idx) => {
      if (trail.length < 2) return;
      const color = state.bodies[idx] ? state.bodies[idx].color : '#60a5fa';
      ctx.lineWidth = 1.8;
      ctx.strokeStyle = color;
      ctx.globalAlpha = 0.72;
      ctx.beginPath();
      for (let i = 0; i < trail.length; i++) {
        const pt = trail[i];
        let sx, sy;
        if (state.is3D) {
          const p = project3D(pt.x, pt.y, pt.z, state.physYaw, state.physPitch, cx, cy, scale);
          sx = p.sx; sy = p.sy;
        } else {
          sx = cx + pt.x * scale;
          sy = cy - pt.y * scale;
        }
        if (i === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.stroke();
      ctx.globalAlpha = 1.0;
    });

    // Draw bodies (depth-sorted in 3D)
    const drawList = state.bodies.map((b, idx) => {
      if (state.is3D) {
        const p = project3D(b.x, b.y, b.z, state.physYaw, state.physPitch, cx, cy, scale);
        return { b, idx, sx: p.sx, sy: p.sy, depth: p.depth };
      }
      return { b, idx, sx: cx + b.x * scale, sy: cy - b.y * scale, depth: 0 };
    });
    if (state.is3D) drawList.sort((a, b) => a.depth - b.depth);

    drawList.forEach(({ b, sx, sy }) => {
      const r = Math.max(5.5, Math.min(13, 6.5 + 2.5 * Math.cbrt(Math.abs(b.m))));
      // Velocity vector when paused (2D)
      if (!state.running && !state.is3D && (b.vx !== 0 || b.vy !== 0)) {
        const vx = sx + b.vx * scale * 0.35;
        const vy = sy - b.vy * scale * 0.35;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(vx, vy);
        ctx.stroke();
      }
      // Glow
      ctx.beginPath();
      ctx.arc(sx, sy, r + 3.5, 0, Math.PI * 2);
      ctx.fillStyle = b.color;
      ctx.globalAlpha = 0.25;
      ctx.fill();
      ctx.globalAlpha = 1.0;

      // Body circle
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fillStyle = b.color;
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Label
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 10px -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const lbl = state.mode === 'vortex' ? (b.m >= 0 ? `+${b.id}` : `−${b.id}`) : String(b.id);
      ctx.fillText(lbl, sx, sy + 0.5);
    });

    el.physHint.textContent = `t = ${state.time.toFixed(2)}`;
  }

  // --- Rendering: Montgomery Shape Sphere (S^2) ---
  function drawShapeSphere() {
    const { dpr, cssW, cssH } = resizeCanvas(el.shapeCanvas);
    const ctx = el.shapeCanvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, cssW, cssH);

    if (state.bodies.length !== 3) return;

    const cx = cssW / 2;
    const cy = cssH / 2;
    const R = Math.min(cssW, cssH) * 0.4;

    const proj = (x, y, z) => project3D(x, y, z, state.shapeYaw, state.shapePitch, cx, cy, R);

    // Sphere silhouette
    const sphereGrad = ctx.createRadialGradient(cx - R * 0.3, cy - R * 0.3, R * 0.1, cx, cy, R);
    sphereGrad.addColorStop(0, 'rgba(30, 58, 138, 0.32)');
    sphereGrad.addColorStop(1, 'rgba(15, 23, 42, 0.85)');
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.fillStyle = sphereGrad;
    ctx.fill();
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Meridians
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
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

    // Highlighted Syzygy Equator (z = 0)
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.72)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let i = 0; i <= 72; i++) {
      const th = (i / 72) * Math.PI * 2;
      const p = proj(Math.cos(th), Math.sin(th), 0);
      if (i === 0) ctx.moveTo(p.sx, p.sy);
      else ctx.lineTo(p.sx, p.sy);
    }
    ctx.stroke();

    // Landmarks: Collision Punctures C12, C23, C31 and Lagrange Poles L+, L-
    const lm = E.getShapeSphereLandmarks(state.bodies);
    const drawMarker = (pt, fill, stroke, radius, textColor) => {
      const p = proj(pt.x, pt.y, pt.z);
      ctx.globalAlpha = p.depth >= -0.1 ? 1.0 : 0.35;
      ctx.beginPath();
      ctx.arc(p.sx, p.sy, radius, 0, Math.PI * 2);
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = textColor;
      ctx.font = '700 10.5px -apple-system, sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(pt.label, p.sx + radius + 3, p.sy);
      ctx.globalAlpha = 1.0;
    };

    drawMarker(lm.C12, '#0f172a', '#f43f5e', 4.5, '#fda4af');
    drawMarker(lm.C23, '#0f172a', '#f43f5e', 4.5, '#fda4af');
    drawMarker(lm.C31, '#0f172a', '#f43f5e', 4.5, '#fda4af');
    drawMarker(lm.Lplus, '#f59e0b', '#fef3c7', 4.5, '#fde68a');
    drawMarker(lm.Lminus, '#f59e0b', '#fef3c7', 4.5, '#fde68a');

    // Shape trajectory trail
    if (state.shapeTrail.length > 1) {
      ctx.lineWidth = 1.9;
      ctx.strokeStyle = '#38bdf8';
      ctx.beginPath();
      for (let i = 0; i < state.shapeTrail.length; i++) {
        const pt = state.shapeTrail[i];
        const p = proj(pt.x, pt.y, pt.z);
        if (i === 0) ctx.moveTo(p.sx, p.sy);
        else ctx.lineTo(p.sx, p.sy);
      }
      ctx.stroke();
    }

    // Current shape point
    const curr = state.lastShape || E.computeShapeSphere(state.bodies);
    if (curr) {
      const p = proj(curr.x, curr.y, curr.z);
      ctx.beginPath();
      ctx.arc(p.sx, p.sy, 5.5, 0, Math.PI * 2);
      ctx.fillStyle = '#38bdf8';
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }

  // --- Diagnostics HUD ---
  function updateDiagnostics() {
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
    el.diagVal4.textContent = `${d.minDist < 100 ? d.minDist.toFixed(3) : '—'} (N=${state.bodies.length})`;
    el.diagDrift4.textContent = `${state.integrator.toUpperCase()} · dt=${state.dt}`;
  }

  // --- Main Animation Loop ---
  let frameCount = 0;

  function tick() {
    if (state.running) {
      const opts = getOpts();
      // Target ~0.016 * speed simulation time per frame
      const targetDt = 0.016 * state.speed;
      const substeps = Math.max(1, Math.min(20, Math.round(targetDt / state.dt)));
      const h = targetDt / substeps;

      for (let s = 0; s < substeps; s++) {
        const prevBodies = state.bodies.length === 3 ? E.cloneBodies(state.bodies) : null;
        const prevShape = state.lastShape;

        E.step(state.bodies, h, opts);
        state.time += h;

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
        }
      }

      // Record trails
      for (let i = 0; i < state.bodies.length; i++) {
        if (!state.trails[i]) state.trails[i] = [];
        const b = state.bodies[i];
        state.trails[i].push({ x: b.x, y: b.y, z: b.z });
        if (state.trails[i].length > state.maxTrail) state.trails[i].shift();
      }
      if (state.bodies.length === 3 && state.lastShape) {
        state.shapeTrail.push({ x: state.lastShape.x, y: state.lastShape.y, z: state.lastShape.z });
        if (state.shapeTrail.length > state.maxShapeTrail) state.shapeTrail.shift();
      }
    }

    drawPhysicalSpace();
    drawShapeSphere();
    frameCount++;
    if (frameCount % 3 === 0) {
      updateDiagnostics();
    }

    requestAnimationFrame(tick);
  }

  window.addEventListener('resize', () => {
    drawAgekyanAnosova();
  });

  // Boot
  loadPreset('figure8');
  updateDiagnostics();
  requestAnimationFrame(tick);
})();
