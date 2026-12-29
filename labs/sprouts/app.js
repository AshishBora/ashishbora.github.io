/**
 * Sprouts — Interactive Canvas UI & Game Controller
 */
(function (global) {
  'use strict';

  const E = global.SproutsEngine;
  const AI = global.SproutsAI;

  const P1_COLOR = '#2563eb'; // Blue
  const P2_COLOR = '#e11d48'; // Rose/Red
  const LIVE_COLOR = '#0f766e'; // Teal
  const DEAD_COLOR = '#475569'; // Slate gray
  const HINT_COLOR = '#d97706'; // Amber

  // DOM Elements
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');
  const statusText = document.getElementById('statusText');
  const livesPill = document.getElementById('livesPill');
  const mode1P = document.getElementById('mode1P');
  const mode2P = document.getElementById('mode2P');
  const spotsSelect = document.getElementById('spotsSelect');
  const ruleSelect = document.getElementById('ruleSelect');
  const firstTurnWrap = document.getElementById('firstTurnWrap');
  const firstTurnSelect = document.getElementById('firstTurnSelect');
  const toastEl = document.getElementById('toast');
  const gameOverBanner = document.getElementById('gameOverBanner');
  const gameOverTitle = document.getElementById('gameOverTitle');
  const gameOverSub = document.getElementById('gameOverSub');
  const btnPlayAgain = document.getElementById('btnPlayAgain');
  const btnHelp = document.getElementById('btnHelp');
  const btnHint = document.getElementById('btnHint');
  const btnUndo = document.getElementById('btnUndo');
  const btnResetView = document.getElementById('btnResetView');
  const btnRestart = document.getElementById('btnRestart');
  const helpModal = document.getElementById('helpModal');
  const btnHelpClose = document.getElementById('btnHelpClose');

  // App state
  let mode = '1p'; // '1p' | '2p'
  let numSpots = 3;
  let misere = false;
  let aiPlayer = 2; // 2 if human goes first, 1 if AI goes first

  let state = null;
  let history = [];
  let aiBusy = false;
  let aiTimer = null;

  // Viewport transform (world -> CSS pixels)
  let view = { scale: 1, tx: 0, ty: 0 };

  // Drawing interaction state
  let drawing = null; // { uId, pts, valid, reason, hitPoint, hoverTargetId, previewLoc }
  let panning = null; // { startX, startY, origTx, origTy }
  let hoverSpotId = -1;
  let activePointers = new Map();
  let pinchState = null;

  // Animations (AI curve draw, hint curve)
  let anim = null; // { pts, player, progress, onDone }
  let hintAnim = null; // { pts, expiresAt }
  let toastTimer = null;

  // ---------- Toast ----------

  function showToast(msg, isError, duration) {
    toastEl.textContent = msg;
    toastEl.classList.toggle('error', !!isError);
    toastEl.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('show');
    }, duration || 2200);
  }

  // ---------- Viewport Helpers ----------

  function resizeCanvas() {
    const rect = canvas.parentElement.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(rect.width * dpr));
    canvas.height = Math.max(1, Math.round(rect.height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    fitView();
    render();
  }

  function fitView() {
    const rect = canvas.parentElement.getBoundingClientRect();
    const w = rect.width || 800;
    const h = rect.height || 600;
    const sx = w / E.WORLD_W;
    const sy = h / E.WORLD_H;
    view.scale = Math.min(sx, sy) * 0.94;
    view.tx = (w - E.WORLD_W * view.scale) * 0.5;
    view.ty = (h - E.WORLD_H * view.scale) * 0.5;
  }

  function screenToWorld(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const sx = clientX - rect.left;
    const sy = clientY - rect.top;
    return {
      x: (sx - view.tx) / view.scale,
      y: (sy - view.ty) / view.scale,
    };
  }

  function findSpotNear(worldPt, radius) {
    let bestId = -1;
    let bestD = radius;
    for (let i = 0; i < state.spots.length; i++) {
      const d = E.dist(worldPt, state.spots[i]);
      if (d < bestD) {
        bestD = d;
        bestId = i;
      }
    }
    return bestId;
  }

  // ---------- Game Lifecycle ----------

  function cancelPendingAI() {
    if (aiTimer) {
      clearTimeout(aiTimer);
      aiTimer = null;
    }
    aiBusy = false;
    anim = null;
  }

  function startNewGame() {
    cancelPendingAI();
    drawing = null;
    hintAnim = null;
    aiPlayer = firstTurnSelect.value === 'ai' ? 1 : 2;
    state = E.createInitialState(numSpots, { misere });
    history = [];
    fitView();
    updateUI();
    render();

    if (mode === '1p' && state.currentPlayer === aiPlayer && !state.gameOver) {
      scheduleAITurn();
    }
  }

  function playerLabel(p) {
    if (mode === '1p') {
      return p === aiPlayer ? 'Computer' : 'You';
    }
    return p === 1 ? 'Player 1' : 'Player 2';
  }

  function updateUI() {
    const lives = E.getTotalLives(state);
    livesPill.textContent = `${lives} ${lives === 1 ? 'life' : 'lives'} · ${state.moveCount}m`;

    firstTurnWrap.hidden = mode !== '1p';
    mode1P.classList.toggle('active', mode === '1p');
    mode2P.classList.toggle('active', mode === '2p');

    btnUndo.disabled = history.length === 0 || aiBusy;
    btnHint.disabled = state.gameOver || aiBusy;

    statusText.classList.remove('p2', 'done');

    if (state.gameOver) {
      statusText.classList.add('done');
      const winLabel = playerLabel(state.winner);
      const winVerb = winLabel === 'You' ? 'You win!' : `${winLabel} wins!`;
      statusText.textContent = `Game over — ${winVerb}`;
      gameOverTitle.textContent = winVerb;
      const survCount = state.survivors.length;
      const ruleName = state.misere ? 'Misère play' : 'Normal play';
      gameOverSub.textContent =
        `No legal moves left after ${state.moveCount} moves (${ruleName}, ${survCount} surviving spot${survCount === 1 ? '' : 's'}).`;
      gameOverBanner.hidden = false;
    } else {
      gameOverBanner.hidden = true;
      if (state.currentPlayer === 2) statusText.classList.add('p2');
      if (aiBusy) {
        statusText.textContent = 'Computer is thinking...';
      } else if (mode === '1p') {
        statusText.textContent =
          state.currentPlayer === aiPlayer ? 'Computer\'s turn' : 'Your turn — drag between live spots';
      } else {
        statusText.textContent = `Player ${state.currentPlayer}'s turn`;
      }
    }
  }

  function commitMove(uId, vId, pts, isAI) {
    const prev = E.cloneState(state);
    const res = E.applyMove(state, uId, vId, pts);
    if (!res.ok) {
      if (!isAI && res.reason) showToast(res.reason, true);
      return false;
    }
    history.push(prev);
    state = res.state;
    hintAnim = null;
    updateUI();
    render();

    if (!state.gameOver && mode === '1p' && state.currentPlayer === aiPlayer) {
      scheduleAITurn();
    }
    return true;
  }

  function scheduleAITurn() {
    aiBusy = true;
    updateUI();
    aiTimer = setTimeout(() => {
      aiTimer = null;
      if (state.gameOver || mode !== '1p' || state.currentPlayer !== aiPlayer) {
        aiBusy = false;
        updateUI();
        return;
      }
      const move = AI.chooseAIMove(state);
      if (!move) {
        aiBusy = false;
        updateUI();
        return;
      }
      // Animate the computer's curve being drawn smoothly
      const startTime = performance.now();
      const duration = 420;
      const movePlayer = state.currentPlayer;
      anim = {
        pts: move.pts,
        player: movePlayer,
        progress: 0,
      };
      function step(now) {
        if (!anim) return;
        const t = Math.min(1, (now - startTime) / duration);
        anim.progress = t;
        render();
        if (t < 1) {
          requestAnimationFrame(step);
        } else {
          anim = null;
          aiBusy = false;
          commitMove(move.u, move.v, move.pts, true);
        }
      }
      requestAnimationFrame(step);
    }, 260);
  }

  function undoMove() {
    if (aiBusy || history.length === 0) return;
    hintAnim = null;
    if (mode === '1p') {
      // Undo back to the human's turn
      let target = history.pop();
      while (target.currentPlayer === aiPlayer && history.length > 0) {
        target = history.pop();
      }
      state = target;
      // If AI was first and we undid back to move 0, let AI move again
      updateUI();
      render();
      if (state.currentPlayer === aiPlayer && !state.gameOver) {
        scheduleAITurn();
      }
    } else {
      state = history.pop();
      updateUI();
      render();
    }
  }

  function showHint() {
    if (aiBusy || state.gameOver) return;
    const move = AI.findHintMove(state);
    if (!move) {
      showToast('No legal moves available', true);
      return;
    }
    hintAnim = {
      pts: move.pts,
      expiresAt: performance.now() + 2600,
    };
    showToast('Hint: try connecting the highlighted spots', false, 2400);
    function tick(now) {
      if (!hintAnim) return;
      if (now >= hintAnim.expiresAt) {
        hintAnim = null;
        render();
        return;
      }
      render();
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  // ---------- Pointer / Touch Handling ----------

  function canHumanDraw() {
    if (state.gameOver || aiBusy) return false;
    if (mode === '1p' && state.currentPlayer === aiPlayer) return false;
    return true;
  }

  canvas.addEventListener('pointerdown', (ev) => {
    canvas.setPointerCapture(ev.pointerId);
    activePointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });

    // Two-finger pinch zoom
    if (activePointers.size === 2) {
      drawing = null;
      panning = null;
      const pts = Array.from(activePointers.values());
      const mid = { x: (pts[0].x + pts[1].x) * 0.5, y: (pts[0].y + pts[1].y) * 0.5 };
      pinchState = {
        dist: Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) || 1,
        origScale: view.scale,
        origTx: view.tx,
        origTy: view.ty,
        mid,
      };
      render();
      return;
    }

    const wp = screenToWorld(ev.clientX, ev.clientY);
    const hitRadius = Math.max(22, 26 / view.scale);
    const spotId = findSpotNear(wp, hitRadius);

    if (canHumanDraw() && spotId !== -1 && state.spots[spotId].degree < 3) {
      const sp = state.spots[spotId];
      drawing = {
        uId: spotId,
        pts: [{ x: sp.x, y: sp.y }],
        valid: true,
        reason: null,
        hitPoint: null,
        hoverTargetId: -1,
        previewLoc: null,
      };
      render();
    } else if (spotId !== -1 && state.spots[spotId].degree >= 3) {
      showToast('That spot is dead (already has 3 lines)', true, 1600);
    } else {
      // Pan the canvas when dragging empty space
      panning = {
        startX: ev.clientX,
        startY: ev.clientY,
        origTx: view.tx,
        origTy: view.ty,
      };
    }
  });

  canvas.addEventListener('pointermove', (ev) => {
    if (activePointers.has(ev.pointerId)) {
      activePointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
    }

    if (pinchState && activePointers.size === 2) {
      const pts = Array.from(activePointers.values());
      const newDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) || 1;
      const rect = canvas.getBoundingClientRect();
      const midX = (pts[0].x + pts[1].x) * 0.5 - rect.left;
      const midY = (pts[0].y + pts[1].y) * 0.5 - rect.top;
      const newScale = Math.max(0.35, Math.min(4.0, pinchState.origScale * (newDist / pinchState.dist)));
      const origMidX = pinchState.mid.x - rect.left;
      const origMidY = pinchState.mid.y - rect.top;
      const wx = (origMidX - pinchState.origTx) / pinchState.origScale;
      const wy = (origMidY - pinchState.origTy) / pinchState.origScale;
      view.scale = newScale;
      view.tx = midX - wx * newScale;
      view.ty = midY - wy * newScale;
      render();
      return;
    }

    const wp = screenToWorld(ev.clientX, ev.clientY);

    if (drawing) {
      const last = drawing.pts[drawing.pts.length - 1];
      if (E.dist(last, wp) >= 4) {
        drawing.pts.push(wp);
      }

      // Check if hovering over a valid target spot
      const snapRadius = Math.max(22, 26 / view.scale);
      const targetId = findSpotNear(wp, snapRadius);
      let targetValid = false;
      if (targetId !== -1 && state.spots[targetId].degree < 3) {
        if (targetId !== drawing.uId) {
          targetValid = true;
        } else if (state.spots[targetId].degree <= 1 && E.polylineLength(drawing.pts) >= 52) {
          targetValid = true;
        }
      }

      if (targetValid) {
        const res = E.validateStroke(state, drawing.uId, targetId, drawing.pts, true);
        drawing.valid = res.valid;
        drawing.reason = res.reason;
        drawing.hitPoint = res.hitPoint;
        drawing.hoverTargetId = targetId;
        drawing.previewLoc = res.valid ? res.newSpotLoc : null;
      } else {
        const res = E.validateStroke(state, drawing.uId, -1, drawing.pts, false);
        drawing.valid = res.valid;
        drawing.reason = res.reason;
        drawing.hitPoint = res.hitPoint;
        drawing.hoverTargetId = -1;
        drawing.previewLoc = null;
      }
      render();
      return;
    }

    if (panning) {
      view.tx = panning.origTx + (ev.clientX - panning.startX);
      view.ty = panning.origTy + (ev.clientY - panning.startY);
      render();
      return;
    }

    // Hover highlight
    const hitRadius = Math.max(20, 24 / view.scale);
    const prevHover = hoverSpotId;
    hoverSpotId = canHumanDraw() ? findSpotNear(wp, hitRadius) : -1;
    if (hoverSpotId !== prevHover) render();
  });

  function finishPointer(ev) {
    activePointers.delete(ev.pointerId);
    if (activePointers.size < 2) pinchState = null;

    if (drawing) {
      const d = drawing;
      drawing = null;
      const wp = screenToWorld(ev.clientX, ev.clientY);
      const snapRadius = Math.max(24, 28 / view.scale);
      const targetId = d.hoverTargetId !== -1 ? d.hoverTargetId : findSpotNear(wp, snapRadius);

      if (targetId !== -1 && E.polylineLength(d.pts) >= 18) {
        commitMove(d.uId, targetId, d.pts, false);
      } else if (!d.valid && d.reason) {
        showToast(d.reason, true, 1800);
      }
      render();
    }
    panning = null;
  }

  canvas.addEventListener('pointerup', finishPointer);
  canvas.addEventListener('pointercancel', finishPointer);

  canvas.addEventListener(
    'wheel',
    (ev) => {
      ev.preventDefault();
      const rect = canvas.getBoundingClientRect();
      const mx = ev.clientX - rect.left;
      const my = ev.clientY - rect.top;
      const wx = (mx - view.tx) / view.scale;
      const wy = (my - view.ty) / view.scale;
      const factor = ev.deltaY < 0 ? 1.1 : 1 / 1.1;
      const nextScale = Math.max(0.35, Math.min(4.0, view.scale * factor));
      view.scale = nextScale;
      view.tx = mx - wx * nextScale;
      view.ty = my - wy * nextScale;
      render();
    },
    { passive: false }
  );

  // ---------- Rendering ----------

  function drawDotGrid(w, h) {
    const step = 32 * view.scale;
    if (step < 10) return;
    const ox = ((view.tx % step) + step) % step;
    const oy = ((view.ty % step) + step) % step;
    ctx.fillStyle = '#e2e8f0';
    for (let x = ox; x < w; x += step) {
      for (let y = oy; y < h; y += step) {
        ctx.fillRect(x - 1, y - 1, 2, 2);
      }
    }
  }

  function strokePolyline(pts, maxFraction) {
    if (!pts || pts.length < 2) return;
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    if (maxFraction === undefined || maxFraction >= 1) {
      for (let i = 1; i < pts.length; i++) {
        ctx.lineTo(pts[i].x, pts[i].y);
      }
    } else {
      const total = E.polylineLength(pts);
      const target = total * maxFraction;
      let acc = 0;
      for (let i = 1; i < pts.length; i++) {
        const seg = E.dist(pts[i - 1], pts[i]);
        if (acc + seg >= target) {
          const t = seg > 1e-6 ? (target - acc) / seg : 0;
          ctx.lineTo(
            pts[i - 1].x + t * (pts[i].x - pts[i - 1].x),
            pts[i - 1].y + t * (pts[i].y - pts[i - 1].y)
          );
          break;
        }
        ctx.lineTo(pts[i].x, pts[i].y);
        acc += seg;
      }
    }
    ctx.stroke();
  }

  function render() {
    const rect = canvas.parentElement.getBoundingClientRect();
    const w = rect.width;
    const h = rect.height;

    ctx.clearRect(0, 0, w, h);
    drawDotGrid(w, h);

    ctx.save();
    ctx.translate(view.tx, view.ty);
    ctx.scale(view.scale, view.scale);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // 1. Existing edges
    for (let i = 0; i < state.edges.length; i++) {
      const edge = state.edges[i];
      ctx.strokeStyle = edge.player === 1 ? P1_COLOR : P2_COLOR;
      ctx.lineWidth = 3.4;
      strokePolyline(edge.pts);
    }

    // 2. Hint curve (if active)
    if (hintAnim) {
      ctx.save();
      ctx.strokeStyle = HINT_COLOR;
      ctx.lineWidth = 3.6;
      ctx.setLineDash([8, 7]);
      strokePolyline(hintAnim.pts);
      ctx.restore();
    }

    // 3. AI animated curve (if active)
    if (anim) {
      ctx.strokeStyle = anim.player === 1 ? P1_COLOR : P2_COLOR;
      ctx.lineWidth = 3.8;
      strokePolyline(anim.pts, anim.progress);
    }

    // 4. Active human stroke
    if (drawing && drawing.pts.length >= 2) {
      const activeColor = state.currentPlayer === 1 ? P1_COLOR : P2_COLOR;
      ctx.strokeStyle = drawing.valid ? activeColor : '#dc2626';
      ctx.lineWidth = 3.8;
      ctx.globalAlpha = drawing.valid ? 0.9 : 0.85;
      strokePolyline(drawing.pts);
      ctx.globalAlpha = 1;

      if (drawing.valid && drawing.previewLoc) {
        ctx.beginPath();
        ctx.arc(drawing.previewLoc.x, drawing.previewLoc.y, 7.5, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
        ctx.lineWidth = 2.6;
        ctx.strokeStyle = LIVE_COLOR;
        ctx.stroke();
      }

      if (!drawing.valid && drawing.hitPoint) {
        const hp = drawing.hitPoint;
        ctx.strokeStyle = '#dc2626';
        ctx.lineWidth = 2.6;
        const r = 8;
        ctx.beginPath();
        ctx.moveTo(hp.x - r, hp.y - r);
        ctx.lineTo(hp.x + r, hp.y + r);
        ctx.moveTo(hp.x + r, hp.y - r);
        ctx.lineTo(hp.x - r, hp.y + r);
        ctx.stroke();
      }
    }

    // 5. Spots
    const survivorSet = new Set(state.survivors || []);
    for (let i = 0; i < state.spots.length; i++) {
      const sp = state.spots[i];
      const lives = Math.max(0, 3 - sp.degree);
      const isLive = lives > 0;
      const isHovered =
        (hoverSpotId === i && isLive) ||
        (drawing && (drawing.uId === i || drawing.hoverTargetId === i));
      const isSurvivor = state.gameOver && survivorSet.has(i);

      // Outer glow for hovered / survivor live spots
      if (isHovered || isSurvivor) {
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, E.SPOT_RADIUS + 7, 0, Math.PI * 2);
        ctx.fillStyle = isSurvivor ? 'rgba(15, 118, 110, 0.22)' : 'rgba(37, 99, 235, 0.16)';
        ctx.fill();
      }

      // Main spot disc
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, isLive ? E.SPOT_RADIUS : E.SPOT_RADIUS - 2, 0, Math.PI * 2);
      ctx.fillStyle = isLive ? '#ffffff' : DEAD_COLOR;
      ctx.fill();
      ctx.lineWidth = isLive ? 3 : 2;
      ctx.strokeStyle = isLive ? LIVE_COLOR : '#334155';
      ctx.stroke();

      // Life pips inside live spots (1, 2, or 3 tiny dots)
      if (isLive) {
        ctx.fillStyle = LIVE_COLOR;
        if (lives === 1) {
          ctx.beginPath();
          ctx.arc(sp.x, sp.y, 3, 0, Math.PI * 2);
          ctx.fill();
        } else if (lives === 2) {
          ctx.beginPath();
          ctx.arc(sp.x - 3.6, sp.y, 2.4, 0, Math.PI * 2);
          ctx.arc(sp.x + 3.6, sp.y, 2.4, 0, Math.PI * 2);
          ctx.fill();
        } else {
          for (let k = 0; k < 3; k++) {
            const a = -Math.PI / 2 + (2 * Math.PI * k) / 3;
            ctx.beginPath();
            ctx.arc(sp.x + 4.3 * Math.cos(a), sp.y + 4.3 * Math.sin(a), 2.2, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
    }

    ctx.restore();
  }

  // ---------- Controls Wiring ----------

  mode1P.addEventListener('click', () => {
    if (mode === '1p') return;
    mode = '1p';
    startNewGame();
  });

  mode2P.addEventListener('click', () => {
    if (mode === '2p') return;
    mode = '2p';
    startNewGame();
  });

  spotsSelect.addEventListener('change', () => {
    numSpots = parseInt(spotsSelect.value, 10) || 3;
    startNewGame();
  });

  ruleSelect.addEventListener('change', () => {
    misere = ruleSelect.value === 'misere';
    startNewGame();
  });

  firstTurnSelect.addEventListener('change', () => {
    startNewGame();
  });

  btnUndo.addEventListener('click', undoMove);
  btnHint.addEventListener('click', showHint);
  btnResetView.addEventListener('click', () => {
    fitView();
    render();
  });
  btnRestart.addEventListener('click', startNewGame);
  btnPlayAgain.addEventListener('click', startNewGame);

  btnHelp.addEventListener('click', () => {
    helpModal.hidden = false;
  });
  btnHelpClose.addEventListener('click', () => {
    helpModal.hidden = true;
  });
  helpModal.addEventListener('click', (ev) => {
    if (ev.target === helpModal) helpModal.hidden = true;
  });

  window.addEventListener('resize', resizeCanvas);

  // Initialize
  startNewGame();
  resizeCanvas();
})(window);
