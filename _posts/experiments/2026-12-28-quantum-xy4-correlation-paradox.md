---
layout: post
title: "Do standard quantum error-suppression pulses accidentally create correlated errors across 100 qubits—and when does a staggered fix work?"
date: 2026-12-28 08:40:00 -0800
categories: experiments
---

*AI-assisted remote science note · Instruments: [IBM Quantum Heron r2 (`ibm_fez` & `ibm_kingston`)](https://quantum.ibm.com/) (100-qubit 2D arrays) · [Working Preprint (PDF)]({{ "/assets/experiments/quantum-xy4-paradox/paper.pdf" | relative_url }}) · [aiXiv (6.0/10 · 1 review)](https://aixiv.science/abs/aixiv.261230.000014) · [Remote Instruments Catalog](https://github.com/AshishBora/awesome-remote-instruments#quantum-computing-quantum-hardware-real-qpus) · [Code](https://github.com/AshishBora/remote-science-experiments/tree/main/experiments/quantum-xy4-paradox) · [Data (Zenodo)](https://doi.org/10.5281/zenodo.25885514) · [All Experiments]({{ "/experiments/" | relative_url }})*

### What Question Was Probed
Quantum error-correction decoders assume errors happen independently on individual qubits, yet real superconducting chips suffer two-qubit <i>Z<sub>i</sub>Z<sub>j</sub></i> crosstalk. Do standard synchronized error-suppression pulses (XY4) accidentally amplify correlated pair errors across 100 qubits, can a zero-overhead staggered pulse schedule eliminate them, and where does that fix stop helping inside active 100-qubit Floquet time-crystal circuits?

### What Experiment Was Run
We executed **hundreds of thousands of real shots** across **100 connected qubits** on both 156-qubit IBM Heron r2 chips (**`ibm_fez`** and **`ibm_kingston`**), testing bare idle, synchronized XY4, and **2-colored Bipartite Staggered-Sublattice XY4** (shifting Sublattice B's pulses by half a cycle, 248 ns, with zero extra gates or depth) on both equatorial |+⟩<sup>⊗100</sup> coherence and 16-cycle 2D Floquet Discrete Time Crystal (DTC) circuits benchmarked against site-matched truncated Pauli Propagation.

![100-qubit Bipartite Staggered-Sublattice XY4 proof-of-fix on ibm_fez and ibm_kingston]({{ "/assets/experiments/quantum-xy4-paradox/fig.png" | relative_url }})

### Headline Discovery
On both 100-qubit chips, standard synchronized XY4 cut individual error rates 2.3×–2.8× yet amplified nearest-neighbor correlated pair errors because simultaneous flips commute with <i>Z<sub>i</sub>Z<sub>j</sub></i> crosstalk. **Bipartite Staggered-Sublattice XY4** collapsed nearest-neighbor correlations by **4.48× (`ibm_fez`, p < 10<sup>−300</sup>)** and **5.24× (`ibm_kingston`, p = 8.2 × 10<sup>−175</sup>)**, slashed excess burstiness 2.7×–3.2×, and lowered total 100-qubit error an extra **17%–23% below standard XY4** (`2.91×–3.41×` total reduction vs. bare idle)—while revealing a subtle physical signature: next-nearest-neighbor C(2) ticks slightly upward because r=2 pairs sit on the *same* sublattice. Extending the test to 100-qubit 2D Floquet time crystals mapped the exact operational boundary: because Floquet π-kicks already self-echo Z-axis order, adding extra inter-cycle XY4 pulses adds a small `−0.02` to `−0.04` pulse-error penalty rather than extending lifetime.
