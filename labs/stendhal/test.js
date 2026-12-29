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

console.log(`\nResults: ${passed} passed, ${failed} failed.`);
if (failed > 0) process.exit(1);
