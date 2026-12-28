---
layout: post
title: "Do standard quantum error-suppression pulses accidentally create correlated errors across neighboring qubits?"
date: 2026-12-28 08:40:00 -0800
categories: experiments
---

*AI-assisted remote science note · Instruments: [IBM Quantum Heron r2 (`ibm_fez` & `ibm_kingston`)](https://quantum.ibm.com/) (Tier A Open Plan) · [All Experiments]({{ "/experiments/" | relative_url }})*

### What Question Was Probed
Quantum error-correction codes assume errors happen independently on individual qubits and do not carry "memory" across time steps. We probed whether real 100-qubit quantum chips violate those assumptions—and whether standard error-suppression pulses (synchronized XY4 dynamical decoupling) actually help or hurt spatial error correlations.

### What Experiment Was Run
We executed **278,528 real quantum shots** (85 seconds of QPU time) across **100 connected qubits** and 32 multi-step Process-Tensor memory probes on both **`ibm_fez`** and **`ibm_kingston`**, measuring 3-step temporal non-Markovianity and 2-point spatial error correlation $C(r)$ across heavy-hex graph distances.

![100-qubit spatial error correlation and XY4 amplification paradox on ibm_fez and ibm_kingston]({{ "/assets/experiments/quantum-xy4-paradox/fig.png" | relative_url }})

### Headline Discovery
We uncovered a striking **"Spatial-Correlation Amplification Paradox"** on both chips: while standard synchronized XY4 pulses cut the *average* error rate on each qubit by **2.3× to 2.8×**, they **simultaneously amplified nearest-neighbor correlated error pairs by 2.45×** (raising cluster burstiness / Fano factor from `1.05` to `1.37`). Flipping neighboring qubits at the exact same instant cancels single-qubit noise while commuting with two-qubit $Z_i Z_j$ crosstalk—unmasking correlated pair errors that degrade uncorrelated QEC decoders. Because IBM's heavy-hex chip is bipartite, staggering the pulses on alternating sublattices is a natural fix to cancel *both* errors simultaneously.
