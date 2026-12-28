// Interactive Canvas controller for ReduceIt (shared across Web & Android WebView)
(function () {
  'use strict';

  const { Puzzle, RenderOptions, MIN_ZOOM, MAX_ZOOM, getParMoves, computeStars, formatStars, formatTime } = window.ReduceItEngine;
  const PUZZLES = window.REDUCE_IT_PUZZLES || [];
  const MIN_PUZZLE = 1;
  const MAX_PUZZLE = PUZZLES.length;
  const MEMORY_SIZE = 1000;
  const TOUCH_SLOP = 8; // CSS px
  const KEY_CURRENT_PUZZLE = 'reduceit_current_puzzle';
  const KEY_PUZZLE_PREFIX = 'reduceit_state_';
  const KEY_THEME = 'reduceit_theme';

  const canvas = document.getElementById('graphCanvas');
  const ctx = canvas.getContext('2d');
  const titleEl = document.getElementById('puzzleTitle');
  const statsEl = document.getElementById('puzzleStats');
  const timeEl = document.getElementById('puzzleTime');
  const victoryEl = document.getElementById('victoryBanner');
  const progressFill = document.getElementById('progressFill');
  const zoomSlider = document.getElementById('zoomSlider');
  const helpSidebar = document.getElementById('helpSidebar');
  const sidebarBackdrop = document.getElementById('sidebarBackdrop');
  const btnSidebarClose = document.getElementById('btnSidebarClose');
  const restartModal = document.getElementById('restartModal');
  const levelModal = document.getElementById('levelModal');
  const levelGrid = document.getElementById('levelGrid');
  const levelSummary = document.getElementById('levelSummary');
  const btnLevelClose = document.getElementById('btnLevelClose');
  const btnMedial = document.getElementById('btnMedial');
  const medialBadge = document.getElementById('medialBadge');
  const btnTheme = document.getElementById('btnTheme');
  const btnHint = document.getElementById('btnHint');
  const hintBanner = document.getElementById('hintBanner');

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
  let hintState = null; // { kind, vertices: Vertex[], label: string }
  let hintRafId = null;

  // Theme & timer tracking
  const darkMedia = typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-color-scheme: dark)')
    : null;
  let timerIntervalId = null;
  let timerLastTick = null;
  let lastSolvedNewBestTime = false;
  let lastSolvedStars = 0;

  function isDarkMode() {
    const explicit = document.documentElement.getAttribute('data-theme');
    if (explicit === 'dark') return true;
    if (explicit === 'light') return false;
    return !!(darkMedia && darkMedia.matches);
  }

  function syncThemeButton() {
    if (!btnTheme) return;
    const dark = isDarkMode();
    btnTheme.textContent = dark ? '\u2600\uFE0F Light' : '\uD83C\uDF19 Dark';
    btnTheme.setAttribute('aria-pressed', String(dark));
  }

  function toggleTheme() {
    const next = isDarkMode() ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    storageSet(KEY_THEME, next);
    syncThemeButton();
    render();
  }

  function updateTimeDisplay() {
    if (!timeEl) return;
    timeEl.textContent = 'time = ' + formatTime(puzzle.elapsedMs) + ', best = ' + puzzle.bestTimeString();
  }

  function syncTimerTick() {
    if (timerLastTick === null) return;
    const now = performance.now();
    const delta = now - timerLastTick;
    timerLastTick = now;
    if (delta > 0 && delta < 60000 && puzzle.vertices.size > 0) {
      puzzle.elapsedMs += delta;
    }
    updateTimeDisplay();
  }

  function pauseTimer() {
    syncTimerTick();
    timerLastTick = null;
    if (timerIntervalId !== null) {
      clearInterval(timerIntervalId);
      timerIntervalId = null;
    }
  }

  function shouldTimerRun() {
    if (puzzle.vertices.size === 0) return false;
    if (typeof document !== 'undefined' && document.hidden) return false;
    if (restartModal && !restartModal.hidden) return false;
    if (levelModal && !levelModal.hidden) return false;
    if (helpSidebar && helpSidebar.classList.contains('open')) return false;
    return true;
  }

  function startTimer() {
    if (!shouldTimerRun()) {
      pauseTimer();
      return;
    }
    if (timerLastTick === null) {
      timerLastTick = performance.now();
    }
    if (timerIntervalId === null) {
      timerIntervalId = setInterval(() => {
        if (!shouldTimerRun()) {
          pauseTimer();
          return;
        }
        syncTimerTick();
      }, 250);
    }
  }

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
    syncTimerTick();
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
      elapsedMs: 0,
      bestTimeMs: window.ReduceItEngine.INF,
      bestStars: 0,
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

  function clearHint(skipRender) {
    if (hintRafId !== null) {
      cancelAnimationFrame(hintRafId);
      hintRafId = null;
    }
    hintState = null;
    if (hintBanner) {
      hintBanner.hidden = true;
      hintBanner.textContent = '';
    }
    if (btnHint) btnHint.classList.remove('active');
    if (!skipRender) render();
  }

  function pointInTriangle(px, py, ax, ay, bx, by, cx, cy) {
    const d1 = (px - bx) * (ay - by) - (ax - bx) * (py - by);
    const d2 = (px - cx) * (by - cy) - (bx - cx) * (py - cy);
    const d3 = (px - ax) * (cy - ay) - (cx - ax) * (py - ay);
    const hasNeg = (d1 < 0) || (d2 < 0) || (d3 < 0);
    const hasPos = (d1 > 0) || (d2 > 0) || (d3 > 0);
    return !(hasNeg && hasPos);
  }

  function computeGoodMove(puz) {
    const vList = Array.from(puz.vertices);
    if (vList.length === 0) return null;

    // Priority 1: Optimal SP moves (deg 0, 1, 2)
    for (const v of vList) {
      if (v.neighbors.size === 0) {
        return { kind: 'sp0', vertices: [v], label: 'Hint: Double-tap pulsing vertex (Isolated)' };
      }
    }
    for (const v of vList) {
      if (v.neighbors.size === 1) {
        return { kind: 'sp1', vertices: [v], label: 'Hint: Double-tap pulsing vertex (Dead-end)' };
      }
    }
    let bestDeg2 = null;
    let bestDeg2Score = -1;
    for (const v of vList) {
      if (v.neighbors.size === 2) {
        const [a, b] = Array.from(v.neighbors);
        const sc = a.neighbors.has(b) ? 2 : 1; // prefer parallel auto-merge
        if (sc > bestDeg2Score) {
          bestDeg2Score = sc;
          bestDeg2 = v;
        }
      }
    }
    if (bestDeg2) {
      return { kind: 'sp2', vertices: [bestDeg2], label: 'Hint: Double-tap pulsing vertex (Series)' };
    }

    // Priority 2: Smart Y-Delta (deg 3) — max existing edges among neighbors, tie-break lowest neighbor deg sum
    let bestDeg3 = null;
    let bestDeg3Edges = -1;
    let bestDeg3NbrSum = Infinity;
    for (const v of vList) {
      if (v.neighbors.size === 3) {
        const nbrs = Array.from(v.neighbors);
        let eCount = 0;
        if (nbrs[0].neighbors.has(nbrs[1])) eCount++;
        if (nbrs[1].neighbors.has(nbrs[2])) eCount++;
        if (nbrs[0].neighbors.has(nbrs[2])) eCount++;
        const nbrSum = nbrs[0].neighbors.size + nbrs[1].neighbors.size + nbrs[2].neighbors.size;
        if (eCount > bestDeg3Edges || (eCount === bestDeg3Edges && nbrSum < bestDeg3NbrSum)) {
          bestDeg3Edges = eCount;
          bestDeg3NbrSum = nbrSum;
          bestDeg3 = v;
        }
      }
    }
    if (bestDeg3) {
      return { kind: 'yd', vertices: [bestDeg3], label: 'Hint: Double-tap pulsing vertex (Y → Δ)' };
    }

    // Priority 3: Smart Delta-Y (triangle {a, b, c} when min deg >= 4)
    // Prefer fewest vertices inside the triangle (facial/non-separating), then containing a deg-4 vertex, then smallest deg sum
    let bestTri = null;
    let bestInside = Infinity;
    let bestHasDeg4 = -1;
    let bestDegSum = Infinity;
    for (let i = 0; i < vList.length; i++) {
      const a = vList[i];
      for (let j = i + 1; j < vList.length; j++) {
        const b = vList[j];
        if (!a.neighbors.has(b)) continue;
        for (let k = j + 1; k < vList.length; k++) {
          const c = vList[k];
          if (!a.neighbors.has(c) || !b.neighbors.has(c)) continue;
          let inside = 0;
          for (let m = 0; m < vList.length; m++) {
            if (m === i || m === j || m === k) continue;
            if (pointInTriangle(vList[m].x, vList[m].y, a.x, a.y, b.x, b.y, c.x, c.y)) {
              inside++;
            }
          }
          const hasDeg4 = (a.neighbors.size === 4 || b.neighbors.size === 4 || c.neighbors.size === 4) ? 1 : 0;
          const degSum = a.neighbors.size + b.neighbors.size + c.neighbors.size;
          if (
            inside < bestInside ||
            (inside === bestInside && hasDeg4 > bestHasDeg4) ||
            (inside === bestInside && hasDeg4 === bestHasDeg4 && degSum < bestDegSum)
          ) {
            bestInside = inside;
            bestHasDeg4 = hasDeg4;
            bestDegSum = degSum;
            bestTri = [a, b, c];
          }
        }
      }
    }
    if (bestTri) {
      return { kind: 'dy', vertices: bestTri, label: 'Hint: Tap all 3 pulsing vertices (Δ → Y)' };
    }

    return { kind: 'none', vertices: [], label: 'No legal move available — try Undo or Restart.' };
  }

  function startHintLoop() {
    if (hintRafId !== null) return;
    function tick() {
      if (!hintState || hintState.vertices.length === 0) {
        hintRafId = null;
        return;
      }
      render();
      hintRafId = requestAnimationFrame(tick);
    }
    hintRafId = requestAnimationFrame(tick);
  }

  function triggerHint() {
    if (hintState) {
      clearHint(false);
      return;
    }
    const move = computeGoodMove(puzzle);
    if (!move) return;
    hintState = move;
    if (hintBanner) {
      hintBanner.textContent = move.label;
      hintBanner.hidden = false;
    }
    if (btnHint) btnHint.classList.add('active');
    if (move.vertices.length > 0) {
      startHintLoop();
    } else {
      render();
    }
  }

  function startPuzzle(forget) {
    pauseTimer();
    clearHint(true);
    lastSolvedNewBestTime = false;
    lastSolvedStars = 0;
    const par = getParMoves(puzzleNum);
    const initData = getInitialPuzzleData(puzzleNum);
    const initPuzzle = new Puzzle();
    initPuzzle.initFromData(initData, par);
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
    puzzle.initFromData(dataToLoad, par);
    if (puzzle.vertices.size === 0) {
      lastSolvedStars = computeStars(puzzle.moves, par);
    }
    history = [];
    addHistoryState();
    clearSelection();
    fitInitialViewport();
    updateUI();
    render();
    startTimer();
  }

  function getSavedLevelStars(num) {
    if (num === puzzleNum) return puzzle.bestStars;
    const par = getParMoves(num);
    const saved = storageGet(KEY_PUZZLE_PREFIX + num);
    if (!saved) return 0;
    try {
      const d = JSON.parse(saved);
      const s = typeof d.bestStars === 'number' ? Math.max(0, Math.min(3, Math.floor(d.bestStars))) : 0;
      const inf = (typeof d.bestMoves === 'number' && d.bestMoves < window.ReduceItEngine.INF && par)
        ? computeStars(d.bestMoves, par) : 0;
      return Math.max(s, inf);
    } catch (_) {
      return 0;
    }
  }

  function openLevelModal() {
    if (!levelModal || !levelGrid) return;
    pauseTimer();
    savePuzzle();
    levelGrid.innerHTML = '';
    let totalStars = 0;
    for (let i = MIN_PUZZLE; i <= MAX_PUZZLE; i++) {
      const st = getSavedLevelStars(i);
      totalStars += st;
      const cell = document.createElement('button');
      cell.type = 'button';
      cell.className = 'level-cell' + (i === puzzleNum ? ' current' : '');
      cell.innerHTML =
        '<span class="level-cell-num">' + i + '</span>' +
        '<span class="level-cell-stars' + (st === 0 ? ' unsolved' : '') + '">' +
        (st > 0 ? formatStars(st) : '\u2606\u2606\u2606') + '</span>';
      cell.addEventListener('click', () => {
        levelModal.hidden = true;
        if (i !== puzzleNum) {
          puzzleNum = i;
          startPuzzle(false);
        } else {
          startTimer();
        }
      });
      levelGrid.appendChild(cell);
    }
    if (levelSummary) {
      levelSummary.textContent = totalStars + ' / ' + (MAX_PUZZLE * 3) + ' \u2605';
    }
    levelModal.hidden = false;
  }

  function closeLevelModal() {
    if (levelModal) levelModal.hidden = true;
    startTimer();
  }

  function updateUI() {
    const par = getParMoves(puzzleNum);
    if (puzzle.bestStars > 0) {
      titleEl.innerHTML = 'Puzzle ' + puzzleNum + ' <span class="title-stars">' + formatStars(puzzle.bestStars) + '</span> &#x25BE;';
    } else {
      titleEl.innerHTML = 'Puzzle ' + puzzleNum + ' &#x25BE;';
    }
    statsEl.textContent = 'moves = ' + puzzle.moves + ', best = ' + puzzle.bestMovesString();
    updateTimeDisplay();
    if (puzzle.vertices.size === 0) {
      const earned = lastSolvedStars || computeStars(puzzle.moves, par);
      const timeBadge = lastSolvedNewBestTime
        ? '<span class="victory-badge">New Best Time!</span>' : '';
      victoryEl.innerHTML =
        '<div class="victory-stars">' + formatStars(earned) + '</div>' +
        '<div>Puzzle Solved!</div>' +
        '<div class="victory-sub">Moves: ' + puzzle.moves + ' (Best: ' + puzzle.bestMovesString() + ')' +
        ' &middot; Time: ' + formatTime(puzzle.elapsedMs) + ' (Best: ' + puzzle.bestTimeString() + ')' +
        timeBadge + '</div>';
    } else {
      victoryEl.textContent = '';
    }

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

    // Draw base edges (high-contrast light edges in Dark Mode, charcoal in Light Mode)
    const dark = isDarkMode();
    ctx.save();
    if (dark) {
      ctx.strokeStyle = showMedial ? 'rgba(226, 232, 240, 0.35)' : '#e2e8f0';
    } else {
      ctx.strokeStyle = showMedial ? 'rgba(15, 23, 42, 0.28)' : '#101010';
    }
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

    // Draw pulsing Hint overlay if active
    const r = rOps.radius * rOps.radiusZoom;
    if (hintState && hintState.vertices.length > 0) {
      const t = (performance.now() % 1300) / 1300;
      const pulse = 0.5 + 0.5 * Math.sin(t * Math.PI * 2);
      ctx.save();
      if (hintState.kind === 'dy' && hintState.vertices.length === 3) {
        const [a, b, c] = hintState.vertices;
        ctx.strokeStyle = `rgba(245, 158, 11, ${0.45 + 0.45 * pulse})`;
        ctx.lineWidth = 6 + 2.5 * pulse;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(z * a.x + ox, z * a.y + oy);
        ctx.lineTo(z * b.x + ox, z * b.y + oy);
        ctx.lineTo(z * c.x + ox, z * c.y + oy);
        ctx.closePath();
        ctx.stroke();
      }
      for (const hv of hintState.vertices) {
        if (!puzzle.vertices.has(hv)) continue;
        const hx = z * hv.x + ox;
        const hy = z * hv.y + oy;
        for (let k = 0; k < 2; k++) {
          const phase = (t + k * 0.5) % 1;
          const alpha = (1 - phase) * 0.9;
          const rad = r * (1.15 + 1.55 * phase);
          ctx.strokeStyle = k === 0
            ? `rgba(245, 158, 11, ${alpha})`
            : `rgba(16, 185, 129, ${alpha})`;
          ctx.lineWidth = 3.5 * (1 - 0.5 * phase);
          ctx.beginPath();
          ctx.arc(hx, hy, rad, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    // Draw vertices with soft glow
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
          clearHint(true);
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
        clearHint(true);
        addHistoryState();
        if (puzzle.vertices.size === 0) {
          syncTimerTick();
          pauseTimer();
          puzzle.updateBestMoves();
          lastSolvedStars = puzzle.updateBestStars(getParMoves(puzzleNum));
          lastSolvedNewBestTime = puzzle.updateBestTime();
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
    clearHint(true);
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
    clearHint(true);
    syncTimerTick();
    const bestMoves = puzzle.bestMoves;
    const bestTimeMs = puzzle.bestTimeMs;
    const bestStars = puzzle.bestStars;
    const elapsedMs = puzzle.elapsedMs;
    if (history.length > 1) {
      history.pop();
    }
    const last = history[history.length - 1];
    puzzle = new Puzzle();
    puzzle.initFromData(last, getParMoves(puzzleNum));
    puzzle.bestMoves = bestMoves;
    puzzle.bestTimeMs = bestTimeMs;
    puzzle.bestStars = bestStars;
    puzzle.elapsedMs = elapsedMs;
    lastSolvedNewBestTime = false;
    lastSolvedStars = 0;
    clearSelection();
    updateUI();
    savePuzzle();
    render();
    startTimer();
  });

  // Help sidebar (desktop highlight / mobile drawer)
  function closeSidebar() {
    if (helpSidebar) helpSidebar.classList.remove('open');
    if (sidebarBackdrop) sidebarBackdrop.hidden = true;
    startTimer();
  }

  document.getElementById('btnHelp').addEventListener('click', () => {
    if (!helpSidebar) return;
    if (window.innerWidth < 900) {
      helpSidebar.classList.add('open');
      if (sidebarBackdrop) sidebarBackdrop.hidden = false;
      pauseTimer();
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

  if (btnTheme) {
    btnTheme.addEventListener('click', toggleTheme);
    syncThemeButton();
  }

  if (btnHint) {
    btnHint.addEventListener('click', triggerHint);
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
      clearHint(true);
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
    triggerHint,
    getHintState: () => hintState ? { kind: hintState.kind, count: hintState.vertices.length, label: hintState.label } : null,
    isHintAnimating: () => hintRafId !== null,
    isDarkMode,
    getTimerState: () => ({
      elapsedMs: Math.round(puzzle.elapsedMs),
      bestTimeMs: puzzle.bestTimeMs,
      running: timerIntervalId !== null,
      formatted: formatTime(puzzle.elapsedMs),
      bestFormatted: puzzle.bestTimeString(),
    }),
    executeHintedMove: () => {
      if (!hintState || hintState.vertices.length === 0) return false;
      if (hintState.kind === 'dy') {
        const s = new Set(hintState.vertices);
        if (!puzzle.isDelta(s)) return false;
        puzzle.deltaWye(s);
        clearHint(true);
        addHistoryState();
        updateUI();
        render();
        return true;
      } else {
        const v = hintState.vertices[0];
        if (!puzzle.vertices.has(v) || v.neighbors.size > 3) return false;
        puzzle.wyeDelta(v);
        clearHint(true);
        addHistoryState();
        updateUI();
        render();
        return true;
      }
    },
  };

  document.getElementById('btnRestart').addEventListener('click', () => {
    pauseTimer();
    restartModal.hidden = false;
  });
  const closeRestart = () => {
    restartModal.hidden = true;
    startTimer();
  };
  document.getElementById('btnRestartNo').addEventListener('click', closeRestart);
  document.getElementById('btnRestartCancelX').addEventListener('click', closeRestart);
  restartModal.addEventListener('click', (e) => { if (e.target === restartModal) closeRestart(); });
  document.getElementById('btnRestartYes').addEventListener('click', () => {
    restartModal.hidden = true;
    const bestMoves = puzzle.bestMoves;
    const bestTimeMs = puzzle.bestTimeMs;
    const bestStars = puzzle.bestStars;
    startPuzzle(true);
    puzzle.bestMoves = bestMoves;
    puzzle.bestTimeMs = bestTimeMs;
    puzzle.bestStars = bestStars;
    updateUI();
    savePuzzle();
  });

  if (titleEl) titleEl.addEventListener('click', openLevelModal);
  if (btnLevelClose) btnLevelClose.addEventListener('click', closeLevelModal);
  if (levelModal) levelModal.addEventListener('click', (e) => { if (e.target === levelModal) closeLevelModal(); });

  // Pause/resume hooks for browser tab visibility & Android WebView lifecycle
  window.__REDUCEIT_ON_PAUSE__ = () => {
    pauseTimer();
    savePuzzle();
  };
  window.__REDUCEIT_ON_RESUME__ = () => {
    startTimer();
  };
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      pauseTimer();
      savePuzzle();
    } else {
      startTimer();
    }
  });
  window.addEventListener('blur', () => {
    pauseTimer();
    savePuzzle();
  });
  window.addEventListener('focus', () => {
    startTimer();
  });
  if (darkMedia && typeof darkMedia.addEventListener === 'function') {
    darkMedia.addEventListener('change', () => {
      syncThemeButton();
      render();
    });
  }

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
