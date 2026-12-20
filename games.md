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

- **Formal Verification (Lean 4):** [AshishBora/reduce-it-lean](https://github.com/AshishBora/reduce-it-lean) — 32 self-contained Lean 4 modules proving the core algebraic, topological, quantum, and combinatorial theorems (zero external dependencies, 0 `sorry`s, standard axioms only).

#### Research Preprints

1. **[Planarity and Genus Thresholds for Electrical Networks: Universal 5-Terminal Realizability and a Quantitative *K*<sub>*r*,*s*</sub>-Minor-Free Obstruction Theorem](/assets/reduce-it/electroid-planarity-threshold.pdf)** *(PDF, 28 pp. · [Hexagon 2612.04231v1](https://hexagonmath.org/2612.04231v1))*  
   Establishes the exact planarity threshold for electrical response matrices—showing universal planar realizability holds at 5 terminals via the octahedron *K*<sub>2,2,2</sub> but fails quantitatively at 6 terminals with the **exact sharp constant** *c*<sup>*</sup><sub>planar</sub> = *c*<sup>*</sup><sub>*K*<sub>3,3</sub></sub> = 1/2 (*c*<sup>*</sup><sub>geo</sub> = 1) via a Quantitative Hanani–Tutte Lemma matching the 1-crossing planar *K*<sub>3,3</sub> lower bound—and proves a universal *K*<sub>*r*,*s*</sub>-minor-free electrical obstruction theorem with constants independent of *r* and *s*.

2. **[Degree-Bounded Pauli-*Y* Reductions and the Ancilla Unlocking Number of Graph States](/assets/reduce-it/mod2-ydelta-ancilla.pdf)** *(PDF, 8 pp.)*  
   Characterizes degree-bounded local-complementation (mod-2 Y–Δ) reductions of graph states and proves sharp bounds on the minimum number of ancilla vertices needed to unlock stuck graphs.

3. **[Y–Δ / Δ–Y Obstructions on Zero-Euler-Characteristic Surfaces and 1-Apex Planar Graphs](/assets/reduce-it/surface-apex-ydelta.pdf)** *(PDF, 15 pp.)*  
   Analyzes Wye–Delta / Delta–Y reducibility beyond the plane, proving complete representativity-2 toroidal completeness (26-state automaton closure, settling the rep ≤ 2 regime of Gitler–Sandoval-Angeles 2026), universal frozen quadrangulation collapse on the torus and Klein bottle, exact 1-apex planar thresholds (*d*<sup>*</sup><sub>frozen</sub> = 8 vs. *d*<sup>*</sup> = 4), and the *C*<sub>3</sub> □ *C*<sub>*q*</sub> dichotomy.

4. **[Structure of Δ–YY Equivalence Classes for 6-Regular Graphs and 6D φ³ Feynman Periods](/assets/reduce-it/feynman-delta-yy.pdf)** *(PDF, 18 pp.)*  
   Resolves open problems of Jeffries and Yeats on degree-preserving Δ–YY transformations: proves the exact finiteness dichotomy (*[2H]* finite ⇔ girth(*H*) ≥ 6), characterizes simple-graph reachability (bipartite with girth ≥ 6), proves Conjecture 4.8 for all cubic graphs of girth ≥ 6 via weighted girth and signed-graph balance, disproves unrestricted Conjecture 4.8 sharply in girth 3 (*n* = 10) and girth 4 (*n* = 12), and disproves simple-graph uniqueness at *n* = 11.

5. **[Optimal Y–Δ Reduction Complexity: Minor-Monotonicity, Treewidth Asymmetry, Lune Lower Bounds, and Exact Cube-Recurrence Bit-Complexity](/assets/reduce-it/ydelta-complexity-treewidth.pdf)** *(PDF, 20 pp.)*  
   Proves quantitative minor-monotonicity and exact optimality of greedy series-parallel reduction, exact pure-Y–Δ characterization (reducible ⇔ tw(*G*) ≤ 3), unrestricted 2-sum superadditivity, exact unrestricted wheel complexity *L*(*W*<sub>*k*</sub>) = *k* − 2, an embedding-free Ω(*n*) lower bound on *k* × *k* grids, minor-closedness of tw-preserving classes, medial lune-potential Θ(√*m*) bounds, and Θ(*n*) exact integer bit-complexity via the Carroll–Speyer cube recurrence.
