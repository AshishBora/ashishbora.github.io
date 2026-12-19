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

The moves in ReduceIt (Dead-end, Series, Parallel, Wye–Delta, and Delta–Wye) come from electrical network equivalence and graph-minor theory. Accompanying the game are three research preprints and a machine-checked Lean 4 formalization:

- **Formal Verification (Lean 4):** [AshishBora/reduce-it-lean](https://github.com/AshishBora/reduce-it-lean) — self-contained Lean 4 proofs of the core algebraic, topological, and combinatorial theorems (zero external dependencies, 0 `sorry`s, standard axioms only).

#### Research Preprints

1. **[Planarity and Genus Thresholds for Electrical Networks: Universal 5-Terminal Realizability and a Quantitative *K*<sub>*r*,*s*</sub>-Minor-Free Obstruction Theorem](/assets/reduce-it/electroid-planarity-threshold.pdf)** *(PDF, 16 pp.)*  
   Establishes the exact planarity threshold for electrical response matrices—showing universal planar realizability holds at 5 terminals via the octahedron *K*<sub>2,2,2</sub> but fails quantitatively at 6 terminals—and proves a universal *K*<sub>*r*,*s*</sub>-minor-free electrical obstruction theorem with constants independent of *r* and *s*.

2. **[Degree-Bounded Pauli-*Y* Reductions and the Ancilla Unlocking Number of Graph States](/assets/reduce-it/mod2-ydelta-ancilla.pdf)** *(PDF, 8 pp.)*  
   Characterizes degree-bounded local-complementation (mod-2 Y–Δ) reductions of graph states and proves sharp bounds on the minimum number of ancilla vertices needed to unlock stuck graphs.

3. **[Y–Δ / Δ–Y Obstructions on Zero-Euler-Characteristic Surfaces and 1-Apex Planar Graphs](/assets/reduce-it/surface-apex-ydelta.pdf)** *(PDF, 12 pp.)*  
   Analyzes Wye–Delta / Delta–Wye reducibility beyond the plane, identifying structural obstructions on the torus, Klein bottle, and 1-apex planar graphs.
