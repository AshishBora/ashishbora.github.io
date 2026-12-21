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
  const btnMedial = document.getElementById('btnMedial');
  const medialBadge = document.getElementById('medialBadge');

  const MEDIAL_PALETTE = [
    '#6366f1', '#10b981', '#f59e0b', '#f43f5e', '#06b6d4',
    '#8b5cf6', '#ea580c', '#14b8a6', '#ec4899', '#84cc16',
  ];

  const rOps = new RenderOptions();
  let puzzleNum = 1;
  let initialEdges = 1;
  let puzzle = new Puzzle();
  let history = [];
  let selectedVertices = new Set();
  let showMedial = false;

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

  function computeMedialGraph() {
    const ox = rOps.offsetX;
    const oy = rOps.offsetY;
    const z = rOps.zoom;

    const vList = Array.from(puzzle.vertices);
    const vToIdx = new Map();
    vList.forEach((v, i) => vToIdx.set(v, i));

    const pts = vList.map((v) => ({ x: z * v.x + ox, y: z * v.y + oy }));

    // Build undirected edge list
    const edges = [];
    const inc = vList.map(() => []);
    for (let i = 0; i < vList.length; i++) {
      for (const nb of vList[i].neighbors) {
        const j = vToIdx.get(nb);
        if (j !== undefined && i < j) {
          const eid = edges.length;
          const mx = (pts[i].x + pts[j].x) * 0.5;
          const my = (pts[i].y + pts[j].y) * 0.5;
          const dx = pts[j].x - pts[i].x;
          const dy = pts[j].y - pts[i].y;
          const len = Math.max(1e-3, Math.hypot(dx, dy));
          edges.push({ u: i, v: j, mx, my, len });
          inc[i].push({ angle: Math.atan2(dy, dx), eid, other: j });
          inc[j].push({ angle: Math.atan2(-dy, -dx), eid, other: i });
        }
      }
    }

    if (edges.length === 0) {
      return { loops: 0, crossings: 0, edges, corners: [] };
    }

    // Sort incident edges around each vertex by increasing atan2 (consistent cyclic order)
    for (let i = 0; i < vList.length; i++) {
      inc[i].sort((a, b) => a.angle - b.angle);
    }

    // Build corner arcs and port -> corner mapping
    // Port key: `${u}:${eid}:${side}` where side is 'next' or 'prev'
    const corners = [];
    const portToCorner = new Map();

    for (let u = 0; u < vList.length; u++) {
      const list = inc[u];
      const d = list.length;
      if (d === 0) continue;
      for (let i = 0; i < d; i++) {
        const cur = list[i];
        const nxt = list[(i + 1) % d];
        const cid = corners.length;
        const p1 = `${u}:${cur.eid}:next`;
        const p2 = `${u}:${nxt.eid}:prev`;
        let wedge = nxt.angle - cur.angle;
        if (wedge <= 0) wedge += Math.PI * 2;
        corners.push({
          cid, u, d,
          e1: cur.eid, a1: cur.angle,
          e2: nxt.eid, a2: nxt.angle,
          wedge, p1, p2, loopIdx: -1,
        });
        portToCorner.set(p1, { cid, exitPort: p2 });
        portToCorner.set(p2, { cid, exitPort: p1 });
      }
    }

    // Straight-through crossing at edge midpoint M_e:
    // prev(u, e) <-> prev(v, e) and next(u, e) <-> next(v, e)
    function crossPort(port) {
      const parts = port.split(':');
      const u = Number(parts[0]);
      const eid = Number(parts[1]);
      const side = parts[2];
      const e = edges[eid];
      const other = e.u === u ? e.v : e.u;
      return `${other}:${eid}:${side}`;
    }

    // Trace disjoint closed strand loops
    let loopCount = 0;
    for (let cid = 0; cid < corners.length; cid++) {
      if (corners[cid].loopIdx !== -1) continue;
      const colorIdx = loopCount++;
      let curCid = cid;
      let curExit = corners[cid].p2;
      while (corners[curCid].loopIdx === -1) {
        corners[curCid].loopIdx = colorIdx;
        const nextPort = crossPort(curExit);
        const hop = portToCorner.get(nextPort);
        if (!hop) break;
        curCid = hop.cid;
        curExit = hop.exitPort;
      }
    }

    return { loops: loopCount, crossings: edges.length, edges, corners, pts };
  }

  function drawMedialOverlay(medial) {
    if (!medial || medial.crossings === 0) return;
    const { edges, corners, pts } = medial;
    const r = rOps.radius * rOps.radiusZoom;

    // Compute per-edge crossing half-angle theta_e so narrow wedges never form cusps
    // while preserving 100% C1 straight-through smoothness at every midpoint M_e.
    const edgeTheta = new Float64Array(edges.length).fill(0.68);
    for (const c of corners) {
      if (c.d >= 2 && c.wedge < Math.PI) {
        const cap = Math.max(0.16, c.wedge * 0.44);
        if (cap < edgeTheta[c.e1]) edgeTheta[c.e1] = cap;
        if (cap < edgeTheta[c.e2]) edgeTheta[c.e2] = cap;
      }
    }

    // Unit handle pointing from midpoint M_e into port (u, e, side)
    function portHandleDir(a, side, th) {
      const ang = side === 'next' ? a + Math.PI - th : a + Math.PI + th;
      return { x: Math.cos(ang), y: Math.sin(ang) };
    }

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = Math.max(2.4, Math.min(3.4, r * 0.23));

    for (const c of corners) {
      const col = MEDIAL_PALETTE[c.loopIdx % MEDIAL_PALETTE.length];
      ctx.strokeStyle = col;
      const e1 = edges[c.e1];
      const e2 = edges[c.e2];
      const h1 = portHandleDir(c.a1, 'next', edgeTheta[c.e1]);
      const h2 = portHandleDir(c.a2, 'prev', edgeTheta[c.e2]);

      ctx.beginPath();
      if (c.d === 1) {
        // Teardrop monogon around leaf vertex u
        const tipDist = Math.max(r + 14, Math.min(30, e1.len * 0.45));
        const reach = e1.len * 0.5 + tipDist;
        const spread = Math.max(r + 12, Math.min(32, e1.len * 0.42));
        const ux = -Math.cos(c.a1), uy = -Math.sin(c.a1);
        const px = -uy, py = ux;
        const s1 = h1.x * px + h1.y * py >= 0 ? 1 : -1;
        ctx.moveTo(e1.mx, e1.my);
        ctx.bezierCurveTo(
          e1.mx + ux * reach + px * (s1 * spread), e1.my + uy * reach + py * (s1 * spread),
          e1.mx + ux * reach - px * (s1 * spread), e1.my + uy * reach - py * (s1 * spread),
          e1.mx, e1.my
        );
      } else {
        const chord = Math.max(8, Math.hypot(e2.mx - e1.mx, e2.my - e1.my));
        let l1, l2;
        if (c.wedge > Math.PI * 1.05) {
          // Outer/reflex wedge: sweep smoothly around outside of vertex u
          const outerScale = 0.48;
          l1 = Math.max(r + 16, Math.min(e1.len * outerScale, chord * 0.65));
          l2 = Math.max(r + 16, Math.min(e2.len * outerScale, chord * 0.65));
        } else {
          // Interior wedge: keep handles strictly inside the chord so zero cusps occur
          const innerCap = chord * 0.42;
          l1 = Math.min(e1.len * 0.34, innerCap);
          l2 = Math.min(e2.len * 0.34, innerCap);
        }
        ctx.moveTo(e1.mx, e1.my);
        ctx.bezierCurveTo(
          e1.mx + h1.x * l1, e1.my + h1.y * l1,
          e2.mx + h2.x * l2, e2.my + h2.y * l2,
          e2.mx, e2.my
        );
      }
      ctx.stroke();
    }

    // Subtle white-rimmed crossing dots at each edge midpoint M_e
    for (const e of edges) {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(e.mx, e.my, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
    ctx.restore();
  }

  function render() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    ctx.clearRect(0, 0, w, h);

    const ox = rOps.offsetX;
    const oy = rOps.offsetY;
    const z = rOps.zoom;

    // Draw base edges (softened when Medial Graph overlay is active)
    ctx.save();
    ctx.strokeStyle = showMedial ? 'rgba(15, 23, 42, 0.28)' : '#101010';
    ctx.lineWidth = showMedial ? 3.2 : 4.5;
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

    // Draw live colored Medial Graph M(G) overlay if toggled ON
    if (showMedial) {
      const medial = computeMedialGraph();
      drawMedialOverlay(medial);
      if (medialBadge) {
        medialBadge.hidden = false;
        medialBadge.textContent = `Medial: ${medial.loops} loop${medial.loops === 1 ? '' : 's'} · ${medial.crossings} crossing${medial.crossings === 1 ? '' : 's'}`;
      }
    } else if (medialBadge) {
      medialBadge.hidden = true;
    }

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

  if (btnMedial) {
    btnMedial.addEventListener('click', () => {
      showMedial = !showMedial;
      btnMedial.classList.toggle('active', showMedial);
      btnMedial.setAttribute('aria-pressed', String(showMedial));
      render();
    });
  }

  // Debug hook for automated verification
  window.__CLASSIC_DEBUG__ = {
    setMedial: (on) => {
      showMedial = !!on;
      if (btnMedial) {
        btnMedial.classList.toggle('active', showMedial);
        btnMedial.setAttribute('aria-pressed', String(showMedial));
      }
      render();
    },
    loadPuzzleNum: (num) => {
      puzzleNum = Math.max(MIN_PUZZLE, Math.min(MAX_PUZZLE, num));
      startPuzzle(true);
    },
    loadCustomGraph: (positions, neighbors) => {
      puzzle = new Puzzle();
      puzzle.initFromData({ n: positions.length, moves: 0, positions, neighbors });
      fitInitialViewport();
      updateUI();
      render();
    },
    getMedialStats: () => {
      const m = computeMedialGraph();
      return { loops: m.loops, crossings: m.crossings };
    },
  };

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
