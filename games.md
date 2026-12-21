---
layout: page
title: Games
permalink: /games/
---

### [Sprouts](/games/sprouts/)

The classic topological paper-and-pencil game invented by John Horton Conway and Michael S. Paterson. Take turns drawing non-crossing curves between live spots and adding a new spot along each curve, with at most 3 lines per spot.

- **1-Player (vs AI)** and **2-Player** modes
- **2 to 6 starting spots**, **Normal** and **Misère** play rules
- Real-time crossing detection, exact planar region/game-over detection, undo, hint, and touch/pan/zoom support

**[Play Sprouts →](/games/sprouts/)**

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

- **Formal Verification (Lean 4):** [AshishBora/reduce-it-lean](https://github.com/AshishBora/reduce-it-lean) — 38 self-contained Lean 4 modules proving the core algebraic, topological, quantum, and combinatorial theorems (zero external dependencies, 0 `sorry`s, standard axioms only).

#### Research Preprints

1. **[Planarity and Genus Thresholds for Electrical Networks: Universal 5-Terminal Realizability and a Quantitative *K*<sub>*r*,*s*</sub>-Minor-Free Obstruction Theorem](/assets/reduce-it/electroid-planarity-threshold.pdf)** *(PDF, 35 pp. · [Hexagon 2612.04231](https://hexagonmath.org/2612.04231))*  
   Establishes the exact planarity threshold for electrical response matrices—showing universal planar realizability holds at 5 terminals via the octahedron *K*<sub>2,2,2</sub> but fails quantitatively at 6 terminals with the **exact sharp constant** *c*<sup>*</sup><sub>planar</sub> = *c*<sup>*</sup><sub>*K*<sub>3,3</sub></sub> = 1/2 (*c*<sup>*</sup><sub>geo</sub> = 1) via a Quantitative Hanani–Tutte Lemma—proves a universal *K*<sub>*r*,*s*</sub>-minor-free obstruction theorem, a sharp planar Θ(1/(*rs*)) vs. *K*<sub>*r*,*s*</sub>-free Θ(1) scaling dichotomy, an ℝP² covering-space lifting theorem (*m*² ≤ 4*S*<sub>*A*</sub>*S*<sub>*B*</sub> at *K*<sub>3,9</sub>), an exact ℤ₂ Hanani–Tutte dichotomy on ℝP², and 4 kernel-verified surface combinatorial maps.

2. **[Degree-Bounded Pauli-*Y* Reductions and the Ancilla Unlocking Number of Graph States](/assets/reduce-it/mod2-ydelta-ancilla.pdf)** *(PDF, 13 pp.)*  
   Characterizes degree-bounded local-complementation (mod-2 Y–Δ) reductions of graph states and proves sharp bounds on the ancilla unlocking number *u*(*G*): exact quadratic asymptotics on *K*<sub>*n*</sub> and *K*<sub>*m*,*m*</sub>, exact **Θ(*n*)** unlocking for planar and 3-connected maximal planar triangulations (*e* = 3*n* − 6) via Boundary-Isolated Block Packing (*u*(*G*) ≥ ⌈*k*/3⌉), non-triviality *u*(octa_chain(3)) ≤ 2 < 3, and exact *u* = 1 on the Dodecahedron, Icosahedron, and fullerenes up to *C*<sub>60</sub> / *C*<sub>100</sub>.

3. **[Complete Toroidal Y–Δ / Δ–Y Classification, Zero-Euler-Characteristic Obstructions, and 1-Apex Planar Thresholds](/assets/reduce-it/surface-apex-ydelta.pdf)** *(PDF, 22 pp.)*  
   Completely settles the toroidal Y–Δ / Δ–Y classification (closing Gitler–Sandoval-Angeles 2026): proves a toroidal graph is Y–Δ / Δ–Y reducible **if and only if** it avoids the 8 obstructions 𝒫<sub>7</sub> ∪ {*K*<sub>5,5</sub> − *M*} (no 9th toroidal forbidden minor exists), machine-verified by a formally proved Lean 4 certificate checker across all 160,762 live and 76,229 pruned states, alongside a Structural Chirality Theorem for *K*<sub>5,5</sub> − *M*, universal frozen collapse on 𝕋² and 𝕂², exact 1-apex planar thresholds (*d*<sup>*</sup><sub>frozen</sub> = 8 vs. *d*<sup>*</sup> = 4), and the *C*<sub>3</sub> □ *C*<sub>*q*</sub> dichotomy.

4. **[Structure of Δ–YY Equivalence Classes on 6-Regular Multigraphs and 6D φ³ Feynman Periods](/assets/reduce-it/feynman-delta-yy.pdf)** *(PDF, 26 pp.)*  
   Resolves open problems of Jeffries and Yeats on degree-preserving Δ–YY transformations: proves the exact finiteness dichotomy (*[2H]* finite ⇔ girth(*H*) ≥ 6), simple-graph reachability (bipartite with girth ≥ 6), Conjecture 4.8 for all cubic graphs of girth ≥ 6, essential 8-edge-connectivity invariance (ℰ<sub>8</sub>), strict (*|V|* < *n*/2) 3-connected and planar girth-4 counterexamples, exact sharpness of girth 6 for bipartiteness/vertex-count invariance (`2*Petersen ~ 2*H'_12`), and simple-graph non-uniqueness at *n* = 11.

5. **[Optimal Y–Δ Reduction Complexity: Minor-Monotonicity, Embedding-Free Lower Bounds, Treewidth Preservation, Lune Bounds, and Exact Bit-Complexity](/assets/reduce-it/ydelta-complexity-treewidth.pdf)** *(PDF, 25 pp.)*  
   Proves quantitative minor-monotonicity and exact greedy-SP optimality, exact pure-Y–Δ characterization (reducible ⇔ tw(*G*) ≤ 3), general leaf-free tw-preserving edge deletion for all *k* ≥ 3, unrestricted 2-sum superadditivity, exact wheels *L*(*W*<sub>*k*</sub>) = *k* − 2, universal upper bounds on *G*<sub>3×*k*</sub> and Prism<sub>*k*</sub>, an embedding-free Ω(*n*) lower bound on *k* × *k* grids, medial lune-potential Θ(√*m*) bounds, and Θ(*n*) exact integer bit-complexity via the Carroll–Speyer cube recurrence.
