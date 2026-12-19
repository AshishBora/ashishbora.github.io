---
layout: page
title: Games
permalink: /games/
---

### [ReduceIt](/games/reduce-it/)

A planar graph reduction puzzle game inspired by electrical resistor networks. Reduce each undirected graph to zero vertices using Dead-end, Series, Wye-Delta, and Delta-Wye transformations.

- **100 solvable planar puzzles**
- Works on desktop and mobile (drag vertices, pan, zoom / pinch-to-zoom, undo, spread)
- Progress saved automatically in your browser

**[Play ReduceIt →](/games/reduce-it/)**

---

### Mathematical Theory & Formal Proofs (ReduceIt)

The moves in ReduceIt (Dead-end, Series, Parallel, Wye–Delta, and Delta–Wye) come from electrical network equivalence and graph-minor theory. Accompanying the game are five research preprints and a machine-checked Lean 4 formalization:

- **Formal Verification (Lean 4):** [AshishBora/reduce-it-lean](https://github.com/AshishBora/reduce-it-lean) — 28 self-contained Lean 4 modules proving the core algebraic, topological, quantum, and combinatorial theorems (zero external dependencies, 0 `sorry`s, standard axioms only).

#### Research Preprints

1. **[Planarity and Genus Thresholds for Electrical Networks: Universal 5-Terminal Realizability and a Quantitative *K*<sub>*r*,*s*</sub>-Minor-Free Obstruction Theorem](/assets/reduce-it/electroid-planarity-threshold.pdf)** *(PDF, 23 pp. · [Hexagon 2612.04231v1](https://hexagonmath.org/2612.04231v1))*  
   Establishes the exact planarity threshold for electrical response matrices—showing universal planar realizability holds at 5 terminals via the octahedron *K*<sub>2,2,2</sub> but fails quantitatively at 6 terminals (with sharpened upper bounds *c* ≤ 1 and *c* ≤ √2/2 ≈ 0.707 against an exact 1-crossing planar lower bound *c* ≥ 1/2)—and proves a universal *K*<sub>*r*,*s*</sub>-minor-free electrical obstruction theorem with constants independent of *r* and *s*.

2. **[Degree-Bounded Pauli-*Y* Reductions and the Ancilla Unlocking Number of Graph States](/assets/reduce-it/mod2-ydelta-ancilla.pdf)** *(PDF, 8 pp.)*  
   Characterizes degree-bounded local-complementation (mod-2 Y–Δ) reductions of graph states and proves sharp bounds on the minimum number of ancilla vertices needed to unlock stuck graphs.

3. **[Y–Δ / Δ–Y Obstructions on Zero-Euler-Characteristic Surfaces and 1-Apex Planar Graphs](/assets/reduce-it/surface-apex-ydelta.pdf)** *(PDF, 12 pp.)*  
   Analyzes Wye–Delta / Delta–Y reducibility beyond the plane, identifying structural obstructions on the torus, Klein bottle, and 1-apex planar graphs (including *d*<sup>*</sup><sub>frozen</sub> = 8 vs. *d*<sup>*</sup> = 4 and the *C*<sub>3</sub> □ *C*<sub>*q*</sub> dichotomy).

4. **[Structure of Δ–YY Equivalence Classes for 6-Regular Graphs and 6D φ³ Feynman Periods](/assets/reduce-it/feynman-delta-yy.pdf)** *(PDF, 13 pp.)*  
   Resolves two open problems of Jeffries and Yeats on degree-preserving Δ–YY transformations: characterizes exactly when doubled cubic graphs reach a simple 6-regular graph (bipartite with girth ≥ 6), proves Conjecture 4.8 for all cubic graphs of girth ≥ 7 via an independent-set bijection, and disproves simple-graph uniqueness sharply at *n* = 11.

5. **[Optimal Y–Δ Reduction Complexity: Minor-Monotonicity, Treewidth Asymmetry, Lune Lower Bounds, and Exact Cube-Recurrence Bit-Complexity](/assets/reduce-it/ydelta-complexity-treewidth.pdf)** *(PDF, 14 pp.)*  
   Proves quantitative minor-monotonicity and exact optimality of greedy series-parallel reduction, exact one-step treewidth asymmetry and treewidth-3 preservation, medial lune-potential Θ(√*m*) lower bounds on distance to the first SP move, and Θ(*n*) exact integer bit-complexity via the Carroll–Speyer cube recurrence.
