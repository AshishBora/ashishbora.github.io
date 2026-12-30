/**
 * Dynamical Billiards — Interactive Simulator, Renderer & Puzzle Controller
 */

import {
  BilliardParticle,
  ChaosBundle,
  CoverageGrid,
  TWO_PI,
  sampleFlight,
  sampleSupercapPoint,
  sampleQuarticOvalPoint,
  traceBounces,
} from './engine.js';
import {
  DEFAULT_CUSTOM_VERTICES,
  E2_DIAGONAL_W0,
  RATIONAL_PONCELET_PRESETS,
  TABLE_CATALOG,
  buildTable,
  computeEllipseCaustic,
  triangleFromAngles,
} from './tables.js';
import { CHALLENGES } from './challenges.js';

const ORBIT_PALETTE = [
  '#2563eb', // blue
  '#e11d48', // rose
  '#059669', // emerald
  '#d97706', // amber
  '#7c3aed', // violet
  '#0891b2', // cyan
];

const STORAGE_KEY = 'dynamical_billiards_solved_v1';

// DOM references
const els = {
  statusText: document.getElementById('statusText'),
  regimePill: document.getElementById('regimePill'),
  modeSandbox: document.getElementById('modeSandbox'),
  modeChallenges: document.getElementById('modeChallenges'),
  challengeBadge: document.getElementById('challengeBadge'),
  tableSelect: document.getElementById('tableSelect'),
  paramWrap: document.getElementById('paramWrap'),
  paramLabel: document.getElementById('paramLabel'),
  paramSlider: document.getElementById('paramSlider'),
  paramVal: document.getElementById('paramVal'),
  paramWrap2: document.getElementById('paramWrap2'),
  paramLabel2: document.getElementById('paramLabel2'),
  paramSlider2: document.getElementById('paramSlider2'),
  paramVal2: document.getElementById('paramVal2'),
  magneticSlider: document.getElementById('magneticSlider'),
  magneticVal: document.getElementById('magneticVal'),
  btnChaos: document.getElementById('btnChaos'),
  btnNoSlip: document.getElementById('btnNoSlip'),
  extraParamBar: document.getElementById('extraParamBar'),
  stadiumExtraGroup: document.getElementById('stadiumExtraGroup'),
  capFamilySelect: document.getElementById('capFamilySelect'),
  capPWrap: document.getElementById('capPWrap'),
  capPSlider: document.getElementById('capPSlider'),
  capPVal: document.getElementById('capPVal'),
  stadiumStabilityChip: document.getElementById('stadiumStabilityChip'),
  quarticExtraGroup: document.getElementById('quarticExtraGroup'),
  quarticFamilySelect: document.getElementById('quarticFamilySelect'),
  btnPolarCaps: document.getElementById('btnPolarCaps'),
  gridPolyExtraGroup: document.getElementById('gridPolyExtraGroup'),
  gridPresetSelect: document.getElementById('gridPresetSelect'),
  gridStatsChip: document.getElementById('gridStatsChip'),
  toricExtraGroup: document.getElementById('toricExtraGroup'),
  toricIfaceSelect: document.getElementById('toricIfaceSelect'),
  toricStatsChip: document.getElementById('toricStatsChip'),
  noSlipExtraGroup: document.getElementById('noSlipExtraGroup'),
  noSlipGammaSlider: document.getElementById('noSlipGammaSlider'),
  noSlipGammaVal: document.getElementById('noSlipGammaVal'),
  noSlipGammaBtns: document.getElementById('noSlipGammaBtns'),
  noSlipOmegaSlider: document.getElementById('noSlipOmegaSlider'),
  noSlipOmegaVal: document.getElementById('noSlipOmegaVal'),
  stageWrap: document.getElementById('stageWrap'),
  tableCanvas: document.getElementById('tableCanvas'),
  poincareCanvas: document.getElementById('poincareCanvas'),
  hudBounces: document.getElementById('hudBounces'),
  hudLength: document.getElementById('hudLength'),
  hudPeriodic: document.getElementById('hudPeriodic'),
  hudExtra: document.getElementById('hudExtra'),
  toast: document.getElementById('toast'),
  sandboxSide: document.getElementById('sandboxSide'),
  challengesSide: document.getElementById('challengesSide'),
  chkAccumulate: document.getElementById('chkAccumulate'),
  btnClearPhase: document.getElementById('btnClearPhase'),
  presetButtons: document.getElementById('presetButtons'),
  ponceletBox: document.getElementById('ponceletBox'),
  ponceletButtons: document.getElementById('ponceletButtons'),
  ponceletReadout: document.getElementById('ponceletReadout'),
  noSlipPresetsBox: document.getElementById('noSlipPresetsBox'),
  noSlipPresetButtons: document.getElementById('noSlipPresetButtons'),
  tableNote: document.getElementById('tableNote'),
  challengeProgressSummary: document.getElementById('challengeProgressSummary'),
  acTitle: document.getElementById('acTitle'),
  acBadge: document.getElementById('acBadge'),
  acDesc: document.getElementById('acDesc'),
  acProgressBar: document.getElementById('acProgressBar'),
  acStatus: document.getElementById('acStatus'),
  btnHint: document.getElementById('btnHint'),
  btnNextChallenge: document.getElementById('btnNextChallenge'),
  acHintBox: document.getElementById('acHintBox'),
  challengeList: document.getElementById('challengeList'),
  btnPlayPause: document.getElementById('btnPlayPause'),
  btnStep: document.getElementById('btnStep'),
  btnBurst: document.getElementById('btnBurst'),
  btnClear: document.getElementById('btnClear'),
  speedSlider: document.getElementById('speedSlider'),
  trailSelect: document.getElementById('trailSelect'),
  btnNormals: document.getElementById('btnNormals'),
  btnCaustic: document.getElementById('btnCaustic'),
  btnGridOverlayBar: document.getElementById('btnGridOverlayBar'),
  covPanelTitle: document.getElementById('covPanelTitle'),
  btnCovMode: document.getElementById('btnCovMode'),
  gridResSlider: document.getElementById('gridResSlider'),
  gridResVal: document.getElementById('gridResVal'),
  btnCovScale: document.getElementById('btnCovScale'),
  btnGridOverlay: document.getElementById('btnGridOverlay'),
  coverageCanvas: document.getElementById('coverageCanvas'),
  covFilled: document.getElementById('covFilled'),
  covTime: document.getElementById('covTime'),
  covAlpha: document.getElementById('covAlpha'),
  btnTheory: document.getElementById('btnTheory'),
  theoryModal: document.getElementById('theoryModal'),
  btnTheoryClose: document.getElementById('btnTheoryClose'),
  modalTableSummary: document.getElementById('modalTableSummary'),
};

// Application state
const state = {
  mode: 'sandbox', // 'sandbox' | 'challenges'
  tableId: 'ellipse',
  tableParams: {
    radius: 1.0,
    eccentricity: 0.72,
    exactA2: null,
    aspect: 1.5,
    alpha: 60,
    beta: 55,
    scattererRadius: 0.42,
    straightRatio: 1.6,
    capA: 1.2,
    halfH: 0.6,
    capFamily: 'E',
    capP: 3.0,
    quarticFamily: 'cross',
    quarticGamma: 2.0,
    quarticAlpha: 0.5,
    quarticA: 1.0,
    gridPreset: 'h1',
    nRatio: 1.6,
    interfaceType: 'vertical',
    stemWidthRatio: 0.7,
    vertices: DEFAULT_CUSTOM_VERTICES.map(p => ({ ...p })),
    triangleVertices: null,
  },
  table: null,
  magneticB: 0,
  chaosMode: false,
  noSlipMode: false,
  noSlipGamma: 0.5,
  noSlipOmega0: 0.0,
  showPolarCaps: false,
  activePoncelet: null,
  playing: true,
  speed: 1.3,
  maxTrail: 250,
  showNormals: false,
  showCaustic: true,
  showGridOverlay: false,
  coverageResolution: 48,
  coverageMetric: 'filled', // 'filled' (1 - U, default) | 'uncovered' (U)
  coverageLogScale: false,
  coverageGrid: null,

  // Active trajectories
  particles: [], // in normal mode: 1 or multiple particles (e.g. sweep/both)
  bundle: null,  // in chaosMode: ChaosBundle
  bundleStats: null,
  orbitColorIdx: 0,

  // Accumulated Poincaré points: { sNorm, sinTheta, color }
  poincarePoints: [],

  // Pointer interaction state
  aiming: null, // { x, y, currX, currY, angle, preview }
  draggingVertexIdx: -1,
  hoverVertexIdx: -1,
  hoverMidpointIdx: -1,
  lastAngle: 0.68,

  // Challenges
  activeChallengeIdx: 0,
  solvedSet: loadSolvedChallenges(),
  challengeSolvedThisRun: false,

  // Viewport transform cache
  view: { scale: 180, ox: 300, oy: 240, width: 600, height: 480 },
};

function loadSolvedChallenges() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return new Set(JSON.parse(raw));
  } catch (_) {}
  return new Set();
}

function saveSolvedChallenges() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...state.solvedSet]));
  } catch (_) {}
}

let toastTimer = null;
function showToast(msg) {
  els.toast.textContent = msg;
  els.toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => els.toast.classList.remove('show'), 2400);
}

/* ======================== TABLE & UI SYNC ======================== */

function rebuildTable(keepLaunch = false) {
  const id = state.tableId;
  const p = { ...state.tableParams };
  if (id === 'triangle' && state.tableParams.triangleVertices) {
    p.vertices = state.tableParams.triangleVertices;
  }
  state.table = buildTable(id, p);

  // Update regime badge & description
  els.regimePill.textContent = state.table.regime;
  els.regimePill.className = `meta-pill ${state.table.regimeClass || 'integrable'}`;
  els.tableNote.textContent = state.table.description;
  els.modalTableSummary.innerHTML = `<strong>${state.table.name}</strong> (${state.table.regime}): ${state.table.description}`;

  syncParamControls();
  syncExtraParamBar();
  renderPresets();
  renderPonceletPresets();
  renderNoSlipPresets();
  resetCoverageGrid();

  if (!keepLaunch) {
    clearTrajectories(true);
    if (state.mode === 'sandbox') {
      const def = state.table.defaultLaunch;
      if (def) launchAt(def.x, def.y, def.angle);
    }
  }
  updateHUD();
  drawCoveragePlot();
}

function getPhysicsOptions() {
  if (!state.noSlipMode) return null;
  return { noSlip: true, gamma: state.noSlipGamma, omega0: state.noSlipOmega0 };
}

function updateEpsSliderLabel() {
  if (!els.gridResVal) return;
  const eps = state.coverageGrid ? state.coverageGrid.eps : 0;
  els.gridResVal.textContent = `${state.coverageResolution}× · ε=${eps.toFixed(3)}`;
}

function resetCoverageGrid() {
  if (!state.table) return;
  state.coverageGrid = new CoverageGrid(state.table, state.coverageResolution);
  updateEpsSliderLabel();
  updateCoverageMetrics();
  drawCoveragePlot();
}

function syncGridOverlayButtons() {
  if (els.btnGridOverlay) els.btnGridOverlay.classList.toggle('active', state.showGridOverlay);
  if (els.btnGridOverlayBar) els.btnGridOverlayBar.classList.toggle('active', state.showGridOverlay);
}

function syncCovModeUI() {
  const isFilled = state.coverageMetric === 'filled';
  if (els.covPanelTitle) {
    els.covPanelTitle.textContent = isFilled ? 'Area-Fill: Filled %' : 'Area-Fill: Uncovered U';
  }
  if (els.btnCovMode) {
    els.btnCovMode.textContent = isFilled ? 'Filled %' : 'Uncovered U';
    els.btnCovMode.classList.toggle('active', isFilled);
  }
}

function updateCoverageMetrics() {
  const g = state.coverageGrid;
  if (!g || !els.covFilled) return;
  if (state.coverageMetric === 'filled') {
    const filledPct = (g.getFilledFraction() * 100).toFixed(1);
    els.covFilled.textContent = `Filled: ${filledPct}%`;
  } else {
    els.covFilled.textContent = `Uncovered: ${g.getUncoveredFraction().toFixed(3)}`;
  }
  els.covTime.textContent = `T = ${g.lastTime.toFixed(1)}`;
  const fit = g.estimateDecayExponent();
  els.covAlpha.textContent = fit.valid ? `α ≈ ${fit.alpha.toFixed(2)}` : 'α ≈ —';
}

function syncExtraParamBar() {
  const id = state.tableId;
  const showStadium = id === 'elliptical_stadium';
  const showQuartic = id === 'quartic_oval';
  const showGridPoly = id === 'grid_polygon';
  const showToric = id === 'toric_refraction';
  const showNoSlip = state.noSlipMode;
  const anyVisible = showStadium || showQuartic || showGridPoly || showToric || showNoSlip;

  if (els.extraParamBar) els.extraParamBar.hidden = !anyVisible;
  if (els.stadiumExtraGroup) els.stadiumExtraGroup.hidden = !showStadium;
  if (els.quarticExtraGroup) els.quarticExtraGroup.hidden = !showQuartic;
  if (els.gridPolyExtraGroup) els.gridPolyExtraGroup.hidden = !showGridPoly;
  if (els.toricExtraGroup) els.toricExtraGroup.hidden = !showToric;
  if (els.noSlipExtraGroup) els.noSlipExtraGroup.hidden = !showNoSlip;

  if (showStadium && state.table && state.table.stadiumStability) {
    const fam = state.tableParams.capFamily || 'E';
    if (els.capFamilySelect) els.capFamilySelect.value = fam;
    if (els.capPWrap) els.capPWrap.hidden = fam === 'E';
    if (els.capPSlider) els.capPSlider.value = String(state.tableParams.capP ?? 3.0);
    if (els.capPVal) els.capPVal.textContent = Number(state.tableParams.capP ?? 3.0).toFixed(1);
    const st = state.table.stadiumStability;
    let txt = `κ₀=${st.kappa0Str} · A₀: ${st.A0} (tr H₀=${st.trH0Str})`;
    if (st.pantographicNote) {
      txt += ` · ${st.pantographicNote}`;
    }
    if (els.stadiumStabilityChip) els.stadiumStabilityChip.textContent = txt;
  }

  if (showQuartic) {
    if (els.quarticFamilySelect) els.quarticFamilySelect.value = state.tableParams.quarticFamily || 'cross';
    if (els.btnPolarCaps) {
      els.btnPolarCaps.hidden = (state.tableParams.quarticFamily || 'cross') !== 'cross';
      els.btnPolarCaps.classList.toggle('active', state.showPolarCaps);
    }
  }

  if (showGridPoly && state.table && state.table.gridInfo) {
    const gi = state.table.gridInfo;
    if (els.gridPresetSelect) els.gridPresetSelect.value = gi.presetId;
    if (els.gridStatsChip) {
      els.gridStatsChip.textContent = `A=${gi.area} · h=${gi.holes} · L=${gi.perimeter} · c(P)=${gi.loopCount} · L≥4c (${gi.perimeter}≥${4 * gi.loopCount}) · A≥3c−2 (${gi.area}≥${3 * gi.loopCount - 2})`;
    }
  }

  if (showToric && state.table && state.table.toricInfo) {
    const ti = state.table.toricInfo;
    if (els.toricIfaceSelect) els.toricIfaceSelect.value = ti.interfaceType;
    updateToricStatsChip();
  }

  if (showNoSlip) {
    if (els.noSlipGammaSlider) els.noSlipGammaSlider.value = String(state.noSlipGamma);
    if (els.noSlipGammaVal) els.noSlipGammaVal.textContent = state.noSlipGamma.toFixed(2);
    if (els.noSlipOmegaSlider) els.noSlipOmegaSlider.value = String(state.noSlipOmega0);
    if (els.noSlipOmegaVal) els.noSlipOmegaVal.textContent = state.noSlipOmega0.toFixed(2);
  }
}

function updateToricStatsChip() {
  if (!els.toricStatsChip || !state.table || !state.table.toricInfo) return;
  const ti = state.table.toricInfo;
  const p = state.particles[0];
  const wx = p ? p.windingX : 0;
  const wy = p ? p.windingY : 0;
  const refr = p ? p.refractCount : 0;
  const tir = p ? p.tirCount : 0;
  els.toricStatsChip.textContent = `Winding (w_x, w_y) = (${wx}, ${wy}) · θ_c = ${ti.criticalAngleDeg.toFixed(1)}° · Refr: ${refr}, TIR: ${tir}`;
}

function syncParamControls() {
  const cat = TABLE_CATALOG.find(c => c.id === state.tableId);
  if (state.tableId === 'triangle') {
    els.paramWrap.hidden = false;
    els.paramWrap2.hidden = false;
    els.paramLabel.textContent = 'α (°)';
    els.paramSlider.min = '20';
    els.paramSlider.max = '125';
    els.paramSlider.step = '1';
    const a = state.table.params.alpha;
    const b = state.table.params.beta;
    els.paramSlider.value = String(a);
    els.paramVal.textContent = `${a}°`;

    els.paramLabel2.textContent = 'β (°)';
    els.paramSlider2.min = '20';
    els.paramSlider2.max = String(Math.max(25, 155 - a));
    els.paramSlider2.step = '1';
    els.paramSlider2.value = String(b);
    els.paramVal2.textContent = `${b}°`;
  } else if (state.tableId === 'elliptical_stadium') {
    const fam = state.tableParams.capFamily || 'E';
    els.paramWrap.hidden = false;
    els.paramWrap2.hidden = false;
    els.paramLabel.textContent = 'Cap a';
    els.paramSlider.min = '0.5';
    els.paramSlider.max = fam === 'Cp' ? '5.0' : '2.2';
    els.paramSlider.step = '0.05';
    const a = state.tableParams.capA ?? 1.2;
    els.paramSlider.value = String(a);
    els.paramVal.textContent = Number(a).toFixed(2);

    els.paramLabel2.textContent = 'Half-len h';
    els.paramSlider2.min = '0.0';
    els.paramSlider2.max = '2.5';
    els.paramSlider2.step = '0.05';
    const h = state.tableParams.halfH ?? 0.6;
    els.paramSlider2.value = String(h);
    els.paramVal2.textContent = Number(h).toFixed(2);
  } else if (state.tableId === 'quartic_oval') {
    const fam = state.tableParams.quarticFamily || 'cross';
    els.paramWrap.hidden = false;
    els.paramWrap2.hidden = false;
    if (fam === 'cross') {
      els.paramLabel.textContent = 'Cross γ';
      els.paramSlider.min = '-0.9';
      els.paramSlider.max = '2.9';
      els.paramSlider.step = '0.05';
      const g = state.tableParams.quarticGamma ?? 2.0;
      els.paramSlider.value = String(g);
      els.paramVal.textContent = Number(g).toFixed(2);
    } else {
      els.paramLabel.textContent = 'Smooth α';
      els.paramSlider.min = '0.05';
      els.paramSlider.max = '1.0';
      els.paramSlider.step = '0.05';
      const al = state.tableParams.quarticAlpha ?? 0.5;
      els.paramSlider.value = String(al);
      els.paramVal.textContent = Number(al).toFixed(2);
    }
    els.paramLabel2.textContent = 'Axis a';
    els.paramSlider2.min = '0.5';
    els.paramSlider2.max = '2.0';
    els.paramSlider2.step = '0.05';
    const qa = state.tableParams.quarticA ?? 1.0;
    els.paramSlider2.value = String(qa);
    els.paramVal2.textContent = Number(qa).toFixed(2);
  } else if (cat && cat.paramKey) {
    els.paramWrap.hidden = false;
    els.paramWrap2.hidden = true;
    els.paramLabel.textContent = cat.paramLabel;
    els.paramSlider.min = String(cat.min);
    els.paramSlider.max = String(cat.max);
    els.paramSlider.step = String(cat.step);
    const val = state.tableParams[cat.paramKey] ?? cat.defaultVal;
    els.paramSlider.value = String(val);
    els.paramVal.textContent = Number(val).toFixed(2);
  } else {
    els.paramWrap.hidden = true;
    els.paramWrap2.hidden = true;
  }
}

function clearTrajectories(clearPhase = false) {
  state.particles = [];
  state.bundle = null;
  state.bundleStats = null;
  state.challengeSolvedThisRun = false;
  if (clearPhase || !els.chkAccumulate.checked) {
    state.poincarePoints = [];
  }
  resetCoverageGrid();
  updateHUD();
  drawPoincare();
}

function nextColor() {
  const c = ORBIT_PALETTE[state.orbitColorIdx % ORBIT_PALETTE.length];
  state.orbitColorIdx++;
  return c;
}

function launchAt(x, y, angle, append = false) {
  if (!state.table.containsPoint(x, y, 1e-4)) return;
  const effAngle = state.table.enforce45Deg
    ? Math.round((angle - Math.PI / 4) / (Math.PI / 2)) * (Math.PI / 2) + Math.PI / 4
    : angle;
  state.lastAngle = effAngle;
  state.challengeSolvedThisRun = false;
  const physics = getPhysicsOptions();

  if (state.chaosMode) {
    state.particles = [];
    state.bundle = new ChaosBundle(state.table, x, y, effAngle, 36, 1e-4, state.magneticB, physics);
    state.bundleStats = state.bundle.measureDivergence();
    if (!els.chkAccumulate.checked) state.poincarePoints = [];
    resetCoverageGrid();
    if (state.coverageGrid) state.coverageGrid.markPoint(x, y);
  } else {
    state.bundle = null;
    state.bundleStats = null;
    if (!append) {
      state.particles = [];
      if (!els.chkAccumulate.checked) state.poincarePoints = [];
      resetCoverageGrid();
    }
    const p = new BilliardParticle(state.table, x, y, effAngle, state.magneticB, nextColor(), physics);
    state.particles.push(p);
    if (state.coverageGrid) {
      state.coverageGrid.markPoint(x, y);
      state.coverageGrid.recordSample(0);
    }
  }

  state.playing = true;
  els.btnPlayPause.textContent = 'Pause';
  updateCoverageMetrics();
  drawCoveragePlot();
  updateHUD();
}

function recordBouncesToPoincare(particle, startIdx) {
  const hist = particle.bounceHistory;
  for (let i = startIdx; i < hist.length; i++) {
    state.poincarePoints.push({
      sNorm: hist[i].sNorm,
      sinTheta: hist[i].sinTheta,
      color: particle.color,
    });
  }
  if (state.poincarePoints.length > 6000) {
    state.poincarePoints.splice(0, state.poincarePoints.length - 6000);
  }
}

/* ======================== QUICK EXPERIMENTS ======================== */

function renderPresets() {
  const id = state.tableId;
  const presets = [];

  if (id === 'circle') {
    presets.push({
      label: '5-Star Periodic',
      action: () => {
        state.chaosMode = false; syncChaosBtn();
        const r = state.table.params.radius;
        // Exact regular pentagram connecting (r, 0) -> (r cos(4pi/5), r sin(4pi/5))
        const tx = r * Math.cos((4 * Math.PI) / 5);
        const ty = r * Math.sin((4 * Math.PI) / 5);
        launchAt(0.5 * (r + tx), 0.5 * ty, Math.atan2(ty, tx - r));
      },
    });
    presets.push({
      label: 'Whispering Caustic',
      action: () => {
        state.chaosMode = false; syncChaosBtn();
        launchAt(0, 0.86 * state.table.params.radius, 0.05);
      },
    });
  } else if (id === 'ellipse') {
    presets.push({
      label: 'Focus F₁ → F₂',
      highlight: true,
      action: () => {
        state.chaosMode = false; syncChaosBtn();
        const f1 = state.table.foci[0];
        launchAt(f1.x, f1.y, 0.72);
      },
    });
    presets.push({
      label: 'Ellipse Caustic',
      action: () => {
        state.chaosMode = false; syncChaosBtn();
        launchAt(0, 0.72 * state.table.params.b, 0.08);
      },
    });
    presets.push({
      label: 'Hyperbola Caustic',
      action: () => {
        state.chaosMode = false; syncChaosBtn();
        launchAt(0, 0, 1.15);
      },
    });
  } else if (id === 'rectangle') {
    presets.push({
      label: 'Period-4 Diamond',
      action: () => {
        state.chaosMode = false; syncChaosBtn();
        const { width, height } = state.table.params;
        launchAt(0, -height / 2 + 1e-4, Math.atan2(height, width));
      },
    });
    presets.push({
      label: 'Irrational Dense',
      action: () => {
        state.chaosMode = false; syncChaosBtn();
        launchAt(0, 0, Math.atan(Math.SQRT2));
      },
    });
  } else if (id === 'triangle') {
    if (state.table.triangleInfo?.fagnano) {
      presets.push({
        label: 'Show Fagnano Orbit',
        highlight: true,
        action: () => {
          state.chaosMode = false; syncChaosBtn();
          const f = state.table.triangleInfo.fagnano.launch;
          launchAt(f.x, f.y, f.angle);
          showToast('Fagnano period-3 minimal perimeter orbit!');
        },
      });
    }
    const triPresets = [
      { label: 'Acute (60°, 55°)', alpha: 60, beta: 55 },
      { label: 'Right (90°, 37°)', alpha: 90, beta: 37 },
      { label: 'Obtuse 100°', alpha: 42, beta: 38 },
      { label: 'Obtuse 105°', alpha: 37.5, beta: 37.5 },
      { label: 'Obtuse 112° (Frontier)', alpha: 35, beta: 33 },
    ];
    for (const tp of triPresets) {
      presets.push({
        label: tp.label,
        action: () => {
          state.tableParams.alpha = tp.alpha;
          state.tableParams.beta = tp.beta;
          state.tableParams.triangleVertices = null;
          rebuildTable(false);
        },
      });
    }
  } else if (id === 'sinai') {
    presets.push({
      label: 'Chaos Bundle',
      highlight: true,
      action: () => {
        state.chaosMode = true; syncChaosBtn();
        launchAt(-0.72, -0.35, 0.48);
      },
    });
    presets.push({
      label: 'Corridor Period-2',
      action: () => {
        state.chaosMode = false; syncChaosBtn();
        launchAt(-0.78, 0, Math.PI / 2);
      },
    });
    presets.push({
      label: 'Chaotic Sea (+200)',
      action: () => {
        state.chaosMode = false; syncChaosBtn();
        launchAt(-0.72, -0.35, 0.53);
        burstBounces(200);
      },
    });
  } else if (id === 'stadium') {
    presets.push({
      label: 'Chaos Bundle',
      highlight: true,
      action: () => {
        state.chaosMode = true; syncChaosBtn();
        launchAt(-0.2, 0.15, 0.55);
      },
    });
    presets.push({
      label: 'Ergodic Fill (+200)',
      action: () => {
        state.chaosMode = false; syncChaosBtn();
        launchAt(-0.2, 0.15, 0.61);
        burstBounces(200);
      },
    });
  } else if (id === 'elliptical_stadium') {
    presets.push({
      label: 'Donnay–Markarian E(1.25, 0.8)',
      highlight: true,
      action: () => {
        state.chaosMode = false; syncChaosBtn();
        state.tableParams.capFamily = 'E';
        state.tableParams.capA = 1.25;
        state.tableParams.halfH = 0.8;
        rebuildTable(false);
      },
    });
    presets.push({
      label: 'C²-Smooth C₃ (p=3)',
      action: () => {
        state.chaosMode = false; syncChaosBtn();
        state.tableParams.capFamily = 'Cp';
        state.tableParams.capP = 3.0;
        state.tableParams.capA = 1.2;
        state.tableParams.halfH = 0.6;
        rebuildTable(false);
      },
    });
    presets.push({
      label: 'C₄ Above Threshold (a=4.6)',
      action: () => {
        state.chaosMode = false; syncChaosBtn();
        state.tableParams.capFamily = 'Cp';
        state.tableParams.capP = 4.0;
        state.tableParams.capA = 4.6;
        state.tableParams.halfH = 0.6;
        rebuildTable(false);
      },
    });
    presets.push({
      label: 'Curved-Join Q₃',
      action: () => {
        state.chaosMode = false; syncChaosBtn();
        state.tableParams.capFamily = 'Qp';
        state.tableParams.capP = 3.0;
        state.tableParams.capA = 1.2;
        state.tableParams.halfH = 0.6;
        rebuildTable(false);
      },
    });
    presets.push({
      label: 'Superellipse S₃',
      action: () => {
        state.chaosMode = false; syncChaosBtn();
        state.tableParams.capFamily = 'Sp';
        state.tableParams.capP = 3.0;
        state.tableParams.capA = 1.2;
        state.tableParams.halfH = 0.6;
        rebuildTable(false);
      },
    });
    presets.push({
      label: 'Integrable Ellipse (h=0)',
      action: () => {
        state.chaosMode = false; syncChaosBtn();
        state.tableParams.capFamily = 'E';
        state.tableParams.capA = 1.4;
        state.tableParams.halfH = 0.0;
        rebuildTable(false);
      },
    });
    presets.push({
      label: 'Coverage Burst (+300)',
      action: () => {
        state.chaosMode = false; syncChaosBtn();
        if (state.particles.length === 0) launchAt(0, 0.18, 0.58);
        burstBounces(300);
      },
    });
  } else if (id === 'quartic_oval') {
    presets.push({
      label: 'Chaotic Horseshoe (K₄ Polar Caps)',
      highlight: true,
      action: () => {
        state.chaosMode = false; syncChaosBtn();
        state.tableParams.quarticFamily = 'cross';
        state.tableParams.quarticGamma = 2.0;
        state.tableParams.quarticA = 1.0;
        state.showPolarCaps = true;
        rebuildTable(true);
        clearTrajectories(true);
        launchAt(0.03, -0.02, 1.51);
        showToast('E₂(1) K₄ polar-cap horseshoe: h_top ≥ ln 1.897, λ ≥ ln(5/4)');
      },
    });
    presets.push({
      label: 'Moser-Stable Diagonal Island',
      highlight: true,
      action: () => {
        state.chaosMode = false; syncChaosBtn();
        state.tableParams.quarticFamily = 'cross';
        state.tableParams.quarticGamma = 2.0;
        state.tableParams.quarticA = 1.0;
        rebuildTable(true);
        clearTrajectories(true);
        const w = Math.sqrt(E2_DIAGONAL_W0);
        // Perturb slightly from diagonal 2-bounce orbit (±√w0, ±√w0)
        launchAt(0.02, -0.02, Math.atan2(w, w) + 0.04);
        showToast('Moser-stable KAM island around (±√w₀, ±√w₀), τ₁ ≈ −3.868 < 0');
      },
    });
    presets.push({
      label: 'Smoothed Stadium Q_{0.2}(1.4)',
      action: () => {
        state.chaosMode = false; syncChaosBtn();
        state.tableParams.quarticFamily = 'stadium';
        state.tableParams.quarticAlpha = 0.2;
        state.tableParams.quarticA = 1.4;
        rebuildTable(false);
      },
    });
    presets.push({
      label: 'Phase Burst (+250)',
      action: () => {
        state.chaosMode = false; syncChaosBtn();
        if (state.particles.length === 0) launchAt(0.03, -0.02, 1.51);
        burstBounces(250);
      },
    });
  } else if (id === 'grid_polygon') {
    presets.push({
      label: `Show All c(P)=${state.table.gridInfo?.loopCount ?? 1} Loops`,
      highlight: true,
      action: () => {
        state.chaosMode = false; syncChaosBtn();
        clearTrajectories(true);
        const loops = state.table.gridInfo?.loops || [];
        loops.forEach((lp, i) => {
          launchAt(lp.x, lp.y, lp.angle, i > 0);
        });
        burstBounces(40);
        showToast(`Displaying all ${loops.length} disjoint closed 45° loops!`);
      },
    });
    presets.push({
      label: 'Single Hole (h=1)',
      action: () => { state.tableParams.gridPreset = 'h1'; rebuildTable(false); },
    });
    presets.push({
      label: '2-Hole Chain (h=2)',
      action: () => { state.tableParams.gridPreset = 'h2'; rebuildTable(false); },
    });
    presets.push({
      label: '3-Hole Extremal (h=3)',
      action: () => { state.tableParams.gridPreset = 'h3'; rebuildTable(false); },
    });
  } else if (id === 'toric_refraction') {
    presets.push({
      label: 'Snell Refraction (n₂/n₁=1.6)',
      highlight: true,
      action: () => {
        state.chaosMode = false; syncChaosBtn();
        state.tableParams.interfaceType = 'vertical';
        state.tableParams.nRatio = 1.6;
        rebuildTable(true);
        clearTrajectories(true);
        launchAt(-0.28, -0.15, 0.45);
      },
    });
    presets.push({
      label: 'Total Internal Reflection (TIR)',
      action: () => {
        state.chaosMode = false; syncChaosBtn();
        state.tableParams.interfaceType = 'vertical';
        state.tableParams.nRatio = 1.8;
        rebuildTable(true);
        clearTrajectories(true);
        // Steep angle inside denser medium (x > 0) exceeds θ_c = arcsin(1/1.8) ≈ 33.7°
        launchAt(0.22, -0.1, Math.PI - 1.18);
        showToast('Total Internal Reflection trapped inside denser strip!');
      },
    });
    presets.push({
      label: 'Diagonal Slab (n₂/n₁=1.8)',
      action: () => {
        state.chaosMode = false; syncChaosBtn();
        state.tableParams.interfaceType = 'diagonal';
        state.tableParams.nRatio = 1.8;
        rebuildTable(false);
      },
    });
  } else if (id === 'mushroom') {
    presets.push({
      label: 'Trapped Cap Orbit',
      highlight: true,
      action: () => {
        state.chaosMode = false; syncChaosBtn();
        launchAt(0, 0.78, 0.06);
      },
    });
    presets.push({
      label: 'Chaotic Stem Orbit',
      action: () => {
        state.chaosMode = false; syncChaosBtn();
        launchAt(0, 0.45, -1.25);
      },
    });
    presets.push({
      label: 'Mixed Phase Portrait',
      action: () => {
        state.chaosMode = false; syncChaosBtn();
        els.chkAccumulate.checked = true;
        clearTrajectories(true);
        // Launch 2 trapped integrable orbits + 1 chaotic orbit & burst
        launchAt(0, 0.85, 0.04, false);
        burstBounces(120);
        launchAt(0, 0.68, 0.06, true);
        burstBounces(120);
        launchAt(0.05, 0.35, -1.22, true);
        burstBounces(250);
        showToast('Integrable islands + chaotic sea in Birkhoff phase space!');
      },
    });
  } else if (id === 'tokarsky') {
    presets.push({
      label: 'Launch from Light A',
      highlight: true,
      action: () => {
        state.chaosMode = false; syncChaosBtn();
        const A = state.table.markers.lightA;
        launchAt(A.x, A.y, 0.42);
      },
    });
    presets.push({
      label: 'Fan of 9 Rays from A',
      action: () => {
        state.chaosMode = false; syncChaosBtn();
        clearTrajectories(true);
        const A = state.table.markers.lightA;
        for (let i = 0; i < 9; i++) {
          const ang = -1.2 + (i / 8) * 2.4;
          launchAt(A.x, A.y, ang, i > 0);
        }
      },
    });
  } else if (id === 'custom') {
    presets.push({
      label: 'L-Shape',
      action: () => {
        state.tableParams.vertices = DEFAULT_CUSTOM_VERTICES.map(p => ({ ...p }));
        rebuildTable(false);
      },
    });
    presets.push({
      label: 'Regular Pentagon',
      action: () => {
        const pts = [];
        for (let i = 0; i < 5; i++) {
          const a = -Math.PI / 2 + (i * TWO_PI) / 5;
          pts.push({ x: 1.05 * Math.cos(a), y: 1.05 * Math.sin(a) });
        }
        state.tableParams.vertices = pts;
        rebuildTable(false);
      },
    });
    presets.push({
      label: 'Star Polygon',
      action: () => {
        const pts = [];
        for (let i = 0; i < 10; i++) {
          const a = -Math.PI / 2 + (i * TWO_PI) / 10;
          const r = i % 2 === 0 ? 1.12 : 0.56;
          pts.push({ x: r * Math.cos(a), y: r * Math.sin(a) });
        }
        state.tableParams.vertices = pts;
        rebuildTable(false);
      },
    });
  }

  els.presetButtons.innerHTML = '';
  for (const pr of presets) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `preset-btn${pr.highlight ? ' highlight' : ''}`;
    btn.textContent = pr.label;
    btn.addEventListener('click', pr.action);
    els.presetButtons.appendChild(btn);
  }
}

function renderPonceletPresets() {
  if (!els.ponceletBox || !els.ponceletButtons) return;
  const show = state.tableId === 'ellipse';
  els.ponceletBox.hidden = !show;
  if (!show) {
    state.activePoncelet = null;
    if (els.ponceletReadout) els.ponceletReadout.hidden = true;
    return;
  }

  els.ponceletButtons.innerHTML = '';
  for (const pr of RATIONAL_PONCELET_PRESETS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `preset-btn${pr.congruent ? ' highlight' : ''}`;
    btn.textContent = pr.label;
    btn.addEventListener('click', () => {
      state.chaosMode = false; syncChaosBtn();
      state.noSlipMode = false; syncNoSlipBtn();
      state.magneticB = 0;
      els.magneticSlider.value = '0';
      els.magneticVal.textContent = '0.0';

      state.activePoncelet = pr;
      state.tableParams.exactA2 = pr.a2;
      state.tableParams.eccentricity = Math.sqrt(1 - 1 / pr.a2);
      rebuildTable(true);
      clearTrajectories(true);
      // Launch from (0, 1) with exact confocal velocity (sqrt(a^2 - lambda), -sqrt(lambda))
      const angle = Math.atan2(-Math.sqrt(pr.lambda), Math.sqrt(pr.a2 - pr.lambda));
      launchAt(0, 1.0, angle);
      updatePonceletReadout();
      showToast(pr.note);
    });
    els.ponceletButtons.appendChild(btn);
  }
  updatePonceletReadout();
}

function updatePonceletReadout() {
  if (!els.ponceletReadout) return;
  const pr = state.activePoncelet;
  if (!pr || state.tableId !== 'ellipse') {
    els.ponceletReadout.hidden = true;
    return;
  }
  els.ponceletReadout.hidden = false;
  if (pr.congruent) {
    els.ponceletReadout.innerHTML = `<strong>(a², λ) = (${pr.a2Str}, ${pr.lambdaStr})</strong> · Right △ <strong>${pr.triangle}</strong> (D=${pr.D})${pr.dual ? ` · Φ-dual ${pr.dual}` : ''}<br/><em>Strictly Aperiodic (E_${pr.D} infinite order)</em>`;
  } else {
    els.ponceletReadout.innerHTML = `<strong>${pr.label}</strong>: (a², λ) = (${pr.a2Str}, ${pr.lambdaStr}) · Exact Period-${pr.period} ${pr.causticType} caustic`;
  }
}

function renderNoSlipPresets() {
  if (!els.noSlipPresetsBox || !els.noSlipPresetButtons) return;
  els.noSlipPresetsBox.hidden = !state.noSlipMode;
  if (!state.noSlipMode) return;

  const list = [
    {
      label: 'Periodic Strip (γ=1/3, Period 6)',
      highlight: true,
      action: () => {
        state.chaosMode = false; syncChaosBtn();
        state.noSlipMode = true; syncNoSlipBtn();
        state.noSlipGamma = 1 / 3;
        state.noSlipOmega0 = 0;
        state.tableId = 'rectangle';
        els.tableSelect.value = 'rectangle';
        state.tableParams.aspect = 2.2;
        rebuildTable(true);
        clearTrajectories(true);
        launchAt(0, 0, Math.PI / 2 - 0.35);
        showToast('No-Slip γ=1/3 on parallel strip: exact Period-6 crystallographic collapse!');
      },
    },
    {
      label: 'Wandering Disk (γ=1/2)',
      action: () => {
        state.chaosMode = false; syncChaosBtn();
        state.noSlipMode = true; syncNoSlipBtn();
        state.noSlipGamma = 0.5;
        state.noSlipOmega0 = 0;
        state.tableId = 'rectangle';
        els.tableSelect.value = 'rectangle';
        state.tableParams.aspect = 2.2;
        rebuildTable(true);
        clearTrajectories(true);
        launchAt(0, 0, Math.PI / 2 - 0.35);
        showToast('Uniform disk γ=1/2: infinite-order wandering along strip!');
      },
    },
    {
      label: 'Icosahedral Pentagon (A₅, γ=φ⁻²)',
      highlight: true,
      action: () => {
        state.chaosMode = false; syncChaosBtn();
        state.noSlipMode = true; syncNoSlipBtn();
        state.noSlipGamma = (3 - Math.sqrt(5)) / 2;
        state.noSlipOmega0 = 0;
        state.tableId = 'custom';
        els.tableSelect.value = 'custom';
        const pts = [];
        for (let i = 0; i < 5; i++) {
          const a = -Math.PI / 2 + (i * TWO_PI) / 5;
          pts.push({ x: 1.05 * Math.cos(a), y: 1.05 * Math.sin(a) });
        }
        state.tableParams.vertices = pts;
        rebuildTable(true);
        clearTrajectories(true);
        launchAt(0.1, -0.1, 0.62);
        showToast('Icosahedral A₅ symmetry: γ = φ⁻² ≈ 0.382 on Regular Pentagon!');
      },
    },
  ];

  els.noSlipPresetButtons.innerHTML = '';
  for (const pr of list) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `preset-btn${pr.highlight ? ' highlight' : ''}`;
    btn.textContent = pr.label;
    btn.addEventListener('click', pr.action);
    els.noSlipPresetButtons.appendChild(btn);
  }
}

function burstBounces(count = 50) {
  if (state.chaosMode && state.bundle) {
    const ref = state.bundle.particles[Math.floor(state.bundle.particles.length / 2)];
    for (let i = 0; i < count; i++) {
      const prevX = ref.x, prevY = ref.y, prevBounces = ref.bounceHistory.length;
      state.bundleStats = state.bundle.advanceTime(0.35, 60);
      trackParticleCoverage(ref, prevX, prevY, prevBounces);
    }
  } else if (state.particles.length > 0) {
    for (const p of state.particles) {
      const prevLen = p.bounceHistory.length;
      for (let i = 0; i < count; i++) {
        const hit = p.stepBounce(state.maxTrail);
        if (!hit || hit.type === 'loop') break;
        if (state.coverageGrid && p.segments.length > 0) {
          state.coverageGrid.markFlightSegment(p.segments[p.segments.length - 1]);
          state.coverageGrid.recordSample(p.totalTime);
        }
      }
      recordBouncesToPoincare(p, prevLen);
    }
  }
  updateCoverageMetrics();
  drawCoveragePlot();
  updateHUD();
  drawPoincare();
  evaluateActiveChallenge();
}

function trackParticleCoverage(p, prevX, prevY, prevBounces) {
  const g = state.coverageGrid;
  if (!g || !p) return;
  const deltaB = p.bounceHistory.length - prevBounces;
  if (deltaB > 0) {
    const startIdx = Math.max(0, p.segments.length - deltaB);
    for (let i = startIdx; i < p.segments.length; i++) {
      g.markFlightSegment(p.segments[i]);
    }
    if (Math.abs(p.B) >= 1e-7 && p.segElapsed > 0) {
      const omega = p.B;
      const R = 1 / Math.abs(omega);
      const cx = p.segX - p.segVy / omega;
      const cy = p.segY + p.segVx / omega;
      const alpha0 = Math.atan2(p.segY - cy, p.segX - cx);
      g.markArc(cx, cy, R, alpha0, omega * p.segElapsed);
    } else {
      g.markSegment(p.segX, p.segY, p.x, p.y);
    }
  } else {
    g.markSegment(prevX, prevY, p.x, p.y);
  }
  g.recordSample(p.totalTime);
}

/* ======================== CHALLENGES ======================== */

function setMode(mode) {
  state.mode = mode;
  els.modeSandbox.classList.toggle('active', mode === 'sandbox');
  els.modeChallenges.classList.toggle('active', mode === 'challenges');
  els.sandboxSide.hidden = mode !== 'sandbox';
  els.challengesSide.hidden = mode !== 'challenges';

  if (mode === 'challenges') {
    loadChallenge(state.activeChallengeIdx);
  } else {
    els.statusText.classList.remove('solved');
    els.statusText.textContent = 'Drag anywhere inside the table to aim & launch';
    rebuildTable(true);
    drawPoincare();
  }
}

function loadChallenge(idx) {
  state.activeChallengeIdx = idx;
  const ch = CHALLENGES[idx];
  state.tableId = ch.tableId;
  els.tableSelect.value = ch.tableId;
  state.tableParams.triangleVertices = null;
  Object.assign(state.tableParams, ch.tableParams);

  state.magneticB = ch.magneticB ?? 0;
  els.magneticSlider.value = String(state.magneticB);
  els.magneticVal.textContent = state.magneticB.toFixed(1);

  state.chaosMode = Boolean(ch.chaosMode);
  syncChaosBtn();

  rebuildTable(true);
  clearTrajectories(true);

  els.acHintBox.hidden = true;
  els.btnHint.textContent = 'Show Hint';
  renderChallengeUI();
  evaluateActiveChallenge();
}

function renderChallengeUI() {
  const solvedCount = state.solvedSet.size;
  els.challengeBadge.textContent = `${solvedCount}/${CHALLENGES.length}`;
  els.challengeProgressSummary.textContent = `${solvedCount} / ${CHALLENGES.length} Solved`;

  const ch = CHALLENGES[state.activeChallengeIdx];
  const isSolved = state.solvedSet.has(ch.id);
  els.acTitle.textContent = `${ch.number}. ${ch.title}`;
  els.acBadge.hidden = !isSolved;
  els.acDesc.textContent = ch.description;
  els.acHintBox.textContent = ch.hint;
  els.btnNextChallenge.hidden = !isSolved || state.activeChallengeIdx >= CHALLENGES.length - 1;

  els.challengeList.innerHTML = '';
  CHALLENGES.forEach((item, i) => {
    const solved = state.solvedSet.has(item.id);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `ch-item${i === state.activeChallengeIdx ? ' active' : ''}${solved ? ' solved' : ''}`;
    btn.innerHTML = `
      <div>
        <div class="ch-item-title">${item.number}. ${item.title}</div>
        <div class="ch-item-sub">${item.subtitle}</div>
      </div>
      <span class="ch-check">${solved ? '✓' : ''}</span>
    `;
    btn.addEventListener('click', () => loadChallenge(i));
    els.challengeList.appendChild(btn);
  });
}

function evaluateActiveChallenge() {
  if (state.mode !== 'challenges') return;
  const ch = CHALLENGES[state.activeChallengeIdx];
  const primary = state.particles[0] || null;
  const res = ch.evaluate({
    table: state.table,
    particle: primary,
    bundle: state.bundle,
    bundleStats: state.bundleStats,
    magneticB: state.magneticB,
  });

  const pct = Math.round(Math.max(0, Math.min(1, res.progress)) * 100);
  els.acProgressBar.style.width = `${pct}%`;
  els.acProgressBar.classList.toggle('done', res.solved);
  els.acStatus.textContent = res.statusText;
  els.acStatus.classList.toggle('done', res.solved);
  els.statusText.textContent = `Puzzle ${ch.number}: ${res.statusText}`;
  els.statusText.classList.toggle('solved', res.solved);

  if (res.solved && !state.challengeSolvedThisRun) {
    state.challengeSolvedThisRun = true;
    const newlySolved = !state.solvedSet.has(ch.id);
    state.solvedSet.add(ch.id);
    saveSolvedChallenges();
    renderChallengeUI();
    showToast(newlySolved ? `Puzzle Solved: ${ch.title}!` : `Verified: ${ch.title}!`);
  }
}

/* ======================== HUD & CONTROLS ======================== */

function syncChaosBtn() {
  els.btnChaos.classList.toggle('active', state.chaosMode);
}

function syncNoSlipBtn() {
  if (els.btnNoSlip) els.btnNoSlip.classList.toggle('active', state.noSlipMode);
}

function updateHUD() {
  if (state.table && state.table.toricInfo) {
    updateToricStatsChip();
  }
  if (state.chaosMode && state.bundle && state.bundleStats) {
    const st = state.bundleStats;
    els.hudBounces.textContent = `Avg Bounces: ${st.avgBounces.toFixed(1)}`;
    els.hudLength.textContent = `t = ${st.time.toFixed(2)}`;
    els.hudPeriodic.hidden = true;
    els.hudExtra.hidden = false;
    els.hudExtra.textContent = `Spread ${st.ratio.toFixed(1)}× · λ ≈ ${st.lyapunov.toFixed(2)}`;
  } else {
    const p = state.particles[0];
    els.hudBounces.textContent = state.table?.toricRefraction
      ? `Events: ${p ? p.bounces : 0}`
      : `Bounces: ${p ? p.bounces : 0}`;
    els.hudLength.textContent = `L = ${p ? p.totalTime.toFixed(2) : '0.00'}`;
    if (p && p.periodicOrbit) {
      els.hudPeriodic.hidden = false;
      els.hudPeriodic.textContent = `Period ${p.periodicOrbit.period} (L=${p.periodicOrbit.length.toFixed(2)})`;
    } else if (p && p.isLoop) {
      els.hudPeriodic.hidden = false;
      els.hudPeriodic.textContent = `Larmor Loop (R=${(1 / Math.abs(state.magneticB)).toFixed(2)})`;
    } else {
      els.hudPeriodic.hidden = true;
    }

    if (state.noSlipMode && p) {
      els.hudExtra.hidden = false;
      els.hudExtra.textContent = `No-Slip γ=${state.noSlipGamma.toFixed(2)} · ω=${p.omega.toFixed(2)} · E=${p.getEnergy().toFixed(2)}`;
    } else if (state.table && state.table.toricInfo && p) {
      els.hudExtra.hidden = false;
      els.hudExtra.textContent = `Winding (${p.windingX}, ${p.windingY}) · Refr ${p.refractCount} · TIR ${p.tirCount}`;
    } else if (Math.abs(state.magneticB) >= 0.05) {
      els.hudExtra.hidden = false;
      els.hudExtra.textContent = `B = ${state.magneticB.toFixed(1)} · R = ${(1 / Math.abs(state.magneticB)).toFixed(2)}`;
    } else if (state.table && state.table.ellipticalStatus) {
      els.hudExtra.hidden = false;
      els.hudExtra.textContent = state.table.ellipticalStatus.shortBadge;
    } else if (state.table && state.table.triangleInfo) {
      const ti = state.table.triangleInfo;
      els.hudExtra.hidden = false;
      els.hudExtra.textContent = `${ti.kind} (${ti.angles.map(a => Math.round(a) + '°').join(', ')})`;
    } else {
      els.hudExtra.hidden = true;
    }
  }
}

/* ======================== COORDINATE MAPPING ======================== */

function updateViewport() {
  const rect = els.tableCanvas.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  const w = Math.max(100, Math.floor(rect.width));
  const h = Math.max(100, Math.floor(rect.height));
  if (els.tableCanvas.width !== Math.floor(w * dpr) || els.tableCanvas.height !== Math.floor(h * dpr)) {
    els.tableCanvas.width = Math.floor(w * dpr);
    els.tableCanvas.height = Math.floor(h * dpr);
  }

  const b = state.table.bounds;
  const bw = b.maxX - b.minX;
  const bh = b.maxY - b.minY;
  const padPx = 32;
  const scale = Math.min((w - padPx * 2) / bw, (h - padPx * 2) / bh);
  const cx = 0.5 * (b.minX + b.maxX);
  const cy = 0.5 * (b.minY + b.maxY);
  state.view = {
    scale,
    ox: w / 2 - cx * scale,
    oy: h / 2 + cy * scale,
    width: w,
    height: h,
    dpr,
  };
}

function worldToScreen(x, y) {
  return {
    x: state.view.ox + x * state.view.scale,
    y: state.view.oy - y * state.view.scale,
  };
}

function screenToWorld(sx, sy) {
  return {
    x: (sx - state.view.ox) / state.view.scale,
    y: (state.view.oy - sy) / state.view.scale,
  };
}

/* ======================== RENDERING: TABLE ======================== */

function drawFlightSegment(ctx, seg) {
  if (seg.arc) {
    const { cx, cy, R, alpha0, dAlpha } = seg.arc;
    const c = worldToScreen(cx, cy);
    // Math CCW (dAlpha > 0) corresponds to Canvas anticlockwise = true when Y is flipped
    ctx.beginPath();
    ctx.arc(c.x, c.y, R * state.view.scale, -alpha0, -(alpha0 + dAlpha), dAlpha > 0);
    ctx.stroke();
  } else {
    const p1 = worldToScreen(seg.x1, seg.y1);
    const p2 = worldToScreen(seg.x2, seg.y2);
    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.stroke();
  }
}

function drawTableBoundary(ctx, table) {
  const scale = state.view.scale;

  // 1. Subtle interior fill
  ctx.save();
  ctx.fillStyle = '#f8fafc';
  if (table.id === 'circle') {
    const el = table.elements[0];
    const c = worldToScreen(el.cx, el.cy);
    ctx.beginPath();
    ctx.arc(c.x, c.y, el.r * scale, 0, TWO_PI);
    ctx.fill();
  } else if (table.id === 'ellipse') {
    const el = table.elements[0];
    const c = worldToScreen(el.cx, el.cy);
    ctx.beginPath();
    ctx.ellipse(c.x, c.y, el.a * scale, el.b * scale, 0, 0, TWO_PI);
    ctx.fill();
  } else if (table.id === 'stadium') {
    const { R, a } = table.params;
    const ha = a / 2;
    const cl = worldToScreen(-ha, 0);
    const cr = worldToScreen(ha, 0);
    ctx.beginPath();
    ctx.arc(cr.x, cr.y, R * scale, Math.PI / 2, -Math.PI / 2, true);
    ctx.arc(cl.x, cl.y, R * scale, -Math.PI / 2, Math.PI / 2, true);
    ctx.closePath();
    ctx.fill();
  } else if (table.id === 'elliptical_stadium') {
    const { a, h, capFamily } = table.params;
    const cl = worldToScreen(-h, 0);
    const cr = worldToScreen(h, 0);
    ctx.beginPath();
    if (!capFamily || capFamily === 'E') {
      if (h <= 1e-9) {
        ctx.ellipse(cr.x, cr.y, a * scale, 1 * scale, 0, 0, TWO_PI);
      } else {
        ctx.ellipse(cr.x, cr.y, a * scale, 1 * scale, 0, Math.PI / 2, -Math.PI / 2, true);
        ctx.ellipse(cl.x, cl.y, a * scale, 1 * scale, 0, -Math.PI / 2, Math.PI / 2, true);
        ctx.closePath();
      }
    } else {
      // Sample supercap boundary cleanly
      const caps = table.elements.filter(el => el.type === 'supercap');
      let started = false;
      const traceCap = (cap) => {
        const steps = 96;
        for (let i = 0; i <= steps; i++) {
          const phi = cap.startAngle + (cap.sweep * i) / steps;
          const pt = sampleSupercapPoint(cap, phi);
          const sp = worldToScreen(pt.x, pt.y);
          if (!started) { ctx.moveTo(sp.x, sp.y); started = true; }
          else ctx.lineTo(sp.x, sp.y);
        }
      };
      if (caps.length === 1) {
        traceCap(caps[0]);
      } else if (caps.length === 2) {
        traceCap(caps[0]); // right cap: -pi/2 -> pi/2
        traceCap(caps[1]); // left cap: pi/2 -> 3pi/2
      }
      ctx.closePath();
    }
    ctx.fill();
  } else if (table.id === 'quartic_oval') {
    const oval = table.elements[0];
    const steps = 240;
    ctx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const phi = (TWO_PI * i) / steps;
      const pt = sampleQuarticOvalPoint(oval, phi);
      const sp = worldToScreen(pt.x, pt.y);
      if (i === 0) ctx.moveTo(sp.x, sp.y);
      else ctx.lineTo(sp.x, sp.y);
    }
    ctx.closePath();
    ctx.fill();
  } else if (table.id === 'grid_polygon' && table.gridContours) {
    // Fill interior with evenodd rule (outer boundary minus holes)
    ctx.beginPath();
    for (const contour of table.gridContours) {
      contour.forEach((v, i) => {
        const p = worldToScreen(v.x, v.y);
        if (i === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      });
      ctx.closePath();
    }
    ctx.fill('evenodd');

    // Subtle unit grid lines & shaded holes
    const gi = table.gridInfo;
    ctx.save();
    ctx.fillStyle = '#e2e8f0';
    for (const [hx, hy] of gi.holeCoords) {
      const p1 = worldToScreen((hx - gi.cx) * gi.scale, (hy + 1 - gi.cy) * gi.scale);
      ctx.fillRect(p1.x, p1.y, gi.scale * scale, gi.scale * scale);
    }
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.28)';
    ctx.lineWidth = 0.8;
    for (const [cx0, cy0] of gi.cells) {
      const p1 = worldToScreen((cx0 - gi.cx) * gi.scale, (cy0 + 1 - gi.cy) * gi.scale);
      ctx.strokeRect(p1.x, p1.y, gi.scale * scale, gi.scale * scale);
    }
    ctx.restore();
  } else if (table.id === 'toric_refraction' && table.toricInfo) {
    const tl = worldToScreen(-0.5, 0.5);
    const sq = 1.0 * scale;
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(tl.x, tl.y, sq, sq);

    // Shade Region 2 (index n2)
    ctx.fillStyle = 'rgba(59, 130, 246, 0.11)';
    if (table.toricInfo.interfaceType === 'vertical') {
      const midTop = worldToScreen(0, 0.5);
      ctx.fillRect(midTop.x, midTop.y, 0.5 * scale, sq);
    } else {
      // Diagonal slab: 0 < (y - x) mod 1 < 0.5 inside [-0.5, 0.5]^2
      // Upper triangle: (-0.5,-0.5) -> (0.5,0.5) -> (0,0.5) -> (-0.5,0)
      const poly1 = [[-0.5, -0.5], [0.5, 0.5], [0, 0.5], [-0.5, 0]];
      // Lower-right corner triangle: (0,-0.5) -> (0.5,-0.5) -> (0.5,0)
      const poly2 = [[0, -0.5], [0.5, -0.5], [0.5, 0]];
      for (const poly of [poly1, poly2]) {
        ctx.beginPath();
        poly.forEach(([x, y], i) => {
          const sp = worldToScreen(x, y);
          if (i === 0) ctx.moveTo(sp.x, sp.y);
          else ctx.lineTo(sp.x, sp.y);
        });
        ctx.closePath();
        ctx.fill();
      }
    }

    // Medium labels
    ctx.fillStyle = '#475569';
    ctx.font = '700 11px -apple-system, sans-serif';
    ctx.textAlign = 'center';
    if (table.toricInfo.interfaceType === 'vertical') {
      const l1 = worldToScreen(-0.25, 0.42);
      const l2 = worldToScreen(0.25, 0.42);
      ctx.fillText('n₁ = 1.00', l1.x, l1.y);
      ctx.fillStyle = '#1d4ed8';
      ctx.fillText(`n₂ = ${table.toricInfo.n2.toFixed(2)}`, l2.x, l2.y);
    } else {
      const l1 = worldToScreen(0.22, -0.18);
      const l2 = worldToScreen(-0.12, 0.16);
      ctx.fillText('n₁ = 1.00', l1.x, l1.y);
      ctx.fillStyle = '#1d4ed8';
      ctx.fillText(`n₂ = ${table.toricInfo.n2.toFixed(2)}`, l2.x, l2.y);
    }
  } else if (table.id === 'mushroom') {
    const { R, hw, h } = table.params;
    const c = worldToScreen(0, 0);
    const bl = worldToScreen(-hw, -h);
    const br = worldToScreen(hw, -h);
    const tl = worldToScreen(-hw, 0);
    const tr = worldToScreen(hw, 0);
    ctx.beginPath();
    ctx.moveTo(tr.x, tr.y);
    ctx.lineTo(c.x + R * scale, c.y);
    ctx.arc(c.x, c.y, R * scale, 0, -Math.PI, true);
    ctx.lineTo(tl.x, tl.y);
    ctx.lineTo(bl.x, bl.y);
    ctx.lineTo(br.x, br.y);
    ctx.closePath();
    ctx.fill();
    // Subtle dashed separator between integrable cap and chaotic stem
    ctx.save();
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.55)';
    ctx.setLineDash([5, 5]);
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(tl.x, tl.y);
    ctx.lineTo(tr.x, tr.y);
    ctx.stroke();
    ctx.restore();
  } else if (table.vertices) {
    ctx.beginPath();
    table.vertices.forEach((v, i) => {
      const p = worldToScreen(v.x, v.y);
      if (i === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    });
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // 2. Scatterer fill (Sinai)
  if (table.scatterer) {
    const sc = worldToScreen(table.scatterer.cx, table.scatterer.cy);
    ctx.save();
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.arc(sc.x, sc.y, table.scatterer.r * scale, 0, TWO_PI);
    ctx.fill();
    ctx.restore();
  }

  // 2b. Optional ε-grid visited heatmap overlay
  if (state.showGridOverlay && state.coverageGrid) {
    drawCoverageGridOverlay(ctx, state.coverageGrid);
  }

  // 3. Confocal caustic overlay (Circle / Ellipse)
  const causticParticle = state.particles.length > 0
    ? state.particles[0]
    : (state.chaosMode && state.bundle && state.bundle.particles.length > 0)
      ? state.bundle.particles[Math.floor(state.bundle.particles.length / 2)]
      : null;
  if (state.showCaustic && causticParticle && Math.abs(state.magneticB) < 1e-6) {
    const p = causticParticle;
    ctx.save();
    ctx.strokeStyle = 'rgba(79, 70, 229, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([6, 4]);
    if (table.id === 'circle') {
      const spd = Math.hypot(p.vx, p.vy);
      const distToOrigin = spd > 1e-12 ? Math.abs(p.x * p.vy - p.y * p.vx) / spd : 0;
      if (distToOrigin > 0.02 && distToOrigin < table.params.radius - 0.01) {
        const c = worldToScreen(0, 0);
        ctx.beginPath();
        ctx.arc(c.x, c.y, distToOrigin * scale, 0, TWO_PI);
        ctx.stroke();
      }
    } else if (table.id === 'ellipse') {
      const caustic = computeEllipseCaustic(table, p.x, p.y, p.vx, p.vy);
      const c = worldToScreen(0, 0);
      if (caustic.type === 'ellipse') {
        ctx.beginPath();
        ctx.ellipse(c.x, c.y, caustic.ca * scale, caustic.cb * scale, 0, 0, TWO_PI);
        ctx.stroke();
      } else if (caustic.type === 'hyperbola') {
        // Draw both branches of confocal hyperbola clipped inside ellipse
        const { a, b } = table.params;
        for (const sign of [-1, 1]) {
          ctx.beginPath();
          let started = false;
          for (let t = -2.2; t <= 2.2; t += 0.04) {
            const hx = sign * caustic.ca * Math.cosh(t);
            const hy = caustic.cb * Math.sinh(t);
            if ((hx * hx) / (a * a) + (hy * hy) / (b * b) <= 1.005) {
              const sp = worldToScreen(hx, hy);
              if (!started) { ctx.moveTo(sp.x, sp.y); started = true; }
              else ctx.lineTo(sp.x, sp.y);
            }
          }
          ctx.stroke();
        }
      }
    }
    ctx.restore();
  }

  // 4. Crisp boundary walls
  ctx.save();
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const el of table.elements) {
    if (el.type === 'segment') {
      const p1 = worldToScreen(el.x1, el.y1);
      const p2 = worldToScreen(el.x2, el.y2);
      ctx.save();
      if (el.role === 'interface') {
        ctx.strokeStyle = '#0284c7';
        ctx.lineWidth = 2.2;
        ctx.setLineDash([6, 4]);
      } else if (el.role === 'portal') {
        ctx.strokeStyle = '#6366f1';
        ctx.lineWidth = 2.0;
        ctx.setLineDash([4, 4]);
      }
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();
      ctx.restore();
    } else if (el.type === 'arc') {
      const c = worldToScreen(el.cx, el.cy);
      ctx.beginPath();
      if (el.full) {
        ctx.arc(c.x, c.y, el.r * scale, 0, TWO_PI);
      } else {
        ctx.arc(c.x, c.y, el.r * scale, -el.startAngle, -(el.startAngle + el.sweep), true);
      }
      ctx.stroke();
    } else if (el.type === 'ellipse') {
      const c = worldToScreen(el.cx, el.cy);
      ctx.beginPath();
      if (el.full !== false) {
        ctx.ellipse(c.x, c.y, el.a * scale, el.b * scale, 0, 0, TWO_PI);
      } else {
        ctx.ellipse(c.x, c.y, el.a * scale, el.b * scale, 0, -el.startAngle, -(el.startAngle + el.sweep), true);
      }
      ctx.stroke();
    } else if (el.type === 'supercap') {
      const steps = 112;
      ctx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const phi = el.startAngle + (el.sweep * i) / steps;
        const pt = sampleSupercapPoint(el, phi);
        const sp = worldToScreen(pt.x, pt.y);
        if (i === 0) ctx.moveTo(sp.x, sp.y);
        else ctx.lineTo(sp.x, sp.y);
      }
      if (el.full) ctx.closePath();
      ctx.stroke();
    } else if (el.type === 'quartic_oval') {
      const steps = 240;
      ctx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const phi = (TWO_PI * i) / steps;
        const pt = sampleQuarticOvalPoint(el, phi);
        const sp = worldToScreen(pt.x, pt.y);
        if (i === 0) ctx.moveTo(sp.x, sp.y);
        else ctx.lineTo(sp.x, sp.y);
      }
      ctx.closePath();
      ctx.stroke();

      // Optional K4 Polar Caps highlight on E_2(1) (|x| <= 1/8 or |y| <= 1/8)
      if (state.showPolarCaps && table.isE2) {
        ctx.save();
        ctx.strokeStyle = '#e11d48';
        ctx.lineWidth = 4.6;
        const capPhi = Math.asin(0.125); // ~0.1253 rad
        const centers = [0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2];
        for (const cPhi of centers) {
          ctx.beginPath();
          for (let j = 0; j <= 24; j++) {
            const phi = cPhi - capPhi + (2 * capPhi * j) / 24;
            const pt = sampleQuarticOvalPoint(el, phi);
            const sp = worldToScreen(pt.x, pt.y);
            if (j === 0) ctx.moveTo(sp.x, sp.y);
            else ctx.lineTo(sp.x, sp.y);
          }
          ctx.stroke();
        }
        ctx.restore();
      }
    }
  }
  ctx.restore();

  // 5. Special mathematical markers
  if (table.foci) {
    table.foci.forEach((f, idx) => {
      const sp = worldToScreen(f.x, f.y);
      ctx.save();
      ctx.fillStyle = '#fef3c7';
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, 5.5, 0, TWO_PI);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#92400e';
      ctx.font = '700 11px -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(idx === 0 ? 'F₁' : 'F₂', sp.x, sp.y - 10);
      ctx.restore();
    });
  }

  if (table.markers) {
    const { lightA, darkB } = table.markers;
    const pA = worldToScreen(lightA.x, lightA.y);
    const pB = worldToScreen(darkB.x, darkB.y);
    // Light A (warm glowing sun)
    ctx.save();
    ctx.fillStyle = 'rgba(245, 158, 11, 0.22)';
    ctx.beginPath();
    ctx.arc(pA.x, pA.y, 13, 0, TWO_PI);
    ctx.fill();
    ctx.fillStyle = '#f59e0b';
    ctx.strokeStyle = '#b45309';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(pA.x, pA.y, 6, 0, TWO_PI);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#92400e';
    ctx.font = '700 11px -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Light A', pA.x, pA.y - 15);

    // Dark point B
    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(pB.x, pB.y, 6, 0, TWO_PI);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#334155';
    ctx.fillText('Dark B', pB.x, pB.y - 12);
    ctx.restore();
  }

  // Draggable vertices (Triangle & Custom Polygon)
  if (table.draggableVertices && table.vertices) {
    table.vertices.forEach((v, idx) => {
      const sp = worldToScreen(v.x, v.y);
      const isHover = idx === state.hoverVertexIdx || idx === state.draggingVertexIdx;
      ctx.save();
      ctx.fillStyle = isHover ? '#2563eb' : '#ffffff';
      ctx.strokeStyle = '#2563eb';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, isHover ? 7 : 5.5, 0, TWO_PI);
      ctx.fill();
      ctx.stroke();
      if (table.triangleInfo) {
        const ang = Math.round(table.triangleInfo.angles[idx]);
        ctx.fillStyle = '#334155';
        ctx.font = '700 11px -apple-system, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`${ang}°`, sp.x, sp.y - 12);
      }
      ctx.restore();
    });

    // Edge midpoint '+' handles for Custom Polygon
    if (table.editablePolygon) {
      const n = table.vertices.length;
      for (let i = 0; i < n; i++) {
        const a = table.vertices[i];
        const b = table.vertices[(i + 1) % n];
        const m = worldToScreen(0.5 * (a.x + b.x), 0.5 * (a.y + b.y));
        const isHover = i === state.hoverMidpointIdx;
        ctx.save();
        ctx.fillStyle = isHover ? '#dbeafe' : 'rgba(255,255,255,0.85)';
        ctx.strokeStyle = isHover ? '#2563eb' : '#94a3b8';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(m.x, m.y, isHover ? 7 : 5.5, 0, TWO_PI);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = isHover ? '#1d4ed8' : '#64748b';
        ctx.font = '700 10px -apple-system, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('+', m.x, m.y + 0.5);
        ctx.restore();
      }
    }
  }
}

function drawParticle(ctx, p, isBundleMember = false) {
  ctx.save();
  const segs = p.segments;
  const n = segs.length;

  // 1. Trail segments with smooth fade
  for (let i = 0; i < n; i++) {
    const frac = (i + 1) / Math.max(1, n);
    const alpha = isBundleMember ? 0.14 + 0.35 * frac : 0.14 + 0.72 * frac;
    ctx.strokeStyle = p.color;
    ctx.globalAlpha = alpha;
    ctx.lineWidth = isBundleMember ? 1.15 : 1.75;
    drawFlightSegment(ctx, segs[i]);
  }

  // 2. Active in-flight segment (from segStart to current x,y)
  ctx.globalAlpha = isBundleMember ? 0.8 : 0.95;
  ctx.strokeStyle = p.color;
  ctx.lineWidth = isBundleMember ? 1.3 : 2.1;
  if (p.isLoop && p.loopInfo) {
    const c = worldToScreen(p.loopInfo.cx, p.loopInfo.cy);
    ctx.beginPath();
    ctx.arc(c.x, c.y, p.loopInfo.R * state.view.scale, 0, TWO_PI);
    ctx.stroke();
  } else if (Math.abs(p.B) >= 1e-7 && p.segElapsed > 0) {
    const omega = p.B;
    const R = 1 / Math.abs(omega);
    const cx = p.segX - p.segVy / omega;
    const cy = p.segY + p.segVx / omega;
    const alpha0 = Math.atan2(p.segY - cy, p.segX - cx);
    drawFlightSegment(ctx, { arc: { cx, cy, R, alpha0, dAlpha: omega * p.segElapsed } });
  } else {
    drawFlightSegment(ctx, { x1: p.segX, y1: p.segY, x2: p.x, y2: p.y });
  }

  // 3. Optional inward normals at recent bounces
  if (state.showNormals && !isBundleMember) {
    ctx.globalAlpha = 0.65;
    ctx.strokeStyle = '#059669';
    ctx.lineWidth = 1.4;
    const recent = p.bounceHistory.slice(-16);
    for (const b of recent) {
      const p1 = worldToScreen(b.x, b.y);
      const p2 = worldToScreen(b.x + b.nx * 0.16, b.y + b.ny * 0.16);
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();
    }
  }

  // 4. Particle head
  const head = worldToScreen(p.x, p.y);
  ctx.globalAlpha = 1;
  ctx.fillStyle = p.color;
  ctx.beginPath();
  ctx.arc(head.x, head.y, isBundleMember ? 3.2 : 5.2, 0, TWO_PI);
  ctx.fill();
  if (!isBundleMember) {
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.8;
    ctx.stroke();
    // Spin indicator arc when No-Slip mode is active
    if (p.noSlip && Math.abs(p.omega) > 0.03) {
      const spinArc = Math.min(Math.PI * 1.5, Math.abs(p.omega) * 1.4);
      const spinDir = p.omega > 0 ? -1 : 1; // canvas Y-flipped
      ctx.strokeStyle = p.omega > 0 ? '#d97706' : '#7c3aed';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(head.x, head.y, 8.8, -Math.PI / 2, -Math.PI / 2 + spinDir * spinArc, spinDir < 0);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawAimPreview(ctx) {
  if (!state.aiming) return;
  const { x, y, angle, preview } = state.aiming;
  const p0 = worldToScreen(x, y);

  ctx.save();
  // Preview bounces
  if (preview) {
    ctx.strokeStyle = 'rgba(79, 70, 229, 0.55)';
    ctx.lineWidth = 1.6;
    ctx.setLineDash([5, 5]);
    for (const seg of preview.segments) {
      drawFlightSegment(ctx, seg);
    }
    if (preview.isLoop && preview.loopInfo) {
      const c = worldToScreen(preview.loopInfo.cx, preview.loopInfo.cy);
      ctx.beginPath();
      ctx.arc(c.x, c.y, preview.loopInfo.R * state.view.scale, 0, TWO_PI);
      ctx.stroke();
    }
  }

  // Aim vector arrow
  ctx.setLineDash([]);
  const tipLen = 36;
  const tx = p0.x + Math.cos(angle) * tipLen;
  const ty = p0.y - Math.sin(angle) * tipLen;
  ctx.strokeStyle = '#4f46e5';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(p0.x, p0.y);
  ctx.lineTo(tx, ty);
  ctx.stroke();

  // Start dot
  ctx.fillStyle = '#4f46e5';
  ctx.beginPath();
  ctx.arc(p0.x, p0.y, 4.5, 0, TWO_PI);
  ctx.fill();
  ctx.restore();
}

function renderTable() {
  updateViewport();
  const ctx = els.tableCanvas.getContext('2d');
  const { width, height, dpr } = state.view;
  ctx.save();
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, width, height);

  // Subtle background dot grid
  ctx.fillStyle = '#e2e8f0';
  const step = 28;
  for (let gx = step; gx < width; gx += step) {
    for (let gy = step; gy < height; gy += step) {
      ctx.fillRect(gx, gy, 1.2, 1.2);
    }
  }

  drawTableBoundary(ctx, state.table);

  if (state.chaosMode && state.bundle) {
    for (const p of state.bundle.particles) {
      drawParticle(ctx, p, true);
    }
  } else {
    for (const p of state.particles) {
      drawParticle(ctx, p, false);
    }
  }

  drawAimPreview(ctx);
  ctx.restore();
}

/* ======================== RENDERING: POINCARÉ SECTION ======================== */

function drawPoincare() {
  const canvas = els.poincareCanvas;
  const rect = canvas.getBoundingClientRect();
  if (rect.width < 10 || rect.height < 10) return;
  const dpr = window.devicePixelRatio || 1;
  const w = Math.floor(rect.width);
  const h = Math.floor(rect.height);
  if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
  }

  const ctx = canvas.getContext('2d');
  ctx.save();
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, w, h);

  const padL = 24, padR = 8, padT = 8, padB = 18;
  const pw = w - padL - padR;
  const ph = h - padT - padB;

  // Grid & axes
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 4; i++) {
    const x = padL + (i / 4) * pw;
    ctx.beginPath(); ctx.moveTo(x, padT); ctx.lineTo(x, padT + ph); ctx.stroke();
    const y = padT + (i / 4) * ph;
    ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(padL + pw, y); ctx.stroke();
  }
  // Center sin(theta)=0 line
  ctx.strokeStyle = '#cbd5e1';
  ctx.beginPath();
  ctx.moveTo(padL, padT + ph / 2);
  ctx.lineTo(padL + pw, padT + ph / 2);
  ctx.stroke();

  // Axis labels
  ctx.fillStyle = '#64748b';
  ctx.font = '600 9.5px -apple-system, sans-serif';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  ctx.fillText('+1', padL - 4, padT + 2);
  ctx.fillText('0', padL - 4, padT + ph / 2);
  ctx.fillText('−1', padL - 4, padT + ph - 2);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillText('0', padL, padT + ph + 4);
  ctx.fillText('0.5', padL + pw / 2, padT + ph + 4);
  ctx.fillText('1', padL + pw - 2, padT + ph + 4);

  // Plot Birkhoff points (sNorm, sinTheta)
  for (const pt of state.poincarePoints) {
    const px = padL + pt.sNorm * pw;
    const py = padT + (1 - (pt.sinTheta + 1) * 0.5) * ph;
    ctx.fillStyle = pt.color;
    ctx.fillRect(px - 1.3, py - 1.3, 2.6, 2.6);
  }

  ctx.restore();
}

/* ======================== RENDERING: COVERAGE GRID & U(T, ε) PLOT ======================== */

function drawCoverageGridOverlay(ctx, grid) {
  const scale = state.view.scale;
  const cellPx = grid.eps * scale;
  ctx.save();
  for (let r = 0; r < grid.rows; r++) {
    const wyTop = grid.originY + (r + 1) * grid.eps;
    const sy = state.view.oy - wyTop * scale;
    const rowOff = r * grid.cols;
    for (let c = 0; c < grid.cols; c++) {
      const idx = rowOff + c;
      if (grid.interior[idx] === 0) continue;
      const wxLeft = grid.originX + c * grid.eps;
      const sx = state.view.ox + wxLeft * scale;
      if (grid.visited[idx] === 1) {
        ctx.fillStyle = 'rgba(16, 185, 129, 0.28)';
      } else {
        ctx.fillStyle = 'rgba(148, 163, 184, 0.12)';
      }
      ctx.fillRect(sx, sy, cellPx + 0.35, cellPx + 0.35);
    }
  }
  ctx.restore();
}

function drawCoveragePlot() {
  const canvas = els.coverageCanvas;
  if (!canvas || !state.coverageGrid) return;
  const rect = canvas.getBoundingClientRect();
  if (rect.width < 10 || rect.height < 10) return;
  const dpr = window.devicePixelRatio || 1;
  const w = Math.floor(rect.width);
  const h = Math.floor(rect.height);
  if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
  }

  const ctx = canvas.getContext('2d');
  ctx.save();
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, w, h);

  const padL = 34, padR = 8, padT = 14, padB = 16;
  const pw = w - padL - padR;
  const ph = h - padT - padB;

  // Grid lines
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 2; i++) {
    const y = padT + (i / 2) * ph;
    ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(padL + pw, y); ctx.stroke();
  }
  for (let i = 0; i <= 3; i++) {
    const x = padL + (i / 3) * pw;
    ctx.beginPath(); ctx.moveTo(x, padT); ctx.lineTo(x, padT + ph); ctx.stroke();
  }

  const hist = state.coverageGrid.history;
  const logMode = state.coverageLogScale;
  const isFilled = state.coverageMetric === 'filled';

  // Explicit Y-axis label at top-left
  ctx.fillStyle = '#334155';
  ctx.font = '700 9px -apple-system, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  const yLabel = logMode
    ? 'Uncovered U(T, ε) [log-log]'
    : isFilled
      ? 'Filled % (1 − U)'
      : 'Uncovered U(T, ε)';
  ctx.fillText(yLabel, padL + 2, 2);

  ctx.fillStyle = '#64748b';
  ctx.font = '600 9px -apple-system, sans-serif';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';

  if (!logMode) {
    const maxT = Math.max(5, state.coverageGrid.lastTime);
    if (isFilled) {
      ctx.fillText('100%', padL - 4, padT + 2);
      ctx.fillText('50%', padL - 4, padT + ph / 2);
      ctx.fillText('0%', padL - 4, padT + ph - 1);
    } else {
      ctx.fillText('1.0', padL - 4, padT + 2);
      ctx.fillText('0.5', padL - 4, padT + ph / 2);
      ctx.fillText('0', padL - 4, padT + ph - 1);
    }

    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText('0', padL, padT + ph + 3);
    ctx.fillText((maxT / 2).toFixed(0), padL + pw / 2, padT + ph + 3);
    ctx.fillText(maxT.toFixed(0), padL + pw - 2, padT + ph + 3);

    if (hist.length >= 1) {
      ctx.beginPath();
      hist.forEach((pt, idx) => {
        const px = padL + (pt.T / maxT) * pw;
        const val = isFilled ? (1 - pt.U) : pt.U;
        const py = padT + (1 - val) * ph;
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.strokeStyle = isFilled ? '#2563eb' : '#059669';
      ctx.lineWidth = 1.8;
      ctx.stroke();

      // Subtle fill beneath curve
      const last = hist[hist.length - 1];
      ctx.lineTo(padL + (last.T / maxT) * pw, padT + ph);
      ctx.lineTo(padL + (hist[0].T / maxT) * pw, padT + ph);
      ctx.closePath();
      ctx.fillStyle = isFilled ? 'rgba(37, 99, 235, 0.13)' : 'rgba(16, 185, 129, 0.14)';
      ctx.fill();
    }
  } else {
    // Log-Log plot: x = log10(T), y = log10(U)
    const minLogT = -0.5;
    const maxLogT = Math.max(1.2, Math.log10(Math.max(1, state.coverageGrid.lastTime)));
    const minLogU = -2.2;
    const maxLogU = 0;

    ctx.fillText('1', padL - 4, padT + 2);
    ctx.fillText('0.1', padL - 4, padT + (1 / 2.2) * ph);
    ctx.fillText('0.01', padL - 4, padT + (2 / 2.2) * ph);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText('1', padL + ((0 - minLogT) / (maxLogT - minLogT)) * pw, padT + ph + 3);
    ctx.fillText(`10^${maxLogT.toFixed(1)}`, padL + pw - 10, padT + ph + 3);

    const logPts = hist.filter(pt => pt.T >= Math.pow(10, minLogT) && pt.U > 1e-4);
    if (logPts.length >= 2) {
      ctx.beginPath();
      logPts.forEach((pt, idx) => {
        const lx = (Math.log10(pt.T) - minLogT) / (maxLogT - minLogT);
        const ly = (Math.log10(Math.max(Math.pow(10, minLogU), pt.U)) - minLogU) / (maxLogU - minLogU);
        const px = padL + Math.max(0, Math.min(1, lx)) * pw;
        const py = padT + (1 - Math.max(0, Math.min(1, ly))) * ph;
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.strokeStyle = '#059669';
      ctx.lineWidth = 1.8;
      ctx.stroke();
    }
  }

  ctx.restore();
}

function getCanvasPoint(e) {
  const rect = els.tableCanvas.getBoundingClientRect();
  return { sx: e.clientX - rect.left, sy: e.clientY - rect.top };
}

function hitTestVertices(sx, sy) {
  if (!state.table.draggableVertices || !state.table.vertices) return -1;
  for (let i = 0; i < state.table.vertices.length; i++) {
    const sp = worldToScreen(state.table.vertices[i].x, state.table.vertices[i].y);
    if (Math.hypot(sx - sp.x, sy - sp.y) <= 13) return i;
  }
  return -1;
}

function hitTestMidpoints(sx, sy) {
  if (!state.table.editablePolygon || !state.table.vertices) return -1;
  const n = state.table.vertices.length;
  for (let i = 0; i < n; i++) {
    const a = state.table.vertices[i];
    const b = state.table.vertices[(i + 1) % n];
    const m = worldToScreen(0.5 * (a.x + b.x), 0.5 * (a.y + b.y));
    if (Math.hypot(sx - m.x, sy - m.y) <= 11) return i;
  }
  return -1;
}

els.tableCanvas.addEventListener('pointerdown', (e) => {
  const { sx, sy } = getCanvasPoint(e);

  // 1. Check draggable vertex
  const vIdx = hitTestVertices(sx, sy);
  if (vIdx >= 0) {
    state.draggingVertexIdx = vIdx;
    els.tableCanvas.setPointerCapture(e.pointerId);
    els.tableCanvas.style.cursor = 'grabbing';
    return;
  }

  // 2. Check custom polygon midpoint '+' handle
  const mIdx = hitTestMidpoints(sx, sy);
  if (mIdx >= 0 && state.tableId === 'custom') {
    const verts = state.table.vertices.map(p => ({ ...p }));
    const a = verts[mIdx];
    const b = verts[(mIdx + 1) % verts.length];
    verts.splice(mIdx + 1, 0, { x: 0.5 * (a.x + b.x), y: 0.5 * (a.y + b.y) });
    state.tableParams.vertices = verts;
    rebuildTable(true);
    state.draggingVertexIdx = mIdx + 1;
    els.tableCanvas.setPointerCapture(e.pointerId);
    return;
  }

  // 3. Aim & launch inside table
  const w = screenToWorld(sx, sy);
  if (!state.table.containsPoint(w.x, w.y, 1e-4)) {
    showToast('Click inside the billiard table to launch!');
    return;
  }

  const initAngle = state.table.enforce45Deg
    ? Math.round((state.lastAngle - Math.PI / 4) / (Math.PI / 2)) * (Math.PI / 2) + Math.PI / 4
    : state.lastAngle;
  const preview = traceBounces(state.table, w.x, w.y, initAngle, 3, state.magneticB, getPhysicsOptions());
  state.aiming = { x: w.x, y: w.y, sx, sy, angle: initAngle, preview };
  els.tableCanvas.setPointerCapture(e.pointerId);
});

els.tableCanvas.addEventListener('pointermove', (e) => {
  const { sx, sy } = getCanvasPoint(e);

  if (state.draggingVertexIdx >= 0) {
    const w = screenToWorld(sx, sy);
    const clampedX = Math.max(-1.45, Math.min(1.45, w.x));
    const clampedY = Math.max(-1.25, Math.min(1.25, w.y));
    const verts = state.table.vertices.map(p => ({ ...p }));
    verts[state.draggingVertexIdx] = { x: clampedX, y: clampedY };
    if (state.tableId === 'triangle') {
      state.tableParams.triangleVertices = verts;
    } else if (state.tableId === 'custom') {
      state.tableParams.vertices = verts;
    }
    rebuildTable(true);
    clearTrajectories(true);
    return;
  }

  if (state.aiming) {
    const dx = sx - state.aiming.sx;
    const dy = -(sy - state.aiming.sy); // flip Y to math coords
    if (Math.hypot(dx, dy) > 4) {
      let ang = Math.atan2(dy, dx);
      if (state.table.enforce45Deg) {
        ang = Math.round((ang - Math.PI / 4) / (Math.PI / 2)) * (Math.PI / 2) + Math.PI / 4;
      }
      state.aiming.angle = ang;
      state.aiming.preview = traceBounces(
        state.table,
        state.aiming.x,
        state.aiming.y,
        state.aiming.angle,
        3,
        state.magneticB,
        getPhysicsOptions()
      );
    }
    return;
  }

  // Hover feedback
  state.hoverVertexIdx = hitTestVertices(sx, sy);
  state.hoverMidpointIdx = state.hoverVertexIdx < 0 ? hitTestMidpoints(sx, sy) : -1;
  if (state.hoverVertexIdx >= 0) els.tableCanvas.style.cursor = 'grab';
  else if (state.hoverMidpointIdx >= 0) els.tableCanvas.style.cursor = 'pointer';
  else els.tableCanvas.style.cursor = 'crosshair';
});

els.tableCanvas.addEventListener('pointerup', (e) => {
  if (state.draggingVertexIdx >= 0) {
    state.draggingVertexIdx = -1;
    els.tableCanvas.style.cursor = 'crosshair';
    return;
  }
  if (state.aiming) {
    const { x, y, angle } = state.aiming;
    state.aiming = null;
    launchAt(x, y, angle);
  }
});

els.tableCanvas.addEventListener('dblclick', (e) => {
  if (state.tableId !== 'custom') return;
  const { sx, sy } = getCanvasPoint(e);
  const vIdx = hitTestVertices(sx, sy);
  if (vIdx >= 0 && state.table.vertices.length > 3) {
    const verts = state.table.vertices.map(p => ({ ...p }));
    verts.splice(vIdx, 1);
    state.tableParams.vertices = verts;
    rebuildTable(true);
    clearTrajectories(true);
    showToast('Removed vertex');
  }
});

/* ======================== EVENT BINDINGS ======================== */

els.modeSandbox.addEventListener('click', () => setMode('sandbox'));
els.modeChallenges.addEventListener('click', () => setMode('challenges'));

els.tableSelect.addEventListener('change', () => {
  if (state.mode === 'challenges') setMode('sandbox');
  state.tableId = els.tableSelect.value;
  state.tableParams.triangleVertices = null;
  state.tableParams.exactA2 = null;
  state.activePoncelet = null;
  rebuildTable(false);
});

els.paramSlider.addEventListener('input', () => {
  const val = parseFloat(els.paramSlider.value);
  if (state.tableId === 'triangle') {
    state.tableParams.alpha = val;
    state.tableParams.beta = Math.min(state.tableParams.beta, 155 - val);
    state.tableParams.triangleVertices = null;
  } else if (state.tableId === 'quartic_oval') {
    if ((state.tableParams.quarticFamily || 'cross') === 'cross') {
      state.tableParams.quarticGamma = val;
    } else {
      state.tableParams.quarticAlpha = val;
    }
  } else if (state.tableId === 'ellipse') {
    state.tableParams.exactA2 = null;
    state.activePoncelet = null;
    state.tableParams.eccentricity = val;
  } else {
    const cat = TABLE_CATALOG.find(c => c.id === state.tableId);
    if (cat && cat.paramKey) state.tableParams[cat.paramKey] = val;
  }
  rebuildTable(false);
});

els.paramSlider2.addEventListener('input', () => {
  if (state.tableId === 'triangle') {
    state.tableParams.beta = parseFloat(els.paramSlider2.value);
    state.tableParams.triangleVertices = null;
    rebuildTable(false);
  } else if (state.tableId === 'elliptical_stadium') {
    state.tableParams.halfH = parseFloat(els.paramSlider2.value);
    rebuildTable(false);
  } else if (state.tableId === 'quartic_oval') {
    state.tableParams.quarticA = parseFloat(els.paramSlider2.value);
    rebuildTable(false);
  }
});

els.magneticSlider.addEventListener('input', () => {
  state.magneticB = parseFloat(els.magneticSlider.value);
  els.magneticVal.textContent = state.magneticB.toFixed(1);
  // Relaunch current particle with new B if present
  if (state.particles.length > 0) {
    const p = state.particles[0];
    launchAt(p.x, p.y, Math.atan2(p.vy, p.vx));
  } else if (state.bundle) {
    const ref = state.bundle.particles[Math.floor(state.bundle.particles.length / 2)];
    launchAt(ref.x, ref.y, Math.atan2(ref.vy, ref.vx));
  }
  updateHUD();
});

els.magneticVal.addEventListener('click', () => {
  state.magneticB = 0;
  els.magneticSlider.value = '0';
  els.magneticVal.textContent = '0.0';
  if (state.particles.length > 0) {
    const p = state.particles[0];
    launchAt(p.x, p.y, Math.atan2(p.vy, p.vx));
  }
  updateHUD();
});

els.btnChaos.addEventListener('click', () => {
  state.chaosMode = !state.chaosMode;
  syncChaosBtn();
  const def = state.table.defaultLaunch;
  if (def) launchAt(def.x, def.y, def.angle);
});

if (els.btnNoSlip) {
  els.btnNoSlip.addEventListener('click', () => {
    state.noSlipMode = !state.noSlipMode;
    syncNoSlipBtn();
    syncExtraParamBar();
    renderNoSlipPresets();
    if (state.chaosMode && state.bundle && state.bundle.particles.length > 0) {
      const ref = state.bundle.particles[Math.floor(state.bundle.particles.length / 2)];
      launchAt(ref.x0, ref.y0, Math.atan2(ref.vy0, ref.vx0));
    } else if (state.particles.length > 0) {
      const p = state.particles[0];
      launchAt(p.x0, p.y0, Math.atan2(p.vy0, p.vx0));
    } else if (state.table.defaultLaunch) {
      const def = state.table.defaultLaunch;
      launchAt(def.x, def.y, def.angle);
    }
    updateHUD();
  });
}

if (els.capFamilySelect) {
  els.capFamilySelect.addEventListener('change', () => {
    state.tableParams.capFamily = els.capFamilySelect.value;
    if (state.tableParams.capFamily !== 'Cp' && state.tableParams.capA > 2.2) {
      state.tableParams.capA = 1.4;
    }
    rebuildTable(false);
  });
}

if (els.capPSlider) {
  els.capPSlider.addEventListener('input', () => {
    state.tableParams.capP = parseFloat(els.capPSlider.value);
    rebuildTable(false);
  });
}

if (els.quarticFamilySelect) {
  els.quarticFamilySelect.addEventListener('change', () => {
    state.tableParams.quarticFamily = els.quarticFamilySelect.value;
    rebuildTable(false);
  });
}

if (els.btnPolarCaps) {
  els.btnPolarCaps.addEventListener('click', () => {
    state.showPolarCaps = !state.showPolarCaps;
    els.btnPolarCaps.classList.toggle('active', state.showPolarCaps);
  });
}

if (els.gridPresetSelect) {
  els.gridPresetSelect.addEventListener('change', () => {
    state.tableParams.gridPreset = els.gridPresetSelect.value;
    rebuildTable(false);
  });
}

if (els.toricIfaceSelect) {
  els.toricIfaceSelect.addEventListener('change', () => {
    state.tableParams.interfaceType = els.toricIfaceSelect.value;
    rebuildTable(false);
  });
}

function relaunchForNoSlip() {
  syncExtraParamBar();
  if (state.chaosMode && state.bundle && state.bundle.particles.length > 0) {
    const ref = state.bundle.particles[Math.floor(state.bundle.particles.length / 2)];
    launchAt(ref.x0, ref.y0, Math.atan2(ref.vy0, ref.vx0));
  } else if (state.particles.length > 0) {
    const p = state.particles[0];
    launchAt(p.x0, p.y0, Math.atan2(p.vy0, p.vx0));
  }
}

if (els.noSlipGammaSlider) {
  els.noSlipGammaSlider.addEventListener('input', () => {
    state.noSlipGamma = parseFloat(els.noSlipGammaSlider.value);
    relaunchForNoSlip();
  });
}

if (els.noSlipGammaBtns) {
  els.noSlipGammaBtns.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-gamma]');
    if (!btn) return;
    state.noSlipGamma = parseFloat(btn.dataset.gamma);
    relaunchForNoSlip();
  });
}

if (els.noSlipOmegaSlider) {
  els.noSlipOmegaSlider.addEventListener('input', () => {
    state.noSlipOmega0 = parseFloat(els.noSlipOmegaSlider.value);
    relaunchForNoSlip();
  });
}

els.btnPlayPause.addEventListener('click', () => {
  state.playing = !state.playing;
  els.btnPlayPause.textContent = state.playing ? 'Pause' : 'Play';
});

els.btnStep.addEventListener('click', () => {
  state.playing = false;
  els.btnPlayPause.textContent = 'Play';
  burstBounces(1);
});

els.btnBurst.addEventListener('click', () => {
  burstBounces(50);
});

els.btnClear.addEventListener('click', () => {
  clearTrajectories(false);
});

els.btnClearPhase.addEventListener('click', () => {
  state.poincarePoints = [];
  drawPoincare();
});

els.speedSlider.addEventListener('input', () => {
  state.speed = parseFloat(els.speedSlider.value);
});

els.trailSelect.addEventListener('change', () => {
  state.maxTrail = parseInt(els.trailSelect.value, 10);
});

els.btnNormals.addEventListener('click', () => {
  state.showNormals = !state.showNormals;
  els.btnNormals.classList.toggle('active', state.showNormals);
});

els.btnCaustic.addEventListener('click', () => {
  state.showCaustic = !state.showCaustic;
  els.btnCaustic.classList.toggle('active', state.showCaustic);
});

function toggleGridOverlay() {
  state.showGridOverlay = !state.showGridOverlay;
  syncGridOverlayButtons();
}
if (els.btnGridOverlay) els.btnGridOverlay.addEventListener('click', toggleGridOverlay);
if (els.btnGridOverlayBar) els.btnGridOverlayBar.addEventListener('click', toggleGridOverlay);

if (els.btnCovMode) {
  els.btnCovMode.addEventListener('click', () => {
    state.coverageMetric = state.coverageMetric === 'filled' ? 'uncovered' : 'filled';
    syncCovModeUI();
    updateCoverageMetrics();
    drawCoveragePlot();
  });
}

if (els.btnCovScale) {
  els.btnCovScale.addEventListener('click', () => {
    state.coverageLogScale = !state.coverageLogScale;
    els.btnCovScale.textContent = state.coverageLogScale ? 'Log-Log' : 'Linear';
    els.btnCovScale.classList.toggle('active', state.coverageLogScale);
    drawCoveragePlot();
  });
}

if (els.gridResSlider) {
  els.gridResSlider.addEventListener('input', () => {
    state.coverageResolution = parseInt(els.gridResSlider.value, 10) || 48;
    resetCoverageGrid();
    // Re-mark existing trajectory segments on the new grid (normal or bundle mode)
    const active = state.chaosMode && state.bundle && state.bundle.particles.length > 0
      ? [state.bundle.particles[Math.floor(state.bundle.particles.length / 2)]]
      : state.particles;
    if (active.length > 0 && state.coverageGrid) {
      for (const p of active) {
        for (const seg of p.segments) state.coverageGrid.markFlightSegment(seg);
        state.coverageGrid.markSegment(p.segX, p.segY, p.x, p.y);
        state.coverageGrid.recordSample(p.totalTime);
      }
      updateCoverageMetrics();
      drawCoveragePlot();
    }
  });
}

els.btnHint.addEventListener('click', () => {
  const show = els.acHintBox.hidden;
  els.acHintBox.hidden = !show;
  els.btnHint.textContent = show ? 'Hide Hint' : 'Show Hint';
});

els.btnNextChallenge.addEventListener('click', () => {
  if (state.activeChallengeIdx < CHALLENGES.length - 1) {
    loadChallenge(state.activeChallengeIdx + 1);
  }
});

// Theory modal
function openTheory() { els.theoryModal.hidden = false; }
function closeTheory() { els.theoryModal.hidden = true; }
els.btnTheory.addEventListener('click', openTheory);
els.regimePill.addEventListener('click', openTheory);
els.btnTheoryClose.addEventListener('click', closeTheory);
els.theoryModal.addEventListener('click', (e) => {
  if (e.target === els.theoryModal) closeTheory();
});

window.addEventListener('keydown', (e) => {
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;
  if (e.code === 'Space') {
    e.preventDefault();
    els.btnPlayPause.click();
  } else if (e.key === '.') {
    els.btnStep.click();
  } else if (e.key === 'c' || e.key === 'C') {
    els.btnClear.click();
  } else if (e.key === 'Escape') {
    closeTheory();
  }
});

window.addEventListener('resize', () => {
  renderTable();
  drawPoincare();
  drawCoveragePlot();
});

/* ======================== ANIMATION LOOP ======================== */

let lastTs = 0;
function loop(ts) {
  if (!lastTs) lastTs = ts;
  const dtReal = Math.min(0.05, (ts - lastTs) / 1000);
  lastTs = ts;

  if (state.playing && !state.aiming) {
    const dtSim = dtReal * state.speed * 1.45;
    let phaseDirty = false;

    if (state.chaosMode && state.bundle) {
      const ref = state.bundle.particles[Math.floor(state.bundle.particles.length / 2)];
      const prevX = ref.x, prevY = ref.y, prevBounces = ref.bounceHistory.length;
      state.bundleStats = state.bundle.advanceTime(dtSim, 50);
      trackParticleCoverage(ref, prevX, prevY, prevBounces);
      updateCoverageMetrics();
      drawCoveragePlot();
    } else if (state.particles.length > 0) {
      for (const p of state.particles) {
        const prevLen = p.bounceHistory.length;
        const prevX = p.x, prevY = p.y;
        p.advanceTime(dtSim, state.maxTrail);
        trackParticleCoverage(p, prevX, prevY, prevLen);
        if (p.bounceHistory.length > prevLen) {
          recordBouncesToPoincare(p, prevLen);
          phaseDirty = true;
        }
      }
      updateCoverageMetrics();
      drawCoveragePlot();
    }

    if (phaseDirty) drawPoincare();
    updateHUD();
    evaluateActiveChallenge();
  }

  renderTable();
  requestAnimationFrame(loop);
}

/* ======================== BOOT ======================== */

syncCovModeUI();
renderChallengeUI();
rebuildTable(false);
drawPoincare();
requestAnimationFrame(loop);
