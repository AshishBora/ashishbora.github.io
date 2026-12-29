// game.js — Interactive Pursuit-Evasion UI, SVG Renderer, Custom Graph Editor & AI Orchestration
import {
  getGraphById,
  normalizeGraph,
  buildRandomPlanarGraph,
  buildRandomERGraph,
} from './graphs.js';
import {
  solveGame,
  computeCopNumber,
  getRobberReachable,
  getHelicopterRobberEscapes,
  initFogBelief,
  updateFogAfterRobberMove,
  updateFogAfterCopsMove,
  chooseInitialCops,
  chooseInitialRobber,
  chooseCopsMove,
  chooseRobberMove,
  foxStepBelief,
  getFoxRobberMoves,
  chooseFoxProbe,
} from './solver.js';

const SVG_NS = 'http://www.w3.org/2000/svg';
const VIEW_W = 800;
const VIEW_H = 560;
const PAD_X = 60;
const PAD_Y = 54;
const MAX_SURVIVAL_TURNS = 40;

// ---------- State ----------

const state = {
  graphId: 'c6',
  graph: null,
  role: 'cops', // 'cops' | 'robber' | '2p'
  k: 2,
  variant: 'classic', // 'classic' | 'fast2' | 'fastInf' | 'helicopter' | 'fog'

  // Game phase
  phase: 'place-cops', // 'place-cops' | 'place-robber' | 'cops-turn' | 'robber-turn' | 'heli-robber-dash' | 'gameover'
  cops: [], // array of vertex ids
  robber: null, // vertex id or null
  turn: 0,

  // Multi-cop turn tracking
  selectedCopIdx: 0,
  copMoved: [], // booleans per cop for current turn
  copsBeforeTurn: [], // snapshot of cop positions at start of cops' turn (needed for Helicopter Cops!)
  pendingHeliCops: null, // destination cops while robber dashes in helicopter mode

  // Fog of War & Fox in a Hole
  fogBelief: null, // Set of possible robber vertices
  fogSpotted: false,
  foxBelief: null, // Set of possible fox vertices
  foxPendingProbes: [], // vertices selected so far on a multi-probe day (k > 1)
  foxAutoPlay: false,
  foxAutoTimer: null,

  // Solver & Theory cache
  solverResult: null,
  exactCopNumber: null,

  // UI extras
  hint: null, // { type: 'cops'|'robber', from?: [], to: [], message: '' }
  history: [], // undo snapshots
  log: [], // move log strings
  winner: null, // 'cops' | 'robber'
  winReason: '',
  aiTimer: null,

  // Custom graph editor
  editing: false,
  editTool: 'connect', // 'connect' | 'delete'
  editSelectedNode: null,
};

// ---------- DOM References ----------

const els = {
  statusText: document.getElementById('statusText'),
  theoryPill: document.getElementById('theoryPill'),
  roleCops: document.getElementById('roleCops'),
  roleRobber: document.getElementById('roleRobber'),
  role2P: document.getElementById('role2P'),
  graphSelect: document.getElementById('graphSelect'),
  kSelect: document.getElementById('kSelect'),
  variantSelect: document.getElementById('variantSelect'),
  boardSvg: document.getElementById('boardSvg'),
  layerEdges: document.getElementById('layerEdges'),
  layerFog: document.getElementById('layerFog'),
  layerHints: document.getElementById('layerHints'),
  layerNodes: document.getElementById('layerNodes'),
  layerPieces: document.getElementById('layerPieces'),
  hudTurn: document.getElementById('hudTurn'),
  hudSub: document.getElementById('hudSub'),
  hudOpt: document.getElementById('hudOpt'),
  btnAutoFox: document.getElementById('btnAutoFox'),
  btnHistory: document.getElementById('btnHistory'),
  historyDrawer: document.getElementById('historyDrawer'),
  btnHistoryClose: document.getElementById('btnHistoryClose'),
  historyList: document.getElementById('historyList'),
  editorBar: document.getElementById('editorBar'),
  edToolConnect: document.getElementById('edToolConnect'),
  edToolDelete: document.getElementById('edToolDelete'),
  edClear: document.getElementById('edClear'),
  edDone: document.getElementById('edDone'),
  toast: document.getElementById('toast'),
  gameOverBanner: document.getElementById('gameOverBanner'),
  gameOverTitle: document.getElementById('gameOverTitle'),
  gameOverSub: document.getElementById('gameOverSub'),
  btnPlayAgain: document.getElementById('btnPlayAgain'),
  btnTheory: document.getElementById('btnTheory'),
  btnHint: document.getElementById('btnHint'),
  btnStay: document.getElementById('btnStay'),
  btnUndo: document.getElementById('btnUndo'),
  btnEdit: document.getElementById('btnEdit'),
  btnRestart: document.getElementById('btnRestart'),
  theoryModal: document.getElementById('theoryModal'),
  btnTheoryClose: document.getElementById('btnTheoryClose'),
  modalGraphSummary: document.getElementById('modalGraphSummary'),
};

let toastTimer = null;
function showToast(msg, isError = false, duration = 2600) {
  els.toast.textContent = msg;
  els.toast.classList.toggle('error', isError);
  els.toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    els.toast.classList.remove('show');
  }, duration);
}

// ---------- Coordinate Projection ----------

function nodeToSvg(nd) {
  return {
    x: PAD_X + nd.x * (VIEW_W - 2 * PAD_X),
    y: PAD_Y + nd.y * (VIEW_H - 2 * PAD_Y),
  };
}

function svgToNorm(clientX, clientY) {
  const rect = els.boardSvg.getBoundingClientRect();
  const sx = ((clientX - rect.left) / rect.width) * VIEW_W;
  const sy = ((clientY - rect.top) / rect.height) * VIEW_H;
  const x = Math.max(0.05, Math.min(0.95, (sx - PAD_X) / (VIEW_W - 2 * PAD_X)));
  const y = Math.max(0.06, Math.min(0.94, (sy - PAD_Y) / (VIEW_H - 2 * PAD_Y)));
  return { x, y };
}

function vertexName(v) {
  if (state.variant === 'fox' && state.graph && state.graph.nodes[v]) {
    return `Hole ${state.graph.nodes[v].label}`;
  }
  return `v${v}`;
}

function stopFoxAuto() {
  state.foxAutoPlay = false;
  clearTimeout(state.foxAutoTimer);
  state.foxAutoTimer = null;
}

// ---------- Solver & Theory Update ----------

function recomputeSolver() {
  const g = state.graph;
  if (!g || g.nodes.length === 0) {
    state.solverResult = null;
    state.exactCopNumber = null;
    return;
  }

  // Solve for current (k, variant)
  const solveVariant = state.variant === 'fog' ? 'classic' : state.variant;
  state.solverResult = solveGame(g, state.k, solveVariant);

  // Determine graph cop number (use known copNumber for curated classic, else compute if small)
  if (state.variant === 'fox') {
    if (g.nodes.length <= 10) {
      const cn = computeCopNumber(g, 'fox', 3);
      state.exactCopNumber = cn.exact ? cn.copNumber : null;
    } else if (state.solverResult && state.solverResult.solved && state.solverResult.copWin && state.k === 1) {
      state.exactCopNumber = 1;
    } else {
      state.exactCopNumber = null;
    }
  } else if (state.variant === 'classic' && g.copNumber != null) {
    state.exactCopNumber = g.copNumber;
  } else if (state.variant === 'helicopter' && g.treewidth != null) {
    state.exactCopNumber = g.treewidth + 1;
  } else if (g.nodes.length <= 12) {
    const cn = computeCopNumber(g, solveVariant, 4);
    state.exactCopNumber = cn.exact ? cn.copNumber : g.copNumber;
  } else {
    state.exactCopNumber = g.copNumber;
  }
}

function updateTheoryPill() {
  const g = state.graph;
  const sr = state.solverResult;
  const pill = els.theoryPill;
  pill.classList.remove('cop-win', 'robber-win');

  if (state.variant === 'fox') {
    if (sr && sr.solved) {
      const bInfo = state.foxBelief ? sr.lookupBelief(state.foxBelief) : null;
      if (bInfo && bInfo.catchable) {
        pill.textContent = `Fox · Opt: ${bInfo.moves} ${bInfo.moves === 1 ? 'probe' : 'probes'}`;
        pill.classList.add('cop-win');
      } else if (sr.copWin) {
        pill.textContent = `Fox · Opt: ${sr.optimalCaptureMoves} probes`;
        pill.classList.add('cop-win');
      } else {
        pill.textContent = `Fox · Uncatchable (k=${state.k})`;
        pill.classList.add('robber-win');
      }
    } else {
      pill.textContent = `Fox · Heuristic AI (${g.nodes.length}V)`;
    }
    return;
  }

  const paramLabel =
    state.variant === 'helicopter' ? 'h(G)' : state.variant === 'fastInf' ? 'c∞(G)' : 'c(G)';
  const cStr = state.exactCopNumber != null ? `${paramLabel} = ${state.exactCopNumber}` : `${g.nodes.length}V`;

  if (state.variant === 'fog') {
    const rem = state.fogBelief ? state.fogBelief.size : g.nodes.length;
    pill.textContent = `${cStr} · Fog: ${rem} left`;
    return;
  }

  if (sr && sr.solved) {
    // Check current live position if game is in progress
    if (
      state.robber !== null &&
      state.cops.length === state.k &&
      (state.phase === 'cops-turn' || state.phase === 'robber-turn')
    ) {
      const turn = state.phase === 'cops-turn' ? 'cops' : 'robber';
      const evalPos = sr.lookup(state.cops, state.robber, turn);
      if (evalPos) {
        if (evalPos.copWin) {
          pill.textContent = `${cStr} · Cop-win ≤ ${evalPos.moves}`;
          pill.classList.add('cop-win');
        } else {
          pill.textContent = `${cStr} · Robber escapes`;
          pill.classList.add('robber-win');
        }
        return;
      }
    }

    if (sr.copWin) {
      pill.textContent = `${cStr} · Cop-win ≤ ${sr.optimalCaptureMoves}`;
      pill.classList.add('cop-win');
    } else {
      pill.textContent = `${cStr} · Robber escapes`;
      pill.classList.add('robber-win');
    }
  } else {
    if (state.exactCopNumber != null) {
      if (state.k >= state.exactCopNumber) {
        pill.textContent = `${cStr} · Cop-win`;
        pill.classList.add('cop-win');
      } else {
        pill.textContent = `${cStr} · Robber escapes`;
        pill.classList.add('robber-win');
      }
    } else {
      pill.textContent = `${cStr} · Heuristic AI`;
    }
  }
}

// ---------- Game Lifecycle ----------

function loadGraph(id, autoDefaultK = true) {
  clearTimeout(state.aiTimer);
  state.graphId = id;
  if (id === 'random-planar') {
    state.graph = buildRandomPlanarGraph(11);
  } else if (id === 'random-er') {
    state.graph = buildRandomERGraph(10, 0.34);
  } else if (id === 'custom') {
    if (!state.graph || state.graph.id !== 'custom') {
      state.graph = normalizeGraph({
        id: 'custom',
        name: 'Custom Graph',
        nodes: [
          { x: 0.25, y: 0.3, label: '0' },
          { x: 0.75, y: 0.3, label: '1' },
          { x: 0.75, y: 0.75, label: '2' },
          { x: 0.25, y: 0.75, label: '3' },
          { x: 0.5, y: 0.52, label: '4' },
        ],
        edges: [
          [0, 1], [1, 2], [2, 3], [3, 0], [0, 4], [2, 4],
        ],
      });
    }
    state.editing = true;
    els.editorBar.hidden = false;
  } else {
    state.graph = getGraphById(id);
  }

  if (autoDefaultK) {
    if (state.variant === 'fox') {
      state.k = 1;
      els.kSelect.value = '1';
    } else if (state.graph.copNumber != null) {
      let defaultK = state.graph.copNumber;
      if (state.variant === 'helicopter' && state.graph.treewidth != null) {
        defaultK = Math.min(4, state.graph.treewidth + 1);
      }
      state.k = Math.max(1, Math.min(4, defaultK));
      els.kSelect.value = String(state.k);
    }
  }

  recomputeSolver();
  resetGame();
}

function resetGame() {
  clearTimeout(state.aiTimer);
  stopFoxAuto();
  state.cops = [];
  state.robber = null;
  state.turn = 0;
  state.selectedCopIdx = 0;
  state.copMoved = [];
  state.copsBeforeTurn = [];
  state.pendingHeliCops = null;
  state.fogBelief = null;
  state.fogSpotted = false;
  state.foxPendingProbes = [];
  state.hint = null;
  state.history = [];
  state.log = [];
  state.winner = null;
  state.winReason = '';
  els.gameOverBanner.hidden = true;

  if (state.variant === 'fox') {
    const n = state.graph ? state.graph.nodes.length : 0;
    state.foxBelief = new Set(Array.from({ length: n }, (_, i) => i));
    state.phase = state.role === 'cops' ? 'fox-probe' : 'place-robber';
  } else {
    state.foxBelief = null;
    state.phase = 'place-cops';
  }

  renderAll();
  if (!state.editing) {
    scheduleAIIfNeeded();
  }
}

function pushUndoSnapshot() {
  state.history.push({
    phase: state.phase,
    cops: state.cops.slice(),
    robber: state.robber,
    turn: state.turn,
    selectedCopIdx: state.selectedCopIdx,
    copMoved: state.copMoved.slice(),
    copsBeforeTurn: state.copsBeforeTurn.slice(),
    pendingHeliCops: state.pendingHeliCops ? state.pendingHeliCops.slice() : null,
    fogBelief: state.fogBelief ? new Set(state.fogBelief) : null,
    fogSpotted: state.fogSpotted,
    foxBelief: state.foxBelief ? new Set(state.foxBelief) : null,
    foxPendingProbes: state.foxPendingProbes.slice(),
    log: state.log.slice(),
    winner: state.winner,
    winReason: state.winReason,
  });
}

function undoMove() {
  if (state.history.length === 0) return;
  clearTimeout(state.aiTimer);
  stopFoxAuto();

  // In 1P mode, undo back to the human's turn
  let snap = state.history.pop();
  while (state.role !== '2p' && state.history.length > 0 && !isHumanTurnForPhase(snap.phase)) {
    snap = state.history.pop();
  }

  state.phase = snap.phase;
  state.cops = snap.cops;
  state.robber = snap.robber;
  state.turn = snap.turn;
  state.selectedCopIdx = snap.selectedCopIdx;
  state.copMoved = snap.copMoved;
  state.copsBeforeTurn = snap.copsBeforeTurn;
  state.pendingHeliCops = snap.pendingHeliCops;
  state.fogBelief = snap.fogBelief;
  state.fogSpotted = snap.fogSpotted;
  state.foxBelief = snap.foxBelief;
  state.foxPendingProbes = snap.foxPendingProbes || [];
  state.log = snap.log;
  state.winner = snap.winner;
  state.winReason = snap.winReason;
  state.hint = null;
  els.gameOverBanner.hidden = state.phase !== 'gameover';
  renderAll();
}

function isHumanTurnForPhase(phase) {
  if (state.role === '2p') return true;
  if (state.role === 'cops') {
    return phase === 'place-cops' || phase === 'cops-turn' || phase === 'fox-probe';
  }
  if (state.role === 'robber') {
    return phase === 'place-robber' || phase === 'robber-turn' || phase === 'heli-robber-dash';
  }
  return false;
}

function isHumanTurn() {
  return !state.editing && state.phase !== 'gameover' && isHumanTurnForPhase(state.phase);
}

// ---------- Turn Mechanics ----------

function addLog(text, side) {
  state.log.push({ text, side });
}

function endGame(winner, reason) {
  stopFoxAuto();
  state.phase = 'gameover';
  state.winner = winner;
  state.winReason = reason;
  state.hint = null;
  if (state.variant === 'fox') {
    els.gameOverTitle.textContent = winner === 'cops' ? 'Fox Caught!' : 'Fox Escapes!';
  } else {
    els.gameOverTitle.textContent = winner === 'cops' ? 'Cops Win!' : 'Robber Escapes!';
  }
  els.gameOverSub.textContent = reason;
  els.gameOverBanner.hidden = false;
  renderAll();
}

function getCurrentRobberSpeed() {
  if (state.variant === 'fast2') return 2;
  if (state.variant === 'fastInf') return Infinity;
  return 1;
}

function getLegalVerticesForHuman() {
  if (!isHumanTurn()) return new Set();
  const n = state.graph.nodes.length;

  if (state.phase === 'place-cops') {
    return new Set(Array.from({ length: n }, (_, i) => i));
  }
  if (state.phase === 'place-robber') {
    const s = new Set();
    for (let i = 0; i < n; i++) {
      if (state.variant === 'fox' || !state.cops.includes(i)) s.add(i);
    }
    return s;
  }
  if (state.phase === 'fox-probe') {
    const s = new Set();
    for (let i = 0; i < n; i++) {
      if (!state.foxPendingProbes.includes(i)) s.add(i);
    }
    return s;
  }
  if (state.phase === 'cops-turn') {
    const idx = state.selectedCopIdx;
    if (idx < 0 || idx >= state.cops.length) return new Set();
    if (state.variant === 'helicopter') {
      return new Set(Array.from({ length: n }, (_, i) => i));
    }
    const cur = state.cops[idx];
    return new Set([cur, ...state.graph.adj[cur]]);
  }
  if (state.phase === 'robber-turn') {
    if (state.variant === 'fox') {
      return new Set(getFoxRobberMoves(state.graph, state.robber));
    }
    const reach = getRobberReachable(state.graph, state.robber, state.cops, getCurrentRobberSpeed());
    return new Set(reach);
  }
  if (state.phase === 'heli-robber-dash') {
    const esc = getHelicopterRobberEscapes(
      state.graph,
      state.robber,
      state.copsBeforeTurn,
      state.pendingHeliCops
    );
    return new Set(esc);
  }
  return new Set();
}

function handleVertexClick(v) {
  if (state.editing) {
    handleEditorNodeClick(v);
    return;
  }
  if (!isHumanTurn()) return;
  const legal = getLegalVerticesForHuman();
  if (!legal.has(v)) {
    if (state.phase === 'cops-turn') {
      // Check if user clicked another unmoved cop's vertex to select it
      const otherIdx = state.cops.findIndex((pos, i) => pos === v && !state.copMoved[i]);
      if (otherIdx !== -1) {
        state.selectedCopIdx = otherIdx;
        renderAll();
        return;
      }
    }
    showToast('Illegal move — choose a highlighted vertex', true, 1600);
    return;
  }

  state.hint = null;
  pushUndoSnapshot();

  if (state.phase === 'place-cops') {
    state.cops.push(v);
    addLog(`Cop ${state.cops.length} placed at v${v}`, 'cops');
    if (state.cops.length === state.k) {
      state.phase = 'place-robber';
    }
    renderAll();
    scheduleAIIfNeeded();
    return;
  }

  if (state.phase === 'place-robber') {
    state.robber = v;
    if (state.variant === 'fox') {
      addLog(
        state.role === 'robber' ? `Fox placed at ${vertexName(v)}` : `Fox placed at ${vertexName(v)}`,
        'robber'
      );
      state.phase = 'fox-probe';
      state.foxPendingProbes = [];
      renderAll();
      scheduleAIIfNeeded();
      return;
    }
    addLog(`Robber placed at v${v}`, 'robber');
    if (state.variant === 'fog') {
      const fog = initFogBelief(state.graph, state.cops, state.robber);
      state.fogBelief = fog.belief;
      state.fogSpotted = fog.spotted;
      if (fog.spotted) showToast('Robber spotted adjacent to a cop!');
    }
    beginCopsTurn();
    return;
  }

  if (state.phase === 'fox-probe') {
    state.foxPendingProbes.push(v);
    const needed = Math.min(state.k, state.graph.nodes.length);
    if (state.foxPendingProbes.length < needed) {
      renderAll();
      return;
    }
    resolveFoxProbe(state.foxPendingProbes.slice());
    return;
  }

  if (state.phase === 'cops-turn') {
    const idx = state.selectedCopIdx;
    state.cops[idx] = v;
    state.copMoved[idx] = true;

    // Immediate capture check in non-helicopter variants
    if (state.variant !== 'helicopter' && v === state.robber) {
      state.turn++;
      addLog(`T${state.turn}: Cop ${idx + 1} → v${v} (Captured!)`, 'cops');
      endGame('cops', `Captured the robber on vertex v${v} in ${state.turn} ${state.turn === 1 ? 'turn' : 'turns'}!`);
      return;
    }

    // Advance to next unmoved cop or finish cops' turn
    const nextIdx = state.copMoved.findIndex((m) => !m);
    if (nextIdx !== -1) {
      state.selectedCopIdx = nextIdx;
      renderAll();
    } else {
      finishCopsTurn();
    }
    return;
  }

  if (state.phase === 'robber-turn') {
    const prev = state.robber;
    state.robber = v;
    if (state.variant === 'fox') {
      addLog(`Day ${state.turn}: Fox ${vertexName(prev)} → ${vertexName(v)}`, 'robber');
      if (state.turn >= MAX_SURVIVAL_TURNS) {
        endGame('robber', `Fox evaded capture for ${MAX_SURVIVAL_TURNS} days!`);
        return;
      }
      state.phase = 'fox-probe';
      state.foxPendingProbes = [];
      renderAll();
      scheduleAIIfNeeded();
      return;
    }
    addLog(`T${state.turn}: Robber ${prev === v ? 'stays at' : `v${prev} →`} v${v}`, 'robber');

    if (state.variant === 'fog') {
      const fog = updateFogAfterRobberMove(state.graph, state.fogBelief, state.cops, state.robber);
      state.fogBelief = fog.belief;
      state.fogSpotted = fog.spotted;
      if (fog.spotted && state.role === 'cops') {
        showToast(`Robber spotted at v${state.robber}!`);
      }
    }

    if (state.turn >= MAX_SURVIVAL_TURNS) {
      endGame('robber', `Survived ${MAX_SURVIVAL_TURNS} turns without capture!`);
      return;
    }
    beginCopsTurn();
    return;
  }

  if (state.phase === 'heli-robber-dash') {
    const prev = state.robber;
    state.robber = v;
    state.cops = state.pendingHeliCops.slice();
    state.pendingHeliCops = null;
    addLog(`T${state.turn}: Robber dashes v${prev} → v${v}`, 'robber');

    if (state.turn >= MAX_SURVIVAL_TURNS) {
      endGame('robber', `Survived ${MAX_SURVIVAL_TURNS} helicopter sweeps!`);
      return;
    }
    beginCopsTurn();
  }
}

function beginCopsTurn() {
  state.phase = 'cops-turn';
  state.copsBeforeTurn = state.cops.slice();
  state.copMoved = new Array(state.k).fill(false);
  state.selectedCopIdx = 0;
  renderAll();
  scheduleAIIfNeeded();
}

function finishCopsTurn() {
  state.turn++;
  const desc = state.cops
    .map((v, i) => (state.copsBeforeTurn[i] === v ? `C${i + 1}:v${v}` : `C${i + 1}→v${v}`))
    .join(', ');
  addLog(`T${state.turn}: ${desc}`, 'cops');

  // Helicopter Cops: before landing, robber dashes through G \ stationary!
  if (state.variant === 'helicopter') {
    const escapes = getHelicopterRobberEscapes(
      state.graph,
      state.robber,
      state.copsBeforeTurn,
      state.cops
    );
    if (escapes.length === 0) {
      endGame('cops', `Helicopters trapped the robber in ${state.turn} ${state.turn === 1 ? 'turn' : 'turns'}!`);
      return;
    }
    // Stage landing while robber dashes
    state.pendingHeliCops = state.cops.slice();
    state.cops = state.copsBeforeTurn.slice();
    state.phase = 'heli-robber-dash';
    renderAll();
    scheduleAIIfNeeded();
    return;
  }

  // Non-helicopter capture check
  if (state.cops.includes(state.robber)) {
    endGame('cops', `Captured the robber on v${state.robber} in ${state.turn} ${state.turn === 1 ? 'turn' : 'turns'}!`);
    return;
  }

  if (state.variant === 'fog') {
    const fog = updateFogAfterCopsMove(state.graph, state.fogBelief, state.cops, state.robber);
    state.fogBelief = fog.belief;
    state.fogSpotted = fog.spotted;
    if (fog.spotted && state.role === 'cops') {
      showToast(`Robber spotted at v${state.robber}!`);
    }
  }

  state.phase = 'robber-turn';
  renderAll();
  scheduleAIIfNeeded();
}

function resolveFoxProbe(probes) {
  state.turn++;
  state.cops = probes.slice();
  state.foxPendingProbes = [];
  const label = probes.map(vertexName).join(', ');

  // 1P Hunter mode: adversarial fox survives as long as B \ P is nonempty!
  if (state.role === 'cops') {
    const res = foxStepBelief(state.graph, state.foxBelief, probes);
    state.foxBelief = res.belief;
    if (res.caught) {
      addLog(`Day ${state.turn}: Probe ${label} → Caught! (B = ∅)`, 'cops');
      const opt = state.solverResult?.solved && state.solverResult.copWin
        ? state.solverResult.optimalCaptureMoves
        : null;
      const optNote = opt != null
        ? state.turn === opt
          ? ` Optimal! (Best possible = ${opt})`
          : ` (Optimal = ${opt})`
        : '';
      endGame(
        'cops',
        `Guaranteed capture of the adversarial fox in ${state.turn} ${state.turn === 1 ? 'probe' : 'probes'}!${optNote}`
      );
      return;
    }
    addLog(`Day ${state.turn}: Probe ${label} → Miss (${res.belief.size} possible)`, 'cops');
    renderAll();
    if (state.foxAutoPlay) {
      scheduleFoxAutoStep();
    }
    return;
  }

  // 1P Fox or 2P mode: concrete fox at state.robber
  if (probes.includes(state.robber)) {
    state.foxBelief = new Set();
    addLog(`Day ${state.turn}: Hunter probed ${label} → Caught!`, 'cops');
    endGame(
      'cops',
      `Hunter caught the fox at ${vertexName(state.robber)} in ${state.turn} ${state.turn === 1 ? 'probe' : 'probes'}!`
    );
    return;
  }

  const res = foxStepBelief(state.graph, state.foxBelief, probes);
  state.foxBelief = res.belief;
  addLog(`Day ${state.turn}: Hunter probed ${label} → Miss (${res.belief.size} possible)`, 'cops');
  state.phase = 'robber-turn';
  renderAll();
  scheduleAIIfNeeded();
}

function stepFoxAIOnce() {
  if (state.editing || state.phase !== 'fox-probe' || !state.foxBelief) return;
  state.hint = null;
  const probes = chooseFoxProbe(state.graph, state.foxBelief, state.k, state.solverResult);
  if (probes.length === 0) return;
  pushUndoSnapshot();
  resolveFoxProbe(probes);
}

function scheduleFoxAutoStep() {
  clearTimeout(state.foxAutoTimer);
  if (!state.foxAutoPlay || state.phase !== 'fox-probe') return;
  if (state.turn >= 60) {
    stopFoxAuto();
    showToast('Auto-play stopped after 60 probes.', false, 2400);
    renderAll();
    return;
  }
  state.foxAutoTimer = setTimeout(() => {
    if (!state.foxAutoPlay || state.phase !== 'fox-probe') return;
    stepFoxAIOnce();
  }, 540);
}

function toggleFoxAuto() {
  if (state.variant !== 'fox' || state.role !== 'cops' || state.phase !== 'fox-probe') return;
  if (state.foxAutoPlay) {
    stopFoxAuto();
    renderAll();
    return;
  }
  if (state.solverResult && state.solverResult.solved && !state.solverResult.copWin) {
    showToast(`Uncatchable with k=${state.k} hunter — try increasing Cops k!`, true, 2800);
    return;
  }
  state.foxAutoPlay = true;
  renderAll();
  stepFoxAIOnce();
}

function handleStayAction() {
  if (!isHumanTurn()) return;
  if (state.variant === 'fox') {
    if (state.phase === 'fox-probe') {
      stepFoxAIOnce();
    } else if (state.phase === 'robber-turn') {
      showToast('In Fox in a Hole, the fox MUST move to an adjacent vertex!', true);
    }
    return;
  }
  if (state.phase === 'cops-turn') {
    handleVertexClick(state.cops[state.selectedCopIdx]);
  } else if (state.phase === 'robber-turn') {
    handleVertexClick(state.robber);
  } else if (state.phase === 'heli-robber-dash') {
    const legal = getLegalVerticesForHuman();
    if (legal.has(state.robber)) {
      handleVertexClick(state.robber);
    } else {
      showToast('You must dash — a helicopter is landing on your vertex!', true);
    }
  }
}

// ---------- AI Turn Execution ----------

function scheduleAIIfNeeded() {
  clearTimeout(state.aiTimer);
  if (state.editing || state.phase === 'gameover') return;
  if (isHumanTurn()) return;

  state.aiTimer = setTimeout(runAITurn, 340);
}

function runAITurn() {
  if (state.editing || state.phase === 'gameover' || isHumanTurn()) return;

  if (state.phase === 'fox-probe') {
    const probes = chooseFoxProbe(state.graph, state.foxBelief, state.k, state.solverResult);
    resolveFoxProbe(probes);
    return;
  }

  if (state.phase === 'place-cops') {
    const init = chooseInitialCops(state.graph, state.k, state.variant, state.solverResult);
    state.cops = init.slice();
    addLog(`AI placed Cops at ${init.map((v) => `v${v}`).join(', ')}`, 'cops');
    state.phase = 'place-robber';
    renderAll();
    scheduleAIIfNeeded();
    return;
  }

  if (state.phase === 'place-robber') {
    const r0 = chooseInitialRobber(state.graph, state.cops, state.variant, state.solverResult);
    state.robber = r0;
    addLog(state.variant === 'fog' && state.role === 'cops' ? 'Robber placed (hidden)' : `Robber placed at v${r0}`, 'robber');
    if (state.variant === 'fog') {
      const fog = initFogBelief(state.graph, state.cops, state.robber);
      state.fogBelief = fog.belief;
      state.fogSpotted = fog.spotted;
      if (fog.spotted) showToast(`Robber spotted at v${r0}!`);
    }
    beginCopsTurn();
    return;
  }

  if (state.phase === 'cops-turn') {
    state.copsBeforeTurn = state.cops.slice();
    const nextCops = chooseCopsMove(
      state.graph,
      state.cops,
      state.robber,
      state.variant,
      state.solverResult,
      state.fogBelief
    );
    state.cops = nextCops.slice();
    state.copMoved = new Array(state.k).fill(true);
    finishCopsTurn();
    return;
  }

  if (state.phase === 'robber-turn') {
    const prev = state.robber;
    const nextR = chooseRobberMove(
      state.graph,
      state.cops,
      state.robber,
      state.variant,
      state.solverResult
    );
    state.robber = nextR;

    if (state.variant === 'fog') {
      const fog = updateFogAfterRobberMove(state.graph, state.fogBelief, state.cops, state.robber);
      state.fogBelief = fog.belief;
      state.fogSpotted = fog.spotted;
      if (fog.spotted) {
        addLog(`T${state.turn}: Robber spotted at v${nextR}!`, 'robber');
        showToast(`Robber spotted at v${nextR}!`);
      } else {
        addLog(`T${state.turn}: Robber moved (hidden)`, 'robber');
      }
    } else {
      addLog(`T${state.turn}: Robber ${prev === nextR ? 'stays at' : `v${prev} →`} v${nextR}`, 'robber');
    }

    if (state.turn >= MAX_SURVIVAL_TURNS) {
      endGame('robber', `AI Robber survived ${MAX_SURVIVAL_TURNS} turns!`);
      return;
    }
    beginCopsTurn();
    return;
  }

  if (state.phase === 'heli-robber-dash') {
    const prev = state.robber;
    const nextR = chooseRobberMove(
      state.graph,
      state.copsBeforeTurn,
      state.robber,
      'helicopter',
      state.solverResult,
      state.pendingHeliCops
    );
    state.robber = nextR;
    state.cops = state.pendingHeliCops.slice();
    state.pendingHeliCops = null;
    addLog(`T${state.turn}: Robber dashed v${prev} → v${nextR}`, 'robber');

    if (state.turn >= MAX_SURVIVAL_TURNS) {
      endGame('robber', `AI Robber survived ${MAX_SURVIVAL_TURNS} helicopter sweeps!`);
      return;
    }
    beginCopsTurn();
  }
}

// ---------- Hint Engine ----------

function computeHint() {
  if (!isHumanTurn()) return;
  const g = state.graph;
  const sr = state.solverResult;

  if (state.phase === 'fox-probe') {
    const bInfo = sr && sr.solved && sr.lookupBelief ? sr.lookupBelief(state.foxBelief) : null;
    if (bInfo && bInfo.catchable && bInfo.bestProbes.length > 0) {
      const targets = state.k === 1
        ? bInfo.bestProbes.map((p) => p[0])
        : bInfo.bestProbe;
      state.hint = { type: 'vertex', targets };
      const label = state.k === 1
        ? targets.map(vertexName).join(' or ')
        : targets.map(vertexName).join(' + ');
      showToast(
        `Optimal probe: ${label} (${bInfo.moves} ${bInfo.moves === 1 ? 'probe' : 'probes'} left)`,
        false,
        3600
      );
      renderHints();
      return;
    }
    const heur = chooseFoxProbe(g, state.foxBelief, state.k, null);
    state.hint = { type: 'vertex', targets: heur };
    const label = heur.map(vertexName).join(' + ');
    const prefix = bInfo && !bInfo.catchable
      ? `Uncatchable with k=${state.k}! Heuristic: `
      : 'Heuristic probe: ';
    showToast(`${prefix}${label}`, false, 3400);
    renderHints();
    return;
  }

  if (state.phase === 'robber-turn' && state.variant === 'fox') {
    const moves = getFoxRobberMoves(g, state.robber);
    let bestR = moves[0];
    let bestScore = -Infinity;
    for (const v of moves) {
      const sc = g.adj[v].length * 10 - (state.cops.includes(v) ? 5 : 0);
      if (sc > bestScore) {
        bestScore = sc;
        bestR = v;
      }
    }
    state.hint = { type: 'arrows', arrows: [{ from: state.robber, to: bestR }] };
    showToast(`Hint: Move Fox → ${vertexName(bestR)}`, false, 3000);
    renderHints();
    return;
  }

  if (state.phase === 'place-cops') {
    const init = chooseInitialCops(g, state.k, state.variant, sr);
    const nextV = init[state.cops.length] ?? init[0];
    state.hint = { type: 'vertex', targets: [nextV] };
    showToast(`Hint: Place Cop ${state.cops.length + 1} at v${nextV}`);
    renderHints();
    return;
  }

  if (state.phase === 'place-robber') {
    const r0 = chooseInitialRobber(g, state.cops, state.variant, sr);
    state.hint = { type: 'vertex', targets: [r0] };
    showToast(`Hint: Start Robber at v${r0}`);
    renderHints();
    return;
  }

  if (state.phase === 'cops-turn') {
    const bestCops = chooseCopsMove(g, state.cops, state.robber, state.variant, sr, state.fogBelief);
    const arrows = [];
    for (let i = 0; i < state.k; i++) {
      if (!state.copMoved[i]) {
        arrows.push({ from: state.cops[i], to: bestCops[i], copIdx: i });
      }
    }
    state.hint = { type: 'arrows', arrows };
    const evalInfo =
      sr && sr.solved && state.variant !== 'fog'
        ? sr.lookup(state.cops, state.robber, 'cops')
        : null;
    const tag = evalInfo
      ? evalInfo.copWin
        ? ` (Cop-win ≤ ${evalInfo.moves})`
        : ' (Robber can evade)'
      : '';
    const moveStr = arrows.map((a) => `C${a.copIdx + 1}→v${a.to}`).join(', ');
    showToast(`Hint: ${moveStr}${tag}`, false, 3400);
    renderHints();
    return;
  }

  if (state.phase === 'robber-turn' || state.phase === 'heli-robber-dash') {
    const bestR = chooseRobberMove(
      g,
      state.phase === 'heli-robber-dash' ? state.copsBeforeTurn : state.cops,
      state.robber,
      state.variant,
      sr,
      state.pendingHeliCops
    );
    state.hint = { type: 'arrows', arrows: [{ from: state.robber, to: bestR }] };
    showToast(`Hint: Move Robber → v${bestR}`, false, 3000);
    renderHints();
  }
}

// ---------- Custom Graph Editor ----------

function toggleEditor(force) {
  state.editing = force !== undefined ? force : !state.editing;
  state.editSelectedNode = null;
  els.editorBar.hidden = !state.editing;
  els.btnEdit.textContent = state.editing ? 'Done' : 'Edit';

  if (state.editing) {
    clearTimeout(state.aiTimer);
    state.hint = null;
    // Clone current graph as custom editable copy
    state.graph = normalizeGraph({
      id: 'custom',
      name: 'Custom Graph',
      nodes: state.graph.nodes.map((nd) => ({ x: nd.x, y: nd.y, label: nd.label })),
      edges: state.graph.edges.map((e) => [e[0], e[1]]),
    });
    state.graphId = 'custom';
    els.graphSelect.value = 'custom';
    showToast('Click empty space to add a node; click two nodes to toggle an edge.', false, 3200);
    renderAll();
  } else {
    if (state.graph.nodes.length < 2) {
      showToast('Add at least 2 nodes before playing!', true);
      state.editing = true;
      els.editorBar.hidden = false;
      els.btnEdit.textContent = 'Done';
      return;
    }
    if (!state.graph.connected) {
      showToast('Warning: graph is disconnected — cops may need more units!', false, 2800);
    }
    recomputeSolver();
    resetGame();
  }
}

function handleEditorBoardClick(evt) {
  if (!state.editing || state.editTool !== 'connect') return;
  if (evt.target !== els.boardSvg) return; // clicked a node, not background
  if (state.graph.nodes.length >= 24) {
    showToast('Maximum 24 nodes in custom editor', true);
    return;
  }
  const pos = svgToNorm(evt.clientX, evt.clientY);
  const newNodes = state.graph.nodes.map((nd) => ({ x: nd.x, y: nd.y, label: nd.label }));
  newNodes.push({ x: pos.x, y: pos.y, label: String(newNodes.length) });
  const newEdges = state.graph.edges.map((e) => [e[0], e[1]]);
  // Auto-connect if a node was selected
  if (state.editSelectedNode !== null) {
    newEdges.push([state.editSelectedNode, newNodes.length - 1]);
    state.editSelectedNode = null;
  }
  state.graph = normalizeGraph({ id: 'custom', name: 'Custom Graph', nodes: newNodes, edges: newEdges });
  renderAll();
}

function handleEditorNodeClick(v) {
  if (state.editTool === 'delete') {
    const keepNodes = state.graph.nodes
      .filter((_, idx) => idx !== v)
      .map((nd, idx) => ({ x: nd.x, y: nd.y, label: String(idx) }));
    const remap = (id) => (id > v ? id - 1 : id);
    const keepEdges = state.graph.edges
      .filter(([a, b]) => a !== v && b !== v)
      .map(([a, b]) => [remap(a), remap(b)]);
    state.editSelectedNode = null;
    state.graph = normalizeGraph({ id: 'custom', name: 'Custom Graph', nodes: keepNodes, edges: keepEdges });
    renderAll();
    return;
  }

  // Connect / toggle edge tool
  if (state.editSelectedNode === null) {
    state.editSelectedNode = v;
    renderAll();
    return;
  }
  if (state.editSelectedNode === v) {
    state.editSelectedNode = null;
    renderAll();
    return;
  }
  const u = state.editSelectedNode;
  const a = Math.min(u, v);
  const b = Math.max(u, v);
  const exists = state.graph.edges.some(([x, y]) => x === a && y === b);
  let newEdges = state.graph.edges.map((e) => [e[0], e[1]]);
  if (exists) {
    newEdges = newEdges.filter(([x, y]) => !(x === a && y === b));
  } else {
    newEdges.push([a, b]);
  }
  state.editSelectedNode = null;
  state.graph = normalizeGraph({
    id: 'custom',
    name: 'Custom Graph',
    nodes: state.graph.nodes.map((nd) => ({ x: nd.x, y: nd.y, label: nd.label })),
    edges: newEdges,
  });
  renderAll();
}

// ---------- SVG Rendering ----------

function createSvgEl(tag, attrs = {}) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    el.setAttribute(k, String(v));
  }
  return el;
}

function renderAll() {
  renderEdges();
  renderFog();
  renderNodes();
  renderPieces();
  renderHints();
  updateStatusAndHud();
  updateTheoryPill();
  renderHistory();
}

function renderEdges() {
  els.layerEdges.innerHTML = '';
  const g = state.graph;
  if (!g) return;

  for (const [u, v, meta] of g.edges) {
    const p1 = nodeToSvg(g.nodes[u]);
    const p2 = nodeToSvg(g.nodes[v]);
    if (meta && meta.wrap) {
      const mx = (p1.x + p2.x) / 2 + (meta.bendX || 0) * VIEW_W;
      const my = (p1.y + p2.y) / 2 + (meta.bendY || 0) * VIEW_H;
      const path = createSvgEl('path', {
        d: `M ${p1.x} ${p1.y} Q ${mx} ${my} ${p2.x} ${p2.y}`,
        class: 'edge-line wrap',
      });
      els.layerEdges.appendChild(path);
    } else {
      const line = createSvgEl('line', {
        x1: p1.x,
        y1: p1.y,
        x2: p2.x,
        y2: p2.y,
        class: 'edge-line',
      });
      els.layerEdges.appendChild(line);
    }
  }
}

function renderFog() {
  els.layerFog.innerHTML = '';
  if (state.editing) return;
  const activeBelief =
    state.variant === 'fog' ? state.fogBelief : state.variant === 'fox' ? state.foxBelief : null;
  if (!activeBelief) return;
  const g = state.graph;

  for (const v of activeBelief) {
    const p = nodeToSvg(g.nodes[v]);
    const halo = createSvgEl('circle', {
      cx: p.x,
      cy: p.y,
      r: 27,
      class: 'fog-halo',
    });
    els.layerFog.appendChild(halo);
  }
}

function renderNodes() {
  els.layerNodes.innerHTML = '';
  const g = state.graph;
  if (!g) return;
  const legal = getLegalVerticesForHuman();
  const isCopPhase =
    state.phase === 'place-cops' || state.phase === 'cops-turn' || state.phase === 'fox-probe';
  const activeBelief =
    state.variant === 'fog' ? state.fogBelief : state.variant === 'fox' ? state.foxBelief : null;

  for (const nd of g.nodes) {
    const p = nodeToSvg(nd);
    const grp = createSvgEl('g', { class: 'node-group' });
    grp.addEventListener('click', (evt) => {
      evt.stopPropagation();
      handleVertexClick(nd.id);
    });

    const isLegal = legal.has(nd.id);
    let cls = 'node-circle';
    if (state.editing && state.editSelectedNode === nd.id) {
      cls += ' editor-selected';
    } else if (!state.editing && state.phase === 'fox-probe') {
      if (state.foxPendingProbes.includes(nd.id)) {
        cls += ' legal-cop';
      } else if (activeBelief && !activeBelief.has(nd.id)) {
        cls += ' cleared';
      }
    } else if (!state.editing && isLegal) {
      cls += isCopPhase ? ' legal-cop' : ' legal-robber';
    } else if (!state.editing && activeBelief && !activeBelief.has(nd.id)) {
      cls += ' cleared';
    }

    if (!state.editing && isLegal && state.phase !== 'place-cops' && state.phase !== 'fox-probe') {
      const pulse = createSvgEl('circle', {
        cx: p.x,
        cy: p.y,
        r: 23,
        class: `legal-pulse ${isCopPhase ? 'cop' : 'robber'}`,
      });
      grp.appendChild(pulse);
    }

    // Incoming helicopter landing ring during robber dash
    if (
      !state.editing &&
      state.phase === 'heli-robber-dash' &&
      state.pendingHeliCops &&
      state.pendingHeliCops.includes(nd.id)
    ) {
      const land = createSvgEl('circle', {
        cx: p.x,
        cy: p.y,
        r: 25,
        class: 'heli-landing-ring',
      });
      grp.appendChild(land);
    }

    const circle = createSvgEl('circle', {
      cx: p.x,
      cy: p.y,
      r: 17,
      class: cls,
    });
    const text = createSvgEl('text', {
      x: p.x,
      y: p.y,
      class: 'node-label',
    });
    text.textContent = nd.label;

    grp.appendChild(circle);
    grp.appendChild(text);
    els.layerNodes.appendChild(grp);
  }
}

function renderPieces() {
  if (state.editing) {
    els.layerPieces.innerHTML = '';
    return;
  }

  // Keep piece DOM elements persistent by ID so CSS transform transitions animate smoothly!
  const desiredIds = new Set();
  const g = state.graph;

  // Group cops by vertex to compute offsets when multiple cops share a vertex
  const vertexCounts = new Map();
  const vertexSeen = new Map();
  for (const v of state.cops) {
    vertexCounts.set(v, (vertexCounts.get(v) || 0) + 1);
  }

  // Render Cops
  for (let i = 0; i < state.cops.length; i++) {
    const v = state.cops[i];
    const p = nodeToSvg(g.nodes[v]);
    const totalHere = vertexCounts.get(v) || 1;
    const rank = vertexSeen.get(v) || 0;
    vertexSeen.set(v, rank + 1);

    let dx = 0;
    let dy = 0;
    if (totalHere > 1) {
      const angle = (2 * Math.PI * rank) / totalHere - Math.PI / 4;
      dx = Math.cos(angle) * 14;
      dy = Math.sin(angle) * 14;
    }

    const pieceId = `piece-cop-${i}`;
    desiredIds.add(pieceId);
    let grp = document.getElementById(pieceId);
    if (!grp) {
      grp = createSvgEl('g', { id: pieceId, class: 'piece-group' });
      const bg = createSvgEl('circle', { r: 15, class: 'piece-cop-bg' });
      const label = createSvgEl('text', { class: 'piece-text' });
      grp.appendChild(bg);
      grp.appendChild(label);
      els.layerPieces.appendChild(grp);
    }

    const labelEl = grp.querySelector('text');
    labelEl.textContent =
      state.variant === 'fox' ? (state.k === 1 ? 'H' : `H${i + 1}`) : `C${i + 1}`;

    grp.style.transform = `translate(${p.x + dx}px, ${p.y + dy}px)`;
    const bg = grp.querySelector('circle');
    const isActive =
      state.phase === 'cops-turn' &&
      isHumanTurn() &&
      state.selectedCopIdx === i &&
      !state.copMoved[i];
    const isMoved = state.phase === 'cops-turn' && state.copMoved[i];
    bg.setAttribute(
      'class',
      `piece-cop-bg${isActive ? ' active-cop' : isMoved ? ' moved' : ''}`
    );

    grp.onclick = (evt) => {
      evt.stopPropagation();
      if (state.phase === 'cops-turn' && isHumanTurn()) {
        if (!state.copMoved[i] && state.selectedCopIdx !== i) {
          state.selectedCopIdx = i;
          renderAll();
          return;
        }
      }
      handleVertexClick(v);
    };
  }

  // Render Robber (hide in Fog of War if human is Cops and robber is not spotted/captured;
  // in Fox mode 1P Hunter, fox is adversarial so state.robber is null)
  const hideRobber =
    (state.variant === 'fog' &&
      state.role === 'cops' &&
      !state.fogSpotted &&
      state.phase !== 'gameover') ||
    (state.variant === 'fox' && state.role === 'cops');

  if (state.robber !== null && !hideRobber) {
    const p = nodeToSvg(g.nodes[state.robber]);
    const pieceId = 'piece-robber';
    desiredIds.add(pieceId);
    let grp = document.getElementById(pieceId);
    if (!grp) {
      grp = createSvgEl('g', { id: pieceId, class: 'piece-group' });
      const bg = createSvgEl('circle', { r: 15, class: 'piece-robber-bg' });
      const label = createSvgEl('text', { class: 'piece-text' });
      grp.appendChild(bg);
      grp.appendChild(label);
      els.layerPieces.appendChild(grp);
    }
    const rLabelEl = grp.querySelector('text');
    rLabelEl.textContent = state.variant === 'fox' ? 'F' : 'R';
    const offset = state.cops.includes(state.robber) ? 10 : 0;
    grp.style.transform = `translate(${p.x + offset}px, ${p.y - offset}px)`;
    const bg = grp.querySelector('circle');
    const isGhost =
      (state.variant === 'fog' && !state.fogSpotted && state.role !== 'cops') ||
      (state.variant === 'fox' && state.role === '2p' && state.phase !== 'gameover');
    bg.setAttribute('class', `piece-robber-bg${isGhost ? ' ghost' : ''}`);
    grp.onclick = (evt) => {
      evt.stopPropagation();
      handleVertexClick(state.robber);
    };
  }

  // Remove stale pieces
  for (const child of Array.from(els.layerPieces.children)) {
    if (!desiredIds.has(child.id)) child.remove();
  }
}

function renderHints() {
  els.layerHints.innerHTML = '';
  if (!state.hint || state.editing) return;
  const g = state.graph;

  if (state.hint.type === 'vertex') {
    for (const v of state.hint.targets) {
      const p = nodeToSvg(g.nodes[v]);
      els.layerHints.appendChild(
        createSvgEl('circle', { cx: p.x, cy: p.y, r: 24, class: 'hint-ring' })
      );
    }
  } else if (state.hint.type === 'arrows') {
    for (const a of state.hint.arrows) {
      const p1 = nodeToSvg(g.nodes[a.from]);
      const p2 = nodeToSvg(g.nodes[a.to]);
      if (a.from === a.to) {
        els.layerHints.appendChild(
          createSvgEl('circle', { cx: p1.x, cy: p1.y, r: 24, class: 'hint-ring' })
        );
      } else {
        const dx = p2.x - p1.x;
        const dy = p2.y - p1.y;
        const len = Math.hypot(dx, dy) || 1;
        const x1 = p1.x + (dx / len) * 16;
        const y1 = p1.y + (dy / len) * 16;
        const x2 = p2.x - (dx / len) * 20;
        const y2 = p2.y - (dy / len) * 20;
        els.layerHints.appendChild(
          createSvgEl('line', {
            x1,
            y1,
            x2,
            y2,
            class: 'hint-line',
            'marker-end': 'url(#hintArrow)',
          })
        );
      }
    }
  }
}

function updateStatusAndHud() {
  const st = els.statusText;
  st.classList.remove('robber', 'done', 'edit');
  const isFox = state.variant === 'fox';

  els.roleCops.textContent = isFox ? 'Hunter' : 'Cops';
  els.roleRobber.textContent = isFox ? 'Fox' : 'Robber';
  els.btnStay.textContent = isFox ? 'AI Step' : 'Stay';
  els.btnHint.textContent = isFox ? 'Hint' : 'Hint';

  if (state.editing) {
    st.textContent =
      state.editTool === 'delete'
        ? 'Editor: Click any node to delete it'
        : state.editSelectedNode !== null
          ? `Editor: Click another node to toggle edge from v${state.editSelectedNode}`
          : 'Editor: Click empty space to add node, or click a node to connect';
    st.classList.add('edit');
  } else if (state.phase === 'gameover') {
    if (isFox) {
      st.textContent = state.winner === 'cops' ? 'Fox caught!' : 'Fox escapes!';
    } else {
      st.textContent = state.winner === 'cops' ? 'Cops win!' : 'Robber escapes!';
    }
    st.classList.add('done');
  } else if (state.phase === 'fox-probe') {
    if (isHumanTurn()) {
      const rem = Math.min(state.k, state.graph.nodes.length) - state.foxPendingProbes.length;
      const advTag = state.role === 'cops' ? ' (Adversarial Fox)' : '';
      st.textContent =
        state.k === 1
          ? `Day ${state.turn + 1}: Click any hole to probe${advTag}`
          : `Day ${state.turn + 1}: Probe ${rem} more ${rem === 1 ? 'hole' : 'holes'}${advTag}`;
    } else {
      st.textContent = 'AI Hunter probing...';
    }
  } else if (state.phase === 'place-cops') {
    st.textContent = isHumanTurn()
      ? `Place Cop ${state.cops.length + 1} of ${state.k}`
      : 'AI placing Cops...';
  } else if (state.phase === 'place-robber') {
    st.textContent = isHumanTurn()
      ? isFox
        ? 'Place the Fox in a starting hole'
        : 'Place the Robber'
      : 'AI placing Robber...';
    st.classList.add('robber');
  } else if (state.phase === 'cops-turn') {
    const remaining = state.copMoved.filter((m) => !m).length;
    st.textContent = isHumanTurn()
      ? `Cops' turn — Move C${state.selectedCopIdx + 1} (${remaining} left)`
      : 'AI Cops moving...';
  } else if (state.phase === 'robber-turn') {
    st.textContent = isHumanTurn()
      ? isFox
        ? "Fox's turn — Must move to an adjacent hole!"
        : "Robber's turn — Evade!"
      : 'AI Robber moving...';
    st.classList.add('robber');
  } else if (state.phase === 'heli-robber-dash') {
    st.textContent = isHumanTurn()
      ? 'Helicopters incoming! Dash to a safe vertex'
      : 'AI Robber dashing...';
    st.classList.add('robber');
  }

  if (isFox) {
    const bSize = state.foxBelief ? state.foxBelief.size : 0;
    els.hudTurn.textContent = `Probes: ${state.turn}`;
    els.hudSub.textContent = `Possible holes: ${bSize}`;
    const sr = state.solverResult;
    if (sr && sr.solved && state.foxBelief) {
      const bInfo = sr.lookupBelief(state.foxBelief);
      els.hudOpt.hidden = false;
      els.hudOpt.classList.toggle('uncatchable', !bInfo.catchable);
      els.hudOpt.textContent = bInfo.catchable
        ? `Optimal left: ${bInfo.moves}`
        : `Uncatchable (k=${state.k})`;
    } else {
      els.hudOpt.hidden = true;
    }
  } else {
    els.hudTurn.textContent = `Turn ${state.turn}`;
    els.hudSub.textContent = state.graph ? state.graph.name : '';
    els.hudOpt.hidden = true;
  }

  els.btnAutoFox.hidden =
    !isFox || state.editing || state.role !== 'cops' || state.phase === 'gameover';
  els.btnAutoFox.textContent = state.foxAutoPlay ? 'Stop' : 'Auto';
  els.btnAutoFox.classList.toggle('active', state.foxAutoPlay);
  els.btnHistory.textContent = `Log (${state.log.length})`;

  const canHumanAct = isHumanTurn();
  els.btnHint.disabled = !canHumanAct;
  els.btnStay.disabled = isFox
    ? !canHumanAct || state.phase !== 'fox-probe'
    : !canHumanAct ||
      (state.phase !== 'cops-turn' &&
        state.phase !== 'robber-turn' &&
        state.phase !== 'heli-robber-dash');
  els.btnUndo.disabled = state.editing || state.history.length === 0;
}

function renderHistory() {
  els.historyList.innerHTML = '';
  for (let i = state.log.length - 1; i >= 0; i--) {
    const item = state.log[i];
    const li = document.createElement('li');
    li.className = `history-item ${item.side}`;
    li.textContent = item.text;
    els.historyList.appendChild(li);
  }
}

function openTheoryModal() {
  const g = state.graph;
  const sr = state.solverResult;
  let solveLabel;
  if (state.variant === 'fox') {
    solveLabel = sr && sr.solved
      ? sr.copWin
        ? `<strong>Exact Belief-State BFS:</strong> ${state.k} ${state.k === 1 ? 'hunter catches' : 'hunters catch'} an adversarial fox in at least <strong>${sr.optimalCaptureMoves}</strong> ${sr.optimalCaptureMoves === 1 ? 'probe' : 'probes'} (${sr.stateCount.toLocaleString()} reachable belief states).`
        : `<strong>Exact Belief-State BFS:</strong> <strong>Uncatchable</strong> by ${state.k} ${state.k === 1 ? 'hunter' : 'hunters'}! (${sr.stateCount.toLocaleString()} reachable belief states analyzed).`
      : `<strong>AI Mode:</strong> Belief-shrinking heuristic (graph exceeds n &le; 16 exact belief-state budget).`;
  } else {
    solveLabel = sr && sr.solved
      ? sr.copWin
        ? `<strong>Exact Solver:</strong> ${state.k} ${state.k === 1 ? 'cop wins' : 'cops win'} in at most <strong>${sr.optimalCaptureMoves}</strong> moves (${sr.stateCount.toLocaleString()} states solved).`
        : `<strong>Exact Solver:</strong> ${state.k} ${state.k === 1 ? 'cop cannot' : 'cops cannot'} catch an optimal robber (${sr.stateCount.toLocaleString()} states solved).`
      : `<strong>AI Mode:</strong> Strong minimax heuristic (state space exceeds exact browser budget).`;
  }

  els.modalGraphSummary.innerHTML = `
    <div><strong>${g.name}</strong> &middot; ${g.nodes.length} vertices, ${g.edges.length} edges${g.copNumber != null ? ` &middot; Classic c(G) = ${g.copNumber}` : ''}${g.treewidth != null ? ` &middot; tw(G) = ${g.treewidth}` : ''}</div>
    ${g.description ? `<div style="margin-top:4px;color:#475569;">${g.description}</div>` : ''}
    <div style="margin-top:6px;">${solveLabel}</div>
  `;
  els.theoryModal.hidden = false;
}

// ---------- Event Wiring ----------

function setRole(role) {
  state.role = role;
  els.roleCops.classList.toggle('active', role === 'cops');
  els.roleRobber.classList.toggle('active', role === 'robber');
  els.role2P.classList.toggle('active', role === '2p');
  resetGame();
}

els.roleCops.addEventListener('click', () => setRole('cops'));
els.roleRobber.addEventListener('click', () => setRole('robber'));
els.role2P.addEventListener('click', () => setRole('2p'));

els.graphSelect.addEventListener('change', (e) => {
  state.editing = false;
  els.editorBar.hidden = true;
  els.btnEdit.textContent = 'Edit';
  loadGraph(e.target.value, true);
});

els.kSelect.addEventListener('change', (e) => {
  state.k = parseInt(e.target.value, 10);
  recomputeSolver();
  resetGame();
});

els.variantSelect.addEventListener('change', (e) => {
  state.variant = e.target.value;
  if (state.variant === 'fox') {
    state.k = 1;
    els.kSelect.value = '1';
  } else if (state.variant === 'helicopter' && state.graph?.treewidth != null) {
    state.k = Math.min(4, state.graph.treewidth + 1);
    els.kSelect.value = String(state.k);
  }
  recomputeSolver();
  resetGame();
});

els.btnAutoFox.addEventListener('click', toggleFoxAuto);

els.boardSvg.addEventListener('click', handleEditorBoardClick);

els.btnTheory.addEventListener('click', openTheoryModal);
els.theoryPill.addEventListener('click', openTheoryModal);
els.btnTheoryClose.addEventListener('click', () => {
  els.theoryModal.hidden = true;
});
els.theoryModal.addEventListener('click', (e) => {
  if (e.target === els.theoryModal) els.theoryModal.hidden = true;
});

els.btnHint.addEventListener('click', computeHint);
els.btnStay.addEventListener('click', handleStayAction);
els.btnUndo.addEventListener('click', undoMove);
els.btnEdit.addEventListener('click', () => toggleEditor());
els.btnRestart.addEventListener('click', () => {
  if (state.graphId === 'random-planar' || state.graphId === 'random-er') {
    loadGraph(state.graphId, false);
  } else {
    resetGame();
  }
});
els.btnPlayAgain.addEventListener('click', resetGame);

els.btnHistory.addEventListener('click', () => {
  els.historyDrawer.hidden = !els.historyDrawer.hidden;
});
els.btnHistoryClose.addEventListener('click', () => {
  els.historyDrawer.hidden = true;
});

els.edToolConnect.addEventListener('click', () => {
  state.editTool = 'connect';
  state.editSelectedNode = null;
  els.edToolConnect.classList.add('active');
  els.edToolDelete.classList.remove('active');
  renderAll();
});
els.edToolDelete.addEventListener('click', () => {
  state.editTool = 'delete';
  state.editSelectedNode = null;
  els.edToolDelete.classList.add('active');
  els.edToolConnect.classList.remove('active');
  renderAll();
});
els.edClear.addEventListener('click', () => {
  state.editSelectedNode = null;
  state.graph = normalizeGraph({ id: 'custom', name: 'Custom Graph', nodes: [], edges: [] });
  renderAll();
});
els.edDone.addEventListener('click', () => toggleEditor(false));

// Keyboard shortcuts
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    els.theoryModal.hidden = true;
    els.historyDrawer.hidden = true;
  } else if (e.key === ' ' && !state.editing && els.theoryModal.hidden) {
    e.preventDefault();
    handleStayAction();
  } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
    e.preventDefault();
    undoMove();
  }
});

// Initialize on Cycle C6 (classic 2-cop pursuit)
loadGraph('c6', true);
