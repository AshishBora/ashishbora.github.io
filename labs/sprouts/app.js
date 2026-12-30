/**
 * Sprouts — Interactive Canvas UI & Game Controller
 * Supports k-Sprouts (k in {2,3,4}), Brussels Sprouts, and Plane / Torus / Klein Bottle.
 */
(function (global) {
  'use strict';

  const E = global.SproutsEngine;
  const AI = global.SproutsAI;

  const P1_COLOR = '#2563eb'; // Blue
  const P2_COLOR = '#e11d48'; // Rose/Red
  const LIVE_COLOR = '#0f766e'; // Teal
  const ARM_COLOR = '#0d9488'; // Bright teal for Brussels open arms
  const ARM_DOT_COLOR = '#14b8a6';
  const STUB_COLOR = '#334155'; // Slate for initial Brussels crosses
  const BOUNDARY_COLOR = '#64748b'; // Neutral slate for Chain F_k boundary
  const DEAD_COLOR = '#475569'; // Slate gray
  const HINT_COLOR = '#d97706'; // Amber

  // Surface frame colors
  const TB_EDGE_COLOR = '#0d9488'; // Teal (Top/Bottom)
  const TORUS_LR_COLOR = '#4f46e5'; // Indigo (Torus Left/Right)
  const KLEIN_LR_COLOR = '#d97706'; // Amber (Klein Left/Right)

  // DOM Elements
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');
  const gameTitle = document.getElementById('gameTitle');
  const statusText = document.getElementById('statusText');
  const livesPill = document.getElementById('livesPill');
  const mode1P = document.getElementById('mode1P');
  const mode2P = document.getElementById('mode2P');
  const variantSprouts = document.getElementById('variantSprouts');
  const variantBrussels = document.getElementById('variantBrussels');
  const presetWrap = document.getElementById('presetWrap');
  const presetSelect = document.getElementById('presetSelect');
  const spotsWrap = document.getElementById('spotsWrap');
  const spotsLabel = document.getElementById('spotsLabel');
  const spotsSelect = document.getElementById('spotsSelect');
  const lifeWrap = document.getElementById('lifeWrap');
  const lifeSelect = document.getElementById('lifeSelect');
  const surfaceWrap = document.getElementById('surfaceWrap');
  const surfaceSelect = document.getElementById('surfaceSelect');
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
  let variant = 'sprouts'; // 'sprouts' | 'brussels'
  let preset = 'spots'; // 'spots' | 'chain_fk'
  let lifeK = 3; // 2 | 3 | 4
  let surface = 'plane'; // 'plane' | 'torus' | 'klein'
  let numSpots = 3;
  let chainK = 6;
  let spotsSelectMode = 'spots'; // 'spots' (1..6) | 'chain' (3..9)
  let misere = false;
  let aiPlayer = 2; // 2 if human goes first, 1 if AI goes first

  let state = null;
  let history = [];
  let aiBusy = false;
  let aiTimer = null;

  // Viewport transform (world -> CSS pixels)
  let view = { scale: 1, tx: 0, ty: 0 };

  // Drawing & Click-to-Connect interaction state
  let drawing = null; // { uId, pts, segments, portals, endTip, valid, reason, hitPoint, hoverTargetId, previewLoc, previewCrossbar }
  let panning = null; // { startX, startY, origTx, origTy }
  let hoverSpotId = -1;
  let selectedSpotId = -1;
  let pointerDownInfo = null; // { pointerId, clientX, clientY, maxDragDist, spotId }
  let activePointers = new Map();
  let pinchState = null;

  // Animations (AI curve draw, hint curve)
  let anim = null; // { segments, player, progress }
  let hintAnim = null; // { segments, expiresAt }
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
    if (!canvas.parentElement) return;
    const rect = canvas.parentElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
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
    const isBrussels = state.variant === 'brussels';
    let bestLiveId = -1;
    let bestLiveD = radius;
    let bestDeadId = -1;
    let bestDeadD = radius;

    for (let i = 0; i < state.spots.length; i++) {
      const sp = state.spots[i];
      if (isBrussels && sp.isArm && !E.isSpotLive(sp)) continue;
      const d = E.dist(worldPt, sp);
      if (E.isSpotLive(sp)) {
        if (d < bestLiveD) {
          bestLiveD = d;
          bestLiveId = i;
        }
      } else if (d < bestDeadD) {
        bestDeadD = d;
        bestDeadId = i;
      }
    }
    return bestLiveId !== -1 ? bestLiveId : bestDeadId;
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
    panning = null;
    pointerDownInfo = null;
    selectedSpotId = -1;
    hintAnim = null;
    aiPlayer = firstTurnSelect.value === 'ai' ? 1 : 2;
    const activePreset = variant === 'sprouts' && surface === 'plane' ? preset : 'spots';
    const startCount = activePreset === 'chain_fk' ? chainK : numSpots;
    state = E.createInitialState(startCount, {
      variant,
      preset: activePreset,
      lifeK: activePreset === 'chain_fk' ? 3 : lifeK,
      surface: activePreset === 'chain_fk' ? 'plane' : surface,
      misere,
    });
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

  function syncSpotsSelectOptions(isChainFk) {
    const targetMode = isChainFk ? 'chain' : 'spots';
    if (spotsSelectMode !== targetMode) {
      spotsSelectMode = targetMode;
      const minVal = isChainFk ? 3 : 1;
      const maxVal = isChainFk ? 9 : 6;
      spotsSelect.innerHTML = '';
      for (let v = minVal; v <= maxVal; v++) {
        const opt = document.createElement('option');
        opt.value = String(v);
        opt.textContent = String(v);
        spotsSelect.appendChild(opt);
      }
    }
    spotsSelect.value = String(isChainFk ? chainK : numSpots);
  }

  function setSelectDisabled(wrapEl, selectEl, disabled, tooltip) {
    selectEl.disabled = !!disabled;
    wrapEl.classList.toggle('is-disabled', !!disabled);
    if (tooltip) wrapEl.title = tooltip;
  }

  function updateUI() {
    const isBrussels = state.variant === 'brussels';
    const isChainFk = state.preset === 'chain_fk';
    const surf = state.surface || 'plane';
    const n = state.initialSpots;
    const m = state.moveCount;

    gameTitle.textContent = isBrussels ? 'Brussels Sprouts' : 'Sprouts';

    // Zero-jump toolbar: keep every slot visible & fixed-width, disable inapplicable selects
    const presetDisabled = isBrussels || surf !== 'plane';
    setSelectDisabled(
      presetWrap,
      presetSelect,
      presetDisabled,
      presetDisabled
        ? isBrussels
          ? 'Chain F_k preset is only available in planar Sprouts'
          : 'Chain F_k preset is only available on the Plane'
        : 'Starting configuration: isolated spots or Chain F_k single-boundary face'
    );

    spotsLabel.textContent = isChainFk ? 'Len k' : isBrussels ? 'Crosses' : 'Spots';
    spotsWrap.title = isChainFk
      ? 'Number of 1-life boundary spots k in the single-boundary face F_k'
      : isBrussels
        ? 'Number of starting crosses (each has 4 open arms)'
        : 'Number of starting spots';
    syncSpotsSelectOptions(isChainFk);

    const lifeDisabled = isBrussels || isChainFk;
    setSelectDisabled(
      lifeWrap,
      lifeSelect,
      lifeDisabled,
      lifeDisabled
        ? isBrussels
          ? 'Brussels Sprouts always uses 4-arm crosses'
          : 'Chain F_k always uses 1-life boundary spots (3-Sprouts)'
        : 'Initial spot lives k (k=2: 2-Sprouts; k=3: standard 3-Sprouts; k=4: (4,1)-Sprouts)'
    );

    const surfaceDisabled = isChainFk;
    setSelectDisabled(
      surfaceWrap,
      surfaceSelect,
      surfaceDisabled,
      surfaceDisabled
        ? 'Chain F_k single-boundary face is defined on the Plane'
        : 'Topological surface: Plane, Flat-Square Torus, or Klein Bottle'
    );

    const firstDisabled = mode !== '1p';
    setSelectDisabled(
      firstTurnWrap,
      firstTurnSelect,
      firstDisabled,
      firstDisabled
        ? 'Turn order selection is only used in 1P (vs AI) mode'
        : 'Choose whether you or the computer moves first'
    );

    if (isBrussels) {
      const base = 5 * n - 2;
      if (surf === 'plane') {
        const rem = Math.max(0, base - m);
        livesPill.textContent = `χ=2 · ${m}/${base} (${rem} left)`;
        livesPill.title = `Plane (χ=2): ${m} of ${base} moves played, ${rem} remaining (${4 * n} invariant open arms)`;
      } else if (surf === 'torus') {
        livesPill.textContent = `χ=0 (T²) · ${m} / [${base}..${5 * n}]`;
        livesPill.title = `Torus (χ=0): ${m} moves played (even-parity range ${base}..${5 * n})`;
      } else {
        livesPill.textContent = `χ=0 (K²) · ${m} / [${base}..${5 * n}]`;
        livesPill.title = `Klein Bottle (χ=0): ${m} moves played (mixed-parity range ${base}..${5 * n})`;
      }
    } else if (isChainFk) {
      const lives = E.getTotalLives(state);
      const mod = n % 3;
      const gHint = mod === 0 ? 'G=0 · P2' : mod === 2 ? 'G=1 · P1' : 'G≥2 · P1';
      livesPill.textContent = `F_${n} (${gHint}) · ${lives} ${lives === 1 ? 'life' : 'lives'} · ${m}m`;
      livesPill.title = `Chain F_${n}: single-boundary face of ${n} 1-life spots (period-3 rhythm: ${mod === 0 ? 'P2 win' : 'P1 win'} in Normal play)`;
    } else {
      const lives = E.getTotalLives(state);
      const surfPrefix = surf === 'torus' ? 'T² · ' : surf === 'klein' ? 'K² · ' : '';
      livesPill.textContent = `${surfPrefix}${lives} ${lives === 1 ? 'life' : 'lives'} · ${m}m`;
      livesPill.title = 'Remaining lives across all spots';
    }

    mode1P.classList.toggle('active', mode === '1p');
    mode2P.classList.toggle('active', mode === '2p');
    variantSprouts.classList.toggle('active', !isBrussels);
    variantBrussels.classList.toggle('active', isBrussels);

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
      const survNoun = isBrussels ? 'open arm' : 'surviving spot';
      gameOverSub.textContent =
        `No legal moves left after ${state.moveCount} moves (${ruleName}, ${survCount} ${survNoun}${survCount === 1 ? '' : 's'}).`;
      gameOverBanner.hidden = false;
    } else {
      gameOverBanner.hidden = true;
      if (state.currentPlayer === 2) statusText.classList.add('p2');
      const targetNoun = isBrussels ? 'open arms' : 'live spots';
      if (aiBusy) {
        statusText.textContent = 'Computer is thinking...';
      } else if (mode === '1p') {
        statusText.textContent =
          state.currentPlayer === aiPlayer
            ? "Computer's turn"
            : `Your turn — drag or click ${targetNoun}`;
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
    selectedSpotId = -1;
    hintAnim = null;
    updateUI();
    render();

    if (!state.gameOver && mode === '1p' && state.currentPlayer === aiPlayer) {
      scheduleAITurn();
    }
    return true;
  }

  function animateAndCommitMove(uId, vId, pts, durationMs, isAI) {
    const clipped = E.clipWrappedPolyline(pts, state.surface || 'plane');
    const animSegments =
      clipped.segments && clipped.segments.length > 0 ? clipped.segments : [pts];
    const startTime = performance.now();
    const duration = durationMs || 280;
    const movePlayer = state.currentPlayer;
    anim = {
      segments: animSegments,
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
        if (isAI) aiBusy = false;
        commitMove(uId, vId, pts, isAI);
      }
    }
    requestAnimationFrame(step);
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
      const startTime = performance.now();
      const duration = 420;
      const movePlayer = state.currentPlayer;
      const animSegments =
        move.segments && move.segments.length > 0 ? move.segments : [move.pts];
      anim = {
        segments: animSegments,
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
    if (aiBusy || anim || history.length === 0) return;
    selectedSpotId = -1;
    hintAnim = null;
    if (mode === '1p') {
      let target = history.pop();
      while (target.currentPlayer === aiPlayer && history.length > 0) {
        target = history.pop();
      }
      state = target;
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
    const hintSegments =
      move.segments && move.segments.length > 0 ? move.segments : [move.pts];
    hintAnim = {
      segments: hintSegments,
      expiresAt: performance.now() + 2600,
    };
    const noun = state.variant === 'brussels' ? 'open arms' : 'spots';
    showToast(`Hint: try connecting the highlighted ${noun}`, false, 2400);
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
    if (state.gameOver || aiBusy || anim) return false;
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
      pointerDownInfo = null;
      selectedSpotId = -1;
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
    const hitRadius = Math.max(E.SPOT_RADIUS + 14, 24 / view.scale);
    const spotId = findSpotNear(wp, hitRadius);

    pointerDownInfo = {
      pointerId: ev.pointerId,
      clientX: ev.clientX,
      clientY: ev.clientY,
      maxDragDist: 0,
      spotId,
    };

    if (canHumanDraw() && spotId !== -1 && E.isSpotLive(state.spots[spotId])) {
      const sp = state.spots[spotId];
      drawing = {
        uId: spotId,
        pts: [{ x: sp.x, y: sp.y }],
        segments: [[{ x: sp.x, y: sp.y }]],
        portals: [],
        endTip: { x: sp.x, y: sp.y },
        valid: true,
        reason: null,
        hitPoint: null,
        hoverTargetId: -1,
        previewLoc: null,
        previewCrossbar: null,
      };
      render();
    } else if (spotId !== -1 && !E.isSpotLive(state.spots[spotId])) {
      selectedSpotId = -1;
      const msg = state.variant === 'brussels'
        ? 'Connect from a bright teal open arm tip'
        : 'That spot is dead (no lives left)';
      showToast(msg, true, 1600);
      render();
    } else {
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

    if (pointerDownInfo && pointerDownInfo.pointerId === ev.pointerId) {
      const dragD = Math.hypot(
        ev.clientX - pointerDownInfo.clientX,
        ev.clientY - pointerDownInfo.clientY
      );
      if (dragD > pointerDownInfo.maxDragDist) {
        pointerDownInfo.maxDragDist = dragD;
      }
      if (pointerDownInfo.maxDragDist >= 10 && selectedSpotId !== -1) {
        selectedSpotId = -1;
      }
    }

    const wp = screenToWorld(ev.clientX, ev.clientY);

    if (drawing) {
      const last = drawing.pts[drawing.pts.length - 1];
      if (E.dist(last, wp) >= 6) {
        drawing.pts.push(wp);
        drawing.pts = E.snipSelfIntersections(drawing.pts);
      }

      const clipped = E.clipWrappedPolyline(drawing.pts, state.surface || 'plane');
      drawing.segments = clipped.segments;
      drawing.portals = clipped.portals;
      drawing.endTip = clipped.endTip || wp;

      // Check if wrapped stroke tip is hovering over a valid target spot (generous magnetic snap)
      const snapRadius = Math.max(E.SPOT_RADIUS + 18, 28 / view.scale);
      const targetId = findSpotNear(drawing.endTip, snapRadius);
      let targetValid = false;
      if (targetId !== -1 && E.isSpotLive(state.spots[targetId])) {
        if (targetId !== drawing.uId) {
          targetValid = true;
        } else if (
          E.spotLives(state.spots[targetId]) >= 2 &&
          E.segmentsTotalLength(drawing.segments) >= 52
        ) {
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
        drawing.previewCrossbar = res.valid ? res.crossbar : null;
        if (res.segments) drawing.segments = res.segments;
        if (res.portals) drawing.portals = res.portals;
      } else {
        const res = E.validateStroke(state, drawing.uId, -1, drawing.pts, false);
        drawing.valid = res.valid;
        drawing.reason = res.reason;
        drawing.hitPoint = res.hitPoint;
        drawing.hoverTargetId = -1;
        drawing.previewLoc = null;
        drawing.previewCrossbar = null;
        if (res.segments) drawing.segments = res.segments;
        if (res.portals) drawing.portals = res.portals;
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
    const hitRadius = Math.max(18, 22 / view.scale);
    const prevHover = hoverSpotId;
    hoverSpotId = canHumanDraw() ? findSpotNear(wp, hitRadius) : -1;
    if (hoverSpotId !== prevHover) render();
  });

  function finishPointer(ev) {
    activePointers.delete(ev.pointerId);
    if (activePointers.size < 2) pinchState = null;

    const downInfo =
      pointerDownInfo && pointerDownInfo.pointerId === ev.pointerId ? pointerDownInfo : null;
    if (downInfo) pointerDownInfo = null;

    const wasClick = ev.type === 'pointerup' && downInfo && downInfo.maxDragDist < 10;

    if (wasClick) {
      drawing = null;
      panning = null;
      if (canHumanDraw()) {
        const wp = screenToWorld(ev.clientX, ev.clientY);
        const clickRadius = Math.max(E.SPOT_RADIUS + 14, 24 / view.scale);
        const uId = downInfo.spotId !== -1 ? downInfo.spotId : findSpotNear(wp, clickRadius);
        if (uId !== -1 && E.isSpotLive(state.spots[uId])) {
          if (selectedSpotId === -1) {
            selectedSpotId = uId;
            const msg =
              state.variant === 'brussels'
                ? 'Arm selected — click another open arm to connect'
                : 'Spot selected — click another live spot to connect, or click again for a loop';
            showToast(msg, false, 2400);
            render();
            return;
          }
          const fromId = selectedSpotId;
          if (
            uId === fromId &&
            (state.variant === 'brussels' || E.spotLives(state.spots[uId]) < 2)
          ) {
            selectedSpotId = -1;
            render();
            return;
          }
          const curves = AI.findValidCurvesForPair(state, fromId, uId);
          selectedSpotId = -1;
          if (curves && curves.length > 0) {
            animateAndCommitMove(fromId, uId, curves[0], 260, false);
          } else {
            showToast('No non-crossing path between those spots', true, 2200);
            render();
          }
          return;
        }
        // Clicked on empty space -> deselect
        if (selectedSpotId !== -1) {
          selectedSpotId = -1;
          render();
        }
      }
      return;
    }

    if (drawing) {
      const d = drawing;
      drawing = null;
      selectedSpotId = -1;
      const wp = screenToWorld(ev.clientX, ev.clientY);
      const tip = d.endTip || wp;
      const snapRadius = Math.max(E.SPOT_RADIUS + 18, 28 / view.scale);
      const targetId = d.hoverTargetId !== -1 ? d.hoverTargetId : findSpotNear(tip, snapRadius);
      const minLen = state.variant === 'brussels' ? 12 : 18;

      if (targetId !== -1 && E.segmentsTotalLength(d.segments) >= minLen) {
        let finalPts = d.pts;
        if (d.pts.length > 4) {
          const simplified = E.simplifyStroke(d.pts, 1.6);
          if (E.validateStroke(state, d.uId, targetId, simplified, true).valid) {
            finalPts = simplified;
          }
        }
        commitMove(d.uId, targetId, finalPts, false);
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

  // ---------- Rendering Helpers ----------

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

  function drawArrowChevron(cx, cy, angle, size, color) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(-size, -size * 0.72);
    ctx.lineTo(size * 0.6, 0);
    ctx.lineTo(-size, size * 0.72);
    ctx.stroke();
    ctx.restore();
  }

  function drawSurfaceFrame(surf) {
    const { x0, y0, w, h, x1, y1 } = E.SURFACE_BOX;
    const isKlein = surf === 'klein';
    const lrColor = isKlein ? KLEIN_LR_COLOR : TORUS_LR_COLOR;

    // Subtle shaded exterior so the fundamental square pops
    ctx.save();
    ctx.fillStyle = 'rgba(241, 245, 249, 0.72)';
    ctx.beginPath();
    ctx.rect(-2000, -2000, 4800, 4600);
    ctx.rect(x0, y0, w, h);
    ctx.fill('evenodd');

    // Clean interior
    ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
    ctx.fillRect(x0, y0, w, h);

    ctx.lineWidth = 3.2;

    // Top & Bottom edges: Teal, single right arrows (-> top, -> bottom)
    ctx.strokeStyle = TB_EDGE_COLOR;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y0);
    ctx.moveTo(x0, y1);
    ctx.lineTo(x1, y1);
    ctx.stroke();
    drawArrowChevron((x0 + x1) * 0.5, y0, 0, 7, TB_EDGE_COLOR);
    drawArrowChevron((x0 + x1) * 0.5, y1, 0, 7, TB_EDGE_COLOR);

    // Left & Right edges: Torus Indigo (up/up), Klein Amber (up left / down right)
    ctx.strokeStyle = lrColor;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x0, y1);
    ctx.moveTo(x1, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();

    const midY = (y0 + y1) * 0.5;
    // Left edge: double up arrows
    drawArrowChevron(x0, midY - 7, -Math.PI / 2, 6.5, lrColor);
    drawArrowChevron(x0, midY + 7, -Math.PI / 2, 6.5, lrColor);

    // Right edge: double up (Torus) or double down (Klein)
    const rightAngle = isKlein ? Math.PI / 2 : -Math.PI / 2;
    drawArrowChevron(x1, midY - 7, rightAngle, 6.5, lrColor);
    drawArrowChevron(x1, midY + 7, rightAngle, 6.5, lrColor);

    // Subtle corner markers
    const corners = [
      [x0, y0], [x1, y0], [x0, y1], [x1, y1],
    ];
    ctx.fillStyle = '#64748b';
    for (const [cx, cy] of corners) {
      ctx.beginPath();
      ctx.arc(cx, cy, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Compact surface label above top-left corner
    ctx.font = '600 11px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.fillStyle = '#64748b';
    ctx.fillText(
      isKlein
        ? 'Klein Bottle (K², χ=0) — drag across edges to wrap (Left/Right flips vertically)'
        : 'Flat-Square Torus (T², χ=0) — drag across edges to wrap around',
      x0,
      y0 - 12
    );

    ctx.restore();
  }

  function drawPortalRing(pt, color) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = color;
    ctx.stroke();
    ctx.restore();
  }

  /**
   * Renders glowing ghost portal exit previews on opposite edges of SURFACE_BOX
   * whenever the active freehand tip approaches within 52px of a Torus/Klein edge.
   */
  function drawPortalPreview(tip, surf) {
    if (!tip || (surf !== 'torus' && surf !== 'klein')) return;
    const { x0, y0, x1, y1 } = E.SURFACE_BOX;
    const isKlein = surf === 'klein';
    const lrColor = isKlein ? KLEIN_LR_COLOR : TORUS_LR_COLOR;
    const THRESH = 52;

    const previews = [];
    const dLeft = tip.x - x0;
    const dRight = x1 - tip.x;
    const dTop = tip.y - y0;
    const dBottom = y1 - tip.y;

    if (dLeft >= 0 && dLeft <= THRESH) {
      const ey = isKlein ? y0 + y1 - tip.y : tip.y;
      previews.push({
        ex: x1,
        ey,
        inAngle: Math.PI, // points left into box
        color: lrColor,
        alpha: 0.45 + 0.55 * (1 - dLeft / THRESH),
      });
    }
    if (dRight >= 0 && dRight <= THRESH) {
      const ey = isKlein ? y0 + y1 - tip.y : tip.y;
      previews.push({
        ex: x0,
        ey,
        inAngle: 0, // points right into box
        color: lrColor,
        alpha: 0.45 + 0.55 * (1 - dRight / THRESH),
      });
    }
    if (dTop >= 0 && dTop <= THRESH) {
      previews.push({
        ex: tip.x,
        ey: y1,
        inAngle: -Math.PI / 2, // points up into box
        color: TB_EDGE_COLOR,
        alpha: 0.45 + 0.55 * (1 - dTop / THRESH),
      });
    }
    if (dBottom >= 0 && dBottom <= THRESH) {
      previews.push({
        ex: tip.x,
        ey: y0,
        inAngle: Math.PI / 2, // points down into box
        color: TB_EDGE_COLOR,
        alpha: 0.45 + 0.55 * (1 - dBottom / THRESH),
      });
    }

    for (const p of previews) {
      ctx.save();
      ctx.globalAlpha = p.alpha;

      // Soft outer glow halo
      ctx.beginPath();
      ctx.arc(p.ex, p.ey, 13, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = p.alpha * 0.22;
      ctx.fill();

      // Crisp ghost portal ring
      ctx.globalAlpha = p.alpha;
      ctx.beginPath();
      ctx.arc(p.ex, p.ey, 6.5, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.lineWidth = 2.6;
      ctx.strokeStyle = p.color;
      ctx.stroke();

      // Inward arrow showing exact re-entry direction
      const ax = p.ex + Math.cos(p.inAngle) * 18;
      const ay = p.ey + Math.sin(p.inAngle) * 18;
      ctx.beginPath();
      ctx.moveTo(p.ex + Math.cos(p.inAngle) * 7.5, p.ey + Math.sin(p.inAngle) * 7.5);
      ctx.lineTo(ax, ay);
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 2.4;
      ctx.stroke();
      drawArrowChevron(ax, ay, p.inAngle, 5.5, p.color);

      ctx.restore();
    }
  }

  function strokePolyline(pts, maxLength) {
    if (!pts || pts.length < 2) return 0;
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    if (maxLength === undefined) {
      for (let i = 1; i < pts.length; i++) {
        ctx.lineTo(pts[i].x, pts[i].y);
      }
      ctx.stroke();
      return E.polylineLength(pts);
    }
    let acc = 0;
    for (let i = 1; i < pts.length; i++) {
      const seg = E.dist(pts[i - 1], pts[i]);
      if (acc + seg >= maxLength) {
        const t = seg > 1e-6 ? (maxLength - acc) / seg : 0;
        ctx.lineTo(
          pts[i - 1].x + t * (pts[i].x - pts[i - 1].x),
          pts[i - 1].y + t * (pts[i].y - pts[i - 1].y)
        );
        ctx.stroke();
        return maxLength;
      }
      ctx.lineTo(pts[i].x, pts[i].y);
      acc += seg;
    }
    ctx.stroke();
    return acc;
  }

  function strokeSegments(segments, maxFraction) {
    if (!segments || segments.length === 0) return;
    if (maxFraction === undefined || maxFraction >= 1) {
      for (let s = 0; s < segments.length; s++) {
        strokePolyline(segments[s]);
      }
      return;
    }
    const total = E.segmentsTotalLength(segments);
    let remain = total * maxFraction;
    for (let s = 0; s < segments.length && remain > 0; s++) {
      const segLen = E.polylineLength(segments[s]);
      if (segLen <= remain) {
        strokePolyline(segments[s]);
        remain -= segLen;
      } else {
        strokePolyline(segments[s], remain);
        remain = 0;
      }
    }
  }

  function drawSegmentPortals(segments, color) {
    if (!segments || segments.length <= 1) return;
    for (let s = 0; s < segments.length - 1; s++) {
      const cur = segments[s];
      const next = segments[s + 1];
      if (cur.length > 0) drawPortalRing(cur[cur.length - 1], color);
      if (next.length > 0) drawPortalRing(next[0], color);
    }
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

    const isCurved = state.surface && state.surface !== 'plane';
    const isBrussels = state.variant === 'brussels';

    // 0. Flat-square surface frame (Torus / Klein Bottle) or Chain F_k interior arena
    if (isCurved) {
      drawSurfaceFrame(state.surface);
    } else if (state.preset === 'chain_fk' && state.arenaPoly && state.arenaPoly.length >= 3) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(state.arenaPoly[0].x, state.arenaPoly[0].y);
      for (let i = 1; i < state.arenaPoly.length; i++) {
        ctx.lineTo(state.arenaPoly[i].x, state.arenaPoly[i].y);
      }
      ctx.closePath();
      ctx.fillStyle = '#f8fafc';
      ctx.fill();
      ctx.font = '600 11px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
      ctx.fillStyle = '#64748b';
      ctx.textAlign = 'center';
      ctx.fillText(
        `Chain F_${state.initialSpots} — play stays inside the boundary`,
        E.WORLD_W * 0.5,
        74
      );
      ctx.restore();
    }

    // 1. Existing edges
    for (let i = 0; i < state.edges.length; i++) {
      const edge = state.edges[i];
      const segs = E.edgeSegments(edge);
      const color = edge.isBoundary
        ? BOUNDARY_COLOR
        : edge.player === 0
          ? STUB_COLOR
          : edge.player === 1
            ? P1_COLOR
            : P2_COLOR;
      ctx.strokeStyle = color;
      ctx.lineWidth = edge.isBoundary ? 3.2 : edge.isStub || edge.isCrossbar ? 3.0 : 3.4;
      strokeSegments(segs);
      if (isCurved && segs.length > 1) {
        drawSegmentPortals(segs, color);
      }
    }

    // 2. Hint curve (if active)
    if (hintAnim) {
      ctx.save();
      ctx.strokeStyle = HINT_COLOR;
      ctx.lineWidth = 3.6;
      ctx.setLineDash([8, 7]);
      strokeSegments(hintAnim.segments);
      ctx.restore();
      if (isCurved) drawSegmentPortals(hintAnim.segments, HINT_COLOR);
    }

    // 3. AI animated curve (if active)
    if (anim) {
      const col = anim.player === 1 ? P1_COLOR : P2_COLOR;
      ctx.strokeStyle = col;
      ctx.lineWidth = 3.8;
      strokeSegments(anim.segments, anim.progress);
      if (isCurved && anim.segments.length > 1 && anim.progress > 0.3) {
        drawSegmentPortals(anim.segments, col);
      }
    }

    // 4. Active human stroke
    if (drawing && drawing.segments && drawing.segments.length > 0) {
      const activeColor = state.currentPlayer === 1 ? P1_COLOR : P2_COLOR;
      const strokeCol = drawing.valid ? activeColor : '#dc2626';
      ctx.strokeStyle = strokeCol;
      ctx.lineWidth = 3.8;
      ctx.globalAlpha = drawing.valid ? 0.9 : 0.85;
      strokeSegments(drawing.segments);
      ctx.globalAlpha = 1;

      if (isCurved && drawing.endTip) {
        drawPortalPreview(drawing.endTip, state.surface);
      }

      if (isCurved && drawing.segments.length > 1) {
        drawSegmentPortals(drawing.segments, strokeCol);
        // Show subtle head dot at wrapped tip so player can steer cleanly onto target spot
        if (drawing.endTip) {
          ctx.beginPath();
          ctx.arc(drawing.endTip.x, drawing.endTip.y, 5, 0, Math.PI * 2);
          ctx.fillStyle = strokeCol;
          ctx.fill();
        }
      }

      if (drawing.valid && drawing.previewLoc) {
        if (isBrussels && drawing.previewCrossbar) {
          const cb = drawing.previewCrossbar;
          ctx.save();
          ctx.strokeStyle = ARM_COLOR;
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.moveTo(cb.tipL.x, cb.tipL.y);
          ctx.lineTo(cb.tipR.x, cb.tipR.y);
          ctx.stroke();
          for (const tip of [cb.tipL, cb.tipR]) {
            ctx.beginPath();
            ctx.arc(tip.x, tip.y, 5, 0, Math.PI * 2);
            ctx.fillStyle = '#ffffff';
            ctx.fill();
            ctx.stroke();
          }
          ctx.restore();
        } else {
          ctx.beginPath();
          ctx.arc(drawing.previewLoc.x, drawing.previewLoc.y, 7.5, 0, Math.PI * 2);
          ctx.fillStyle = '#ffffff';
          ctx.fill();
          ctx.lineWidth = 2.6;
          ctx.strokeStyle = LIVE_COLOR;
          ctx.stroke();
        }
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

    // 5. Spots / Brussels Hubs & Open Arms
    const survivorSet = new Set(state.survivors || []);
    for (let i = 0; i < state.spots.length; i++) {
      const sp = state.spots[i];
      const lives = E.spotLives(sp);
      const isLive = lives > 0;
      const isHovered =
        (hoverSpotId === i && isLive) ||
        (drawing && (drawing.uId === i || drawing.hoverTargetId === i));
      const isSelected = selectedSpotId === i && isLive;
      const isSurvivor = state.gameOver && survivorSet.has(i);

      if (isBrussels) {
        // Closed arm tips render as seamless curve continuations (no dot)
        if (sp.isArm && !isLive) continue;

        if (sp.isHub) {
          // Crisp crossbar junction hub
          ctx.beginPath();
          ctx.arc(sp.x, sp.y, 4.2, 0, Math.PI * 2);
          ctx.fillStyle = '#0f172a';
          ctx.fill();
          ctx.lineWidth = 1.6;
          ctx.strokeStyle = '#ffffff';
          ctx.stroke();
          continue;
        }

        // Live open arm tip (bright teal dot)
        if (isSelected) {
          ctx.save();
          ctx.beginPath();
          ctx.arc(sp.x, sp.y, 14, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(217, 119, 6, 0.22)';
          ctx.fill();
          ctx.lineWidth = 2.4;
          ctx.strokeStyle = HINT_COLOR;
          ctx.stroke();
          ctx.restore();
        } else if (isHovered || isSurvivor) {
          ctx.beginPath();
          ctx.arc(sp.x, sp.y, 12.5, 0, Math.PI * 2);
          ctx.fillStyle = isSurvivor ? 'rgba(13, 148, 136, 0.24)' : 'rgba(37, 99, 235, 0.18)';
          ctx.fill();
        }
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, 6.5, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
        ctx.lineWidth = 2.6;
        ctx.strokeStyle = ARM_COLOR;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(sp.x, sp.y, 2.5, 0, Math.PI * 2);
        ctx.fillStyle = ARM_DOT_COLOR;
        ctx.fill();
        continue;
      }

      // Standard k-Sprouts spot rendering
      if (isSelected) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, E.SPOT_RADIUS + 8, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(217, 119, 6, 0.22)';
        ctx.fill();
        ctx.lineWidth = 2.6;
        ctx.strokeStyle = HINT_COLOR;
        ctx.stroke();
        ctx.restore();
      } else if (isHovered || isSurvivor) {
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, E.SPOT_RADIUS + 7, 0, Math.PI * 2);
        ctx.fillStyle = isSurvivor ? 'rgba(15, 118, 110, 0.22)' : 'rgba(37, 99, 235, 0.16)';
        ctx.fill();
      }

      ctx.beginPath();
      ctx.arc(sp.x, sp.y, isLive ? E.SPOT_RADIUS : E.SPOT_RADIUS - 2, 0, Math.PI * 2);
      ctx.fillStyle = isLive ? '#ffffff' : DEAD_COLOR;
      ctx.fill();
      ctx.lineWidth = isLive ? 3 : 2;
      ctx.strokeStyle = isLive ? LIVE_COLOR : '#334155';
      ctx.stroke();

      // Life pips inside live spots (1, 2, 3, or 4 neat dots)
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
        } else if (lives === 3) {
          for (let k = 0; k < 3; k++) {
            const a = -Math.PI / 2 + (2 * Math.PI * k) / 3;
            ctx.beginPath();
            ctx.arc(sp.x + 4.3 * Math.cos(a), sp.y + 4.3 * Math.sin(a), 2.2, 0, Math.PI * 2);
            ctx.fill();
          }
        } else {
          // 4 lives: neat 2x2 square pattern
          const off = 3.5;
          const pts4 = [
            [-off, -off],
            [off, -off],
            [-off, off],
            [off, off],
          ];
          for (const [dx, dy] of pts4) {
            ctx.beginPath();
            ctx.arc(sp.x + dx, sp.y + dy, 2.0, 0, Math.PI * 2);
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

  variantSprouts.addEventListener('click', () => {
    if (variant === 'sprouts') return;
    variant = 'sprouts';
    startNewGame();
  });

  variantBrussels.addEventListener('click', () => {
    if (variant === 'brussels') return;
    variant = 'brussels';
    if (preset === 'chain_fk') {
      preset = 'spots';
      presetSelect.value = 'spots';
    }
    startNewGame();
  });

  presetSelect.addEventListener('change', () => {
    preset = presetSelect.value === 'chain_fk' ? 'chain_fk' : 'spots';
    if (preset === 'chain_fk') {
      surface = 'plane';
      surfaceSelect.value = 'plane';
    }
    startNewGame();
  });

  spotsSelect.addEventListener('change', () => {
    const val = parseInt(spotsSelect.value, 10);
    if (spotsSelectMode === 'chain') {
      chainK = val || 6;
    } else {
      numSpots = val || 3;
    }
    startNewGame();
  });

  lifeSelect.addEventListener('change', () => {
    lifeK = parseInt(lifeSelect.value, 10) || 3;
    startNewGame();
  });

  surfaceSelect.addEventListener('change', () => {
    surface = surfaceSelect.value || 'plane';
    if (surface !== 'plane' && preset === 'chain_fk') {
      preset = 'spots';
      presetSelect.value = 'spots';
    }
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
  if (typeof ResizeObserver !== 'undefined' && canvas.parentElement) {
    const resizeObserver = new ResizeObserver(() => {
      resizeCanvas();
    });
    resizeObserver.observe(canvas.parentElement);
  }

  // Initialize
  startNewGame();
  resizeCanvas();
  requestAnimationFrame(() => resizeCanvas());
})(window);
