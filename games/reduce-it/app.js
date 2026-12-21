// Interactive Canvas controller for ReduceIt (shared across Web & Android WebView)
(function () {
  'use strict';

  const { Puzzle, RenderOptions, MIN_ZOOM, MAX_ZOOM } = window.ReduceItEngine;
  const PUZZLES = window.REDUCE_IT_PUZZLES || [];
  const MIN_PUZZLE = 1;
  const MAX_PUZZLE = PUZZLES.length;
  const MEMORY_SIZE = 1000;
  const TOUCH_SLOP = 8; // CSS px
  const KEY_CURRENT_PUZZLE = 'reduceit_current_puzzle';
  const KEY_PUZZLE_PREFIX = 'reduceit_state_';

  const canvas = document.getElementById('graphCanvas');
  const ctx = canvas.getContext('2d');
  const titleEl = document.getElementById('puzzleTitle');
  const statsEl = document.getElementById('puzzleStats');
  const victoryEl = document.getElementById('victoryBanner');
  const progressFill = document.getElementById('progressFill');
  const zoomSlider = document.getElementById('zoomSlider');
  const helpSidebar = document.getElementById('helpSidebar');
  const sidebarBackdrop = document.getElementById('sidebarBackdrop');
  const btnSidebarClose = document.getElementById('btnSidebarClose');
  const restartModal = document.getElementById('restartModal');

  const rOps = new RenderOptions();
  let puzzleNum = 1;
  let initialEdges = 1;
  let puzzle = new Puzzle();
  let history = [];
  let selectedVertices = new Set();

  // Pointer & pinch tracking
  const activePointers = new Map(); // pointerId -> {x, y}
  let primaryPointerId = null;
  let clickedVertex = null;
  let isDownOnVertex = false;
  let isVertexMoving = false;
  let downRawX = 0;
  let downRawY = 0;
  let lastRawX = 0;
  let lastRawY = 0;
  let wasPinching = false;
  let lastPinchDist = 0;

  function storageGet(key) {
    try {
      return window.localStorage.getItem(key);
    } catch (_) {
      return null;
    }
  }

  function storageSet(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch (_) {
      // ignore quota / private-mode errors
    }
  }

  function clearSelection() {
    for (const v of selectedVertices) {
      v.status = 0;
    }
    selectedVertices.clear();
  }

  function savePuzzle() {
    storageSet(KEY_PUZZLE_PREFIX + puzzleNum, JSON.stringify(puzzle.toData()));
    storageSet(KEY_CURRENT_PUZZLE, String(puzzleNum));
  }

  function addHistoryState() {
    history.push(puzzle.toData());
    if (history.length > MEMORY_SIZE) {
      history.shift();
    }
  }

  function getInitialPuzzleData(num) {
    const raw = PUZZLES[num - 1];
    return {
      n: raw.n,
      moves: 0,
      bestMoves: window.ReduceItEngine.INF,
      positions: raw.positions.map((p) => [p[0], p[1]]),
      neighbors: raw.neighbors.map((arr) => arr.slice()),
    };
  }

  function fitInitialViewport() {
    // Fit the 0..800 initial puzzle coordinate range nicely inside the canvas
    const w = canvas.clientWidth || 360;
    const h = canvas.clientHeight || 480;
    const scale = Math.min((w - 48) / 800, (h - 48) / 800, 1.0);
    rOps.setZoom(Math.max(MIN_ZOOM, scale));
    rOps.offsetX = Math.max(24, (w - 800 * rOps.zoom) / 2);
    rOps.offsetY = Math.max(24, (h - 800 * rOps.zoom) / 2);
    syncSlider();
  }

  function startPuzzle(forget) {
    const initData = getInitialPuzzleData(puzzleNum);
    const initPuzzle = new Puzzle();
    initPuzzle.initFromData(initData);
    initialEdges = Math.max(1, initPuzzle.edgeCount());

    let dataToLoad = initData;
    if (!forget) {
      const saved = storageGet(KEY_PUZZLE_PREFIX + puzzleNum);
      if (saved) {
        try {
          dataToLoad = JSON.parse(saved);
        } catch (_) {
          dataToLoad = initData;
        }
      }
    }

    puzzle = new Puzzle();
    puzzle.initFromData(dataToLoad);
    history = [];
    addHistoryState();
    clearSelection();
    fitInitialViewport();
    updateUI();
    render();
  }

  function updateUI() {
    titleEl.textContent = 'Puzzle ' + puzzleNum;
    statsEl.textContent = 'moves = ' + puzzle.moves + ', best = ' + puzzle.bestMovesString();
    victoryEl.textContent = puzzle.vertices.size === 0 ? 'Puzzle Solved!' : '';

    const curEdges = puzzle.edgeCount();
    const completed = puzzle.vertices.size === 0
      ? initialEdges
      : Math.max(0, Math.min(initialEdges, initialEdges - curEdges));
    progressFill.style.width = ((completed / initialEdges) * 100).toFixed(1) + '%';
  }

  function syncSlider() {
    const pct = Math.round(rOps.zoom * 100);
    zoomSlider.value = String(Math.max(25, Math.min(400, pct)));
  }

  function resizeCanvas() {
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(1, Math.round(rect.width * dpr));
    const h = Math.max(1, Math.round(rect.height * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    render();
  }

  function render() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    ctx.clearRect(0, 0, w, h);

    const ox = rOps.offsetX;
    const oy = rOps.offsetY;
    const z = rOps.zoom;

    // Draw edges
    ctx.save();
    ctx.strokeStyle = '#101010';
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (const v of puzzle.vertices) {
      const vx = z * v.x + ox;
      const vy = z * v.y + oy;
      for (const n of v.neighbors) {
        ctx.moveTo(vx, vy);
        ctx.lineTo(z * n.x + ox, z * n.y + oy);
      }
    }
    ctx.stroke();
    ctx.restore();

    // Draw vertices with soft glow
    const r = rOps.radius * rOps.radiusZoom;
    for (const v of puzzle.vertices) {
      const vx = z * v.x + ox;
      const vy = z * v.y + oy;
      ctx.save();
      ctx.shadowBlur = 8;
      if (v.status === 1) {
        ctx.fillStyle = 'rgb(0, 200, 100)';
        ctx.shadowColor = 'rgba(0, 200, 100, 0.7)';
      } else {
        ctx.fillStyle = 'rgb(240, 10, 10)';
        ctx.shadowColor = 'rgba(240, 10, 10, 0.7)';
      }
      ctx.beginPath();
      ctx.arc(vx, vy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function findVertexAt(ppos) {
    const maxSq = rOps.validSqDist();
    let best = null;
    let bestSq = maxSq;
    for (const v of puzzle.vertices) {
      const dx = v.x - ppos.x;
      const dy = v.y - ppos.y;
      const sq = dx * dx + dy * dy;
      if (sq < bestSq) {
        bestSq = sq;
        best = v;
      }
    }
    return best;
  }

  function canvasCoords(e) {
    const rect = canvas.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  }

  function pinchMetrics() {
    const pts = Array.from(activePointers.values());
    const dx = pts[1].x - pts[0].x;
    const dy = pts[1].y - pts[0].y;
    return {
      dist: Math.hypot(dx, dy),
      cx: (pts[0].x + pts[1].x) / 2,
      cy: (pts[0].y + pts[1].y) / 2,
    };
  }

  canvas.addEventListener('pointerdown', (e) => {
    canvas.setPointerCapture(e.pointerId);
    const pt = canvasCoords(e);
    activePointers.set(e.pointerId, pt);

    if (activePointers.size === 2) {
      wasPinching = true;
      primaryPointerId = null;
      isDownOnVertex = false;
      isVertexMoving = false;
      clickedVertex = null;
      lastPinchDist = pinchMetrics().dist;
      return;
    }

    if (activePointers.size === 1 && !wasPinching) {
      primaryPointerId = e.pointerId;
      downRawX = lastRawX = pt.x;
      downRawY = lastRawY = pt.y;
      const ppos = rOps.screenToGraph(pt.x, pt.y);
      clickedVertex = findVertexAt(ppos);
      isDownOnVertex = clickedVertex !== null;
      isVertexMoving = false;
    }
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!activePointers.has(e.pointerId)) return;
    const pt = canvasCoords(e);
    activePointers.set(e.pointerId, pt);

    if (activePointers.size >= 2) {
      const m = pinchMetrics();
      if (lastPinchDist > 1 && m.dist > 1) {
        rOps.zoomAround(m.dist / lastPinchDist, m.cx, m.cy);
        syncSlider();
        render();
      }
      lastPinchDist = m.dist;
      return;
    }

    if (wasPinching || e.pointerId !== primaryPointerId) return;

    if (isDownOnVertex && clickedVertex) {
      if (!isVertexMoving) {
        const dx = pt.x - downRawX;
        const dy = pt.y - downRawY;
        if (dx * dx + dy * dy > TOUCH_SLOP * TOUCH_SLOP) {
          isVertexMoving = true;
        }
      }
      if (isVertexMoving) {
        const ppos = rOps.screenToGraph(pt.x, pt.y);
        clickedVertex.x = ppos.x;
        clickedVertex.y = ppos.y;
        render();
      }
    } else {
      rOps.panBy(pt.x - lastRawX, pt.y - lastRawY);
      render();
    }
    lastRawX = pt.x;
    lastRawY = pt.y;
  });

  function finishPointer(e, canceled) {
    if (!activePointers.has(e.pointerId)) return;
    const pt = canvasCoords(e);
    activePointers.delete(e.pointerId);

    if (activePointers.size < 2) {
      lastPinchDist = 0;
    }
    if (wasPinching) {
      if (activePointers.size === 0) {
        wasPinching = false;
      }
      return;
    }
    if (e.pointerId !== primaryPointerId) return;
    primaryPointerId = null;

    if (canceled) {
      isDownOnVertex = false;
      isVertexMoving = false;
      clickedVertex = null;
      return;
    }

    const ppos = rOps.screenToGraph(pt.x, pt.y);
    const target = isVertexMoving ? clickedVertex : findVertexAt(ppos);
    if (!target) {
      isDownOnVertex = false;
      isVertexMoving = false;
      clickedVertex = null;
      return;
    }

    if (isVertexMoving) {
      addHistoryState();
    } else if (target.status === 0) {
      target.status = 1;
      selectedVertices.add(target);
      if (selectedVertices.size === 3) {
        if (puzzle.isDelta(selectedVertices)) {
          puzzle.deltaWye(selectedVertices);
          addHistoryState();
          updateUI();
        }
        clearSelection();
      }
    } else if (target.status === 1) {
      target.status = 0;
      selectedVertices.delete(target);
      if (target.neighbors.size <= 3) {
        clearSelection();
        puzzle.wyeDelta(target);
        addHistoryState();
        if (puzzle.vertices.size === 0) {
          puzzle.updateBestMoves();
        }
        updateUI();
      }
    }

    isDownOnVertex = false;
    isVertexMoving = false;
    clickedVertex = null;
    savePuzzle();
    render();
  }

  canvas.addEventListener('pointerup', (e) => finishPointer(e, false));
  canvas.addEventListener('pointercancel', (e) => finishPointer(e, true));

  // Desktop mouse wheel zoom around cursor
  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    const pt = canvasCoords(e);
    const factor = e.deltaY < 0 ? 1.12 : 1 / 1.12;
    rOps.zoomAround(factor, pt.x, pt.y);
    syncSlider();
    render();
  }, { passive: false });

  // Zoom controls
  zoomSlider.addEventListener('input', () => {
    const targetZoom = Number(zoomSlider.value) / 100.0;
    const cx = canvas.clientWidth / 2;
    const cy = canvas.clientHeight / 2;
    if (rOps.zoom > 0) {
      rOps.zoomAround(targetZoom / rOps.zoom, cx, cy);
    } else {
      rOps.setZoom(targetZoom);
    }
    render();
  });

  function stepZoom(delta) {
    const cx = canvas.clientWidth / 2;
    const cy = canvas.clientHeight / 2;
    const target = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, rOps.zoom + delta));
    rOps.zoomAround(target / rOps.zoom, cx, cy);
    syncSlider();
    render();
  }

  document.getElementById('btnZoomOut').addEventListener('click', () => stepZoom(-0.25));
  document.getElementById('btnZoomIn').addEventListener('click', () => stepZoom(0.25));

  // Navigation & action buttons
  document.getElementById('btnPrev').addEventListener('click', () => {
    savePuzzle();
    if (puzzleNum > MIN_PUZZLE) {
      puzzleNum -= 1;
      startPuzzle(false);
    }
  });

  document.getElementById('btnNext').addEventListener('click', () => {
    savePuzzle();
    if (puzzleNum < MAX_PUZZLE) {
      puzzleNum += 1;
      startPuzzle(false);
    }
  });

  document.getElementById('btnClear').addEventListener('click', () => {
    clearSelection();
    render();
  });

  document.getElementById('btnSpread').addEventListener('click', () => {
    if (puzzle.vertices.size === 0) return;
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (w <= 0 || h <= 0) return;
    let pad = Math.max(28, rOps.radius * rOps.radiusZoom * 2.2);
    if (pad * 2 >= w || pad * 2 >= h) pad = Math.min(w, h) * 0.1;
    const tl = rOps.screenToGraph(pad, pad);
    const br = rOps.screenToGraph(w - pad, h - pad);
    puzzle.spreadToBounds(tl.x, br.x, tl.y, br.y);
    addHistoryState();
    savePuzzle();
    render();
  });

  document.getElementById('btnUndo').addEventListener('click', () => {
    const bestMoves = puzzle.bestMoves;
    if (history.length > 1) {
      history.pop();
    }
    const last = history[history.length - 1];
    puzzle = new Puzzle();
    puzzle.initFromData(last);
    puzzle.bestMoves = bestMoves;
    clearSelection();
    updateUI();
    savePuzzle();
    render();
  });

  // Help sidebar (desktop highlight / mobile drawer)
  function closeSidebar() {
    if (helpSidebar) helpSidebar.classList.remove('open');
    if (sidebarBackdrop) sidebarBackdrop.hidden = true;
  }

  document.getElementById('btnHelp').addEventListener('click', () => {
    if (!helpSidebar) return;
    if (window.innerWidth < 900) {
      helpSidebar.classList.add('open');
      if (sidebarBackdrop) sidebarBackdrop.hidden = false;
    } else {
      helpSidebar.scrollTo({ top: 0, behavior: 'smooth' });
      helpSidebar.classList.add('flash');
      setTimeout(() => helpSidebar.classList.remove('flash'), 600);
    }
  });
  if (btnSidebarClose) btnSidebarClose.addEventListener('click', closeSidebar);
  if (sidebarBackdrop) sidebarBackdrop.addEventListener('click', closeSidebar);

  document.getElementById('btnRestart').addEventListener('click', () => { restartModal.hidden = false; });
  const closeRestart = () => { restartModal.hidden = true; };
  document.getElementById('btnRestartNo').addEventListener('click', closeRestart);
  document.getElementById('btnRestartCancelX').addEventListener('click', closeRestart);
  restartModal.addEventListener('click', (e) => { if (e.target === restartModal) closeRestart(); });
  document.getElementById('btnRestartYes').addEventListener('click', () => {
    closeRestart();
    const bestMoves = puzzle.bestMoves;
    startPuzzle(true);
    puzzle.bestMoves = bestMoves;
    updateUI();
    savePuzzle();
  });

  // Init
  const savedNum = parseInt(storageGet(KEY_CURRENT_PUZZLE) || '1', 10);
  if (savedNum >= MIN_PUZZLE && savedNum <= MAX_PUZZLE) {
    puzzleNum = savedNum;
  }
  window.addEventListener('resize', () => {
    if (window.innerWidth >= 900) closeSidebar();
    resizeCanvas();
  });
  if (typeof ResizeObserver !== 'undefined') {
    const ro = new ResizeObserver(() => resizeCanvas());
    ro.observe(canvas.parentElement);
  }
  resizeCanvas();
  startPuzzle(false);
})();
