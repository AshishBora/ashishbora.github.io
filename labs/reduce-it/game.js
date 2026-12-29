// Pure graph-reduction game engine for ReduceIt (shared across Web & Android WebView)
(function (root) {
  'use strict';

  const INF = 2147483647;
  const MIN_ZOOM = 0.25;
  const MAX_ZOOM = 4.0;

  class Vertex {
    constructor(x, y) {
      this.x = x;
      this.y = y;
      this.id = -1;
      this.status = 0; // 0 = unselected (red), 1 = selected (green)
      this.neighbors = new Set();
    }
  }

  // Independently verified achievable Par move counts (n + 2*k_Delta) for Puzzles 1..100
  // (exact 0-1 BFS on small pure/low-Delta levels; verified deg-4-drop + multi-start solver on all 100)
  const PAR_MOVES = [
    3, 4, 5, 6, 7, 10, 9, 10, 15, 22,
    23, 16, 21, 40, 33, 44, 41, 38, 53, 42,
    53, 58, 81, 72, 75, 92, 99, 138, 77, 108,
    127, 218, 167, 118, 157, 142, 143, 186, 179, 170,
    161, 260, 227, 192, 193, 230, 281, 214, 221, 336,
    265, 274, 361, 296, 301, 332, 371, 322, 425, 434,
    353, 396, 419, 460, 495, 464, 479, 504, 471, 550,
    503, 556, 619, 514, 569, 586, 617, 836, 709, 548,
    615, 738, 757, 526, 567, 1122, 729, 628, 829, 854,
    1139, 790, 903, 892, 1001, 1174, 1053, 1322, 957, 1104
  ];

  function getParMoves(puzzleNum) {
    if (puzzleNum >= 1 && puzzleNum <= PAR_MOVES.length) {
      return PAR_MOVES[puzzleNum - 1];
    }
    return null;
  }

  function computeStars(moves, par) {
    if (typeof moves !== 'number' || !Number.isFinite(moves) || moves < 0 || moves >= INF) {
      return 0;
    }
    if (typeof par !== 'number' || !Number.isFinite(par) || par <= 0) {
      return 1;
    }
    if (moves <= par) return 3;
    const twoStarMax = Math.max(par + 4, Math.ceil(par * 1.25));
    if (moves <= twoStarMax) return 2;
    return 1;
  }

  function formatStars(stars) {
    const s = Math.max(0, Math.min(3, Math.floor(stars || 0)));
    return '\u2605'.repeat(s) + '\u2606'.repeat(3 - s);
  }

  function formatTime(ms) {
    if (typeof ms !== 'number' || !Number.isFinite(ms) || ms < 0 || ms >= INF) {
      return '--:--';
    }
    const totalSec = Math.floor(ms / 1000);
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return mins + ':' + (secs < 10 ? '0' + secs : String(secs));
  }

  class Puzzle {
    constructor() {
      this.vertices = new Set();
      this.moves = 0;
      this.bestMoves = INF;
      this.elapsedMs = 0;
      this.bestTimeMs = INF;
      this.bestStars = 0;
    }

    initFromData(data, parMoves) {
      this.vertices = new Set();
      this.moves = typeof data.moves === 'number' ? data.moves : 0;
      this.bestMoves = typeof data.bestMoves === 'number' ? data.bestMoves : INF;
      this.elapsedMs = typeof data.elapsedMs === 'number' && Number.isFinite(data.elapsedMs) && data.elapsedMs >= 0
        ? data.elapsedMs : 0;
      this.bestTimeMs = typeof data.bestTimeMs === 'number' && Number.isFinite(data.bestTimeMs) && data.bestTimeMs >= 0
        ? data.bestTimeMs : INF;
      const savedStars = typeof data.bestStars === 'number' && Number.isFinite(data.bestStars)
        ? Math.max(0, Math.min(3, Math.floor(data.bestStars))) : 0;
      const inferredStars = (this.bestMoves < INF && parMoves) ? computeStars(this.bestMoves, parMoves) : 0;
      this.bestStars = Math.max(savedStars, inferredStars);

      const list = [];
      for (let i = 0; i < data.n; i++) {
        const pos = data.positions[i];
        const v = new Vertex(pos[0], pos[1]);
        list.push(v);
        this.vertices.add(v);
      }

      for (let i = 0; i < data.n; i++) {
        const nbrIds = data.neighbors[i] || [];
        const nbrs = new Set();
        for (const j of nbrIds) {
          if (list[j] && list[j] !== list[i]) {
            nbrs.add(list[j]);
          }
        }
        list[i].neighbors = nbrs;
      }
    }

    toData() {
      const list = Array.from(this.vertices);
      for (let i = 0; i < list.length; i++) {
        list[i].id = i;
      }
      const positions = list.map((v) => [v.x, v.y]);
      const neighbors = list.map((v) => Array.from(v.neighbors).map((n) => n.id));
      return {
        n: list.length,
        moves: this.moves,
        bestMoves: this.bestMoves,
        elapsedMs: Math.round(this.elapsedMs),
        bestTimeMs: this.bestTimeMs,
        bestStars: this.bestStars,
        positions,
        neighbors,
      };
    }

    wyeDelta(wyeVertex) {
      const nbrs = Array.from(wyeVertex.neighbors);
      for (const v1 of nbrs) {
        for (const v2 of nbrs) {
          if (v1 !== v2) {
            v1.neighbors.add(v2);
          }
        }
      }
      for (const v of nbrs) {
        v.neighbors.delete(wyeVertex);
      }
      this.vertices.delete(wyeVertex);
      this.moves += 1;
    }

    isDelta(selectedSet) {
      if (selectedSet.size !== 3) return false;
      const arr = Array.from(selectedSet);
      for (const v1 of arr) {
        for (const v2 of arr) {
          if (v1 !== v2 && !v1.neighbors.has(v2)) {
            return false;
          }
        }
      }
      return true;
    }

    deltaWye(selectedSet) {
      let xSum = 0;
      let ySum = 0;
      for (const v of selectedSet) {
        xSum += v.x;
        ySum += v.y;
      }
      const wyeVertex = new Vertex(xSum / 3.0, ySum / 3.0);
      this.vertices.add(wyeVertex);

      for (const v of selectedSet) {
        v.neighbors.add(wyeVertex);
        wyeVertex.neighbors.add(v);
      }
      for (const v1 of selectedSet) {
        for (const v2 of selectedSet) {
          if (v1 !== v2) {
            v1.neighbors.delete(v2);
          }
        }
      }
      this.moves += 1;
    }

    edgeCount() {
      let degSum = 0;
      for (const v of this.vertices) {
        degSum += v.neighbors.size;
      }
      return Math.floor(degSum / 2);
    }

    spreadToBounds(targetMinX, targetMaxX, targetMinY, targetMaxY) {
      if (this.vertices.size === 0) return;
      const cx = (targetMinX + targetMaxX) / 2.0;
      const cy = (targetMinY + targetMaxY) / 2.0;
      if (this.vertices.size === 1) {
        const only = this.vertices.values().next().value;
        only.x = cx;
        only.y = cy;
        return;
      }
      let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
      for (const v of this.vertices) {
        if (v.x < minX) minX = v.x;
        if (v.x > maxX) maxX = v.x;
        if (v.y < minY) minY = v.y;
        if (v.y > maxY) maxY = v.y;
      }
      const spanX = maxX - minX;
      const spanY = maxY - minY;
      const targetW = targetMaxX - targetMinX;
      const targetH = targetMaxY - targetMinY;
      for (const v of this.vertices) {
        v.x = spanX > 1e-3 ? targetMinX + ((v.x - minX) / spanX) * targetW : cx;
        v.y = spanY > 1e-3 ? targetMinY + ((v.y - minY) / spanY) * targetH : cy;
      }
    }

    updateBestMoves() {
      this.bestMoves = Math.min(this.bestMoves, this.moves);
    }

    bestMovesString() {
      return this.bestMoves === INF ? '__' : String(this.bestMoves);
    }

    updateBestTime() {
      const current = Math.max(0, Math.round(this.elapsedMs));
      const improved = current < this.bestTimeMs;
      if (improved) {
        this.bestTimeMs = current;
      }
      return improved;
    }

    bestTimeString() {
      return formatTime(this.bestTimeMs);
    }

    updateBestStars(parMoves) {
      const earned = computeStars(this.moves, parMoves);
      if (earned > this.bestStars) {
        this.bestStars = earned;
      }
      return earned;
    }
  }

  class RenderOptions {
    constructor() {
      this.radius = 12; // CSS px (matches ~25 physical px on 2x-3x phones)
      this.offsetX = 24;
      this.offsetY = 24;
      this.zoom = 1.0;
      this.radiusZoom = 1.0;
    }

    setZoom(newZoom) {
      this.zoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, newZoom));
      this.radiusZoom = Math.sqrt(this.zoom);
    }

    zoomAround(scaleFactor, focusX, focusY) {
      if (!Number.isFinite(scaleFactor) || scaleFactor <= 0) return;
      const oldZoom = this.zoom;
      this.setZoom(oldZoom * scaleFactor);
      const ratio = this.zoom / oldZoom;
      this.offsetX = focusX - (focusX - this.offsetX) * ratio;
      this.offsetY = focusY - (focusY - this.offsetY) * ratio;
    }

    panBy(dx, dy) {
      this.offsetX += dx;
      this.offsetY += dy;
    }

    resetOffset() {
      this.offsetX = 24;
      this.offsetY = 24;
    }

    screenToGraph(sx, sy) {
      return {
        x: (sx - this.offsetX) / this.zoom,
        y: (sy - this.offsetY) / this.zoom,
      };
    }

    validSqDist() {
      const crm = 2.5;
      const r = (crm * this.radius * this.radiusZoom) / this.zoom;
      return r * r;
    }
  }

  const api = { INF, MIN_ZOOM, MAX_ZOOM, PAR_MOVES, getParMoves, computeStars, formatStars, formatTime, Vertex, Puzzle, RenderOptions };
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.ReduceItEngine = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
