// graphs.js — Curated Pursuit-Evasion Graph Gallery + Random & Custom Graph Builders

/**
 * Normalize a graph definition: deduplicate undirected simple edges, build adjacency list,
 * compute shortest-path distance matrix, and check connectivity.
 */
export function normalizeGraph(raw) {
  const n = raw.nodes.length;
  const directed = Boolean(raw.directed);
  const nodes = raw.nodes.map((nd, idx) => ({
    id: idx,
    x: nd.x,
    y: nd.y,
    label: nd.label !== undefined ? String(nd.label) : String(idx),
  }));

  const adjSet = Array.from({ length: n }, () => new Set());
  const inAdjSet = Array.from({ length: n }, () => new Set());
  const edges = [];
  const seen = new Set();

  for (const e of raw.edges || []) {
    const u = e[0];
    const v = e[1];
    if (u === v || u < 0 || v < 0 || u >= n || v >= n) continue;
    if (directed) {
      const key = `${u}->${v}`;
      if (seen.has(key)) continue;
      seen.add(key);
      adjSet[u].add(v);
      inAdjSet[v].add(u);
      edges.push([u, v, e[2] || null]);
    } else {
      const a = Math.min(u, v);
      const b = Math.max(u, v);
      const key = `${a},${b}`;
      if (seen.has(key)) continue;
      seen.add(key);
      adjSet[a].add(b);
      adjSet[b].add(a);
      inAdjSet[a].add(b);
      inAdjSet[b].add(a);
      edges.push([a, b, e[2] || null]); // optional curve metadata for torus wrap-around
    }
  }

  const adj = adjSet.map((s) => Array.from(s).sort((a, b) => a - b));
  const inAdj = directed
    ? inAdjSet.map((s) => Array.from(s).sort((a, b) => a - b))
    : adj;
  const dist = computeAllPairsDistances(n, adj);

  let connected = true;
  let stronglyConnected = true;
  if (n > 1) {
    stronglyConnected = dist.every((row) => row.every((d) => d >= 0));
    if (directed) {
      // Weak connectivity via underlying undirected adjacency
      const weakAdj = Array.from({ length: n }, (_, u) => {
        const s = new Set([...adj[u], ...inAdj[u]]);
        return Array.from(s);
      });
      const weakDist = computeAllPairsDistances(n, weakAdj);
      connected = weakDist[0].every((d) => d >= 0);
    } else {
      connected = dist[0].every((d) => d >= 0);
      stronglyConnected = connected;
    }
  }

  const bidirSet = new Set();
  if (directed) {
    for (let u = 0; u < n; u++) {
      for (const v of adj[u]) {
        if (u < v && adjSet[v].has(u)) {
          bidirSet.add(`${u},${v}`);
        }
      }
    }
  }

  return {
    id: raw.id || 'custom',
    name: raw.name || 'Custom Graph',
    subtitle: raw.subtitle || `${n} vertices, ${edges.length} ${directed ? 'arcs' : 'edges'}`,
    directed,
    copNumber: raw.copNumber ?? null,
    surroundingNumber: raw.surroundingNumber ?? null,
    damageNumber: raw.damageNumber ?? null,
    zeroForcing: raw.zeroForcing ?? null,
    hunterNumber: raw.hunterNumber ?? null,
    treewidth: raw.treewidth ?? null,
    description: raw.description || '',
    nodes,
    edges,
    adj,
    inAdj,
    bidirSet,
    dist,
    connected,
    stronglyConnected,
  };
}

export function computeAllPairsDistances(n, adj) {
  const dist = Array.from({ length: n }, () => new Int16Array(n).fill(-1));
  const queue = new Int32Array(n);
  for (let s = 0; s < n; s++) {
    const ds = dist[s];
    ds[s] = 0;
    let head = 0;
    let tail = 0;
    queue[tail++] = s;
    while (head < tail) {
      const u = queue[head++];
      const du = ds[u] + 1;
      const nbrs = adj[u];
      for (let i = 0; i < nbrs.length; i++) {
        const v = nbrs[i];
        if (ds[v] === -1) {
          ds[v] = du;
          queue[tail++] = v;
        }
      }
    }
  }
  return dist;
}

// ---------- Parametric Graph Builders (exported for gallery & tests) ----------

export function buildPathGraph(n = 5) {
  const nodes = [];
  const edges = [];
  const padX = n <= 5 ? 0.14 : 0.08;
  const spanX = 1 - 2 * padX;
  for (let i = 0; i < n; i++) {
    nodes.push({
      x: n > 1 ? padX + (i / (n - 1)) * spanX : 0.5,
      y: 0.5,
      label: String(i + 1), // 1-indexed hole labels for classic Fox-in-a-Hole puzzle
    });
    if (i + 1 < n) edges.push([i, i + 1]);
  }
  const optFox = n <= 1 ? 1 : n === 2 ? 2 : 2 * n - 4;
  return normalizeGraph({
    id: `p${n}`,
    name: `Path P${n} (${n}-Hole Fox)`,
    subtitle: `Tree · c = 1 · Fox opt = ${optFox}`,
    copNumber: 1,
    treewidth: 1,
    description:
      n === 5
        ? 'The classic 5-hole Fox in a Hole puzzle! With 1 hunter, the minimum guaranteed probe sequence takes 2n − 4 = 6 probes (e.g. 2, 3, 4, 2, 3, 4 or 2, 3, 4, 4, 3, 2).'
        : `Path on ${n} vertices. In Fox in a Hole, 1 hunter catches the fox in exactly 2n − 4 = ${optFox} probes (for n ≥ 3).`,
    nodes,
    edges,
  });
}

export function buildCaterpillarGraph() {
  // 9-vertex caterpillar: spine 0-1-2-3-4 with leaves attached to internal spine vertices
  const nodes = [
    { x: 0.12, y: 0.50, label: '1' },
    { x: 0.31, y: 0.50, label: '2' },
    { x: 0.50, y: 0.50, label: '3' },
    { x: 0.69, y: 0.50, label: '4' },
    { x: 0.88, y: 0.50, label: '5' },
    { x: 0.31, y: 0.22, label: '6' },
    { x: 0.50, y: 0.22, label: '7' },
    { x: 0.50, y: 0.78, label: '8' },
    { x: 0.69, y: 0.78, label: '9' },
  ];
  const edges = [
    [0, 1], [1, 2], [2, 3], [3, 4],
    [1, 5], [2, 6], [2, 7], [3, 8],
  ];
  return normalizeGraph({
    id: 'caterpillar',
    name: 'Caterpillar Tree (9)',
    subtitle: 'Caterpillar · 1-Hunter Win',
    copNumber: 1,
    treewidth: 1,
    description:
      'Every vertex lies within distance 1 of the central spine (2–3–4). By the Hunter & Rabbit theorem, caterpillars are precisely the trees where 1 hunter can guarantee capture!',
    nodes,
    edges,
  });
}

export function buildSpiderS222() {
  // 7-vertex 3-legged spider S_{2,2,2} (subdivided K_{1,3}): 1 hunter wins in 10 probes!
  const nodes = [
    { x: 0.50, y: 0.50, label: '0' }, // center
    { x: 0.50, y: 0.30, label: '1' }, // top mid
    { x: 0.50, y: 0.12, label: '2' }, // top leaf
    { x: 0.32, y: 0.62, label: '3' }, // bottom-left mid
    { x: 0.16, y: 0.78, label: '4' }, // bottom-left leaf
    { x: 0.68, y: 0.62, label: '5' }, // bottom-right mid
    { x: 0.84, y: 0.78, label: '6' }, // bottom-right leaf
  ];
  const edges = [
    [0, 1], [1, 2],
    [0, 3], [3, 4],
    [0, 5], [5, 6],
  ];
  return normalizeGraph({
    id: 'spider222',
    name: 'Spider S₂,₂,₂ (7)',
    subtitle: 'Catchable in 10 probes (k = 1)',
    copNumber: 1,
    treewidth: 1,
    description:
      'The 7-vertex spider S₂,₂,₂ (leg lengths 2, 2, 2). Removing its leaves leaves K₁,₃ (a caterpillar), so 1 hunter still catches the fox in 10 probes!',
    nodes,
    edges,
  });
}

export function buildSpiderS333() {
  // 10-vertex 3-legged spider S_{3,3,3}: Britnell-Wildon minimal uncatchable tree for 1 hunter!
  const nodes = [
    { x: 0.50, y: 0.52, label: '0' }, // center
    { x: 0.50, y: 0.37, label: '1' }, // top leg
    { x: 0.50, y: 0.22, label: '2' },
    { x: 0.50, y: 0.08, label: '3' },
    { x: 0.36, y: 0.61, label: '4' }, // bottom-left leg
    { x: 0.23, y: 0.72, label: '5' },
    { x: 0.11, y: 0.84, label: '6' },
    { x: 0.64, y: 0.61, label: '7' }, // bottom-right leg
    { x: 0.77, y: 0.72, label: '8' },
    { x: 0.89, y: 0.84, label: '9' },
  ];
  const edges = [
    [0, 1], [1, 2], [2, 3],
    [0, 4], [4, 5], [5, 6],
    [0, 7], [7, 8], [8, 9],
  ];
  return normalizeGraph({
    id: 'spider333',
    name: 'Spider S₃,₃,₃ (10)',
    subtitle: 'Minimal uncatchable tree (k = 1)',
    copNumber: 1,
    treewidth: 1,
    description:
      'The 10-vertex 3-legged spider S₃,₃,₃ is the Britnell–Wildon minimal uncatchable tree: 1 hunter can NEVER guarantee catching the fox, whereas 2 hunters catch it in 6 probes!',
    nodes,
    edges,
  });
}

export function buildCompleteGraph(n) {
  const nodes = [];
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (2 * Math.PI * i) / n;
    nodes.push({ x: 0.5 + 0.36 * Math.cos(a), y: 0.5 + 0.36 * Math.sin(a), label: String(i) });
  }
  const edges = [];
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) edges.push([i, j]);
  }
  return normalizeGraph({
    id: `k${n}`,
    name: `Complete Graph K${n}`,
    subtitle: `Every pair adjacent · c = 1`,
    copNumber: 1,
    treewidth: n - 1,
    description: `All vertices are mutually adjacent, so a single cop captures the robber in 1 move.`,
    nodes,
    edges,
  });
}

export function buildCycleGraph(n) {
  const nodes = [];
  const edges = [];
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (2 * Math.PI * i) / n;
    nodes.push({ x: 0.5 + 0.36 * Math.cos(a), y: 0.5 + 0.36 * Math.sin(a), label: String(i) });
    edges.push([i, (i + 1) % n]);
  }
  const c = n <= 3 ? 1 : 2;
  return normalizeGraph({
    id: `c${n}`,
    name: `Cycle C${n}`,
    subtitle: n >= 4 ? `Girth ${n} · c = 2` : `Triangle · c = 1`,
    copNumber: c,
    treewidth: 2,
    description:
      n >= 4
        ? `A single cop can never catch the robber on a cycle of length ≥ 4; two cops easily pinch the robber from opposite directions.`
        : `A triangle is cop-win (c = 1).`,
    nodes,
    edges,
  });
}

export function buildTree10() {
  const nodes = [
    { x: 0.50, y: 0.13, label: '0' },
    { x: 0.28, y: 0.36, label: '1' },
    { x: 0.72, y: 0.36, label: '2' },
    { x: 0.14, y: 0.62, label: '3' },
    { x: 0.36, y: 0.62, label: '4' },
    { x: 0.62, y: 0.62, label: '5' },
    { x: 0.86, y: 0.62, label: '6' },
    { x: 0.08, y: 0.86, label: '7' },
    { x: 0.25, y: 0.86, label: '8' },
    { x: 0.72, y: 0.86, label: '9' },
  ];
  const edges = [
    [0, 1], [0, 2],
    [1, 3], [1, 4],
    [2, 5], [2, 6],
    [3, 7], [3, 8],
    [5, 9],
  ];
  return normalizeGraph({
    id: 'tree10',
    name: 'Tree (10 nodes)',
    subtitle: 'Dismantlable · c = 1',
    copNumber: 1,
    treewidth: 1,
    description:
      'Every tree is dismantlable (repeatedly remove leaves) and therefore cop-win: 1 cop always drives the robber into a leaf.',
    nodes,
    edges,
  });
}

export function buildChordalGraph() {
  // 8-node chordal (triangulated / 2-tree) graph: guaranteed dismantlable => c = 1
  const nodes = [
    { x: 0.50, y: 0.14, label: '0' },
    { x: 0.25, y: 0.34, label: '1' },
    { x: 0.75, y: 0.34, label: '2' },
    { x: 0.50, y: 0.50, label: '3' },
    { x: 0.16, y: 0.68, label: '4' },
    { x: 0.84, y: 0.68, label: '5' },
    { x: 0.36, y: 0.84, label: '6' },
    { x: 0.64, y: 0.84, label: '7' },
  ];
  const edges = [
    [0, 1], [0, 2], [0, 3],
    [1, 2], [1, 3], [2, 3],
    [1, 4], [3, 4],
    [2, 5], [3, 5],
    [3, 6], [4, 6],
    [3, 7], [5, 7], [6, 7],
  ];
  return normalizeGraph({
    id: 'chordal',
    name: 'Chordal Graph (8 nodes)',
    subtitle: 'Triangulated · c = 1',
    copNumber: 1,
    treewidth: 3,
    description:
      'Every chordal graph has a simplicial elimination ordering (no induced cycles of length ≥ 4), making it cop-win (c = 1).',
    nodes,
    edges,
  });
}

export function buildGridGraph(rows = 4, cols = 4) {
  const nodes = [];
  const edges = [];
  const padX = 0.16;
  const padY = 0.16;
  const spanX = 1 - 2 * padX;
  const spanY = 1 - 2 * padY;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const id = r * cols + c;
      nodes.push({
        x: padX + (cols > 1 ? (c / (cols - 1)) * spanX : 0.5 * spanX),
        y: padY + (rows > 1 ? (r / (rows - 1)) * spanY : 0.5 * spanY),
        label: String(id),
      });
      if (c + 1 < cols) edges.push([id, id + 1]);
      if (r + 1 < rows) edges.push([id, id + cols]);
    }
  }
  const copNum = rows === 1 || cols === 1 ? 1 : 2;
  return normalizeGraph({
    id: `grid${rows}x${cols}`,
    name: `Grid ${rows}×${cols}`,
    subtitle: `Cartesian product P${rows} □ P${cols} · c = ${copNum}`,
    copNumber: copNum,
    treewidth: Math.min(rows, cols),
    description:
      'Classic grid pursuit: 2 cops match the robber’s row and column coordinates, shrinking the bounding box until capture.',
    nodes,
    edges,
  });
}

export function buildCubeQ3() {
  // 3-cube Q3: outer square 0-1-2-3, inner square 4-5-6-7
  const nodes = [
    { x: 0.18, y: 0.18, label: '0' },
    { x: 0.82, y: 0.18, label: '1' },
    { x: 0.82, y: 0.82, label: '2' },
    { x: 0.18, y: 0.82, label: '3' },
    { x: 0.35, y: 0.35, label: '4' },
    { x: 0.65, y: 0.35, label: '5' },
    { x: 0.65, y: 0.65, label: '6' },
    { x: 0.35, y: 0.65, label: '7' },
  ];
  const edges = [
    [0, 1], [1, 2], [2, 3], [3, 0],
    [4, 5], [5, 6], [6, 7], [7, 4],
    [0, 4], [1, 5], [2, 6], [3, 7],
  ];
  return normalizeGraph({
    id: 'cube',
    name: 'Cube Q₃',
    subtitle: '3-Hypercube · c = 2',
    copNumber: 2,
    treewidth: 3,
    description:
      'The 3-dimensional hypercube Q₃ has cop number 2 (in general, c(Qₙ) = ⌈(n+1)/2⌉).',
    nodes,
    edges,
  });
}

export function buildPetersenGraph() {
  // Classic 5-pointed star inside pentagon
  const nodes = [];
  const R1 = 0.40;
  const R2 = 0.19;
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + (2 * Math.PI * i) / 5;
    nodes.push({ x: 0.5 + R1 * Math.cos(a), y: 0.5 + R1 * Math.sin(a), label: String(i) });
  }
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + (2 * Math.PI * i) / 5;
    nodes.push({ x: 0.5 + R2 * Math.cos(a), y: 0.5 + R2 * Math.sin(a), label: String(i + 5) });
  }
  const edges = [];
  for (let i = 0; i < 5; i++) {
    edges.push([i, (i + 1) % 5]); // outer pentagon
    edges.push([i, i + 5]); // spokes
    edges.push([i + 5, ((i + 2) % 5) + 5]); // inner pentagram
  }
  return normalizeGraph({
    id: 'petersen',
    name: 'Petersen Graph',
    subtitle: 'Girth 5, min degree 3 · c = 3',
    copNumber: 3,
    treewidth: 4,
    description:
      'By Aigner & Fromme (1984), any graph with girth ≥ 5 has c(G) ≥ δ(G). The Petersen graph has girth 5 and minimum degree 3, so 2 cops can never catch the robber!',
    nodes,
    edges,
  });
}

export function buildDodecahedron() {
  // Planar Schlegel diagram: 4 concentric pentagons (outer 0-4, mid-outer 5-9, mid-inner 10-14, inner 15-19)
  const nodes = [];
  const radii = [0.43, 0.31, 0.21, 0.11];
  const phase = [0, 0, Math.PI / 5, Math.PI / 5];
  for (let ring = 0; ring < 4; ring++) {
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + phase[ring] + (2 * Math.PI * i) / 5;
      nodes.push({
        x: 0.5 + radii[ring] * Math.cos(a),
        y: 0.5 + radii[ring] * Math.sin(a),
        label: String(ring * 5 + i),
      });
    }
  }
  const edges = [];
  for (let i = 0; i < 5; i++) {
    edges.push([i, (i + 1) % 5]); // outer ring
    edges.push([i, 5 + i]); // outer -> mid-outer
    edges.push([5 + i, 10 + i]); // mid-outer -> mid-inner
    edges.push([5 + ((i + 1) % 5), 10 + i]); // zigzag
    edges.push([10 + i, 15 + i]); // mid-inner -> inner
    edges.push([15 + i, 15 + ((i + 1) % 5)]); // inner ring
  }
  return normalizeGraph({
    id: 'dodecahedron',
    name: 'Dodecahedron',
    subtitle: 'Planar maximum · c = 3',
    copNumber: 3,
    treewidth: 6,
    description:
      'Aigner & Fromme proved every planar graph has c(G) ≤ 3. The dodecahedron (planar, girth 5, degree 3) achieves the maximum c = 3!',
    nodes,
    edges,
  });
}

export function buildTorusGraph(rows = 4, cols = 4) {
  const nodes = [];
  const edges = [];
  const padX = 0.20;
  const padY = 0.20;
  const spanX = 1 - 2 * padX;
  const spanY = 1 - 2 * padY;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const id = r * cols + c;
      nodes.push({
        x: padX + (c / (cols - 1)) * spanX,
        y: padY + (r / (rows - 1)) * spanY,
        label: String(id),
      });
    }
  }
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const id = r * cols + c;
      if (c + 1 < cols) {
        edges.push([id, id + 1]);
      } else {
        // Horizontal wrap-around arc
        const bend = r < rows / 2 ? -0.11 : 0.11;
        edges.push([id, r * cols, { wrap: true, bendY: bend }]);
      }
      if (r + 1 < rows) {
        edges.push([id, id + cols]);
      } else {
        // Vertical wrap-around arc
        const bend = c < cols / 2 ? -0.11 : 0.11;
        edges.push([id, c, { wrap: true, bendX: bend }]);
      }
    }
  }
  return normalizeGraph({
    id: `torus${rows}x${cols}`,
    name: `Torus Grid ${rows}×${cols}`,
    subtitle: `C${rows} □ C${cols} (genus 1) · c = 3`,
    copNumber: 3,
    treewidth: 2 * Math.min(rows, cols),
    description:
      'A 4×4 grid with wrap-around edges (dashed arcs). Unlike the flat grid (c = 2), the torus C₄ □ C₄ requires 3 cops!',
    nodes,
    edges,
  });
}

// ---------- Random Graph Generators ----------

function segmentsIntersect(a, b, c, d) {
  const ccw = (p1, p2, p3) => (p3.y - p1.y) * (p2.x - p1.x) > (p2.y - p1.y) * (p3.x - p1.x);
  return ccw(a, c, d) !== ccw(b, c, d) && ccw(a, b, c) !== ccw(a, b, d);
}

export function buildRandomPlanarGraph(n = 11) {
  const nodes = [];
  let attempts = 0;
  while (nodes.length < n && attempts < 2000) {
    attempts++;
    const x = 0.12 + Math.random() * 0.76;
    const y = 0.12 + Math.random() * 0.76;
    let ok = true;
    for (const nd of nodes) {
      if (Math.hypot(nd.x - x, nd.y - y) < 0.17) {
        ok = false;
        break;
      }
    }
    if (ok) nodes.push({ x, y, label: String(nodes.length) });
  }
  const actualN = nodes.length;

  // Candidate edges sorted by Euclidean length (produces clean planar embeddings)
  const candidates = [];
  for (let i = 0; i < actualN; i++) {
    for (let j = i + 1; j < actualN; j++) {
      candidates.push({
        u: i,
        v: j,
        d: Math.hypot(nodes[i].x - nodes[j].x, nodes[i].y - nodes[j].y),
      });
    }
  }
  candidates.sort((a, b) => a.d - b.d);

  const edges = [];
  const parent = Array.from({ length: actualN }, (_, i) => i);
  const find = (x) => (parent[x] === x ? x : (parent[x] = find(parent[x])));
  const union = (a, b) => {
    const ra = find(a);
    const rb = find(b);
    if (ra !== rb) {
      parent[ra] = rb;
      return true;
    }
    return false;
  };

  const crossesExisting = (u, v) => {
    for (const [a, b] of edges) {
      if (a === u || a === v || b === u || b === v) continue;
      if (segmentsIntersect(nodes[u], nodes[v], nodes[a], nodes[b])) return true;
    }
    return false;
  };

  // First add MST edges for connectivity, then add non-crossing chords with probability 0.55
  const extras = [];
  for (const c of candidates) {
    if (union(c.u, c.v)) {
      edges.push([c.u, c.v]);
    } else {
      extras.push(c);
    }
  }
  const targetEdges = Math.min(2 * actualN - 4, Math.floor(actualN * 1.65));
  for (const c of extras) {
    if (edges.length >= targetEdges) break;
    if (Math.random() < 0.6 && !crossesExisting(c.u, c.v)) {
      edges.push([c.u, c.v]);
    }
  }

  return normalizeGraph({
    id: 'random-planar',
    name: `Random Planar (${actualN} nodes)`,
    subtitle: 'Planar · c ≤ 3 guaranteed',
    copNumber: null,
    description:
      'Randomly generated non-crossing planar graph. By Aigner & Fromme’s theorem, its cop number is always at most 3.',
    nodes,
    edges,
  });
}

export function buildRandomERGraph(n = 10, p = 0.34) {
  const nodes = [];
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (2 * Math.PI * i) / n;
    const r = 0.36 + (i % 2 === 0 ? 0.03 : -0.04);
    nodes.push({ x: 0.5 + r * Math.cos(a), y: 0.5 + r * Math.sin(a), label: String(i) });
  }
  const edges = [];
  const parent = Array.from({ length: n }, (_, i) => i);
  const find = (x) => (parent[x] === x ? x : (parent[x] = find(parent[x])));

  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      if (Math.random() < p) {
        edges.push([i, j]);
        const ra = find(i);
        const rb = find(j);
        if (ra !== rb) parent[ra] = rb;
      }
    }
  }
  // Ensure connectivity
  for (let i = 1; i < n; i++) {
    if (find(0) !== find(i)) {
      const target = Math.floor(Math.random() * i);
      edges.push([target, i]);
      parent[find(i)] = find(target);
    }
  }

  return normalizeGraph({
    id: 'random-er',
    name: `Erdős–Rényi G(${n}, ${p})`,
    subtitle: `${n} nodes, ${edges.length} edges`,
    copNumber: null,
    description: `Connected random Erdős–Rényi graph G(${n}, ${p}).`,
    nodes,
    edges,
  });
}

// ---------- Research Paper Presets (Papers 1–6) ----------

/**
 * Paper 1 (Def. 4.1): Guarded-Escape Clock-and-Ratchet Oriented Graph G(a, b)
 * Purely oriented (0 bidirected edges), 1-cop-win, exact capture time (a-1)(b-1) + 2.
 */
export function buildDigraphGab(a = 3, b = 4) {
  // Vertices: p_0..p_{a-1} (0..a-1), e (a), q_0..q_{b-1} (a+1..a+b), h (a+b+1)
  const nodes = [];
  const edges = [];
  const eIdx = a;
  const qBase = a + 1;
  const hIdx = a + b + 1;

  for (let i = 0; i < a; i++) {
    nodes.push({
      x: 0.14 + (i / a) * 0.64,
      y: 0.78,
      label: `p${i}`,
    });
  }
  nodes.push({ x: 0.86, y: 0.78, label: 'e' });

  for (let j = 0; j < b; j++) {
    nodes.push({
      x: 0.16 + (j / (b - 1)) * 0.66,
      y: 0.44,
      label: `q${j}`,
    });
  }
  nodes.push({ x: 0.50, y: 0.12, label: 'h' });

  // (i) Ratchet-escape cycle C_{a+1}
  for (let i = 0; i < a - 1; i++) edges.push([i, i + 1]);
  edges.push([a - 1, eIdx]);
  edges.push([eIdx, 0, { curve: 0.15 }]);

  // (ii) Clock cycle C_b
  for (let j = 0; j < b - 1; j++) edges.push([qBase + j, qBase + j + 1]);
  edges.push([qBase + b - 1, qBase, { curve: -0.14 }]);

  // (iii) Guard arcs q_j -> e
  for (let j = 0; j < b; j++) edges.push([qBase + j, eIdx]);

  // (iv) Attack arcs q_{(-i) mod b} -> p_i
  for (let i = 0; i < a; i++) {
    const qj = (((-i) % b) + b) % b;
    edges.push([qBase + qj, i]);
  }

  // (v) Source hub h -> q_j and h -> e
  for (let j = 0; j < b; j++) edges.push([hIdx, qBase + j]);
  edges.push([hIdx, eIdx, { curve: -0.22 }]);

  const exactCapt = (a - 1) * (b - 1) + 2;
  return normalizeGraph({
    id: `digraph-g${a}${b}`,
    name: `Oriented G(${a},${b}) (${a + b + 2}V)`,
    subtitle: `Purely oriented · c⃗ = 1 · capt = ${exactCapt}`,
    directed: true,
    copNumber: 1,
    description: `Paper 1 Clock-and-Ratchet oriented graph G(${a},${b}) with 0 bidirected edges: 1-cop-win with exact capture time (a−1)(b−1)+2 = ${exactCapt} (quadratic family achieving n²/4).`,
    nodes,
    edges,
  });
}

/**
 * Paper 1 (Def. 5.1): Minimal Bidirected-Edge Strongly Connected Digraph SC*(a, b)
 * Strongly connected with unique bidirected edge {e, h}, 1-cop-win, exact capture time (a-2)(b-1) + 4.
 */
export function buildDigraphSCStar(a = 3, b = 4) {
  // Vertices: p_0..p_{a-1} (0..a-1), e (a), e2 (a+1), q_0..q_{b-1} (a+2..a+b+1), h (a+b+2)
  const nodes = [];
  const edges = [];
  const eIdx = a;
  const e2Idx = a + 1;
  const qBase = a + 2;
  const hIdx = a + b + 2;

  for (let i = 0; i < a; i++) {
    nodes.push({
      x: 0.14 + (i / a) * 0.64,
      y: 0.70,
      label: `p${i}`,
    });
  }
  nodes.push({ x: 0.86, y: 0.70, label: 'e' });
  nodes.push({ x: 0.50, y: 0.90, label: 'e₂' });

  for (let j = 0; j < b; j++) {
    nodes.push({
      x: 0.16 + (j / (b - 1)) * 0.66,
      y: 0.40,
      label: `q${j}`,
    });
  }
  nodes.push({ x: 0.50, y: 0.10, label: 'h' });

  // Ratchet-escape cycle
  for (let i = 0; i < a - 1; i++) edges.push([i, i + 1]);
  edges.push([a - 1, eIdx]);
  edges.push([eIdx, 0, { curve: 0.12 }]);

  // Clock cycle
  for (let j = 0; j < b - 1; j++) edges.push([qBase + j, qBase + j + 1]);
  edges.push([qBase + b - 1, qBase, { curve: -0.14 }]);

  // Guard arcs q_j -> e
  for (let j = 0; j < b; j++) edges.push([qBase + j, eIdx]);

  // Attack arcs q_{(-i) mod b} -> p_i
  for (let i = 0; i < a; i++) {
    const qj = (((-i) % b) + b) % b;
    edges.push([qBase + qj, i]);
  }

  // Hub h -> q_j, h <-> e (unique bidirected edge!)
  for (let j = 0; j < b; j++) edges.push([hIdx, qBase + j]);
  edges.push([hIdx, eIdx, { curve: -0.22 }]);
  edges.push([eIdx, hIdx, { curve: 0.22 }]);

  // Anti-shortcut vertex e2: p_i -> e2 (i>=1), e2 -> p_0, q_j -> e2, h -> e2
  for (let i = 1; i < a; i++) edges.push([i, e2Idx]);
  edges.push([e2Idx, 0]);
  for (let j = 0; j < b; j++) edges.push([qBase + j, e2Idx]);
  edges.push([hIdx, e2Idx, { curve: 0.28 }]);

  const exactCapt = (a - 2) * (b - 1) + 4;
  return normalizeGraph({
    id: `digraph-sc${a}${b}`,
    name: `SC*(${a},${b}) (${a + b + 3}V)`,
    subtitle: `Strongly connected · 1 bidir edge · capt = ${exactCapt}`,
    directed: true,
    copNumber: 1,
    description: `Paper 1 strongly connected 1-cop-win digraph SC*(${a},${b}) with a single bidirected edge {e, h} (provably minimal!) and exact capture time (a−2)(b−1)+4 = ${exactCapt}.`,
    nodes,
    edges,
  });
}

/**
 * Paper 3 (Def. 6.1): Planar 2-connected cop-win Double-Fan F_m (2m+1 vertices)
 * rad(F_m) = 2, diam(F_m) = 4 (m>=5), dmg(F_m) = 3 > rad(F_m) for m>=7!
 */
export function buildDoubleFan(m = 7) {
  const nodes = [{ x: 0.50, y: 0.86, label: '0' }];
  const edges = [];
  const startAng = Math.PI * 0.88;
  const endAng = Math.PI * 0.12;
  const rInner = 0.34;
  const rOuter = 0.62;

  // a_1..a_m (indices 1..m)
  for (let i = 1; i <= m; i++) {
    const ang = startAng + ((i - 1) / (m - 1)) * (endAng - startAng);
    nodes.push({
      x: 0.50 + rInner * Math.cos(ang),
      y: 0.84 - rInner * Math.sin(ang),
      label: `a${i}`,
    });
    edges.push([0, i]);
  }
  // b_1..b_m (indices m+1..2m)
  for (let i = 1; i <= m; i++) {
    const ang = startAng + ((i - 1) / (m - 1)) * (endAng - startAng);
    nodes.push({
      x: 0.50 + rOuter * Math.cos(ang) * 0.72,
      y: 0.84 - rOuter * Math.sin(ang) * 1.15,
      label: `b${i}`,
    });
  }
  for (let i = 1; i < m; i++) {
    edges.push([i, i + 1]); // inner path
    edges.push([m + i, m + i + 1]); // outer path
    edges.push([i, m + i + 1]); // diagonal
  }
  for (let i = 1; i <= m; i++) {
    edges.push([i, m + i]); // radial
  }

  const dmg = m >= 7 ? 3 : 2;
  return normalizeGraph({
    id: `double-fan${m}`,
    name: `Double-Fan F${m} (${2 * m + 1}V)`,
    subtitle: `Planar cop-win · rad = 2 · dmg = ${dmg}`,
    copNumber: 1,
    damageNumber: dmg,
    treewidth: 3,
    description:
      m >= 7
        ? `Paper 3 Double-Fan F${m}: planar, 2-connected, cop-win (c = 1) with rad = 2 but dmg(F${m}) = 3 > rad(F${m}), refuting dmg ≤ rad! Static guarding fails (dmg_stat = ${m - 2}).`
        : `Paper 3 Double-Fan F${m}: compact planar 2-connected cop-win benchmark (rad = 2, diam = 4, dmg = ${dmg}).`,
    nodes,
    edges,
  });
}

/**
 * Paper 3 (Thm 4.1): Strong Product P_5 ⊠ P_3 (15V, Helly cop-win, dmg = 2)
 */
export function buildStrongProductP5P3() {
  const rows = 3;
  const cols = 5;
  const nodes = [];
  const edges = [];
  const padX = 0.12;
  const padY = 0.20;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const id = r * cols + c;
      nodes.push({
        x: padX + (c / (cols - 1)) * (1 - 2 * padX),
        y: padY + (r / (rows - 1)) * (1 - 2 * padY),
        label: String(id),
      });
    }
  }
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const u = r * cols + c;
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          if (dr === 0 && dc === 0) continue;
          const nr = r + dr;
          const nc = c + dc;
          if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) {
            const v = nr * cols + nc;
            if (u < v) edges.push([u, v]);
          }
        }
      }
    }
  }
  return normalizeGraph({
    id: 'strong-p5p3',
    name: 'Strong Product P₅ ⊠ P₃ (15V)',
    subtitle: 'Helly cop-win · c = 1 · dmg = 1',
    copNumber: 1,
    damageNumber: 1,
    treewidth: 5,
    description:
      'Paper 3 Helly / Strong Product cop-win benchmark P₅ ⊠ P₃: coordinatewise parallel pursuit yields capt = max(2, 1) = 2 and dmg(P₅ ⊠ P₃) ≤ capt − 1 = 1 (beating static damage = 6).',
    nodes,
    edges,
  });
}

/**
 * Paper 4 (Thm 4.1): 12-vertex 5-regular Planar Icosahedron I
 * Classic c(I) = 3; open-surrounding s(I) = 5; closed-surrounding σ⁺(I) = 6 (1 move from {0,1,2} ∪ {8,9,11}).
 */
export function buildIcosahedron() {
  const nodes = [
    { x: 0.50, y: 0.50, label: '0' },  // north pole
    { x: 0.38, y: 0.36, label: '1' },  // upper pentagon
    { x: 0.62, y: 0.36, label: '2' },
    { x: 0.68, y: 0.56, label: '3' },
    { x: 0.50, y: 0.68, label: '4' },
    { x: 0.32, y: 0.56, label: '5' },
    { x: 0.50, y: 0.12, label: '6' },  // lower pentagon
    { x: 0.84, y: 0.38, label: '7' },
    { x: 0.72, y: 0.84, label: '8' },
    { x: 0.28, y: 0.84, label: '9' },
    { x: 0.16, y: 0.38, label: '10' },
    { x: 0.90, y: 0.86, label: '11' }, // south pole (outer face)
  ];
  const edges = [
    [0, 1], [0, 2], [0, 3], [0, 4], [0, 5],
    [1, 2], [2, 3], [3, 4], [4, 5], [5, 1],
    [1, 6], [2, 6], [2, 7], [3, 7], [3, 8],
    [4, 8], [4, 9], [5, 9], [5, 10], [1, 10],
    [6, 7], [7, 8], [8, 9], [9, 10], [10, 6],
    [11, 7], [11, 8],
    [11, 6, { wrap: true, bendX: 0.24, bendY: -0.18 }],
    [11, 9, { wrap: true, bendX: 0.0, bendY: 0.12 }],
    [11, 10, { wrap: true, bendX: -0.26, bendY: 0.24 }],
  ];
  return normalizeGraph({
    id: 'icosahedron',
    name: 'Icosahedron I (12V)',
    subtitle: 'Planar 5-regular · c = 3 · s(I) = 5 · σ⁺ = 6',
    copNumber: 3,
    surroundingNumber: 5,
    treewidth: 6,
    description:
      'Paper 4 planar triangulation benchmark: 5-regular icosahedron with c(I) = 3, open-surrounding s(I) = 5, and closed-surrounding σ⁺(I) = 6 (antipodal triangles {0,1,2} & {8,9,11} surround any robber in 1 move).',
    nodes,
    edges,
  });
}

/**
 * Paper 4: 6-vertex 4-regular Planar Octahedron K_{2,2,2} (s = 4, fast exact solver!)
 */
export function buildOctahedron() {
  const nodes = [
    { x: 0.50, y: 0.14, label: '0' }, // outer triangle
    { x: 0.16, y: 0.80, label: '1' },
    { x: 0.84, y: 0.80, label: '2' },
    { x: 0.50, y: 0.64, label: '3' }, // inner inverted triangle
    { x: 0.64, y: 0.42, label: '4' },
    { x: 0.36, y: 0.42, label: '5' },
  ];
  const edges = [
    [0, 1], [1, 2], [2, 0],
    [3, 4], [4, 5], [5, 3],
    [0, 4], [0, 5],
    [1, 3], [1, 5],
    [2, 3], [2, 4],
  ];
  return normalizeGraph({
    id: 'octahedron',
    name: 'Octahedron K₂,₂,₂ (6V)',
    subtitle: 'Planar 4-regular · c = 2 · s = 4',
    copNumber: 2,
    surroundingNumber: 4,
    treewidth: 4,
    description:
      'Compact 4-regular planar triangulation (Octahedron): classic c = 2, but surrounding a robber requires s = 4 cops (exact retrograde solver runs instantly!).',
    nodes,
    edges,
  });
}

/**
 * Paper 6 (Thm 4.2): Crown Graph Crown_m = K_{m,m} - M (Hall surplus t = m - 2)
 * For m = 4: 8V, t = 2, Z(Crown_4) = 5, h(Crown_4) = 3, ℓ_3(Crown_4) = 4.
 */
export function buildCrownGraph(m = 4) {
  const nodes = [];
  const edges = [];
  for (let i = 0; i < m; i++) {
    const y = 0.16 + (i / (m - 1)) * 0.68;
    nodes.push({ x: 0.24, y, label: `a${i + 1}` });
  }
  for (let i = 0; i < m; i++) {
    const y = 0.16 + (i / (m - 1)) * 0.68;
    nodes.push({ x: 0.76, y, label: `b${i + 1}` });
  }
  for (let i = 0; i < m; i++) {
    for (let j = 0; j < m; j++) {
      if (i !== j) edges.push([i, m + j]);
    }
  }
  return normalizeGraph({
    id: `crown${m}`,
    name: `Crown Graph K${m},${m}−M (${2 * m}V)`,
    subtitle: `Hall surplus t = ${m - 2} · Z = ${m} · h = ${m - 1}`,
    copNumber: 2,
    zeroForcing: m,
    hunterNumber: m - 1,
    treewidth: m,
    description: `Paper 6 Bridge 2 (Hall Surplus): Crown_${m} = K_{${m},${m}} − M has non-saturating Hall surplus t = ${m - 2}, achieving exact equality h = t + 1 = ${m - 1} and ℓ_${m - 1} = 4 probes.`,
    nodes,
    edges,
  });
}

/**
 * Paper 6 (Thm 3.2): Path Power P_6^2 (6V)
 * Refutes h(G) ≤ Z(G): Zero Forcing Z(P_6^2) = 2 < 3 = h(P_6^2) = Z(P_6^2) + 1!
 */
export function buildPathPowerP62() {
  const n = 6;
  const nodes = [];
  const edges = [];
  for (let i = 0; i < n; i++) {
    nodes.push({
      x: 0.10 + (i / (n - 1)) * 0.80,
      y: i % 2 === 0 ? 0.36 : 0.64,
      label: String(i + 1),
    });
  }
  for (let i = 0; i < n; i++) {
    if (i + 1 < n) edges.push([i, i + 1]);
    if (i + 2 < n) edges.push([i, i + 2]);
  }
  return normalizeGraph({
    id: 'path-power-p6-2',
    name: 'Path Power P₆² (6V)',
    subtitle: 'Refutes h ≤ Z · Z = 2 < h = 3',
    copNumber: 1,
    zeroForcing: 2,
    hunterNumber: 3,
    treewidth: 2,
    description:
      'Paper 6 Bridge 1 (Zero Forcing): P₆² has Zero Forcing number Z(P₆²) = 2 (vertices {1, 2} force the whole graph), yet 2 hunters can NEVER catch the fox — h(P₆²) = 3 = Z + 1!',
    nodes,
    edges,
  });
}

/**
 * Paper 6 (Thm 3.4): Clique Corona K_4 ○ K_1 (8V)
 * Demonstrates unbounded separation Z(G) - h(G): Z(K_4 ○ K_1) = 3, h(K_4 ○ K_1) = 2.
 */
export function buildCliqueCoronaK4() {
  const m = 4;
  const nodes = [];
  const edges = [];
  const rIn = 0.20;
  const rOut = 0.40;
  for (let i = 0; i < m; i++) {
    const a = -Math.PI / 4 + (2 * Math.PI * i) / m;
    nodes.push({
      x: 0.50 + rIn * Math.cos(a),
      y: 0.50 + rIn * Math.sin(a),
      label: `c${i + 1}`,
    });
  }
  for (let i = 0; i < m; i++) {
    const a = -Math.PI / 4 + (2 * Math.PI * i) / m;
    nodes.push({
      x: 0.50 + rOut * Math.cos(a),
      y: 0.50 + rOut * Math.sin(a),
      label: `ℓ${i + 1}`,
    });
  }
  for (let i = 0; i < m; i++) {
    for (let j = i + 1; j < m; j++) edges.push([i, j]);
    edges.push([i, m + i]);
  }
  return normalizeGraph({
    id: 'clique-corona-k4',
    name: 'Clique Corona K₄ ○ K₁ (8V)',
    subtitle: 'Z = 3, h = 3, Z₋ = 0 (unbounded h − Z₋)',
    copNumber: 1,
    zeroForcing: 3,
    hunterNumber: 3,
    treewidth: 3,
    description:
      'Paper 6 Bridge 1: Clique Corona K₄ ○ K₁ attaches a pendant leaf to each clique vertex, giving Z = 3 and h = 3 while skew zero forcing Z₋ = 0 (unbounded gap h − Z₋ = m − 1 → ∞).',
    nodes,
    edges,
  });
}

export const CURATED_GRAPHS = [
  { id: 'tree10', label: 'Tree (10) — c = 1', build: buildTree10 },
  { id: 'chordal', label: 'Chordal (8) — c = 1', build: buildChordalGraph },
  { id: 'c6', label: 'Cycle C₆ — c = 2', build: () => buildCycleGraph(6) },
  { id: 'grid4x4', label: 'Grid 4×4 — c = 2', build: () => buildGridGraph(4, 4) },
  { id: 'cube', label: 'Cube Q₃ — c = 2', build: buildCubeQ3 },
  { id: 'petersen', label: 'Petersen — c = 3', build: buildPetersenGraph },
  { id: 'dodecahedron', label: 'Dodecahedron — c = 3', build: buildDodecahedron },
  { id: 'torus4x4', label: 'Torus 4×4 — c = 3', build: () => buildTorusGraph(4, 4) },
  // Directed Graphs (Paper 1)
  { id: 'digraph-g34', label: 'Oriented G(3,4) — c⃗ = 1, capt = 8', build: () => buildDigraphGab(3, 4) },
  { id: 'digraph-sc34', label: 'SC*(3,4) — 1 Bidir, capt = 7', build: () => buildDigraphSCStar(3, 4) },
  { id: 'digraph-sc44', label: 'SC*(4,4) — 1 Bidir, capt = 10', build: () => buildDigraphSCStar(4, 4) },
  // Damage & Surrounding (Papers 2–4)
  { id: 'double-fan7', label: 'Double-Fan F₇ — dmg = 3 > rad', build: () => buildDoubleFan(7) },
  { id: 'double-fan5', label: 'Double-Fan F₅ — rad = 2, dmg = 2', build: () => buildDoubleFan(5) },
  { id: 'strong-p5p3', label: 'Strong Product P₅ ⊠ P₃ — Helly', build: buildStrongProductP5P3 },
  { id: 'icosahedron', label: 'Icosahedron (12) — s = 5, σ⁺ = 6', build: buildIcosahedron },
  { id: 'octahedron', label: 'Octahedron (6) — s = 4', build: buildOctahedron },
  // Fox in a Hole / Hunter–Rabbit (Papers 5–6)
  { id: 'p5', label: 'Path P₅ (5-Hole Fox)', build: () => buildPathGraph(5) },
  { id: 'p7', label: 'Path P₇ (7-Hole Fox)', build: () => buildPathGraph(7) },
  { id: 'caterpillar', label: 'Caterpillar Tree (9)', build: buildCaterpillarGraph },
  { id: 'spider333', label: 'Spider S₃,₃,₃ (10) — Uncatchable', build: buildSpiderS333 },
  { id: 'spider222', label: 'Spider S₂,₂,₂ (7)', build: buildSpiderS222 },
  { id: 'c4', label: 'Cycle C₄ — c = 2', build: () => buildCycleGraph(4) },
  { id: 'c5', label: 'Cycle C₅ — c = 2', build: () => buildCycleGraph(5) },
  { id: 'crown4', label: 'Crown K₄,₄−M — Z = 4, h = 3', build: () => buildCrownGraph(4) },
  { id: 'path-power-p6-2', label: 'Path Power P₆² — Z = 2 < h = 3', build: buildPathPowerP62 },
  { id: 'clique-corona-k4', label: 'Clique Corona K₄ ○ K₁ — Z = 3, h = 3', build: buildCliqueCoronaK4 },
];

export function getGraphById(id) {
  const entry = CURATED_GRAPHS.find((g) => g.id === id);
  if (entry) return entry.build();
  if (id === 'random-planar') return buildRandomPlanarGraph();
  if (id === 'random-er') return buildRandomERGraph();
  return buildCycleGraph(6);
}
