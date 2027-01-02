/**
 * DOM-STENDHAL — Greedy Spiral Chess-Piece / Leaper Placement Engine
 * UMD module: works in browser (<script>) via window.StendhalEngine and in Node.js via require('./engine.js').
 *
 * Spiral indexing (OEIS A274641 / A308884 / A308885 / A392177):
 *   0=(0,0), 1=(1,0), 2=(1,1), 3=(0,1), 4=(-1,1), 5=(-1,0), 6=(-1,-1), 7=(0,-1), 8=(1,-1), 9=(2,-1), ...
 * Shell k (k >= 1) contains 8k cells: indices [(2k-1)^2, (2k+1)^2 - 1]. Shell 0 is index 0.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.StendhalEngine = factory();
  }
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // All 11 Karlsson leapers
  const LEAPERS = {
    knight:   { id: 'knight',   name: 'Knight',   a: 2, b: 1, symbol: '♘' },
    fers:     { id: 'fers',     name: 'Fers',     a: 1, b: 1, symbol: '❖' },
    vazir:    { id: 'vazir',    name: 'Vazir',    a: 1, b: 0, symbol: '✚' },
    camel:    { id: 'camel',    name: 'Camel',    a: 3, b: 1, symbol: '⛃' },
    zebra:    { id: 'zebra',    name: 'Zebra',    a: 3, b: 2, symbol: '⛂' },
    antelope: { id: 'antelope', name: 'Antelope', a: 4, b: 3, symbol: '◈' },
    eland:    { id: 'eland',    name: 'Eland',    a: 5, b: 3, symbol: '✦' },
    satrap:   { id: 'satrap',   name: 'Satrap',   a: 2, b: 0, symbol: '✛' },
    aspbad:   { id: 'aspbad',   name: 'Aspbad',   a: 2, b: 2, symbol: '✧' },
    spehbed:  { id: 'spehbed',  name: 'Spehbed',  a: 3, b: 0, symbol: '✢' },
    marzban:  { id: 'marzban',  name: 'Marzban',  a: 3, b: 3, symbol: '✴' },
  };

  const LEAPER_LIST = Object.values(LEAPERS);

  /**
   * Generate all distinct (dx, dy) offsets for an (a, b)-leaper.
   */
  function getLeaperMoves(a, b) {
    a = Math.abs(Math.trunc(a));
    b = Math.abs(Math.trunc(b));
    if (a === 0 && b === 0) return [];
    const seen = new Set();
    const moves = [];
    const candidates = [
      [ a,  b], [ a, -b], [-a,  b], [-a, -b],
      [ b,  a], [ b, -a], [-b,  a], [-b, -a],
    ];
    for (let i = 0; i < candidates.length; i++) {
      const dx = candidates[i][0];
      const dy = candidates[i][1];
      const key = dx + ',' + dy;
      if (!seen.has(key)) {
        seen.add(key);
        moves.push([dx, dy]);
      }
    }
    return moves;
  }

  /**
   * Convert spiral index n >= 0 to [x, y].
   * Exact OEIS square spiral: 0=(0,0), 1=(1,0), 2=(1,1), 3=(0,1), ...
   */
  function spiralToXY(n) {
    if (n <= 0) return [0, 0];
    let m = Math.floor(Math.sqrt(n));
    if ((m & 1) === 0) m--;
    while ((m + 2) * (m + 2) <= n) m += 2;
    while (m * m > n) m -= 2;
    const k = (m + 1) >> 1;
    const L = k << 1;
    const offset = n - m * m;
    if (offset < L) {
      return [k, -(k - 1) + offset];
    } else if (offset < 2 * L) {
      return [(k - 1) - (offset - L), k];
    } else if (offset < 3 * L) {
      return [-k, (k - 1) - (offset - 2 * L)];
    } else {
      return [-(k - 1) + (offset - 3 * L), -k];
    }
  }

  /**
   * Convert [x, y] to spiral index n >= 0.
   */
  function xyToSpiral(x, y) {
    if (x === 0 && y === 0) return 0;
    const ax = x < 0 ? -x : x;
    const ay = y < 0 ? -y : y;
    const k = ax > ay ? ax : ay;
    const m = (k << 1) - 1;
    const base = m * m;
    const L = k << 1;
    if (x === k && y > -k) {
      return base + (y + k - 1);
    } else if (y === k) {
      return base + L + (k - 1 - x);
    } else if (x === -k) {
      return base + 2 * L + (k - 1 - y);
    } else {
      return base + 3 * L + (x + k - 1);
    }
  }

  /**
   * Return shell index k = max(|x|, |y|) for spiral index n.
   */
  function spiralToShell(n) {
    if (n <= 0) return 0;
    let m = Math.floor(Math.sqrt(n));
    if ((m & 1) === 0) m--;
    while ((m + 2) * (m + 2) <= n) m += 2;
    while (m * m > n) m -= 2;
    return (m + 1) >> 1;
  }

  /**
   * Number of cells in shells 0..k inclusive on Z^2: (2k + 1)^2.
   */
  function cellsUpToShell(k) {
    const s = (k << 1) + 1;
    return s * s;
  }

  /**
   * First-quadrant boustrophedon square spiral (OEIS A319290 / A392181 / A393433) on N^2.
   * 0=(0,0), 1=(1,0), 2=(1,1), 3=(0,1), 4=(0,2), 5=(1,2), 6=(2,2), 7=(2,1), 8=(2,0), ...
   * Shell k = max(x, y) has 2k + 1 cells; shells 0..k have (k + 1)^2 cells.
   */
  function fqToXY(n) {
    if (n <= 0) return [0, 0];
    let k = Math.floor(Math.sqrt(n));
    while ((k + 1) * (k + 1) <= n) k++;
    while (k * k > n) k--;
    const r = n - k * k;
    if ((k & 1) === 1) {
      return r <= k ? [k, r] : [2 * k - r, k];
    } else {
      return r <= k ? [r, k] : [k, 2 * k - r];
    }
  }

  function xyToFq(x, y) {
    if (x < 0 || y < 0) return -1;
    if (x === 0 && y === 0) return 0;
    const k = x > y ? x : y;
    const base = k * k;
    if ((k & 1) === 1) {
      return x === k ? base + y : base + 2 * k - x;
    } else {
      return y === k ? base + x : base + 2 * k - y;
    }
  }

  function fqToShell(n) {
    if (n <= 0) return 0;
    let k = Math.floor(Math.sqrt(n));
    while ((k + 1) * (k + 1) <= n) k++;
    while (k * k > n) k--;
    return k;
  }

  function fqCellsUpToShell(k) {
    const s = k + 1;
    return s * s;
  }

  function createFqWalker() {
    return { n: 0, x: 0, y: 0, k: 0, r: 0 };
  }

  /**
   * First-quadrant Cantor antidiagonal enumerations on N^2 (d = x + y = 0, 1, 2, ...).
   * Antidiagonal d has d + 1 cells; shells 0..d inclusive have (d + 1)(d + 2)/2 cells.
   *
   * 1. quad_diag_oneway: fixed direction on each antidiagonal (x = d down to 0, y = 0..d):
   *    0=(0,0), 1=(1,0), 2=(0,1), 3=(2,0), 4=(1,1), 5=(0,2), 6=(3,0), ...
   * 2. quad_diag_zigzag: boustrophedon alternating direction on each antidiagonal:
   *    even d: x = 0..d; odd d: x = d..0
   *    0=(0,0), 1=(1,0), 2=(0,1), 3=(0,2), 4=(1,1), 5=(2,0), 6=(3,0), 7=(2,1), 8=(1,2), 9=(0,3), ...
   */
  function diagCellsUpToShell(d) {
    if (d < 0) return 0;
    return ((d + 1) * (d + 2)) / 2;
  }

  function diagToShell(n) {
    if (n <= 0) return 0;
    let d = Math.floor((-1 + Math.sqrt(1 + 8 * n)) / 2);
    while (((d + 1) * (d + 2)) / 2 <= n) d++;
    while ((d * (d + 1)) / 2 > n) d--;
    return d;
  }

  function diagOneWayToXY(n) {
    if (n <= 0) return [0, 0];
    const d = diagToShell(n);
    const off = n - (d * (d + 1)) / 2;
    return [d - off, off];
  }

  function xyToDiagOneWay(x, y) {
    if (x < 0 || y < 0) return -1;
    const d = x + y;
    return (d * (d + 1)) / 2 + y;
  }

  function createDiagOneWayWalker() {
    return { n: 0, x: 0, y: 0, d: 0 };
  }

  function advanceDiagOneWayWalker(w) {
    w.n++;
    if (w.x > 0) {
      w.x--;
      w.y++;
    } else {
      w.d++;
      w.x = w.d;
      w.y = 0;
    }
  }

  function diagZigzagToXY(n) {
    if (n <= 0) return [0, 0];
    const d = diagToShell(n);
    const off = n - (d * (d + 1)) / 2;
    return (d & 1) === 0 ? [off, d - off] : [d - off, off];
  }

  function xyToDiagZigzag(x, y) {
    if (x < 0 || y < 0) return -1;
    const d = x + y;
    const base = (d * (d + 1)) / 2;
    return (d & 1) === 0 ? base + x : base + y;
  }

  function createDiagZigzagWalker() {
    return { n: 0, x: 0, y: 0, d: 0 };
  }

  function advanceDiagZigzagWalker(w) {
    w.n++;
    if ((w.d & 1) === 0) {
      if (w.y > 0) {
        w.x++;
        w.y--;
      } else {
        w.d++;
        w.x = w.d;
        w.y = 0;
      }
    } else {
      if (w.x > 0) {
        w.x--;
        w.y++;
      } else {
        w.d++;
        w.x = 0;
        w.y = w.d;
      }
    }
  }

  function isFirstQuadrantLattice(lat) {
    return lat === 'n2' || lat === 'quad_diag_oneway' || lat === 'quad_diag_zigzag';
  }

  function isDiagLattice(lat) {
    return lat === 'quad_diag_oneway' || lat === 'quad_diag_zigzag';
  }

  function advanceFqWalker(w) {
    w.n++;
    if (w.k === 0) {
      w.k = 1;
      w.r = 0;
      w.x = 1;
      w.y = 0;
      return;
    }
    w.r++;
    const shellLen = (w.k << 1) + 1;
    if (w.r >= shellLen) {
      w.k++;
      w.r = 0;
      if ((w.k & 1) === 1) {
        w.x = w.k;
        w.y = 0;
      } else {
        w.x = 0;
        w.y = w.k;
      }
    } else if ((w.k & 1) === 1) {
      if (w.r <= w.k) {
        w.x = w.k;
        w.y = w.r;
      } else {
        w.x = (w.k << 1) - w.r;
        w.y = w.k;
      }
    } else {
      if (w.r <= w.k) {
        w.x = w.r;
        w.y = w.k;
      } else {
        w.x = w.k;
        w.y = (w.k << 1) - w.r;
      }
    }
  }

  /**
   * Spiral walker state: walks 0, 1, 2, 3, ... in O(1) per step with zero sqrt calls.
   * Directions: 0=(1,0), 1=(0,1), 2=(-1,0), 3=(0,-1).
   */
  const DIR_X = [1, 0, -1, 0];
  const DIR_Y = [0, 1, 0, -1];

  function createWalker() {
    return {
      n: 0,
      x: 0,
      y: 0,
      dir: 0,
      segLen: 1,
      segPos: 0,
      segPair: 0, // 0 or 1; segLen increments after every 2 segments
    };
  }

  function advanceWalker(w) {
    w.n++;
    w.x += DIR_X[w.dir];
    w.y += DIR_Y[w.dir];
    w.segPos++;
    if (w.segPos === w.segLen) {
      w.segPos = 0;
      w.dir = (w.dir + 1) & 3;
      w.segPair ^= 1;
      if (w.segPair === 0) {
        w.segLen++;
      }
    }
  }

  /**
   * Rectangular spiral R_n: starts with horizontal bar (0,0), (1,0), ..., (n-1,0),
   * then winds counterclockwise around shells k >= 1: box [-k, n-1+k] x [-k, k].
   * At n = 1 this coincides identically with the standard square spiral spiralToXY.
   */
  function rectCellsUpToShell(k, barLen) {
    const n = Math.max(1, Math.trunc(barLen || 1));
    if (k < 0) return 0;
    return (2 * k + 1) * (n + 2 * k);
  }

  function rectToShell(idx, barLen) {
    const n = Math.max(1, Math.trunc(barLen || 1));
    if (idx < n) return 0;
    // (2k+1)(n+2k) = 4k^2 + 2(n+1)k + n <= idx
    const disc = (n - 1) * (n - 1) + 4 * idx;
    let k = Math.max(1, Math.floor((-(n + 1) + Math.sqrt(disc)) / 4) + 1);
    while (rectCellsUpToShell(k - 1, n) > idx) k--;
    while (rectCellsUpToShell(k, n) <= idx) k++;
    return k;
  }

  function rectToXY(idx, barLen) {
    const n = Math.max(1, Math.trunc(barLen || 1));
    if (idx < 0) return [0, 0];
    if (idx < n) return [idx, 0];
    const k = rectToShell(idx, n);
    let offset = idx - rectCellsUpToShell(k - 1, n);
    const xmax = n - 1 + k;
    const xmin = -k;
    const ymax = k;
    const ymin = -k;
    const hLen = 2 * k;           // vertical edge length
    const wLen = xmax - xmin;     // horizontal edge length = n - 1 + 2k
    if (offset < hLen) {
      return [xmax, ymin + 1 + offset];
    }
    offset -= hLen;
    if (offset < wLen) {
      return [xmax - 1 - offset, ymax];
    }
    offset -= wLen;
    if (offset < hLen) {
      return [xmin, ymax - 1 - offset];
    }
    offset -= hLen;
    return [xmin + 1 + offset, ymin];
  }

  function xyToRect(x, y, barLen) {
    const n = Math.max(1, Math.trunc(barLen || 1));
    if (y === 0 && x >= 0 && x < n) return x;
    const kLeft = x < 0 ? -x : 0;
    const kRight = x >= n ? x - (n - 1) : 0;
    const kY = y < 0 ? -y : y;
    const k = Math.max(kLeft, kRight, kY);
    const base = rectCellsUpToShell(k - 1, n);
    const xmax = n - 1 + k;
    const xmin = -k;
    const ymax = k;
    const ymin = -k;
    const hLen = 2 * k;
    const wLen = xmax - xmin;
    if (x === xmax && y > ymin) {
      return base + (y - (ymin + 1));
    } else if (y === ymax) {
      return base + hLen + (xmax - 1 - x);
    } else if (x === xmin) {
      return base + hLen + wLen + (ymax - 1 - y);
    } else {
      return base + 2 * hLen + wLen + (x - (xmin + 1));
    }
  }

  function createRectWalker(barLen) {
    const n = Math.max(1, Math.trunc(barLen || 1));
    return { n: 0, x: 0, y: 0, k: 0, edge: 0, pos: 0, barLen: n };
  }

  function advanceRectWalker(w) {
    w.n++;
    const bar = w.barLen;
    if (w.k === 0) {
      if (w.n < bar) {
        w.x = w.n;
        w.y = 0;
        return;
      }
      w.k = 1;
      w.edge = 0;
      w.pos = 0;
      w.x = bar; // xmax = bar - 1 + 1
      w.y = 0;   // ymin + 1 = -1 + 1
      return;
    }
    const k = w.k;
    const hLen = 2 * k;
    const wLen = bar - 1 + 2 * k;
    w.pos++;
    if (w.edge === 0) {
      if (w.pos < hLen) { w.y++; return; }
      w.edge = 1; w.pos = 0; w.x--; return;
    } else if (w.edge === 1) {
      if (w.pos < wLen) { w.x--; return; }
      w.edge = 2; w.pos = 0; w.y--; return;
    } else if (w.edge === 2) {
      if (w.pos < hLen) { w.y--; return; }
      w.edge = 3; w.pos = 0; w.x++; return;
    } else {
      if (w.pos < wLen) { w.x++; return; }
      w.k++;
      w.edge = 0;
      w.pos = 0;
      w.x = bar - 1 + w.k;
      w.y = -(w.k - 1);
    }
  }

  /**
   * L1-Diamond spiral on Z^2: shell d = |x| + |y| (d=0: (0,0); d>=1: 4d cells CCW).
   * Order within shell d >= 1:
   *   edge 0 (NE): (d - t, t) for t = 0..d-1
   *   edge 1 (NW): (-t, d - t) for t = 0..d-1
   *   edge 2 (SW): (-(d - t), -t) for t = 0..d-1
   *   edge 3 (SE): (t, -(d - t)) for t = 0..d-1
   */
  function diamondCellsUpToShell(d) {
    if (d < 0) return 0;
    return 1 + 2 * d * (d + 1);
  }

  function diamondToShell(idx) {
    if (idx <= 0) return 0;
    let d = Math.max(1, Math.floor((-1 + Math.sqrt(1 + 2 * idx)) / 2));
    while (diamondCellsUpToShell(d) <= idx) d++;
    while (diamondCellsUpToShell(d - 1) > idx) d--;
    return d;
  }

  function diamondToXY(idx) {
    if (idx <= 0) return [0, 0];
    const d = diamondToShell(idx);
    const off = idx - diamondCellsUpToShell(d - 1);
    const q = Math.floor(off / d);
    const t = off - q * d;
    if (q === 0) return [d - t, t];
    if (q === 1) return [-t, d - t];
    if (q === 2) return [-(d - t), -t];
    return [t, -(d - t)];
  }

  function xyToDiamond(x, y) {
    if (x === 0 && y === 0) return 0;
    const d = Math.abs(x) + Math.abs(y);
    const base = diamondCellsUpToShell(d - 1);
    if (x > 0 && y >= 0) return base + y;
    if (x <= 0 && y > 0) return base + d + (-x);
    if (x < 0 && y <= 0) return base + 2 * d + (-y);
    return base + 3 * d + x;
  }

  function createDiamondWalker() {
    return { n: 0, x: 0, y: 0, d: 0, edge: 0, t: 0 };
  }

  function advanceDiamondWalker(w) {
    w.n++;
    if (w.d === 0) {
      w.d = 1; w.edge = 0; w.t = 0; w.x = 1; w.y = 0;
      return;
    }
    w.t++;
    if (w.t < w.d) {
      if (w.edge === 0) { w.x--; w.y++; }
      else if (w.edge === 1) { w.x--; w.y--; }
      else if (w.edge === 2) { w.x++; w.y--; }
      else { w.x++; w.y++; }
      return;
    }
    w.t = 0;
    w.edge++;
    if (w.edge < 4) {
      const d = w.d;
      if (w.edge === 1) { w.x = 0; w.y = d; }
      else if (w.edge === 2) { w.x = -d; w.y = 0; }
      else { w.x = 0; w.y = -d; }
    } else {
      w.d++;
      w.edge = 0;
      w.x = w.d;
      w.y = 0;
    }
  }

  // Preset configurations
  const PRESETS = [
    {
      id: 'knight-1p',
      name: '1P Knight (A308885)',
      oeis: 'A308885',
      description: "Sloane's greedy non-attacking knight spiral (self-loop enmity). Density jams at 1/3.",
      players: [
        { name: 'Knight', a: 2, b: 1, color: '#38bdf8', paperColor: '#111827' },
      ],
      enmity: [[true]],
    },
    {
      id: 'seed-unjam-half',
      name: '1-Knight Unjamming Seed (-1,-1) → 1/2',
      oeis: null,
      lattice: 'z2',
      initialSeeds: [{ x: -1, y: -1, player: 0 }],
      description: 'Pre-placing ONE single knight at (-1,-1) destroys the jamming nucleus of A308885 and unjams the entire infinite plane with ZERO defects to optimal checkerboard density 1/2!',
      players: [
        { name: 'Knight', a: 2, b: 1, color: '#38bdf8', paperColor: '#111827' },
      ],
      enmity: [[true]],
    },
    {
      id: 'rect-r2-anomaly',
      name: 'Rect Bar R₂ Anomaly (1P Knight → 5/12)',
      oeis: null,
      lattice: 'rect',
      barLength: 2,
      description: 'Unique n=2 rectangular-spiral anomaly: starting with bar [1,2] jumps knight density to 5/12 (two quadrants 1/2, two 1/3), while n=1 and every n≥3 snap back to 1/3.',
      players: [
        { name: 'Knight', a: 2, b: 1, color: '#38bdf8', paperColor: '#111827' },
      ],
      enmity: [[true]],
    },
    {
      id: 'diamond-knight',
      name: 'ℓ₁-Diamond Spiral 1P Knight',
      oeis: null,
      lattice: 'diamond',
      description: 'Greedy knight placement along the ℓ₁-diamond spiral (|x|+|y| = d): non-monotone shell counts and density ~0.312.',
      players: [
        { name: 'Knight', a: 2, b: 1, color: '#38bdf8', paperColor: '#111827' },
      ],
      enmity: [[true]],
    },
    {
      id: 'knights-2p',
      name: '2P Red & Black Knights (A392177)',
      oeis: 'A392177',
      description: 'Karlsson & Sloane: Red vs. Black knights spontaneously separate into half-planes.',
      players: [
        { name: 'Black', a: 2, b: 1, color: '#e2e8f0', paperColor: '#111827' },
        { name: 'Red',   a: 2, b: 1, color: '#ef4444', paperColor: '#dc2626' },
      ],
      enmity: [
        [false, true],
        [true,  false],
      ],
    },
    {
      id: 'knights-3p',
      name: '3P RGB Knights (A400005)',
      oeis: 'A400005',
      description: 'Three mutually hostile knight armies breaking symmetry into 3 asymmetric sectors.',
      players: [
        { name: 'Red',   a: 2, b: 1, color: '#ef4444', paperColor: '#dc2626' },
        { name: 'Green', a: 2, b: 1, color: '#22c55e', paperColor: '#15803d' },
        { name: 'Blue',  a: 2, b: 1, color: '#3b82f6', paperColor: '#1d4ed8' },
      ],
      enmity: [
        [false, true,  true],
        [true,  false, true],
        [true,  true,  false],
      ],
    },
    {
      id: 'vazir-1p',
      name: '1P Vazir (1,0)',
      oeis: null,
      description: 'Orthogonal step-1 leaper — yields an exact checkerboard with density 1/2.',
      players: [
        { name: 'Vazir', a: 1, b: 0, color: '#f59e0b', paperColor: '#b45309' },
      ],
      enmity: [[true]],
    },
    {
      id: 'fers-1p',
      name: '1P Fers (1,1)',
      oeis: null,
      description: 'Diagonal step-1 leaper — separates into horizontal/vertical stripes.',
      players: [
        { name: 'Fers', a: 1, b: 1, color: '#a855f7', paperColor: '#7e22ce' },
      ],
      enmity: [[true]],
    },
    {
      id: 'satrap-1p',
      name: '1P Satrap (2,0)',
      oeis: null,
      description: 'Orthogonal step-2 leaper — decomposes into 4 independent coset sublattices.',
      players: [
        { name: 'Satrap', a: 2, b: 0, color: '#14b8a6', paperColor: '#0f766e' },
      ],
      enmity: [[true]],
    },
    {
      id: 'aspbad-1p',
      name: '1P Aspbad (2,2)',
      oeis: null,
      description: 'Diagonal step-2 leaper — 2x2 block crystalline structure.',
      players: [
        { name: 'Aspbad', a: 2, b: 2, color: '#ec4899', paperColor: '#be185d' },
      ],
      enmity: [[true]],
    },
    {
      id: 'camel-1p',
      name: '1P Camel (3,1)',
      oeis: null,
      description: 'Colorbound (3,1)-leaper — intricate long-range crystalline moiré.',
      players: [
        { name: 'Camel', a: 3, b: 1, color: '#f97316', paperColor: '#c2410c' },
      ],
      enmity: [[true]],
    },
    {
      id: 'zebra-1p',
      name: '1P Zebra (3,2)',
      oeis: null,
      description: 'Color-alternating (3,2)-leaper — rich faceted domains.',
      players: [
        { name: 'Zebra', a: 3, b: 2, color: '#84cc16', paperColor: '#4d7c0f' },
      ],
      enmity: [[true]],
    },
    {
      id: 'aspbad-spehbed-2p',
      name: '2P Aspbad vs. Spehbed',
      oeis: null,
      description: "Karlsson's famous 'out-of-focus blur' — coset mixing between (2,2) and (3,0).",
      players: [
        { name: 'Black Aspbad',   a: 2, b: 2, color: '#e2e8f0', paperColor: '#111827' },
        { name: 'Orange Spehbed', a: 3, b: 0, color: '#f97316', paperColor: '#ea580c' },
      ],
      enmity: [
        [false, true],
        [true,  false],
      ],
    },
    {
      id: 'knight-antelope-2p',
      name: '2P Knight vs. Antelope',
      oeis: null,
      description: 'Heterogeneous pair: (2,1) Knight vs. long-range (4,3) Antelope.',
      players: [
        { name: 'Black Knight',  a: 2, b: 1, color: '#e2e8f0', paperColor: '#111827' },
        { name: 'Cyan Antelope', a: 4, b: 3, color: '#06b6d4', paperColor: '#0e7490' },
      ],
      enmity: [
        [false, true],
        [true,  false],
      ],
    },
    {
      id: 'directed-cycle-3p',
      name: '3P Directed Cycle (K / E / V)',
      oeis: null,
      description: 'Directed enmity: Knight threatens all, Eland threatens Vazir, Vazir threatens Knight.',
      players: [
        { name: 'Knight', a: 2, b: 1, color: '#f43f5e', paperColor: '#be123c' },
        { name: 'Eland',  a: 5, b: 3, color: '#a855f7', paperColor: '#7e22ce' },
        { name: 'Vazir',  a: 1, b: 0, color: '#22d3ee', paperColor: '#0e7490' },
      ],
      // enmity[j][i]: j threatens i
      enmity: [
        [true,  true,  true ], // Knight threatens Knight, Eland, Vazir
        [false, false, true ], // Eland threatens Vazir
        [true,  false, false], // Vazir threatens Knight
      ],
    },
  ];

  /**
   * Core simulation class.
   * Uses a centered 2D flat Int8Array (`board`) and Uint8Array (`attackedMask`) with dynamic resizing.
   * Each player has an O(1) monotone spiral walker.
   */
  class StendhalSim {
    /**
     * @param {Object} config
     * @param {Array<{name?: string, a: number, b: number, color?: string, paperColor?: string}>} config.players
     * @param {boolean[][]} config.enmity - enmity[j][i] = true iff a piece of player j threatens/blocks player i
     * @param {number} [config.initialRadius=64] - initial half-width of 2D grid
     * @param {number} [config.maxRadius=1200] - safety cap on 2D grid half-width
     */
    constructor(config) {
      if (!config || !Array.isArray(config.players) || config.players.length < 1 || config.players.length > 8) {
        throw new Error('StendhalSim requires 1 to 8 players.');
      }
      this.numPlayers = config.players.length;
      this.players = config.players.map((p, idx) => {
        const a = Math.abs(Math.trunc(p.a));
        const b = Math.abs(Math.trunc(p.b));
        const moves = getLeaperMoves(a, b);
        const dx = new Int8Array(moves.length);
        const dy = new Int8Array(moves.length);
        for (let m = 0; m < moves.length; m++) {
          dx[m] = moves[m][0];
          dy[m] = moves[m][1];
        }
        return {
          id: idx,
          name: p.name || ('P' + (idx + 1)),
          a,
          b,
          color: p.color || '#38bdf8',
          paperColor: p.paperColor || '#111827',
          moves,
          dx,
          dy,
          moveCount: moves.length,
        };
      });

      this.maxReach = 1;
      for (let i = 0; i < this.numPlayers; i++) {
        const r = Math.max(this.players[i].a, this.players[i].b);
        if (r > this.maxReach) this.maxReach = r;
      }

      // Normalize enmity matrix: enmity[j][i] = true means j threatens i
      this.enmity = [];
      // threatenedByMask[i]: bitmask of players j such that enmity[j][i] === true
      this.threatenedByMask = new Uint8Array(this.numPlayers);
      // threatensMask[i]: bitmask of players j such that enmity[i][j] === true
      this.threatensMask = new Uint8Array(this.numPlayers);
      // Whether we need the reverse-attack check for player i (needed if enmity is asymmetric or moves differ)
      this.needsReverseCheck = new Uint8Array(this.numPlayers);

      for (let j = 0; j < this.numPlayers; j++) {
        this.enmity[j] = [];
        for (let i = 0; i < this.numPlayers; i++) {
          const val = !!(config.enmity && config.enmity[j] && config.enmity[j][i]);
          this.enmity[j][i] = val;
          if (val) {
            this.threatenedByMask[i] |= (1 << j);
            this.threatensMask[j] |= (1 << i);
          }
        }
      }

      for (let i = 0; i < this.numPlayers; i++) {
        let need = false;
        const pi = this.players[i];
        for (let j = 0; j < this.numPlayers; j++) {
          if (this.enmity[i][j]) {
            const pj = this.players[j];
            const sameMoves =
              (pi.a === pj.a && pi.b === pj.b) ||
              (pi.a === pj.b && pi.b === pj.a);
            // If enmity[j][i] is false OR moves differ, placing i at v might attack an existing j
            // even though j did not attack v!
            if (!this.enmity[j][i] || !sameMoves) {
              need = true;
              break;
            }
          }
        }
        this.needsReverseCheck[i] = need ? 1 : 0;
      }

      const rawLat = config.lattice;
      this.lattice = (
        rawLat === 'n2' ||
        rawLat === 'rect' ||
        rawLat === 'diamond' ||
        rawLat === 'quad_diag_oneway' ||
        rawLat === 'quad_diag_zigzag'
      ) ? rawLat : 'z2';
      this.barLength = Math.max(1, Math.trunc(config.barLength || 2));
      this.startSquare = Math.max(1, Math.trunc(config.startSquare || 1));
      this.tolerance = Math.max(1, Math.trunc(config.tolerance || 1));

      this.maxRadius = config.maxRadius || 1200;
      const seedMaxR = Array.isArray(config.initialSeeds)
        ? config.initialSeeds.reduce((acc, s) => Math.max(acc, Math.abs(s.x || 0), Math.abs(s.y || 0)), 0)
        : 0;
      const startEstR = Math.ceil(Math.sqrt(this.startSquare * (isDiagLattice(this.lattice) ? 2 : 1))) + 4;
      const initR = Math.max(32, config.initialRadius || 64, this.maxReach + 8, this.barLength + 8, seedMaxR + this.maxReach + 8, startEstR);
      this._allocGrid(initR);

      this.walkers = [];
      this.counts = new Int32Array(this.numPlayers);
      this.firstTerms = [];
      const advInit = (this.lattice === 'n2') ? advanceFqWalker
        : (this.lattice === 'quad_diag_oneway') ? advanceDiagOneWayWalker
        : (this.lattice === 'quad_diag_zigzag') ? advanceDiagZigzagWalker
        : (this.lattice === 'rect') ? advanceRectWalker
        : (this.lattice === 'diamond') ? advanceDiamondWalker
        : advanceWalker;
      for (let i = 0; i < this.numPlayers; i++) {
        let w;
        if (this.lattice === 'n2') w = createFqWalker();
        else if (this.lattice === 'quad_diag_oneway') w = createDiagOneWayWalker();
        else if (this.lattice === 'quad_diag_zigzag') w = createDiagZigzagWalker();
        else if (this.lattice === 'rect') w = createRectWalker(this.barLength);
        else if (this.lattice === 'diamond') w = createDiamondWalker();
        else w = createWalker();
        for (let s = 1; s < this.startSquare; s++) advInit(w);
        this.walkers.push(w);
        this.firstTerms.push([]);
      }
      this.maxFirstTerms = 25;

      // Apply optional pre-placed initial seeds before spiral starts
      this.initialSeeds = [];
      if (Array.isArray(config.initialSeeds)) {
        for (let sIdx = 0; sIdx < config.initialSeeds.length; sIdx++) {
          const sd = config.initialSeeds[sIdx];
          const sx = Math.trunc(sd.x || 0);
          const sy = Math.trunc(sd.y || 0);
          const sp = Math.max(0, Math.min(this.numPlayers - 1, Math.trunc(sd.player || 0)));
          if (isFirstQuadrantLattice(this.lattice) && (sx < 0 || sy < 0)) continue;
          const req = Math.max(Math.abs(sx), Math.abs(sy)) + this.maxReach + 2;
          if (req > this.radius) this._growGrid(req + 16);
          const cIdx = (sy + this.radius) * this.stride + (sx + this.radius);
          if (this.board[cIdx] !== -1) continue;
          this.board[cIdx] = sp;
          this.placedTurn[cIdx] = 0;
          this.counts[sp]++;
          if (this.tolerance === 1) {
            const pObj = this.players[sp];
            const bitP = 1 << sp;
            for (let m = 0; m < pObj.moveCount; m++) {
              this.attackedMask[cIdx + pObj.offsets[m]] |= bitP;
            }
          }
          this.initialSeeds.push({ x: sx, y: sy, player: sp });
        }
      }

      this.turn = 0;          // total placements made
      this.nextPlayer = 0;    // whose turn is next
      this.maxPlacedIndex = -1;
      this.maxPlacedShell = 0;
      this.turnX = [];        // x-coordinate of turn t (0-indexed: turn t+1)
      this.turnY = [];        // y-coordinate of turn t
      this.turnPlayer = [];   // player id of turn t

      // Shell statistics cache (computed lazily up to finalizedShell)
      this._statsComputedShell = -1;
      this.shellCounts = []; // shellCounts[i] = Array of counts per shell k
      for (let i = 0; i < this.numPlayers; i++) {
        this.shellCounts.push([]);
      }
      this.shellEmptyCounts = [];
    }

    _allocGrid(radius) {
      this.radius = radius;
      this.stride = (radius << 1) + 1;
      const total = this.stride * this.stride;
      this.board = new Int8Array(total);
      this.board.fill(-1);
      this.placedTurn = new Int32Array(total);
      this.placedTurn.fill(-1);
      this.attackedMask = new Uint8Array(total);
      // Precompute flat grid offsets for each player's moves
      this._updateMoveOffsets();
    }

    _updateMoveOffsets() {
      const S = this.stride;
      for (let i = 0; i < this.numPlayers; i++) {
        const p = this.players[i];
        const offsets = new Int32Array(p.moveCount);
        for (let m = 0; m < p.moveCount; m++) {
          offsets[m] = p.dy[m] * S + p.dx[m];
        }
        p.offsets = offsets;
      }
    }

    _growGrid(requiredRadius) {
      let newR = this.radius;
      while (newR < requiredRadius) {
        newR = Math.min(this.maxRadius, Math.max(newR * 2, requiredRadius + 16));
        if (newR === this.maxRadius && newR < requiredRadius) {
          return false; // hit safety cap
        }
      }
      const oldR = this.radius;
      const oldS = this.stride;
      const oldBoard = this.board;
      const oldTurn = this.placedTurn;
      const oldMask = this.attackedMask;

      const newS = (newR << 1) + 1;
      const newBoard = new Int8Array(newS * newS);
      newBoard.fill(-1);
      const newTurn = new Int32Array(newS * newS);
      newTurn.fill(-1);
      const newMask = new Uint8Array(newS * newS);

      const shift = newR - oldR;
      for (let row = 0; row < oldS; row++) {
        const srcStart = row * oldS;
        const dstStart = (row + shift) * newS + shift;
        newBoard.set(oldBoard.subarray(srcStart, srcStart + oldS), dstStart);
        newTurn.set(oldTurn.subarray(srcStart, srcStart + oldS), dstStart);
        newMask.set(oldMask.subarray(srcStart, srcStart + oldS), dstStart);
      }

      this.radius = newR;
      this.stride = newS;
      this.board = newBoard;
      this.placedTurn = newTurn;
      this.attackedMask = newMask;
      this._updateMoveOffsets();
      return true;
    }

    /**
     * Get the minimum spiral index across all players' pointers.
     * Every cell with index < getFinalizedIndex() is guaranteed permanently finalized!
     */
    getFinalizedIndex() {
      let minN = this.walkers[0].n;
      for (let i = 1; i < this.numPlayers; i++) {
        if (this.walkers[i].n < minN) minN = this.walkers[i].n;
      }
      return minN;
    }

    /**
     * Highest shell k whose cells are ALL finalized.
     */
    getFinalizedShell() {
      const fin = this.getFinalizedIndex();
      if (fin <= 0) return -1;
      if (this.lattice === 'n2') {
        let s = Math.floor(Math.sqrt(fin));
        while ((s + 1) * (s + 1) <= fin) s++;
        while (s * s > fin) s--;
        return s - 1;
      }
      if (isDiagLattice(this.lattice)) {
        let d = diagToShell(fin);
        return diagCellsUpToShell(d) <= fin ? d : d - 1;
      }
      if (this.lattice === 'rect') {
        if (fin < this.barLength) return -1;
        let k = rectToShell(fin, this.barLength);
        return rectCellsUpToShell(k, this.barLength) <= fin ? k : k - 1;
      }
      if (this.lattice === 'diamond') {
        let d = diamondToShell(fin);
        return diamondCellsUpToShell(d) <= fin ? d : d - 1;
      }
      // Z^2: we need (2k+1)^2 <= fin
      let m = Math.floor(Math.sqrt(fin));
      if ((m & 1) === 0) m--;
      while ((m + 2) * (m + 2) <= fin) m += 2;
      while (m * m > fin) m -= 2;
      if (m < 1) return -1;
      return (m - 1) >> 1;
    }

    /**
     * Place a single piece for the current player (`this.nextPlayer`).
     * Returns the spiral index where the piece was placed, or -1 if safety cap hit.
     */
    stepOnce() {
      const i = this.nextPlayer;
      const w = this.walkers[i];
      const p = this.players[i];
      const tByMask = this.threatenedByMask[i];
      const tMask = this.threatensMask[i];
      const needRev = this.needsReverseCheck[i];
      const moveCount = p.moveCount;
      const bitI = 1 << i;
      const lat = this.lattice;
      const tol = this.tolerance;
      const adv = (lat === 'n2') ? advanceFqWalker
        : (lat === 'quad_diag_oneway') ? advanceDiagOneWayWalker
        : (lat === 'quad_diag_zigzag') ? advanceDiagZigzagWalker
        : (lat === 'rect') ? advanceRectWalker
        : (lat === 'diamond') ? advanceDiamondWalker
        : advanceWalker;

      let board = this.board;
      let mask = this.attackedMask;
      let R = this.radius;
      let S = this.stride;
      let offsets = p.offsets;
      let safeLimit = R - this.maxReach - 1;

      while (true) {
        const x = w.x;
        const y = w.y;
        const ax = x < 0 ? -x : x;
        const ay = y < 0 ? -y : y;
        const shell = ax > ay ? ax : ay;

        if (shell > safeLimit) {
          const ok = this._growGrid(shell + this.maxReach + 16);
          if (!ok) return -1;
          board = this.board;
          mask = this.attackedMask;
          R = this.radius;
          S = this.stride;
          offsets = p.offsets;
          safeLimit = R - this.maxReach - 1;
        }

        const cellIdx = (y + R) * S + (x + R);

        if (board[cellIdx] === -1) {
          let legal = false;
          if (tol === 1) {
            // Fast bitmask path for classic r = 1 Stendhal
            if ((mask[cellIdx] & tByMask) === 0) {
              legal = true;
              if (needRev) {
                for (let m = 0; m < moveCount; m++) {
                  const occ = board[cellIdx + offsets[m]];
                  if (occ !== -1 && (tMask & (1 << occ)) !== 0) {
                    legal = false;
                    break;
                  }
                }
              }
            }
          } else {
            // r-Tolerance (threshold) path: accept iff strictly fewer than r earlier enemy attackers
            let attackers = 0;
            for (let j = 0; j < this.numPlayers; j++) {
              if ((tByMask & (1 << j)) === 0) continue;
              const pj = this.players[j];
              const pjOff = pj.offsets;
              const pjCnt = pj.moveCount;
              for (let m = 0; m < pjCnt; m++) {
                // Since all leaper move sets are symmetric (-d in L_j), u - d === u + d
                if (board[cellIdx + pjOff[m]] === j) {
                  attackers++;
                  if (attackers >= tol) break;
                }
              }
              if (attackers >= tol) break;
            }
            legal = attackers < tol;
          }

          if (legal) {
            // Place piece!
            board[cellIdx] = i;
            this.placedTurn[cellIdx] = this.turn + 1;
            this.turnX.push(x);
            this.turnY.push(y);
            this.turnPlayer.push(i);
            if (tol === 1) {
              for (let m = 0; m < moveCount; m++) {
                mask[cellIdx + offsets[m]] |= bitI;
              }
            }
            const placedN = w.n;
            this.counts[i]++;
            if (this.firstTerms[i].length < this.maxFirstTerms) {
              this.firstTerms[i].push(placedN);
            }
            if (placedN > this.maxPlacedIndex) this.maxPlacedIndex = placedN;
            if (shell > this.maxPlacedShell) this.maxPlacedShell = shell;

            adv(w);
            this.turn++;
            this.nextPlayer = (i + 1) % this.numPlayers;
            return placedN;
          }
        }

        adv(w);
      }
    }

    /**
     * Advance the simulation until all cells 0..(targetN - 1) are finalized,
     * optionally stopping after `maxTurns` placements (for incremental browser chunking).
     * Returns true if targetN is reached, false if paused early by maxTurns or safety cap.
     */
    advanceToCells(targetN, maxTurns) {
      const limit = maxTurns || Infinity;
      let done = 0;
      while (this.getFinalizedIndex() < targetN && done < limit) {
        const res = this.stepOnce();
        if (res === -1) return false;
        done++;
      }
      return this.getFinalizedIndex() >= targetN;
    }

    /**
     * Advance until shell `targetShell` (inclusive) is completely finalized.
     */
    advanceToShell(targetShell, maxTurns) {
      let cells;
      if (this.lattice === 'n2') cells = fqCellsUpToShell(targetShell);
      else if (isDiagLattice(this.lattice)) cells = diagCellsUpToShell(targetShell);
      else if (this.lattice === 'rect') cells = rectCellsUpToShell(targetShell, this.barLength);
      else if (this.lattice === 'diamond') cells = diamondCellsUpToShell(targetShell);
      else cells = cellsUpToShell(targetShell);
      return this.advanceToCells(cells, maxTurns);
    }

    /**
     * Query occupant at (x, y): returns player id 0..k-1, or -1 if empty/out-of-bounds.
     */
    getCellXY(x, y) {
      if (isFirstQuadrantLattice(this.lattice) && (x < 0 || y < 0)) return -1;
      const R = this.radius;
      if (x < -R || x > R || y < -R || y > R) return -1;
      return this.board[(y + R) * this.stride + (x + R)];
    }

    /**
     * Query occupant at spiral index n.
     */
    getCellSpiral(n) {
      let xy;
      if (this.lattice === 'n2') xy = fqToXY(n);
      else if (this.lattice === 'quad_diag_oneway') xy = diagOneWayToXY(n);
      else if (this.lattice === 'quad_diag_zigzag') xy = diagZigzagToXY(n);
      else if (this.lattice === 'rect') xy = rectToXY(n, this.barLength);
      else if (this.lattice === 'diamond') xy = diamondToXY(n);
      else xy = spiralToXY(n);
      return this.getCellXY(xy[0], xy[1]);
    }

    /**
     * Extract sorted list of spiral indices for player `playerId` (or `-1` for empty) up to `maxN` (exclusive).
     */
    getSequence(playerId, maxN, limitCount) {
      const res = [];
      const limit = limitCount || Infinity;
      const lat = this.lattice;
      const w = (lat === 'n2') ? createFqWalker()
        : (lat === 'quad_diag_oneway') ? createDiagOneWayWalker()
        : (lat === 'quad_diag_zigzag') ? createDiagZigzagWalker()
        : (lat === 'rect') ? createRectWalker(this.barLength)
        : (lat === 'diamond') ? createDiamondWalker()
        : createWalker();
      const adv = (lat === 'n2') ? advanceFqWalker
        : (lat === 'quad_diag_oneway') ? advanceDiagOneWayWalker
        : (lat === 'quad_diag_zigzag') ? advanceDiagZigzagWalker
        : (lat === 'rect') ? advanceRectWalker
        : (lat === 'diamond') ? advanceDiamondWalker
        : advanceWalker;
      const R = this.radius;
      const S = this.stride;
      const board = this.board;
      while (w.n < maxN && res.length < limit) {
        const x = w.x;
        const y = w.y;
        const occ = (x >= -R && x <= R && y >= -R && y <= R)
          ? board[(y + R) * S + (x + R)]
          : -1;
        if (occ === playerId) {
          res.push(w.n);
        }
        adv(w);
      }
      return res;
    }

    /**
     * Update cached per-shell occupancy counts up to the current finalized shell.
     */
    updateShellStats() {
      const finShell = this.getFinalizedShell();
      if (finShell <= this._statsComputedShell) return finShell;

      const R = this.radius;
      const S = this.stride;
      const board = this.board;
      const kCount = this.numPlayers;
      const lat = this.lattice;
      const bar = this.barLength;

      for (let k = this._statsComputedShell + 1; k <= finShell; k++) {
        const counts = new Int32Array(kCount);
        let empty = 0;

        if (k === 0) {
          if (lat === 'rect') {
            for (let x = 0; x < bar; x++) {
              const occ = board[R * S + (x + R)];
              if (occ === -1) empty++; else counts[occ]++;
            }
          } else {
            const occ = board[R * S + R];
            if (occ === -1) empty++;
            else counts[occ]++;
          }
        } else if (lat === 'n2') {
          // N^2 shell k: (k, 0..k) and (0..k-1, k) — total 2k + 1 cells
          for (let y = 0; y <= k; y++) {
            const occ = board[(y + R) * S + (k + R)];
            if (occ === -1) empty++; else counts[occ]++;
          }
          const rowN = (k + R) * S;
          for (let x = 0; x < k; x++) {
            const occ = board[rowN + (x + R)];
            if (occ === -1) empty++; else counts[occ]++;
          }
        } else if (isDiagLattice(lat)) {
          // Antidiagonal k: x + y = k, x >= 0, y >= 0 — total k + 1 cells
          for (let y = 0; y <= k; y++) {
            const x = k - y;
            const occ = board[(y + R) * S + (x + R)];
            if (occ === -1) empty++; else counts[occ]++;
          }
        } else if (lat === 'rect') {
          const xmax = bar - 1 + k;
          const xmin = -k;
          for (let y = -(k - 1); y <= k; y++) {
            const occ = board[(y + R) * S + (xmax + R)];
            if (occ === -1) empty++; else counts[occ]++;
          }
          const rowN = (k + R) * S;
          for (let x = xmax - 1; x >= xmin; x--) {
            const occ = board[rowN + (x + R)];
            if (occ === -1) empty++; else counts[occ]++;
          }
          for (let y = k - 1; y >= -k; y--) {
            const occ = board[(y + R) * S + (xmin + R)];
            if (occ === -1) empty++; else counts[occ]++;
          }
          const rowS = (-k + R) * S;
          for (let x = xmin + 1; x <= xmax; x++) {
            const occ = board[rowS + (x + R)];
            if (occ === -1) empty++; else counts[occ]++;
          }
        } else if (lat === 'diamond') {
          for (let t = 0; t < k; t++) {
            const pts = [
              [k - t, t],
              [-t, k - t],
              [-(k - t), -t],
              [t, -(k - t)],
            ];
            for (let q = 0; q < 4; q++) {
              const px = pts[q][0], py = pts[q][1];
              const occ = board[(py + R) * S + (px + R)];
              if (occ === -1) empty++; else counts[occ]++;
            }
          }
        } else {
          // East: x = k, y = -(k-1) .. k
          for (let y = -(k - 1); y <= k; y++) {
            const occ = board[(y + R) * S + (k + R)];
            if (occ === -1) empty++; else counts[occ]++;
          }
          // North: y = k, x = k-1 .. -k
          const rowN = (k + R) * S;
          for (let x = k - 1; x >= -k; x--) {
            const occ = board[rowN + (x + R)];
            if (occ === -1) empty++; else counts[occ]++;
          }
          // West: x = -k, y = k-1 .. -k
          for (let y = k - 1; y >= -k; y--) {
            const occ = board[(y + R) * S + (-k + R)];
            if (occ === -1) empty++; else counts[occ]++;
          }
          // South: y = -k, x = -(k-1) .. k
          const rowS = (-k + R) * S;
          for (let x = -(k - 1); x <= k; x++) {
            const occ = board[rowS + (x + R)];
            if (occ === -1) empty++; else counts[occ]++;
          }
        }

        for (let i = 0; i < kCount; i++) {
          this.shellCounts[i].push(counts[i]);
        }
        this.shellEmptyCounts.push(empty);
      }

      this._statsComputedShell = finShell;
      return finShell;
    }

    /**
     * Compute cumulative counts and densities up to shell `upToShell` (defaults to finalizedShell).
     */
    getMetrics(upToShell) {
      const finShell = this.updateShellStats();
      const K = (upToShell !== undefined && upToShell <= finShell) ? upToShell : finShell;
      if (K < 0) {
        return {
          shell: -1,
          totalCells: 0,
          counts: new Array(this.numPlayers).fill(0),
          emptyCount: 0,
          densities: new Array(this.numPlayers).fill(0),
          emptyDensity: 0,
          periodicity: new Array(this.numPlayers).fill(null),
        };
      }
      let totalCells;
      if (this.lattice === 'n2') totalCells = fqCellsUpToShell(K);
      else if (isDiagLattice(this.lattice)) totalCells = diagCellsUpToShell(K);
      else if (this.lattice === 'rect') totalCells = rectCellsUpToShell(K, this.barLength);
      else if (this.lattice === 'diamond') totalCells = diamondCellsUpToShell(K);
      else totalCells = cellsUpToShell(K);
      const counts = new Array(this.numPlayers).fill(0);
      let emptyCount = 0;
      for (let k = 0; k <= K; k++) {
        for (let i = 0; i < this.numPlayers; i++) {
          counts[i] += this.shellCounts[i][k];
        }
        emptyCount += this.shellEmptyCounts[k];
      }
      const densities = counts.map(c => c / totalCells);
      const periodicity = [];
      for (let i = 0; i < this.numPlayers; i++) {
        periodicity.push(detectShellPeriodicity(this.shellCounts[i], K, this.lattice));
      }
      return {
        shell: K,
        totalCells,
        counts,
        emptyCount,
        densities,
        emptyDensity: emptyCount / totalCells,
        periodicity,
      };
    }

    /**
     * Verify static enmity invariant across all finalized cells:
     * For every placed piece (u, a) and (v, b) inside finalized region,
     * if enmity[a][b] is true, then v - u is NOT in moves[a].
     */
    verifyInvariants(maxShellToCheck) {
      const K = Math.min(maxShellToCheck !== undefined ? maxShellToCheck : this.getFinalizedShell(), this.radius - this.maxReach);
      const R = this.radius;
      const S = this.stride;
      const board = this.board;
      let violations = 0;
      let firstViolation = null;

      for (let y = -K; y <= K; y++) {
        const row = (y + R) * S;
        for (let x = -K; x <= K; x++) {
          const a = board[row + (x + R)];
          if (a === -1) continue;
          const pa = this.players[a];
          const tMask = this.threatensMask[a];
          if (tMask === 0) continue;
          for (let m = 0; m < pa.moveCount; m++) {
            const nx = x + pa.dx[m];
            const ny = y + pa.dy[m];
            if (nx < -K || nx > K || ny < -K || ny > K) continue;
            const b = board[(ny + R) * S + (nx + R)];
            if (b !== -1 && (tMask & (1 << b)) !== 0) {
              violations++;
              if (!firstViolation) {
                firstViolation = { from: [x, y], attacker: a, to: [nx, ny], victim: b };
              }
            }
          }
        }
      }
      return { ok: violations === 0, violations, firstViolation, checkedShell: K };
    }
  }

  /**
   * Detect exact degree-1 quasi-polynomial shell periodicity of period p:
   *   c(k) - 2*c(k - p) + c(k - 2p) === 0  for all k in [onsetShell, K]
   * Equivalently, delta_r = c(k) - c(k - p) depends only on k mod p.
   * Over one period of p shells, total cells grow by 8 * p^2, so:
   *   exactDensity = (sum_{r=0}^{p-1} delta_r) / (8 * p^2).
   * Returns { period, deltas, totalDelta, onsetShell, exactDensity } or null.
   */
  function detectShellPeriodicity(series, maxShell, lattice) {
    const K = maxShell !== undefined ? Math.min(maxShell, series.length - 1) : series.length - 1;
    if (K < 12) return null;
    const shellSlope = isDiagLattice(lattice) ? 1
      : (lattice === 'n2') ? 2
      : (lattice === 'diamond') ? 4
      : 8;

    const maxP = Math.min(24, Math.floor(K / 3));
    for (let p = 1; p <= maxP; p++) {
      // Require at least max(2*p, 6) consecutive shells satisfying the 2nd-order recurrence
      const minRun = Math.max(2 * p, 6);
      let run = 0;
      let k = K;
      while (k - 2 * p >= 1) {
        const d1 = series[k] - series[k - p];
        const d2 = series[k - p] - series[k - 2 * p];
        if (d1 !== d2 || d1 < 0) break;
        run++;
        k--;
      }
      if (run >= minRun) {
        const deltas = new Array(p);
        let totalDelta = 0;
        for (let r = 0; r < p; r++) {
          const idx = K - r;
          const d = series[idx] - series[idx - p];
          deltas[idx % p] = d;
          totalDelta += d;
        }
        return {
          period: p,
          deltas,
          delta: totalDelta,
          onsetShell: k + 1,
          exactDensity: totalDelta / (shellSlope * p * p),
        };
      }
    }
    return null;
  }

  // Trapped Leaper (A316667-family) presets
  const TRAPPED_PRESETS = [
    { id: 'knight',   name: 'Knight (2,1) — A316667', a: 2, b: 1, oeis: 'A316667', description: 'The famous Trapped Knight: visits 2,016 squares (2,015 jumps) before getting trapped on square 2084.' },
    { id: 'camel',    name: 'Camel (3,1)',            a: 3, b: 1, oeis: null,      description: 'Colorbound (3,1)-leaper: traps after visiting 3,723 squares on square 7081.' },
    { id: 'zebra',    name: 'Zebra (3,2)',            a: 3, b: 2, oeis: null,      description: 'Color-alternating (3,2)-leaper: traps after visiting 4,634 squares on square 4698.' },
    { id: 'giraffe',  name: 'Giraffe (4,1)',          a: 4, b: 1, oeis: null,      description: 'Long-range (4,1)-leaper: wanders for 13,103 squares before trapping on square 10847.' },
    { id: 'antelope', name: 'Antelope (4,3)',         a: 4, b: 3, oeis: null,      description: 'Steep (4,3)-leaper: traps after visiting 1,888 squares on square 1164.' },
    { id: 'vazir',    name: 'Vazir (1,0)',            a: 1, b: 0, oeis: null,      description: 'Orthogonal step-1 leaper: traces the exact spiral 1, 2, 3, 4, … forever without trapping.' },
    { id: 'fers',     name: 'Fers (1,1)',             a: 1, b: 1, oeis: null,      description: 'Diagonal step-1 leaper: escapes along the even-parity sublattice forever.' },
  ];

  /**
   * Simulate a single (a,b)-leaper greedily walking the 1-indexed OEIS square spiral
   * (1=(0,0), 2=(1,0), 3=(1,1), 4=(0,1), 5=(-1,1), ...).
   * At each step, jumps to the smallest unvisited 1-indexed spiral square reachable in one (a,b)-leap.
   * Halts when trapped (no unvisited reachable square) or when `maxSteps` jumps have been taken.
   *
   * @param {number} a
   * @param {number} b
   * @param {number} [maxSteps=25000]
   * @param {string} [spiralType='square']
   */
  function runTrappedLeaper(a, b, maxSteps, latticeOrSpiral, barLen, startSquare) {
    a = Math.abs(Math.trunc(a));
    b = Math.abs(Math.trunc(b));
    const lattice = (
      latticeOrSpiral === 'n2' ||
      latticeOrSpiral === 'rect' ||
      latticeOrSpiral === 'diamond' ||
      latticeOrSpiral === 'quad_diag_oneway' ||
      latticeOrSpiral === 'quad_diag_zigzag'
    ) ? latticeOrSpiral : 'z2';
    const isQuad = isFirstQuadrantLattice(lattice);
    const bar = Math.max(1, Math.trunc(barLen || 2));
    const startSq = Math.max(1, Math.trunc(startSquare || 1));
    const limit = Math.max(1, Math.trunc(maxSteps || 25000));
    const moves = getLeaperMoves(a, b);
    const moveCount = moves.length;
    const dxArr = new Int8Array(moveCount);
    const dyArr = new Int8Array(moveCount);
    for (let m = 0; m < moveCount; m++) {
      dxArr[m] = moves[m][0];
      dyArr[m] = moves[m][1];
    }
    const maxReach = Math.max(1, a, b);

    const startXY = (lattice === 'n2') ? fqToXY(startSq - 1)
      : (lattice === 'quad_diag_oneway') ? diagOneWayToXY(startSq - 1)
      : (lattice === 'quad_diag_zigzag') ? diagZigzagToXY(startSq - 1)
      : (lattice === 'rect') ? rectToXY(startSq - 1, bar)
      : (lattice === 'diamond') ? diamondToXY(startSq - 1)
      : spiralToXY(startSq - 1);
    let x = startXY[0];
    let y = startXY[1];

    // Dynamic centered flat Uint8Array visited grid for O(1) lookup
    let R = Math.max(64, maxReach + 16, Math.max(Math.abs(x), Math.abs(y)) + maxReach + 16);
    let S = (R << 1) + 1;
    let visited = new Uint8Array(S * S);

    function growVisited(reqR) {
      let newR = R;
      while (newR < reqR) newR = Math.max(newR * 2, reqR + 16);
      const newS = (newR << 1) + 1;
      const newVis = new Uint8Array(newS * newS);
      const shift = newR - R;
      for (let row = 0; row < S; row++) {
        newVis.set(visited.subarray(row * S, row * S + S), (row + shift) * newS + shift);
      }
      R = newR;
      S = newS;
      visited = newVis;
    }

    const xs = [x];
    const ys = [y];
    const seq = [startSq]; // 1-indexed spiral label
    visited[(y + R) * S + (x + R)] = 1;

    let trapped = false;
    let maxSquare = startSq;
    let maxRadius = Math.max(Math.abs(x), Math.abs(y));

    for (let step = 0; step < limit; step++) {
      const needR = Math.max(Math.abs(x), Math.abs(y)) + maxReach + 2;
      if (needR > R) growVisited(needR);

      let bestVal = Infinity;
      let bestX = 0;
      let bestY = 0;
      let found = false;

      for (let m = 0; m < moveCount; m++) {
        const nx = x + dxArr[m];
        const ny = y + dyArr[m];
        if (isQuad && (nx < 0 || ny < 0)) continue;
        if (visited[(ny + R) * S + (nx + R)] !== 0) continue;
        const val = (lattice === 'n2' ? xyToFq(nx, ny)
          : lattice === 'quad_diag_oneway' ? xyToDiagOneWay(nx, ny)
          : lattice === 'quad_diag_zigzag' ? xyToDiagZigzag(nx, ny)
          : lattice === 'rect' ? xyToRect(nx, ny, bar)
          : lattice === 'diamond' ? xyToDiamond(nx, ny)
          : xyToSpiral(nx, ny)) + 1;
        if (val < bestVal) {
          bestVal = val;
          bestX = nx;
          bestY = ny;
          found = true;
        }
      }

      if (!found) {
        trapped = true;
        break;
      }

      x = bestX;
      y = bestY;
      visited[(y + R) * S + (x + R)] = 1;
      xs.push(x);
      ys.push(y);
      seq.push(bestVal);
      if (bestVal > maxSquare) maxSquare = bestVal;
      const rad = Math.max(Math.abs(x), Math.abs(y));
      if (rad > maxRadius) maxRadius = rad;
    }

    return {
      a,
      b,
      lattice,
      barLength: bar,
      spiralType: lattice === 'z2' ? 'square' : lattice,
      trapped,
      steps: seq.length - 1,      // number of jumps taken (2015 for Z^2 Knight, 52 for N^2 Knight)
      visitedCount: seq.length,   // 1-indexed OEIS term count (2016 for Z^2 Knight, 53 for N^2 Knight)
      finalSquare: seq[seq.length - 1],
      finalXY: [x, y],
      maxSquare,
      maxRadius,
      seq,
      xs,
      ys,
    };
  }

  return {
    LEAPERS,
    LEAPER_LIST,
    PRESETS,
    TRAPPED_PRESETS,
    getLeaperMoves,
    spiralToXY,
    xyToSpiral,
    spiralToShell,
    cellsUpToShell,
    fqToXY,
    xyToFq,
    fqToShell,
    fqCellsUpToShell,
    diagOneWayToXY,
    xyToDiagOneWay,
    diagZigzagToXY,
    xyToDiagZigzag,
    diagToShell,
    diagCellsUpToShell,
    rectToXY,
    xyToRect,
    rectToShell,
    rectCellsUpToShell,
    diamondToXY,
    xyToDiamond,
    diamondToShell,
    diamondCellsUpToShell,
    detectShellPeriodicity,
    runTrappedLeaper,
    StendhalSim,
  };
}));
