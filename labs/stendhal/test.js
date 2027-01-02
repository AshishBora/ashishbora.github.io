'use strict';

const assert = require('assert');
const {
  StendhalSim,
  PRESETS,
  TRAPPED_PRESETS,
  LEAPERS,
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
  diamondToXY,
  xyToDiamond,
  getLeaperMoves,
  runTrappedLeaper,
} = require('./engine.js');

let passed = 0;
let failed = 0;

function test(name, fn) {
  try {
    fn();
    console.log(`  ✓ ${name}`);
    passed++;
  } catch (err) {
    console.error(`  ✗ ${name}`);
    console.error('    ' + (err && err.stack ? err.stack : err));
    failed++;
  }
}

console.log('=== DOM-STENDHAL Engine Unit Tests ===\n');

// 1. Spiral coordinate bijection & exact OEIS indexing
test('Spiral indexing exact match for n = 0..10 and bijection for n = 0..5000', () => {
  const expected = [
    [0, 0], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0],
    [-1, -1], [0, -1], [1, -1], [2, -1], [2, 0],
  ];
  for (let n = 0; n < expected.length; n++) {
    assert.deepStrictEqual(spiralToXY(n), expected[n], `spiralToXY(${n})`);
    assert.strictEqual(xyToSpiral(expected[n][0], expected[n][1]), n, `xyToSpiral(${expected[n]})`);
  }
  for (let n = 0; n <= 5000; n++) {
    const [x, y] = spiralToXY(n);
    assert.strictEqual(xyToSpiral(x, y), n, `bijection failed at n=${n}`);
    assert.strictEqual(spiralToShell(n), Math.max(Math.abs(x), Math.abs(y)), `shell failed at n=${n}`);
  }
});

// 2. OEIS A308885 (1P Knight)
test('OEIS A308885 (1P Knight) exact first 20 terms', () => {
  const expected = [0,1,2,3,20,25,30,35,36,37,40,41,42,47,48,49,54,55,56,63];
  const sim = new StendhalSim({
    players: [{ name: 'Knight', a: 2, b: 1 }],
    enmity: [[true]],
  });
  sim.advanceToCells(100);
  const seq = sim.getSequence(0, 100, 20);
  assert.deepStrictEqual(seq, expected);
  assert.deepStrictEqual(sim.firstTerms[0].slice(0, 20), expected);
  const inv = sim.verifyInvariants();
  assert.strictEqual(inv.ok, true, '1P Knight invariant violated');
});

// 3. OEIS A392177 / A392178 / A392179 (2P Red & Black Knights)
test('OEIS A392177 (Black), A392178 (Red), A392179 (Empty) exact first 20 terms', () => {
  const expectedBlack = [0,2,5,9,11,15,20,21,30,31,36,40,42,47,48,50,56,61,65,67];
  const expectedRed   = [1,3,4,6,10,12,24,25,34,35,37,41,44,49,55,57,58,63,64,66];
  const expectedEmpty = [7,8,13,14,16,17,18,19,22,23,26,27,28,29,32,33,38,39,43,45];

  const sim = new StendhalSim({
    players: [
      { name: 'Black', a: 2, b: 1 },
      { name: 'Red',   a: 2, b: 1 },
    ],
    enmity: [
      [false, true],
      [true, false],
    ],
  });
  sim.advanceToCells(120);
  assert.deepStrictEqual(sim.getSequence(0, 120, 20), expectedBlack, 'A392177 Black mismatch');
  assert.deepStrictEqual(sim.getSequence(1, 120, 20), expectedRed,   'A392178 Red mismatch');
  assert.deepStrictEqual(sim.getSequence(-1, 120, 20), expectedEmpty, 'A392179 Empty mismatch');
  const inv = sim.verifyInvariants();
  assert.strictEqual(inv.ok, true, '2P Knight invariant violated');
});

// 4. 1P Vazir (1,0) exact checkerboard shell counts: c(0)=1, c(k)=4k for k>=1
test('1P Vazir (1,0) exact shell counts c(k) = 4k and period-1 detection', () => {
  const sim = new StendhalSim({
    players: [{ name: 'Vazir', a: 1, b: 0 }],
    enmity: [[true]],
  });
  sim.advanceToShell(30);
  const metrics = sim.getMetrics(30);
  assert.strictEqual(sim.shellCounts[0][0], 1);
  for (let k = 1; k <= 30; k++) {
    assert.strictEqual(sim.shellCounts[0][k], 4 * k, `Vazir shell ${k}`);
  }
  assert.ok(metrics.periodicity[0], 'Vazir periodicity should be detected');
  assert.strictEqual(metrics.periodicity[0].period, 1);
  assert.strictEqual(metrics.periodicity[0].delta, 4);
  assert.strictEqual(metrics.periodicity[0].exactDensity, 0.5);
  assert.strictEqual(sim.verifyInvariants().ok, true);
});

// 5. 1P Fers (1,1) exact quasi-polynomial shell counts: c(2m)=6*(2m), c(2m+1)=2*(2m+1), period 2, density 1/2
test('1P Fers (1,1) exact shell counts (period 2), invariant, and density 0.5', () => {
  const sim = new StendhalSim({
    players: [{ name: 'Fers', a: 1, b: 1 }],
    enmity: [[true]],
  });
  sim.advanceToShell(30);
  const metrics = sim.getMetrics(30);
  assert.strictEqual(sim.verifyInvariants().ok, true);
  assert.strictEqual(sim.shellCounts[0][0], 1);
  for (let k = 1; k <= 30; k++) {
    const expected = (k % 2 === 0) ? 6 * k : 2 * k;
    assert.strictEqual(sim.shellCounts[0][k], expected, `Fers shell ${k}`);
  }
  assert.ok(metrics.periodicity[0], 'Fers periodicity should be detected');
  assert.strictEqual(metrics.periodicity[0].period, 2);
  assert.strictEqual(metrics.periodicity[0].exactDensity, 0.5);
});

// 6. 1P Aspbad (2,2) exact quasi-polynomial shell counts (period 4) & density 1/2
test('1P Aspbad (2,2) exact shell counts (period 4), invariants, and density 0.5', () => {
  const sim = new StendhalSim({
    players: [{ name: 'Aspbad', a: 2, b: 2 }],
    enmity: [[true]],
  });
  sim.advanceToShell(36);
  const metrics = sim.getMetrics(36);
  assert.strictEqual(sim.verifyInvariants().ok, true);
  for (let k = 4; k <= 36; k++) {
    const r = k % 4;
    const expected = r === 0 ? 7 * k : (r === 2 ? k : (r === 1 ? 4 * k + 2 : 4 * k - 2));
    assert.strictEqual(sim.shellCounts[0][k], expected, `Aspbad shell ${k}`);
  }
  assert.ok(metrics.periodicity[0], 'Aspbad periodicity should be detected');
  assert.strictEqual(metrics.periodicity[0].period, 4);
  assert.strictEqual(metrics.periodicity[0].exactDensity, 0.5);
});

// 7. All 12 presets run cleanly and obey directed/heterogeneous enmity invariants
test('All 12 presets obey enmity invariants (including heterogeneous & directed cycle)', () => {
  for (const preset of PRESETS) {
    const sim = new StendhalSim({
      players: preset.players,
      enmity: preset.enmity,
    });
    sim.advanceToShell(25);
    const inv = sim.verifyInvariants(25);
    assert.strictEqual(
      inv.ok,
      true,
      `Preset "${preset.name}" violated invariant: ${JSON.stringify(inv.firstViolation)}`
    );
    const metrics = sim.getMetrics(25);
    assert.strictEqual(metrics.totalCells, cellsUpToShell(25));
    const sum = metrics.counts.reduce((a, b) => a + b, 0) + metrics.emptyCount;
    assert.strictEqual(sum, metrics.totalCells, `Preset "${preset.name}" cell count mismatch`);
  }
});

// 8. Verify directed enmity asymmetry specifically
test('3P Directed Enmity Cycle allows non-enemy overlaps while forbidding enemy attacks', () => {
  const preset = PRESETS.find(p => p.id === 'directed-cycle-3p');
  const sim = new StendhalSim({ players: preset.players, enmity: preset.enmity });
  sim.advanceToShell(30);
  const inv = sim.verifyInvariants(30);
  assert.strictEqual(inv.ok, true);
  // All 3 players should have placed pieces
  for (let i = 0; i < 3; i++) {
    assert.ok(sim.counts[i] > 0, `Player ${i} placed 0 pieces`);
  }
});

// 9. Performance benchmark: N = 200,000 cells
test('Performance benchmark: 2P Knights N = 200,000 cells finishes in < 1000 ms', () => {
  const t0 = performance.now();
  const sim = new StendhalSim({
    players: [
      { name: 'Black', a: 2, b: 1 },
      { name: 'Red',   a: 2, b: 1 },
    ],
    enmity: [
      [false, true],
      [true, false],
    ],
    initialRadius: 256,
  });
  sim.advanceToCells(200000);
  const elapsed = performance.now() - t0;
  console.log(`    [Benchmark] 2P Knights N=200,000 finalized in ${elapsed.toFixed(1)} ms (finalizedShell=${sim.getFinalizedShell()}, Black=${sim.counts[0]}, Red=${sim.counts[1]})`);
  assert.ok(sim.getFinalizedIndex() >= 200000);
  assert.ok(elapsed < 1000, `Expected < 1000 ms, got ${elapsed.toFixed(1)} ms`);
});

// 10. Performance benchmark: 1P Knight N = 200,000 cells
test('Performance benchmark: 1P Knight N = 200,000 cells finishes in < 1000 ms', () => {
  const t0 = performance.now();
  const sim = new StendhalSim({
    players: [{ name: 'Knight', a: 2, b: 1 }],
    enmity: [[true]],
    initialRadius: 256,
  });
  sim.advanceToCells(200000);
  const elapsed = performance.now() - t0;
  const metrics = sim.getMetrics();
  console.log(`    [Benchmark] 1P Knight N=200,000 finalized in ${elapsed.toFixed(1)} ms (shell=${metrics.shell}, density=${metrics.densities[0].toFixed(5)}, period=${metrics.periodicity[0] ? metrics.periodicity[0].period : 'none'})`);
  assert.ok(sim.getFinalizedIndex() >= 200000);
  assert.ok(elapsed < 1000, `Expected < 1000 ms, got ${elapsed.toFixed(1)} ms`);
});

// 11. Trapped Knight (OEIS A316667): traps at a(2016) = 2084 (2015 jumps, 2016 squares visited)
test('Trapped Knight (OEIS A316667) exact sequence & trap at square 2084 (2016 squares visited)', () => {
  const res = runTrappedLeaper(2, 1, 10000, 'square');
  assert.strictEqual(res.trapped, true, 'Knight must trap');
  assert.strictEqual(res.visitedCount, 2016, 'Expected 2016 squares visited (a(2016)=2084)');
  assert.strictEqual(res.steps, 2015, 'Expected 2015 jumps');
  assert.strictEqual(res.finalSquare, 2084, 'Expected final trap square 2084');
  assert.deepStrictEqual(res.finalXY, [10, 23], 'Expected final coords [10, 23]');
  assert.deepStrictEqual(
    res.seq.slice(0, 15),
    [1, 10, 3, 6, 9, 4, 7, 2, 5, 8, 11, 14, 29, 32, 15],
    'A316667 first 15 terms mismatch'
  );
  // Verify no duplicate squares visited
  assert.strictEqual(new Set(res.seq).size, res.seq.length, 'Visited squares must be unique');
});

// 12. Trapped Leaper: Vazir (1,0) escapes tracing 1, 2, 3, 4, ...
test('Trapped Leaper: Vazir (1,0) escapes along exact spiral 1, 2, 3, ...', () => {
  const res = runTrappedLeaper(1, 0, 1000, 'square');
  assert.strictEqual(res.trapped, false);
  assert.strictEqual(res.steps, 1000);
  assert.strictEqual(res.visitedCount, 1001);
  assert.deepStrictEqual(res.seq.slice(0, 10), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
});

// 13. Trapped Leaper: Fers (1,1) escapes along odd-numbered diagonal sublattice
test('Trapped Leaper: Fers (1,1) escapes without trapping', () => {
  const res = runTrappedLeaper(1, 1, 2000, 'square');
  assert.strictEqual(res.trapped, false);
  assert.strictEqual(res.steps, 2000);
  assert.deepStrictEqual(res.seq.slice(0, 8), [1, 3, 11, 9, 23, 7, 19, 5]);
});

// 14. Trapped Leaper: Skew leapers Camel (3,1), Zebra (3,2), Antelope (4,3)
test('Trapped Leaper: Camel (3,1), Zebra (3,2), and Antelope (4,3) trap at exact squares', () => {
  const camel = runTrappedLeaper(3, 1, 20000, 'square');
  assert.strictEqual(camel.trapped, true);
  assert.strictEqual(camel.visitedCount, 3723);
  assert.strictEqual(camel.finalSquare, 7081);

  const zebra = runTrappedLeaper(3, 2, 20000, 'square');
  assert.strictEqual(zebra.trapped, true);
  assert.strictEqual(zebra.visitedCount, 4634);
  assert.strictEqual(zebra.finalSquare, 4698);

  const antelope = runTrappedLeaper(4, 3, 20000, 'square');
  assert.strictEqual(antelope.trapped, true);
  assert.strictEqual(antelope.visitedCount, 1888);
  assert.strictEqual(antelope.finalSquare, 1164);
});

// 15. First-Quadrant Boustrophedon Spiral (OEIS A319290) bijection
test('First-Quadrant N^2 boustrophedon spiral bijection for n = 0..5000', () => {
  const expected = [
    [0, 0], [1, 0], [1, 1], [0, 1], [0, 2], [1, 2], [2, 2], [2, 1], [2, 0],
  ];
  for (let n = 0; n < expected.length; n++) {
    assert.deepStrictEqual(fqToXY(n), expected[n], `fqToXY(${n})`);
    assert.strictEqual(xyToFq(expected[n][0], expected[n][1]), n, `xyToFq(${expected[n]})`);
  }
  for (let n = 0; n <= 5000; n++) {
    const [x, y] = fqToXY(n);
    assert.ok(x >= 0 && y >= 0, `fqToXY(${n}) must be in N^2`);
    assert.strictEqual(xyToFq(x, y), n, `N^2 bijection failed at n=${n}`);
    assert.strictEqual(fqToShell(n), Math.max(x, y), `N^2 shell failed at n=${n}`);
  }
});

// 16. First-Quadrant 1P Knight (OEIS A392181, Paper 3): self-heals for k >= 10, exact density 1/2
test('First-Quadrant 1P Knight (A392181) self-heals for k >= 10 with exact box count and density 1/2', () => {
  const sim = new StendhalSim({
    players: [{ name: 'Knight', a: 2, b: 1 }],
    enmity: [[true]],
    lattice: 'n2',
    tolerance: 1,
  });
  sim.advanceToShell(30);
  // Check exact self-healing into even checkerboard for max(x,y) >= 10
  for (let x = 0; x <= 30; x++) {
    for (let y = 0; y <= 30; y++) {
      if (Math.max(x, y) >= 10) {
        const expected = ((x + y) % 2 === 0) ? 0 : -1;
        assert.strictEqual(sim.getCellXY(x, y), expected, `A392181 self-healing failed at (${x},${y})`);
      }
    }
  }
  const metrics = sim.getMetrics(30);
  // Exact formula from Paper 3: 2 * C_FQ(k) + 20 = (k+1)^2 + ((k+1) % 2)
  assert.strictEqual(2 * metrics.counts[0] + 20, 31 * 31 + (31 % 2));
  assert.ok(metrics.periodicity[0], 'A392181 periodicity should be detected');
  assert.strictEqual(metrics.periodicity[0].exactDensity, 0.5);
});

// 17. First-Quadrant Trapped Diagonal (a,a)-leapers (Paper 4): exact 6-step (odd a) & 8-step (even a) traps
test('First-Quadrant Trapped Diagonal (a,a)-leapers: N=6 (odd a) and N=8 (even a)', () => {
  for (const a of [1, 3, 5]) {
    const res = runTrappedLeaper(a, a, 1000, 'n2');
    assert.strictEqual(res.trapped, true, `odd diagonal (${a},${a}) must trap on N^2`);
    assert.strictEqual(res.steps, 6, `odd diagonal (${a},${a}) traps at step 6`);
    assert.deepStrictEqual(res.finalXY, [2 * a, 0]);
    assert.strictEqual(res.finalSquare, (2 * a + 1) * (2 * a + 1));
  }
  for (const a of [2, 4]) {
    const res = runTrappedLeaper(a, a, 1000, 'n2');
    assert.strictEqual(res.trapped, true, `even diagonal (${a},${a}) must trap on N^2`);
    assert.strictEqual(res.steps, 8, `even diagonal (${a},${a}) traps at step 8`);
    assert.deepStrictEqual(res.finalXY, [0, 4 * a]);
    assert.strictEqual(res.finalSquare, 16 * a * a + 1);
  }
});

// 18. First-Quadrant Trapped Knight (OEIS A393433, Paper 4): exact 52-jump trap on square 25 at (4,0)
test('First-Quadrant Trapped Knight (OEIS A393433) traps at step 52 on (4,0), square 25', () => {
  const res = runTrappedLeaper(2, 1, 10000, 'n2');
  assert.strictEqual(res.trapped, true);
  assert.strictEqual(res.steps, 52);
  assert.strictEqual(res.visitedCount, 53);
  assert.deepStrictEqual(res.finalXY, [4, 0]);
  assert.strictEqual(res.finalSquare, 25);
});

// 19. r-Tolerance Stendhal (Paper 5): Knight r=5 saturation, Z^2 Vazir r=2 domain wall, N^2 Knight r=2 parity-inverted self-healing
test('r-Tolerance Stendhal (Paper 5): r=5 saturation, Vazir r=2 domain wall, and N^2 Knight r=2 odd-bulk self-healing', () => {
  // Knight r=5 saturates to density 1 on both Z^2 and N^2
  for (const lattice of ['z2', 'n2']) {
    const sat = new StendhalSim({
      players: [{ name: 'Knight', a: 2, b: 1 }],
      enmity: [[true]],
      lattice,
      tolerance: 5,
    });
    sat.advanceToShell(20);
    const m = sat.getMetrics(20);
    assert.strictEqual(m.counts[0], m.totalCells, `Knight r=5 must saturate ${lattice}`);
    assert.strictEqual(m.densities[0], 1);
  }

  // Z^2 Vazir (1,0) at r=2: East quadrant x > |y| has odd parity, rest has even parity
  const vaz = new StendhalSim({
    players: [{ name: 'Vazir', a: 1, b: 0 }],
    enmity: [[true]],
    lattice: 'z2',
    tolerance: 2,
  });
  vaz.advanceToShell(20);
  for (let x = -20; x <= 20; x++) {
    for (let y = -20; y <= 20; y++) {
      const wantOcc = x > Math.abs(y) ? (((x + y) & 1) !== 0) : (((x + y) & 1) === 0);
      assert.strictEqual(vaz.getCellXY(x, y), wantOcc ? 0 : -1, `Z^2 Vazir r=2 mismatch at (${x},${y})`);
    }
  }

  // N^2 Knight (2,1) at r=2: self-heals for k >= 7 into ODD checkerboard, exact box count 2*B2(k) + ((k+1)%2) = (k+1)^2 + 8
  const k2 = new StendhalSim({
    players: [{ name: 'Knight', a: 2, b: 1 }],
    enmity: [[true]],
    lattice: 'n2',
    tolerance: 2,
  });
  k2.advanceToShell(25);
  for (let x = 0; x <= 25; x++) {
    for (let y = 0; y <= 25; y++) {
      if (Math.max(x, y) >= 7) {
        const expected = ((x + y) % 2 === 1) ? 0 : -1;
        assert.strictEqual(k2.getCellXY(x, y), expected, `N^2 Knight r=2 odd self-healing failed at (${x},${y})`);
      }
    }
  }
  const mk2 = k2.getMetrics(25);
  assert.strictEqual(2 * mk2.counts[0] + (26 % 2), 26 * 26 + 8);
});

test('Rectangular R_n and L1-Diamond spiral bijections match exact inverses', () => {
  for (const bar of [1, 2, 3, 10]) {
    for (let i = 0; i < 1500; i++) {
      const [x, y] = rectToXY(i, bar);
      assert.strictEqual(xyToRect(x, y, bar), i, `rect(${bar}) inverse failed at i=${i}`);
      if (bar === 1) {
        const [sx, sy] = spiralToXY(i);
        assert.strictEqual(x, sx);
        assert.strictEqual(y, sy);
      }
    }
  }
  for (let i = 0; i < 1500; i++) {
    const [x, y] = diamondToXY(i);
    assert.strictEqual(xyToDiamond(x, y), i, `diamond inverse failed at i=${i}`);
  }
});

test('Track 2A: R_2 anomaly (density 5/12) vs R_3 universal y≡0 (mod 3) crystal (density 1/3)', () => {
  const r2 = new StendhalSim({
    players: [{ name: 'Knight', a: 2, b: 1 }],
    enmity: [[true]],
    lattice: 'rect',
    barLength: 2,
  });
  r2.advanceToShell(30);
  const m2 = r2.getMetrics(30);
  assert.ok(m2.periodicity[0], 'R_2 periodicity should be detected');
  assert.ok(Math.abs(m2.periodicity[0].exactDensity - 5 / 12) < 1e-9, `R_2 exact density expected 5/12, got ${m2.periodicity[0].exactDensity}`);

  const r3 = new StendhalSim({
    players: [{ name: 'Knight', a: 2, b: 1 }],
    enmity: [[true]],
    lattice: 'rect',
    barLength: 3,
  });
  r3.advanceToShell(20);
  for (let y = -20; y <= 20; y++) {
    for (let x = -20; x <= 22; x++) {
      const want = (((y % 3) + 3) % 3 === 0) ? 0 : -1;
      assert.strictEqual(r3.getCellXY(x, y), want, `R_3 y≡0(mod 3) failed at (${x},${y})`);
    }
  }
});

test('Track 2A: 1-Knight seed at (-1,-1) unjams A308885 with zero defects to density 1/2', () => {
  const sim = new StendhalSim({
    players: [{ name: 'Knight', a: 2, b: 1 }],
    enmity: [[true]],
    lattice: 'z2',
    initialSeeds: [{ x: -1, y: -1, player: 0 }],
  });
  sim.advanceToShell(25);
  for (let x = -25; x <= 25; x++) {
    for (let y = -25; y <= 25; y++) {
      const want = (((x + y) & 1) === 0) ? 0 : -1;
      assert.strictEqual(sim.getCellXY(x, y), want, `(-1,-1) unjamming mismatch at (${x},${y})`);
    }
  }
  const m = sim.getMetrics(25);
  assert.ok(m.periodicity[0] && Math.abs(m.periodicity[0].exactDensity - 0.5) < 1e-9);
});

test('Track 2B: Trapped Knight on Rectangular R_4 traps cleanly', () => {
  const res = runTrappedLeaper(2, 1, 5000, 'rect', 4);
  assert.strictEqual(res.trapped, true);
  assert.ok(res.steps > 100 && res.steps < 5000);
});

test('Start Square n0: Trapped Knight basin coalescence (n0=3,5,7 -> 2740 steps, sq 3915) & Stendhal skip', () => {
  for (const n0 of [3, 5, 7]) {
    const res = runTrappedLeaper(2, 1, 10000, 'z2', 2, n0);
    assert.strictEqual(res.trapped, true);
    assert.strictEqual(res.steps, 2740, `n0=${n0} steps expected 2740`);
    assert.strictEqual(res.finalSquare, 3915, `n0=${n0} finalSquare expected 3915`);
  }
  const sim = new StendhalSim({
    players: [{ name: 'Knight', a: 2, b: 1 }],
    enmity: [[true]],
    lattice: 'z2',
    startSquare: 2,
  });
  sim.advanceToShell(15);
  assert.strictEqual(sim.getCellXY(0, 0), -1, 'Origin should be skipped when startSquare=2');
  assert.strictEqual(sim.getCellXY(1, 0), 0, 'Square 2 = (1,0) should be placed');
});

test('Turn-by-turn history tracks exact alternating army placements (placedTurn & turnX/Y/Player)', () => {
  const p2 = PRESETS.find(p => p.id === 'knights-2p');
  const sim = new StendhalSim({ players: p2.players, enmity: p2.enmity, lattice: 'z2' });
  sim.advanceToShell(6);
  assert.strictEqual(sim.turnX.length, sim.turn);
  assert.strictEqual(sim.turnPlayer.length, sim.turn);
  for (let t = 0; t < Math.min(20, sim.turn); t++) {
    assert.strictEqual(sim.turnPlayer[t], t % 2, `Turn ${t + 1} should belong to player ${t % 2}`);
    const x = sim.turnX[t], y = sim.turnY[t];
    const idx = (y + sim.radius) * sim.stride + (x + sim.radius);
    assert.strictEqual(sim.placedTurn[idx], t + 1);
  }
});

// 25. First-Quadrant Diagonal Boards (One-Way & Zigzag) bijectivity on 0 <= n < 500
test('Quad Diag (One-Way) & Quad Diag (Zigzag) coord <-> idx bijection on 0 <= n < 500', () => {
  const expOneWay = [
    [0, 0], [1, 0], [0, 1], [2, 0], [1, 1], [0, 2], [3, 0], [2, 1], [1, 2], [0, 3],
  ];
  const expZigzag = [
    [0, 0], [1, 0], [0, 1], [0, 2], [1, 1], [2, 0], [3, 0], [2, 1], [1, 2], [0, 3],
  ];
  for (let n = 0; n < expOneWay.length; n++) {
    assert.deepStrictEqual(diagOneWayToXY(n), expOneWay[n], `diagOneWayToXY(${n})`);
    assert.strictEqual(xyToDiagOneWay(expOneWay[n][0], expOneWay[n][1]), n, `xyToDiagOneWay(${expOneWay[n]})`);
    assert.deepStrictEqual(diagZigzagToXY(n), expZigzag[n], `diagZigzagToXY(${n})`);
    assert.strictEqual(xyToDiagZigzag(expZigzag[n][0], expZigzag[n][1]), n, `xyToDiagZigzag(${expZigzag[n]})`);
  }
  assert.strictEqual(xyToDiagOneWay(-1, 0), -1);
  assert.strictEqual(xyToDiagZigzag(0, -1), -1);

  for (let n = 0; n < 500; n++) {
    const [x1, y1] = diagOneWayToXY(n);
    assert.ok(x1 >= 0 && y1 >= 0, `diagOneWayToXY(${n}) must be in N^2`);
    assert.strictEqual(xyToDiagOneWay(x1, y1), n, `Quad Diag (One-Way) bijection failed at n=${n}`);
    assert.strictEqual(diagToShell(n), x1 + y1);

    const [x2, y2] = diagZigzagToXY(n);
    assert.ok(x2 >= 0 && y2 >= 0, `diagZigzagToXY(${n}) must be in N^2`);
    assert.strictEqual(xyToDiagZigzag(x2, y2), n, `Quad Diag (Zigzag) bijection failed at n=${n}`);
    assert.strictEqual(diagToShell(n), x2 + y2);
  }
});

// 26. Greedy Stendhal Knight (2,1) & r-tolerance on both diagonal boards
test('Greedy Stendhal Knight (2,1) r=1 (exact density 1/4) & r=2 (exact density 1/2) on both diagonal boards', () => {
  for (const lattice of ['quad_diag_oneway', 'quad_diag_zigzag']) {
    const sim1 = new StendhalSim({
      players: [{ name: 'Knight', a: 2, b: 1 }],
      enmity: [[true]],
      lattice,
      tolerance: 1,
    });
    sim1.advanceToShell(40);
    assert.strictEqual(sim1.verifyInvariants(40).ok, true, `${lattice} r=1 invariant violated`);
    const m1 = sim1.getMetrics(40);
    assert.strictEqual(m1.totalCells, diagCellsUpToShell(40));
    assert.ok(m1.periodicity[0], `${lattice} r=1 periodicity should be detected`);
    assert.strictEqual(m1.periodicity[0].period, 4);
    assert.ok(Math.abs(m1.periodicity[0].exactDensity - 0.25) < 1e-9, `${lattice} r=1 expected density 1/4`);

    const sim2 = new StendhalSim({
      players: [{ name: 'Knight', a: 2, b: 1 }],
      enmity: [[true]],
      lattice,
      tolerance: 2,
    });
    sim2.advanceToShell(40);
    const m2 = sim2.getMetrics(40);
    assert.ok(m2.periodicity[0], `${lattice} r=2 periodicity should be detected`);
    assert.ok(Math.abs(m2.periodicity[0].exactDensity - 0.5) < 1e-9, `${lattice} r=2 expected density 1/2`);
  }
});

// 27. Trapped Leaper Knight (2,1) on both diagonal boards
test('Trapped Knight (2,1) exact traps on Quad Diag (One-Way: step 2401, sq 1378) & Quad Diag (Zigzag: step 342, sq 276)', () => {
  const ow = runTrappedLeaper(2, 1, 25000, 'quad_diag_oneway');
  assert.strictEqual(ow.trapped, true, 'Quad Diag (One-Way) Knight must trap');
  assert.strictEqual(ow.steps, 2401);
  assert.strictEqual(ow.visitedCount, 2402);
  assert.strictEqual(ow.finalSquare, 1378);
  assert.deepStrictEqual(ow.finalXY, [0, 51]);
  assert.strictEqual(new Set(ow.seq).size, ow.seq.length, 'One-Way visited squares must be unique');

  const zz = runTrappedLeaper(2, 1, 25000, 'quad_diag_zigzag');
  assert.strictEqual(zz.trapped, true, 'Quad Diag (Zigzag) Knight must trap');
  assert.strictEqual(zz.steps, 342);
  assert.strictEqual(zz.visitedCount, 343);
  assert.strictEqual(zz.finalSquare, 276);
  assert.deepStrictEqual(zz.finalXY, [22, 0]);
  assert.strictEqual(new Set(zz.seq).size, zz.seq.length, 'Zigzag visited squares must be unique');
});

console.log(`\nResults: ${passed} passed, ${failed} failed.`);
if (failed > 0) process.exit(1);
