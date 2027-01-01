'use strict';

const assert = require('assert');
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

console.log('Running N-Body Engine Unit Tests...\n');

const presets = Engine.getPresets();

// 1. Verify at least 10 curated presets exist
test('Preset catalog contains >= 10 curated presets', () => {
  const keys = Object.keys(presets);
  assert(keys.length >= 10, `Expected >= 10 presets, got ${keys.length}`);
});

// 2. Energy & Angular Momentum conservation on Figure-Eight (Yoshida 4th-order)
test('Figure-Eight: Energy H & Angular Momentum J conservation (< 1e-6 drift over 1 full period)', () => {
  const p = presets.figure8;
  const bodies = Engine.cloneBodies(p.bodies);
  const opts = { mode: p.mode, alpha: p.alpha, integrator: 'yoshida4', softening: 0 };
  const d0 = Engine.computeDiagnostics(bodies, opts);
  const dt = 0.002;
  const steps = Math.round(6.326 / dt);
  let maxRelH = 0;
  let maxAbsJ = 0;
  for (let s = 0; s < steps; s++) {
    Engine.step(bodies, dt, opts);
    if (s % 50 === 0) {
      const d = Engine.computeDiagnostics(bodies, opts);
      const relH = Math.abs(d.H - d0.H) / Math.max(1, Math.abs(d0.H));
      const absJ = Math.abs(d.J - d0.J);
      if (relH > maxRelH) maxRelH = relH;
      if (absJ > maxAbsJ) maxAbsJ = absJ;
    }
  }
  assert(maxRelH < 1e-6, `Figure-8 relative energy drift too large: ${maxRelH}`);
  assert(maxAbsJ < 1e-6, `Figure-8 angular momentum drift too large: ${maxAbsJ}`);
});

// 3. Energy & Angular Momentum conservation on Lagrange Equilateral (Yoshida 4th-order)
test('Lagrange Equilateral: Energy H & J conservation (< 1e-6) and remains at North Pole L+', () => {
  const p = presets.lagrange;
  const bodies = Engine.cloneBodies(p.bodies);
  const opts = { mode: p.mode, alpha: p.alpha, integrator: 'yoshida4', softening: 0 };
  const d0 = Engine.computeDiagnostics(bodies, opts);
  const dt = 0.002;
  const steps = 2000;
  let maxRelH = 0;
  let maxRelJ = 0;
  let maxPoleErr = 0;
  for (let s = 0; s < steps; s++) {
    Engine.step(bodies, dt, opts);
    if (s % 50 === 0) {
      const d = Engine.computeDiagnostics(bodies, opts);
      const relH = Math.abs(d.H - d0.H) / Math.abs(d0.H);
      const relJ = Math.abs(d.J - d0.J) / Math.abs(d0.J);
      const sh = Engine.computeShapeSphere(bodies);
      const poleErr = Math.hypot(sh.x, sh.y, sh.z - 1);
      if (relH > maxRelH) maxRelH = relH;
      if (relJ > maxRelJ) maxRelJ = relJ;
      if (poleErr > maxPoleErr) maxPoleErr = poleErr;
    }
  }
  assert(maxRelH < 1e-6, `Lagrange relative energy drift: ${maxRelH}`);
  assert(maxRelJ < 1e-6, `Lagrange relative J drift: ${maxRelJ}`);
  assert(maxPoleErr < 1e-6, `Lagrange deviated from L+ pole: ${maxPoleErr}`);
});

// 4. Adaptive RK45 conservation on Moth I & Broucke-Henon
test('Adaptive RK45: Energy & J conservation on Broucke-Henon and Moth I (< 1e-6)', () => {
  for (const key of ['broucke_henon', 'moth']) {
    const p = presets[key];
    const bodies = Engine.cloneBodies(p.bodies);
    const opts = { mode: p.mode, alpha: p.alpha, integrator: 'rk45', tol: 1e-10, softening: 0 };
    const d0 = Engine.computeDiagnostics(bodies, opts);
    for (let s = 0; s < 400; s++) {
      Engine.step(bodies, 0.01, opts);
    }
    const d1 = Engine.computeDiagnostics(bodies, opts);
    const relH = Math.abs(d1.H - d0.H) / Math.max(1, Math.abs(d0.H));
    const absJ = Math.abs(d1.J - d0.J);
    assert(relH < 1e-6, `${key} RK45 energy drift: ${relH}`);
    assert(absJ < 1e-6, `${key} RK45 angular momentum drift: ${absJ}`);
  }
});

// 5. Exact Shape Sphere projection properties
test('Montgomery Shape Sphere: unit norm, equilateral -> (0,0,±1), collinear -> equator z=0', () => {
  // Equilateral CCW -> (0, 0, +1)
  const eqCCW = [
    { m: 1, x: -0.5, y: 0, z: 0 },
    { m: 1, x: 0.5, y: 0, z: 0 },
    { m: 1, x: 0, y: Math.sqrt(3) / 2, z: 0 },
  ];
  const sPlus = Engine.computeShapeSphere(eqCCW);
  assert(Math.abs(sPlus.x * sPlus.x + sPlus.y * sPlus.y + sPlus.z * sPlus.z - 1) < 1e-12);
  assert(Math.hypot(sPlus.x, sPlus.y, sPlus.z - 1) < 1e-12, `Expected (0,0,+1), got (${sPlus.x},${sPlus.y},${sPlus.z})`);

  // Equilateral CW -> (0, 0, -1)
  const eqCW = [
    { m: 1, x: -0.5, y: 0, z: 0 },
    { m: 1, x: 0.5, y: 0, z: 0 },
    { m: 1, x: 0, y: -Math.sqrt(3) / 2, z: 0 },
  ];
  const sMinus = Engine.computeShapeSphere(eqCW);
  assert(Math.hypot(sMinus.x, sMinus.y, sMinus.z + 1) < 1e-12, `Expected (0,0,-1), got (${sMinus.x},${sMinus.y},${sMinus.z})`);

  // Collinear -> z = 0 and x^2 + y^2 = 1
  const col = [
    { m: 1, x: -2.3, y: -1.15, z: 0 },
    { m: 1, x: 0.4, y: 0.2, z: 0 },
    { m: 1, x: 3.1, y: 1.55, z: 0 },
  ];
  const sCol = Engine.computeShapeSphere(col);
  assert(Math.abs(sCol.z) < 1e-12, `Collinear should have z=0, got ${sCol.z}`);
  assert(Math.abs(sCol.x * sCol.x + sCol.y * sCol.y - 1) < 1e-12);

  // Random scalene triangle with unequal masses -> unit norm
  const rand = [
    { m: 1.7, x: -0.8, y: 1.3, z: 0 },
    { m: 0.6, x: 2.1, y: -0.4, z: 0 },
    { m: 2.4, x: 0.3, y: 0.9, z: 0 },
  ];
  const sRand = Engine.computeShapeSphere(rand);
  assert(Math.abs(sRand.x * sRand.x + sRand.y * sRand.y + sRand.z * sRand.z - 1) < 1e-12);
});

// 6. Syzygy detection on Figure-Eight produces repeating cyclic 1-2-3 word
test('Figure-Eight: Syzygy detection produces cyclic 3-symbol repeating sequence', () => {
  const p = presets.figure8;
  const bodies = Engine.cloneBodies(p.bodies);
  const opts = { mode: p.mode, alpha: p.alpha, integrator: 'yoshida4', softening: 0 };
  const dt = 0.002;
  const steps = Math.round(13.0 / dt); // ~2 full periods => ~12 syzygies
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

  assert(word.length >= 10, `Expected >= 10 syzygies in 2 periods, got ${word.length}: ${word.join('-')}`);
  // Check strict cyclic period-3 repetition: word[i] === word[i-3] and all 3 symbols distinct in each block of 3
  const block = new Set(word.slice(0, 3));
  assert.strictEqual(block.size, 3, `First 3 syzygies should visit all 3 bodies: ${word.slice(0, 6).join('-')}`);
  for (let i = 3; i < word.length; i++) {
    assert.strictEqual(word[i], word[i - 3], `Syzygy word not cyclic period-3 at index ${i}: ${word.join('-')}`);
  }
});

// 7. Roberts's alpha=2 Saari counterexample rhombus: I(t) === const while pairwise distances vary non-rigidly
test('Roberts alpha=2 Saari counterexample: I(t) stays constant (drift < 1e-5) while pairwise distances vary non-rigidly', () => {
  const p = presets.roberts_saari;
  const bodies = Engine.cloneBodies(p.bodies);
  const opts = { mode: 'powerlaw', alpha: 2.0, integrator: 'yoshida4', softening: 0 };
  const d0 = Engine.computeDiagnostics(bodies, opts);
  assert(Math.abs(d0.H) < 1e-12, `Roberts initial energy H should be 0, got ${d0.H}`);

  let maxIDrift = 0;
  let minR12 = Infinity;
  let maxR12 = 0;
  const dt = 0.002;
  for (let s = 0; s < 3000; s++) {
    Engine.step(bodies, dt, opts);
    const d = Engine.computeDiagnostics(bodies, opts);
    const iDrift = Math.abs(d.I - d0.I);
    if (iDrift > maxIDrift) maxIDrift = iDrift;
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
  assert(rVariation > 0.1, `Pairwise distance r12 should vary non-rigidly (>10%), got ${(rVariation * 100).toFixed(2)}%`);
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

// 9. Curved S^2 preset: bodies stay on unit sphere (||q_i|| = 1 to < 1e-8) and conserve H & Jz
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
        const normErr = Math.abs(Math.hypot(b.x, b.y, b.z) - 1);
        if (normErr > maxNormErr) maxNormErr = normErr;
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
  assert(d.T === 0, `Free-fall initial kinetic energy should be 0, got ${d.T}`);
  assert(Math.hypot(d.com.x, d.com.y, d.com.z) < 1e-12, 'COM should be at origin');
  assert(d.J === 0, 'Free-fall angular momentum should be 0');
  // Longest side should be between body 1 and body 2 (length = 1.5)
  const d12 = Math.hypot(bodies[0].x - bodies[1].x, bodies[0].y - bodies[1].y);
  const d13 = Math.hypot(bodies[0].x - bodies[2].x, bodies[0].y - bodies[2].y);
  const d23 = Math.hypot(bodies[1].x - bodies[2].x, bodies[1].y - bodies[2].y);
  assert(Math.abs(d12 - 1.5) < 1e-12, `Expected d12 = 1.5, got ${d12}`);
  assert(d13 <= d12 + 1e-12 && d23 <= d13 + 1e-12, `Expected d23 <= d13 <= d12, got ${d23}, ${d13}, ${d12}`);
});

console.log(`\nResults: ${passed} passed, ${failed} failed.`);
if (failed > 0) process.exit(1);
