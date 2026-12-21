/**
 * Sprouts — Geometry, Planar Topology & Game Engine
 *
 * Represents the game as a planar multigraph with explicit polyline edges:
 *   spots: [{ id, x, y, degree, createdAtMove }]
 *   edges: [{ id, u, v, pts: [{x, y}, ...], player, moveIndex }]
 *
 * Every move splits the drawn curve at a newly created spot C, so no stored
 * edge is ever a self-loop (though parallel edges between u and C can exist).
 */
(function (global) {
  'use strict';

  const WORLD_W = 800;
  const WORLD_H = 600;
  const SPOT_RADIUS = 11;
  const MIN_SPOT_CLEARANCE = 14;
  const EXIT_RADIUS = 17;
  const MIN_EDGE_CLEARANCE = 3.5;
  const RESAMPLE_STEP = 7;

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
    // Fast bounding-box reject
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
        // Collinear — check overlap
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

  // ---------- Polyline Utilities ----------

  function polylineLength(pts) {
    let total = 0;
    for (let i = 1; i < pts.length; i++) {
      total += dist(pts[i - 1], pts[i]);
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

  function pointAtFraction(pts, frac) {
    const total = polylineLength(pts);
    const target = total * frac;
    let acc = 0;
    for (let i = 1; i < pts.length; i++) {
      const seg = dist(pts[i - 1], pts[i]);
      if (acc + seg >= target && seg > 1e-9) {
        const t = (target - acc) / seg;
        return {
          x: pts[i - 1].x + t * (pts[i].x - pts[i - 1].x),
          y: pts[i - 1].y + t * (pts[i].y - pts[i - 1].y),
          segIndex: i - 1,
          t,
        };
      }
      acc += seg;
    }
    const mid = Math.floor(pts.length / 2);
    return { x: pts[mid].x, y: pts[mid].y, segIndex: Math.max(0, mid - 1), t: 0.5 };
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

  function minDistPointToEdges(pt, edges) {
    let best = Infinity;
    for (let e = 0; e < edges.length; e++) {
      const epts = edges[e].pts;
      for (let i = 1; i < epts.length; i++) {
        const d2 = pointToSegDist2(pt, epts[i - 1], epts[i]);
        if (d2 < best) best = d2;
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

  function chooseNewSpotLocation(pts, spots, edges) {
    const fracs = [0.5, 0.45, 0.55, 0.4, 0.6, 0.35, 0.65, 0.3, 0.7, 0.25, 0.75];
    let bestLoc = null;
    let bestScore = -Infinity;
    for (const f of fracs) {
      const loc = pointAtFraction(pts, f);
      const dSpot = minDistPointToSpots(loc, spots);
      const dEdge = minDistPointToEdges(loc, edges);
      if (dSpot >= 24 && dEdge >= 11) {
        return loc;
      }
      const score = Math.min(dSpot, dEdge * 2.2) - Math.abs(f - 0.5) * 12;
      if (score > bestScore) {
        bestScore = score;
        bestLoc = loc;
      }
    }
    return bestLoc || pointAtFraction(pts, 0.5);
  }

  // ---------- Move Validation ----------

  function departureAngle(pts, fromStart) {
    if (fromStart) {
      const p0 = pts[0];
      for (let i = 1; i < pts.length; i++) {
        if (dist(p0, pts[i]) >= 5 || i === pts.length - 1) {
          return Math.atan2(pts[i].y - p0.y, pts[i].x - p0.x);
        }
      }
    } else {
      const p0 = pts[pts.length - 1];
      for (let i = pts.length - 2; i >= 0; i--) {
        if (dist(p0, pts[i]) >= 5 || i === 0) {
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
   * Returns { valid, reason, hitPoint, pts, newSpotLoc }.
   */
  function validateStroke(state, uId, vId, rawPts, isComplete) {
    const spots = state.spots;
    const edges = state.edges;
    const spotU = spots[uId];
    if (!spotU || spotU.degree >= 3) {
      return { valid: false, reason: 'Start spot has no lives left', hitPoint: spotU || null };
    }

    let spotV = null;
    if (isComplete) {
      spotV = spots[vId];
      if (!spotV || spotV.degree >= 3) {
        return { valid: false, reason: 'End spot has no lives left', hitPoint: spotV || null };
      }
      if (uId === vId && spotU.degree > 1) {
        return {
          valid: false,
          reason: 'Self-loop requires at least 2 lives on that spot',
          hitPoint: spotU,
        };
      }
    }

    if (!rawPts || rawPts.length < 2) {
      return { valid: false, reason: 'Curve too short', hitPoint: null };
    }

    // Build clean polyline snapped to endpoints
    let pts = rawPts.map((p) => ({ x: p.x, y: p.y }));
    pts[0] = { x: spotU.x, y: spotU.y };
    if (isComplete) {
      pts[pts.length - 1] = { x: spotV.x, y: spotV.y };
    }
    pts = resamplePolyline(pts, RESAMPLE_STEP);
    if (pts.length < 2) {
      return { valid: false, reason: 'Curve too short', hitPoint: null };
    }

    const totalLen = polylineLength(pts);
    if (isComplete) {
      if (uId === vId) {
        if (totalLen < 52) {
          return { valid: false, reason: 'Loop is too small', hitPoint: spotU };
        }
        let maxR = 0;
        for (let i = 0; i < pts.length; i++) {
          const r = dist(pts[i], spotU);
          if (r > maxR) maxR = r;
        }
        if (maxR < 22) {
          return { valid: false, reason: 'Loop is too tight', hitPoint: spotU };
        }
      } else if (totalLen < 20) {
        return { valid: false, reason: 'Line is too short', hitPoint: null };
      }
    }

    const n = pts.length;
    const segCount = n - 1;

    // 1. Check exit from U and entry to V (must not revisit U or V, nor pass through any other spot)
    let firstExit = -1;
    for (let i = 1; i < n; i++) {
      if (dist(pts[i], spotU) >= EXIT_RADIUS) {
        firstExit = i;
        break;
      }
    }

    let lastEntry = n - 1;
    if (isComplete) {
      lastEntry = -1;
      for (let i = n - 2; i >= 0; i--) {
        if (dist(pts[i], spotV) >= EXIT_RADIUS) {
          lastEntry = i;
          break;
        }
      }
      if (firstExit === -1 || lastEntry === -1 || firstExit > lastEntry) {
        // Allow short straight segment between two close distinct spots if no obstacles
        if (uId === vId || dist(spotU, spotV) > EXIT_RADIUS * 2.1) {
          return { valid: false, reason: 'Curve must leave the spot cleanly', hitPoint: spotU };
        }
      }
    }

    for (let s = 0; s < spots.length; s++) {
      const sp = spots[s];
      for (let i = 0; i < segCount; i++) {
        if (s === uId && (firstExit === -1 || i < firstExit)) continue;
        if (isComplete && s === vId && (lastEntry === -1 || i >= lastEntry)) continue;
        if (!isComplete && s === vId && i >= segCount - 2) continue;
        const d = pointToSegDist(sp, pts[i], pts[i + 1]);
        if (d < MIN_SPOT_CLEARANCE) {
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

    // 2. Check self-intersection
    for (let i = 0; i < segCount; i++) {
      for (let j = i + 2; j < segCount; j++) {
        const isClosedEndpoints = isComplete && uId === vId && i === 0 && j === segCount - 1;
        if (isClosedEndpoints) {
          // Check departure angles of the self-loop don't collapse on top of each other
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
        // Clearance check for non-neighboring segments
        const nearLoopEnd = isComplete && uId === vId && i <= 1 && j >= segCount - 2;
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

    // 3. Check intersection & clearance with existing edges
    for (let e = 0; e < edges.length; e++) {
      const edge = edges[e];
      const epts = edge.pts;
      const eSegCount = epts.length - 1;

      for (let i = 0; i < segCount; i++) {
        const a = pts[i];
        const b = pts[i + 1];
        for (let j = 0; j < eSegCount; j++) {
          const c = epts[j];
          const d = epts[j + 1];

          // Check if these two segments legitimately share an endpoint at U or V
          const shareStartU = i === 0 && ((j === 0 && edge.u === uId) || (j === eSegCount - 1 && edge.v === uId));
          const shareEndV =
            isComplete &&
            i === segCount - 1 &&
            ((j === 0 && edge.u === vId) || (j === eSegCount - 1 && edge.v === vId));

          if (shareStartU || shareEndV) {
            // Check they don't overlap or leave at nearly identical angle
            const sharedSpot = shareStartU ? spotU : spotV;
            const otherNew = shareStartU ? b : a;
            const otherOld = (j === 0 && ((shareStartU && edge.u === uId) || (shareEndV && edge.u === vId))) ? d : c;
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

          // Also ignore tiny clearance right next to shared endpoint (segment 1 vs segment 0 at same spot)
          const nearSharedU =
            i <= 1 &&
            ((j <= 1 && edge.u === uId) || (j >= eSegCount - 2 && edge.v === uId));
          const nearSharedV =
            isComplete &&
            i >= segCount - 2 &&
            ((j <= 1 && edge.u === vId) || (j >= eSegCount - 2 && edge.v === vId));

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

    const newSpotLoc = isComplete ? chooseNewSpotLocation(pts, spots, edges) : null;
    return { valid: true, reason: null, hitPoint: null, pts, newSpotLoc };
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
    const py = pt.y + 1e-5; // slight nudge avoids horizontal ray hitting exact vertex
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
   * and polygon nesting.
   *
   * Returns:
   *   faces: [{ id, isOuter, boundaryPoly, area, spots: Set<spotId>, liveSpots: [spotId] }]
   *   spotFaces: Map/Array spotId -> [faceId, ...]
   */
  function computePlanarFaces(state) {
    const spots = state.spots;
    const edges = state.edges;
    const numSpots = spots.length;

    // Build half-edges: 2*e is u->v, 2*e+1 is v->u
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

    // Sort outgoing half-edges around each vertex by angle (increasing = CW in Y-down canvas)
    const nextHE = new Int32Array(halfEdges.length);
    for (let v = 0; v < numSpots; v++) {
      const list = outgoing[v];
      list.sort((a, b) => halfEdges[a].angle - halfEdges[b].angle);
      const deg = list.length;
      for (let i = 0; i < deg; i++) {
        const heId = list[i];
        // Arriving along twin(heId), next half-edge keeping interior face on our right (Y-down CW)
        // is the previous outgoing half-edge in sorted angle order.
        const prevOut = list[(i - 1 + deg) % deg];
        nextHE[halfEdges[heId].twin] = prevOut;
      }
    }

    // Trace all half-edge cycles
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

      // Build cycle polygon and collect incident vertices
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

    // Create final faces array: face 0 is the unbounded outer face
    const outerFace = {
      id: 0,
      isOuter: true,
      boundaryPoly: null,
      area: Infinity,
      spots: new Set(),
    };

    // Sort bounded faces by ascending area so smallest enclosing face is found first
    boundedFaces.sort((a, b) => a.area - b.area);
    const faces = [outerFace];
    for (let i = 0; i < boundedFaces.length; i++) {
      boundedFaces[i].id = i + 1;
      faces.push(boundedFaces[i]);
    }

    function findEnclosingFace(pt, excludeSpots) {
      for (let i = 1; i < faces.length; i++) {
        const f = faces[i];
        // A component's outer cycle cannot be strictly inside a face of the SAME component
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

    // Assign each hole cycle (outer boundary of a connected component) to its enclosing face
    for (const hole of holeCycles) {
      const parent = findEnclosingFace(hole.samplePt, hole.spots);
      for (const s of hole.spots) {
        parent.spots.add(s);
      }
    }

    // Assign each isolated spot (degree 0) to its enclosing face
    for (let s = 0; s < numSpots; s++) {
      if (spots[s].degree === 0) {
        const parent = findEnclosingFace(spots[s], null);
        parent.spots.add(s);
      }
    }

    // Compute liveSpots per face and spotFaces map
    const spotFaces = Array.from({ length: numSpots }, () => []);
    for (const f of faces) {
      f.liveSpots = [];
      for (const s of f.spots) {
        if (spots[s].degree < 3) {
          f.liveSpots.push(s);
          spotFaces[s].push(f.id);
        }
      }
    }

    return { faces, spotFaces };
  }

  /**
   * Lists all topologically legal move pairs (u, v, faceId) where u <= v.
   * Exact by the Jordan Curve Theorem.
   */
  function getLegalMovePairs(state) {
    const topo = computePlanarFaces(state);
    const seen = new Set();
    const moves = [];

    for (const f of topo.faces) {
      const live = f.liveSpots;
      // Self-loops for any spot with degree <= 1
      for (let i = 0; i < live.length; i++) {
        const u = live[i];
        if (state.spots[u].degree <= 1) {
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

  function createInitialState(numSpots, options) {
    const opts = options || {};
    const spots = [];
    const cx = WORLD_W * 0.5;
    const cy = WORLD_H * 0.5;

    if (numSpots === 1) {
      spots.push({ id: 0, x: cx, y: cy, degree: 0, createdAtMove: 0 });
    } else if (numSpots === 2) {
      spots.push({ id: 0, x: cx - 135, y: cy, degree: 0, createdAtMove: 0 });
      spots.push({ id: 1, x: cx + 135, y: cy, degree: 0, createdAtMove: 0 });
    } else {
      const rx = numSpots <= 4 ? 155 : 185;
      const ry = numSpots <= 4 ? 135 : 155;
      const startAngle = -Math.PI / 2;
      for (let i = 0; i < numSpots; i++) {
        const a = startAngle + (2 * Math.PI * i) / numSpots;
        spots.push({
          id: i,
          x: cx + rx * Math.cos(a),
          y: cy + ry * Math.sin(a),
          degree: 0,
          createdAtMove: 0,
        });
      }
    }

    return {
      initialSpots: numSpots,
      spots,
      edges: [],
      currentPlayer: 1, // 1 or 2
      moveCount: 0,
      misere: !!opts.misere,
      gameOver: false,
      winner: null,
      survivors: [],
    };
  }

  function cloneState(state) {
    return {
      initialSpots: state.initialSpots,
      spots: state.spots.map((s) => ({ ...s })),
      edges: state.edges.map((e) => ({
        ...e,
        pts: e.pts.map((p) => ({ x: p.x, y: p.y })),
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
      lives += Math.max(0, 3 - state.spots[i].degree);
    }
    return lives;
  }

  /**
   * Applies a validated move (from uId to vId along rawPts).
   * Returns { ok, state, newSpot, newEdges, reason, hitPoint }.
   */
  function applyMove(state, uId, vId, rawPts) {
    if (state.gameOver) {
      return { ok: false, reason: 'Game is already over' };
    }

    // Try lightly smoothed polyline first; fall back to unsmoothed if smoothing caused a violation
    let res = validateStroke(state, uId, vId, rawPts, true);
    if (!res.valid) {
      return { ok: false, reason: res.reason, hitPoint: res.hitPoint };
    }

    const smoothed = smoothPolyline(res.pts, 2);
    const smoothRes = validateStroke(state, uId, vId, smoothed, true);
    if (smoothRes.valid) {
      res = smoothRes;
    }

    const next = cloneState(state);
    const { first, second, splitPt } = splitPolylineAt(res.pts, res.newSpotLoc);
    const newSpotId = next.spots.length;
    const moveIndex = next.moveCount + 1;
    const player = next.currentPlayer;

    const newSpot = {
      id: newSpotId,
      x: splitPt.x,
      y: splitPt.y,
      degree: 2,
      createdAtMove: moveIndex,
    };
    next.spots.push(newSpot);
    next.spots[uId].degree += 1;
    next.spots[vId].degree += 1;

    const edge1 = {
      id: next.edges.length,
      u: uId,
      v: newSpotId,
      pts: first,
      player,
      moveIndex,
    };
    const edge2 = {
      id: next.edges.length + 1,
      u: newSpotId,
      v: vId,
      pts: second,
      player,
      moveIndex,
    };
    next.edges.push(edge1, edge2);
    next.moveCount = moveIndex;

    const { moves } = getLegalMovePairs(next);
    if (moves.length === 0) {
      next.gameOver = true;
      // Normal play: player who made the last move wins.
      // Misere play: player who made the last move loses.
      next.winner = next.misere ? (player === 1 ? 2 : 1) : player;
      next.survivors = next.spots.filter((s) => s.degree < 3).map((s) => s.id);
    } else {
      next.currentPlayer = player === 1 ? 2 : 1;
    }

    return {
      ok: true,
      state: next,
      newSpot,
      newEdges: [edge1, edge2],
      fullPts: res.pts,
    };
  }

  global.SproutsEngine = {
    WORLD_W,
    WORLD_H,
    SPOT_RADIUS,
    MIN_SPOT_CLEARANCE,
    MIN_EDGE_CLEARANCE,
    dist,
    dist2,
    pointToSegDist,
    segmentsIntersect,
    segToSegDist,
    polylineLength,
    resamplePolyline,
    smoothPolyline,
    pointInPolygon,
    validateStroke,
    computePlanarFaces,
    getLegalMovePairs,
    createInitialState,
    cloneState,
    getTotalLives,
    applyMove,
  };
})(window);
