---
layout: post
title: "Do standard quantum error-suppression pulses accidentally create correlated errors across neighboring qubits?"
date: 2026-12-28 08:40:00 -0800
categories: experiments
---

*AI-assisted remote science note · Instruments: [IBM Quantum Heron r2 (`ibm_fez` & `ibm_kingston`)](https://quantum.ibm.com/) (Tier A Open Plan) · [Working Preprint (PDF)]({{ "/assets/experiments/quantum-xy4-paradox/paper.pdf" | relative_url }}) · [All Experiments]({{ "/experiments/" | relative_url }})*

### What Question Was Probed
Quantum error-correction codes assume errors happen independently on individual qubits and do not carry "memory" across time steps. We probed whether real 100-qubit quantum chips violate those assumptions—whether standard error-suppression pulses (synchronized XY4 dynamical decoupling) help or hurt spatial error correlations, and whether a simple timing tweak can eliminate those correlations for free.

### What Experiment Was Run
We executed **393,216 real quantum shots** across **6 live jobs** (121 seconds of QPU time) on **100 connected qubits** and 32 multi-step Process-Tensor memory probes on both **`ibm_fez`** and **`ibm_kingston`**, comparing bare idle, standard synchronized XY4 pulses, and our **Bipartite Staggered-Sublattice XY4** schedule (which 2-colors the 100-qubit heavy-hex grid into 41 Sublattice-A and 59 Sublattice-B qubits and shifts Sublattice B's pulses by half a cycle, 248 ns, with **zero extra gates or circuit depth**).

![100-qubit Bipartite Staggered-Sublattice XY4 proof-of-fix on ibm_fez and ibm_kingston]({{ "/assets/experiments/quantum-xy4-paradox/fig.png" | relative_url }})

### Headline Discovery
First, we uncovered a striking **"Spatial-Correlation Amplification Paradox"** on both chips: while standard synchronized XY4 pulses cut the *average* error rate on each qubit by **2.3× to 2.8×**, they **simultaneously amplified nearest-neighbor correlated error pairs by 2.45×** (raising cluster burstiness from `1.05` to `1.37`) because simultaneous flips commute with two-qubit $Z_i Z_j$ crosstalk. Then we **proved the zero-overhead fix live on both 100-qubit chips**: staggering the pulses across alternating sublattices collapsed nearest-neighbor correlations by **4.48× (−77.7%) on `ibm_fez`** and **5.24× (−80.9%) on `ibm_kingston`** (even 40% below bare idle), cut excess burst clustering by **2.70×–3.24×** (nearly back to the independent-qubit ideal `1.00`), and **lowered total 100-qubit error an extra 16.6%–23.3% below standard XY4** (`2.91×–3.41×` total reduction vs. bare idle) with zero $T_1$ downside.
