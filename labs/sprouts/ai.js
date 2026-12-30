/**
 * Sprouts — AI Player & Geometric Curve Router
 *
 * Combines:
 *  1. Geometric curve generation:
 *     - Direct Bezier arcs & teardrop/enclosing self-loops (Plane)
 *     - 1-wrap Bezier/straight arcs across identified edges (Torus & Klein Bottle)
 *     - Distance-transform A* medial-axis routing (Plane + wrapped Torus/Klein grid)
 *  2. Topological minimax / alpha-beta evaluation with memoization for
 *     Normal and Misere play across k-Sprouts (k in {2,3,4}), Brussels Sprouts,
 *     and curved surfaces.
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

    let bends;
    const isChainFk = state.preset === 'chain_fk';
    if (isChainFk) {
      const toCenterDot = (E.WORLD_W * 0.5 - mx) * nx + (E.WORLD_H * 0.5 - my) * ny;
      const inSign = toCenterDot >= 0 ? 1 : -1;
      bends = [
        0.18 * inSign,
        0.34 * inSign,
        0,
        0.52 * inSign,
        -0.18 * inSign,
        0.78 * inSign,
        -0.34 * inSign,
        -0.55 * inSign,
      ];
    } else {
      bends = [0.42, -0.42, 0.72, -0.72, 0.24, -0.24, 1.05, -1.05, 1.45, -1.45, 0];
    }
    const results = [];
    const steps = Math.max(22, Math.min(56, Math.round(d / 7)));

    for (const b of bends) {
      const scale = isChainFk ? Math.min(Math.max(d, 75), 240) : Math.max(d, 115);
      const offset = b * scale;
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
          results.push(pts);
          if (results.length >= 3) return results;
        }
      }
    }

    // Also try enclosing a nearby live spot if possible (strategic trapping loop!)
    for (let s = 0; s < state.spots.length; s++) {
      if (s === uId || !E.isSpotLive(state.spots[s])) continue;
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
        results.push(pts);
        break;
      }
    }

    return results;
  }

  /**
   * Generates direct and 1-wrap Bezier/straight candidates on Torus or Klein Bottle,
   * connecting u to v and to v's 4 shifted/twisted deck-transformation images.
   * Also supports u === v (handle/crosscap loops + local teardrops).
   */
  function generateSurfaceArcCandidates(state, uId, vId) {
    const u = state.spots[uId];
    const v = state.spots[vId];
    const surface = state.surface;
    const isKlein = surface === 'klein';
    const { y0, y1, w, h } = E.SURFACE_BOX;

    const results = [];
    const targets = [];

    if (uId !== vId) {
      targets.push({ x: v.x, y: v.y });
    }
    // 4 single-wrap deck images: right, left, bottom, top
    targets.push({ x: v.x + w, y: isKlein ? y0 + y1 - v.y : v.y });
    targets.push({ x: v.x - w, y: isKlein ? y0 + y1 - v.y : v.y });
    targets.push({ x: v.x, y: v.y + h });
    targets.push({ x: v.x, y: v.y - h });

    // Sort targets by Euclidean distance from u so shorter, cleaner arcs are tried first
    targets.sort((a, b) => E.dist2(u, a) - E.dist2(u, b));

    const bends = [0, 0.25, -0.25, 0.5, -0.5, 0.85, -0.85];

    for (const vImg of targets) {
      const dx = vImg.x - u.x;
      const dy = vImg.y - u.y;
      const d = Math.hypot(dx, dy) || 1;
      const mx = (u.x + vImg.x) * 0.5;
      const my = (u.y + vImg.y) * 0.5;
      const nx = -dy / d;
      const ny = dx / d;
      const steps = Math.max(24, Math.min(72, Math.round(d / 8)));

      for (const b of bends) {
        const offset = b * Math.min(d * 0.6, 180);
        const ctrl = { x: mx + nx * offset, y: my + ny * offset };
        const pts = sampleQuadBezier(u, ctrl, vImg, steps);
        const res = E.validateStroke(state, uId, vId, pts, true);
        if (res.valid) {
          results.push(pts);
          if (results.length >= 4) return results;
        }
      }
    }

    if (uId === vId && results.length < 3) {
      const localLoops = generateSelfLoopCandidates(state, uId);
      for (const lp of localLoops) {
        results.push(lp);
        if (results.length >= 4) break;
      }
    }

    return results;
  }

  // ---------- Distance-Transform A* Medial-Axis Curve Router ----------

  function segClearOfObstacles(state, a, b, uId, vId, isStart, isEnd) {
    const isBrussels = state.variant === 'brussels';
    const spotU = state.spots[uId];
    const spotV = state.spots[vId];

    // Check spots
    for (let s = 0; s < state.spots.length; s++) {
      if ((isStart && s === uId) || (isEnd && s === vId)) continue;
      const sp = state.spots[s];
      if (isBrussels && sp.isArm && !E.isSpotLive(sp)) continue;
      let req = isBrussels ? (sp.isHub ? 6.0 : 8.5) : E.MIN_SPOT_CLEARANCE;
      if (isBrussels && sp.isHub) {
        if (isStart && spotU && spotU.armHubId === s) {
          req = Math.min(req, Math.max(2.5, E.dist(spotU, sp) - 2.0));
        }
        if (isEnd && spotV && spotV.armHubId === s) {
          req = Math.min(req, Math.max(2.5, E.dist(spotV, sp) - 2.0));
        }
      }
      if (E.pointToSegDist(sp, a, b) < req) {
        return false;
      }
    }
    // Check edges
    for (let e = 0; e < state.edges.length; e++) {
      const edge = state.edges[e];
      const eSegs = E.edgeSegments(edge);
      for (let esi = 0; esi < eSegs.length; esi++) {
        const epts = eSegs[esi];
        const eSegsCount = epts.length - 1;
        for (let j = 0; j < eSegsCount; j++) {
          const shareU =
            isStart &&
            ((esi === 0 && j <= 1 && edge.u === uId) ||
              (esi === eSegs.length - 1 && j >= eSegsCount - 2 && edge.v === uId));
          const shareV =
            isEnd &&
            ((esi === 0 && j <= 1 && edge.u === vId) ||
              (esi === eSegs.length - 1 && j >= eSegsCount - 2 && edge.v === vId));
          if (shareU || shareV) {
            if (esi === 0 && j === 0 && ((isStart && edge.u === uId) || (isEnd && edge.u === vId))) {
              continue;
            }
            if (
              esi === eSegs.length - 1 &&
              j === eSegsCount - 1 &&
              ((isStart && edge.v === uId) || (isEnd && edge.v === vId))
            ) {
              continue;
            }
            if (E.segmentsIntersect(a, b, epts[j], epts[j + 1])) return false;
            continue;
          }
          if (E.segToSegDist(a, b, epts[j], epts[j + 1]) < E.MIN_EDGE_CLEARANCE) {
            return false;
          }
        }
      }
    }
    return true;
  }

  function routeWithGridAStar(state, uId, vId, gridSize) {
    const spots = state.spots;
    const edges = state.edges;
    const isBrussels = state.variant === 'brussels';
    const spotU = spots[uId];
    const spotV = spots[vId];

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
    const isChainFk = state.preset === 'chain_fk' && state.arenaPoly && state.arenaPoly.length >= 3;
    const pad = isChainFk ? 24 : 155;
    minX = isChainFk ? minX - pad : Math.min(minX - pad, 20);
    minY = isChainFk ? minY - pad : Math.min(minY - pad, 20);
    maxX = isChainFk ? maxX + pad : Math.max(maxX + pad, E.WORLD_W - 20);
    maxY = isChainFk ? maxY + pad : Math.max(maxY + pad, E.WORLD_H - 20);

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

    // Rasterize exterior of arenaPoly as blocked in Chain F_k preset
    if (isChainFk) {
      for (let gy = 0; gy < H; gy++) {
        for (let gx = 0; gx < W; gx++) {
          if (!E.pointInPolygon(toWorld(gx, gy), state.arenaPoly)) {
            blocked[gy * W + gx] = 1;
          }
        }
      }
    }

    // Rasterize all edges as obstacles
    const edgePad = Math.max(3.5, cellSize * 0.6);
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
      const sp = spots[s];
      if (isBrussels && sp.isArm && !E.isSpotLive(sp)) continue;
      let r;
      if (isBrussels) {
        r = s === uId || s === vId ? 6 : sp.isHub ? 6.5 : 9;
      } else {
        r = s === uId || s === vId ? 9 : 15;
      }
      markDisk(sp.x, sp.y, r);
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

    function collectPortals(spot, isStart) {
      const portals = [];
      const radii = isBrussels ? [8, 12, 16, 22, 30] : [14, 18, 24, 32, 42];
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
    const resampled = E.resamplePolyline(full, 10);
    const smoothed = E.smoothPolyline(resampled, 3);
    const smoothVal = E.validateStroke(state, uId, vId, smoothed, true);
    if (smoothVal.valid) return smoothVal.pts;

    const rawVal = E.validateStroke(state, uId, vId, full, true);
    if (rawVal.valid) return rawVal.pts;
    return null;
  }

  /**
   * Wrapped-grid A* fallback for Torus & Klein Bottle.
   * Reconstructs an unwrapped continuous polyline that `clipWrappedPolyline`
   * maps cleanly across boundaries from spotU to spotV.
   */
  function routeWithSurfaceAStar(state, uId, vId, GW, GH) {
    const spots = state.spots;
    const edges = state.edges;
    const isBrussels = state.variant === 'brussels';
    const isKlein = state.surface === 'klein';
    const spotU = spots[uId];
    const spotV = spots[vId];

    const { x0, y0, w, h } = E.SURFACE_BOX;
    const cellW = w / GW;
    const cellH = h / GH;
    const cellSize = Math.max(cellW, cellH);

    const blocked = new Uint8Array(GW * GH);

    function toGX(x) {
      return Math.max(0, Math.min(GW - 1, Math.floor((x - x0) / cellW)));
    }
    function toGY(y) {
      return Math.max(0, Math.min(GH - 1, Math.floor((y - y0) / cellH)));
    }
    function toWorld(gx, gy) {
      return { x: x0 + (gx + 0.5) * cellW, y: y0 + (gy + 0.5) * cellH };
    }

    function markDisk(cx, cy, radius) {
      const rCellsX = Math.ceil(radius / cellW);
      const rCellsY = Math.ceil(radius / cellH);
      const gx0 = toGX(cx);
      const gy0 = toGY(cy);
      const r2 = radius * radius;
      for (let dy = -rCellsY; dy <= rCellsY; dy++) {
        const gy = gy0 + dy;
        if (gy < 0 || gy >= GH) continue;
        for (let dx = -rCellsX; dx <= rCellsX; dx++) {
          const gx = gx0 + dx;
          if (gx < 0 || gx >= GW) continue;
          const wp = toWorld(gx, gy);
          if ((wp.x - cx) * (wp.x - cx) + (wp.y - cy) * (wp.y - cy) <= r2) {
            blocked[gy * GW + gx] = 1;
          }
        }
      }
    }

    const edgePad = Math.max(3.5, cellSize * 0.58);
    for (const edge of edges) {
      const segs = E.edgeSegments(edge);
      for (const pts of segs) {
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
    }

    for (let s = 0; s < spots.length; s++) {
      const sp = spots[s];
      if (isBrussels && sp.isArm && !E.isSpotLive(sp)) continue;
      let r;
      if (isBrussels) {
        r = s === uId || s === vId ? 5.5 : sp.isHub ? 6.5 : 9;
      } else {
        r = s === uId || s === vId ? 8 : 14.5;
      }
      markDisk(sp.x, sp.y, r);
    }

    function stepNeighbor(gx, gy, dx, dy) {
      let nx = gx + dx;
      let ny = gy + dy;
      let crossedLR = false;
      if (nx < 0) {
        nx = GW - 1;
        crossedLR = true;
        if (isKlein) ny = GH - 1 - ny;
      } else if (nx >= GW) {
        nx = 0;
        crossedLR = true;
        if (isKlein) ny = GH - 1 - ny;
      }
      if (ny < 0) {
        ny = GH - 1;
      } else if (ny >= GH) {
        ny = 0;
      }
      return { idx: ny * GW + nx, nx, ny, crossedLR };
    }

    // Clearance field with wrapped adjacency
    const clearance = new Int16Array(GW * GH);
    clearance.fill(-1);
    const queue = new Int32Array(GW * GH);
    let qHead = 0;
    let qTail = 0;
    for (let i = 0; i < GW * GH; i++) {
      if (blocked[i]) {
        clearance[i] = 0;
        queue[qTail++] = i;
      }
    }
    const dirs4 = [[-1, 0], [1, 0], [0, -1], [0, 1]];
    while (qHead < qTail) {
      const idx = queue[qHead++];
      const gx = idx % GW;
      const gy = (idx - gx) / GW;
      const nd = clearance[idx] + 1;
      for (let d = 0; d < 4; d++) {
        const nb = stepNeighbor(gx, gy, dirs4[d][0], dirs4[d][1]);
        if (clearance[nb.idx] === -1) {
          clearance[nb.idx] = nd;
          queue[qTail++] = nb.idx;
        }
      }
    }

    function collectPortals(spot, isStart) {
      const portals = [];
      const radii = isBrussels ? [8, 12, 16, 22, 30] : [13, 18, 24, 32];
      for (const rad of radii) {
        for (let k = 0; k < 32; k++) {
          const ang = (2 * Math.PI * k) / 32;
          const p = { x: spot.x + rad * Math.cos(ang), y: spot.y + rad * Math.sin(ang) };
          if (!E.isInsideSurfaceBox(p, 2)) continue;
          const gx = toGX(p.x);
          const gy = toGY(p.y);
          const idx = gy * GW + gx;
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

    const isGoal = new Uint8Array(GW * GH);
    for (const g of goalCells) isGoal[g] = 1;

    const gScore = new Float32Array(GW * GH);
    gScore.fill(Infinity);
    const parent = new Int32Array(GW * GH);
    parent.fill(-1);
    const parentStep = new Int8Array(GW * GH * 3); // [dx, dy, crossedLR]
    const closed = new Uint8Array(GW * GH);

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
    function torusHeuristic(gx, gy) {
      const dx = Math.min(Math.abs(gx - goalGX), GW - Math.abs(gx - goalGX));
      const dy = Math.min(Math.abs(gy - goalGY), GH - Math.abs(gy - goalGY));
      return Math.hypot(dx, dy) * 0.85;
    }

    for (const s of startCells) {
      gScore[s] = 0;
      const sx = s % GW;
      const sy = (s - sx) / GW;
      heapPush(s, torusHeuristic(sx, sy));
    }

    // 4-connected steps on wrapped grid keep boundary crossings clean and orthogonal
    let foundGoal = -1;
    let expansions = 0;
    const maxExpansions = GW * GH;

    while (heapIdx.length > 0 && expansions < maxExpansions) {
      const cur = heapPop();
      if (closed[cur]) continue;
      closed[cur] = 1;
      expansions++;

      if (isGoal[cur]) {
        foundGoal = cur;
        break;
      }

      const cx = cur % GW;
      const cy = (cur - cx) / GW;
      const curG = gScore[cur];

      for (let d = 0; d < 4; d++) {
        const sdx = dirs4[d][0];
        const sdy = dirs4[d][1];
        const nb = stepNeighbor(cx, cy, sdx, sdy);
        if (blocked[nb.idx] || closed[nb.idx]) continue;

        const clr = Math.max(1, clearance[nb.idx]);
        const penalty = clr < 6 ? (6 - clr) * 1.8 : 0;
        const ng = curG + 1 + penalty;
        if (ng < gScore[nb.idx]) {
          gScore[nb.idx] = ng;
          parent[nb.idx] = cur;
          parentStep[nb.idx * 3] = sdx;
          parentStep[nb.idx * 3 + 1] = sdy;
          parentStep[nb.idx * 3 + 2] = nb.crossedLR ? 1 : 0;
          heapPush(nb.idx, ng + torusHeuristic(nb.nx, nb.ny));
        }
      }
    }

    if (foundGoal === -1) return null;

    // Reconstruct cell sequence
    const cells = [];
    let cur = foundGoal;
    while (cur !== -1) {
      cells.push(cur);
      cur = parent[cur];
    }
    cells.reverse();

    // Unwrap cell sequence into a continuous raw polyline so clipWrappedPolyline maps it exactly
    const firstGX = cells[0] % GW;
    const firstGY = (cells[0] - firstGX) / GW;
    const firstW = toWorld(firstGX, firstGY);
    const unwrapped = [{ x: spotU.x, y: spotU.y }, { x: firstW.x, y: firstW.y }];
    let curX = firstW.x;
    let curY = firstW.y;
    let flipY = 1;

    for (let i = 1; i < cells.length; i++) {
      const c = cells[i];
      const sdx = parentStep[c * 3];
      const sdy = parentStep[c * 3 + 1];
      const crossedLR = parentStep[c * 3 + 2] === 1;
      curX += sdx * cellW;
      curY += flipY * sdy * cellH;
      unwrapped.push({ x: curX, y: curY });
      if (isKlein && crossedLR) {
        flipY = -flipY;
      }
    }

    // Connect final cell center to spotV in unwrapped space
    const lastGX = cells[cells.length - 1] % GW;
    const lastGY = (cells[cells.length - 1] - lastGX) / GW;
    const lastW = toWorld(lastGX, lastGY);
    unwrapped.push({
      x: curX + (spotV.x - lastW.x),
      y: curY + flipY * (spotV.y - lastW.y),
    });

    const smoothed = E.smoothPolyline(unwrapped, 2);
    const smoothVal = E.validateStroke(state, uId, vId, smoothed, true);
    if (smoothVal.valid) return smoothed;

    const rawVal = E.validateStroke(state, uId, vId, unwrapped, true);
    if (rawVal.valid) return unwrapped;
    return null;
  }

  function findValidCurvesForPair(state, uId, vId) {
    if (state.surface && state.surface !== 'plane') {
      const surfArcs = generateSurfaceArcCandidates(state, uId, vId);
      if (surfArcs.length > 0) return surfArcs;

      if (uId !== vId) {
        const a1 = routeWithSurfaceAStar(state, uId, vId, 84, 68);
        if (a1) return [a1];
        const a2 = routeWithSurfaceAStar(state, uId, vId, 120, 98);
        if (a2) return [a2];
      }
      return [];
    }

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

  function extractAbstractRegions(state) {
    const topo =
      state.surface && state.surface !== 'plane'
        ? E.computeSurfaceLegalMoves(state).topo
        : E.computePlanarFaces(state);
    const regions = [];
    const seenShared = new Set();

    for (const f of topo.faces) {
      if (state.preset === 'chain_fk' && f.isOuter) continue;
      const lives = [];
      for (const s of f.liveSpots) {
        const rem = E.spotLives(state.spots[s]);
        if (rem <= 0) continue;
        if (rem === 1 && topo.spotFaces[s].length > 1) {
          if (seenShared.has(s)) continue;
          seenShared.add(s);
        }
        lives.push(rem);
      }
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
  function evaluateAbstractState(regions, misere, budget, newSpotLives) {
    const memo = new Map();
    const addedLives = newSpotLives === 0 ? 0 : 1;

    function search(regs, depth) {
      const key = canonicalKey(regs);
      if (key === '') {
        return misere ? 1 : -1;
      }
      if (memo.has(key)) return memo.get(key);
      if (budget.nodes <= 0 || depth <= 0) {
        let totalLives = 0;
        for (const r of regs) {
          for (const l of r) totalLives += l;
        }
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

          const splits = [[[], rem]];
          if (rem.length > 0) {
            splits.push([[rem[0]], rem.slice(1)]);
            if (rem.length >= 2) {
              const half = Math.ceil(rem.length / 2);
              splits.push([rem.slice(0, half), rem.slice(half)]);
            }
          }
          for (const [inList, outList] of splits) {
            const sideA = addedLives > 0 ? inList.concat([addedLives]) : inList.slice();
            const sideB = addedLives > 0 ? outList.concat([addedLives]) : outList.slice();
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
            if (addedLives > 0) filtered.push(addedLives);
            childMoves.push(normalizeRegions(others.concat([filtered])));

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
    const clipped = E.clipWrappedPolyline(pts, state.surface || 'plane');
    const segs = clipped.segments;
    const len = E.segmentsTotalLength(segs);
    let minClear = Infinity;

    for (let si = 0; si < segs.length; si++) {
      const spts = segs[si];
      const startIdx = Math.max(1, Math.floor(spts.length * 0.2));
      const endIdx = Math.min(spts.length - 2, Math.ceil(spts.length * 0.8));
      for (let i = startIdx; i <= endIdx; i += 2) {
        const p = spts[i];
        for (let s = 0; s < state.spots.length; s++) {
          const d = E.dist(p, state.spots[s]);
          if (d < minClear) minClear = d;
        }
        for (let e = 0; e < state.edges.length; e++) {
          const eSegs = E.edgeSegments(state.edges[e]);
          for (let esi = 0; esi < eSegs.length; esi++) {
            const epts = eSegs[esi];
            for (let j = 0; j < epts.length - 1; j++) {
              const d = E.pointToSegDist(p, epts[j], epts[j + 1]);
              if (d < minClear) minClear = d;
            }
          }
        }
      }
    }
    if (!isFinite(minClear)) minClear = 80;
    const clearScore = Math.min(minClear, 90) * 0.025;
    const idealLen = uId === vId ? 240 : 260;
    const lenScore = Math.min(len, idealLen) * 0.004 - Math.max(0, len - 480) * 0.0015;
    return clearScore + lenScore;
  }

  function makeMoveResult(state, u, v, pts) {
    const clipped = E.clipWrappedPolyline(pts, state.surface || 'plane');
    return { u, v, pts, segments: clipped.segments };
  }

  /**
   * Computes the best move for the current player in `state`.
   * Returns { u, v, pts, segments } or null if no legal move exists.
   */
  function chooseAIMove(state) {
    if (state.gameOver) return null;
    const { moves } = E.getLegalMovePairs(state);
    if (moves.length === 0) return null;

    const shuffled = moves.slice();
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = shuffled[i];
      shuffled[i] = shuffled[j];
      shuffled[j] = tmp;
    }

    const aiPlayer = state.currentPlayer;
    const isBrussels = state.variant === 'brussels';
    const candidates = [];

    const maxPairsToTry = Math.min(shuffled.length, 28);
    for (let i = 0; i < maxPairsToTry; i++) {
      const m = shuffled[i];
      const curves = findValidCurvesForPair(state, m.u, m.v);
      for (const pts of curves) {
        const applied = E.applyMove(state, m.u, m.v, pts);
        if (!applied.ok) continue;
        if (applied.state.gameOver && applied.state.winner === aiPlayer) {
          return makeMoveResult(state, m.u, m.v, pts);
        }
        candidates.push({ u: m.u, v: m.v, pts, nextState: applied.state });
      }
      if (candidates.length >= 24) break;
    }

    if (candidates.length === 0) {
      for (let i = maxPairsToTry; i < shuffled.length; i++) {
        const m = shuffled[i];
        const curves = findValidCurvesForPair(state, m.u, m.v);
        if (curves.length > 0) {
          return makeMoveResult(state, m.u, m.v, curves[0]);
        }
      }
      return null;
    }

    const newSpotLives = state.lifeK === 2 ? 0 : 1;
    let bestCand = candidates[0];
    let bestScore = -Infinity;

    for (const cand of candidates) {
      let score;
      if (cand.nextState.gameOver) {
        score = cand.nextState.winner === aiPlayer ? 100 : -100;
      } else if (isBrussels) {
        // In Brussels Sprouts:
        // On Plane, total moves = 5n-2 is invariant; on Torus/Klein, parity can vary.
        // Prefer spacious curves + mild preference for leaving fewer immediate traps.
        const oppMoves = E.getLegalMovePairs(cand.nextState).moves.length;
        score = curveSpaciousnessScore(state, cand.pts, cand.u, cand.v);
        if (state.surface === 'klein') {
          // Encourage parity flexibility on Klein Bottle
          score += (oppMoves % 2 === 0 ? 0.35 : -0.15) * (state.misere ? -1 : 1);
        }
        score += Math.random() * 0.08;
      } else {
        const regs = extractAbstractRegions(cand.nextState);
        const budget = { nodes: 2500 };
        const oppVal = evaluateAbstractState(regs, state.misere, budget, newSpotLives);
        score = -oppVal * 10;
        score += curveSpaciousnessScore(state, cand.pts, cand.u, cand.v);
        score += Math.random() * 0.05;
      }

      if (score > bestScore) {
        bestScore = score;
        bestCand = cand;
      }
    }

    return makeMoveResult(state, bestCand.u, bestCand.v, bestCand.pts);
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
        return makeMoveResult(state, m.u, m.v, curves[0]);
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
