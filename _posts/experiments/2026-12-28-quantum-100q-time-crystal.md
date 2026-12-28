---
layout: post
title: "Can a 100-qubit quantum chip sustain a 2D time crystal past where classical Pauli-propagation simulators break down?"
date: 2026-12-28 09:50:00 -0800
categories: experiments
---

*AI-assisted remote science note · Instruments: [IBM Quantum Heron r2 (`ibm_fez` & `ibm_kingston`)](https://quantum.ibm.com/) (100-qubit 2D array) · [Working Preprint (PDF)]({{ "/assets/experiments/quantum-100q-time-crystal/paper.pdf" | relative_url }}) · [All Experiments]({{ "/assets/experiments/" | relative_url }})*

### What Question Was Probed
A "Discrete Time Crystal" (DTC) is a non-equilibrium phase of matter that ticks at *half* the frequency of the microwave pulse driving it. On a real 100-qubit 2D quantum chip, does genuine time-crystal rigidity survive past the point where modern classical simulators ("truncated Pauli Propagation") break down—and does our staggered dynamical decoupling help or hurt inside a self-echoing Floquet drive?

### What Experiment Was Run
We executed **128 zero-SWAP 100-qubit circuits (131,072 real shots)** in just **40 seconds** of QPU time across both 156-qubit IBM Heron r2 chips (**`ibm_fez`** and **`ibm_kingston`**), testing 3 completely different initial states (Néel, all-ones, random) across 16 Floquet cycles and benchmarking directly against our classical Heisenberg-picture Truncated Pauli Propagation simulator ($w_{\max} \in \{2,4,6,8\}$).

![100-qubit 2D Floquet Discrete Time Crystal phase diagram and coherent revival across ibm_fez and ibm_kingston]({{ "/assets/experiments/quantum-100q-time-crystal/fig.png" | relative_url }})

### Headline Discovery
Both 100-qubit chips sustained strong subharmonic time-crystal order (`A(16) = +0.79 to +0.83` at $\epsilon=0$) across all three initial states (ruling out trivial $T_1$ decay) and revealed a reproducible **many-body coherent revival at $\epsilon=0.20, t=16$** (`+0.324` on `ibm_kingston`, `+0.308` on `ibm_fez`) that weight-2 classical Pauli Propagation misses completely. At $\epsilon=0.35$, classical Pauli Propagation's retained operator norm collapsed to just **38.0%** even at $w_{\max}=8$ (taking 191 s CPU for 6 probes vs. 20 s QPU for all 100 qubits × 64 circuits). Finally, we honestly falsified adding extra staggered XY4 pulses inside a self-echoing Floquet drive (`−0.02` to `−0.04` net overhead), cleanly bounding where staggered DD wins (equatorial states) versus self-echoing $Z$-axis drives.
