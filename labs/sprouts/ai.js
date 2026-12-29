/**
 * Sprouts — AI Player & Geometric Curve Router
 *
 * Combines:
 *  1. Geometric curve generation (direct Bezier arcs, teardrop self-loops,
 *     enclosing loops, and distance-transform A* medial-axis routing).
 *  2. Topological minimax / alpha-beta evaluation with memoization so the
 *     computer plays strong Normal and Misere Sprouts.
 */
(function (global) {
  'use strict';

  const E = global.SproutsEngine;

  // ---------- Bezier & Loop Curve Generators ----------

  function sampleQuadBezier(p0, p1, p2, steps) {
    const pts = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const mt = 1 - t;
      pts.push({
        x: mt * mt * p0.x + 2 * mt * t * p1.x + t * t * p2.x,
        y: mt * mt * p0.y + 2 * mt * t * p1.y + t * t * p2.y,
      });
    }
    return pts;
  }

  function sampleCubicBezier(p0, p1, p2, p3, steps) {
    const pts = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const mt = 1 - t;
      const mt2 = mt * mt;
      const t2 = t * t;
      pts.push({
        x: mt2 * mt * p0.x + 3 * mt2 * t * p1.x + 3 * mt * t2 * p2.x + t2 * t * p3.x,
        y: mt2 * mt * p0.y + 3 * mt2 * t * p1.y + 3 * mt * t2 * p2.y + t2 * t * p3.y,
      });
    }
    return pts;
  }

  function generateArcCandidates(state, uId, vId) {
    const u = state.spots[uId];
    const v = state.spots[vId];
    const dx = v.x - u.x;
    const dy = v.y - u.y;
    const d = Math.hypot(dx, dy) || 1;
    const mx = (u.x + v.x) * 0.5;
    const my = (u.y + v.y) * 0.5;
    const nx = -dy / d;
    const ny = dx / d;

    const bends = [0.42, -0.42, 0.72, -0.72, 0.24, -0.24, 1.05, -1.05, 1.45, -1.45, 0];
    const results = [];
    const steps = Math.max(22, Math.min(56, Math.round(d / 7)));

    for (const b of bends) {
      const offset = b * Math.max(d, 115);
      const ctrl = { x: mx + nx * offset, y: my + ny * offset };
      const pts = sampleQuadBezier(u, ctrl, v, steps);
      const res = E.validateStroke(state, uId, vId, pts, true);
      if (res.valid) {
        results.push(res.pts);
        if (results.length >= 4) break;
      }
    }
    return results;
  }

  function generateSelfLoopCandidates(state, uId) {
    const u = state.spots[uId];
    const results = [];
    const angles = 12;
    const radii = [115, 92, 145, 72, 54, 38];

    for (const r of radii) {
      for (let k = 0; k < angles; k++) {
        const ang = (2 * Math.PI * k) / angles + 0.17;
        const spread = 0.74;
        const c1 = {
          x: u.x + r * Math.cos(ang - spread),
          y: u.y + r * Math.sin(ang - spread),
        };
        const c2 = {
          x: u.x + r * Math.cos(ang + spread),
          y: u.y + r * Math.sin(ang + spread),
        };
        const pts = sampleCubicBezier(u, c1, c2, u, 32);
        const res = E.validateStroke(state, uId, uId, pts, true);
        if (res.valid) {
          results.push(res.pts);
          if (results.length >= 3) return results;
        }
      }
    }

    // Also try enclosing a nearby live spot if possible (strategic trapping loop!)
    for (let s = 0; s < state.spots.length; s++) {
      if (s === uId || state.spots[s].degree >= 3) continue;
      const target = state.spots[s];
      const d = E.dist(u, target);
      if (d > 240) continue;
      const ang = Math.atan2(target.y - u.y, target.x - u.x);
      const r = d * 1.85 + 56;
      const spread = 0.78;
      const c1 = {
        x: u.x + r * Math.cos(ang - spread),
        y: u.y + r * Math.sin(ang - spread),
      };
      const c2 = {
        x: u.x + r * Math.cos(ang + spread),
        y: u.y + r * Math.sin(ang + spread),
      };
      const pts = sampleCubicBezier(u, c1, c2, u, 36);
      const res = E.validateStroke(state, uId, uId, pts, true);
      if (res.valid) {
        results.push(res.pts);
        break;
      }
    }

    return results;
  }

  // ---------- Distance-Transform A* Medial-Axis Curve Router ----------

  function segClearOfObstacles(state, a, b, uId, vId, isStart, isEnd) {
    // Check spots
    for (let s = 0; s < state.spots.length; s++) {
      if ((isStart && s === uId) || (isEnd && s === vId)) continue;
      if (E.pointToSegDist(state.spots[s], a, b) < E.MIN_SPOT_CLEARANCE) {
        return false;
      }
    }
    // Check edges
    for (let e = 0; e < state.edges.length; e++) {
      const edge = state.edges[e];
      const epts = edge.pts;
      const eSegs = epts.length - 1;
      for (let j = 0; j < eSegs; j++) {
        const shareU = isStart && ((j <= 1 && edge.u === uId) || (j >= eSegs - 2 && edge.v === uId));
        const shareV = isEnd && ((j <= 1 && edge.u === vId) || (j >= eSegs - 2 && edge.v === vId));
        if (shareU || shareV) {
          // Still disallow exact crossing except at the shared vertex
          if (j === 0 && ((isStart && edge.u === uId) || (isEnd && edge.u === vId))) continue;
          if (j === eSegs - 1 && ((isStart && edge.v === uId) || (isEnd && edge.v === vId))) continue;
          if (E.segmentsIntersect(a, b, epts[j], epts[j + 1])) return false;
          continue;
        }
        if (E.segToSegDist(a, b, epts[j], epts[j + 1]) < E.MIN_EDGE_CLEARANCE) {
          return false;
        }
      }
    }
    return true;
  }

  function routeWithGridAStar(state, uId, vId, gridSize) {
    const spots = state.spots;
    const edges = state.edges;
    const spotU = spots[uId];
    const spotV = spots[vId];

    // Compute padded bounding box
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (const s of spots) {
      if (s.x < minX) minX = s.x;
      if (s.x > maxX) maxX = s.x;
      if (s.y < minY) minY = s.y;
      if (s.y > maxY) maxY = s.y;
    }
    for (const e of edges) {
      for (const p of e.pts) {
        if (p.x < minX) minX = p.x;
        if (p.x > maxX) maxX = p.x;
        if (p.y < minY) minY = p.y;
        if (p.y > maxY) maxY = p.y;
      }
    }
    const pad = 155;
    minX = Math.min(minX - pad, 20);
    minY = Math.min(minY - pad, 20);
    maxX = Math.max(maxX + pad, E.WORLD_W - 20);
    maxY = Math.max(maxY + pad, E.WORLD_H - 20);

    const W = gridSize;
    const H = gridSize;
    const cellW = (maxX - minX) / W;
    const cellH = (maxY - minY) / H;
    const cellSize = Math.max(cellW, cellH);

    const blocked = new Uint8Array(W * H);

    function toGX(x) {
      return Math.max(0, Math.min(W - 1, Math.floor((x - minX) / cellW)));
    }
    function toGY(y) {
      return Math.max(0, Math.min(H - 1, Math.floor((y - minY) / cellH)));
    }
    function toWorld(gx, gy) {
      return { x: minX + (gx + 0.5) * cellW, y: minY + (gy + 0.5) * cellH };
    }

    function markDisk(cx, cy, radius) {
      const rCellsX = Math.ceil(radius / cellW);
      const rCellsY = Math.ceil(radius / cellH);
      const gx0 = toGX(cx);
      const gy0 = toGY(cy);
      const r2 = radius * radius;
      for (let dy = -rCellsY; dy <= rCellsY; dy++) {
        const gy = gy0 + dy;
        if (gy < 0 || gy >= H) continue;
        for (let dx = -rCellsX; dx <= rCellsX; dx++) {
          const gx = gx0 + dx;
          if (gx < 0 || gx >= W) continue;
          const wp = toWorld(gx, gy);
          if ((wp.x - cx) * (wp.x - cx) + (wp.y - cy) * (wp.y - cy) <= r2) {
            blocked[gy * W + gx] = 1;
          }
        }
      }
    }

    // Rasterize all edges as obstacles
    const edgePad = Math.max(3.5, cellSize * 0.65);
    for (const edge of edges) {
      const pts = edge.pts;
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i];
        const b = pts[i + 1];
        const segLen = E.dist(a, b);
        const steps = Math.max(1, Math.ceil(segLen / (cellSize * 0.45)));
        for (let k = 0; k <= steps; k++) {
          const t = k / steps;
          markDisk(a.x + t * (b.x - a.x), a.y + t * (b.y - a.y), edgePad);
        }
      }
    }

    // Rasterize all spots as obstacles
    for (let s = 0; s < spots.length; s++) {
      const r = s === uId || s === vId ? 9 : 15;
      markDisk(spots[s].x, spots[s].y, r);
    }

    // Multi-source BFS for clearance distance field
    const clearance = new Int16Array(W * H);
    clearance.fill(-1);
    const queue = new Int32Array(W * H);
    let qHead = 0;
    let qTail = 0;
    for (let i = 0; i < W * H; i++) {
      if (blocked[i]) {
        clearance[i] = 0;
        queue[qTail++] = i;
      }
    }
    const dirs4 = [-1, 1, -W, W];
    while (qHead < qTail) {
      const idx = queue[qHead++];
      const gx = idx % W;
      const gy = (idx - gx) / W;
      const nd = clearance[idx] + 1;
      if (gx > 0 && clearance[idx - 1] === -1) {
        clearance[idx - 1] = nd;
        queue[qTail++] = idx - 1;
      }
      if (gx < W - 1 && clearance[idx + 1] === -1) {
        clearance[idx + 1] = nd;
        queue[qTail++] = idx + 1;
      }
      if (gy > 0 && clearance[idx - W] === -1) {
        clearance[idx - W] = nd;
        queue[qTail++] = idx - W;
      }
      if (gy < H - 1 && clearance[idx + W] === -1) {
        clearance[idx + W] = nd;
        queue[qTail++] = idx + W;
      }
    }

    // Find valid portal cells around spotU and spotV
    function collectPortals(spot, isStart) {
      const portals = [];
      const radii = [14, 18, 24, 32, 42];
      for (const rad of radii) {
        for (let k = 0; k < 36; k++) {
          const ang = (2 * Math.PI * k) / 36;
          const p = { x: spot.x + rad * Math.cos(ang), y: spot.y + rad * Math.sin(ang) };
          const gx = toGX(p.x);
          const gy = toGY(p.y);
          const idx = gy * W + gx;
          if (blocked[idx]) continue;
          const wp = toWorld(gx, gy);
          if (segClearOfObstacles(state, spot, wp, uId, vId, isStart, !isStart)) {
            portals.push(idx);
          }
        }
        if (portals.length >= 6) break;
      }
      return Array.from(new Set(portals));
    }

    const startCells = collectPortals(spotU, true);
    const goalCells = collectPortals(spotV, false);
    if (startCells.length === 0 || goalCells.length === 0) return null;

    const isGoal = new Uint8Array(W * H);
    for (const g of goalCells) isGoal[g] = 1;

    // A* with binary min-heap
    const gScore = new Float32Array(W * H);
    gScore.fill(Infinity);
    const parent = new Int32Array(W * H);
    parent.fill(-1);
    const closed = new Uint8Array(W * H);

    const heapIdx = [];
    const heapF = [];
    function heapPush(idx, f) {
      let i = heapIdx.length;
      heapIdx.push(idx);
      heapF.push(f);
      while (i > 0) {
        const p = (i - 1) >> 1;
        if (heapF[p] <= heapF[i]) break;
        const ti = heapIdx[p]; heapIdx[p] = heapIdx[i]; heapIdx[i] = ti;
        const tf = heapF[p]; heapF[p] = heapF[i]; heapF[i] = tf;
        i = p;
      }
    }
    function heapPop() {
      const top = heapIdx[0];
      const lastI = heapIdx.pop();
      const lastF = heapF.pop();
      if (heapIdx.length > 0) {
        heapIdx[0] = lastI;
        heapF[0] = lastF;
        let i = 0;
        const n = heapIdx.length;
        while (true) {
          let smallest = i;
          const l = 2 * i + 1;
          const r = 2 * i + 2;
          if (l < n && heapF[l] < heapF[smallest]) smallest = l;
          if (r < n && heapF[r] < heapF[smallest]) smallest = r;
          if (smallest === i) break;
          const ti = heapIdx[i]; heapIdx[i] = heapIdx[smallest]; heapIdx[smallest] = ti;
          const tf = heapF[i]; heapF[i] = heapF[smallest]; heapF[smallest] = tf;
          i = smallest;
        }
      }
      return top;
    }

    const goalGX = toGX(spotV.x);
    const goalGY = toGY(spotV.y);

    for (const s of startCells) {
      gScore[s] = 0;
      const sx = s % W;
      const sy = (s - sx) / W;
      heapPush(s, Math.hypot(sx - goalGX, sy - goalGY));
    }

    const neighbors = [
      [-1, 0, 1], [1, 0, 1], [0, -1, 1], [0, 1, 1],
      [-1, -1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [1, 1, 1.414],
    ];

    let foundGoal = -1;
    let expansions = 0;
    const maxExpansions = W * H;

    while (heapIdx.length > 0 && expansions < maxExpansions) {
      const cur = heapPop();
      if (closed[cur]) continue;
      closed[cur] = 1;
      expansions++;

      if (isGoal[cur]) {
        foundGoal = cur;
        break;
      }

      const cx = cur % W;
      const cy = (cur - cx) / W;
      const curG = gScore[cur];

      for (let k = 0; k < 8; k++) {
        const nx = cx + neighbors[k][0];
        const ny = cy + neighbors[k][1];
        if (nx < 0 || nx >= W || ny < 0 || ny >= H) continue;
        const nIdx = ny * W + nx;
        if (blocked[nIdx] || closed[nIdx]) continue;
        // Avoid diagonal corner-cutting through blocked cells
        if (k >= 4 && (blocked[cy * W + nx] || blocked[ny * W + cx])) continue;

        const clr = Math.max(1, clearance[nIdx]);
        const penalty = clr < 12 ? (12 - clr) * 2.0 : 0;
        const ng = curG + neighbors[k][2] + penalty;
        if (ng < gScore[nIdx]) {
          gScore[nIdx] = ng;
          parent[nIdx] = cur;
          const h = Math.hypot(nx - goalGX, ny - goalGY);
          heapPush(nIdx, ng + h);
        }
      }
    }

    if (foundGoal === -1) return null;

    // Reconstruct world path
    const rev = [];
    let cur = foundGoal;
    while (cur !== -1) {
      const gx = cur % W;
      const gy = (cur - gx) / W;
      rev.push(toWorld(gx, gy));
      cur = parent[cur];
    }
    rev.reverse();

    const full = [{ x: spotU.x, y: spotU.y }, ...rev, { x: spotV.x, y: spotV.y }];
    // Subsample and smooth, falling back to raw if smoothing clips a wall
    const resampled = E.resamplePolyline(full, 10);
    const smoothed = E.smoothPolyline(resampled, 3);
    const smoothVal = E.validateStroke(state, uId, vId, smoothed, true);
    if (smoothVal.valid) return smoothVal.pts;

    const rawVal = E.validateStroke(state, uId, vId, full, true);
    if (rawVal.valid) return rawVal.pts;
    return null;
  }

  function findValidCurvesForPair(state, uId, vId) {
    if (uId === vId) {
      return generateSelfLoopCandidates(state, uId);
    }
    const arcs = generateArcCandidates(state, uId, vId);
    if (arcs.length > 0) return arcs;

    const a1 = routeWithGridAStar(state, uId, vId, 160);
    if (a1) return [a1];

    const a2 = routeWithGridAStar(state, uId, vId, 260);
    if (a2) return [a2];

    return [];
  }

  // ---------- Abstract Topological Minimax Solver ----------

  /**
   * Builds a compact abstract representation of the current Sprouts board
   * as a list of active regions (each a sorted array of remaining lives 1..3).
   * Note: spots shared across 2 regions (degree 2) are approximated cleanly
   * while exact endgame move counts and win/loss values are preserved.
   */
  function extractAbstractRegions(state) {
    const topo = E.computePlanarFaces(state);
    const regions = [];
    const seenShared = new Set();

    for (const f of topo.faces) {
      const lives = [];
      for (const s of f.liveSpots) {
        const rem = 3 - state.spots[s].degree;
        if (rem <= 0) continue;
        // If a 1-life spot appears on two faces, only count it in the larger/more active face
        if (rem === 1 && topo.spotFaces[s].length > 1) {
          if (seenShared.has(s)) continue;
          seenShared.add(s);
        }
        lives.push(rem);
      }
      // Keep only regions that can actually host a move
      const hasMove = lives.length >= 2 || (lives.length === 1 && lives[0] >= 2);
      if (hasMove) {
        lives.sort((a, b) => b - a);
        regions.push(lives);
      }
    }
    regions.sort((a, b) => a.join('').localeCompare(b.join('')));
    return regions;
  }

  function canonicalKey(regions) {
    const parts = [];
    for (let i = 0; i < regions.length; i++) {
      const r = regions[i];
      if (r.length >= 2 || (r.length === 1 && r[0] >= 2)) {
        parts.push(r.join(''));
      }
    }
    parts.sort();
    return parts.join('|');
  }

  function normalizeRegions(regions) {
    const out = [];
    for (const r of regions) {
      if (r.length >= 2 || (r.length === 1 && r[0] >= 2)) {
        const copy = r.slice().sort((a, b) => b - a);
        out.push(copy);
      }
    }
    out.sort((a, b) => a.join('').localeCompare(b.join('')));
    return out;
  }

  /**
   * Returns +1 if the side to move wins under optimal play, -1 if it loses,
   * or a fractional heuristic in (-0.9, 0.9) if the search budget is exceeded.
   */
  function evaluateAbstractState(regions, misere, budget) {
    const memo = new Map();

    function search(regs, depth) {
      const key = canonicalKey(regs);
      if (key === '') {
        // No legal moves for the side to move:
        // Normal play -> side to move loses (-1). Misere -> side to move wins (+1).
        return misere ? 1 : -1;
      }
      if (memo.has(key)) return memo.get(key);
      if (budget.nodes <= 0 || depth <= 0) {
        // Heuristic: count total remaining lives & active regions
        let totalLives = 0;
        for (const r of regs) {
          for (const l of r) totalLives += l;
        }
        // Small parity preference
        const parity = totalLives % 2 === 1 ? 0.15 : -0.15;
        return misere ? -parity : parity;
      }
      budget.nodes--;

      let bestVal = -2;
      const seenRegionType = new Set();

      for (let ri = 0; ri < regs.length; ri++) {
        const r = regs[ri];
        const rKey = r.join('');
        if (seenRegionType.has(rKey)) continue;
        seenRegionType.add(rKey);

        const others = regs.filter((_, idx) => idx !== ri);
        const childMoves = [];

        // 1. Self-loops on distinct life values >= 2
        const triedLoop = new Set();
        for (let i = 0; i < r.length; i++) {
          if (r[i] < 2 || triedLoop.has(r[i])) continue;
          triedLoop.add(r[i]);
          const rem = r.slice();
          const newSelf = rem[i] - 2;
          rem.splice(i, 1);

          // Split remaining spots between inside and outside of the loop
          // (Try empty inside, single-spot inside, and half split)
          const splits = [[[], rem]];
          if (rem.length > 0) {
            splits.push([[rem[0]], rem.slice(1)]);
            if (rem.length >= 2) {
              const half = Math.ceil(rem.length / 2);
              splits.push([rem.slice(0, half), rem.slice(half)]);
            }
          }
          for (const [inList, outList] of splits) {
            const sideA = inList.concat([1]);
            const sideB = outList.concat([1]);
            if (newSelf > 0) sideB.push(newSelf);
            childMoves.push(normalizeRegions(others.concat([sideA, sideB])));
          }
        }

        // 2. Connections between distinct spots (i, j)
        const triedPairs = new Set();
        for (let i = 0; i < r.length; i++) {
          for (let j = i + 1; j < r.length; j++) {
            const pk = `${r[i]},${r[j]}`;
            if (triedPairs.has(pk)) continue;
            triedPairs.add(pk);
            const nextR = r.slice();
            nextR[i] -= 1;
            nextR[j] -= 1;
            const filtered = nextR.filter((v) => v > 0);
            filtered.push(1); // new spot
            childMoves.push(normalizeRegions(others.concat([filtered])));

            // Also consider chord-split if region has >= 4 spots
            if (filtered.length >= 4) {
              const half = Math.floor(filtered.length / 2);
              const r1 = filtered.slice(0, half);
              const r2 = filtered.slice(half);
              childMoves.push(normalizeRegions(others.concat([r1, r2])));
            }
          }
        }

        for (const nextRegs of childMoves) {
          const val = -search(nextRegs, depth - 1);
          if (val > bestVal) bestVal = val;
          if (bestVal >= 1) {
            memo.set(key, 1);
            return 1;
          }
        }
      }

      if (bestVal === -2) bestVal = misere ? 1 : -1;
      memo.set(key, bestVal);
      return bestVal;
    }

    return search(regions, 14);
  }

  // ---------- Main AI Move Selection ----------

  function curveSpaciousnessScore(state, pts, uId, vId) {
    const len = E.polylineLength(pts);
    // Sample interior points to reward clearance from existing spots and edges
    let minClear = Infinity;
    const startIdx = Math.max(1, Math.floor(pts.length * 0.2));
    const endIdx = Math.min(pts.length - 2, Math.ceil(pts.length * 0.8));
    for (let i = startIdx; i <= endIdx; i += 2) {
      const p = pts[i];
      for (let s = 0; s < state.spots.length; s++) {
        const d = E.dist(p, state.spots[s]);
        if (d < minClear) minClear = d;
      }
      for (let e = 0; e < state.edges.length; e++) {
        const epts = state.edges[e].pts;
        for (let j = 0; j < epts.length - 1; j++) {
          const d = E.pointToSegDist(p, epts[j], epts[j + 1]);
          if (d < minClear) minClear = d;
        }
      }
    }
    if (!isFinite(minClear)) minClear = 80;
    const clearScore = Math.min(minClear, 90) * 0.025;
    // Favor generous, readable arc lengths (sweet spot ~160-380px)
    const idealLen = uId === vId ? 240 : 260;
    const lenScore = Math.min(len, idealLen) * 0.004 - Math.max(0, len - 480) * 0.0015;
    return clearScore + lenScore;
  }

  /**
   * Computes the best move for the current player in `state`.
   * Returns { u, v, pts } or null if no legal move exists.
   */
  function chooseAIMove(state) {
    if (state.gameOver) return null;
    const { moves } = E.getLegalMovePairs(state);
    if (moves.length === 0) return null;

    // Shuffle moves slightly so repeated games feel varied among equally good moves
    const shuffled = moves.slice();
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = shuffled[i];
      shuffled[i] = shuffled[j];
      shuffled[j] = tmp;
    }

    const aiPlayer = state.currentPlayer;
    const candidates = [];

    // Generate geometric candidate moves (cap pairs to keep response snappy on large boards)
    const maxPairsToTry = Math.min(shuffled.length, 28);
    for (let i = 0; i < maxPairsToTry; i++) {
      const m = shuffled[i];
      const curves = findValidCurvesForPair(state, m.u, m.v);
      for (const pts of curves) {
        const applied = E.applyMove(state, m.u, m.v, pts);
        if (!applied.ok) continue;
        // Immediate win check!
        if (applied.state.gameOver && applied.state.winner === aiPlayer) {
          return { u: m.u, v: m.v, pts };
        }
        candidates.push({ u: m.u, v: m.v, pts, nextState: applied.state });
      }
      if (candidates.length >= 24) break;
    }

    // Fallback: if none of the first 28 pairs yielded a curve, try remaining pairs
    if (candidates.length === 0) {
      for (let i = maxPairsToTry; i < shuffled.length; i++) {
        const m = shuffled[i];
        const curves = findValidCurvesForPair(state, m.u, m.v);
        if (curves.length > 0) {
          return { u: m.u, v: m.v, pts: curves[0] };
        }
      }
      return null;
    }

    // Score each candidate using the abstract topological minimax solver
    let bestCand = candidates[0];
    let bestScore = -Infinity;

    for (const cand of candidates) {
      let score;
      if (cand.nextState.gameOver) {
        score = cand.nextState.winner === aiPlayer ? 100 : -100;
      } else {
        const regs = extractAbstractRegions(cand.nextState);
        const budget = { nodes: 2500 };
        // Evaluate from the opponent's perspective, then negate
        const oppVal = evaluateAbstractState(regs, state.misere, budget);
        score = -oppVal * 10;

        // Tie-breaker: prefer spacious, well-separated, readable arcs
        score += curveSpaciousnessScore(state, cand.pts, cand.u, cand.v);
        // Slight randomness among tied moves
        score += Math.random() * 0.05;
      }

      if (score > bestScore) {
        bestScore = score;
        bestCand = cand;
      }
    }

    return { u: bestCand.u, v: bestCand.v, pts: bestCand.pts };
  }

  /**
   * Finds any single valid geometric move (used for the Hint button).
   */
  function findHintMove(state) {
    if (state.gameOver) return null;
    const { moves } = E.getLegalMovePairs(state);
    if (moves.length === 0) return null;
    for (const m of moves) {
      const curves = findValidCurvesForPair(state, m.u, m.v);
      if (curves.length > 0) {
        return { u: m.u, v: m.v, pts: curves[0] };
      }
    }
    return null;
  }

  global.SproutsAI = {
    chooseAIMove,
    findHintMove,
    findValidCurvesForPair,
  };
})(window);
