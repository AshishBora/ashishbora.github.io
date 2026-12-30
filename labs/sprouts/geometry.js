/**
 * Sprouts — Geometry, Planar & Curved-Surface Topology, and Game Engine
 *
 * Supports:
 *  - Variable Spot-Life k-Sprouts (k in {2, 3, 4}, default 3)
 *  - Brussels Sprouts (crosses with 4n invariant live open arms)
 *  - Surfaces: Plane (chi=2), Flat-Square Torus (chi=0), Klein Bottle (chi=0)
 *
 * Represents the game as an embedded multigraph with explicit polyline edges:
 *   spots: [{ id, x, y, degree, maxDegree, createdAtMove, isHub?, isArm?, armHubId? }]
 *   edges: [{ id, u, v, pts: [{x, y}, ...], segments?: [[{x,y},...], ...], player, moveIndex, isStub?, isCrossbar? }]
 */
(function (global) {
  'use strict';

  const WORLD_W = 800;
  const WORLD_H = 600;
  const SURFACE_BOX = { x0: 80, y0: 40, w: 640, h: 520, x1: 720, y1: 560 };

  const SPOT_RADIUS = 11;
  const MIN_SPOT_CLEARANCE = 14;
  const EXIT_RADIUS = 17;
  const MIN_EDGE_CLEARANCE = 3.5;
  const RESAMPLE_STEP = 7;

  const BRUSSELS_STUB_LEN = 22;
  const BRUSSELS_CROSSBAR_LENS = [18, 14, 10, 7, 5];
  const BRUSSELS_ARM_CLEARANCE = 8.5;
  const BRUSSELS_HUB_CLEARANCE = 6.0;
  const BRUSSELS_EXIT_RADIUS = 10;

  // ---------- Spot & Edge Helpers ----------

  function spotMaxDegree(sp) {
    return sp && sp.maxDegree != null ? sp.maxDegree : 3;
  }

  function spotLives(sp) {
    if (!sp) return 0;
    return Math.max(0, spotMaxDegree(sp) - sp.degree);
  }

  function isSpotLive(sp) {
    return spotLives(sp) > 0;
  }

  function edgeSegments(edge) {
    if (edge && edge.segments && edge.segments.length > 0) {
      return edge.segments;
    }
    return edge && edge.pts ? [edge.pts] : [];
  }

  // ---------- Basic Vector & Segment Math ----------

  function dist2(a, b) {
    const dx = a.x - b.x;
    const dy = a.y - b.y;
    return dx * dx + dy * dy;
  }

  function dist(a, b) {
    return Math.hypot(a.x - b.x, a.y - b.y);
  }

  function cross(ax, ay, bx, by) {
    return ax * by - ay * bx;
  }

  function pointToSegDist2(p, a, b) {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len2 = dx * dx + dy * dy;
    if (len2 < 1e-12) return dist2(p, a);
    let t = ((p.x - a.x) * dx + (p.y - a.y) * dy) / len2;
    if (t < 0) t = 0;
    else if (t > 1) t = 1;
    const px = a.x + t * dx;
    const py = a.y + t * dy;
    const ex = p.x - px;
    const ey = p.y - py;
    return ex * ex + ey * ey;
  }

  function pointToSegDist(p, a, b) {
    return Math.sqrt(pointToSegDist2(p, a, b));
  }

  function onSegment(p, a, b, eps) {
    return (
      p.x >= Math.min(a.x, b.x) - eps &&
      p.x <= Math.max(a.x, b.x) + eps &&
      p.y >= Math.min(a.y, b.y) - eps &&
      p.y <= Math.max(a.y, b.y) + eps
    );
  }

  /**
   * Returns intersection point {x, y} if segments AB and CD intersect (including endpoints),
   * or null otherwise.
   */
  function segmentsIntersect(a, b, c, d) {
    if (
      Math.max(a.x, b.x) < Math.min(c.x, d.x) - 1e-6 ||
      Math.max(c.x, d.x) < Math.min(a.x, b.x) - 1e-6 ||
      Math.max(a.y, b.y) < Math.min(c.y, d.y) - 1e-6 ||
      Math.max(c.y, d.y) < Math.min(a.y, b.y) - 1e-6
    ) {
      return null;
    }

    const rX = b.x - a.x;
    const rY = b.y - a.y;
    const sX = d.x - c.x;
    const sY = d.y - c.y;
    const rxs = cross(rX, rY, sX, sY);
    const qpx = c.x - a.x;
    const qpy = c.y - a.y;
    const qpxr = cross(qpx, qpy, rX, rY);

    if (Math.abs(rxs) < 1e-9) {
      if (Math.abs(qpxr) < 1e-6) {
        if (
          onSegment(c, a, b, 1e-6) ||
          onSegment(d, a, b, 1e-6) ||
          onSegment(a, c, d, 1e-6) ||
          onSegment(b, c, d, 1e-6)
        ) {
          return { x: (a.x + b.x + c.x + d.x) * 0.25, y: (a.y + b.y + c.y + d.y) * 0.25 };
        }
      }
      return null;
    }

    const t = cross(qpx, qpy, sX, sY) / rxs;
    const u = qpxr / rxs;
    if (t >= -1e-7 && t <= 1 + 1e-7 && u >= -1e-7 && u <= 1 + 1e-7) {
      return { x: a.x + t * rX, y: a.y + t * rY };
    }
    return null;
  }

  function segToSegDist(a, b, c, d) {
    if (segmentsIntersect(a, b, c, d)) return 0;
    const d1 = pointToSegDist2(a, c, d);
    const d2 = pointToSegDist2(b, c, d);
    const d3 = pointToSegDist2(c, a, b);
    const d4 = pointToSegDist2(d, a, b);
    return Math.sqrt(Math.min(d1, d2, d3, d4));
  }

  // ---------- Polyline & Wrapped-Surface Utilities ----------

  function polylineLength(pts) {
    let total = 0;
    for (let i = 1; i < pts.length; i++) {
      total += dist(pts[i - 1], pts[i]);
    }
    return total;
  }

  function segmentsTotalLength(segments) {
    let total = 0;
    for (let s = 0; s < segments.length; s++) {
      total += polylineLength(segments[s]);
    }
    return total;
  }

  function resamplePolyline(pts, step) {
    if (pts.length < 2) return pts.map((p) => ({ x: p.x, y: p.y }));
    const out = [{ x: pts[0].x, y: pts[0].y }];
    let acc = 0;
    for (let i = 1; i < pts.length; i++) {
      let prev = pts[i - 1];
      const curr = pts[i];
      let segLen = dist(prev, curr);
      if (segLen < 1e-6) continue;
      while (acc + segLen >= step) {
        const remain = step - acc;
        const t = remain / segLen;
        const nx = prev.x + t * (curr.x - prev.x);
        const ny = prev.y + t * (curr.y - prev.y);
        const np = { x: nx, y: ny };
        out.push(np);
        prev = np;
        segLen = dist(prev, curr);
        acc = 0;
      }
      acc += segLen;
    }
    const last = pts[pts.length - 1];
    if (dist(out[out.length - 1], last) > 0.5) {
      out.push({ x: last.x, y: last.y });
    } else {
      out[out.length - 1] = { x: last.x, y: last.y };
    }
    return out;
  }

  function smoothPolyline(pts, iterations) {
    if (pts.length <= 3) return pts.map((p) => ({ x: p.x, y: p.y }));
    let cur = pts.map((p) => ({ x: p.x, y: p.y }));
    for (let it = 0; it < iterations; it++) {
      const next = [cur[0]];
      for (let i = 1; i < cur.length - 1; i++) {
        next.push({
          x: 0.25 * cur[i - 1].x + 0.5 * cur[i].x + 0.25 * cur[i + 1].x,
          y: 0.25 * cur[i - 1].y + 0.5 * cur[i].y + 0.25 * cur[i + 1].y,
        });
      }
      next.push(cur[cur.length - 1]);
      cur = next;
    }
    return cur;
  }

  /**
   * Removes accidental self-loops from a freehand polyline on the go.
   * For each appended segment (out[n-2], out[n-1]), checks earlier non-adjacent
   * segments (out[k], out[k+1]) for 0 <= k <= n - 4. If an intersection ix is
   * found (and is not right at the starting spot exit), splices out the loop:
   * out.slice(0, k + 1).concat([ix, b]).
   */
  function snipSelfIntersections(pts) {
    if (!pts || pts.length < 4) {
      return pts ? pts.map((p) => ({ x: p.x, y: p.y })) : [];
    }
    const out = [{ x: pts[0].x, y: pts[0].y }];
    for (let i = 1; i < pts.length; i++) {
      const p = { x: pts[i].x, y: pts[i].y };
      if (dist(out[out.length - 1], p) < 1e-6) continue;
      out.push(p);
      const n = out.length;
      if (n < 4) continue;
      const a = out[n - 2];
      const b = out[n - 1];
      for (let k = 0; k <= n - 4; k++) {
        const ix = segmentsIntersect(out[k], out[k + 1], a, b);
        if (!ix) continue;
        // Preserve deliberate self-loops returning to the starting spot exit
        if (k === 0 && dist(ix, out[0]) <= EXIT_RADIUS) continue;
        const snipped = out.slice(0, k + 1);
        if (dist(snipped[snipped.length - 1], ix) > 1e-4) {
          snipped.push({ x: ix.x, y: ix.y });
        }
        if (dist(snipped[snipped.length - 1], b) > 1e-4) {
          snipped.push({ x: b.x, y: b.y });
        }
        out.length = 0;
        for (let m = 0; m < snipped.length; m++) out.push(snipped[m]);
        break;
      }
    }
    return out;
  }

  /**
   * Ramer-Douglas-Peucker polyline simplification that preserves exact endpoints
   * while removing collinear and jittery intermediate points within tolerance `tol`.
   */
  function simplifyStroke(pts, tol) {
    if (!pts || pts.length <= 2) {
      return pts ? pts.map((p) => ({ x: p.x, y: p.y })) : [];
    }
    const eps = typeof tol === 'number' && tol > 0 ? tol : 2.0;

    function rdp(startIdx, endIdx) {
      let maxD = -1;
      let maxIdx = -1;
      const a = pts[startIdx];
      const b = pts[endIdx];
      for (let i = startIdx + 1; i < endIdx; i++) {
        const d = pointToSegDist(pts[i], a, b);
        if (d > maxD) {
          maxD = d;
          maxIdx = i;
        }
      }
      if (maxD > eps && maxIdx !== -1) {
        const left = rdp(startIdx, maxIdx);
        const right = rdp(maxIdx, endIdx);
        return left.slice(0, -1).concat(right);
      }
      return [
        { x: a.x, y: a.y },
        { x: b.x, y: b.y },
      ];
    }

    return rdp(0, pts.length - 1);
  }

  function isInsideSurfaceBox(pt, margin) {
    const m = margin || 0;
    return (
      pt.x >= SURFACE_BOX.x0 + m &&
      pt.x <= SURFACE_BOX.x1 - m &&
      pt.y >= SURFACE_BOX.y0 + m &&
      pt.y <= SURFACE_BOX.y1 - m
    );
  }

  function clampToSurfaceBox(pt) {
    return {
      x: Math.max(SURFACE_BOX.x0, Math.min(SURFACE_BOX.x1, pt.x)),
      y: Math.max(SURFACE_BOX.y0, Math.min(SURFACE_BOX.y1, pt.y)),
    };
  }

  /**
   * Maps a continuous unwrapped polyline across SURFACE_BOX boundaries according
   * to the flat-square identification for Torus or Klein Bottle:
   *   - Top/Bottom: (x, y0) ~ (x, y1)  [parallel]
   *   - Left/Right on Torus: (x0, y) ~ (x1, y) [parallel]
   *   - Left/Right on Klein: (x0, y) ~ (x1, y0 + y1 - y) [vertical flip, dy -> -dy]
   *
   * Returns { segments: [[{x,y},...], ...], portals: [{x, y, side}, ...], endTip }.
   */
  function clipWrappedPolyline(rawPts, surface) {
    if (!rawPts || rawPts.length === 0) {
      return { segments: [], portals: [], endTip: null };
    }
    if (!surface || surface === 'plane') {
      const copy = rawPts.map((p) => ({ x: p.x, y: p.y }));
      return { segments: [copy], portals: [], endTip: copy[copy.length - 1] };
    }

    const { x0, y0, x1, y1 } = SURFACE_BOX;
    const isKlein = surface === 'klein';
    const EPS = 1e-6;

    const segments = [];
    const portals = [];
    let cur = clampToSurfaceBox(rawPts[0]);
    let curSeg = [{ x: cur.x, y: cur.y }];
    let flipY = 1;
    let totalCrossings = 0;
    const MAX_TOTAL_CROSSINGS = 24;

    for (let i = 1; i < rawPts.length; i++) {
      const rdx = rawPts[i].x - rawPts[i - 1].x;
      const rdy = rawPts[i].y - rawPts[i - 1].y;
      let dx = rdx;
      let dy = flipY * rdy;

      let stepCrossings = 0;
      while (stepCrossings < 8 && totalCrossings < MAX_TOTAL_CROSSINGS) {
        const nx = cur.x + dx;
        const ny = cur.y + dy;

        let bestT = Infinity;
        let hitSide = null;

        if (dx < -EPS && nx < x0 - EPS) {
          const t = (x0 - cur.x) / dx;
          if (t >= -EPS && t <= 1 + EPS && t < bestT) {
            bestT = Math.max(0, Math.min(1, t));
            hitSide = 'left';
          }
        }
        if (dx > EPS && nx > x1 + EPS) {
          const t = (x1 - cur.x) / dx;
          if (t >= -EPS && t <= 1 + EPS && t < bestT) {
            bestT = Math.max(0, Math.min(1, t));
            hitSide = 'right';
          }
        }
        if (dy < -EPS && ny < y0 - EPS) {
          const t = (y0 - cur.y) / dy;
          if (t >= -EPS && t <= 1 + EPS && t < bestT) {
            bestT = Math.max(0, Math.min(1, t));
            hitSide = 'top';
          }
        }
        if (dy > EPS && ny > y1 + EPS) {
          const t = (y1 - cur.y) / dy;
          if (t >= -EPS && t <= 1 + EPS && t < bestT) {
            bestT = Math.max(0, Math.min(1, t));
            hitSide = 'bottom';
          }
        }

        if (!hitSide) {
          const clamped = clampToSurfaceBox({ x: nx, y: ny });
          if (dist(curSeg[curSeg.length - 1], clamped) > 1e-4) {
            curSeg.push(clamped);
          }
          cur = clamped;
          break;
        }

        const hitPt = clampToSurfaceBox({
          x: hitSide === 'left' ? x0 : hitSide === 'right' ? x1 : cur.x + bestT * dx,
          y: hitSide === 'top' ? y0 : hitSide === 'bottom' ? y1 : cur.y + bestT * dy,
        });

        if (dist(curSeg[curSeg.length - 1], hitPt) > 1e-4) {
          curSeg.push(hitPt);
        }
        if (curSeg.length >= 2) {
          segments.push(curSeg);
        }
        portals.push({ x: hitPt.x, y: hitPt.y, side: hitSide });

        let remDx = (1 - bestT) * dx;
        let remDy = (1 - bestT) * dy;
        let rx = hitPt.x;
        let ry = hitPt.y;
        let oppSide = hitSide;

        if (hitSide === 'left') {
          rx = x1;
          oppSide = 'right';
          if (isKlein) {
            ry = y0 + y1 - hitPt.y;
            flipY = -flipY;
            remDy = -remDy;
          }
        } else if (hitSide === 'right') {
          rx = x0;
          oppSide = 'left';
          if (isKlein) {
            ry = y0 + y1 - hitPt.y;
            flipY = -flipY;
            remDy = -remDy;
          }
        } else if (hitSide === 'top') {
          ry = y1;
          oppSide = 'bottom';
        } else if (hitSide === 'bottom') {
          ry = y0;
          oppSide = 'top';
        }

        const reEntry = clampToSurfaceBox({ x: rx, y: ry });
        portals.push({ x: reEntry.x, y: reEntry.y, side: oppSide });
        curSeg = [{ x: reEntry.x, y: reEntry.y }];
        cur = reEntry;
        dx = remDx;
        dy = remDy;
        stepCrossings++;
        totalCrossings++;
      }
    }

    if (curSeg.length >= 2 || segments.length === 0) {
      if (curSeg.length === 1) {
        curSeg.push({ x: cur.x, y: cur.y });
      }
      segments.push(curSeg);
    }

    const lastSeg = segments[segments.length - 1];
    const endTip = lastSeg[lastSeg.length - 1];
    return { segments, portals, endTip };
  }

  function pointAtFraction(pts, frac) {
    const total = polylineLength(pts);
    const target = total * frac;
    let acc = 0;
    for (let i = 1; i < pts.length; i++) {
      const seg = dist(pts[i - 1], pts[i]);
      if (acc + seg >= target && seg > 1e-9) {
        const t = (target - acc) / seg;
        const dx = pts[i].x - pts[i - 1].x;
        const dy = pts[i].y - pts[i - 1].y;
        return {
          x: pts[i - 1].x + t * dx,
          y: pts[i - 1].y + t * dy,
          segArrayIdx: 0,
          segIndex: i - 1,
          t,
          tangentAngle: Math.atan2(dy, dx),
        };
      }
      acc += seg;
    }
    const mid = Math.floor(pts.length / 2);
    const prev = pts[Math.max(0, mid - 1)];
    const next = pts[Math.min(pts.length - 1, mid)];
    return {
      x: pts[mid].x,
      y: pts[mid].y,
      segArrayIdx: 0,
      segIndex: Math.max(0, mid - 1),
      t: 0.5,
      tangentAngle: Math.atan2(next.y - prev.y, next.x - prev.x),
    };
  }

  function pointAtFractionSegments(segments, frac) {
    if (segments.length === 1) {
      return pointAtFraction(segments[0], frac);
    }
    const total = segmentsTotalLength(segments);
    const target = total * frac;
    let acc = 0;
    for (let s = 0; s < segments.length; s++) {
      const pts = segments[s];
      for (let i = 1; i < pts.length; i++) {
        const seg = dist(pts[i - 1], pts[i]);
        if (acc + seg >= target && seg > 1e-9) {
          const t = (target - acc) / seg;
          const dx = pts[i].x - pts[i - 1].x;
          const dy = pts[i].y - pts[i - 1].y;
          return {
            x: pts[i - 1].x + t * dx,
            y: pts[i - 1].y + t * dy,
            segArrayIdx: s,
            segIndex: i - 1,
            t,
            tangentAngle: Math.atan2(dy, dx),
          };
        }
        acc += seg;
      }
    }
    const loc = pointAtFraction(segments[0], 0.5);
    loc.segArrayIdx = 0;
    return loc;
  }

  function splitPolylineAt(pts, loc) {
    const splitPt = { x: loc.x, y: loc.y };
    const first = [];
    for (let i = 0; i <= loc.segIndex; i++) {
      first.push({ x: pts[i].x, y: pts[i].y });
    }
    if (dist(first[first.length - 1], splitPt) > 0.5) {
      first.push({ x: splitPt.x, y: splitPt.y });
    } else {
      first[first.length - 1] = { x: splitPt.x, y: splitPt.y };
    }

    const second = [{ x: splitPt.x, y: splitPt.y }];
    for (let i = loc.segIndex + 1; i < pts.length; i++) {
      if (i === loc.segIndex + 1 && dist(splitPt, pts[i]) <= 0.5) continue;
      second.push({ x: pts[i].x, y: pts[i].y });
    }
    if (second.length < 2) {
      second.push({ x: pts[pts.length - 1].x, y: pts[pts.length - 1].y });
    }
    return { first, second, splitPt };
  }

  function splitWrappedSegments(segments, loc) {
    const sIdx = loc.segArrayIdx || 0;
    const { first, second, splitPt } = splitPolylineAt(segments[sIdx], loc);
    const firstSegments = segments
      .slice(0, sIdx)
      .map((seg) => seg.map((p) => ({ x: p.x, y: p.y })));
    firstSegments.push(first);

    const secondSegments = [second];
    for (let s = sIdx + 1; s < segments.length; s++) {
      secondSegments.push(segments[s].map((p) => ({ x: p.x, y: p.y })));
    }
    return { firstSegments, secondSegments, splitPt };
  }

  function minDistPointToEdges(pt, edges) {
    let best = Infinity;
    for (let e = 0; e < edges.length; e++) {
      const segs = edgeSegments(edges[e]);
      for (let s = 0; s < segs.length; s++) {
        const epts = segs[s];
        for (let i = 1; i < epts.length; i++) {
          const d2 = pointToSegDist2(pt, epts[i - 1], epts[i]);
          if (d2 < best) best = d2;
        }
      }
    }
    return Math.sqrt(best);
  }

  function minDistPointToSpots(pt, spots) {
    let best = Infinity;
    for (let i = 0; i < spots.length; i++) {
      const d2 = dist2(pt, spots[i]);
      if (d2 < best) best = d2;
    }
    return Math.sqrt(best);
  }

  function distToSurfaceBoxBoundary(pt) {
    return Math.min(
      pt.x - SURFACE_BOX.x0,
      SURFACE_BOX.x1 - pt.x,
      pt.y - SURFACE_BOX.y0,
      SURFACE_BOX.y1 - pt.y
    );
  }

  function chooseNewSpotLocation(segments, spots, edges, surface) {
    const fracs = [0.5, 0.45, 0.55, 0.4, 0.6, 0.35, 0.65, 0.3, 0.7, 0.25, 0.75, 0.2, 0.8];
    let bestLoc = null;
    let bestScore = -Infinity;
    const isCurved = surface && surface !== 'plane';

    for (const f of fracs) {
      const loc = pointAtFractionSegments(segments, f);
      const dSpot = minDistPointToSpots(loc, spots);
      const dEdge = minDistPointToEdges(loc, edges);
      const dBox = isCurved ? distToSurfaceBoxBoundary(loc) : 100;
      if (dSpot >= 24 && dEdge >= 11 && dBox >= 18) {
        return loc;
      }
      const score = Math.min(dSpot, dEdge * 2.2, dBox * 1.5) - Math.abs(f - 0.5) * 12;
      if (score > bestScore) {
        bestScore = score;
        bestLoc = loc;
      }
    }
    return bestLoc || pointAtFractionSegments(segments, 0.5);
  }

  /**
   * Checks whether a candidate Brussels crossbar stub (C -> tip) is clear of
   * existing edges, existing spots, the new arc itself (away from C), and box boundary.
   */
  function isCrossbarStubClear(C, tip, newSegments, loc, spots, edges, surface) {
    const isCurved = surface && surface !== 'plane';
    if (isCurved && !isInsideSurfaceBox(tip, 6)) {
      return false;
    }

    // Clearance from existing spots (skip closed arm joints)
    for (let s = 0; s < spots.length; s++) {
      const sp = spots[s];
      if (sp.isArm && sp.degree >= spotMaxDegree(sp)) continue;
      const req = sp.isHub ? BRUSSELS_HUB_CLEARANCE : BRUSSELS_ARM_CLEARANCE;
      if (pointToSegDist(sp, C, tip) < req) return false;
    }

    // Clearance from existing edges
    for (let e = 0; e < edges.length; e++) {
      const segs = edgeSegments(edges[e]);
      for (let si = 0; si < segs.length; si++) {
        const epts = segs[si];
        for (let j = 0; j < epts.length - 1; j++) {
          if (segToSegDist(C, tip, epts[j], epts[j + 1]) < MIN_EDGE_CLEARANCE) {
            return false;
          }
        }
      }
    }

    // Clearance from the new arc itself (ignoring segments immediately adjacent to C)
    const splitSIdx = loc.segArrayIdx || 0;
    const splitSegIdx = loc.segIndex || 0;
    for (let si = 0; si < newSegments.length; si++) {
      const pts = newSegments[si];
      for (let j = 0; j < pts.length - 1; j++) {
        if (si === splitSIdx && Math.abs(j - splitSegIdx) <= 2) continue;
        if (segToSegDist(C, tip, pts[j], pts[j + 1]) < MIN_EDGE_CLEARANCE) {
          return false;
        }
      }
    }

    return true;
  }

  /**
   * Picks the best split location & perpendicular crossbar arm length L in [18, 14, 10, 7, 5]
   * for a Brussels Sprouts move.
   */
  function chooseCrossbarPlacement(segments, spots, edges, surface) {
    const fracs = [0.5, 0.45, 0.55, 0.4, 0.6, 0.35, 0.65, 0.3, 0.7, 0.25, 0.75];
    let best = null;
    let bestScore = -Infinity;

    for (const f of fracs) {
      const loc = pointAtFractionSegments(segments, f);
      const nx = -Math.sin(loc.tangentAngle);
      const ny = Math.cos(loc.tangentAngle);
      const C = { x: loc.x, y: loc.y };

      for (const L of BRUSSELS_CROSSBAR_LENS) {
        const tipL = { x: C.x + nx * L, y: C.y + ny * L };
        const tipR = { x: C.x - nx * L, y: C.y - ny * L };
        if (
          isCrossbarStubClear(C, tipL, segments, loc, spots, edges, surface) &&
          isCrossbarStubClear(C, tipR, segments, loc, spots, edges, surface)
        ) {
          if (L === BRUSSELS_CROSSBAR_LENS[0] && Math.abs(f - 0.5) <= 0.1) {
            return { loc, armLen: L, tipL, tipR };
          }
          const score = L * 10 - Math.abs(f - 0.5) * 15;
          if (score > bestScore) {
            bestScore = score;
            best = { loc, armLen: L, tipL, tipR };
          }
          break;
        }
      }
    }

    if (best) return best;

    // Last-resort fallback with tiny arms so a geometrically valid move always commits
    const loc = chooseNewSpotLocation(segments, spots, edges, surface);
    const nx = -Math.sin(loc.tangentAngle);
    const ny = Math.cos(loc.tangentAngle);
    const L = 5;
    const tipL = clampToSurfaceBoxIfCurved({ x: loc.x + nx * L, y: loc.y + ny * L }, surface);
    const tipR = clampToSurfaceBoxIfCurved({ x: loc.x - nx * L, y: loc.y - ny * L }, surface);
    return { loc, armLen: L, tipL, tipR };
  }

  function clampToSurfaceBoxIfCurved(pt, surface) {
    if (!surface || surface === 'plane') return pt;
    return {
      x: Math.max(SURFACE_BOX.x0 + 4, Math.min(SURFACE_BOX.x1 - 4, pt.x)),
      y: Math.max(SURFACE_BOX.y0 + 4, Math.min(SURFACE_BOX.y1 - 4, pt.y)),
    };
  }

  // ---------- Move Validation ----------

  function departureAngle(pts, fromStart) {
    if (fromStart) {
      const p0 = pts[0];
      for (let i = 1; i < pts.length; i++) {
        if (dist(p0, pts[i]) >= 4 || i === pts.length - 1) {
          return Math.atan2(pts[i].y - p0.y, pts[i].x - p0.x);
        }
      }
    } else {
      const p0 = pts[pts.length - 1];
      for (let i = pts.length - 2; i >= 0; i--) {
        if (dist(p0, pts[i]) >= 4 || i === 0) {
          return Math.atan2(pts[i].y - p0.y, pts[i].x - p0.x);
        }
      }
    }
    return 0;
  }

  function angleDiff(a, b) {
    let d = Math.abs(a - b) % (Math.PI * 2);
    if (d > Math.PI) d = Math.PI * 2 - d;
    return d;
  }

  /**
   * Validates a partial stroke (while drawing) or a complete move from spot uId to vId.
   * Returns { valid, reason, hitPoint, pts, segments, portals, newSpotLoc, crossbar }.
   */
  function validateStroke(state, uId, vId, rawPts, isComplete) {
    const spots = state.spots;
    const edges = state.edges;
    const isBrussels = state.variant === 'brussels';
    const surface = state.surface || 'plane';
    const isCurved = surface !== 'plane';

    const spotU = spots[uId];
    if (!spotU || !isSpotLive(spotU)) {
      return { valid: false, reason: 'Start spot has no lives left', hitPoint: spotU || null };
    }

    let spotV = null;
    if (isComplete) {
      spotV = spots[vId];
      if (!spotV || !isSpotLive(spotV)) {
        return { valid: false, reason: 'End spot has no lives left', hitPoint: spotV || null };
      }
      if (uId === vId && spotLives(spotU) < 2) {
        return {
          valid: false,
          reason: isBrussels
            ? 'Cannot loop an arm back to itself in Brussels Sprouts'
            : 'Self-loop requires at least 2 lives on that spot',
          hitPoint: spotU,
        };
      }
    }

    if (!rawPts || rawPts.length < 2) {
      return { valid: false, reason: 'Curve too short', hitPoint: null };
    }

    // Prepare snapped & (if curved) clipped segments
    let segments;
    let portals = [];
    if (!isCurved) {
      let pts = rawPts.map((p) => ({ x: p.x, y: p.y }));
      pts[0] = { x: spotU.x, y: spotU.y };
      if (isComplete) {
        pts[pts.length - 1] = { x: spotV.x, y: spotV.y };
      }
      pts = resamplePolyline(pts, RESAMPLE_STEP);
      if (pts.length < 2) {
        return { valid: false, reason: 'Curve too short', hitPoint: null };
      }
      segments = [pts];
    } else {
      const pre = rawPts.map((p) => ({ x: p.x, y: p.y }));
      pre[0] = { x: spotU.x, y: spotU.y };
      const clipped = clipWrappedPolyline(pre, surface);
      if (!clipped.segments || clipped.segments.length === 0) {
        return { valid: false, reason: 'Curve too short', hitPoint: null };
      }
      portals = clipped.portals;
      segments = clipped.segments.map((seg) => seg.map((p) => ({ x: p.x, y: p.y })));
      segments[0][0] = { x: spotU.x, y: spotU.y };
      if (isComplete) {
        const lastSeg = segments[segments.length - 1];
        const tipDist = dist(lastSeg[lastSeg.length - 1], spotV);
        if (segments.length === 1 || tipDist <= 42) {
          lastSeg[lastSeg.length - 1] = { x: spotV.x, y: spotV.y };
        } else {
          return { valid: false, reason: 'Stroke did not reach target spot', hitPoint: spotV };
        }
      }
      segments = segments
        .map((seg) => resamplePolyline(seg, RESAMPLE_STEP))
        .filter((seg) => seg.length >= 2);
      if (segments.length === 0) {
        return { valid: false, reason: 'Curve too short', hitPoint: null };
      }
    }

    const totalLen = segmentsTotalLength(segments);
    if (isComplete) {
      if (uId === vId) {
        if (totalLen < 52) {
          return { valid: false, reason: 'Loop is too small', hitPoint: spotU };
        }
        if (segments.length === 1) {
          let maxR = 0;
          const pts0 = segments[0];
          for (let i = 0; i < pts0.length; i++) {
            const r = dist(pts0[i], spotU);
            if (r > maxR) maxR = r;
          }
          if (maxR < 22) {
            return { valid: false, reason: 'Loop is too tight', hitPoint: spotU };
          }
        }
      } else if (totalLen < (isBrussels ? 12 : 20)) {
        return { valid: false, reason: 'Line is too short', hitPoint: null };
      }
    }

    // 0. Chain F_k interior-only constraint: every interior sample must lie strictly inside arenaPoly
    if (state.preset === 'chain_fk' && state.arenaPoly && state.arenaPoly.length >= 3) {
      const pts0 = segments[0];
      const startI = 1;
      const endI = isComplete ? pts0.length - 2 : pts0.length - 1;
      for (let i = startI; i <= endI; i++) {
        if (!pointInPolygon(pts0[i], state.arenaPoly)) {
          return {
            valid: false,
            reason: 'Stay inside the F_k boundary',
            hitPoint: { x: pts0[i].x, y: pts0[i].y },
          };
        }
      }
      if (pts0.length === 2) {
        const mid = { x: (pts0[0].x + pts0[1].x) * 0.5, y: (pts0[0].y + pts0[1].y) * 0.5 };
        if (!pointInPolygon(mid, state.arenaPoly)) {
          return {
            valid: false,
            reason: 'Stay inside the F_k boundary',
            hitPoint: mid,
          };
        }
      }
    }

    const exitR = isBrussels ? BRUSSELS_EXIT_RADIUS : EXIT_RADIUS;
    const numSub = segments.length;

    // 1. Check exit from U (in segments[0]) and entry to V (in segments[numSub - 1])
    const firstPts = segments[0];
    let firstExit = -1;
    for (let i = 1; i < firstPts.length; i++) {
      if (dist(firstPts[i], spotU) >= exitR) {
        firstExit = i;
        break;
      }
    }

    const lastPts = segments[numSub - 1];
    let lastEntry = lastPts.length - 1;
    if (isComplete) {
      lastEntry = -1;
      for (let i = lastPts.length - 2; i >= 0; i--) {
        if (dist(lastPts[i], spotV) >= exitR) {
          lastEntry = i;
          break;
        }
      }
      if (numSub === 1 && (firstExit === -1 || lastEntry === -1 || firstExit > lastEntry)) {
        if (uId === vId || dist(spotU, spotV) > exitR * 2.1) {
          return { valid: false, reason: 'Curve must leave the spot cleanly', hitPoint: spotU };
        }
      }
    }

    // Check clearance from all spots
    for (let s = 0; s < spots.length; s++) {
      const sp = spots[s];
      // Closed arm joints in Brussels Sprouts are smooth curve joints, not dots
      if (isBrussels && sp.isArm && !isSpotLive(sp)) continue;

      let reqClear = MIN_SPOT_CLEARANCE;
      if (isBrussels) {
        reqClear = sp.isHub ? BRUSSELS_HUB_CLEARANCE : BRUSSELS_ARM_CLEARANCE;
      }

      for (let si = 0; si < numSub; si++) {
        const pts = segments[si];
        const segCount = pts.length - 1;
        for (let i = 0; i < segCount; i++) {
          if (si === 0 && s === uId && (firstExit === -1 || i < firstExit)) continue;
          if (isComplete && si === numSub - 1 && s === vId && (lastEntry === -1 || i >= lastEntry)) {
            continue;
          }
          if (!isComplete && si === numSub - 1 && s === vId && i >= segCount - 2) continue;

          // For a Brussels arm tip exiting/entering near its own parent hub, avoid false block on the very first/last segment
          let localClear = reqClear;
          if (isBrussels && sp.isHub) {
            if (si === 0 && i <= 1 && spotU.armHubId === s) {
              localClear = Math.min(localClear, Math.max(2.5, dist(spotU, sp) - 2.0));
            }
            if (isComplete && si === numSub - 1 && i >= segCount - 2 && spotV.armHubId === s) {
              localClear = Math.min(localClear, Math.max(2.5, dist(spotV, sp) - 2.0));
            }
          }

          const d = pointToSegDist(sp, pts[i], pts[i + 1]);
          if (d < localClear) {
            return {
              valid: false,
              reason:
                s === uId || s === vId
                  ? 'Cannot touch a spot twice with one line'
                  : 'Line cannot pass through another spot',
              hitPoint: { x: sp.x, y: sp.y },
            };
          }
        }
      }
    }

    // 2. Check self-intersection within and across sub-polylines
    for (let si = 0; si < numSub; si++) {
      const pts = segments[si];
      const segCount = pts.length - 1;
      for (let i = 0; i < segCount; i++) {
        for (let j = i + 2; j < segCount; j++) {
          const isClosedEndpoints =
            isComplete && numSub === 1 && uId === vId && i === 0 && j === segCount - 1;
          if (isClosedEndpoints) {
            const a1 = departureAngle(pts, true);
            const a2 = departureAngle(pts, false);
            if (angleDiff(a1, a2) < 0.12) {
              return { valid: false, reason: 'Self-loop overlaps itself at the spot', hitPoint: spotU };
            }
            continue;
          }
          const hit = segmentsIntersect(pts[i], pts[i + 1], pts[j], pts[j + 1]);
          if (hit) {
            return { valid: false, reason: 'Line cannot cross itself', hitPoint: hit };
          }
          const nearLoopEnd =
            isComplete && numSub === 1 && uId === vId && i <= 1 && j >= segCount - 2;
          if (!nearLoopEnd && j >= i + 4) {
            const d = segToSegDist(pts[i], pts[i + 1], pts[j], pts[j + 1]);
            if (d < 3.0) {
              return {
                valid: false,
                reason: 'Line cannot touch itself',
                hitPoint: {
                  x: (pts[i].x + pts[j].x) * 0.5,
                  y: (pts[i].y + pts[j].y) * 0.5,
                },
              };
            }
          }
        }
      }
    }

    // Cross-sub-polyline self-intersections (for wrapped strokes on Torus/Klein)
    for (let sa = 0; sa < numSub; sa++) {
      const ptsA = segments[sa];
      const countA = ptsA.length - 1;
      for (let sb = sa + 1; sb < numSub; sb++) {
        const ptsB = segments[sb];
        const countB = ptsB.length - 1;
        for (let i = 0; i < countA; i++) {
          for (let j = 0; j < countB; j++) {
            const isWrappedSelfLoopEndpoints =
              isComplete &&
              uId === vId &&
              sa === 0 &&
              sb === numSub - 1 &&
              i === 0 &&
              j === countB - 1;
            if (isWrappedSelfLoopEndpoints) {
              const a1 = departureAngle(ptsA, true);
              const a2 = departureAngle(ptsB, false);
              if (angleDiff(a1, a2) < 0.12) {
                return { valid: false, reason: 'Self-loop overlaps itself at the spot', hitPoint: spotU };
              }
              continue;
            }
            const nearWrappedSelfLoop =
              isComplete &&
              uId === vId &&
              sa === 0 &&
              sb === numSub - 1 &&
              i <= 1 &&
              j >= countB - 2;
            const hit = segmentsIntersect(ptsA[i], ptsA[i + 1], ptsB[j], ptsB[j + 1]);
            if (hit) {
              return { valid: false, reason: 'Line cannot cross itself', hitPoint: hit };
            }
            if (!nearWrappedSelfLoop) {
              const d = segToSegDist(ptsA[i], ptsA[i + 1], ptsB[j], ptsB[j + 1]);
              if (d < 3.0) {
                return {
                  valid: false,
                  reason: 'Line cannot touch itself',
                  hitPoint: {
                    x: (ptsA[i].x + ptsB[j].x) * 0.5,
                    y: (ptsA[i].y + ptsB[j].y) * 0.5,
                  },
                };
              }
            }
          }
        }
      }
    }

    // 3. Check intersection & clearance with existing edges
    for (let e = 0; e < edges.length; e++) {
      const edge = edges[e];
      const eSegs = edgeSegments(edge);
      const eNumSub = eSegs.length;

      for (let si = 0; si < numSub; si++) {
        const pts = segments[si];
        const segCount = pts.length - 1;

        for (let esi = 0; esi < eNumSub; esi++) {
          const epts = eSegs[esi];
          const eSegCount = epts.length - 1;

          for (let i = 0; i < segCount; i++) {
            const a = pts[i];
            const b = pts[i + 1];

            for (let j = 0; j < eSegCount; j++) {
              const c = epts[j];
              const d = epts[j + 1];

              const shareStartU =
                si === 0 &&
                i === 0 &&
                ((esi === 0 && j === 0 && edge.u === uId) ||
                  (esi === eNumSub - 1 && j === eSegCount - 1 && edge.v === uId));

              const shareEndV =
                isComplete &&
                si === numSub - 1 &&
                i === segCount - 1 &&
                ((esi === 0 && j === 0 && edge.u === vId) ||
                  (esi === eNumSub - 1 && j === eSegCount - 1 && edge.v === vId));

              if (shareStartU || shareEndV) {
                const sharedSpot = shareStartU ? spotU : spotV;
                const otherNew = shareStartU ? b : a;
                const isOldFromU =
                  esi === 0 &&
                  j === 0 &&
                  ((shareStartU && edge.u === uId) || (shareEndV && edge.u === vId));
                const otherOld = isOldFromU ? d : c;
                const angNew = Math.atan2(otherNew.y - sharedSpot.y, otherNew.x - sharedSpot.x);
                const angOld = Math.atan2(otherOld.y - sharedSpot.y, otherOld.x - sharedSpot.x);
                if (angleDiff(angNew, angOld) < 0.09) {
                  return {
                    valid: false,
                    reason: 'Line overlaps an existing line',
                    hitPoint: {
                      x: (otherNew.x + sharedSpot.x) * 0.5,
                      y: (otherNew.y + sharedSpot.y) * 0.5,
                    },
                  };
                }
                continue;
              }

              const nearSharedU =
                si === 0 &&
                i <= 1 &&
                ((esi === 0 && j <= 1 && edge.u === uId) ||
                  (esi === eNumSub - 1 && j >= eSegCount - 2 && edge.v === uId));
              const nearSharedV =
                isComplete &&
                si === numSub - 1 &&
                i >= segCount - 2 &&
                ((esi === 0 && j <= 1 && edge.u === vId) ||
                  (esi === eNumSub - 1 && j >= eSegCount - 2 && edge.v === vId));

              const hit = segmentsIntersect(a, b, c, d);
              if (hit) {
                return { valid: false, reason: 'Line cannot cross an existing line', hitPoint: hit };
              }
              if (!nearSharedU && !nearSharedV) {
                const sd = segToSegDist(a, b, c, d);
                if (sd < MIN_EDGE_CLEARANCE) {
                  return {
                    valid: false,
                    reason: 'Line cannot touch an existing line',
                    hitPoint: {
                      x: (a.x + b.x + c.x + d.x) * 0.25,
                      y: (a.y + b.y + c.y + d.y) * 0.25,
                    },
                  };
                }
              }
            }
          }
        }
      }
    }

    let newSpotLoc = null;
    let crossbar = null;
    if (isComplete) {
      if (isBrussels) {
        crossbar = chooseCrossbarPlacement(segments, spots, edges, surface);
        newSpotLoc = crossbar.loc;
      } else {
        newSpotLoc = chooseNewSpotLocation(segments, spots, edges, surface);
      }
    }

    return {
      valid: true,
      reason: null,
      hitPoint: null,
      pts: segments[0],
      segments,
      portals,
      newSpotLoc,
      crossbar,
    };
  }

  // ---------- Exact Planar Face Extraction ----------

  function polygonSignedArea(poly) {
    let area2 = 0;
    const n = poly.length;
    for (let i = 0; i < n; i++) {
      const a = poly[i];
      const b = poly[(i + 1) % n];
      area2 += a.x * b.y - b.x * a.y;
    }
    return area2 * 0.5;
  }

  function pointInPolygon(pt, poly) {
    let inside = false;
    const px = pt.x;
    const py = pt.y + 1e-5;
    const n = poly.length;
    for (let i = 0, j = n - 1; i < n; j = i++) {
      const xi = poly[i].x;
      const yi = poly[i].y;
      const xj = poly[j].x;
      const yj = poly[j].y;
      const intersect = yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi;
      if (intersect) inside = !inside;
    }
    return inside;
  }

  /**
   * Computes exact planar faces of the current game state using half-edge cyclic ordering
   * and polygon nesting. Works for both Sprouts (any k) and Brussels Sprouts on Plane.
   */
  function computePlanarFaces(state) {
    const spots = state.spots;
    const edges = state.edges;
    const numSpots = spots.length;

    const halfEdges = [];
    const outgoing = Array.from({ length: numSpots }, () => []);

    for (let e = 0; e < edges.length; e++) {
      const edge = edges[e];
      const he0 = {
        id: 2 * e,
        edgeIdx: e,
        from: edge.u,
        to: edge.v,
        twin: 2 * e + 1,
        angle: departureAngle(edge.pts, true),
        forward: true,
      };
      const he1 = {
        id: 2 * e + 1,
        edgeIdx: e,
        from: edge.v,
        to: edge.u,
        twin: 2 * e,
        angle: departureAngle(edge.pts, false),
        forward: false,
      };
      halfEdges.push(he0, he1);
      outgoing[edge.u].push(he0.id);
      outgoing[edge.v].push(he1.id);
    }

    const nextHE = new Int32Array(halfEdges.length);
    for (let v = 0; v < numSpots; v++) {
      const list = outgoing[v];
      list.sort((a, b) => halfEdges[a].angle - halfEdges[b].angle);
      const deg = list.length;
      for (let i = 0; i < deg; i++) {
        const heId = list[i];
        const prevOut = list[(i - 1 + deg) % deg];
        nextHE[halfEdges[heId].twin] = prevOut;
      }
    }

    const visited = new Uint8Array(halfEdges.length);
    const boundedFaces = [];
    const holeCycles = [];

    for (let h = 0; h < halfEdges.length; h++) {
      if (visited[h]) continue;
      const cycleHEs = [];
      let cur = h;
      while (!visited[cur]) {
        visited[cur] = 1;
        cycleHEs.push(cur);
        cur = nextHE[cur];
      }

      const poly = [];
      const cycleSpots = new Set();
      for (const hid of cycleHEs) {
        const he = halfEdges[hid];
        cycleSpots.add(he.from);
        cycleSpots.add(he.to);
        const epts = edges[he.edgeIdx].pts;
        if (he.forward) {
          for (let k = 0; k < epts.length - 1; k++) poly.push(epts[k]);
        } else {
          for (let k = epts.length - 1; k >= 1; k--) poly.push(epts[k]);
        }
      }

      const area = polygonSignedArea(poly);
      if (area > 1e-2) {
        boundedFaces.push({
          id: -1,
          isOuter: false,
          boundaryPoly: poly,
          area,
          spots: cycleSpots,
        });
      } else {
        holeCycles.push({
          poly,
          area,
          spots: cycleSpots,
          samplePt: spots[halfEdges[cycleHEs[0]].from],
        });
      }
    }

    const outerFace = {
      id: 0,
      isOuter: true,
      boundaryPoly: null,
      area: Infinity,
      spots: new Set(),
    };

    boundedFaces.sort((a, b) => a.area - b.area);
    const faces = [outerFace];
    for (let i = 0; i < boundedFaces.length; i++) {
      boundedFaces[i].id = i + 1;
      faces.push(boundedFaces[i]);
    }

    function findEnclosingFace(pt, excludeSpots) {
      for (let i = 1; i < faces.length; i++) {
        const f = faces[i];
        if (excludeSpots) {
          let shares = false;
          for (const s of excludeSpots) {
            if (f.spots.has(s)) {
              shares = true;
              break;
            }
          }
          if (shares) continue;
        }
        if (pointInPolygon(pt, f.boundaryPoly)) {
          return f;
        }
      }
      return outerFace;
    }

    for (const hole of holeCycles) {
      const parent = findEnclosingFace(hole.samplePt, hole.spots);
      for (const s of hole.spots) {
        parent.spots.add(s);
      }
    }

    // Assign each truly isolated spot (no incident edges) to its enclosing face
    for (let s = 0; s < numSpots; s++) {
      if (outgoing[s].length === 0) {
        const parent = findEnclosingFace(spots[s], null);
        parent.spots.add(s);
      }
    }

    const spotFaces = Array.from({ length: numSpots }, () => []);
    for (const f of faces) {
      f.liveSpots = [];
      for (const s of f.spots) {
        if (isSpotLive(spots[s])) {
          f.liveSpots.push(s);
          spotFaces[s].push(f.id);
        }
      }
    }

    return { faces, spotFaces };
  }

  // ---------- Curved Surface Connectivity (Torus & Klein Bottle) ----------

  function runSurfaceGridConnectivity(state, GW, GH) {
    const spots = state.spots;
    const edges = state.edges;
    const surface = state.surface || 'torus';
    const isKlein = surface === 'klein';
    const isBrussels = state.variant === 'brussels';

    const { x0, y0, w, h } = SURFACE_BOX;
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

    // Rasterize all edge segments tightly so narrow valid corridors stay open
    const edgeRad = Math.max(2.5, cellSize * 0.36);
    for (let e = 0; e < edges.length; e++) {
      const segs = edgeSegments(edges[e]);
      for (let si = 0; si < segs.length; si++) {
        const pts = segs[si];
        for (let i = 0; i < pts.length - 1; i++) {
          const a = pts[i];
          const b = pts[i + 1];
          const segLen = dist(a, b);
          const steps = Math.max(1, Math.ceil(segLen / (cellSize * 0.35)));
          for (let k = 0; k <= steps; k++) {
            const t = k / steps;
            const px = a.x + t * (b.x - a.x);
            const py = a.y + t * (b.y - a.y);
            const gx = toGX(px);
            const gy = toGY(py);
            blocked[gy * GW + gx] = 1;
            if (edgeRad > cellSize * 0.5) {
              const wp = toWorld(gx, gy);
              if (dist(wp, { x: px, y: py }) <= edgeRad) blocked[gy * GW + gx] = 1;
            }
          }
        }
      }
    }

    // Rasterize dead spots / hubs as obstacles (skip closed Brussels arm joints)
    for (let s = 0; s < spots.length; s++) {
      const sp = spots[s];
      if (isBrussels && sp.isArm && !isSpotLive(sp)) continue;
      if (!isSpotLive(sp)) {
        const gx = toGX(sp.x);
        const gy = toGY(sp.y);
        blocked[gy * GW + gx] = 1;
      }
    }

    // Flood-fill connected components with periodic (Torus) or twisted (Klein) boundaries
    const comp = new Int32Array(GW * GH);
    comp.fill(-1);
    const queue = new Int32Array(GW * GH);
    const compSizes = [];
    let numComps = 0;

    function neighborCell(gx, gy, dx, dy) {
      let nx = gx + dx;
      let ny = gy + dy;
      if (nx < 0) {
        nx = GW - 1;
        if (isKlein) ny = GH - 1 - ny;
      } else if (nx >= GW) {
        nx = 0;
        if (isKlein) ny = GH - 1 - ny;
      }
      if (ny < 0) {
        ny = GH - 1;
      } else if (ny >= GH) {
        ny = 0;
      }
      return ny * GW + nx;
    }

    for (let idx = 0; idx < GW * GH; idx++) {
      if (blocked[idx] || comp[idx] !== -1) continue;
      const cid = numComps++;
      let qHead = 0;
      let qTail = 0;
      comp[idx] = cid;
      queue[qTail++] = idx;
      let count = 0;
      while (qHead < qTail) {
        const cur = queue[qHead++];
        count++;
        const gx = cur % GW;
        const gy = (cur - gx) / GW;
        const n1 = neighborCell(gx, gy, -1, 0);
        if (!blocked[n1] && comp[n1] === -1) { comp[n1] = cid; queue[qTail++] = n1; }
        const n2 = neighborCell(gx, gy, 1, 0);
        if (!blocked[n2] && comp[n2] === -1) { comp[n2] = cid; queue[qTail++] = n2; }
        const n3 = neighborCell(gx, gy, 0, -1);
        if (!blocked[n3] && comp[n3] === -1) { comp[n3] = cid; queue[qTail++] = n3; }
        const n4 = neighborCell(gx, gy, 0, 1);
        if (!blocked[n4] && comp[n4] === -1) { comp[n4] = cid; queue[qTail++] = n4; }
      }
      compSizes.push(count);
    }

    // Check which components each live spot can reach via unobstructed short exit rays
    function rayClear(sp, target, spotId) {
      for (let e = 0; e < edges.length; e++) {
        const edge = edges[e];
        const eSegs = edgeSegments(edge);
        for (let esi = 0; esi < eSegs.length; esi++) {
          const epts = eSegs[esi];
          const eSegCount = epts.length - 1;
          for (let j = 0; j < eSegCount; j++) {
            const share =
              (esi === 0 && j === 0 && edge.u === spotId) ||
              (esi === eSegs.length - 1 && j === eSegCount - 1 && edge.v === spotId);
            if (share) continue;
            if (segmentsIntersect(sp, target, epts[j], epts[j + 1])) return false;
          }
        }
      }
      return true;
    }

    const faces = Array.from({ length: numComps }, (_, id) => ({
      id,
      isOuter: false,
      boundaryPoly: null,
      area: compSizes[id] * cellW * cellH,
      spots: new Set(),
      liveSpots: [],
    }));
    const spotFaces = Array.from({ length: spots.length }, () => []);

    const probeRadii = [cellSize * 0.85, cellSize * 1.4, cellSize * 2.0];
    for (let s = 0; s < spots.length; s++) {
      const sp = spots[s];
      if (!isSpotLive(sp)) continue;
      const touched = new Set();

      const cIdx = toGY(sp.y) * GW + toGX(sp.x);
      if (comp[cIdx] !== -1) touched.add(comp[cIdx]);

      for (const rad of probeRadii) {
        for (let k = 0; k < 24; k++) {
          const ang = (2 * Math.PI * k) / 24;
          const pt = { x: sp.x + rad * Math.cos(ang), y: sp.y + rad * Math.sin(ang) };
          if (!isInsideSurfaceBox(pt, 1)) continue;
          const gx = toGX(pt.x);
          const gy = toGY(pt.y);
          const cid = comp[gy * GW + gx];
          if (cid === -1 || touched.has(cid)) continue;
          const wp = toWorld(gx, gy);
          if (rayClear(sp, wp, s)) {
            touched.add(cid);
          }
        }
      }

      for (const cid of touched) {
        faces[cid].spots.add(s);
        faces[cid].liveSpots.push(s);
        spotFaces[s].push(cid);
      }
    }

    // Build legal move list from shared components
    const seen = new Set();
    const moves = [];
    for (const f of faces) {
      const live = f.liveSpots;
      for (let i = 0; i < live.length; i++) {
        const u = live[i];
        if (spotLives(spots[u]) >= 2) {
          const key = `${u},${u},${f.id}`;
          if (!seen.has(key)) {
            seen.add(key);
            moves.push({ u, v: u, faceId: f.id });
          }
        }
      }
      for (let i = 0; i < live.length; i++) {
        for (let j = i + 1; j < live.length; j++) {
          const a = Math.min(live[i], live[j]);
          const b = Math.max(live[i], live[j]);
          const key = `${a},${b},${f.id}`;
          if (!seen.has(key)) {
            seen.add(key);
            moves.push({ u: a, v: b, faceId: f.id });
          }
        }
      }
    }

    return { moves, topo: { faces, spotFaces } };
  }

  function computeSurfaceLegalMoves(state) {
    const res = runSurfaceGridConnectivity(state, 48, 38);
    if (res.moves.length === 0 && getTotalLives(state) >= 2) {
      // Finer fallback grid to avoid false termination in tight corridors
      return runSurfaceGridConnectivity(state, 76, 62);
    }
    return res;
  }

  /**
   * Lists all topologically legal move pairs (u, v, faceId) where u <= v.
   */
  function getLegalMovePairs(state) {
    if (state.surface && state.surface !== 'plane') {
      return computeSurfaceLegalMoves(state);
    }

    const topo = computePlanarFaces(state);
    const seen = new Set();
    const moves = [];

    for (const f of topo.faces) {
      if (state.preset === 'chain_fk' && f.isOuter) continue;
      const live = f.liveSpots;
      // Self-loops for any spot with at least 2 lives left
      for (let i = 0; i < live.length; i++) {
        const u = live[i];
        if (spotLives(state.spots[u]) >= 2) {
          const key = `${u},${u},${f.id}`;
          if (!seen.has(key)) {
            seen.add(key);
            moves.push({ u, v: u, faceId: f.id });
          }
        }
      }
      // Pairs of distinct live spots sharing face f
      for (let i = 0; i < live.length; i++) {
        for (let j = i + 1; j < live.length; j++) {
          const a = Math.min(live[i], live[j]);
          const b = Math.max(live[i], live[j]);
          const key = `${a},${b},${f.id}`;
          if (!seen.has(key)) {
            seen.add(key);
            moves.push({ u: a, v: b, faceId: f.id });
          }
        }
      }
    }

    return { moves, topo };
  }

  // ---------- Game State Management ----------

  function computeInitialCenters(numSpots) {
    const centers = [];
    const cx = WORLD_W * 0.5;
    const cy = WORLD_H * 0.5;

    if (numSpots === 1) {
      centers.push({ x: cx, y: cy });
    } else if (numSpots === 2) {
      centers.push({ x: cx - 135, y: cy });
      centers.push({ x: cx + 135, y: cy });
    } else {
      const rx = numSpots <= 4 ? 155 : 185;
      const ry = numSpots <= 4 ? 135 : 155;
      const startAngle = -Math.PI / 2;
      for (let i = 0; i < numSpots; i++) {
        const a = startAngle + (2 * Math.PI * i) / numSpots;
        centers.push({
          x: cx + rx * Math.cos(a),
          y: cy + ry * Math.sin(a),
        });
      }
    }
    return centers;
  }

  function createInitialState(numSpots, options) {
    const opts = options || {};
    const variant = opts.variant === 'brussels' ? 'brussels' : 'sprouts';
    const surface = opts.surface === 'torus' || opts.surface === 'klein' ? opts.surface : 'plane';
    const preset =
      variant === 'sprouts' && surface === 'plane' && opts.preset === 'chain_fk'
        ? 'chain_fk'
        : 'spots';
    const lifeK = preset === 'chain_fk' ? 3 : opts.lifeK === 2 || opts.lifeK === 4 ? opts.lifeK : 3;

    const spots = [];
    const edges = [];
    let arenaPoly = null;
    let initialCount = numSpots;

    if (preset === 'chain_fk') {
      const k = Math.max(3, numSpots | 0);
      initialCount = k;
      const cx = 400;
      const cy = 300;
      const rx = 225;
      const ry = 200;
      const startAngle = -Math.PI / 2;

      for (let i = 0; i < k; i++) {
        const a = startAngle + (2 * Math.PI * i) / k;
        spots.push({
          id: i,
          x: cx + rx * Math.cos(a),
          y: cy + ry * Math.sin(a),
          degree: 2,
          maxDegree: 3,
          createdAtMove: 0,
        });
      }

      arenaPoly = [];
      const arcSteps = 24;
      for (let i = 0; i < k; i++) {
        const nextIdx = (i + 1) % k;
        const a0 = startAngle + (2 * Math.PI * i) / k;
        const a1 = startAngle + (2 * Math.PI * (i + 1)) / k;
        const rawArc = [];
        for (let s = 0; s <= arcSteps; s++) {
          const a = a0 + ((a1 - a0) * s) / arcSteps;
          rawArc.push({
            x: cx + rx * Math.cos(a),
            y: cy + ry * Math.sin(a),
          });
        }
        rawArc[0] = { x: spots[i].x, y: spots[i].y };
        rawArc[rawArc.length - 1] = { x: spots[nextIdx].x, y: spots[nextIdx].y };
        const pts = resamplePolyline(rawArc, RESAMPLE_STEP);
        pts[0] = { x: spots[i].x, y: spots[i].y };
        pts[pts.length - 1] = { x: spots[nextIdx].x, y: spots[nextIdx].y };

        edges.push({
          id: edges.length,
          u: i,
          v: nextIdx,
          pts,
          segments: [pts],
          player: 0,
          moveIndex: 0,
          isBoundary: true,
        });

        for (let p = 0; p < pts.length - 1; p++) {
          arenaPoly.push({ x: pts[p].x, y: pts[p].y });
        }
      }
    } else if (variant === 'brussels') {
      const centers = computeInitialCenters(numSpots);
      const armAngles = [0, Math.PI * 0.5, Math.PI, Math.PI * 1.5];
      for (let i = 0; i < centers.length; i++) {
        const c = centers[i];
        const hubId = spots.length;
        spots.push({
          id: hubId,
          x: c.x,
          y: c.y,
          degree: 4,
          maxDegree: 4,
          createdAtMove: 0,
          isHub: true,
        });
        for (let a = 0; a < 4; a++) {
          const ang = armAngles[a];
          const ax = c.x + BRUSSELS_STUB_LEN * Math.cos(ang);
          const ay = c.y + BRUSSELS_STUB_LEN * Math.sin(ang);
          const armId = spots.length;
          spots.push({
            id: armId,
            x: ax,
            y: ay,
            degree: 0,
            maxDegree: 1,
            createdAtMove: 0,
            isArm: true,
            armHubId: hubId,
          });
          const pts = resamplePolyline(
            [
              { x: c.x, y: c.y },
              { x: ax, y: ay },
            ],
            RESAMPLE_STEP
          );
          edges.push({
            id: edges.length,
            u: hubId,
            v: armId,
            pts,
            segments: [pts],
            player: 0,
            moveIndex: 0,
            isStub: true,
          });
        }
      }
    } else {
      const centers = computeInitialCenters(numSpots);
      for (let i = 0; i < centers.length; i++) {
        spots.push({
          id: i,
          x: centers[i].x,
          y: centers[i].y,
          degree: 0,
          maxDegree: lifeK,
          createdAtMove: 0,
        });
      }
    }

    return {
      variant,
      preset,
      lifeK,
      surface,
      initialSpots: initialCount,
      arenaPoly,
      spots,
      edges,
      currentPlayer: 1,
      moveCount: 0,
      misere: !!opts.misere,
      gameOver: false,
      winner: null,
      survivors: [],
    };
  }

  function cloneState(state) {
    return {
      variant: state.variant || 'sprouts',
      preset: state.preset || 'spots',
      lifeK: state.lifeK || 3,
      surface: state.surface || 'plane',
      initialSpots: state.initialSpots,
      arenaPoly: state.arenaPoly ? state.arenaPoly.map((p) => ({ x: p.x, y: p.y })) : null,
      spots: state.spots.map((s) => ({ ...s })),
      edges: state.edges.map((e) => ({
        ...e,
        pts: e.pts.map((p) => ({ x: p.x, y: p.y })),
        segments: e.segments
          ? e.segments.map((seg) => seg.map((p) => ({ x: p.x, y: p.y })))
          : undefined,
      })),
      currentPlayer: state.currentPlayer,
      moveCount: state.moveCount,
      misere: state.misere,
      gameOver: state.gameOver,
      winner: state.winner,
      survivors: state.survivors.slice(),
    };
  }

  function getTotalLives(state) {
    let lives = 0;
    for (let i = 0; i < state.spots.length; i++) {
      lives += spotLives(state.spots[i]);
    }
    return lives;
  }

  /**
   * Applies a validated move (from uId to vId along rawPts).
   * Returns { ok, state, newSpot, newEdges, fullPts, fullSegments, reason, hitPoint }.
   */
  function applyMove(state, uId, vId, rawPts) {
    if (state.gameOver) {
      return { ok: false, reason: 'Game is already over' };
    }

    let res = validateStroke(state, uId, vId, rawPts, true);
    if (!res.valid) {
      return { ok: false, reason: res.reason, hitPoint: res.hitPoint };
    }

    // Lightly smooth planar curves (keep wrapped curved-surface strokes exact so portals don't shift)
    if (!state.surface || state.surface === 'plane') {
      const smoothed = smoothPolyline(res.pts, 2);
      const smoothRes = validateStroke(state, uId, vId, smoothed, true);
      if (smoothRes.valid) {
        res = smoothRes;
      }
    }

    const next = cloneState(state);
    const isBrussels = next.variant === 'brussels';
    const isCurved = next.surface && next.surface !== 'plane';
    const moveIndex = next.moveCount + 1;
    const player = next.currentPlayer;

    const { firstSegments, secondSegments, splitPt } = splitWrappedSegments(
      res.segments,
      res.newSpotLoc
    );

    const newSpotId = next.spots.length;
    let newSpot;
    const addedEdges = [];

    if (isBrussels) {
      // Crossbar hub C (dead, degree 4 / maxDegree 4)
      newSpot = {
        id: newSpotId,
        x: splitPt.x,
        y: splitPt.y,
        degree: 4,
        maxDegree: 4,
        createdAtMove: moveIndex,
        isHub: true,
      };
      next.spots.push(newSpot);
      next.spots[uId].degree += 1;
      next.spots[vId].degree += 1;

      const edge1 = {
        id: next.edges.length,
        u: uId,
        v: newSpotId,
        pts: firstSegments[0],
        segments: isCurved ? firstSegments : undefined,
        player,
        moveIndex,
      };
      const edge2 = {
        id: next.edges.length + 1,
        u: newSpotId,
        v: vId,
        pts: secondSegments[0],
        segments: isCurved ? secondSegments : undefined,
        player,
        moveIndex,
      };
      next.edges.push(edge1, edge2);
      addedEdges.push(edge1, edge2);

      // Add 2 perpendicular crossbar arms aL, aR
      const cb = res.crossbar;
      const tips = [cb.tipL, cb.tipR];
      for (let t = 0; t < 2; t++) {
        const tip = tips[t];
        const armId = next.spots.length;
        next.spots.push({
          id: armId,
          x: tip.x,
          y: tip.y,
          degree: 0,
          maxDegree: 1,
          createdAtMove: moveIndex,
          isArm: true,
          armHubId: newSpotId,
        });
        const armPts = resamplePolyline(
          [
            { x: splitPt.x, y: splitPt.y },
            { x: tip.x, y: tip.y },
          ],
          RESAMPLE_STEP
        );
        const armEdge = {
          id: next.edges.length,
          u: newSpotId,
          v: armId,
          pts: armPts,
          segments: isCurved ? [armPts] : undefined,
          player,
          moveIndex,
          isCrossbar: true,
        };
        next.edges.push(armEdge);
        addedEdges.push(armEdge);
      }
    } else {
      // Standard k-Sprouts:
      // k=2 -> maxDegree=2, degree=2 (0 lives left)
      // k=3 -> maxDegree=3, degree=2 (1 life left)
      // k=4 -> maxDegree=3, degree=2 (1 life left, exact (4,1)-Sprouts)
      const newMaxDeg = next.lifeK === 2 ? 2 : 3;
      newSpot = {
        id: newSpotId,
        x: splitPt.x,
        y: splitPt.y,
        degree: 2,
        maxDegree: newMaxDeg,
        createdAtMove: moveIndex,
      };
      next.spots.push(newSpot);
      next.spots[uId].degree += 1;
      next.spots[vId].degree += 1;

      const edge1 = {
        id: next.edges.length,
        u: uId,
        v: newSpotId,
        pts: firstSegments[0],
        segments: isCurved ? firstSegments : undefined,
        player,
        moveIndex,
      };
      const edge2 = {
        id: next.edges.length + 1,
        u: newSpotId,
        v: vId,
        pts: secondSegments[0],
        segments: isCurved ? secondSegments : undefined,
        player,
        moveIndex,
      };
      next.edges.push(edge1, edge2);
      addedEdges.push(edge1, edge2);
    }

    next.moveCount = moveIndex;

    const { moves } = getLegalMovePairs(next);
    if (moves.length === 0) {
      next.gameOver = true;
      next.winner = next.misere ? (player === 1 ? 2 : 1) : player;
      next.survivors = next.spots.filter((s) => isSpotLive(s)).map((s) => s.id);
    } else {
      next.currentPlayer = player === 1 ? 2 : 1;
    }

    return {
      ok: true,
      state: next,
      newSpot,
      newEdges: addedEdges,
      fullPts: res.pts,
      fullSegments: res.segments,
    };
  }

  global.SproutsEngine = {
    WORLD_W,
    WORLD_H,
    SURFACE_BOX,
    SPOT_RADIUS,
    MIN_SPOT_CLEARANCE,
    MIN_EDGE_CLEARANCE,
    BRUSSELS_STUB_LEN,
    spotMaxDegree,
    spotLives,
    isSpotLive,
    edgeSegments,
    dist,
    dist2,
    pointToSegDist,
    segmentsIntersect,
    segToSegDist,
    polylineLength,
    segmentsTotalLength,
    resamplePolyline,
    smoothPolyline,
    snipSelfIntersections,
    simplifyStroke,
    isInsideSurfaceBox,
    clipWrappedPolyline,
    splitWrappedSegments,
    pointInPolygon,
    validateStroke,
    computePlanarFaces,
    computeSurfaceLegalMoves,
    getLegalMovePairs,
    createInitialState,
    cloneState,
    getTotalLives,
    applyMove,
  };
})(window);
