/**
 * Dynamical Billiards — Exact Event-Driven Physics Engine
 *
 * Supports:
 * - Straight-flight exact ray intersections with segments, circular arcs,
 *   full circles (concave interior & convex scatterer), and ellipses.
 * - Magnetic billiard mode (perpendicular field B -> circular cyclotron arcs
 *   of radius R = 1/|B|) with exact circle-segment, circle-arc, and circle-ellipse
 *   intersections, plus Larmor loop detection.
 * - Birkhoff Poincaré section coordinates (arclength s in [0, L), sin(theta) in [-1, 1]).
 * - Exact periodic orbit detector.
 * - Chaos sensitivity bundle & finite-time Lyapunov divergence estimator.
 */

export const EPS_T = 1e-9;
export const EPS_DOT = 1e-12;
export const TWO_PI = Math.PI * 2;

/**
 * Exact O(3) no-slip (rough / spinning) wall reflection law (Cox–Feres / Paper 3).
 * In local wall frame (n = inward unit normal, t = (-ny, nx)):
 *   v_n' = -v_n
 *   v_t' = ((1 - gamma)/(1 + gamma)) v_t + (2 gamma / (1 + gamma)) omega
 *   omega' = (2 / (1 + gamma)) v_t - ((1 - gamma)/(1 + gamma)) omega
 * Strictly conserves E = v_n^2 + v_t^2 + gamma * omega^2 and satisfies R^2 = I.
 */
export function applyNoSlipReflection(vx, vy, omega, nx, ny, gamma = 0.5) {
  const tx = -ny;
  const ty = nx;
  const vn = vx * nx + vy * ny;
  const vt = vx * tx + vy * ty;
  const inv = 1 / (1 + gamma);
  const c = (1 - gamma) * inv;
  const vnNew = -vn;
  const vtNew = c * vt + (2 * gamma * inv) * omega;
  const omegaNew = (2 * inv) * vt - c * omega;
  return {
    vx: vnNew * nx + vtNew * tx,
    vy: vnNew * ny + vtNew * ty,
    omega: omegaNew,
  };
}

/**
 * Evaluate supercap implicit function F(x, y) = |(x-cx)/a|^px + |(y-cy)/b|^py - 1
 * and its analytic gradient (dF/dx, dF/dy).
 */
export function evalSupercap(el, x, y) {
  const dx = x - el.cx;
  const dy = y - (el.cy ?? 0);
  const ax = Math.abs(dx) / el.a;
  const ay = Math.abs(dy) / el.b;
  const px = el.px;
  const py = el.py;
  const F = Math.pow(ax, px) + Math.pow(ay, py) - 1;
  const gx = ax > 0 ? (px / el.a) * Math.sign(dx) * Math.pow(ax, px - 1) : 0;
  const gy = ay > 0 ? (py / el.b) * Math.sign(dy) * Math.pow(ay, py - 1) : 0;
  return { F, gx, gy };
}

/**
 * Evaluate quartic oval implicit function F(x, y) and analytic gradient (dF/dx, dF/dy).
 * Supports:
 * - family === 'cross': E_gamma(a): (x/a)^2 + y^2 + gamma*(x/a)^2*y^2 - 1 = 0
 * - family === 'stadium': Q_{alpha,1,0}(a): alpha*(x/a)^2 + (1-alpha)*(x/a)^4 + y^2 - 1 = 0
 */
export function evalQuarticOval(el, x, y) {
  const a = el.a;
  const invA2 = 1 / (a * a);
  const u = x / a;
  const u2 = u * u;
  const y2 = y * y;
  if (el.family === 'stadium') {
    const alpha = el.alpha ?? 0.5;
    const F = alpha * u2 + (1 - alpha) * u2 * u2 + y2 - 1;
    const gx = (2 * alpha * x) * invA2 + (4 * (1 - alpha) * u2 * x) * invA2;
    const gy = 2 * y;
    return { F, gx, gy };
  }
  const gamma = el.gamma ?? 2.0;
  const F = u2 + y2 + gamma * u2 * y2 - 1;
  const gx = 2 * x * invA2 * (1 + gamma * y2);
  const gy = 2 * y * (1 + gamma * u2);
  return { F, gx, gy };
}

/**
 * Sample boundary point on a supercap at parameter angle phi.
 */
export function sampleSupercapPoint(el, phi) {
  const c = Math.cos(phi);
  const s = Math.sin(phi);
  const x = el.cx + el.a * Math.sign(c) * Math.pow(Math.abs(c), 2 / el.px);
  const y = (el.cy ?? 0) + el.b * Math.sign(s) * Math.pow(Math.abs(s), 2 / el.py);
  return { x, y };
}

/**
 * Sample boundary point on a quartic oval at polar angle phi.
 */
export function sampleQuarticOvalPoint(el, phi) {
  const c = Math.cos(phi);
  const s = Math.sin(phi);
  const c2 = c * c;
  const s2 = s * s;
  let r2;
  if (el.family === 'stadium') {
    const alpha = el.alpha ?? 0.5;
    const A = (1 - alpha) * c2 * c2;
    const B = alpha * c2 + s2;
    r2 = 2 / (B + Math.sqrt(Math.max(0, B * B + 4 * A)));
  } else {
    const gamma = el.gamma ?? 2.0;
    const term = 4 * gamma * c2 * s2;
    r2 = 2 / (1 + Math.sqrt(Math.max(0, 1 + term)));
  }
  const r = Math.sqrt(Math.max(0, r2));
  return { x: el.a * r * c, y: r * s };
}

/**
 * Precompute arclength lookup table for a parametric curve sampler(phi).
 */
export function buildParametricArcTable(sampler, samples = 512, startAngle = 0, sweep = TWO_PI) {
  const table = new Float64Array(samples + 1);
  const dphi = sweep / samples;
  let cum = 0;
  table[0] = 0;
  let prev = sampler(startAngle);
  for (let i = 1; i <= samples; i++) {
    const curr = sampler(startAngle + i * dphi);
    cum += Math.hypot(curr.x - prev.x, curr.y - prev.y);
    table[i] = cum;
    prev = curr;
  }
  return { table, totalLength: cum, samples, startAngle, sweep };
}

/**
 * Safeguarded Newton-bisection root finder for convex implicit curve F(x0 + t*vx, y0 + t*vy) = 0
 * on bracket [lo, hi] where f(lo) and f(hi) have opposite signs.
 */
function refineRootNewtonBisection(evalFn, x0, y0, vx, vy, lo, hi, flo) {
  let a = lo;
  let b = hi;
  let fa = flo;
  let t = 0.5 * (a + b);
  for (let iter = 0; iter < 60; iter++) {
    const x = x0 + t * vx;
    const y = y0 + t * vy;
    const { F, gx, gy } = evalFn(x, y);
    if (Math.abs(F) < 1e-13 || b - a < 1e-14) {
      return t;
    }
    if (fa * F <= 0) {
      b = t;
    } else {
      a = t;
      fa = F;
    }
    const df = gx * vx + gy * vy;
    if (Math.abs(df) > 1e-14) {
      const tNew = t - F / df;
      if (tNew > a && tNew < b) {
        t = tNew;
        continue;
      }
    }
    t = 0.5 * (a + b);
  }
  return 0.5 * (a + b);
}

/**
 * Ray-AABB intersection returning [tMin, tMax] or null.
 */
function rayBoxInterval(x0, y0, vx, vy, minX, maxX, minY, maxY) {
  let tMin = -Infinity;
  let tMax = Infinity;
  if (Math.abs(vx) > 1e-15) {
    let tx1 = (minX - x0) / vx;
    let tx2 = (maxX - x0) / vx;
    if (tx1 > tx2) { const tmp = tx1; tx1 = tx2; tx2 = tmp; }
    tMin = Math.max(tMin, tx1);
    tMax = Math.min(tMax, tx2);
  } else if (x0 < minX - 1e-9 || x0 > maxX + 1e-9) {
    return null;
  }
  if (Math.abs(vy) > 1e-15) {
    let ty1 = (minY - y0) / vy;
    let ty2 = (maxY - y0) / vy;
    if (ty1 > ty2) { const tmp = ty1; ty1 = ty2; ty2 = tmp; }
    tMin = Math.max(tMin, ty1);
    tMax = Math.min(tMax, ty2);
  } else if (y0 < minY - 1e-9 || y0 > maxY + 1e-9) {
    return null;
  }
  if (tMax < tMin) return null;
  return [tMin, tMax];
}

export function normAngle(a) {
  let r = a % TWO_PI;
  if (r < 0) r += TWO_PI;
  return r;
}

/**
 * Check if angle `ang` lies on the arc from `startAngle` to `endAngle` (CCW).
 * Assumes startAngle in [0, 2pi) and sweep = endAngle - startAngle in (0, 2pi].
 */
export function angleOnArc(ang, startAngle, sweep, tol = 1e-9) {
  if (sweep >= TWO_PI - 1e-9) return true;
  let d = normAngle(ang - startAngle);
  if (d <= sweep + tol) return true;
  if (TWO_PI - d <= tol) return true;
  return false;
}

/**
 * Precompute arclength lookup table for an axis-aligned ellipse (a, b).
 * Parameterization: x = cx + a cos(phi), y = cy + b sin(phi),
 * phi in [startAngle, startAngle + sweep].
 */
export function buildEllipseArcTable(a, b, samples = 1024, startAngle = 0, sweep = TWO_PI) {
  const table = new Float64Array(samples + 1);
  const dphi = sweep / samples;
  let cum = 0;
  table[0] = 0;
  // Composite Simpson's rule per subinterval for ~1e-13 accuracy
  for (let i = 0; i < samples; i++) {
    const p0 = startAngle + i * dphi;
    const p1 = p0 + 0.5 * dphi;
    const p2 = p0 + dphi;
    const f0 = Math.hypot(-a * Math.sin(p0), b * Math.cos(p0));
    const f1 = Math.hypot(-a * Math.sin(p1), b * Math.cos(p1));
    const f2 = Math.hypot(-a * Math.sin(p2), b * Math.cos(p2));
    cum += (dphi / 6) * (f0 + 4 * f1 + f2);
    table[i + 1] = cum;
  }
  return { table, totalLength: cum, samples, startAngle, sweep };
}

export function ellipseArcLengthAt(arcTable, phi) {
  const { table, samples, startAngle = 0, sweep = TWO_PI } = arcTable;
  let d = normAngle(phi - startAngle);
  if (sweep < TWO_PI - 1e-9 && d > sweep && TWO_PI - d < 1e-6) d = 0;
  d = Math.min(sweep, Math.max(0, d));
  const idxF = (d / sweep) * samples;
  const i = Math.min(samples - 1, Math.floor(idxF));
  const frac = idxF - i;
  return table[i] + frac * (table[i + 1] - table[i]);
}

/**
 * Prepare a table's elements with cumulative arclengths `sStart`, `length`,
 * unit inward normals for segments, and ellipse arclength tables.
 */
export function finalizeTable(table) {
  let s = 0;
  const elements = table.elements.map((el, idx) => {
    const copy = { ...el, id: idx, sStart: s };
    if (copy.type === 'segment') {
      const dx = copy.x2 - copy.x1;
      const dy = copy.y2 - copy.y1;
      const len = Math.hypot(dx, dy);
      copy.dx = dx;
      copy.dy = dy;
      copy.length = len;
      // Tangent unit vector (tx, ty) along segment
      copy.tx = dx / len;
      copy.ty = dy / len;
      // If inward normal not explicitly provided, default to left-hand normal (-ty, tx)
      if (copy.nx === undefined || copy.ny === undefined) {
        copy.nx = -copy.ty;
        copy.ny = copy.tx;
      } else {
        const nLen = Math.hypot(copy.nx, copy.ny);
        copy.nx /= nLen;
        copy.ny /= nLen;
      }
    } else if (copy.type === 'arc') {
      copy.startAngle = normAngle(copy.startAngle ?? 0);
      if (copy.full) {
        copy.sweep = TWO_PI;
      } else {
        const rawEnd = copy.endAngle ?? TWO_PI;
        let sw = rawEnd - copy.startAngle;
        while (sw <= 0) sw += TWO_PI;
        if (sw > TWO_PI) sw = TWO_PI;
        copy.sweep = sw;
      }
      copy.inward = copy.inward ?? -1; // -1: interior of circle, +1: exterior scatterer
      copy.length = copy.r * copy.sweep;
    } else if (copy.type === 'ellipse') {
      copy.startAngle = normAngle(copy.startAngle ?? 0);
      if (copy.full === undefined) {
        copy.full = copy.endAngle === undefined;
      }
      if (copy.full) {
        copy.sweep = TWO_PI;
      } else {
        const rawEnd = copy.endAngle ?? TWO_PI;
        let sw = rawEnd - copy.startAngle;
        while (sw <= 0) sw += TWO_PI;
        if (sw > TWO_PI) sw = TWO_PI;
        copy.sweep = sw;
      }
      copy.arcTable = buildEllipseArcTable(copy.a, copy.b, 1024, copy.startAngle, copy.sweep);
      copy.length = copy.arcTable.totalLength;
    } else if (copy.type === 'supercap') {
      copy.cy = copy.cy ?? 0;
      copy.startAngle = normAngle(copy.startAngle ?? 0);
      if (copy.full === undefined) copy.full = copy.side === 'full';
      if (copy.full) {
        copy.sweep = TWO_PI;
      } else {
        const rawEnd = copy.endAngle ?? TWO_PI;
        let sw = rawEnd - copy.startAngle;
        while (sw <= 0) sw += TWO_PI;
        if (sw > TWO_PI) sw = TWO_PI;
        copy.sweep = sw;
      }
      copy.arcTable = buildParametricArcTable((phi) => sampleSupercapPoint(copy, phi), 512, copy.startAngle, copy.sweep);
      copy.length = copy.arcTable.totalLength;
    } else if (copy.type === 'quartic_oval') {
      copy.startAngle = 0;
      copy.sweep = TWO_PI;
      copy.full = true;
      copy.arcTable = buildParametricArcTable((phi) => sampleQuarticOvalPoint(copy, phi), 768, 0, TWO_PI);
      copy.length = copy.arcTable.totalLength;
    }
    s += copy.length;
    return copy;
  });
  return {
    ...table,
    elements,
    perimeter: s,
  };
}

/**
 * Compute inward unit normal and Birkhoff arclength `s` for a hit point on an element.
 */
export function elementHitInfo(el, x, y) {
  if (el.type === 'segment') {
    const u = Math.max(0, Math.min(1, ((x - el.x1) * el.dx + (y - el.y1) * el.dy) / (el.length * el.length)));
    const s = el.sStart + u * el.length;
    // Consistent CCW tangent relative to inward normal: T = (-ny, nx)
    return { nx: el.nx, ny: el.ny, s, u };
  }
  if (el.type === 'arc') {
    const rx = x - el.cx;
    const ry = y - el.cy;
    const rLen = Math.hypot(rx, ry) || 1;
    // inward = -1 -> normal points toward center; inward = +1 -> points away from center
    const nx = el.inward * (rx / rLen);
    const ny = el.inward * (ry / rLen);
    const ang = normAngle(Math.atan2(ry, rx));
    let d = normAngle(ang - el.startAngle);
    if (d > el.sweep && TWO_PI - d < 1e-6) d = 0;
    const s = el.sStart + Math.min(el.sweep, Math.max(0, d)) * el.r;
    return { nx, ny, s, ang };
  }
  if (el.type === 'ellipse') {
    const dx = x - el.cx;
    const dy = y - el.cy;
    // Outward gradient is (dx/a^2, dy/b^2); inward normal is negative
    const gx = -dx / (el.a * el.a);
    const gy = -dy / (el.b * el.b);
    const gLen = Math.hypot(gx, gy) || 1;
    const nx = gx / gLen;
    const ny = gy / gLen;
    const phi = normAngle(Math.atan2(dy / el.b, dx / el.a));
    const s = el.sStart + ellipseArcLengthAt(el.arcTable, phi);
    return { nx, ny, s, phi };
  }
  if (el.type === 'supercap') {
    const { gx, gy } = evalSupercap(el, x, y);
    const gLen = Math.hypot(gx, gy) || 1;
    const nx = -gx / gLen;
    const ny = -gy / gLen;
    const dx = (x - el.cx) / el.a;
    const dy = (y - (el.cy ?? 0)) / el.b;
    const phi = normAngle(Math.atan2(
      Math.sign(dy) * Math.pow(Math.abs(dy), el.py / 2),
      Math.sign(dx) * Math.pow(Math.abs(dx), el.px / 2)
    ));
    const s = el.sStart + ellipseArcLengthAt(el.arcTable, phi);
    return { nx, ny, s, phi };
  }
  if (el.type === 'quartic_oval') {
    const { gx, gy } = evalQuarticOval(el, x, y);
    const gLen = Math.hypot(gx, gy) || 1;
    const nx = -gx / gLen;
    const ny = -gy / gLen;
    const phi = normAngle(Math.atan2(y, x / el.a));
    const s = el.sStart + ellipseArcLengthAt(el.arcTable, phi);
    return { nx, ny, s, phi };
  }
  throw new Error(`Unknown element type: ${el.type}`);
}

/**
 * Straight-line ray intersection with a single element.
 * Returns { t, x, y, nx, ny, s, el } or null.
 */
function intersectRayElement(el, x0, y0, vx, vy) {
  if (el.type === 'segment') {
    // Only collide if approaching the inward-facing side: v · n < 0
    // (unless twoSided internal refractive interface, where either side can be hit)
    let nx = el.nx;
    let ny = el.ny;
    let vn = vx * nx + vy * ny;
    if (el.twoSided) {
      if (Math.abs(vn) < EPS_DOT) return null;
      if (vn > 0) {
        nx = -nx;
        ny = -ny;
        vn = -vn;
      }
    } else if (vn >= -EPS_DOT) {
      return null;
    }

    // Solve (x0, y0) + t*(vx, vy) = (x1, y1) + u*(dx, dy)
    const denom = vx * el.dy - vy * el.dx;
    if (Math.abs(denom) < 1e-15) return null;
    const rx = el.x1 - x0;
    const ry = el.y1 - y0;
    const t = (rx * el.dy - ry * el.dx) / denom;
    if (t <= EPS_T) return null;
    const u = (rx * vy - ry * vx) / denom;
    if (u < -1e-9 || u > 1 + 1e-9) return null;
    const uc = Math.max(0, Math.min(1, u));
    const x = el.x1 + uc * el.dx;
    const y = el.y1 + uc * el.dy;
    const s = el.sStart + uc * el.length;
    return { t, x, y, nx, ny, s, el };
  }

  if (el.type === 'arc') {
    const ocx = x0 - el.cx;
    const ocy = y0 - el.cy;
    // |oc + t*v|^2 = r^2  =>  t^2 + 2 b t + c = 0  (since |v| = 1)
    const b = ocx * vx + ocy * vy;
    const c = ocx * ocx + ocy * ocy - el.r * el.r;
    const disc = b * b - c;
    if (disc < -1e-13) return null;
    const sqrtD = Math.sqrt(Math.max(0, disc));
    const roots = [-b - sqrtD, -b + sqrtD];
    let best = null;
    for (const t of roots) {
      if (t <= EPS_T) continue;
      const x = x0 + t * vx;
      const y = y0 + t * vy;
      const ang = Math.atan2(y - el.cy, x - el.cx);
      if (!el.full && !angleOnArc(ang, el.startAngle, el.sweep, 1e-8)) continue;
      const info = elementHitInfo(el, x, y);
      const vn = vx * info.nx + vy * info.ny;
      if (vn >= -EPS_DOT) continue;
      if (!best || t < best.t) {
        best = { t, x, y, nx: info.nx, ny: info.ny, s: info.s, el };
      }
    }
    return best;
  }

  if (el.type === 'ellipse') {
    const ox = x0 - el.cx;
    const oy = y0 - el.cy;
    const invA2 = 1 / (el.a * el.a);
    const invB2 = 1 / (el.b * el.b);
    const A = vx * vx * invA2 + vy * vy * invB2;
    const B = 2 * (ox * vx * invA2 + oy * vy * invB2);
    const C = ox * ox * invA2 + oy * oy * invB2 - 1;
    const disc = B * B - 4 * A * C;
    if (disc < -1e-13) return null;
    const sqrtD = Math.sqrt(Math.max(0, disc));
    const roots = [(-B - sqrtD) / (2 * A), (-B + sqrtD) / (2 * A)];
    let best = null;
    for (const t of roots) {
      if (t <= EPS_T) continue;
      const x = x0 + t * vx;
      const y = y0 + t * vy;
      if (!el.full) {
        const phi = Math.atan2((y - el.cy) / el.b, (x - el.cx) / el.a);
        if (!angleOnArc(phi, el.startAngle, el.sweep, 1e-8)) continue;
      }
      const info = elementHitInfo(el, x, y);
      const vn = vx * info.nx + vy * info.ny;
      if (vn >= -EPS_DOT) continue;
      if (!best || t < best.t) {
        best = { t, x, y, nx: info.nx, ny: info.ny, s: info.s, el };
      }
    }
    return best;
  }

  if (el.type === 'supercap') {
    const cy = el.cy ?? 0;
    const minX = el.side === 'right' ? el.cx - 1e-6 : el.cx - el.a - 1e-4;
    const maxX = el.side === 'left' ? el.cx + 1e-6 : el.cx + el.a + 1e-4;
    const minY = cy - el.b - 1e-4;
    const maxY = cy + el.b + 1e-4;
    const iv = rayBoxInterval(x0, y0, vx, vy, minX, maxX, minY, maxY);
    if (!iv) return null;
    const tLo = Math.max(EPS_T, iv[0]);
    const tHi = iv[1];
    if (tHi <= tLo) return null;

    const evalFn = (x, y) => evalSupercap(el, x, y);
    const N = 28;
    const dt = (tHi - tLo) / N;
    let tPrev = tLo;
    let fPrev = evalFn(x0 + tPrev * vx, y0 + tPrev * vy).F;
    let best = null;

    for (let i = 1; i <= N; i++) {
      const tCurr = i === N ? tHi : tLo + i * dt;
      const fCurr = evalFn(x0 + tCurr * vx, y0 + tCurr * vy).F;
      if (fPrev * fCurr <= 0) {
        const tRoot = refineRootNewtonBisection(evalFn, x0, y0, vx, vy, tPrev, tCurr, fPrev);
        if (tRoot > EPS_T) {
          const x = x0 + tRoot * vx;
          const y = y0 + tRoot * vy;
          const sideOk = el.side === 'full'
            || (el.side === 'right' && x >= el.cx - 1e-7)
            || (el.side === 'left' && x <= el.cx + 1e-7);
          if (sideOk) {
            const info = elementHitInfo(el, x, y);
            const vn = vx * info.nx + vy * info.ny;
            if (vn < -EPS_DOT && (!best || tRoot < best.t)) {
              best = { t: tRoot, x, y, nx: info.nx, ny: info.ny, s: info.s, el };
            }
          }
        }
      }
      tPrev = tCurr;
      fPrev = fCurr;
    }
    return best;
  }

  if (el.type === 'quartic_oval') {
    const padX = el.a * 1.65;
    const padY = 1.65;
    const iv = rayBoxInterval(x0, y0, vx, vy, -padX, padX, -padY, padY);
    if (!iv) return null;
    const tLo = Math.max(EPS_T, iv[0]);
    const tHi = iv[1];
    if (tHi <= tLo) return null;

    const evalFn = (x, y) => evalQuarticOval(el, x, y);
    const N = 36;
    const dt = (tHi - tLo) / N;
    let tPrev = tLo;
    let fPrev = evalFn(x0 + tPrev * vx, y0 + tPrev * vy).F;
    let best = null;

    for (let i = 1; i <= N; i++) {
      const tCurr = i === N ? tHi : tLo + i * dt;
      const fCurr = evalFn(x0 + tCurr * vx, y0 + tCurr * vy).F;
      if (fPrev * fCurr <= 0) {
        const tRoot = refineRootNewtonBisection(evalFn, x0, y0, vx, vy, tPrev, tCurr, fPrev);
        if (tRoot > EPS_T) {
          const x = x0 + tRoot * vx;
          const y = y0 + tRoot * vy;
          const info = elementHitInfo(el, x, y);
          const vn = vx * info.nx + vy * info.ny;
          if (vn < -EPS_DOT && (!best || tRoot < best.t)) {
            best = { t: tRoot, x, y, nx: info.nx, ny: info.ny, s: info.s, el };
          }
        }
      }
      tPrev = tCurr;
      fPrev = fCurr;
    }
    return best;
  }

  return null;
}

/**
 * Find next straight-line collision (B = 0) with the table.
 * Optional `physics` object supports `{ noSlip, gamma, omega }`.
 */
export function nextStraightCollision(table, x0, y0, vx, vy, physics = null) {
  const speed = Math.hypot(vx, vy);
  if (speed < 1e-14) return null;
  const ux = vx / speed;
  const uy = vy / speed;

  let best = null;
  let hitsAtBest = [];

  for (const el of table.elements) {
    const hit = intersectRayElement(el, x0, y0, ux, uy);
    if (!hit) continue;
    if (!best || hit.t < best.t - 1e-9) {
      best = hit;
      hitsAtBest = [hit];
    } else if (Math.abs(hit.t - best.t) <= 1e-9) {
      hitsAtBest.push(hit);
    }
  }

  if (!best) return null;

  const flightTime = best.t / speed;
  const el = best.el;

  // Toric Refraction mode: Snell's law, Total Internal Reflection, & periodic wraparound
  if (table.toricRefraction && (el.role === 'interface' || el.role === 'portal')) {
    const nx = best.nx;
    const ny = best.ny;
    const mx = -nx; // unit normal from incoming side to outgoing side
    const my = -ny;
    const tx = -my; // unit tangent
    const ty = mx;

    const nIn = table.refractiveIndexAt(best.x + 1e-4 * nx, best.y + 1e-4 * ny);
    const nOut = table.refractiveIndexAt(best.x + 1e-4 * mx, best.y + 1e-4 * my);
    const sinI = ux * tx + uy * ty;
    const sinT = (nIn / nOut) * sinI;

    let nvx, nvy, nextX = best.x, nextY = best.y, dwx = 0, dwy = 0, eventType = 'refract';

    if (Math.abs(sinT) > 1 - 1e-12) {
      // Total Internal Reflection (stays in incoming medium, no wrap)
      const vn = vx * nx + vy * ny;
      nvx = vx - 2 * vn * nx;
      nvy = vy - 2 * vn * ny;
      eventType = 'tir';
    } else {
      // Snell Refraction (or straight wrap if nIn === nOut)
      const cosT = Math.sqrt(Math.max(0, 1 - sinT * sinT));
      nvx = speed * (cosT * mx + sinT * tx);
      nvy = speed * (cosT * my + sinT * ty);
      eventType = Math.abs(nIn - nOut) > 1e-9 ? 'refract' : 'wrap';
      if (el.role === 'portal') {
        nextX = best.x + (el.wrapDx || 0);
        nextY = best.y + (el.wrapDy || 0);
        dwx = el.dwx || 0;
        dwy = el.dwy || 0;
      }
    }

    const vLen = Math.hypot(nvx, nvy) || 1;
    const sinTheta = Math.max(-1, Math.min(1, (nvx / vLen) * (-ny) + (nvy / vLen) * nx));

    return {
      type: 'bounce',
      eventType,
      t: flightTime,
      x: best.x,
      y: best.y,
      nextX,
      nextY,
      dwx,
      dwy,
      vxIn: vx,
      vyIn: vy,
      vx: nvx,
      vy: nvy,
      omega: physics?.omega ?? 0,
      nx,
      ny,
      s: best.s,
      sNorm: table.perimeter > 0 ? best.s / table.perimeter : 0,
      sinTheta,
      elementId: el.id,
      corner: false,
    };
  }

  // Handle exact corner hit (multiple elements met simultaneously)
  let nx = best.nx;
  let ny = best.ny;
  let corner = false;
  if (hitsAtBest.length > 1) {
    corner = true;
    let sx = 0;
    let sy = 0;
    for (const h of hitsAtBest) {
      sx += h.nx;
      sy += h.ny;
    }
    const sLen = Math.hypot(sx, sy);
    if (sLen > 1e-9) {
      nx = sx / sLen;
      ny = sy / sLen;
    }
  }

  let nvx, nvy, omegaNew = physics?.omega ?? 0;
  if (physics && physics.noSlip) {
    const res = applyNoSlipReflection(vx, vy, physics.omega ?? 0, nx, ny, physics.gamma ?? 0.5);
    nvx = res.vx;
    nvy = res.vy;
    omegaNew = res.omega;
  } else {
    // Specular reflection: v' = v - 2 (v · n) n
    const vn = vx * nx + vy * ny;
    nvx = vx - 2 * vn * nx;
    nvy = vy - 2 * vn * ny;
    const vLen = Math.hypot(nvx, nvy) || 1;
    nvx /= vLen;
    nvy /= vLen;
  }

  // Birkhoff coordinate: sin(theta) = (v'/|v'|) · T where T = (-ny, nx)
  const tx = -ny;
  const ty = nx;
  const nvLen = Math.hypot(nvx, nvy) || 1;
  const sinTheta = Math.max(-1, Math.min(1, (nvx / nvLen) * tx + (nvy / nvLen) * ty));

  return {
    type: 'bounce',
    t: flightTime,
    x: best.x,
    y: best.y,
    vxIn: vx,
    vyIn: vy,
    vx: nvx,
    vy: nvy,
    omega: omegaNew,
    nx,
    ny,
    s: best.s,
    sNorm: table.perimeter > 0 ? best.s / table.perimeter : 0,
    sinTheta,
    elementId: best.el.id,
    corner,
  };
}

/**
 * Given a magnetic cyclotron orbit centered at (cx, cy) of radius R,
 * starting at angle alpha0 with angular velocity omega = B,
 * return forward travel time t > EPS_T to reach angle `alpha`.
 */
function cyclotronTimeToAngle(alpha0, alpha, omega) {
  const dir = omega > 0 ? 1 : -1;
  let d = (alpha - alpha0) * dir;
  d = ((d % TWO_PI) + TWO_PI) % TWO_PI;
  if (d < EPS_T * Math.abs(omega)) {
    // Could be a full turn later
    d += TWO_PI;
  }
  const t = d / Math.abs(omega);
  return t > EPS_T ? t : null;
}

/**
 * Velocity along cyclotron orbit at angle `alpha` given `omega`.
 * Position is (cx + R cos(alpha), cy + R sin(alpha)).
 * d/dt pos = R * omega * (-sin(alpha), cos(alpha)) = sign(omega) * (-sin(alpha), cos(alpha)).
 */
function cyclotronVelocity(alpha, omega) {
  const dir = omega > 0 ? 1 : -1;
  return {
    vx: -dir * Math.sin(alpha),
    vy: dir * Math.cos(alpha),
  };
}

/**
 * Magnetic orbit intersection with a single element.
 */
function intersectCircleElement(el, cx, cy, R, alpha0, omega) {
  const candidates = []; // angles alpha on cyclotron circle

  if (el.type === 'segment') {
    // Line equation: P(u) = (x1 + u*dx, y1 + u*dy)
    // Project C onto line
    const fx = el.x1 - cx;
    const fy = el.y1 - cy;
    const a = el.dx * el.dx + el.dy * el.dy;
    const b = 2 * (fx * el.dx + fy * el.dy);
    const c = fx * fx + fy * fy - R * R;
    const disc = b * b - 4 * a * c;
    if (disc >= -1e-12) {
      const sqrtD = Math.sqrt(Math.max(0, disc));
      const us = [(-b - sqrtD) / (2 * a), (-b + sqrtD) / (2 * a)];
      for (const u of us) {
        if (u < -1e-8 || u > 1 + 1e-8) continue;
        const uc = Math.max(0, Math.min(1, u));
        const px = el.x1 + uc * el.dx;
        const py = el.y1 + uc * el.dy;
        candidates.push({ alpha: Math.atan2(py - cy, px - cx), x: px, y: py });
      }
    }
  } else if (el.type === 'arc') {
    const dx = el.cx - cx;
    const dy = el.cy - cy;
    const d = Math.hypot(dx, dy);
    if (d > 1e-12 && d <= R + el.r + 1e-9 && d >= Math.abs(R - el.r) - 1e-9) {
      const a = (R * R - el.r * el.r + d * d) / (2 * d);
      const h2 = R * R - a * a;
      if (h2 >= -1e-12) {
        const h = Math.sqrt(Math.max(0, h2));
        const xm = cx + (a * dx) / d;
        const ym = cy + (a * dy) / d;
        const rx = (-dy * h) / d;
        const ry = (dx * h) / d;
        const pts = [
          { x: xm + rx, y: ym + ry },
          { x: xm - rx, y: ym - ry },
        ];
        for (const p of pts) {
          const angEl = Math.atan2(p.y - el.cy, p.x - el.cx);
          if (!el.full && !angleOnArc(angEl, el.startAngle, el.sweep, 1e-8)) continue;
          candidates.push({ alpha: Math.atan2(p.y - cy, p.x - cx), x: p.x, y: p.y });
        }
      }
    }
  } else if (el.type === 'ellipse') {
    // Find roots of f(alpha) = ((cx + R cos a - ex)/ea)^2 + ((cy + R sin a - ey)/eb)^2 - 1 = 0
    const f = (a) => {
      const px = cx + R * Math.cos(a) - el.cx;
      const py = cy + R * Math.sin(a) - el.cy;
      return (px * px) / (el.a * el.a) + (py * py) / (el.b * el.b) - 1;
    };
    const N = 96;
    const da = TWO_PI / N;
    let aPrev = 0;
    let fPrev = f(0);
    for (let i = 1; i <= N; i++) {
      const aCurr = i * da;
      const fCurr = f(aCurr);
      if (fPrev * fCurr <= 0) {
        // Bisection + secant refinement to 1e-14
        let lo = aPrev;
        let hi = aCurr;
        let flo = fPrev;
        for (let iter = 0; iter < 60; iter++) {
          const mid = 0.5 * (lo + hi);
          const fm = f(mid);
          if (Math.abs(fm) < 1e-14 || hi - lo < 1e-14) {
            lo = hi = mid;
            break;
          }
          if (flo * fm <= 0) {
            hi = mid;
          } else {
            lo = mid;
            flo = fm;
          }
        }
        const root = 0.5 * (lo + hi);
        const rx = cx + R * Math.cos(root);
        const ry = cy + R * Math.sin(root);
        if (!el.full) {
          const phi = Math.atan2((ry - el.cy) / el.b, (rx - el.cx) / el.a);
          if (!angleOnArc(phi, el.startAngle, el.sweep, 1e-8)) {
            aPrev = aCurr;
            fPrev = fCurr;
            continue;
          }
        }
        candidates.push({
          alpha: root,
          x: rx,
          y: ry,
        });
      }
      aPrev = aCurr;
      fPrev = fCurr;
    }
  } else if (el.type === 'supercap' || el.type === 'quartic_oval') {
    const evalFn = el.type === 'supercap'
      ? (x, y) => evalSupercap(el, x, y).F
      : (x, y) => evalQuarticOval(el, x, y).F;
    const f = (a) => evalFn(cx + R * Math.cos(a), cy + R * Math.sin(a));
    const N = 128;
    const da = TWO_PI / N;
    let aPrev = 0;
    let fPrev = f(0);
    for (let i = 1; i <= N; i++) {
      const aCurr = i * da;
      const fCurr = f(aCurr);
      if (fPrev * fCurr <= 0) {
        let lo = aPrev;
        let hi = aCurr;
        let flo = fPrev;
        for (let iter = 0; iter < 60; iter++) {
          const mid = 0.5 * (lo + hi);
          const fm = f(mid);
          if (Math.abs(fm) < 1e-14 || hi - lo < 1e-14) { lo = hi = mid; break; }
          if (flo * fm <= 0) hi = mid;
          else { lo = mid; flo = fm; }
        }
        const root = 0.5 * (lo + hi);
        const rx = cx + R * Math.cos(root);
        const ry = cy + R * Math.sin(root);
        if (el.type === 'supercap') {
          const sideOk = el.side === 'full'
            || (el.side === 'right' && rx >= el.cx - 1e-7)
            || (el.side === 'left' && rx <= el.cx + 1e-7);
          if (!sideOk) { aPrev = aCurr; fPrev = fCurr; continue; }
        }
        candidates.push({ alpha: root, x: rx, y: ry });
      }
      aPrev = aCurr;
      fPrev = fCurr;
    }
  }

  let best = null;
  for (const cand of candidates) {
    const t = cyclotronTimeToAngle(alpha0, cand.alpha, omega);
    if (t === null) continue;
    const { vx, vy } = cyclotronVelocity(cand.alpha, omega);
    const info = elementHitInfo(el, cand.x, cand.y);
    const vn = vx * info.nx + vy * info.ny;
    if (vn >= -EPS_DOT) continue;
    if (!best || t < best.t) {
      best = {
        t,
        x: cand.x,
        y: cand.y,
        vxIn: vx,
        vyIn: vy,
        nx: info.nx,
        ny: info.ny,
        s: info.s,
        alphaEnd: cand.alpha,
        el,
      };
    }
  }
  return best;
}

/**
 * Find next collision under perpendicular magnetic field B.
 * If |B| < 1e-7, falls back to exact straight-line collision.
 */
export function nextCollision(table, x0, y0, vx, vy, B = 0, physics = null) {
  if (Math.abs(B) < 1e-7 || table.toricRefraction || (physics && physics.noSlip)) {
    return nextStraightCollision(table, x0, y0, vx, vy, physics);
  }

  const omega = B;
  const R = 1 / Math.abs(omega);
  // Cyclotron center: C = P0 + (-vy, vx) / omega
  const cx = x0 - vy / omega;
  const cy = y0 + vx / omega;
  const alpha0 = Math.atan2(y0 - cy, x0 - cx);

  let best = null;
  let hitsAtBest = [];

  for (const el of table.elements) {
    const hit = intersectCircleElement(el, cx, cy, R, alpha0, omega);
    if (!hit) continue;
    if (!best || hit.t < best.t - 1e-8) {
      best = hit;
      hitsAtBest = [hit];
    } else if (Math.abs(hit.t - best.t) <= 1e-8) {
      hitsAtBest.push(hit);
    }
  }

  if (!best) {
    // Full Larmor loop completely inside the table!
    return {
      type: 'loop',
      t: TWO_PI / Math.abs(omega),
      cx,
      cy,
      R,
      alpha0,
      omega,
      x: x0,
      y: y0,
      vx,
      vy,
    };
  }

  let nx = best.nx;
  let ny = best.ny;
  let corner = false;
  if (hitsAtBest.length > 1) {
    corner = true;
    let sx = 0;
    let sy = 0;
    for (const h of hitsAtBest) {
      sx += h.nx;
      sy += h.ny;
    }
    const sLen = Math.hypot(sx, sy);
    if (sLen > 1e-9) {
      nx = sx / sLen;
      ny = sy / sLen;
    }
  }

  const vn = best.vxIn * nx + best.vyIn * ny;
  let nvx = best.vxIn - 2 * vn * nx;
  let nvy = best.vyIn - 2 * vn * ny;
  const vLen = Math.hypot(nvx, nvy) || 1;
  nvx /= vLen;
  nvy /= vLen;

  const tx = -ny;
  const ty = nx;
  const sinTheta = Math.max(-1, Math.min(1, nvx * tx + nvy * ty));

  return {
    type: 'bounce',
    t: best.t,
    x: best.x,
    y: best.y,
    vxIn: best.vxIn,
    vyIn: best.vyIn,
    vx: nvx,
    vy: nvy,
    nx,
    ny,
    s: best.s,
    sNorm: table.perimeter > 0 ? best.s / table.perimeter : 0,
    sinTheta,
    elementId: best.el.id,
    corner,
    arc: {
      cx,
      cy,
      R,
      alpha0,
      dAlpha: omega * best.t,
      omega,
    },
  };
}

/**
 * Evaluate particle position & velocity at elapsed time `dt` along a flight segment
 * starting from (x0, y0, vx0, vy0) under magnetic field B.
 */
export function sampleFlight(x0, y0, vx0, vy0, dt, B = 0) {
  if (Math.abs(B) < 1e-7) {
    return {
      x: x0 + vx0 * dt,
      y: y0 + vy0 * dt,
      vx: vx0,
      vy: vy0,
    };
  }
  const omega = B;
  const R = 1 / Math.abs(omega);
  const cx = x0 - vy0 / omega;
  const cy = y0 + vx0 / omega;
  const alpha0 = Math.atan2(y0 - cy, x0 - cx);
  const alpha = alpha0 + omega * dt;
  const dir = omega > 0 ? 1 : -1;
  return {
    x: cx + R * Math.cos(alpha),
    y: cy + R * Math.sin(alpha),
    vx: -dir * Math.sin(alpha),
    vy: dir * Math.cos(alpha),
  };
}

/**
 * Stateful Billiard Trajectory / Particle Simulator.
 */
export class BilliardParticle {
  constructor(table, x, y, angle, B = 0, color = '#2563eb', physics = null) {
    this.table = table;
    this.B = (physics && physics.noSlip) || table.toricRefraction ? 0 : B;
    this.color = color;
    this.noSlip = Boolean(physics && physics.noSlip);
    this.gamma = physics?.gamma ?? 0.5;
    this.omega0 = physics?.omega0 ?? physics?.omega ?? 0;
    this.omega = this.noSlip ? this.omega0 : 0;

    this.x0 = x;
    this.y0 = y;
    this.vx0 = Math.cos(angle);
    this.vy0 = Math.sin(angle);

    // Current segment start state
    this.segX = x;
    this.segY = y;
    this.segVx = this.vx0;
    this.segVy = this.vy0;
    this.segElapsed = 0;

    // Current continuous position
    this.x = x;
    this.y = y;
    this.vx = this.vx0;
    this.vy = this.vy0;

    this.totalTime = 0;
    this.bounces = 0;
    this.isLoop = false;
    this.loopInfo = null;

    // Toric refraction counters
    this.windingX = 0;
    this.windingY = 0;
    this.refractCount = 0;
    this.tirCount = 0;

    // Recorded history for rendering, Poincaré section, and periodic orbit detection
    this.segments = []; // completed flight segments: { x1, y1, x2, y2, arc? }
    this.bounceHistory = []; // { x, y, vx, vy, omega, nx, ny, s, sNorm, sinTheta, totalTime, elementId }
    this.periodicOrbit = null;

    this.nextHit = nextCollision(this.table, this.segX, this.segY, this.segVx, this.segVy, this.B, this._physicsState());
    if (this.nextHit && this.nextHit.type === 'loop') {
      this.isLoop = true;
      this.loopInfo = this.nextHit;
    }
  }

  _physicsState() {
    return this.noSlip ? { noSlip: true, gamma: this.gamma, omega: this.omega } : null;
  }

  getEnergy() {
    return this.vx * this.vx + this.vy * this.vy + (this.noSlip ? this.gamma * this.omega * this.omega : 0);
  }

  /**
   * Advance exactly one bounce (or one Larmor period if looping).
   */
  stepBounce(maxTrailSegments = 800) {
    if (!this.nextHit) return null;
    if (this.nextHit.type === 'loop') {
      this.totalTime += this.nextHit.t;
      this.isLoop = true;
      this.loopInfo = this.nextHit;
      return this.nextHit;
    }

    const hit = this.nextHit;
    const rem = hit.t - this.segElapsed;
    this.totalTime += rem;

    this.segments.push({
      x1: this.segX,
      y1: this.segY,
      x2: hit.x,
      y2: hit.y,
      arc: hit.arc || null,
    });
    if (this.segments.length > maxTrailSegments) {
      this.segments.shift();
    }

    if (hit.dwx) this.windingX += hit.dwx;
    if (hit.dwy) this.windingY += hit.dwy;
    if (hit.eventType === 'refract') this.refractCount += 1;
    if (hit.eventType === 'tir') this.tirCount += 1;

    this.bounces += 1;
    const rec = {
      x: hit.x,
      y: hit.y,
      vx: hit.vx,
      vy: hit.vy,
      omega: hit.omega ?? 0,
      nx: hit.nx,
      ny: hit.ny,
      s: hit.s,
      sNorm: hit.sNorm,
      sinTheta: hit.sinTheta,
      totalTime: this.totalTime,
      elementId: hit.elementId,
      bounceIndex: this.bounces,
      eventType: hit.eventType || 'bounce',
    };
    this.bounceHistory.push(rec);

    // Check periodic orbit
    if (!this.periodicOrbit) {
      const det = detectPeriodicOrbit(this.bounceHistory, 1e-3, 1e-3, this.noSlip);
      if (det) this.periodicOrbit = det;
    }

    // Move to post-bounce state (with optional periodic portal wraparound)
    const nextX = hit.nextX !== undefined ? hit.nextX : hit.x;
    const nextY = hit.nextY !== undefined ? hit.nextY : hit.y;
    this.segX = nextX;
    this.segY = nextY;
    this.segVx = hit.vx;
    this.segVy = hit.vy;
    this.segElapsed = 0;
    this.x = nextX;
    this.y = nextY;
    this.vx = hit.vx;
    this.vy = hit.vy;
    this.omega = hit.omega ?? 0;

    this.nextHit = nextCollision(this.table, this.segX, this.segY, this.segVx, this.segVy, this.B, this._physicsState());
    if (this.nextHit && this.nextHit.type === 'loop') {
      this.isLoop = true;
      this.loopInfo = this.nextHit;
    }
    return rec;
  }

  /**
   * Advance continuously by physical time `dt` (handling 0, 1, or many bounces cleanly).
   */
  advanceTime(dt, maxTrailSegments = 800, maxBouncesPerStep = 200) {
    let remaining = dt;
    let bounceCount = 0;

    while (remaining > 0 && this.nextHit && bounceCount < maxBouncesPerStep) {
      if (this.nextHit.type === 'loop') {
        this.segElapsed = (this.segElapsed + remaining) % this.nextHit.t;
        this.totalTime += remaining;
        const pos = sampleFlight(this.segX, this.segY, this.segVx, this.segVy, this.segElapsed, this.B);
        this.x = pos.x;
        this.y = pos.y;
        this.vx = pos.vx;
        this.vy = pos.vy;
        return;
      }

      const timeToHit = this.nextHit.t - this.segElapsed;
      if (remaining < timeToHit) {
        this.segElapsed += remaining;
        this.totalTime += remaining;
        const pos = sampleFlight(this.segX, this.segY, this.segVx, this.segVy, this.segElapsed, this.B);
        this.x = pos.x;
        this.y = pos.y;
        this.vx = pos.vx;
        this.vy = pos.vy;
        return;
      }

      // Cross the bounce
      remaining -= timeToHit;
      this.stepBounce(maxTrailSegments);
      bounceCount++;
    }
  }
}

/**
 * Detect if the latest bounce closes a periodic orbit with an earlier bounce.
 */
export function detectPeriodicOrbit(bounceHistory, posTol = 1e-3, velTol = 1e-3, checkSpin = false) {
  const n = bounceHistory.length;
  if (n < 2) return null;
  const last = bounceHistory[n - 1];
  for (let i = n - 2; i >= 0; i--) {
    const prev = bounceHistory[i];
    const dp = Math.hypot(last.x - prev.x, last.y - prev.y);
    if (dp > posTol) continue;
    const dv = Math.hypot(last.vx - prev.vx, last.vy - prev.vy);
    if (dv > velTol) continue;
    if (checkSpin && Math.abs((last.omega ?? 0) - (prev.omega ?? 0)) > velTol) continue;
    const period = n - 1 - i;
    const length = last.totalTime - prev.totalTime;
    return {
      period,
      length,
      startIndex: i,
      endIndex: n - 1,
      posError: dp,
      velError: dv,
    };
  }
  return null;
}

/**
 * Run a batch trace of N bounces without continuous interpolation (useful for previews & tests).
 */
export function traceBounces(table, x, y, angle, numBounces, B = 0, physics = null) {
  const p = new BilliardParticle(table, x, y, angle, B, '#2563eb', physics);
  for (let i = 0; i < numBounces; i++) {
    const res = p.stepBounce(numBounces + 10);
    if (!res || res.type === 'loop') break;
  }
  return p;
}

/**
 * Chaos Sensitivity Bundle: N particles launched from (x, y) with angular spread `deltaTheta`.
 */
export class ChaosBundle {
  constructor(table, x, y, centerAngle, count = 36, deltaTheta = 1e-4, B = 0, physics = null) {
    this.table = table;
    this.count = count;
    this.deltaTheta = deltaTheta;
    this.B = B;
    this.particles = [];
    this.initialSpread = deltaTheta; // angular phase-space spread
    this.maxSpreadRatio = 1;
    this.lyapunovHistory = [];

    for (let i = 0; i < count; i++) {
      const frac = count > 1 ? i / (count - 1) - 0.5 : 0;
      const ang = centerAngle + frac * deltaTheta;
      const hue = Math.round((i / Math.max(1, count - 1)) * 270); // blue -> magenta -> orange -> red
      const color = `hsl(${(210 + hue) % 360}, 85%, 50%)`;
      this.particles.push(new BilliardParticle(table, x, y, ang, B, color, physics));
    }
  }

  advanceTime(dt, maxTrailSegments = 60) {
    for (const p of this.particles) {
      p.advanceTime(dt, maxTrailSegments);
    }
    return this.measureDivergence();
  }

  measureDivergence() {
    if (this.particles.length < 2) {
      return { spread: 0, ratio: 1, lyapunov: 0, time: 0, avgBounces: 0 };
    }
    const ref = this.particles[Math.floor(this.particles.length / 2)];
    let maxDist = 0;
    let sumSq = 0;
    let totalBounces = 0;
    for (const p of this.particles) {
      const dx = p.x - ref.x;
      const dy = p.y - ref.y;
      const dvx = p.vx - ref.vx;
      const dvy = p.vy - ref.vy;
      // Phase-space distance
      const d = Math.hypot(dx, dy, dvx, dvy);
      if (d > maxDist) maxDist = d;
      sumSq += d * d;
      totalBounces += p.bounces;
    }
    const rms = Math.sqrt(sumSq / this.particles.length);
    const ratio = maxDist / Math.max(1e-12, this.initialSpread * 0.5);
    if (ratio > this.maxSpreadRatio) this.maxSpreadRatio = ratio;
    const t = ref.totalTime;
    const lyapunov = t > 0.2 && ratio > 1 ? Math.log(ratio) / t : 0;
    const avgBounces = totalBounces / this.particles.length;
    return {
      spread: maxDist,
      rms,
      ratio,
      maxRatio: this.maxSpreadRatio,
      lyapunov,
      time: t,
      avgBounces,
    };
  }
}

/**
 * Compute tight world-space bounding box of a table's boundary elements.
 */
function computeTightTableBounds(table) {
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  const expand = (x, y) => {
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  };
  for (const el of table.elements) {
    if (el.type === 'segment') {
      expand(el.x1, el.y1);
      expand(el.x2, el.y2);
    } else if (el.type === 'arc') {
      if (el.full) {
        expand(el.cx - el.r, el.cy - el.r);
        expand(el.cx + el.r, el.cy + el.r);
      } else {
        const steps = 32;
        for (let i = 0; i <= steps; i++) {
          const a = el.startAngle + (el.sweep * i) / steps;
          expand(el.cx + el.r * Math.cos(a), el.cy + el.r * Math.sin(a));
        }
      }
    } else if (el.type === 'ellipse') {
      if (el.full !== false) {
        expand(el.cx - el.a, el.cy - el.b);
        expand(el.cx + el.a, el.cy + el.b);
      } else {
        const steps = 32;
        for (let i = 0; i <= steps; i++) {
          const a = el.startAngle + (el.sweep * i) / steps;
          expand(el.cx + el.a * Math.cos(a), el.cy + el.b * Math.sin(a));
        }
      }
    } else if (el.type === 'supercap') {
      const steps = 48;
      for (let i = 0; i <= steps; i++) {
        const phi = el.startAngle + (el.sweep * i) / steps;
        const pt = sampleSupercapPoint(el, phi);
        expand(pt.x, pt.y);
      }
    } else if (el.type === 'quartic_oval') {
      const steps = 64;
      for (let i = 0; i <= steps; i++) {
        const phi = (TWO_PI * i) / steps;
        const pt = sampleQuarticOvalPoint(el, phi);
        expand(pt.x, pt.y);
      }
    }
  }
  if (!Number.isFinite(minX)) {
    return table.bounds || { minX: -1, maxX: 1, minY: -1, maxY: 1 };
  }
  return { minX, maxX, minY, maxY };
}

/**
 * Spatial ε-Grid Area-Fill / Coverage-Rate Tracker U(T, ε).
 *
 * Covers the active table's interior with square cells of side ε, counting only
 * cells whose centers lie inside the table, and traverses trajectory segments
 * using exact 2D DDA so fast steps never skip cells.
 */
export class CoverageGrid {
  constructor(table, resolution = 48) {
    this.table = table;
    this.resolution = Math.max(8, Math.min(160, Math.round(resolution)));
    const tb = computeTightTableBounds(table);
    const spanX = Math.max(1e-6, tb.maxX - tb.minX);
    const spanY = Math.max(1e-6, tb.maxY - tb.minY);
    this.eps = Math.max(spanX, spanY) / this.resolution;
    this.cols = Math.max(1, Math.ceil(spanX / this.eps));
    this.rows = Math.max(1, Math.ceil(spanY / this.eps));

    const cx = 0.5 * (tb.minX + tb.maxX);
    const cy = 0.5 * (tb.minY + tb.maxY);
    this.originX = cx - 0.5 * this.cols * this.eps;
    this.originY = cy - 0.5 * this.rows * this.eps;

    const totalCells = this.cols * this.rows;
    this.interior = new Uint8Array(totalCells);
    this.visited = new Uint8Array(totalCells);
    this.totalInterior = 0;

    for (let r = 0; r < this.rows; r++) {
      const wy = this.originY + (r + 0.5) * this.eps;
      const rowOffset = r * this.cols;
      for (let c = 0; c < this.cols; c++) {
        const wx = this.originX + (c + 0.5) * this.eps;
        if (table.containsPoint(wx, wy, 0)) {
          this.interior[rowOffset + c] = 1;
          this.totalInterior++;
        }
      }
    }

    this.visitedCount = 0;
    this.lastTime = 0;
    this.history = [{ T: 0, U: 1 }];
  }

  reset() {
    this.visited.fill(0);
    this.visitedCount = 0;
    this.lastTime = 0;
    this.history = [{ T: 0, U: 1 }];
  }

  markCell(col, row) {
    if (col < 0 || col >= this.cols || row < 0 || row >= this.rows) return;
    const idx = row * this.cols + col;
    if (this.interior[idx] === 1 && this.visited[idx] === 0) {
      this.visited[idx] = 1;
      this.visitedCount++;
    }
  }

  markPoint(x, y) {
    if (!Number.isFinite(x) || !Number.isFinite(y)) return;
    const col = Math.floor((x - this.originX) / this.eps);
    const row = Math.floor((y - this.originY) / this.eps);
    this.markCell(col, row);
  }

  /**
   * Exact 2D Amanatides-Woo DDA grid traversal along straight segment (x1,y1)->(x2,y2).
   */
  markSegment(x1, y1, x2, y2) {
    if (!Number.isFinite(x1) || !Number.isFinite(y1) || !Number.isFinite(x2) || !Number.isFinite(y2)) {
      return;
    }
    const gx1 = (x1 - this.originX) / this.eps;
    const gy1 = (y1 - this.originY) / this.eps;
    const gx2 = (x2 - this.originX) / this.eps;
    const gy2 = (y2 - this.originY) / this.eps;

    let ix = Math.floor(gx1);
    let iy = Math.floor(gy1);
    const ixEnd = Math.floor(gx2);
    const iyEnd = Math.floor(gy2);

    this.markCell(ix, iy);
    if (ix === ixEnd && iy === iyEnd) return;

    const dx = gx2 - gx1;
    const dy = gy2 - gy1;
    const stepX = dx > 0 ? 1 : dx < 0 ? -1 : 0;
    const stepY = dy > 0 ? 1 : dy < 0 ? -1 : 0;

    const tDeltaX = dx !== 0 ? Math.abs(1 / dx) : Infinity;
    const tDeltaY = dy !== 0 ? Math.abs(1 / dy) : Infinity;

    let tMaxX = dx > 0
      ? (Math.floor(gx1) + 1 - gx1) * tDeltaX
      : dx < 0
        ? (gx1 - Math.floor(gx1)) * tDeltaX
        : Infinity;

    let tMaxY = dy > 0
      ? (Math.floor(gy1) + 1 - gy1) * tDeltaY
      : dy < 0
        ? (gy1 - Math.floor(gy1)) * tDeltaY
        : Infinity;

    const maxSteps = Math.abs(ixEnd - ix) + Math.abs(iyEnd - iy) + 2;
    for (let s = 0; s < maxSteps; s++) {
      if (tMaxX < tMaxY) {
        ix += stepX;
        tMaxX += tDeltaX;
      } else {
        iy += stepY;
        tMaxY += tDeltaY;
      }
      this.markCell(ix, iy);
      if (ix === ixEnd && iy === iyEnd) break;
    }
    this.markCell(ixEnd, iyEnd);
  }

  /**
   * Mark a curved cyclotron arc by subdividing into sub-ε chords.
   */
  markArc(cx, cy, R, alpha0, dAlpha) {
    if (!Number.isFinite(cx) || !Number.isFinite(cy) || !Number.isFinite(R) || !Number.isFinite(dAlpha)) {
      return;
    }
    const arcLen = Math.abs(dAlpha) * R;
    const steps = Math.max(1, Math.min(2048, Math.ceil(arcLen / (0.4 * this.eps))));
    let px = cx + R * Math.cos(alpha0);
    let py = cy + R * Math.sin(alpha0);
    for (let i = 1; i <= steps; i++) {
      const a = alpha0 + (dAlpha * i) / steps;
      const nx = cx + R * Math.cos(a);
      const ny = cy + R * Math.sin(a);
      this.markSegment(px, py, nx, ny);
      px = nx;
      py = ny;
    }
  }

  markFlightSegment(seg) {
    if (!seg) return;
    if (seg.arc) {
      const { cx, cy, R, alpha0, dAlpha } = seg.arc;
      this.markArc(cx, cy, R, alpha0, dAlpha);
    } else {
      this.markSegment(seg.x1, seg.y1, seg.x2, seg.y2);
    }
  }

  getUncoveredFraction() {
    if (this.totalInterior <= 0) return 1;
    const u = 1 - this.visitedCount / this.totalInterior;
    return Math.max(0, Math.min(1, u));
  }

  getFilledFraction() {
    return 1 - this.getUncoveredFraction();
  }

  recordSample(T) {
    if (!Number.isFinite(T) || T < 0) return;
    const U = this.getUncoveredFraction();
    const tMonotonic = Math.max(this.lastTime, T);
    this.lastTime = tMonotonic;

    const last = this.history[this.history.length - 1];
    if (!last || tMonotonic - last.T >= 0.08 || Math.abs(U - last.U) >= 0.0025) {
      this.history.push({ T: tMonotonic, U });
      if (this.history.length > 1000) {
        // Thin older points while keeping start and recent tail intact
        const thinned = [this.history[0]];
        for (let i = 1; i < this.history.length - 200; i += 2) {
          thinned.push(this.history[i]);
        }
        for (let i = this.history.length - 200; i < this.history.length; i++) {
          thinned.push(this.history[i]);
        }
        this.history = thinned;
      }
    }
  }

  /**
   * Estimate effective power-law decay exponent α from U(T) ~ T^{-α} via log-log OLS.
   */
  estimateDecayExponent() {
    const pts = [];
    for (const s of this.history) {
      if (s.T >= 0.5 && s.U > 1e-4 && s.U < 0.99) {
        pts.push({ x: Math.log(s.T), y: Math.log(s.U) });
      }
    }
    if (pts.length < 6) return { valid: false, alpha: 0, r2: 0 };
    const n = pts.length;
    let sx = 0, sy = 0;
    for (const p of pts) { sx += p.x; sy += p.y; }
    const mx = sx / n;
    const my = sy / n;
    let sxx = 0, sxy = 0, syy = 0;
    for (const p of pts) {
      const dx = p.x - mx;
      const dy = p.y - my;
      sxx += dx * dx;
      sxy += dx * dy;
      syy += dy * dy;
    }
    if (sxx < 1e-9) return { valid: false, alpha: 0, r2: 0 };
    const slope = sxy / sxx;
    const alpha = Math.max(0, -slope);
    const r2 = syy > 1e-12 ? Math.max(0, Math.min(1, (sxy * sxy) / (sxx * syy))) : 0;
    return { valid: true, alpha, r2 };
  }
}
