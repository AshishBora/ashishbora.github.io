// solver.js — Exact Retrograde Minimax Solver + Heuristic Fallback + Fog-of-War Belief Engine

/**
 * Check if the robber at `robber` is open-surrounded by `cops`:
 * every out-neighbor u of `robber` is occupied by a cop (or isolated vertex occupied).
 */
export function isRobberSurrounded(graph, cops, robber) {
  if (robber === null || robber === undefined) return false;
  const nbrs = graph.adj[robber];
  if (nbrs.length === 0) return cops.includes(robber);
  const copSet = new Set(cops);
  for (let i = 0; i < nbrs.length; i++) {
    if (!copSet.has(nbrs[i])) return false;
  }
  return true;
}

/**
 * Compute all vertices reachable by the robber from `r` in `G \ blockedSet`
 * within `speed` steps (1, 2, or Infinity). Always includes `r` if `r` is not blocked.
 */
export function getRobberReachable(graph, r, blockedCops, speed = 1, allowStayOnBlocked = false) {
  const n = graph.nodes.length;
  const blocked = new Uint8Array(n);
  for (let i = 0; i < blockedCops.length; i++) {
    blocked[blockedCops[i]] = 1;
  }
  if (blocked[r] && !allowStayOnBlocked) return [];

  if (speed === 1) {
    const res = [r];
    const nbrs = graph.adj[r];
    for (let i = 0; i < nbrs.length; i++) {
      const v = nbrs[i];
      if (!blocked[v]) res.push(v);
    }
    return res;
  }

  const visited = new Uint8Array(n);
  const q = new Int32Array(n);
  const d = new Int32Array(n);
  visited[r] = 1;
  q[0] = r;
  d[0] = 0;
  let head = 0;
  let tail = 1;
  const res = [r];

  while (head < tail) {
    const u = q[head];
    const du = d[head];
    head++;
    if (du >= speed) continue;
    const nbrs = graph.adj[u];
    for (let i = 0; i < nbrs.length; i++) {
      const v = nbrs[i];
      if (!visited[v] && !blocked[v]) {
        visited[v] = 1;
        q[tail] = v;
        d[tail] = du + 1;
        tail++;
        res.push(v);
      }
    }
  }
  return res;
}

/**
 * In Helicopter Cops (Seymour-Thomas), when cops move from `oldCops` to `newCops`,
 * stationary cops are `S = oldCops ∩ newCops` (multiset intersection / set intersection).
 * While flying cops are airborne, the robber can dash from `r` along any path in `G \ S`
 * to any vertex not in `newCops`.
 */
export function getHelicopterRobberEscapes(graph, r, oldCops, newCops) {
  const oldSet = new Set(oldCops);
  const stationary = [];
  const newSet = new Set(newCops);
  for (const c of newSet) {
    if (oldSet.has(c)) stationary.push(c);
  }
  // Robber can traverse G \ stationary, and must land outside newCops
  const reachable = getRobberReachable(graph, r, stationary, Infinity);
  return reachable.filter((v) => !newSet.has(v));
}

// ---------- Combination-with-repetition indexing for sorted k-tuples ----------

function binomial(n, k) {
  if (k < 0 || k > n) return 0;
  let res = 1;
  for (let i = 1; i <= k; i++) {
    res = (res * (n - i + 1)) / i;
  }
  return Math.round(res);
}

function enumerateSortedTuples(n, k) {
  const tuples = [];
  const cur = new Array(k);
  function dfs(pos, start) {
    if (pos === k) {
      tuples.push(cur.slice());
      return;
    }
    for (let v = start; v < n; v++) {
      cur[pos] = v;
      dfs(pos + 1, v);
    }
  }
  dfs(0, 0);
  return tuples;
}

function tupleKey(sortedTuple) {
  return sortedTuple.join(',');
}

function normalizeTuple(cops) {
  return cops.slice().sort((a, b) => a - b);
}

function buildCopAdjacency(graph, tuples, keyToIdx, useInAdj = false) {
  const k = tuples[0].length;
  const baseAdj = useInAdj && graph.inAdj ? graph.inAdj : graph.adj;
  const closedAdj = baseAdj.map((nbrs, u) => [u, ...nbrs]);
  const copMoves = new Array(tuples.length);

  for (let idx = 0; idx < tuples.length; idx++) {
    const tup = tuples[idx];
    const nextSet = new Set();
    const cur = new Array(k);

    function gen(pos) {
      if (pos === k) {
        const sorted = cur.slice().sort((a, b) => a - b);
        const nIdx = keyToIdx.get(tupleKey(sorted));
        if (nIdx !== undefined) nextSet.add(nIdx);
        return;
      }
      const opts = closedAdj[tup[pos]];
      for (let i = 0; i < opts.length; i++) {
        cur[pos] = opts[i];
        gen(pos + 1);
      }
    }
    gen(0);
    copMoves[idx] = Array.from(nextSet);
  }
  return copMoves;
}

// ---------- Exact Retrograde Solver (Classic & Fast Robber) ----------

const MAX_EXACT_STATES = 5200;
const MAX_EXACT_WORK = 650000;

/**
 * Solve a graph for `k` cops under `variant`:
 * - 'classic' (robberSpeed = 1)
 * - 'fast2'   (robberSpeed = 2)
 * - 'fastInf' (robberSpeed = Infinity)
 * - 'helicopter' (Seymour-Thomas helicopter cops)
 * - 'fog' (uses classic solver for reference cop number, plus belief-state engine)
 */
export function solveGame(graph, k, variant = 'classic') {
  const n = graph.nodes.length;
  if (n === 0 || k <= 0) {
    return { solved: false, copWin: false, reason: 'invalid' };
  }
  if (k >= n) {
    const initCops = Array.from({ length: k }, (_, i) => i % n);
    return {
      solved: true,
      copWin: true,
      optimalCaptureMoves: 0,
      bestInitialCops: initCops,
      variant,
      k,
      n,
      lookup: () => ({ copWin: true, moves: 0 }),
    };
  }

  if (variant === 'helicopter') {
    return solveHelicopterGame(graph, k);
  }
  if (variant === 'fox') {
    return solveFoxGame(graph, k);
  }

  const isSurrounding = variant === 'surrounding';
  const robberSpeed =
    variant === 'fast2' ? 2 : variant === 'fastInf' ? Infinity : 1;

  const M = binomial(n + k - 1, k);
  const totalStates = M * n;
  const avgDeg =
    graph.adj.reduce((acc, a) => acc + a.length + 1, 0) / Math.max(1, n);
  const estWork = totalStates * Math.pow(avgDeg, k);

  if (totalStates > MAX_EXACT_STATES || estWork > MAX_EXACT_WORK) {
    return {
      solved: false,
      copWin: null,
      optimalCaptureMoves: null,
      bestInitialCops: null,
      variant,
      k,
      n,
      stateCount: totalStates,
    };
  }

  const tuples = enumerateSortedTuples(n, k);
  const keyToIdx = new Map();
  for (let i = 0; i < tuples.length; i++) {
    keyToIdx.set(tupleKey(tuples[i]), i);
  }
  const copMoves = buildCopAdjacency(graph, tuples, keyToIdx, false);
  const revCopMoves = graph.directed
    ? buildCopAdjacency(graph, tuples, keyToIdx, true)
    : copMoves;

  // Precompute robber moves per (cIdx, r)
  const robberMovesCache = new Array(totalStates);
  const needRevRobber = graph.directed || isSurrounding;
  const revRobberMoves = needRevRobber
    ? Array.from({ length: totalStates }, () => [])
    : null;
  const outDegreeR = new Int16Array(totalStates);
  const distC = new Int16Array(totalStates).fill(-1);
  const distR = new Int16Array(totalStates).fill(-1);

  let frontierR = [];
  for (let cIdx = 0; cIdx < M; cIdx++) {
    const cops = tuples[cIdx];
    const copSet = new Uint8Array(n);
    for (let i = 0; i < k; i++) copSet[cops[i]] = 1;

    for (let r = 0; r < n; r++) {
      const s = cIdx * n + r;
      const isWin = isSurrounding
        ? (graph.adj[r].length === 0 ? copSet[r] === 1 : graph.adj[r].every((u) => copSet[u] === 1))
        : copSet[r] === 1;
      if (isWin) {
        distC[s] = 0;
        distR[s] = 0;
        frontierR.push(s);
        robberMovesCache[s] = [];
        outDegreeR[s] = 0;
      } else {
        const moves = getRobberReachable(graph, r, cops, robberSpeed, isSurrounding);
        robberMovesCache[s] = moves;
        outDegreeR[s] = moves.length;
        if (needRevRobber) {
          for (let j = 0; j < moves.length; j++) {
            revRobberMoves[cIdx * n + moves[j]].push(r);
          }
        }
      }
    }
  }

  // Retrograde layered BFS
  let t = 1;
  while (frontierR.length > 0) {
    const frontierC = [];

    // Step A: Cops' turn states winning in t cop moves
    for (let i = 0; i < frontierR.length; i++) {
      const s = frontierR[i];
      const cIdxNext = (s / n) | 0;
      const r = s - cIdxNext * n;
      const prevCops = revCopMoves[cIdxNext];
      for (let j = 0; j < prevCops.length; j++) {
        const cIdx = prevCops[j];
        const prevS = cIdx * n + r;
        if (distC[prevS] === -1) {
          distC[prevS] = t;
          frontierC.push(prevS);
        }
      }
    }

    // Step B: Robber's turn states losing in t cop moves
    const nextFrontierR = [];
    for (let i = 0; i < frontierC.length; i++) {
      const s = frontierC[i];
      const cIdx = (s / n) | 0;
      const prevRobbers = needRevRobber ? revRobberMoves[s] : robberMovesCache[s];
      for (let j = 0; j < prevRobbers.length; j++) {
        const r = prevRobbers[j];
        const prevS = cIdx * n + r;
        if (distR[prevS] === -1) {
          outDegreeR[prevS]--;
          if (outDegreeR[prevS] === 0) {
            distR[prevS] = t;
            nextFrontierR.push(prevS);
          }
        }
      }
    }

    frontierR = nextFrontierR;
    t++;
  }

  // Evaluate initial placement: Cops choose C0, Robber chooses r0, then Cops move
  let bestCopWin = false;
  let bestCaptureMoves = Infinity;
  let bestInitialIdx = 0;

  for (let cIdx = 0; cIdx < M; cIdx++) {
    let worstForCops = 0;
    let robberEscapes = false;
    for (let r = 0; r < n; r++) {
      if (isSurrounding && tuples[cIdx].includes(r)) continue;
      const d = distC[cIdx * n + r];
      if (d === -1) {
        robberEscapes = true;
        break;
      }
      if (d > worstForCops) worstForCops = d;
    }
    if (!robberEscapes && worstForCops < bestCaptureMoves) {
      bestCopWin = true;
      bestCaptureMoves = worstForCops;
      bestInitialIdx = cIdx;
    }
  }

  return {
    solved: true,
    copWin: bestCopWin,
    optimalCaptureMoves: bestCopWin ? bestCaptureMoves : -1,
    bestInitialCops: bestCopWin ? tuples[bestInitialIdx].slice() : null,
    variant,
    k,
    n,
    robberSpeed,
    stateCount: totalStates,
    tuples,
    keyToIdx,
    copMoves,
    distC,
    distR,
    lookup(cops, robber, turn) {
      const sorted = normalizeTuple(cops);
      const cIdx = keyToIdx.get(tupleKey(sorted));
      if (cIdx === undefined) return null;
      const d = turn === 'cops' ? distC[cIdx * n + robber] : distR[cIdx * n + robber];
      return { copWin: d !== -1, moves: d };
    },
  };
}

// ---------- Exact Retrograde Solver for Helicopter Cops (Seymour-Thomas) ----------

function solveHelicopterGame(graph, k) {
  const n = graph.nodes.length;
  const M = binomial(n + k - 1, k);
  const totalStates = M * n;

  if (M > 220 || totalStates > 3000) {
    return {
      solved: false,
      copWin: null,
      optimalCaptureMoves: null,
      bestInitialCops: null,
      variant: 'helicopter',
      k,
      n,
      stateCount: totalStates,
    };
  }

  const tuples = enumerateSortedTuples(n, k);
  const keyToIdx = new Map();
  for (let i = 0; i < tuples.length; i++) {
    keyToIdx.set(tupleKey(tuples[i]), i);
  }

  // Precompute single-cop-flight neighbors for each tuple (sufficient for Seymour-Thomas exactness,
  // and if M <= 70 we allow arbitrary simultaneous flights too!)
  const heliMoves = new Array(M);
  const allowAllFlights = M <= 70;
  for (let i = 0; i < M; i++) {
    if (allowAllFlights) {
      heliMoves[i] = Array.from({ length: M }, (_, j) => j);
    } else {
      const tup = tuples[i];
      const nextSet = new Set([i]);
      for (let slot = 0; slot < k; slot++) {
        for (let v = 0; v < n; v++) {
          const next = tup.slice();
          next[slot] = v;
          next.sort((a, b) => a - b);
          nextSet.add(keyToIdx.get(tupleKey(next)));
        }
      }
      heliMoves[i] = Array.from(nextSet);
    }
  }

  // Value iteration: dist[cIdx * n + r] = min helicopter turns to capture from (C, r) on Cops' turn
  const dist = new Int16Array(totalStates).fill(-1);
  for (let cIdx = 0; cIdx < M; cIdx++) {
    const cops = tuples[cIdx];
    for (let i = 0; i < k; i++) {
      dist[cIdx * n + cops[i]] = 0;
    }
  }

  // Iterative retrograde relaxation
  let changed = true;
  let iter = 0;
  while (changed && iter < n + 5) {
    changed = false;
    iter++;
    const nextDist = dist.slice();

    for (let cIdx = 0; cIdx < M; cIdx++) {
      const cops = tuples[cIdx];
      const moves = heliMoves[cIdx];

      for (let r = 0; r < n; r++) {
        const s = cIdx * n + r;
        if (dist[s] === 0) continue;

        let best = dist[s] === -1 ? Infinity : dist[s];

        for (let m = 0; m < moves.length; m++) {
          const cIdx2 = moves[m];
          const newCops = tuples[cIdx2];
          const escapes = getHelicopterRobberEscapes(graph, r, cops, newCops);

          if (escapes.length === 0) {
            best = 1;
            break;
          }

          let worst = 0;
          let canEscape = false;
          for (let e = 0; e < escapes.length; e++) {
            const d2 = dist[cIdx2 * n + escapes[e]];
            if (d2 === -1) {
              canEscape = true;
              break;
            }
            if (d2 > worst) worst = d2;
          }
          if (!canEscape && worst + 1 < best) {
            best = worst + 1;
          }
        }

        if (best < Infinity && (dist[s] === -1 || best < dist[s])) {
          nextDist[s] = best;
          changed = true;
        }
      }
    }
    dist.set(nextDist);
  }

  // Initial placement evaluation
  let bestCopWin = false;
  let bestCaptureMoves = Infinity;
  let bestInitialIdx = 0;

  for (let cIdx = 0; cIdx < M; cIdx++) {
    let worst = 0;
    let robberEscapes = false;
    for (let r = 0; r < n; r++) {
      const d = dist[cIdx * n + r];
      if (d === -1) {
        robberEscapes = true;
        break;
      }
      if (d > worst) worst = d;
    }
    if (!robberEscapes && worst < bestCaptureMoves) {
      bestCopWin = true;
      bestCaptureMoves = worst;
      bestInitialIdx = cIdx;
    }
  }

  return {
    solved: true,
    copWin: bestCopWin,
    optimalCaptureMoves: bestCopWin ? bestCaptureMoves : -1,
    bestInitialCops: bestCopWin ? tuples[bestInitialIdx].slice() : null,
    variant: 'helicopter',
    k,
    n,
    stateCount: totalStates,
    tuples,
    keyToIdx,
    heliMoves,
    distC: dist,
    distR: dist,
    lookup(cops, robber) {
      const sorted = normalizeTuple(cops);
      const cIdx = keyToIdx.get(tupleKey(sorted));
      if (cIdx === undefined) return null;
      const d = dist[cIdx * n + robber];
      return { copWin: d !== -1, moves: d };
    },
  };
}

/**
 * Compute exact cop number c(G) (or helicopter cop number) by testing k = 1, 2, 3, ...
 * Returns { copNumber, exact, solverResult } or { copNumber: null, exact: false } if intractable.
 */
export function computeCopNumber(graph, variant = 'classic', maxK = 4) {
  for (let k = 1; k <= maxK; k++) {
    const res = solveGame(graph, k, variant);
    if (!res.solved) {
      return { copNumber: null, exact: false, lastTestedK: k - 1 };
    }
    if (res.copWin) {
      return { copNumber: k, exact: true, solverResult: res };
    }
  }
  return { copNumber: null, exact: false, lowerBound: maxK + 1 };
}

// ---------- Fog of War (Invisible Robber) Belief-State Engine ----------

/**
 * Compute closed neighborhood N[S] of a set/array of vertices.
 */
export function closedNeighborhood(graph, verts) {
  const s = new Set();
  for (const v of verts) {
    s.add(v);
    for (const u of graph.adj[v]) s.add(u);
  }
  return s;
}

/**
 * Initialize Fog-of-War belief set after Cops place at `cops` and Robber places at `robber`.
 * Robber is spotted if adjacent to any cop (or captured if on a cop).
 */
export function initFogBelief(graph, cops, robber) {
  const copSet = new Set(cops);
  if (copSet.has(robber)) {
    return { belief: new Set([robber]), spotted: true, captured: true };
  }
  const sensed = closedNeighborhood(graph, cops);
  if (sensed.has(robber)) {
    return { belief: new Set([robber]), spotted: true, captured: false };
  }
  const belief = new Set();
  for (let v = 0; v < graph.nodes.length; v++) {
    if (!sensed.has(v)) belief.add(v);
  }
  return { belief, spotted: false, captured: false };
}

/**
 * Update Fog-of-War belief set after Robber moves (during Robber's turn).
 * Each possible vertex expands by 1 step in G \ cops, then we apply sensor observation.
 */
export function updateFogAfterRobberMove(graph, prevBelief, cops, actualRobber) {
  const copSet = new Set(cops);
  if (copSet.has(actualRobber)) {
    return { belief: new Set([actualRobber]), spotted: true, captured: true };
  }
  const sensed = closedNeighborhood(graph, cops);
  if (sensed.has(actualRobber)) {
    return { belief: new Set([actualRobber]), spotted: true, captured: false };
  }
  const expanded = new Set();
  for (const u of prevBelief) {
    if (!copSet.has(u)) expanded.add(u);
    for (const v of graph.adj[u]) {
      if (!copSet.has(v)) expanded.add(v);
    }
  }
  // Remove anything currently in sensor range (since robber wasn't spotted)
  for (const v of sensed) expanded.delete(v);
  return { belief: expanded, spotted: false, captured: false };
}

/**
 * Update Fog-of-War belief set after Cops move to `newCops`.
 */
export function updateFogAfterCopsMove(graph, prevBelief, newCops, actualRobber) {
  const copSet = new Set(newCops);
  if (copSet.has(actualRobber)) {
    return { belief: new Set([actualRobber]), spotted: true, captured: true };
  }
  const sensed = closedNeighborhood(graph, newCops);
  if (sensed.has(actualRobber)) {
    return { belief: new Set([actualRobber]), spotted: true, captured: false };
  }
  const next = new Set(prevBelief);
  for (const v of sensed) next.delete(v);
  return { belief: next, spotted: false, captured: false };
}

// ---------- AI Move Selection (Exact when solved, strong heuristic fallback) ----------

/**
 * Choose initial placement for `k` cops.
 */
export function chooseInitialCops(graph, k, variant = 'classic', solverResult = null) {
  if (solverResult && solverResult.solved && solverResult.bestInitialCops) {
    return solverResult.bestInitialCops.slice();
  }
  // Heuristic k-center greedy placement: minimize max distance from any vertex to nearest cop
  const n = graph.nodes.length;
  const cops = [];
  // First cop: graph center (minimizes eccentricity, tie-break by max degree)
  let bestFirst = 0;
  let bestScore = Infinity;
  for (let u = 0; u < n; u++) {
    let ecc = 0;
    for (let v = 0; v < n; v++) {
      if (graph.dist[u][v] > ecc) ecc = graph.dist[u][v];
    }
    const score = ecc * 100 - graph.adj[u].length;
    if (score < bestScore) {
      bestScore = score;
      bestFirst = u;
    }
  }
  cops.push(bestFirst);

  while (cops.length < k) {
    let bestV = 0;
    let bestVal = Infinity;
    for (let cand = 0; cand < n; cand++) {
      if (cops.includes(cand) && n > cops.length) continue;
      let maxD = 0;
      let sumD = 0;
      for (let v = 0; v < n; v++) {
        let minD = graph.dist[cand][v];
        for (const c of cops) {
          if (graph.dist[c][v] < minD) minD = graph.dist[c][v];
        }
        if (minD > maxD) maxD = minD;
        sumD += minD;
      }
      const val = maxD * 1000 + sumD * 10 - graph.adj[cand].length;
      if (val < bestVal) {
        bestVal = val;
        bestV = cand;
      }
    }
    cops.push(bestV);
  }
  return cops;
}

/**
 * Choose initial placement for Robber given initial Cops.
 */
export function chooseInitialRobber(graph, cops, variant = 'classic', solverResult = null) {
  const n = graph.nodes.length;
  const copSet = new Set(cops);

  if (solverResult && solverResult.solved && variant !== 'fog') {
    const sorted = normalizeTuple(cops);
    const cIdx = solverResult.keyToIdx?.get(tupleKey(sorted));
    if (cIdx !== undefined) {
      let bestR = -1;
      let bestDist = -2;
      for (let r = 0; r < n; r++) {
        if (copSet.has(r)) continue;
        const d = solverResult.distC[cIdx * n + r];
        if (d === -1) {
          // Escapes forever! Pick highest-distance / highest-degree escaping vertex
          const score = 100000 + minCopDist(graph, cops, r) * 100 + graph.adj[r].length;
          if (score > bestDist) {
            bestDist = score;
            bestR = r;
          }
        } else if (d > bestDist) {
          bestDist = d;
          bestR = r;
        }
      }
      if (bestR !== -1) return bestR;
    }
  }

  // Heuristic: furthest from nearest cop, tie-break by sum of distances + degree
  let bestR = 0;
  let bestScore = -Infinity;
  for (let r = 0; r < n; r++) {
    if (copSet.has(r)) continue;
    const md = minCopDist(graph, cops, r);
    const sd = sumCopDist(graph, cops, r);
    const score = md * 1000 + sd * 10 + graph.adj[r].length * 3;
    if (score > bestScore) {
      bestScore = score;
      bestR = r;
    }
  }
  return bestR;
}

/**
 * Assign target sorted tuple `targetSorted` to individual cops `currentCops`
 * so each cop makes a legal move (adjacent or stay in classic/fast/fog, any vertex in helicopter).
 */
export function matchCopAssignment(graph, currentCops, targetSorted, isHelicopter = false) {
  const k = currentCops.length;
  if (isHelicopter) {
    // Keep as many cops stationary as possible!
    const result = new Array(k).fill(-1);
    const usedTarget = new Uint8Array(k);
    for (let i = 0; i < k; i++) {
      for (let j = 0; j < k; j++) {
        if (!usedTarget[j] && currentCops[i] === targetSorted[j]) {
          result[i] = targetSorted[j];
          usedTarget[j] = 1;
          break;
        }
      }
    }
    let ptr = 0;
    for (let i = 0; i < k; i++) {
      if (result[i] === -1) {
        while (usedTarget[ptr]) ptr++;
        result[i] = targetSorted[ptr];
        usedTarget[ptr] = 1;
      }
    }
    return result;
  }

  // Backtracking matching for small k (k <= 4)
  const used = new Uint8Array(k);
  const assign = new Array(k);
  function isAdjOrSame(u, v) {
    return u === v || graph.adj[u].includes(v);
  }
  function dfs(i) {
    if (i === k) return true;
    for (let j = 0; j < k; j++) {
      if (!used[j] && isAdjOrSame(currentCops[i], targetSorted[j])) {
        used[j] = 1;
        assign[i] = targetSorted[j];
        if (dfs(i + 1)) return true;
        used[j] = 0;
      }
    }
    return false;
  }
  if (dfs(0)) return assign;
  return targetSorted.slice();
}

/**
 * Choose best move for Cops (returns array of length k matching indices of `cops`).
 */
export function chooseCopsMove(
  graph,
  cops,
  robber,
  variant = 'classic',
  solverResult = null,
  fogBelief = null
) {
  const k = cops.length;
  const n = graph.nodes.length;

  // 1. Fog of War mode: only use fogBelief (unless robber is spotted, i.e., belief.size === 1)
  if (variant === 'fog' && fogBelief) {
    if (fogBelief.size === 1) {
      const spottedR = Array.from(fogBelief)[0];
      // Chase spotted robber using classic solver/heuristic
      return chooseCopsMove(graph, cops, spottedR, 'classic', solverResult, null);
    }
    return chooseFogCopsMove(graph, cops, fogBelief);
  }

  // 2. Exact solver lookup
  if (solverResult && solverResult.solved) {
    const sorted = normalizeTuple(cops);
    const cIdx = solverResult.keyToIdx?.get(tupleKey(sorted));
    if (cIdx !== undefined) {
      if (variant === 'helicopter') {
        const moves = solverResult.heliMoves[cIdx];
        let bestTarget = null;
        let bestVal = Infinity;
        for (let m = 0; m < moves.length; m++) {
          const cIdx2 = moves[m];
          const cand = solverResult.tuples[cIdx2];
          const escapes = getHelicopterRobberEscapes(graph, robber, cops, cand);
          if (escapes.length === 0) {
            bestTarget = cand;
            bestVal = 0;
            break;
          }
          let worst = 0;
          let esc = false;
          for (const e of escapes) {
            const d2 = solverResult.distC[cIdx2 * n + e];
            if (d2 === -1) {
              esc = true;
              break;
            }
            if (d2 > worst) worst = d2;
          }
          if (!esc && worst < bestVal) {
            bestVal = worst;
            bestTarget = cand;
          }
        }
        if (bestTarget) {
          return matchCopAssignment(graph, cops, bestTarget, true);
        }
      } else {
        const moves = solverResult.copMoves[cIdx];
        let bestTarget = null;
        let bestVal = Infinity;
        for (let m = 0; m < moves.length; m++) {
          const cIdx2 = moves[m];
          const d = solverResult.distR[cIdx2 * n + robber];
          if (d !== -1 && d < bestVal) {
            bestVal = d;
            bestTarget = solverResult.tuples[cIdx2];
          }
        }
        if (bestTarget) {
          return matchCopAssignment(graph, cops, bestTarget, false);
        }
      }
    }
  }

  // 3. Heuristic fallback (works for any k and any graph size)
  if (variant === 'helicopter') {
    return chooseHelicopterHeuristicCopsMove(graph, cops, robber);
  }
  if (variant === 'surrounding') {
    return chooseSurroundingHeuristicCopsMove(graph, cops, robber);
  }
  const robberSpeed =
    variant === 'fast2' ? 2 : variant === 'fastInf' ? Infinity : 1;
  return chooseHeuristicCopsMove(graph, cops, robber, robberSpeed);
}

function chooseSurroundingHeuristicCopsMove(graph, cops, robber) {
  const k = cops.length;
  const nbrs = graph.adj[robber];
  const current = cops.slice();
  const baseOpts = cops.map((c) => [c, ...graph.adj[c]]);

  function evalSurr(pos) {
    if (isRobberSurrounded(graph, pos, robber)) return 1e9;
    const posSet = new Set(pos);
    let covered = 0;
    for (const u of nbrs) {
      if (posSet.has(u)) covered++;
    }
    let distSum = 0;
    for (const c of pos) {
      let bestD = 999;
      for (const u of nbrs) {
        const d = graph.dist[c][u];
        if (d >= 0 && d < bestD) bestD = d;
      }
      distSum += bestD === 999 ? 20 : bestD;
    }
    return covered * 500 + posSet.size * 40 - distSum * 30;
  }

  for (let pass = 0; pass < 2; pass++) {
    for (let i = 0; i < k; i++) {
      let bestV = current[i];
      let bestScore = -Infinity;
      for (const cand of baseOpts[i]) {
        const trial = current.slice();
        trial[i] = cand;
        const sc = evalSurr(trial);
        if (sc > bestScore) {
          bestScore = sc;
          bestV = cand;
        }
      }
      current[i] = bestV;
    }
  }
  return current;
}

/**
 * Choose best move for Robber.
 * In helicopter mode, `incomingCops` is the new cop configuration landing this turn.
 */
export function chooseRobberMove(
  graph,
  cops,
  robber,
  variant = 'classic',
  solverResult = null,
  incomingCops = null
) {
  const n = graph.nodes.length;

  if (variant === 'helicopter') {
    const targetCops = incomingCops || cops;
    const escapes = getHelicopterRobberEscapes(graph, robber, cops, targetCops);
    if (escapes.length === 0) return robber;

    if (solverResult && solverResult.solved) {
      const sorted = normalizeTuple(targetCops);
      const cIdx = solverResult.keyToIdx?.get(tupleKey(sorted));
      if (cIdx !== undefined) {
        let bestR = escapes[0];
        let bestVal = -2;
        for (const r2 of escapes) {
          const d = solverResult.distC[cIdx * n + r2];
          if (d === -1) {
            const score = 100000 + minCopDist(graph, targetCops, r2) * 100 + graph.adj[r2].length;
            if (score > bestVal) {
              bestVal = score;
              bestR = r2;
            }
          } else if (d > bestVal) {
            bestVal = d;
            bestR = r2;
          }
        }
        return bestR;
      }
    }
    // Heuristic for helicopter robber escape
    let bestR = escapes[0];
    let bestScore = -Infinity;
    for (const r2 of escapes) {
      const score =
        minCopDist(graph, targetCops, r2) * 1000 +
        sumCopDist(graph, targetCops, r2) * 15 +
        graph.adj[r2].length * 20;
      if (score > bestScore) {
        bestScore = score;
        bestR = r2;
      }
    }
    return bestR;
  }

  const isSurrounding = variant === 'surrounding';
  const robberSpeed =
    variant === 'fast2' ? 2 : variant === 'fastInf' ? Infinity : 1;
  const legal = getRobberReachable(graph, robber, cops, robberSpeed, isSurrounding);
  if (legal.length === 0) return robber;

  // Exact lookup (not used in fog unless we want robber to still play smartly; in fog robber sees cops!)
  if (solverResult && solverResult.solved && variant !== 'fog') {
    const sorted = normalizeTuple(cops);
    const cIdx = solverResult.keyToIdx?.get(tupleKey(sorted));
    if (cIdx !== undefined) {
      let bestR = legal[0];
      let bestVal = -2;
      for (const r2 of legal) {
        const d = solverResult.distC[cIdx * n + r2];
        if (d === -1) {
          const score = 100000 + minCopDist(graph, cops, r2) * 100 + graph.adj[r2].length;
          if (score > bestVal) {
            bestVal = score;
            bestR = r2;
          }
        } else if (d > bestVal) {
          bestVal = d;
          bestR = r2;
        }
      }
      return bestR;
    }
  }

  // Heuristic robber: stay safe (dist >= 2 from all cops), maximize distance and escape degree
  let bestR = legal[0];
  let bestScore = -Infinity;
  for (const r2 of legal) {
    const md = minCopDist(graph, cops, r2);
    const sd = sumCopDist(graph, cops, r2);
    let safeNeighbors = 0;
    for (const nb of graph.adj[r2]) {
      if (minCopDist(graph, cops, nb) >= 2) safeNeighbors++;
    }
    const dangerPenalty = md <= 1 ? -100000 : 0;
    const fogBonus = variant === 'fog' && md >= 2 ? 2000 : 0;
    const score = dangerPenalty + fogBonus + md * 1000 + safeNeighbors * 120 + sd * 15 + graph.adj[r2].length * 8;
    if (score > bestScore) {
      bestScore = score;
      bestR = r2;
    }
  }
  return bestR;
}

// ---------- Heuristic Helpers ----------

function minCopDist(graph, cops, v) {
  let md = Infinity;
  for (let i = 0; i < cops.length; i++) {
    const d = graph.dist[cops[i]][v];
    if (d >= 0 && d < md) md = d;
  }
  return md;
}

function sumCopDist(graph, cops, v) {
  let s = 0;
  for (let i = 0; i < cops.length; i++) {
    const d = graph.dist[cops[i]][v];
    if (d >= 0) s += d;
  }
  return s;
}

function evaluateCopsPosition(graph, cops, robber, robberSpeed) {
  if (cops.includes(robber)) return 1e9;
  const escapes = getRobberReachable(graph, robber, cops, robberSpeed);
  // Robber picks worst escape for cops
  let worstForCops = Infinity;
  for (const r2 of escapes) {
    const md = minCopDist(graph, cops, r2);
    const sd = sumCopDist(graph, cops, r2);
    // Count vertices robber can reach next turn that aren't immediately threatened
    let safeNext = 0;
    for (const nb of graph.adj[r2]) {
      if (minCopDist(graph, cops, nb) >= 2) safeNext++;
    }
    // Lower distance & fewer safe escapes = higher score for cops
    const posScore = -md * 1000 - sd * 35 - safeNext * 60;
    if (posScore < worstForCops) worstForCops = posScore;
  }
  // Mild penalty for stacking two cops on the same vertex when not capturing
  const unique = new Set(cops).size;
  const spreadBonus = unique * 25;
  return worstForCops + spreadBonus;
}

function chooseHeuristicCopsMove(graph, cops, robber, robberSpeed) {
  const k = cops.length;
  // First check if any single cop can capture immediately
  for (let i = 0; i < k; i++) {
    if (cops[i] === robber || graph.adj[cops[i]].includes(robber)) {
      const next = cops.slice();
      next[i] = robber;
      return next;
    }
  }

  // Coordinate-descent greedy improvement (plus full joint search for k <= 2)
  if (k <= 2) {
    const opts = cops.map((c) => [c, ...graph.adj[c]]);
    let best = cops.slice();
    let bestScore = -Infinity;
    if (k === 1) {
      for (const a of opts[0]) {
        const sc = evaluateCopsPosition(graph, [a], robber, robberSpeed);
        if (sc > bestScore) {
          bestScore = sc;
          best = [a];
        }
      }
    } else {
      for (const a of opts[0]) {
        for (const b of opts[1]) {
          const sc = evaluateCopsPosition(graph, [a, b], robber, robberSpeed);
          if (sc > bestScore) {
            bestScore = sc;
            best = [a, b];
          }
        }
      }
    }
    return best;
  }

  // For k >= 3: move each cop greedily in 2 coordinate-descent passes
  const current = cops.slice();
  const baseOpts = cops.map((c) => [c, ...graph.adj[c]]);
  for (let pass = 0; pass < 2; pass++) {
    for (let i = 0; i < k; i++) {
      let bestV = current[i];
      let bestScore = -Infinity;
      for (const cand of baseOpts[i]) {
        const trial = current.slice();
        trial[i] = cand;
        const sc = evaluateCopsPosition(graph, trial, robber, robberSpeed);
        if (sc > bestScore) {
          bestScore = sc;
          bestV = cand;
        }
      }
      current[i] = bestV;
    }
  }
  return current;
}
function chooseHelicopterHeuristicCopsMove(graph, cops, robber) {
  const n = graph.nodes.length;
  const k = cops.length;
  let bestMove = cops.slice();
  let bestScore = -Infinity;

  // Try flying 1 cop at a time to shrink robber's reachable component
  for (let slot = 0; slot < k; slot++) {
    for (let v = 0; v < n; v++) {
      const cand = cops.slice();
      cand[slot] = v;
      const escapes = getHelicopterRobberEscapes(graph, robber, cops, cand);
      if (escapes.length === 0) return cand;
      // Prefer smallest escape component, then closest to robber
      const score = -escapes.length * 1000 - minCopDist(graph, cand, robber) * 50;
      if (score > bestScore) {
        bestScore = score;
        bestMove = cand;
      }
    }
  }
  return bestMove;
}

function chooseFogCopsMove(graph, cops, fogBelief) {
  const k = cops.length;
  const beliefArr = Array.from(fogBelief);
  const current = cops.slice();
  const baseOpts = cops.map((c) => [c, ...graph.adj[c]]);

  for (let pass = 0; pass < 2; pass++) {
    for (let i = 0; i < k; i++) {
      let bestV = current[i];
      let bestScore = -Infinity;
      for (const cand of baseOpts[i]) {
        const trial = current.slice();
        trial[i] = cand;
        const sensed = closedNeighborhood(graph, trial);
        let clearedNow = 0;
        let sumDist = 0;
        for (const b of beliefArr) {
          if (sensed.has(b)) clearedNow++;
          sumDist += minCopDist(graph, trial, b);
        }
        const unique = new Set(trial).size;
        const score = clearedNow * 1000 - sumDist * 20 + unique * 30;
        if (score > bestScore) {
          bestScore = score;
          bestV = cand;
        }
      }
      current[i] = bestV;
    }
  }
  return current;
}

// ---------- Fox in a Hole (Hunter & Rabbit) Belief-State Engine & Exact BFS Solver ----------

/**
 * Forced-move legal moves for the Fox from vertex `r`.
 * On any vertex with degree >= 1, the Fox MUST move to an adjacent vertex (no staying put).
 * On an isolated vertex (degree 0), it cannot move and stays at `r`.
 */
export function getFoxRobberMoves(graph, r) {
  const nbrs = graph.adj[r];
  return nbrs.length > 0 ? nbrs.slice() : [r];
}

/**
 * Advance the Fox-in-a-Hole belief set after probing `probes` (array of vertex IDs).
 * 1. Remove probed vertices: B_rem = B \ probes.
 * 2. If B_rem is empty, the Fox is guaranteed caught!
 * 3. Otherwise, each surviving possible vertex expands to its strict open neighborhood N(u)
 *    (or {u} if u is isolated with degree 0).
 */
export function foxStepBelief(graph, beliefSet, probes) {
  const probeSet = new Set(probes);
  const remaining = [];
  for (const v of beliefSet) {
    if (!probeSet.has(v)) remaining.push(v);
  }
  if (remaining.length === 0) {
    return { belief: new Set(), caught: true };
  }
  const next = new Set();
  for (let i = 0; i < remaining.length; i++) {
    const u = remaining[i];
    const nbrs = graph.adj[u];
    if (nbrs.length === 0) {
      next.add(u);
    } else {
      for (let j = 0; j < nbrs.length; j++) {
        next.add(nbrs[j]);
      }
    }
  }
  return { belief: next, caught: false };
}

function popcount32(x) {
  x = x - ((x >>> 1) & 0x55555555);
  x = (x & 0x33333333) + ((x >>> 2) & 0x33333333);
  return (((x + (x >>> 4)) & 0x0f0f0f0f) * 0x01010101) >>> 24;
}

function maskToArray(mask, n) {
  const out = [];
  for (let v = 0; v < n; v++) {
    if ((mask >>> v) & 1) out.push(v);
  }
  return out;
}

function beliefSetToMask(beliefSet) {
  let m = 0;
  for (const v of beliefSet) m |= 1 << v;
  return m;
}

function enumerateKSubsetsMasks(n, k) {
  const masks = [];
  function dfs(start, left, cur) {
    if (left === 0) {
      masks.push(cur);
      return;
    }
    for (let v = start; v <= n - left; v++) {
      dfs(v + 1, left - 1, cur | (1 << v));
    }
  }
  dfs(0, k, 0);
  return masks;
}

const MAX_FOX_N = 16;
const MAX_FOX_STATES = 100000;
const MAX_FOX_WORK = 2200000;

/**
 * Exact belief-state BFS solver for Fox in a Hole (Hunter & Rabbit).
 * Explores all belief bitmasks reachable from B_0 = (1 << n) - 1, then runs
 * reverse BFS from 0 to compute exact minimum remaining probes `dist[B]` for
 * every reachable belief state B, and detects uncatchable graphs immediately.
 */
export function solveFoxGame(graph, k = 1, maxStates = MAX_FOX_STATES) {
  const n = graph.nodes.length;
  if (n === 0 || k <= 0) {
    return { solved: false, copWin: false, reason: 'invalid', variant: 'fox', k, n };
  }

  if (k >= n) {
    const allVerts = Array.from({ length: n }, (_, i) => i);
    return {
      solved: true,
      copWin: true,
      optimalCaptureMoves: 1,
      bestInitialCops: allVerts.slice(0, k),
      variant: 'fox',
      k,
      n,
      stateCount: 2,
      lookupBelief(beliefSet) {
        const arr = Array.from(beliefSet);
        if (arr.length === 0) return { catchable: true, moves: 0, bestProbe: [], bestProbes: [] };
        return {
          catchable: true,
          moves: 1,
          bestProbe: arr.slice(0, k),
          bestProbes: [arr.slice(0, k)],
        };
      },
    };
  }

  if (n > MAX_FOX_N || (1 << n) > maxStates) {
    return {
      solved: false,
      copWin: null,
      optimalCaptureMoves: null,
      bestInitialCops: null,
      variant: 'fox',
      k,
      n,
      stateCount: 1 << Math.min(n, 30),
    };
  }

  const numMasks = 1 << n;
  const fullMask = numMasks - 1;

  // Forced-move mask per vertex: open neighborhood N(v), or {v} if isolated
  const moveMask = new Int32Array(n);
  for (let v = 0; v < n; v++) {
    const nbrs = graph.adj[v];
    if (nbrs.length === 0) {
      moveMask[v] = 1 << v;
    } else {
      let m = 0;
      for (let i = 0; i < nbrs.length; i++) m |= 1 << nbrs[i];
      moveMask[v] = m;
    }
  }

  function stepMask(B, probeMask) {
    const rem = B & ~probeMask;
    if (rem === 0) return 0;
    let next = 0;
    let x = rem;
    while (x !== 0) {
      const lsb = x & -x;
      const v = 31 - Math.clz32(lsb);
      next |= moveMask[v];
      x ^= lsb;
    }
    return next;
  }

  // Precompute all k-probe bitmasks
  const probeMasks = enumerateKSubsetsMasks(n, k);
  const numProbes = probeMasks.length;

  // Forward BFS from fullMask to discover all reachable belief states and build reverse graph
  const visited = new Uint8Array(numMasks);
  const queue = new Int32Array(numMasks);
  const revHead = new Int32Array(numMasks).fill(-1);
  const edgeFrom = [];
  const edgeNext = [];

  visited[fullMask] = 1;
  visited[0] = 1; // 0 is the winning target state
  queue[0] = fullMask;
  let qHead = 0;
  let qTail = 1;
  let work = 0;

  while (qHead < qTail) {
    const B = queue[qHead++];

    // Fast path: if |B| <= k, probing B clears immediately to 0
    if (popcount32(B) <= k) {
      edgeFrom.push(B);
      edgeNext.push(revHead[0]);
      revHead[0] = edgeFrom.length - 1;
      continue;
    }

    for (let i = 0; i < numProbes; i++) {
      const pm = probeMasks[i];
      // Pruning: for k=1, skip probing a vertex not in B (monotone dominated by any vertex in B)
      if (k === 1 && (B & pm) === 0) continue;
      // For k > 1, skip probe masks completely disjoint from B
      if (k > 1 && (B & pm) === 0) continue;

      work++;
      if (work > MAX_FOX_WORK) {
        return {
          solved: false,
          copWin: null,
          optimalCaptureMoves: null,
          bestInitialCops: null,
          variant: 'fox',
          k,
          n,
          stateCount: qTail,
        };
      }

      const nextB = stepMask(B, pm);
      edgeFrom.push(B);
      edgeNext.push(revHead[nextB]);
      revHead[nextB] = edgeFrom.length - 1;

      if (!visited[nextB]) {
        visited[nextB] = 1;
        queue[qTail++] = nextB;
      }
    }
  }

  // Reverse BFS from winning state 0 over the discovered reachable state graph
  const dist = new Int16Array(numMasks).fill(-1);
  dist[0] = 0;
  let rHead = 0;
  let rTail = 0;
  queue[rTail++] = 0;

  while (rHead < rTail) {
    const cur = queue[rHead++];
    const nextD = dist[cur] + 1;
    for (let e = revHead[cur]; e !== -1; e = edgeNext[e]) {
      const prev = edgeFrom[e];
      if (dist[prev] === -1) {
        dist[prev] = nextD;
        queue[rTail++] = prev;
      }
    }
  }

  const startDist = dist[fullMask];
  const catchable = startDist !== -1;

  function lookupMask(B) {
    if (B === 0) {
      return { catchable: true, moves: 0, bestProbe: [], bestProbes: [] };
    }
    const d = dist[B];
    if (d === -1) {
      return { catchable: false, moves: -1, bestProbe: null, bestProbes: [] };
    }
    if (popcount32(B) <= k) {
      const p = maskToArray(B, n);
      return { catchable: true, moves: 1, bestProbe: p, bestProbes: [p] };
    }
    const bestProbes = [];
    for (let i = 0; i < numProbes; i++) {
      const pm = probeMasks[i];
      if ((B & pm) === 0) continue;
      const nextB = stepMask(B, pm);
      if (dist[nextB] === d - 1) {
        bestProbes.push(maskToArray(pm, n));
      }
    }
    return {
      catchable: true,
      moves: d,
      bestProbe: bestProbes[0] || null,
      bestProbes,
    };
  }

  const initInfo = lookupMask(fullMask);

  return {
    solved: true,
    copWin: catchable,
    optimalCaptureMoves: catchable ? startDist : -1,
    bestInitialCops: initInfo.bestProbe ? initInfo.bestProbe.slice() : null,
    variant: 'fox',
    k,
    n,
    stateCount: qTail + 1,
    dist,
    lookupMask,
    lookupBelief(beliefSet) {
      return lookupMask(beliefSetToMask(beliefSet));
    },
  };
}

/**
 * Choose the best probe(s) for the Hunter in Fox-in-a-Hole mode.
 * Uses the exact BFS solver when available and catchable, otherwise a strong
 * greedy heuristic that minimizes |N(B \ P)|.
 */
export function chooseFoxProbe(graph, beliefSet, k = 1, solverResult = null) {
  if (!beliefSet || beliefSet.size === 0) return [];
  if (beliefSet.size <= k) {
    return Array.from(beliefSet);
  }

  if (solverResult && solverResult.solved && solverResult.lookupBelief) {
    const info = solverResult.lookupBelief(beliefSet);
    if (info && info.catchable && info.bestProbe && info.bestProbe.length > 0) {
      return info.bestProbe.slice();
    }
  }

  // Greedy heuristic: pick k vertices from beliefSet sequentially to minimize |N(B \ P)|
  const chosen = [];
  const candidates = Array.from(beliefSet);
  for (let step = 0; step < k && step < candidates.length; step++) {
    let bestV = candidates[0];
    let bestScore = Infinity;
    for (let i = 0; i < candidates.length; i++) {
      const v = candidates[i];
      if (chosen.includes(v)) continue;
      const trial = [...chosen, v];
      const res = foxStepBelief(graph, beliefSet, trial);
      if (res.caught) return trial;
      let degSum = 0;
      for (const u of res.belief) degSum += graph.adj[u].length;
      const score = res.belief.size * 1000 + degSum * 5 - graph.adj[v].length;
      if (score < bestScore) {
        bestScore = score;
        bestV = v;
      }
    }
    chosen.push(bestV);
  }
  return chosen;
}

// ---------- Exact Zero Forcing Number Z(G) Solver (Paper 6) ----------

/**
 * Compute exact Zero Forcing number Z(G) via bitmask color-change closure for n <= maxN.
 * A blue vertex u forces its unique white neighbor w into the blue set.
 */
export function computeZeroForcingNumber(graph, maxN = 14) {
  const n = graph.nodes.length;
  if (n === 0) return { exact: true, zeroForcing: 0, forcingSet: [] };
  if (n > maxN) {
    return {
      exact: graph.zeroForcing != null,
      zeroForcing: graph.zeroForcing ?? null,
      forcingSet: null,
    };
  }

  const fullMask = (1 << n) - 1;
  const adjMask = new Int32Array(n);
  for (let u = 0; u < n; u++) {
    let m = 0;
    for (const v of graph.adj[u]) m |= 1 << v;
    adjMask[u] = m;
  }

  function closesToAll(initMask) {
    let blue = initMask;
    let changed = true;
    while (changed && blue !== fullMask) {
      changed = false;
      let cur = blue;
      while (cur !== 0) {
        const lsb = cur & -cur;
        const u = 31 - Math.clz32(lsb);
        cur ^= lsb;
        const whiteNbrs = adjMask[u] & ~blue;
        // Check if whiteNbrs has popcount === 1 (power of 2)
        if (whiteNbrs !== 0 && (whiteNbrs & (whiteNbrs - 1)) === 0) {
          blue |= whiteNbrs;
          changed = true;
        }
      }
    }
    return blue === fullMask;
  }

  for (let z = 1; z <= n; z++) {
    const subsets = enumerateKSubsetsMasks(n, z);
    for (let i = 0; i < subsets.length; i++) {
      if (closesToAll(subsets[i])) {
        return {
          exact: true,
          zeroForcing: z,
          forcingSet: maskToArray(subsets[i], n),
        };
      }
    }
  }
  return { exact: true, zeroForcing: n, forcingSet: Array.from({ length: n }, (_, i) => i) };
}
