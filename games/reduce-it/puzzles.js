// Deterministic planar Delaunay puzzle generator for ReduceIt (100 solvable puzzles, ~2.5 KB)
(function (root) {
  'use strict';

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function inCircumcircle(p, a, b, c) {
    const ax = a[0] - p[0], ay = a[1] - p[1];
    const bx = b[0] - p[0], by = b[1] - p[1];
    const cx = c[0] - p[0], cy = c[1] - p[1];
    const orient = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    const det =
      (ax * ax + ay * ay) * (bx * cy - cx * by) -
      (bx * bx + by * by) * (ax * cy - cx * ay) +
      (cx * cx + cy * cy) * (ax * by - bx * ay);
    return orient > 0 ? det > 1e-6 : det < -1e-6;
  }

  function delaunayNeighbors(points) {
    const n = points.length;
    const pts = points.concat([[-10000, -10000], [30000, -10000], [-10000, 30000]]);
    let triangles = [[n, n + 1, n + 2]];

    for (let i = 0; i < n; i++) {
      const p = pts[i];
      const bad = [];
      const good = [];
      for (let t = 0; t < triangles.length; t++) {
        const tri = triangles[t];
        if (inCircumcircle(p, pts[tri[0]], pts[tri[1]], pts[tri[2]])) {
          bad.push(tri);
        } else {
          good.push(tri);
        }
      }
      const edgeCount = new Map();
      const edgePairs = new Map();
      for (const tri of bad) {
        const edges = [[tri[0], tri[1]], [tri[1], tri[2]], [tri[2], tri[0]]];
        for (const [u, v] of edges) {
          const key = u < v ? u + ',' + v : v + ',' + u;
          edgeCount.set(key, (edgeCount.get(key) || 0) + 1);
          edgePairs.set(key, [u, v]);
        }
      }
      for (const [key, count] of edgeCount.entries()) {
        if (count === 1) {
          const [u, v] = edgePairs.get(key);
          good.push([u, v, i]);
        }
      }
      triangles = good;
    }

    const adj = Array.from({ length: n }, () => new Set());
    for (const [a, b, c] of triangles) {
      if (a >= n || b >= n || c >= n) continue;
      adj[a].add(b); adj[b].add(a);
      adj[b].add(c); adj[c].add(b);
      adj[c].add(a); adj[a].add(c);
    }
    return adj.map((s) => Array.from(s));
  }

  function generateAllPuzzles() {
    const rand = mulberry32(1337);
    const puzzles = [];
    for (let puzzleNum = 1; puzzleNum <= 100; puzzleNum++) {
      const n = puzzleNum + 2;
      const pts = [];
      const seen = new Set();
      while (pts.length < n) {
        const x = Math.floor(rand() * 760) + 20;
        const y = Math.floor(rand() * 760) + 20;
        const key = x + ',' + y;
        if (!seen.has(key)) {
          seen.add(key);
          pts.push([x, y]);
        }
      }
      puzzles.push({ n, positions: pts, neighbors: delaunayNeighbors(pts) });
    }
    return puzzles;
  }

  root.REDUCE_IT_PUZZLES = generateAllPuzzles();
})(typeof window !== 'undefined' ? window : globalThis);
