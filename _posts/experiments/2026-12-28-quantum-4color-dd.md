---
layout: post
title: "Can 4-color staggered pulses eliminate next-nearest-neighbor error leakage across 100 qubits for free?"
date: 2026-12-28 21:33:00 -0800
categories: experiments
---

*AI-assisted remote science note · Instruments: [IBM Quantum Open Plan](https://quantum.ibm.com/) (`ibm_fez` & `ibm_kingston`, 156-qubit Heron r2 chips) · [Working Preprint (PDF)]({{ "/assets/experiments/quantum-4color-dd/paper.pdf" | relative_url }}) · [aiXiv (7.0/10 · 1 review)](https://aixiv.science/abs/aixiv.261229.000016) · [Remote Instruments Catalog](https://github.com/AshishBora/awesome-remote-instruments#quantum-computing-quantum-hardware-real-qpus) · [Code](https://github.com/AshishBora/remote-science-experiments/tree/main/experiments/quantum-4color-dd) · [Data (Zenodo)](https://doi.org/10.5281/zenodo.25885483) · [All Experiments]({{ "/experiments/" | relative_url }})*

### What Question Was Probed
In our companion 100-qubit study, 2-coloring a superconducting quantum chip into a checkerboard of staggered error-suppression pulses crushed nearest-neighbor correlated errors—but left a subtle puzzle: qubits two hops apart (which shared the same color and flipped at the exact same instant) showed a rebound in correlated errors. Can a 4-color distance-2 pulse schedule eliminate *both* nearest-neighbor and next-nearest-neighbor correlations at once without adding a single extra gate?

### What Experiment Was Run
We executed **147,456 real quantum shots** (36 zero-SWAP 100-qubit circuits, 44 seconds of live QPU time) across both 156-qubit IBM Heron r2 chips (**`ibm_fez`** and **`ibm_kingston`**), directly comparing bare idle, synchronized XY4, 2-color staggered XY4, and our exact pairwise-orthogonal **4-Color Distance-2 Staggered XY4** schedule (duration-matched at 544 dt/round across all three decoupling arms, `97.9%` and `96.6%` conflict-free across all full-chip distance-2 pairs).

![4-Color Distance-2 Staggered XY4 vs. 2-Color and Sync XY4 across 100 qubits on ibm_fez and ibm_kingston]({{ "/assets/experiments/quantum-4color-dd/fig.png" | relative_url }})

### Headline Discovery
On both 100-qubit chips, 4-Color Staggered XY4 **eliminated the next-nearest-neighbor correlation rebound**—cutting C(2) by **−39.7% on `ibm_fez`** (p = 0.0012) and **−59.6% on `ibm_kingston`** (p = 7.8 × 10<sup>−7</sup>)—while preserving or further improving the **4.7×–5.4×** nearest-neighbor suppression and cutting excess burst clustering (ℱ-1) another **36.2%–45.7%** beyond 2-color (down to the bare-idle floor on `ibm_kingston`). A within-chip per-color diagnostic proved an exact Pareto law: Color 0 (which keeps uniform 4Δ pulse gaps) suffered **zero** single-qubit error penalty (`−0.55%` / `+0.06%`), while Colors 1–3 (which require wider 6Δ gaps) accounted for **100%** of the modest `+0.18%–+0.42%` marginal error trade-off.
