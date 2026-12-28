/**
 * Dynamical Billiards — Curated Table Library
 *
 * All tables are centered near the origin in world coordinates (~[-1.5, 1.5])
 * and finalized with exact arclengths, inward normals, containment tests, and metadata.
 */

import { finalizeTable, TWO_PI } from './engine.js';

/**
 * Compute signed area of a polygon (positive if CCW, negative if CW).
 */
export function polygonSignedArea(pts) {
  let area = 0;
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % n];
    area += a.x * b.y - b.x * a.y;
  }
  return 0.5 * area;
}

/**
 * Standard point-in-polygon ray-casting test (with small boundary tolerance).
 */
export function pointInPolygon(x, y, pts, boundaryTol = 1e-7) {
  const n = pts.length;
  // First check distance to any edge for boundary tolerance
  for (let i = 0; i < n; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % n];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const l2 = dx * dx + dy * dy;
    if (l2 > 0) {
      const t = Math.max(0, Math.min(1, ((x - a.x) * dx + (y - a.y) * dy) / l2));
      const px = a.x + t * dx;
      const py = a.y + t * dy;
      if (Math.hypot(x - px, y - py) <= boundaryTol) return true;
    }
  }
  let inside = false;
  for (let i = 0, j = n - 1; i < n; j = i++) {
    const xi = pts[i].x, yi = pts[i].y;
    const xj = pts[j].x, yj = pts[j].y;
    const intersect = ((yi > y) !== (yj > y)) &&
      (x < ((xj - xi) * (y - yi)) / (yj - yi + 1e-30) + xi);
    if (intersect) inside = !inside;
  }
  return inside;
}

/**
 * Build segment elements from a simple polygon vertex list (auto-oriented CCW).
 */
export function polygonToElements(rawPts) {
  const pts = rawPts.map(p => ({ x: p.x, y: p.y }));
  if (polygonSignedArea(pts) < 0) {
    pts.reverse();
  }
  const elements = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % pts.length];
    if (Math.hypot(b.x - a.x, b.y - a.y) < 1e-9) continue;
    elements.push({
      type: 'segment',
      x1: a.x,
      y1: a.y,
      x2: b.x,
      y2: b.y,
    });
  }
  return { pts, elements };
}

function computePolygonBounds(pts, pad = 0.15) {
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const p of pts) {
    if (p.x < minX) minX = p.x;
    if (p.x > maxX) maxX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.y > maxY) maxY = p.y;
  }
  return { minX: minX - pad, maxX: maxX + pad, minY: minY - pad, maxY: maxY + pad };
}

/**
 * 1. CIRCLE BILLIARD
 */
export function createCircleTable(radius = 1.0) {
  const r = Math.max(0.4, Math.min(1.5, radius));
  return finalizeTable({
    id: 'circle',
    name: 'Circle',
    regime: 'Integrable',
    regimeClass: 'integrable',
    description: 'Completely integrable billiard. Angular momentum (sin θ) is strictly conserved, creating concentric circular caustics.',
    elements: [
      { type: 'arc', cx: 0, cy: 0, r, startAngle: 0, endAngle: TWO_PI, full: true, inward: -1 },
    ],
    bounds: { minX: -r - 0.18, maxX: r + 0.18, minY: -r - 0.18, maxY: r + 0.18 },
    defaultLaunch: { x: 0.35 * r, y: -0.25 * r, angle: 0.62 },
    containsPoint: (x, y, tol = 1e-6) => Math.hypot(x, y) <= r + tol,
    params: { radius: r },
  });
}

/**
 * 2. ELLIPSE BILLIARD
 */
export function createEllipseTable(eccentricity = 0.72, a = 1.35) {
  const e = Math.max(0.05, Math.min(0.92, eccentricity));
  const b = a * Math.sqrt(1 - e * e);
  const c = a * e;
  return finalizeTable({
    id: 'ellipse',
    name: 'Ellipse',
    regime: 'Integrable',
    regimeClass: 'integrable',
    description: 'Integrable billiard (Birkhoff conjecture). Trajectories either wrap outside both foci (confocal ellipse caustic) or pass between them (confocal hyperbola caustic). Rays through one focus always reflect through the other!',
    elements: [
      { type: 'ellipse', cx: 0, cy: 0, a, b },
    ],
    bounds: { minX: -a - 0.18, maxX: a + 0.18, minY: -a * 0.9 - 0.15, maxY: a * 0.9 + 0.15 },
    foci: [{ x: -c, y: 0 }, { x: c, y: 0 }],
    defaultLaunch: { x: -c, y: 0, angle: 0.72 },
    containsPoint: (x, y, tol = 1e-6) => (x * x) / (a * a) + (y * y) / (b * b) <= 1 + tol,
    params: { eccentricity: e, a, b, c },
  });
}

/**
 * Compute confocal caustic parameters for a trajectory segment in an ellipse (a, b, c).
 * Invariant: Joachimsthal's / angular momentum product around the two foci.
 * Returns { type: 'ellipse', ca, cb } or { type: 'hyperbola', ca, cb } or { type: 'foci' }.
 */
export function computeEllipseCaustic(table, x, y, vx, vy) {
  const { a, b, c } = table.params;
  // Line equation: L(X, Y) = vy*(X - x) - vx*(Y - y) = 0
  // Signed distances from the two foci F1=(-c,0), F2=(c,0) to the line
  const d1 = vy * (-c - x) - vx * (0 - y);
  const d2 = vy * (c - x) - vx * (0 - y);
  const prod = d1 * d2; // = b_caustic^2 for ellipse caustic, or -b_caustic^2 for hyperbola caustic
  if (Math.abs(prod) < 1e-6) {
    return { type: 'foci' };
  }
  if (prod > 0) {
    // Confocal ellipse: cb^2 = prod, ca^2 = c^2 + cb^2
    const cb = Math.sqrt(prod);
    const ca = Math.sqrt(c * c + prod);
    if (ca <= a + 1e-6 && cb <= b + 1e-6) {
      return { type: 'ellipse', ca, cb };
    }
    return { type: 'foci' };
  } else {
    // Confocal hyperbola: x^2/ca^2 - y^2/cb^2 = 1, with ca^2 + cb^2 = c^2 and cb^2 = -prod
    const cb2 = -prod;
    const ca2 = c * c - cb2;
    if (ca2 > 1e-6) {
      return { type: 'hyperbola', ca: Math.sqrt(ca2), cb: Math.sqrt(cb2) };
    }
    return { type: 'foci' };
  }
}

/**
 * 3. RECTANGLE / SQUARE BILLIARD
 */
export function createRectangleTable(aspect = 1.5) {
  const ratio = Math.max(0.6, Math.min(2.4, aspect));
  const h = 1.5;
  const w = h * ratio;
  const hw = w / 2;
  const hh = h / 2;
  const rawPts = [
    { x: -hw, y: -hh },
    { x: hw, y: -hh },
    { x: hw, y: hh },
    { x: -hw, y: hh },
  ];
  const { pts, elements } = polygonToElements(rawPts);
  return finalizeTable({
    id: 'rectangle',
    name: Math.abs(ratio - 1) < 0.03 ? 'Square' : 'Rectangle',
    regime: 'Integrable',
    regimeClass: 'integrable',
    description: 'Integrable rational polygon. Unfolding reflections tiles the plane: trajectories with rational slope (tan θ = p/q · h/w) are periodic, while irrational slopes fill the table densely.',
    elements,
    vertices: pts,
    bounds: computePolygonBounds(pts, 0.2),
    defaultLaunch: { x: -0.35 * hw, y: -0.25 * hh, angle: Math.atan2(h, w) },
    containsPoint: (x, y, tol = 1e-6) => Math.abs(x) <= hw + tol && Math.abs(y) <= hh + tol,
    params: { aspect: ratio, width: w, height: h },
  });
}

/**
 * 4. TRIANGLE EXPLORER (with Fagnano orthic orbit & angle classification)
 */
export function triangleFromAngles(alphaDeg = 60, betaDeg = 55) {
  const aDeg = Math.max(15, Math.min(145, alphaDeg));
  const bDeg = Math.max(15, Math.min(160 - aDeg, betaDeg));
  const cDeg = 180 - aDeg - bDeg;
  const A = (aDeg * Math.PI) / 180;
  const B = (bDeg * Math.PI) / 180;
  const C = (cDeg * Math.PI) / 180;

  // Place base AB horizontally of length 2.2, then center centroid at origin
  const base = 2.2;
  // By law of sines: AC = base * sin(B) / sin(C)
  const AC = (base * Math.sin(B)) / Math.sin(C);
  const raw = [
    { x: 0, y: 0 },
    { x: base, y: 0 },
    { x: AC * Math.cos(A), y: AC * Math.sin(A) },
  ];
  // Scale so bounding box fits cleanly in ~[-1.2, 1.2]
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const p of raw) {
    minX = Math.min(minX, p.x); maxX = Math.max(maxX, p.x);
    minY = Math.min(minY, p.y); maxY = Math.max(maxY, p.y);
  }
  const span = Math.max(maxX - minX, maxY - minY, 0.5);
  const scale = 2.25 / span;
  const cx = 0.5 * (minX + maxX);
  const cy = 0.5 * (minY + maxY);
  return raw.map(p => ({
    x: (p.x - cx) * scale,
    y: (p.y - cy) * scale,
  }));
}

export function analyzeTriangle(pts) {
  const [A, B, C] = pts;
  const dist = (p, q) => Math.hypot(p.x - q.x, p.y - q.y);
  const a = dist(B, C);
  const b = dist(C, A);
  const c = dist(A, B);
  const clamp = (v) => Math.max(-1, Math.min(1, v));
  const angA = (Math.acos(clamp((b * b + c * c - a * a) / (2 * b * c))) * 180) / Math.PI;
  const angB = (Math.acos(clamp((a * a + c * c - b * b) / (2 * a * c))) * 180) / Math.PI;
  const angC = 180 - angA - angB;
  const maxAng = Math.max(angA, angB, angC);
  let kind = 'Acute';
  if (Math.abs(maxAng - 90) < 0.35) kind = 'Right';
  else if (maxAng > 90) kind = 'Obtuse';

  // Compute Fagnano's orthic triangle (feet of altitudes) if acute
  let fagnano = null;
  if (kind === 'Acute') {
    const foot = (P, U, V) => {
      const dx = V.x - U.x;
      const dy = V.y - U.y;
      const t = ((P.x - U.x) * dx + (P.y - U.y) * dy) / (dx * dx + dy * dy);
      return { x: U.x + t * dx, y: U.y + t * dy };
    };
    const Ha = foot(A, B, C);
    const Hb = foot(B, C, A);
    const Hc = foot(C, A, B);
    // Start at midpoint of Ha -> Hb (strictly inside the triangle!) pointing toward Hb
    const startX = 0.5 * (Ha.x + Hb.x);
    const startY = 0.5 * (Ha.y + Hb.y);
    const angle = Math.atan2(Hb.y - Ha.y, Hb.x - Ha.x);
    fagnano = {
      feet: [Ha, Hb, Hc],
      launch: { x: startX, y: startY, angle },
      perimeter: dist(Ha, Hb) + dist(Hb, Hc) + dist(Hc, Ha),
    };
  }

  const centroid = {
    x: (A.x + B.x + C.x) / 3,
    y: (A.y + B.y + C.y) / 3,
  };

  return { angles: [angA, angB, angC], maxAngle: maxAng, kind, fagnano, centroid };
}

export function createTriangleTable(verticesOrOpts) {
  let rawPts;
  if (Array.isArray(verticesOrOpts) && verticesOrOpts.length === 3) {
    rawPts = verticesOrOpts;
  } else {
    const opts = verticesOrOpts || {};
    rawPts = triangleFromAngles(opts.alpha ?? 60, opts.beta ?? 55);
  }
  const { pts, elements } = polygonToElements(rawPts);
  const info = analyzeTriangle(pts);
  const defaultLaunch = info.fagnano
    ? info.fagnano.launch
    : { x: info.centroid.x, y: info.centroid.y, angle: 0.9 };

  return finalizeTable({
    id: 'triangle',
    name: `Triangle (${info.kind})`,
    regime: info.kind === 'Obtuse' ? 'Open Problem (Obtuse)' : 'Polygonal Billiard',
    regimeClass: info.kind === 'Obtuse' ? 'mixed' : 'integrable',
    description: info.kind === 'Acute'
      ? 'Every acute triangle admits Fagnano\'s period-3 orthic orbit (the feet of its three altitudes), which minimizes perimeter among all inscribed triangles.'
      : info.kind === 'Obtuse'
        ? 'Does every obtuse triangle have a periodic billiard orbit? Schwartz (2009) proved it up to 100° and Hooper–Schwartz extended it to ~112.3°, leaving larger angles an open problem!'
        : 'Right triangles always have periodic orbits (e.g., launching perpendicular to the hypotenuse).',
    elements,
    vertices: pts,
    draggableVertices: true,
    triangleInfo: info,
    bounds: computePolygonBounds(pts, 0.24),
    defaultLaunch,
    containsPoint: (x, y, tol = 1e-6) => pointInPolygon(x, y, pts, tol),
    params: {
      alpha: Math.round(info.angles[0]),
      beta: Math.round(info.angles[1]),
      gamma: Math.round(info.angles[2]),
    },
  });
}

/**
 * 5. SINAI BILLIARD (LORENTZ GAS)
 */
export function createSinaiTable(scattererRadius = 0.42) {
  const L = 1.0; // square [-1, 1]^2
  const r = Math.max(0.12, Math.min(0.78, scattererRadius));
  const rawPts = [
    { x: -L, y: -L },
    { x: L, y: -L },
    { x: L, y: L },
    { x: -L, y: L },
  ];
  const { pts, elements } = polygonToElements(rawPts);
  // Add central convex dispersing scatterer (inward = +1 -> normal points away from center)
  elements.push({
    type: 'arc',
    cx: 0,
    cy: 0,
    r,
    startAngle: 0,
    endAngle: TWO_PI,
    full: true,
    inward: 1,
    isScatterer: true,
  });

  return finalizeTable({
    id: 'sinai',
    name: 'Sinai Billiard',
    regime: 'Strongly Chaotic',
    regimeClass: 'chaotic',
    description: 'Sinai\'s dispersing billiard (Lorentz gas). The central convex obstacle exponentially defocuses nearby rays, making the system ergodic and K-mixing with positive Lyapunov exponent.',
    elements,
    vertices: pts,
    scatterer: { cx: 0, cy: 0, r },
    bounds: { minX: -L - 0.18, maxX: L + 0.18, minY: -L - 0.18, maxY: L + 0.18 },
    defaultLaunch: { x: -0.72, y: -0.35, angle: 0.48 },
    containsPoint: (x, y, tol = 1e-6) =>
      Math.abs(x) <= L + tol && Math.abs(y) <= L + tol && Math.hypot(x, y) >= r - tol,
    params: { scattererRadius: r },
  });
}

/**
 * 6. BUNIMOVICH STADIUM
 */
export function createStadiumTable(straightRatio = 1.6) {
  const ratio = Math.max(0.1, Math.min(3.0, straightRatio));
  const R = 0.68;
  const a = R * ratio; // length of straight section
  const ha = a / 2;

  const elements = [
    // Bottom straight segment: (-ha, -R) -> (ha, -R), inward normal (0, +1)
    { type: 'segment', x1: -ha, y1: -R, x2: ha, y2: -R, nx: 0, ny: 1 },
    // Right semicircle: center (ha, 0), angle -pi/2 to +pi/2, inward = -1
    { type: 'arc', cx: ha, cy: 0, r: R, startAngle: -Math.PI / 2, endAngle: Math.PI / 2, inward: -1 },
    // Top straight segment: (ha, R) -> (-ha, R), inward normal (0, -1)
    { type: 'segment', x1: ha, y1: R, x2: -ha, y2: R, nx: 0, ny: -1 },
    // Left semicircle: center (-ha, 0), angle pi/2 to 3pi/2, inward = -1
    { type: 'arc', cx: -ha, cy: 0, r: R, startAngle: Math.PI / 2, endAngle: (3 * Math.PI) / 2, inward: -1 },
  ];

  return finalizeTable({
    id: 'stadium',
    name: 'Bunimovich Stadium',
    regime: 'Chaotic (Defocusing)',
    regimeClass: 'chaotic',
    description: 'Bunimovich\'s breakthrough (1974): even without any convex dispersing walls, a focusing semicircle separated by straight sections creates full chaos via the defocusing mechanism!',
    elements,
    bounds: { minX: -ha - R - 0.16, maxX: ha + R + 0.16, minY: -R - 0.25, maxY: R + 0.25 },
    defaultLaunch: { x: -0.25 * ha, y: 0.15 * R, angle: 0.55 },
    containsPoint: (x, y, tol = 1e-6) => {
      if (Math.abs(x) <= ha) return Math.abs(y) <= R + tol;
      if (x > ha) return Math.hypot(x - ha, y) <= R + tol;
      return Math.hypot(x + ha, y) <= R + tol;
    },
    params: { straightRatio: ratio, R, a },
  });
}

/**
 * 6b. PARAMETERIZED ELLIPTICAL STADIUM (a, h) — Donnay–Markarian Family
 *
 * Two parallel horizontal straight segments of length 2h at y = ±1, x in [-h, h],
 * joined C^1-smoothly by two half-ellipses of semi-axes (a, 1) centered at (±h, 0).
 * - h = 0 recovers the integrable ellipse x^2/a^2 + y^2 = 1.
 * - a = 1 recovers the Bunimovich circular stadium.
 * - a = sqrt(2) ≈ 1.4142 is the Donnay–Markarian threshold.
 */
export function classifyEllipticalStadium(a, h) {
  const SQRT2 = Math.SQRT2;
  if (h <= 1e-6) {
    return {
      regime: 'Integrable Ellipse (h = 0)',
      regimeClass: 'integrable',
      shortBadge: `a=${a.toFixed(2)}, h=0 · Integrable Ellipse`,
      horizontalOrbit: a < 1 ? 'Elliptic (minor axis)' : a > 1 ? 'Hyperbolic (major axis)' : 'Neutral (circle)',
      inDonnayMarkarianRange: false,
      hasEllipticIsland: false,
    };
  }
  if (Math.abs(a - 1) < 0.015) {
    return {
      regime: 'Bunimovich Chaotic (a = 1)',
      regimeClass: 'chaotic',
      shortBadge: `a=1.00, h=${h.toFixed(2)} · Bunimovich Chaotic`,
      horizontalOrbit: 'Hyperbolic',
      inDonnayMarkarianRange: true,
      hasEllipticIsland: false,
    };
  }
  if (a < 1) {
    const hCrit = (1 - a * a) / a;
    if (h < hCrit) {
      return {
        regime: 'Elliptic Island (Horiz. 2-Bounce)',
        regimeClass: 'mixed',
        shortBadge: `a=${a.toFixed(2)}, h=${h.toFixed(2)} · Elliptic Island (h < ${hCrit.toFixed(2)})`,
        horizontalOrbit: `Elliptic (h < (1−a²)/a = ${hCrit.toFixed(2)})`,
        inDonnayMarkarianRange: false,
        hasEllipticIsland: true,
      };
    }
    return {
      regime: 'Defocusing / Mixed (a < 1)',
      regimeClass: 'mixed',
      shortBadge: `a=${a.toFixed(2)}, h=${h.toFixed(2)} · Horiz. 2-Bounce Hyperbolic`,
      horizontalOrbit: `Hyperbolic (h ≥ ${hCrit.toFixed(2)})`,
      inDonnayMarkarianRange: false,
      hasEllipticIsland: false,
    };
  }
  if (a <= SQRT2 + 1e-4) {
    const hFocus = Math.sqrt(Math.max(0, a * a - 1));
    if (h >= hFocus) {
      return {
        regime: 'Donnay–Markarian Chaotic',
        regimeClass: 'chaotic',
        shortBadge: `a=${a.toFixed(2)}, h=${h.toFixed(2)} · Donnay–Markarian Chaotic`,
        horizontalOrbit: 'Hyperbolic',
        inDonnayMarkarianRange: true,
        hasEllipticIsland: false,
      };
    }
    return {
      regime: 'Near-Ellipse Mixed (1 < a ≤ √2)',
      regimeClass: 'mixed',
      shortBadge: `a=${a.toFixed(2)}, h=${h.toFixed(2)} · Small-h Transition (h < √(a²−1))`,
      horizontalOrbit: 'Hyperbolic',
      inDonnayMarkarianRange: false,
      hasEllipticIsland: true,
    };
  }
  return {
    regime: 'Elliptic Islands (a > √2)',
    regimeClass: 'mixed',
    shortBadge: `a=${a.toFixed(2)}, h=${h.toFixed(2)} · Above √2: Elliptic Islands`,
    horizontalOrbit: 'Hyperbolic (higher-period islands exist)',
    inDonnayMarkarianRange: false,
    hasEllipticIsland: true,
  };
}

export function createEllipticalStadiumTable(aRaw = 1.2, hRaw = 0.6) {
  const a = Math.max(0.5, Math.min(2.2, aRaw));
  const h = Math.max(0.0, Math.min(2.5, hRaw));
  const status = classifyEllipticalStadium(a, h);

  let elements;
  if (h <= 1e-9) {
    // Exact recovery of the integrable ellipse x^2/a^2 + y^2 = 1
    elements = [
      { type: 'ellipse', cx: 0, cy: 0, a, b: 1, full: true },
    ];
  } else {
    elements = [
      // Bottom straight segment: (-h, -1) -> (h, -1), inward normal (0, +1)
      { type: 'segment', x1: -h, y1: -1, x2: h, y2: -1, nx: 0, ny: 1 },
      // Right half-ellipse: centered at (h, 0), semi-axes (a, 1), phi in [-pi/2, pi/2]
      { type: 'ellipse', cx: h, cy: 0, a, b: 1, startAngle: -Math.PI / 2, endAngle: Math.PI / 2, full: false },
      // Top straight segment: (h, 1) -> (-h, 1), inward normal (0, -1)
      { type: 'segment', x1: h, y1: 1, x2: -h, y2: 1, nx: 0, ny: -1 },
      // Left half-ellipse: centered at (-h, 0), semi-axes (a, 1), phi in [pi/2, 3pi/2]
      { type: 'ellipse', cx: -h, cy: 0, a, b: 1, startAngle: Math.PI / 2, endAngle: (3 * Math.PI) / 2, full: false },
    ];
  }

  return finalizeTable({
    id: 'elliptical_stadium',
    name: 'Elliptical Stadium',
    regime: status.regime,
    regimeClass: status.regimeClass,
    description: `Parameterized C¹ elliptical stadium (a = ${a.toFixed(2)}, h = ${h.toFixed(2)}): flat walls of length 2h joined to half-ellipses of semi-axes (a, 1). Horizontal 2-bounce orbit: ${status.horizontalOrbit}. ${h > 1e-6 ? 'Neutral vertical bouncing-ball orbits exist along x ∈ [−h, h]. ' : ''}a = 1 recovers the Bunimovich stadium; a = √2 ≈ 1.414 is the Donnay–Markarian threshold; h = 0 recovers the integrable ellipse.`,
    elements,
    ellipticalStatus: status,
    bounds: { minX: -(h + a) - 0.2, maxX: h + a + 0.2, minY: -1.25, maxY: 1.25 },
    defaultLaunch: { x: 0, y: 0.18, angle: 0.58 },
    containsPoint: (x, y, tol = 1e-6) => {
      if (Math.abs(x) <= h) return Math.abs(y) <= 1 + tol;
      const dx = x > h ? x - h : x + h;
      return (dx * dx) / (a * a) + y * y <= 1 + tol;
    },
    params: { capA: a, halfH: h, a, h },
  });
}

/**
 * 7. BUNIMOVICH MUSHROOM BILLIARD (MIXED PHASE SPACE)
 */
export function createMushroomTable(stemWidthRatio = 0.7) {
  const R = 1.0;
  const wRatio = Math.max(0.2, Math.min(1.6, stemWidthRatio));
  const hw = 0.5 * R * wRatio; // half-width of stem (< R)
  const h = 0.85; // stem height

  // Shift vertically so center of figure is near y = 0? Keeping cap base at y = 0 makes math crystal clear!
  // Let's keep cap base at y = 0, cap in y >= 0, stem in y in [-h, 0].
  const elements = [
    // Right horizontal shelf: (hw, 0) -> (R, 0), inward normal (0, +1)
    { type: 'segment', x1: hw, y1: 0, x2: R, y2: 0, nx: 0, ny: 1 },
    // Top semicircular cap: center (0, 0), radius R, angle 0 to pi, inward = -1
    { type: 'arc', cx: 0, cy: 0, r: R, startAngle: 0, endAngle: Math.PI, inward: -1 },
    // Left horizontal shelf: (-R, 0) -> (-hw, 0), inward normal (0, +1)
    { type: 'segment', x1: -R, y1: 0, x2: -hw, y2: 0, nx: 0, ny: 1 },
    // Left stem wall: (-hw, 0) -> (-hw, -h), inward normal (+1, 0)
    { type: 'segment', x1: -hw, y1: 0, x2: -hw, y2: -h, nx: 1, ny: 0 },
    // Bottom stem wall: (-hw, -h) -> (hw, -h), inward normal (0, +1)
    { type: 'segment', x1: -hw, y1: -h, x2: hw, y2: -h, nx: 0, ny: 1 },
    // Right stem wall: (hw, -h) -> (hw, 0), inward normal (-1, 0)
    { type: 'segment', x1: hw, y1: -h, x2: hw, y2: 0, nx: -1, ny: 0 },
  ];

  return finalizeTable({
    id: 'mushroom',
    name: 'Mushroom Billiard',
    regime: 'Mixed Phase Space',
    regimeClass: 'mixed',
    description: 'Bunimovich\'s Mushroom (2001) cleanly divides phase space into a single integrable island (orbits trapped in the semicircular cap with |r_min| > w/2) and a single chaotic sea (orbits entering the stem)!',
    elements,
    bounds: { minX: -R - 0.2, maxX: R + 0.2, minY: -h - 0.16, maxY: R + 0.16 },
    defaultLaunch: { x: 0.0, y: 0.78, angle: 0.08 }, // trapped integrable orbit by default
    containsPoint: (x, y, tol = 1e-6) => {
      if (y >= -tol && Math.hypot(x, y) <= R + tol) return true;
      if (y <= tol && y >= -h - tol && Math.abs(x) <= hw + tol) return true;
      return false;
    },
    params: { stemWidthRatio: wRatio, R, hw, h },
  });
}

/**
 * 8. TOKARSKY 26-SIDED ILLUMINATION ROOM
 *
 * Built on the exact 45°-45°-90° reflection lattice (slopes 0, ∞, ±1).
 * Light source A = (-4, 0) and Dark point B = (4, 0) (scaled) sit at Type-A lattice points
 * separated by a symmetric 26-sided corridor of mirrored chambers.
 */
export function createTokarskyTable() {
  const scale = 0.22;
  // Exact 26-vertex CCW simple polygon on the 45-45-90 integer lattice
  const latticePts = [
    // Right wing top & bottom alcoves + top corridor -> left wing -> bottom corridor
    [6, 0],
    [6, 2],
    [5, 1],
    [4, 2],
    [3, 1],
    [2, 2],
    [1, 1],
    [0, 2],
    [-1, 1],
    [-2, 2],
    [-3, 1],
    [-4, 2],
    [-5, 1],
    [-6, 2],
    [-6, 0],
    [-6, -2],
    [-5, -1],
    [-4, -2],
    [-2, 0],
    [-1, -1],
    [0, 0],
    [1, -1],
    [2, 0],
    [4, -2],
    [5, -1],
    [6, -2],
  ];

  const rawPts = latticePts.map(([x, y]) => ({ x: x * scale, y: y * scale }));
  const { pts, elements } = polygonToElements(rawPts);
  const lightA = { x: -4 * scale, y: 0 };
  const darkB = { x: 4 * scale, y: 0 };

  return finalizeTable({
    id: 'tokarsky',
    name: 'Tokarsky 26-gon Room',
    regime: 'Illumination Room',
    regimeClass: 'mixed',
    description: 'Inspired by George Tokarsky\'s famous 26-sided unilluminable mirror room (1995) built on the 45°-45°-90° lattice. Launch rays from Light A and watch them explore the chambers while avoiding the dark point B!',
    elements,
    vertices: pts,
    markers: { lightA, darkB },
    bounds: computePolygonBounds(pts, 0.22),
    defaultLaunch: { x: lightA.x, y: lightA.y, angle: 0.42 },
    containsPoint: (x, y, tol = 1e-6) => pointInPolygon(x, y, pts, tol),
    params: { sides: pts.length },
  });
}

/**
 * 9. CUSTOM POLYGON TABLE
 */
export const DEFAULT_CUSTOM_VERTICES = [
  { x: -1.1, y: -0.75 },
  { x: 1.1, y: -0.75 },
  { x: 1.1, y: 0.05 },
  { x: 0.25, y: 0.05 },
  { x: 0.25, y: 0.85 },
  { x: -1.1, y: 0.85 },
];

export function createCustomPolygonTable(vertices = DEFAULT_CUSTOM_VERTICES) {
  const validPts = vertices && vertices.length >= 3 ? vertices : DEFAULT_CUSTOM_VERTICES;
  const { pts, elements } = polygonToElements(validPts);
  // Find a safe interior launch point (average of vertices if inside, else sample triangle fan)
  let lx = 0, ly = 0;
  for (const p of pts) { lx += p.x; ly += p.y; }
  lx /= pts.length;
  ly /= pts.length;
  if (!pointInPolygon(lx, ly, pts, 0)) {
    // Try midpoint near first convex ear
    const a = pts[0], b = pts[1], c = pts[2];
    lx = (a.x + b.x + c.x) / 3;
    ly = (a.y + b.y + c.y) / 3;
  }

  return finalizeTable({
    id: 'custom',
    name: `Custom ${pts.length}-gon`,
    regime: 'Custom Polygon',
    regimeClass: 'mixed',
    description: 'Interactive polygon builder! Drag vertices to reshape the table, click any edge midpoint to add a vertex, or double-click a vertex to remove it.',
    elements,
    vertices: pts,
    draggableVertices: true,
    editablePolygon: true,
    bounds: computePolygonBounds(pts, 0.25),
    defaultLaunch: { x: lx, y: ly, angle: 0.65 },
    containsPoint: (x, y, tol = 1e-6) => pointInPolygon(x, y, pts, tol),
    params: { sides: pts.length },
  });
}

/**
 * Factory helper by table id & parameter value.
 */
export function buildTable(id, param = {}) {
  switch (id) {
    case 'circle':
      return createCircleTable(param.radius ?? 1.0);
    case 'ellipse':
      return createEllipseTable(param.eccentricity ?? 0.72);
    case 'rectangle':
      return createRectangleTable(param.aspect ?? 1.5);
    case 'triangle':
      if (param.vertices) return createTriangleTable(param.vertices);
      return createTriangleTable({ alpha: param.alpha ?? 60, beta: param.beta ?? 55 });
    case 'sinai':
      return createSinaiTable(param.scattererRadius ?? 0.42);
    case 'stadium':
      return createStadiumTable(param.straightRatio ?? 1.6);
    case 'elliptical_stadium':
      return createEllipticalStadiumTable(param.capA ?? param.a ?? 1.2, param.halfH ?? param.h ?? 0.6);
    case 'mushroom':
      return createMushroomTable(param.stemWidthRatio ?? 0.7);
    case 'tokarsky':
      return createTokarskyTable();
    case 'custom':
      return createCustomPolygonTable(param.vertices ?? DEFAULT_CUSTOM_VERTICES);
    default:
      return createCircleTable(1.0);
  }
}

export const TABLE_CATALOG = [
  { id: 'circle', label: 'Circle (Integrable)', paramLabel: 'Radius R', paramKey: 'radius', min: 0.6, max: 1.25, step: 0.05, defaultVal: 1.0 },
  { id: 'ellipse', label: 'Ellipse (Foci & Caustics)', paramLabel: 'Eccentricity e', paramKey: 'eccentricity', min: 0.1, max: 0.9, step: 0.02, defaultVal: 0.72 },
  { id: 'rectangle', label: 'Rectangle / Square', paramLabel: 'Aspect w/h', paramKey: 'aspect', min: 0.7, max: 2.2, step: 0.05, defaultVal: 1.5 },
  { id: 'triangle', label: 'Triangle Explorer', paramLabel: 'Angle α (°)', paramKey: 'alpha', min: 25, max: 120, step: 1, defaultVal: 60 },
  { id: 'sinai', label: 'Sinai Billiard (Chaotic)', paramLabel: 'Scatterer r', paramKey: 'scattererRadius', min: 0.15, max: 0.72, step: 0.02, defaultVal: 0.42 },
  { id: 'stadium', label: 'Bunimovich Stadium', paramLabel: 'Straight a/R', paramKey: 'straightRatio', min: 0.2, max: 2.8, step: 0.1, defaultVal: 1.6 },
  { id: 'elliptical_stadium', label: 'Elliptical Stadium (a, h)', paramLabel: 'Cap a', paramKey: 'capA', min: 0.5, max: 2.2, step: 0.05, defaultVal: 1.2 },
  { id: 'mushroom', label: 'Mushroom (Mixed Phase)', paramLabel: 'Stem Width w/R', paramKey: 'stemWidthRatio', min: 0.25, max: 1.4, step: 0.05, defaultVal: 0.7 },
  { id: 'tokarsky', label: 'Tokarsky 26-gon Room', paramLabel: null },
  { id: 'custom', label: 'Custom Polygon Builder', paramLabel: null },
];
