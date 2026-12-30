/**
 * Dynamical Billiards — Curated Table Library
 *
 * All tables are centered near the origin in world coordinates (~[-1.5, 1.5])
 * and finalized with exact arclengths, inward normals, containment tests, and metadata.
 */

import { finalizeTable, TWO_PI, evalSupercap, evalQuarticOval } from './engine.js';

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
 * 2. ELLIPSE BILLIARD & RATIONAL PONCELET WITNESSES (Paper 7)
 */
export const RATIONAL_PONCELET_PRESETS = [
  {
    id: 'n3_ell',
    label: 'N=3 [ELL]',
    a2: 8 / 5,
    a2Str: '8/5',
    lambda: 8 / 9,
    lambdaStr: '8/9',
    causticType: 'elliptic',
    period: 3,
    congruent: false,
    note: 'Exact N=3 elliptic Poncelet witness on E_{√(8/5)}',
  },
  {
    id: 'n4_ell',
    label: 'N=4 [ELL] (E_√2)',
    a2: 2,
    a2Str: '2',
    lambda: 2 / 3,
    lambdaStr: '2/3',
    causticType: 'elliptic',
    period: 4,
    congruent: false,
    note: 'Unique periodic rational caustic on E_√2!',
  },
  {
    id: 'n6_ell',
    label: 'N=6 [ELL]',
    a2: 4,
    a2Str: '4',
    lambda: 4 / 9,
    lambdaStr: '4/9',
    causticType: 'elliptic',
    period: 6,
    congruent: false,
    note: 'Exact N=6 elliptic Poncelet witness on E_2',
  },
  {
    id: 'n6_hyp',
    label: 'N=6 [HYP]',
    a2: 9 / 5,
    a2Str: '9/5',
    lambda: 9 / 8,
    lambdaStr: '9/8',
    causticType: 'hyperbolic',
    period: 6,
    congruent: false,
    note: 'Exact N=6 hyperbolic Poncelet witness on E_{3/√5}',
  },
  {
    id: 'n8_ell',
    label: 'N=8 [ELL]',
    a2: 8 / 3,
    a2Str: '8/3',
    lambda: 8 / 35,
    lambdaStr: '8/35',
    causticType: 'elliptic',
    period: 8,
    congruent: false,
    note: 'Exact N=8 elliptic Poncelet witness on E_{√(8/3)}',
  },
  {
    id: 'cong_d6',
    label: 'j=1728 D=6',
    a2: 2,
    a2Str: '2',
    lambda: 3 / 2,
    lambdaStr: '3/2',
    causticType: 'hyperbolic',
    period: null,
    congruent: true,
    D: 6,
    dual: '(4/3, 2/3)',
    triangle: '(3, 4, 5)',
    note: 'Hyperbolic midpoint caustic on E_√2, Φ-dual (4/3, 2/3) — Strictly Aperiodic (E_6 infinite order)',
  },
  {
    id: 'cong_d5',
    label: 'j=1728 D=5',
    a2: 2401 / 1681,
    a2Str: '2401/1681',
    lambda: 961 / 1681,
    lambdaStr: '961/1681',
    causticType: 'elliptic',
    period: null,
    congruent: true,
    D: 5,
    triangle: '(3/2, 20/3, 41/6)',
    note: 'Congruent number D=5 elliptic caustic — Strictly Aperiodic (E_5 infinite order)',
  },
];

export function createEllipseTable(eccentricity = 0.72, a = 1.35, exactA2 = null) {
  let effA, effB, effE;
  if (exactA2 && exactA2 > 1) {
    effA = Math.sqrt(exactA2);
    effB = 1.0;
    effE = Math.sqrt(1 - 1 / exactA2);
  } else {
    effE = Math.max(0.05, Math.min(0.95, eccentricity));
    effA = a;
    effB = effA * Math.sqrt(1 - effE * effE);
  }
  const c = Math.sqrt(Math.max(0, effA * effA - effB * effB));
  return finalizeTable({
    id: 'ellipse',
    name: 'Ellipse',
    regime: 'Integrable',
    regimeClass: 'integrable',
    description: 'Integrable billiard (Birkhoff conjecture & Paper 7 Rational Poncelet / Congruent Numbers). Trajectories wrap outside both foci (confocal ellipse caustic) or pass between them (confocal hyperbola caustic). Rays through one focus always reflect through the other!',
    elements: [
      { type: 'ellipse', cx: 0, cy: 0, a: effA, b: effB },
    ],
    bounds: { minX: -effA - 0.18, maxX: effA + 0.18, minY: -Math.max(effB, effA * 0.75) - 0.18, maxY: Math.max(effB, effA * 0.75) + 0.18 },
    foci: [{ x: -c, y: 0 }, { x: c, y: 0 }],
    defaultLaunch: { x: -c, y: 0, angle: 0.72 },
    containsPoint: (x, y, tol = 1e-6) => (x * x) / (effA * effA) + (y * y) / (effB * effB) <= 1 + tol,
    params: { eccentricity: effE, a: effA, b: effB, c, exactA2 },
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

/**
 * 6b. GENERALIZED CONVEX STADIA (E, C_p, Q_p, S_p) — Paper 4
 *
 * Cap families:
 * - 'E'  (S_{2,2}): ((|x|-h)/a)^2 + y^2 = 1   (Elliptical stadium, Donnay-Markarian)
 * - 'Cp' (S_{p,2}): ((|x|-h)/a)^p + y^2 = 1   (C^2-smooth join for p > 2)
 * - 'Qp' (S_{2,p}): ((|x|-h)/a)^2 + |y|^p = 1 (Curved-join)
 * - 'Sp' (S_{p,p}): ((|x|-h)/a)^p + |y|^p = 1 (Superellipse)
 */
export function analyzeGeneralizedStadium(capFamily = 'E', a = 1.2, h = 0.6, p = 2.0) {
  const px = (capFamily === 'Cp' || capFamily === 'Sp') ? p : 2.0;
  const py = (capFamily === 'Qp' || capFamily === 'Sp') ? p : 2.0;
  const L0 = 2 * (h + a); // Horizontal 2-bounce flight length

  let kappa0, kappa0Str, trH0, trH0Str, A0;
  if (Math.abs(py - 2) < 1e-9) {
    // Finite nonzero apex curvature: kappa_0 = 2a / p_x
    kappa0 = (2 * a) / px;
    kappa0Str = kappa0.toFixed(3);
    trH0 = 2 - 2 * kappa0 * L0;
    trH0Str = trH0.toFixed(3);
    if (Math.abs(Math.abs(trH0) - 2) < 1e-6) A0 = 'Parabolic';
    else if (Math.abs(trH0) < 2) A0 = 'Elliptic';
    else A0 = 'Hyperbolic';
  } else if (py > 2) {
    // Flat apex: kappa_0 = 0 -> tr H_0 = +2 (Parabolic)
    kappa0 = 0;
    kappa0Str = '0 (flat)';
    trH0 = 2;
    trH0Str = '2.000';
    A0 = 'Parabolic';
  } else {
    // Sharp apex (1 < py < 2): kappa_0 = +infinity -> Hyperbolic
    kappa0 = Infinity;
    kappa0Str = '∞';
    trH0 = -Infinity;
    trH0Str = '−∞';
    A0 = 'Hyperbolic';
  }

  // Paper 4 ray-admissible pantographic threshold dichotomy for C_p (p > 2)
  let pantographicNote = null;
  let aCritAdm = null;
  if (capFamily === 'Cp' && p > 2 + 1e-6) {
    if (p <= 3 + 1e-9) {
      aCritAdm = 0;
      pantographicNote = 'p ≤ 3: a_crit^adm(C_p) = 0 (pantographic regime accessible for all a > 0)';
    } else {
      const a4 = 2 * Math.pow(3, 0.75); // ~4.559014 at p = 4
      aCritAdm = Math.abs(p - 4) < 0.05 ? a4 : 1; // strictly positive for p > 3
      pantographicNote = Math.abs(p - 4) < 0.05
        ? `p = 4 > 3: a_crit^adm(C_4) = 2·3^(3/4) ≈ ${a4.toFixed(3)} (${a > a4 ? 'above' : 'below'} threshold)`
        : `p > 3: a_crit^adm(C_p) > 0 (e.g. 2·3^(3/4) ≈ ${a4.toFixed(3)} at p = 4)`;
    }
  }

  return {
    capFamily,
    px,
    py,
    kappa0,
    kappa0Str,
    trH0,
    trH0Str,
    A0,
    aCritAdm,
    pantographicNote,
  };
}

export function createEllipticalStadiumTable(aRaw = 1.2, hRaw = 0.6, capFamily = 'E', pRaw = 2.0) {
  const fam = ['E', 'Cp', 'Qp', 'Sp'].includes(capFamily) ? capFamily : 'E';
  const aMax = fam === 'Cp' ? 5.0 : 2.2;
  const a = Math.max(0.5, Math.min(aMax, aRaw));
  const h = Math.max(0.0, Math.min(2.5, hRaw));
  const p = fam === 'E' ? 2.0 : Math.max(1.2, Math.min(5.0, pRaw));
  const px = (fam === 'Cp' || fam === 'Sp') ? p : 2.0;
  const py = (fam === 'Qp' || fam === 'Sp') ? p : 2.0;

  const stability = analyzeGeneralizedStadium(fam, a, h, p);
  const status = fam === 'E'
    ? classifyEllipticalStadium(a, h)
    : {
        regime: `${fam}(p=${p.toFixed(1)}) · ${stability.A0} H₀`,
        regimeClass: stability.A0 === 'Hyperbolic' ? 'chaotic' : 'mixed',
        shortBadge: `${fam}(a=${a.toFixed(2)}, h=${h.toFixed(2)}, p=${p.toFixed(1)}) · κ₀=${stability.kappa0Str} · ${stability.A0}`,
        horizontalOrbit: `${stability.A0} (tr H₀ = ${stability.trH0Str})`,
        inDonnayMarkarianRange: false,
        hasEllipticIsland: stability.A0 === 'Elliptic',
      };

  let elements;
  if (fam === 'E' || (Math.abs(px - 2) < 1e-9 && Math.abs(py - 2) < 1e-9)) {
    if (h <= 1e-9) {
      elements = [
        { type: 'ellipse', cx: 0, cy: 0, a, b: 1, full: true },
      ];
    } else {
      elements = [
        { type: 'segment', x1: -h, y1: -1, x2: h, y2: -1, nx: 0, ny: 1 },
        { type: 'ellipse', cx: h, cy: 0, a, b: 1, startAngle: -Math.PI / 2, endAngle: Math.PI / 2, full: false },
        { type: 'segment', x1: h, y1: 1, x2: -h, y2: 1, nx: 0, ny: -1 },
        { type: 'ellipse', cx: -h, cy: 0, a, b: 1, startAngle: Math.PI / 2, endAngle: (3 * Math.PI) / 2, full: false },
      ];
    }
  } else {
    if (h <= 1e-9) {
      elements = [
        { type: 'supercap', cx: 0, cy: 0, a, b: 1, px, py, side: 'full', full: true, startAngle: 0, endAngle: TWO_PI },
      ];
    } else {
      elements = [
        { type: 'segment', x1: -h, y1: -1, x2: h, y2: -1, nx: 0, ny: 1 },
        { type: 'supercap', cx: h, cy: 0, a, b: 1, px, py, side: 'right', full: false, startAngle: -Math.PI / 2, endAngle: Math.PI / 2 },
        { type: 'segment', x1: h, y1: 1, x2: -h, y2: 1, nx: 0, ny: -1 },
        { type: 'supercap', cx: -h, cy: 0, a, b: 1, px, py, side: 'left', full: false, startAngle: Math.PI / 2, endAngle: (3 * Math.PI) / 2 },
      ];
    }
  }

  const famNames = {
    E: 'Elliptical E(a,h)',
    Cp: `C²-Smooth C_${p.toFixed(1)}(a,h)`,
    Qp: `Curved-Join Q_${p.toFixed(1)}(a,h)`,
    Sp: `Superellipse S_${p.toFixed(1)}(a,h)`,
  };

  return finalizeTable({
    id: 'elliptical_stadium',
    name: `Generalized Stadium — ${famNames[fam]}`,
    regime: status.regime,
    regimeClass: status.regimeClass,
    description: `Paper 4 Generalized Convex Stadium ${famNames[fam]} (a = ${a.toFixed(2)}, h = ${h.toFixed(2)}): apex curvature κ₀ = ${stability.kappa0Str}, horizontal 2-bounce orbit ${stability.A0} (tr H₀ = ${stability.trH0Str}).${stability.pantographicNote ? ' ' + stability.pantographicNote + '.' : ''}`,
    elements,
    ellipticalStatus: status,
    stadiumStability: stability,
    bounds: { minX: -(h + a) - 0.2, maxX: h + a + 0.2, minY: -1.25, maxY: 1.25 },
    defaultLaunch: { x: 0, y: 0.18, angle: 0.58 },
    containsPoint: (x, y, tol = 1e-6) => {
      if (Math.abs(x) <= h) return Math.abs(y) <= 1 + tol;
      const cx = x > h ? h : -h;
      if (fam === 'E') {
        const dx = x - cx;
        return (dx * dx) / (a * a) + y * y <= 1 + tol;
      }
      return evalSupercap({ cx, cy: 0, a, b: 1, px, py }, x, y).F <= tol;
    },
    params: { capA: a, halfH: h, a, h, capFamily: fam, capP: p, px, py },
  });
}

/**
 * 6c. SMOOTH QUARTIC OVALS E_gamma(a) & Q_{alpha,1,0}(a) — Papers 5 & 6
 */
export const E2_DIAGONAL_W0 = (Math.sqrt(3) - 1) / 2; // ~0.3660254

export function createQuarticOvalTable({ family = 'cross', gamma = 2.0, alpha = 0.5, a = 1.0 } = {}) {
  const fam = family === 'stadium' ? 'stadium' : 'cross';
  const effA = Math.max(0.5, Math.min(2.0, a));
  const effGamma = Math.max(-0.9, Math.min(2.9, gamma));
  const effAlpha = Math.max(0.05, Math.min(1.0, alpha));

  const ovalEl = {
    type: 'quartic_oval',
    family: fam,
    gamma: effGamma,
    alpha: effAlpha,
    a: effA,
  };

  const isE2 = fam === 'cross' && Math.abs(effGamma - 2.0) < 0.03 && Math.abs(effA - 1.0) < 0.03;
  const maxR = fam === 'cross' && effGamma < 0
    ? Math.sqrt(2 / (1 + Math.sqrt(Math.max(0.05, 1 + effGamma))))
    : 1.0;

  return finalizeTable({
    id: 'quartic_oval',
    name: fam === 'cross' ? `Quartic Oval E_${effGamma.toFixed(2)}(${effA.toFixed(2)})` : `Smoothed Stadium Q_${effAlpha.toFixed(2)}(${effA.toFixed(2)})`,
    regime: isE2 ? 'Certified Horseshoe + KAM Island' : 'Smooth Quartic Oval',
    regimeClass: isE2 ? 'chaotic' : 'mixed',
    description: fam === 'cross'
      ? `Paper 5/6 Smooth Quartic Oval E_γ(a): (x/a)² + y² + γ(x/a)²y² = 1 (strictly convex for γ ∈ (−1, 3)). At E₂(1), a certified uniformly hyperbolic K₄ polar-cap horseshoe (h_top ≥ ln 1.897, λ ≥ ln(5/4)) coexists with a Moser-stable diagonal 2-bounce KAM island at (±√w₀, ±√w₀), w₀ = (√3−1)/2!`
      : `Paper 5 Smoothed-Stadium Quartic Q_{α,1,0}(a): α(x/a)² + (1−α)(x/a)⁴ + y² = 1 (α ∈ [0.05, 1]). Smoothly deforms an ellipse (α = 1) into a flat-sided stadium-like quartic oval.`,
    elements: [ovalEl],
    isE2,
    bounds: {
      minX: -effA * maxR - 0.18,
      maxX: effA * maxR + 0.18,
      minY: -maxR - 0.18,
      maxY: maxR + 0.18,
    },
    defaultLaunch: { x: 0.03, y: -0.02, angle: 1.51 },
    containsPoint: (x, y, tol = 1e-6) => evalQuarticOval(ovalEl, x, y).F <= tol,
    params: { quarticFamily: fam, quarticGamma: effGamma, quarticAlpha: effAlpha, quarticA: effA, a: effA, gamma: effGamma, alpha: effAlpha },
  });
}

/**
 * 6d. 45° GRID-POLYGON BILLIARDS (MULTI-HOLE) — Paper 2
 */
export function countGridPolygonLoops(cells) {
  const cellSet = new Set(cells.map(([x, y]) => `${x},${y}`));
  const hasCell = (x, y) => cellSet.has(`${x},${y}`);

  // Extract all unit boundary panes in doubled integer coordinates (X=2x, Y=2y)
  const panes = [];
  const paneMap = new Map();
  const addPane = (x1, y1, x2, y2, nx, ny) => {
    const mx2 = x1 + x2; // 2 * midpoint_x
    const my2 = y1 + y2; // 2 * midpoint_y
    const key = `${mx2},${my2}`;
    const idx = panes.length;
    const p = { idx, key, x1, y1, x2, y2, mx: mx2 * 0.5, my: my2 * 0.5, mx2, my2, nx, ny };
    panes.push(p);
    paneMap.set(key, p);
  };

  for (const [gx, gy] of cells) {
    if (!hasCell(gx, gy - 1)) addPane(gx, gy, gx + 1, gy, 0, 1);
    if (!hasCell(gx + 1, gy)) addPane(gx + 1, gy, gx + 1, gy + 1, -1, 0);
    if (!hasCell(gx, gy + 1)) addPane(gx + 1, gy + 1, gx, gy + 1, 0, -1);
    if (!hasCell(gx - 1, gy)) addPane(gx, gy + 1, gx, gy, 1, 0);
  }

  const visited = new Set();
  const loops = [];

  for (const startPane of panes) {
    if (visited.has(startPane.key)) continue;
    // Pick one of the two inward 45° directions (dx, dy) in {±1}^2 with dx*nx + dy*ny > 0
    let dx, dy;
    if (startPane.nx === 0) {
      dx = 1;
      dy = startPane.ny;
    } else {
      dx = startPane.nx;
      dy = 1;
    }

    let X = startPane.mx2;
    let Y = startPane.my2;
    const startState = `${X},${Y},${dx},${dy}`;
    const loopPanes = [startPane];
    visited.add(startPane.key);

    const maxSteps = panes.length * 20 + 100;
    for (let step = 0; step < maxSteps; step++) {
      // Advance by 1 in doubled coords (= 0.5 in unit grid) to next edge midpoint
      X += dx;
      Y += dy;

      // Determine whether this edge is vertical (X even, Y odd) or horizontal (X odd, Y even)
      let hitWall = false;
      if ((X & 1) === 0) {
        // Vertical edge at x = X/2, y in [(Y-1)/2, (Y+1)/2]
        const gxNext = dx > 0 ? X / 2 : X / 2 - 1;
        const gyNext = (Y - 1) / 2;
        if (!hasCell(gxNext, gyNext)) {
          hitWall = true;
          dx = -dx;
        }
      } else {
        // Horizontal edge at y = Y/2, x in [(X-1)/2, (X+1)/2]
        const gxNext = (X - 1) / 2;
        const gyNext = dy > 0 ? Y / 2 : Y / 2 - 1;
        if (!hasCell(gxNext, gyNext)) {
          hitWall = true;
          dy = -dy;
        }
      }

      if (hitWall) {
        const key = `${X},${Y}`;
        const p = paneMap.get(key);
        if (p) {
          visited.add(key);
          loopPanes.push(p);
        }
        if (`${X},${Y},${dx},${dy}` === startState) {
          break;
        }
      }
    }

    loops.push({
      startPane,
      bounces: Math.max(1, loopPanes.length - 1),
      launchAngle: Math.atan2(
        startPane.nx === 0 ? startPane.ny : 1,
        startPane.nx === 0 ? 1 : startPane.nx
      ),
    });
  }

  return {
    area: cells.length,
    perimeter: panes.length,
    loopCount: loops.length,
    loops,
    panes,
  };
}

function buildGridLoopsPolygons(cells) {
  const cellSet = new Set(cells.map(([x, y]) => `${x},${y}`));
  const hasCell = (x, y) => cellSet.has(`${x},${y}`);
  // Collect directed unit boundary edges (interior on left)
  const edgesByStart = new Map();
  const addEdge = (x1, y1, x2, y2) => {
    const k = `${x1},${y1}`;
    if (!edgesByStart.has(k)) edgesByStart.set(k, []);
    edgesByStart.get(k).push({ x1, y1, x2, y2, used: false });
  };
  for (const [gx, gy] of cells) {
    if (!hasCell(gx, gy - 1)) addEdge(gx, gy, gx + 1, gy);
    if (!hasCell(gx + 1, gy)) addEdge(gx + 1, gy, gx + 1, gy + 1);
    if (!hasCell(gx, gy + 1)) addEdge(gx + 1, gy + 1, gx, gy + 1);
    if (!hasCell(gx - 1, gy)) addEdge(gx, gy + 1, gx, gy);
  }
  const contours = [];
  for (const list of edgesByStart.values()) {
    for (const e of list) {
      if (e.used) continue;
      const poly = [];
      let curr = e;
      while (curr && !curr.used) {
        curr.used = true;
        poly.push({ x: curr.x1, y: curr.y1 });
        const nextList = edgesByStart.get(`${curr.x2},${curr.y2}`) || [];
        curr = nextList.find(ne => !ne.used) || null;
      }
      if (poly.length >= 3) contours.push(poly);
    }
  }
  return contours;
}

export const GRID_POLYGON_PRESETS = {
  h1: {
    id: 'h1',
    label: 'Single Hole (h=1)',
    holes: 1,
    width: 3,
    height: 3,
    holeCoords: [[1, 1]],
  },
  h2: {
    id: 'h2',
    label: '2-Hole Chain (h=2)',
    holes: 2,
    width: 5,
    height: 3,
    holeCoords: [[1, 1], [3, 1]],
  },
  h3: {
    id: 'h3',
    label: '3-Hole Extremal Chain (h=3)',
    holes: 3,
    width: 7,
    height: 3,
    holeCoords: [[1, 1], [3, 1], [5, 1]],
  },
};

export function createGridPolygonTable(presetId = 'h1') {
  const preset = GRID_POLYGON_PRESETS[presetId] || GRID_POLYGON_PRESETS.h1;
  const holeSet = new Set(preset.holeCoords.map(([x, y]) => `${x},${y}`));
  const cells = [];
  for (let gx = 0; gx < preset.width; gx++) {
    for (let gy = 0; gy < preset.height; gy++) {
      if (!holeSet.has(`${gx},${gy}`)) cells.push([gx, gy]);
    }
  }

  const analysis = countGridPolygonLoops(cells);
  const contours = buildGridLoopsPolygons(cells);

  // Center & scale into world coordinates ~[-1.3, 1.3]
  const scale = 2.4 / Math.max(preset.width, preset.height);
  const cx = preset.width * 0.5;
  const cy = preset.height * 0.5;
  const toWorld = (gx, gy) => ({ x: (gx - cx) * scale, y: (gy - cy) * scale });

  // Build segment elements from all contours (outer CCW, holes CW -> left normal always points into table!)
  const elements = [];
  const worldContours = contours.map(poly => poly.map(p => toWorld(p.x, p.y)));
  for (const wPoly of worldContours) {
    for (let i = 0; i < wPoly.length; i++) {
      const a = wPoly[i];
      const b = wPoly[(i + 1) % wPoly.length];
      elements.push({ type: 'segment', x1: a.x, y1: a.y, x2: b.x, y2: b.y });
    }
  }

  const worldLoops = analysis.loops.map(lp => {
    const wp = toWorld(lp.startPane.mx, lp.startPane.my);
    return {
      x: wp.x + 1e-4 * lp.startPane.nx * scale,
      y: wp.y + 1e-4 * lp.startPane.ny * scale,
      angle: lp.launchAngle,
      bounces: lp.bounces,
    };
  });

  const cellSet = new Set(cells.map(([x, y]) => `${x},${y}`));
  const hw = preset.width * 0.5 * scale;
  const hh = preset.height * 0.5 * scale;

  return finalizeTable({
    id: 'grid_polygon',
    name: `45° Grid-Polygon — ${preset.label}`,
    regime: `c(P) = ${analysis.loopCount} Closed 45° Loops`,
    regimeClass: 'integrable',
    description: `Paper 2 45° Grid-Polygon (${preset.label}): Area A = ${analysis.area}, Holes h = ${preset.holes}, Perimeter L = ${analysis.perimeter}, Exact 45° Closed Loop Count c(P) = ${analysis.loopCount}. Universal bounds: L = ${analysis.perimeter} ≥ 4c = ${4 * analysis.loopCount}, A = ${analysis.area} ≥ 3c − 2 = ${3 * analysis.loopCount - 2}.`,
    elements,
    gridContours: worldContours,
    gridInfo: {
      presetId: preset.id,
      label: preset.label,
      area: analysis.area,
      holes: preset.holes,
      perimeter: analysis.perimeter,
      loopCount: analysis.loopCount,
      loops: worldLoops,
      width: preset.width,
      height: preset.height,
      scale,
      cx,
      cy,
      cells,
      holeCoords: preset.holeCoords,
    },
    enforce45Deg: true,
    bounds: { minX: -hw - 0.18, maxX: hw + 0.18, minY: -hh - 0.18, maxY: hh + 0.18 },
    defaultLaunch: worldLoops[0] || { x: 0, y: 0, angle: Math.PI / 4 },
    containsPoint: (x, y, tol = 1e-6) => {
      const gx = x / scale + cx;
      const gy = y / scale + cy;
      if (gx < -tol || gx > preset.width + tol || gy < -tol || gy > preset.height + tol) return false;
      const ix = Math.max(0, Math.min(preset.width - 1, Math.floor(gx)));
      const iy = Math.max(0, Math.min(preset.height - 1, Math.floor(gy)));
      return cellSet.has(`${ix},${iy}`);
    },
    params: { gridPreset: preset.id },
  });
}

/**
 * 6e. TORIC REFRACTION BILLIARD (SPLIT-INDEX PERIODIC TORUS) — Paper 1
 *
 * Periodic square torus [-0.5, 0.5]^2 / Z^2 with two refractive-index media:
 * - n1 = 1.0, n2 = nRatio in [0.5, 2.5].
 * - interfaceType === 'vertical': left half x < 0 has n1, right half x > 0 has n2.
 * - interfaceType === 'diagonal': diagonal slab 0 < (y - x) mod 1 < 0.5 has n2, else n1.
 */
export function createToricRefractionTable({ nRatio = 1.6, interfaceType = 'vertical' } = {}) {
  const n1 = 1.0;
  const n2 = Math.max(0.5, Math.min(2.5, nRatio));
  const iface = interfaceType === 'diagonal' ? 'diagonal' : 'vertical';
  const H = 0.5;

  const wrapCoord = (v) => {
    let r = ((v + 0.5) % 1 + 1) % 1 - 0.5;
    return r;
  };

  const refractiveIndexAt = (x, y) => {
    const wx = wrapCoord(x);
    const wy = wrapCoord(y);
    if (iface === 'diagonal') {
      const d = ((wy - wx) % 1 + 1) % 1;
      return d < 0.5 ? n2 : n1;
    }
    return wx >= 0 ? n2 : n1;
  };

  const elements = [
    // Periodic boundary portals of [-0.5, 0.5]^2
    { type: 'segment', x1: -H, y1: -H, x2: H, y2: -H, nx: 0, ny: 1, role: 'portal', wrapDx: 0, wrapDy: 1, dwx: 0, dwy: -1 },
    { type: 'segment', x1: H, y1: -H, x2: H, y2: H, nx: -1, ny: 0, role: 'portal', wrapDx: -1, wrapDy: 0, dwx: 1, dwy: 0 },
    { type: 'segment', x1: H, y1: H, x2: -H, y2: H, nx: 0, ny: -1, role: 'portal', wrapDx: 0, wrapDy: -1, dwx: 0, dwy: 1 },
    { type: 'segment', x1: -H, y1: H, x2: -H, y2: -H, nx: 1, ny: 0, role: 'portal', wrapDx: 1, wrapDy: 0, dwx: -1, dwy: 0 },
  ];

  if (iface === 'vertical') {
    elements.push({
      type: 'segment',
      x1: 0,
      y1: -H,
      x2: 0,
      y2: H,
      nx: -1,
      ny: 0,
      role: 'interface',
      twoSided: true,
    });
  } else {
    // Diagonal interfaces: y = x, y = x + 0.5, y = x - 0.5 inside [-0.5, 0.5]^2
    const invS2 = Math.SQRT1_2;
    elements.push(
      { type: 'segment', x1: -H, y1: -H, x2: H, y2: H, nx: -invS2, ny: invS2, role: 'interface', twoSided: true },
      { type: 'segment', x1: -H, y1: 0, x2: 0, y2: H, nx: -invS2, ny: invS2, role: 'interface', twoSided: true },
      { type: 'segment', x1: 0, y1: -H, x2: H, y2: 0, nx: -invS2, ny: invS2, role: 'interface', twoSided: true }
    );
  }

  const ratioMin = Math.min(n1, n2) / Math.max(n1, n2);
  const criticalAngleDeg = (Math.asin(Math.min(1, ratioMin)) * 180) / Math.PI;

  return finalizeTable({
    id: 'toric_refraction',
    name: `Toric Refraction (n₂/n₁ = ${n2.toFixed(2)})`,
    regime: 'Snell Torus',
    regimeClass: 'mixed',
    description: `Paper 1 Split-Index Periodic Torus [0,1]²/ℤ² (${iface === 'vertical' ? 'vertical strip' : 'diagonal slab'}, n₂/n₁ = ${n2.toFixed(2)}). Rays obey exact Snell's Law (n_in sin θ_i = n_out sin θ_t), Total Internal Reflection above θ_c = ${criticalAngleDeg.toFixed(1)}°, and periodic torus wraparound tracking winding numbers (w_x, w_y).`,
    elements,
    toricRefraction: true,
    refractiveIndexAt,
    toricInfo: { n1, n2, nRatio: n2, interfaceType: iface, criticalAngleDeg },
    bounds: { minX: -H - 0.14, maxX: H + 0.14, minY: -H - 0.14, maxY: H + 0.14 },
    defaultLaunch: { x: -0.26, y: -0.18, angle: 0.48 },
    containsPoint: (x, y, tol = 1e-6) => Math.abs(x) <= H + tol && Math.abs(y) <= H + tol,
    params: { nRatio: n2, interfaceType: iface },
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
      return createEllipseTable(param.eccentricity ?? 0.72, 1.35, param.exactA2 ?? null);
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
      return createEllipticalStadiumTable(
        param.capA ?? param.a ?? 1.2,
        param.halfH ?? param.h ?? 0.6,
        param.capFamily ?? 'E',
        param.capP ?? param.p ?? 2.0
      );
    case 'quartic_oval':
      return createQuarticOvalTable({
        family: param.quarticFamily ?? param.family ?? 'cross',
        gamma: param.quarticGamma ?? param.gamma ?? 2.0,
        alpha: param.quarticAlpha ?? param.alpha ?? 0.5,
        a: param.quarticA ?? param.a ?? 1.0,
      });
    case 'grid_polygon':
      return createGridPolygonTable(param.gridPreset ?? 'h1');
    case 'toric_refraction':
      return createToricRefractionTable({
        nRatio: param.nRatio ?? 1.6,
        interfaceType: param.interfaceType ?? 'vertical',
      });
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
  { id: 'ellipse', label: 'Ellipse (Foci & Poncelet)', paramLabel: 'Eccentricity e', paramKey: 'eccentricity', min: 0.1, max: 0.9, step: 0.02, defaultVal: 0.72 },
  { id: 'rectangle', label: 'Rectangle / Square', paramLabel: 'Aspect w/h', paramKey: 'aspect', min: 0.7, max: 2.2, step: 0.05, defaultVal: 1.5 },
  { id: 'triangle', label: 'Triangle Explorer', paramLabel: 'Angle α (°)', paramKey: 'alpha', min: 25, max: 120, step: 1, defaultVal: 60 },
  { id: 'sinai', label: 'Sinai Billiard (Chaotic)', paramLabel: 'Scatterer r', paramKey: 'scattererRadius', min: 0.15, max: 0.72, step: 0.02, defaultVal: 0.42 },
  { id: 'stadium', label: 'Bunimovich Stadium', paramLabel: 'Straight a/R', paramKey: 'straightRatio', min: 0.2, max: 2.8, step: 0.1, defaultVal: 1.6 },
  { id: 'elliptical_stadium', label: 'Generalized Stadium (C_p, Q_p, S_p)', paramLabel: 'Cap a', paramKey: 'capA', min: 0.5, max: 2.2, step: 0.05, defaultVal: 1.2 },
  { id: 'quartic_oval', label: 'Quartic Oval E_γ(a)', paramLabel: 'Cross γ', paramKey: 'quarticGamma', min: -0.9, max: 2.9, step: 0.05, defaultVal: 2.0 },
  { id: 'grid_polygon', label: '45° Grid-Polygon (Multi-Hole)', paramLabel: null },
  { id: 'toric_refraction', label: 'Toric Refraction (Snell Torus)', paramLabel: 'Index n₂/n₁', paramKey: 'nRatio', min: 0.5, max: 2.5, step: 0.05, defaultVal: 1.6 },
  { id: 'mushroom', label: 'Mushroom (Mixed Phase)', paramLabel: 'Stem Width w/R', paramKey: 'stemWidthRatio', min: 0.25, max: 1.4, step: 0.05, defaultVal: 0.7 },
  { id: 'tokarsky', label: 'Tokarsky 26-gon Room', paramLabel: null },
  { id: 'custom', label: 'Custom Polygon Builder', paramLabel: null },
];
