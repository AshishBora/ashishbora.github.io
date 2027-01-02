'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const Engine = require('./engine.js');

let passed = 0;
let failed = 0;

function test(name, fn) {
  try {
    fn();
    console.log(`  PASS  ${name}`);
    passed++;
  } catch (err) {
    console.error(`  FAIL  ${name}`);
    console.error(`        ${err.message}`);
    failed++;
  }
}

console.log('Running N-Body Engine & UI Regression Tests...\n');

const presets = Engine.getPresets();

// 1. Verify at least 10 curated presets exist
test('Preset catalog contains >= 10 curated presets', () => {
  const keys = Object.keys(presets);
  assert(keys.length >= 10, `Expected >= 10 presets, got ${keys.length}`);
});

// 2. Multi-period (2T) return periodicity & conservation for ALL 7 periodic presets
const periodicKeys = ['figure8', 'lagrange', 'euler', 'broucke_henon', 'moth', 'butterfly', 'sphere_eq'];
for (const key of periodicKeys) {
  test(`Periodic orbit '${key}': 2T return closure (< 1e-3), zero NaNs, H & J conservation (< 1e-6)`, () => {
    const p = presets[key];
    assert(p && typeof p.period === 'number' && p.period > 0, `Preset ${key} missing exact period`);
    assert.strictEqual(p.softening, 0, `Periodic preset ${key} must use exact zero softening`);

    const b0 = Engine.cloneBodies(p.bodies);
    const bodies = Engine.cloneBodies(p.bodies);
    const opts = {
      mode: p.mode,
      alpha: p.alpha,
      integrator: p.integrator,
      tol: 1e-10,
      softening: p.softening,
    };
    const d0 = Engine.computeDiagnostics(bodies, opts);

    const stepsPerPeriod = Math.max(800, Math.round(p.period / p.dt));
    const h = p.period / stepsPerPeriod;
    let maxRelH = 0;
    let maxJDrift = 0;

    for (let rep = 1; rep <= 2; rep++) {
      for (let s = 0; s < stepsPerPeriod; s++) {
        Engine.step(bodies, h, opts);
        if (s % 100 === 0) {
          for (const b of bodies) {
            assert(Number.isFinite(b.x) && Number.isFinite(b.y) && Number.isFinite(b.z), `${key} produced NaN/Inf`);
          }
          const d = Engine.computeDiagnostics(bodies, opts);
          const relH = Math.abs(d.H - d0.H) / Math.max(1, Math.abs(d0.H));
          const jDrift = Math.abs(d.J - d0.J) / Math.max(1, Math.abs(d0.J));
          if (relH > maxRelH) maxRelH = relH;
          if (jDrift > maxJDrift) maxJDrift = jDrift;
        }
      }
      let posErr = 0;
      for (let i = 0; i < bodies.length; i++) {
        posErr += Math.hypot(bodies[i].x - b0[i].x, bodies[i].y - b0[i].y, bodies[i].z - b0[i].z);
      }
      assert(posErr < 1e-3, `${key} failed ${rep}T return closure: posErr = ${posErr.toExponential(3)}`);
    }

    assert(maxRelH < 1e-6, `${key} relative energy drift too large: ${maxRelH.toExponential(3)}`);
    assert(maxJDrift < 1e-6, `${key} angular momentum drift too large: ${maxJDrift.toExponential(3)}`);
  });
}

// 3. Lagrange stays pinned to North Pole L+
test('Lagrange Equilateral remains pinned to North Pole L+ = (0, 0, +1)', () => {
  const p = presets.lagrange;
  const bodies = Engine.cloneBodies(p.bodies);
  const opts = { mode: p.mode, alpha: p.alpha, integrator: 'yoshida4', softening: 0 };
  let maxPoleErr = 0;
  for (let s = 0; s < 2000; s++) {
    Engine.step(bodies, 0.002, opts);
    if (s % 50 === 0) {
      const sh = Engine.computeShapeSphere(bodies);
      const poleErr = Math.hypot(sh.x, sh.y, sh.z - 1);
      if (poleErr > maxPoleErr) maxPoleErr = poleErr;
    }
  }
  assert(maxPoleErr < 1e-6, `Lagrange deviated from L+ pole: ${maxPoleErr}`);
});

// 4. Exact Shape Sphere projection properties
test('Montgomery Shape Sphere: unit norm, equilateral -> (0,0,±1), collinear -> equator z=0', () => {
  const eqCCW = [
    { m: 1, x: -0.5, y: 0, z: 0 },
    { m: 1, x: 0.5, y: 0, z: 0 },
    { m: 1, x: 0, y: Math.sqrt(3) / 2, z: 0 },
  ];
  const sPlus = Engine.computeShapeSphere(eqCCW);
  assert(Math.abs(sPlus.x * sPlus.x + sPlus.y * sPlus.y + sPlus.z * sPlus.z - 1) < 1e-12);
  assert(Math.hypot(sPlus.x, sPlus.y, sPlus.z - 1) < 1e-12);

  const eqCW = [
    { m: 1, x: -0.5, y: 0, z: 0 },
    { m: 1, x: 0.5, y: 0, z: 0 },
    { m: 1, x: 0, y: -Math.sqrt(3) / 2, z: 0 },
  ];
  const sMinus = Engine.computeShapeSphere(eqCW);
  assert(Math.hypot(sMinus.x, sMinus.y, sMinus.z + 1) < 1e-12);

  const col = [
    { m: 1, x: -2.3, y: -1.15, z: 0 },
    { m: 1, x: 0.4, y: 0.2, z: 0 },
    { m: 1, x: 3.1, y: 1.55, z: 0 },
  ];
  const sCol = Engine.computeShapeSphere(col);
  assert(Math.abs(sCol.z) < 1e-12);
  assert(Math.abs(sCol.x * sCol.x + sCol.y * sCol.y - 1) < 1e-12);

  const rand = [
    { m: 1.7, x: -0.8, y: 1.3, z: 0 },
    { m: 0.6, x: 2.1, y: -0.4, z: 0 },
    { m: 2.4, x: 0.3, y: 0.9, z: 0 },
  ];
  const sRand = Engine.computeShapeSphere(rand);
  assert(Math.abs(sRand.x * sRand.x + sRand.y * sRand.y + sRand.z * sRand.z - 1) < 1e-12);
});

// 5. Syzygy detection on Figure-Eight produces repeating cyclic 1-2-3 word
test('Figure-Eight: Syzygy detection produces cyclic 3-symbol repeating sequence', () => {
  const p = presets.figure8;
  const bodies = Engine.cloneBodies(p.bodies);
  const opts = { mode: p.mode, alpha: p.alpha, integrator: 'yoshida4', softening: 0 };
  const dt = 0.002;
  const steps = Math.round(13.0 / dt);
  const word = [];
  let prev = Engine.cloneBodies(bodies);
  let prevShape = Engine.computeShapeSphere(prev);

  for (let s = 0; s < steps; s++) {
    Engine.step(bodies, dt, opts);
    const currShape = Engine.computeShapeSphere(bodies);
    const syz = Engine.detectSyzygy(prev, bodies, prevShape, currShape);
    if (syz) word.push(syz.middleBody);
    prev = Engine.cloneBodies(bodies);
    prevShape = currShape;
  }

  assert(word.length >= 10, `Expected >= 10 syzygies in 2 periods, got ${word.length}`);
  const block = new Set(word.slice(0, 3));
  assert.strictEqual(block.size, 3);
  for (let i = 3; i < word.length; i++) {
    assert.strictEqual(word[i], word[i - 3]);
  }
});

// 6. Roberts's alpha=2 Saari counterexample rhombus
test('Roberts alpha=2 Saari counterexample: I(t) stays constant (drift < 1e-5) while pairwise distances vary non-rigidly', () => {
  const p = presets.roberts_saari;
  const bodies = Engine.cloneBodies(p.bodies);
  const opts = { mode: 'powerlaw', alpha: 2.0, integrator: 'yoshida4', softening: 0 };
  const d0 = Engine.computeDiagnostics(bodies, opts);
  assert(Math.abs(d0.H) < 1e-12);

  let maxIDrift = 0;
  let minR12 = Infinity;
  let maxR12 = 0;
  for (let s = 0; s < 3000; s++) {
    Engine.step(bodies, 0.002, opts);
    const d = Engine.computeDiagnostics(bodies, opts);
    maxIDrift = Math.max(maxIDrift, Math.abs(d.I - d0.I));
    const r12 = Math.hypot(
      bodies[0].x - bodies[1].x,
      bodies[0].y - bodies[1].y,
      bodies[0].z - bodies[1].z
    );
    if (r12 < minR12) minR12 = r12;
    if (r12 > maxR12) maxR12 = r12;
  }
  const rVariation = (maxR12 - minR12) / maxR12;
  assert(maxIDrift < 1e-5, `Moment of inertia drift too large: ${maxIDrift}`);
  assert(rVariation > 0.1, `Pairwise distance r12 should vary >10%, got ${(rVariation * 100).toFixed(2)}%`);
});

// 7. Sitnikov 3D & Schubart 1D boundedness and energy conservation
test('Sitnikov 3D & Schubart 1D: bounded motion, zero NaNs, energy conservation (< 1e-6)', () => {
  for (const key of ['sitnikov', 'schubart']) {
    const p = presets[key];
    const bodies = Engine.cloneBodies(p.bodies);
    const opts = { mode: p.mode, alpha: p.alpha, integrator: p.integrator, tol: 1e-10, softening: p.softening };
    const d0 = Engine.computeDiagnostics(bodies, opts);
    let maxR = 0;
    for (let s = 0; s < 2000; s++) {
      Engine.step(bodies, p.dt, opts);
      for (const b of bodies) {
        const r = Math.hypot(b.x, b.y, b.z);
        assert(Number.isFinite(r), `${key} produced NaN`);
        if (r > maxR) maxR = r;
      }
    }
    const d1 = Engine.computeDiagnostics(bodies, opts);
    const relH = Math.abs(d1.H - d0.H) / Math.max(1, Math.abs(d0.H));
    assert(maxR < 2.0, `${key} escaped bounds: maxR=${maxR}`);
    assert(relH < 1e-6, `${key} energy drift too large: ${relH}`);
  }
});

// 8. Point-vortex conservation of H, Px, Py, L for 3-vortex and 4-vortex presets
test('Point Vortices (3-vortex & 4-vortex): conserve H, Px, Py, and angular impulse L (< 1e-6)', () => {
  for (const key of ['vortex3', 'vortex4']) {
    const p = presets[key];
    const bodies = Engine.cloneBodies(p.bodies);
    const opts = { mode: 'vortex', integrator: 'rk4', softening: 0 };
    const d0 = Engine.computeDiagnostics(bodies, opts);
    let maxH = 0, maxPx = 0, maxPy = 0, maxL = 0;
    for (let s = 0; s < 1000; s++) {
      Engine.step(bodies, 0.005, opts);
      if (s % 50 === 0) {
        const d = Engine.computeDiagnostics(bodies, opts);
        maxH = Math.max(maxH, Math.abs(d.H - d0.H));
        maxPx = Math.max(maxPx, Math.abs(d.Px - d0.Px));
        maxPy = Math.max(maxPy, Math.abs(d.Py - d0.Py));
        maxL = Math.max(maxL, Math.abs(d.L - d0.L));
      }
    }
    assert(maxH < 1e-6, `${key} Hamiltonian drift: ${maxH}`);
    assert(maxPx < 1e-6, `${key} Px drift: ${maxPx}`);
    assert(maxPy < 1e-6, `${key} Py drift: ${maxPy}`);
    assert(maxL < 1e-6, `${key} angular impulse L drift: ${maxL}`);
  }
});

// 9. Curved S^2 preset: ||q_i|| = 1 to < 1e-8 and conserves H & Jz
test('Curved S^2 Relative Equilibrium: ||q_i|| = 1 (< 1e-8) and conserves H & Jz (< 1e-6)', () => {
  const p = presets.sphere_eq;
  const bodies = Engine.cloneBodies(p.bodies);
  const opts = { mode: 'sphere', integrator: 'rk4', softening: 0 };
  const d0 = Engine.computeDiagnostics(bodies, opts);
  let maxNormErr = 0, maxH = 0, maxJz = 0;
  for (let s = 0; s < 1500; s++) {
    Engine.step(bodies, 0.003, opts);
    if (s % 50 === 0) {
      for (const b of bodies) {
        maxNormErr = Math.max(maxNormErr, Math.abs(Math.hypot(b.x, b.y, b.z) - 1));
      }
      const d = Engine.computeDiagnostics(bodies, opts);
      maxH = Math.max(maxH, Math.abs(d.H - d0.H) / Math.max(1, Math.abs(d0.H)));
      maxJz = Math.max(maxJz, Math.abs(d.Jz - d0.Jz) / Math.max(1, Math.abs(d0.Jz)));
    }
  }
  assert(maxNormErr < 1e-8, `Sphere unit norm error: ${maxNormErr}`);
  assert(maxH < 1e-6, `Sphere relative energy drift: ${maxH}`);
  assert(maxJz < 1e-6, `Sphere relative Jz drift: ${maxJz}`);
});

// 10. Agekyan-Anosova free-fall map coordinate conversion
test('Agekyan-Anosova map produces valid zero-velocity 3-body COM-centered states', () => {
  assert.strictEqual(Engine.isInsideAgekyanAnosova(0.2, 0.4), true);
  assert.strictEqual(Engine.isInsideAgekyanAnosova(0.0, Math.sqrt(3) / 2), true);
  assert.strictEqual(Engine.isInsideAgekyanAnosova(-0.1, 0.3), false);
  assert.strictEqual(Engine.isInsideAgekyanAnosova(0.4, 0.8), false);

  const bodies = Engine.agekyanAnosovaToBodies(0.15, 0.5, 1.5);
  assert.strictEqual(bodies.length, 3);
  const d = Engine.computeDiagnostics(bodies, { mode: 'newton' });
  assert.strictEqual(d.T, 0);
  assert(Math.hypot(d.com.x, d.com.y, d.com.z) < 1e-12);
  assert.strictEqual(d.J, 0);
});

// 11. UI Regression Check: [hidden] banner rule never overridden by display:flex
test('UI Regression: style.css enforces [hidden]{display:none!important} & app.js hides shapeDisabled for N=3', () => {
  const css = fs.readFileSync(path.join(__dirname, 'style.css'), 'utf8');
  const appJs = fs.readFileSync(path.join(__dirname, 'app.js'), 'utf8');
  const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');

  assert(/\[hidden\]\s*\{[^}]*display\s*:\s*none\s*!important/i.test(css), 'style.css must enforce [hidden] { display: none !important; }');
  assert(/\.shape-disabled\[hidden\]\s*\{[^}]*display\s*:\s*none\s*!important/i.test(css), 'style.css must enforce .shape-disabled[hidden] { display: none !important; }');
  assert(html.includes('id="shapeDisabled" class="shape-disabled" hidden'), 'index.html must mark #shapeDisabled hidden initially');
  assert(appJs.includes("el.shapeDisabled.style.display = isThree ? 'none' : 'flex'"), 'app.js must explicitly toggle shapeDisabled display');
});

// 12. Cosmic Editorial Theme & Close-Up Encounter View Check
test('UI Regression: cosmic editorial palette (#0b0d14) & Close-Up Encounter canvas present', () => {
  const css = fs.readFileSync(path.join(__dirname, 'style.css'), 'utf8');
  const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
  const appJs = fs.readFileSync(path.join(__dirname, 'app.js'), 'utf8');

  assert(css.includes('--bg: #0b0d14'), 'style.css must define cosmic editorial --bg: #0b0d14');
  assert(css.includes('Iowan Old Style'), 'style.css must use editorial serif typography');
  assert(html.includes('id="closeupCanvas"'), 'index.html must include Close-Up Encounter canvas');
  assert(html.includes('id="closeupMag"'), 'index.html must include live magnification readout');
  assert(appJs.includes('drawCloseupView'), 'app.js must render Close-Up Encounter view');
  assert(appJs.includes('drawScaleBar'), 'app.js must render scale bar');
});

// 13. UI Regression Check for Items 1-8 (no reticle box, default alpha=1, potential/force note, Place mode, pan, Close-Up toggle, [?] explainers)
test('UI Regression: items 1-8 (no main reticle box, alpha=1 default, potential/force note, Place mode, pan, Close-Up toggle, [?] explainers)', () => {
  const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
  const appJs = fs.readFileSync(path.join(__dirname, 'app.js'), 'utf8');

  // 1. No dotted reticle box in drawPhysicalSpace
  const physFn = appJs.slice(appJs.indexOf('function drawPhysicalSpace()'), appJs.indexOf('function drawCloseupView()'));
  assert(!physFn.includes('strokeRect'), 'Main canvas must not draw a jumping reticle box');
  // 3. Default alpha = 1 in HTML and JS
  assert(html.includes('id="alphaSlider"') && html.includes('value="1.0"'), 'alphaSlider default value must be 1.0');
  assert(appJs.includes("if (newMode === 'powerlaw') {\n        state.alpha = 1.0;"), 'Switching to powerlaw mode must default alpha to 1.0');
  // 4. Potential vs Force clarification
  assert(html.includes('id="lawClarifier"') && appJs.includes('Potential U ∝ 1/r^'), 'Must clarify Potential U ∝ 1/r^α vs Force F ∝ 1/r^(α+1)');
  // 5. Custom Place & Drag Velocity mode
  assert(html.includes('id="btnPlaceMode"') && html.includes('id="btnClearAll"') && appJs.includes('placePreview'), 'Must include Custom Place & Drag Velocity mode');
  // 6. Pan + Reset View
  assert(html.includes('id="btnResetView"') && appJs.includes('state.panX'), 'Must include 2D pan and Reset View button');
  // 7. Close-Up toggle (grays out in place without collapsing layout)
  assert(html.includes('id="btnCloseupToggle"') && html.includes('id="btnCloseCloseup"') && html.includes('id="closeupDisabled"') && html.includes('id="btnTurnOnCloseup"'), 'Must include in-place Close-Up gray-out overlay and toggle');
  assert(appJs.includes("el.closeupCard.classList.toggle('is-off', !state.showCloseup)"), 'Close-Up off state must dim card in place');
  // 8. [?] Explainers for Shape Sphere & Agekyan-Anosova + Wikipedia links
  assert(html.includes('id="btnHelpShape"') && html.includes('id="btnHelpAA"') && html.includes('id="helpModal"'), 'Must include [?] explainer buttons and modal');
  assert(appJs.includes('https://en.wikipedia.org/wiki/Three-body_problem') && appJs.includes('https://en.wikipedia.org/wiki/Syzygy_(astronomy)') && appJs.includes('https://en.wikipedia.org/wiki/N-body_choreography'), 'Shape Sphere explainer must include all 3 Wikipedia links');
  assert(appJs.includes('https://en.wikipedia.org/wiki/N-body_problem') && appJs.includes('https://en.wikipedia.org/wiki/Chaos_theory'), 'Agekyan-Anosova explainer must include Wikipedia links');
  // 10. Smooth continuous trail fade (32 fine overlapping buckets, 0.02 -> 0.85)
  assert(appJs.includes('Math.min(len - 1, 32)') && appJs.includes('0.02 + 0.83 * frac * frac'), 'Must use 32-bucket seamless quadratic trail fade');
  // Polish items: default preset Moth I, 5x calmer speed calibration, per-preset defaultCloseup
  assert(html.includes('<option value="moth" selected>') && appJs.includes("loadPreset('moth')"), 'Default preset on load must be Moth I');
  assert(appJs.includes('0.0032 * state.speed') && html.includes('max="10.0"'), 'Speed must be calibrated 5x calmer (0.0032 * speed, max 10.0)');
  const expectedTrue = ['moth', 'butterfly', 'broucke_henon', 'schubart', 'sitnikov', 'vortex4', 'burrau', 'sun_planet_moon', 'trapezium5', 'pl4_super', 'pl5_super'];
  const expectedFalse = ['binary_5to1', 'planet_20to1', 'figure8', 'lagrange', 'euler', 'trojan_l4', 'roberts_saari', 'pl6_sub', 'vortex3', 'vortex_crystal', 'sphere_eq', 'square4', 'circumbinary4', 'solar5', 'klemperer6', 'saturn7'];
  for (const k of expectedTrue) assert.strictEqual(presets[k].defaultCloseup, true, `Preset ${k} should have defaultCloseup: true`);
  for (const k of expectedFalse) assert.strictEqual(presets[k].defaultCloseup, false, `Preset ${k} should have defaultCloseup: false`);
  // Close-Up log-scale zoom damping (deadband 0.20, rate cap 0.25/s) + Lock Zoom toggle
  assert(html.includes('id="btnLockCloseupZoom"'), 'index.html must include #btnLockCloseupZoom toggle');
  assert(appJs.includes('Math.abs(logDiff) > 0.20') && appJs.includes('0.25 * dt'), 'Close-Up zoom must use log-scale deadband 0.20 and ±0.25/s rate cap');
});

// 14. Item #9: 4-Body Vortex Crystal (Paper 2 Witness) rigid rotation
test('4-Body Vortex Crystal (Paper 2 Witness): rigid rotation over 1 full period (all 6 pairwise distances constant < 1e-5)', () => {
  const p = presets.vortex_crystal;
  const bodies = Engine.cloneBodies(p.bodies);
  const opts = { mode: 'vortex', integrator: 'rk4', softening: 0 };
  const d0 = Engine.computeDiagnostics(bodies, opts);
  const pairDists = (bs) => {
    const out = [];
    for (let i = 0; i < bs.length; i++) for (let j = i + 1; j < bs.length; j++) {
      out.push(Math.hypot(bs[i].x - bs[j].x, bs[i].y - bs[j].y));
    }
    return out;
  };
  const dist0 = pairDists(bodies);
  const steps = Math.round(p.period / p.dt);
  const h = p.period / steps;
  let maxDistDrift = 0;
  for (let s = 0; s < steps; s++) {
    Engine.step(bodies, h, opts);
    if (s % 50 === 0) {
      const dist = pairDists(bodies);
      for (let k = 0; k < dist.length; k++) {
        maxDistDrift = Math.max(maxDistDrift, Math.abs(dist[k] - dist0[k]));
      }
    }
  }
  const d1 = Engine.computeDiagnostics(bodies, opts);
  assert(maxDistDrift < 1e-5, `Vortex crystal pairwise distance drift too large: ${maxDistDrift}`);
  assert(Math.abs(d1.H - d0.H) < 1e-6, `Vortex crystal H drift: ${Math.abs(d1.H - d0.H)}`);
  assert(Math.abs(d1.L - d0.L) < 1e-6, `Vortex crystal L drift: ${Math.abs(d1.L - d0.L)}`);
});

// 15. Item #9: 4-Body Square, 6-Body Klemperer Rosette, 7-Body Maxwell Saturn Ring rigid rotation & conservation
for (const key of ['square4', 'klemperer6', 'saturn7']) {
  test(`Many-Body rigid equilibrium '${key}': rigid pairwise distances (< 1e-5) and H & J conservation (< 1e-6)`, () => {
    const p = presets[key];
    const bodies = Engine.cloneBodies(p.bodies);
    const opts = { mode: 'newton', integrator: 'yoshida4', softening: 0 };
    const d0 = Engine.computeDiagnostics(bodies, opts);
    const r0 = bodies.map((b) => Math.hypot(b.x, b.y));
    const steps = Math.min(2000, Math.round(p.period / p.dt));
    const h = p.dt;
    let maxRadDrift = 0;
    for (let s = 0; s < steps; s++) {
      Engine.step(bodies, h, opts);
      if (s % 100 === 0) {
        for (let i = 0; i < bodies.length; i++) {
          const r = Math.hypot(bodies[i].x, bodies[i].y);
          assert(Number.isFinite(r), `${key} produced NaN`);
          maxRadDrift = Math.max(maxRadDrift, Math.abs(r - r0[i]));
        }
      }
    }
    const d1 = Engine.computeDiagnostics(bodies, opts);
    const relH = Math.abs(d1.H - d0.H) / Math.max(1, Math.abs(d0.H));
    const relJ = Math.abs(d1.J - d0.J) / Math.max(1, Math.abs(d0.J));
    assert(maxRadDrift < 1e-5, `${key} radial drift too large: ${maxRadDrift}`);
    assert(relH < 1e-6, `${key} energy drift: ${relH}`);
    assert(relJ < 1e-6, `${key} J drift: ${relJ}`);
  });
}

// 16. Item #9: 5-Body Mini Solar System stability & conservation
test('5-Body Mini Solar System: zero NaN, bounded planets, H & J conservation (< 1e-6)', () => {
  const p = presets.solar5;
  const bodies = Engine.cloneBodies(p.bodies);
  const opts = { mode: 'newton', integrator: 'yoshida4', softening: 0 };
  const d0 = Engine.computeDiagnostics(bodies, opts);
  for (let s = 0; s < 2500; s++) {
    Engine.step(bodies, p.dt, opts);
  }
  for (const b of bodies) {
    const r = Math.hypot(b.x, b.y, b.z);
    assert(Number.isFinite(r) && r < 4.0, `Solar5 body escaped or NaN: r=${r}`);
  }
  const d1 = Engine.computeDiagnostics(bodies, opts);
  const relH = Math.abs(d1.H - d0.H) / Math.max(1, Math.abs(d0.H));
  const relJ = Math.abs(d1.J - d0.J) / Math.max(1, Math.abs(d0.J));
  assert(relH < 1e-6, `Solar5 energy drift: ${relH}`);
  assert(relJ < 1e-6, `Solar5 J drift: ${relJ}`);
});

// 17. Varied mass-ratio presets (N=2, N=3, N>3): COM/momentum centering, conservation & periodicity
test('Varied mass-ratio presets (7 new): exact COM/momentum (< 1e-9), conservation (< 1e-6), zero NaN', () => {
  const newKeys = ['binary_5to1', 'planet_20to1', 'burrau', 'trojan_l4', 'sun_planet_moon', 'circumbinary4', 'trapezium5'];
  for (const key of newKeys) {
    const p = presets[key];
    assert(p, `Missing preset ${key}`);
    const bodies = Engine.cloneBodies(p.bodies);
    // Exact COM & zero total momentum
    let tm = 0, cx = 0, cy = 0, vx = 0, vy = 0;
    for (const b of bodies) {
      tm += b.m; cx += b.m * b.x; cy += b.m * b.y; vx += b.m * b.vx; vy += b.m * b.vy;
    }
    assert(Math.hypot(cx / tm, cy / tm) < 1e-9, `${key} COM not centered: (${cx/tm}, ${cy/tm})`);
    assert(Math.hypot(vx / tm, vy / tm) < 1e-9, `${key} momentum not zero: (${vx/tm}, ${vy/tm})`);

    const opts = { mode: p.mode, alpha: p.alpha, integrator: p.integrator, tol: 1e-10, softening: p.softening };
    const d0 = Engine.computeDiagnostics(bodies, opts);
    const steps = 1500;
    for (let s = 0; s < steps; s++) {
      Engine.step(bodies, p.dt, opts);
    }
    for (const b of bodies) {
      assert(Number.isFinite(b.x) && Number.isFinite(b.y), `${key} produced NaN`);
    }
    const d1 = Engine.computeDiagnostics(bodies, opts);
    const relH = Math.abs(d1.H - d0.H) / Math.max(1, Math.abs(d0.H));
    const relJ = Math.abs(d1.J - d0.J) / Math.max(1, Math.abs(d0.J));
    assert(relH < 1e-6, `${key} energy drift: ${relH}`);
    assert(relJ < 1e-6, `${key} angular momentum drift: ${relJ}`);
  }
});

// 18. Arena containment for ALL N >= 4 presets over t = 0..15
test('Arena containment: ALL N >= 4 presets stay within 0.88 * viewRadius over t = 0..15', () => {
  const n4Keys = ['roberts_saari', 'pl4_super', 'pl5_super', 'pl6_sub', 'vortex4', 'vortex_crystal', 'square4', 'circumbinary4', 'solar5', 'trapezium5', 'klemperer6', 'saturn7'];
  for (const key of n4Keys) {
    const p = presets[key];
    const bodies = Engine.cloneBodies(p.bodies);
    const opts = { mode: p.mode, alpha: p.alpha, integrator: p.integrator, tol: 1e-10, softening: p.softening };
    let maxXY = 0;
    const steps = Math.round(15 / p.dt);
    for (let s = 0; s < steps; s++) {
      Engine.step(bodies, p.dt, opts);
      if (s % 5 === 0) {
        for (const b of bodies) {
          maxXY = Math.max(maxXY, Math.abs(b.x), Math.abs(b.y));
        }
      }
    }
    const ratio = maxXY / p.viewRadius;
    assert(ratio < 0.88, `Preset '${key}' exited arena: maxXY=${maxXY.toFixed(3)}, viewRadius=${p.viewRadius} (ratio=${ratio.toFixed(2)})`);
  }
});

// 19. Completeness Regime classifier across all (N, dim, alpha) regimes
test('getCompletenessRegime(N, dim, alpha): exact thresholds, theta values, and status across N=3..7 (2D & 3D)', () => {
  // Wall at alpha >= 2
  assert.strictEqual(Engine.getCompletenessRegime(6, 3, 2.0).status, 'wall');
  assert.strictEqual(Engine.getCompletenessRegime(4, 2, 2.5).status, 'wall');

  // N <= 3 classical complete
  assert.strictEqual(Engine.getCompletenessRegime(3, 2, 1.0).status, 'complete');
  assert.strictEqual(Engine.getCompletenessRegime(3, 3, 1.9).status, 'complete');

  // N = 4 (2D: 6/5, 3D: 4/3)
  const r42 = Engine.getCompletenessRegime(4, 2, 1.0);
  assert.strictEqual(r42.status, 'complete');
  assert(Math.abs(r42.alphaCrit - 1.2) < 1e-12);
  assert(Math.abs(r42.theta - 1 / 7) < 1e-12);
  assert.strictEqual(Engine.getCompletenessRegime(4, 2, 1.25).status, 'open');

  const r43 = Engine.getCompletenessRegime(4, 3, 1.25);
  assert.strictEqual(r43.status, 'complete');
  assert(Math.abs(r43.alphaCrit - 4 / 3) < 1e-12);
  assert(r43.theta > 0);
  assert.strictEqual(Engine.getCompletenessRegime(4, 3, 1.4).status, 'open');

  // N = 5 (2D: 0.699392, plus exact isolated complete point at alpha = 1; 3D: 1.016928)
  const r52 = Engine.getCompletenessRegime(5, 2, 0.5);
  assert.strictEqual(r52.status, 'complete');
  assert(r52.theta > 0);
  assert.strictEqual(Engine.getCompletenessRegime(5, 2, 0.85).status, 'open');
  assert.strictEqual(Engine.getCompletenessRegime(5, 2, 0.85).regimeColor, '#9ca3af');
  assert.strictEqual(Engine.getCompletenessRegime(5, 2, 1.0).status, 'complete');
  assert.strictEqual(Engine.getCompletenessRegime(5, 2, 1.0).regimeColor, '#4ade80');

  const r53 = Engine.getCompletenessRegime(5, 3, 1.0);
  assert.strictEqual(r53.status, 'complete');
  assert(Math.abs(r53.theta - 10 / 377) < 1e-9, `Expected theta_{5,3}(1) = 10/377, got ${r53.theta}`);
  assert.strictEqual(Engine.getCompletenessRegime(5, 3, 1.015).status, 'complete');
  assert.strictEqual(Engine.getCompletenessRegime(5, 3, 1.05).status, 'open');

  // N = 6, 7 general formulas: open in (alphaCrit, 2) \ {1}, exact blowup at alpha = 1
  const r62 = Engine.getCompletenessRegime(6, 2, 0.4);
  assert.strictEqual(r62.status, 'complete');
  assert(Math.abs(r62.alphaCrit - 6 / 13) < 1e-12);
  assert.strictEqual(Engine.getCompletenessRegime(6, 2, 0.8).status, 'open');
  assert.strictEqual(Engine.getCompletenessRegime(6, 2, 0.8).regimeColor, '#9ca3af');
  assert.strictEqual(Engine.getCompletenessRegime(6, 2, 1.0).status, 'blowup');
  assert.strictEqual(Engine.getCompletenessRegime(6, 2, 1.0).regimeColor, '#f87171');

  const r63 = Engine.getCompletenessRegime(6, 3, 0.55);
  assert.strictEqual(r63.status, 'complete');
  assert(Math.abs(r63.alphaCrit - 10 / 17) < 1e-12);
  assert.strictEqual(Engine.getCompletenessRegime(6, 3, 0.8).status, 'open');
  assert.strictEqual(Engine.getCompletenessRegime(6, 3, 1.0).status, 'blowup');

  const r73 = Engine.getCompletenessRegime(7, 3, 0.4);
  assert.strictEqual(r73.status, 'complete');
  assert(Math.abs(r73.alphaCrit - 10 / 23) < 1e-12);
  assert.strictEqual(Engine.getCompletenessRegime(7, 3, 1.0).status, 'blowup');
});

// 20. 3 Power-Law Showcase Presets: exact COM/momentum, energy conservation, zero NaNs
test('Power-Law Showcase Presets (pl4_super, pl5_super, pl6_sub): COM/momentum (< 1e-9), H conservation (< 1e-6), zero NaN', () => {
  for (const key of ['pl4_super', 'pl5_super', 'pl6_sub']) {
    const p = presets[key];
    assert(p && p.mode === 'powerlaw' && p.is3D, `Preset ${key} must be 3D powerlaw`);
    const bodies = Engine.cloneBodies(p.bodies);
    let tm = 0, cx = 0, cy = 0, cz = 0, vx = 0, vy = 0, vz = 0;
    for (const b of bodies) {
      tm += b.m; cx += b.m * b.x; cy += b.m * b.y; cz += b.m * b.z;
      vx += b.m * b.vx; vy += b.m * b.vy; vz += b.m * b.vz;
    }
    assert(Math.hypot(cx / tm, cy / tm, cz / tm) < 1e-9, `${key} COM not centered`);
    assert(Math.hypot(vx / tm, vy / tm, vz / tm) < 1e-9, `${key} momentum not zero`);

    const reg = Engine.getCompletenessRegime(bodies.length, 3, p.alpha);
    assert.strictEqual(reg.status, 'complete', `${key} should lie inside proven complete regime`);

    const opts = { mode: 'powerlaw', alpha: p.alpha, integrator: p.integrator, tol: 1e-10, softening: 0 };
    const d0 = Engine.computeDiagnostics(bodies, opts);
    for (let s = 0; s < 1500; s++) Engine.step(bodies, p.dt, opts);
    for (const b of bodies) assert(Number.isFinite(b.x) && Number.isFinite(b.y) && Number.isFinite(b.z));
    const d1 = Engine.computeDiagnostics(bodies, opts);
    const relH = Math.abs(d1.H - d0.H) / Math.max(1, Math.abs(d0.H));
    assert(relH < 1e-6, `${key} energy drift: ${relH}`);
  }
});

// 21. Launch Showcase UI & OG/Twitter Meta Regression
test('Launch Showcase UI: 3 merged mode buttons (default U∝1/r^α at α=1), visible phase bar, hatched-gray open bar, OG/Twitter meta', () => {
  const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
  const css = fs.readFileSync(path.join(__dirname, 'style.css'), 'utf8');
  const appJs = fs.readFileSync(path.join(__dirname, 'app.js'), 'utf8');

  // Exactly 3 force-law mode buttons (powerlaw, vortex, sphere — no separate newton button)
  const modeMatches = html.match(/data-mode="[^"]+"/g) || [];
  assert.deepStrictEqual(modeMatches, ['data-mode="powerlaw"', 'data-mode="vortex"', 'data-mode="sphere"'], `Expected 3 mode buttons, got ${modeMatches}`);
  assert(html.includes('<label id="alphaWrap" class="inline-slider" for="alphaSlider">'), 'alphaWrap must be visible on initial page load');
  assert(html.includes('<div id="lawClarifier" class="law-clarifier">'), 'lawClarifier & phase bar must be visible on initial page load');
  assert(appJs.includes("mode: 'powerlaw'") && appJs.includes("loadPreset('moth')"), 'app.js must default to moth in powerlaw mode at alpha=1.0');

  // Verify powerlaw at alpha=1 produces exact identical Newtonian acceleration & energy
  const pMoth = presets.moth;
  const aNewt = Engine.computeAccelerations(pMoth.bodies, { mode: 'newton', softening: 0 });
  const aPow1 = Engine.computeAccelerations(pMoth.bodies, { mode: 'powerlaw', alpha: 1.0, softening: 0 });
  for (let i = 0; i < aNewt.length; i++) {
    assert.strictEqual(aPow1[i], aNewt[i], `powerlaw alpha=1 acceleration diverged at index ${i}`);
  }
  const dNewt = Engine.computeDiagnostics(pMoth.bodies, { mode: 'newton', softening: 0 });
  const dPow1 = Engine.computeDiagnostics(pMoth.bodies, { mode: 'powerlaw', alpha: 1.0, softening: 0 });
  assert.strictEqual(dPow1.H, dNewt.H, 'powerlaw alpha=1 energy must match newton identically');

  assert(html.includes('property="og:image"') && html.includes('https://ashishbora.github.io/labs/n-body/og-preview.png'));
  assert(html.includes('name="twitter:card" content="summary_large_image"'));
  assert(html.includes('id="regimeBadge"') && html.includes('id="phaseBarTrack"') && html.includes('id="alphaBtnCrit"'));
  assert(html.includes('id="phaseSegOpen"') && html.includes('id="phaseAlpha1Marker"'), 'Must include hatched-gray open segment and exact alpha=1 marker');
  assert(css.includes('repeating-linear-gradient(-45deg, #4b5563 0 3px, #333b4a 3px 6px)'), 'style.css must use hatched-gray pattern for open regime');
  const ogPath = path.join(__dirname, 'og-preview.png');
  assert(fs.existsSync(ogPath) && fs.statSync(ogPath).size > 20000, 'og-preview.png must exist and be non-trivial');
});

// 22. Mobile Responsive UX Overhaul Regression
test('Mobile Responsive UX: @media (max-width: 960px), overflow-x: hidden, panel order, touch-action: none, pinch-zoom, modal bounds', () => {
  const css = fs.readFileSync(path.join(__dirname, 'style.css'), 'utf8');
  const appJs = fs.readFileSync(path.join(__dirname, 'app.js'), 'utf8');

  assert(css.includes('@media (max-width: 960px)'), 'style.css must define @media (max-width: 960px) mobile/tablet layout');
  assert(css.includes('@media (max-width: 640px)'), 'style.css must define @media (max-width: 640px) compact phone header');
  assert(css.includes('overflow-x: hidden'), 'style.css must prevent horizontal overflow on mobile');
  assert(css.includes('order: 1;') && css.includes('order: 2;') && css.includes('order: 3;'), 'Mobile layout must order stage-card (1), config-bar (2), right-col (3)');
  assert(css.includes('touch-action: none'), 'Interactive canvases must set touch-action: none');
  assert(css.includes('width: calc(100vw - 24px)') && css.includes('max-height: 82dvh'), 'Explainer modal must stay within mobile viewport bounds');
  assert(appJs.includes('getPinchDistance') && appJs.includes('ResizeObserver'), 'app.js must support 2-finger pinch-zoom and ResizeObserver');
});

console.log(`\nResults: ${passed} passed, ${failed} failed.`);
if (failed > 0) process.exit(1);
