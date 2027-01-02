---
layout: post
title: "Can we stop a quantum computer from losing information while measuring its qubits mid-calculation?"
date: 2026-12-28 08:20:00 -0800
categories: experiments
---

*AI-assisted remote science note · Instruments: [IBM Quantum Heron r2 (`ibm_fez` & `ibm_kingston`)](https://quantum.ibm.com/) (up to 54 qubits) · [Working Preprint (PDF)]({{ "/assets/experiments/quantum-ibm-mcm/paper.pdf" | relative_url }}) · [aiXiv (5.0/10 · 1 review)](https://aixiv.science/abs/aixiv.261230.000022) · [Remote Instruments Catalog](https://github.com/AshishBora/awesome-remote-instruments#quantum-computing-quantum-hardware-real-qpus) · [Code](https://github.com/AshishBora/remote-science-experiments/tree/main/experiments/quantum-ibm-mcm) · [Data (Zenodo)](https://doi.org/10.5281/zenodo.25885496) · [All Experiments]({{ "/experiments/" | relative_url }})*

### What Question Was Probed
Future error-corrected quantum computers must measure *some* qubits in the middle of a calculation without disturbing the *other* ("spectator") qubits still computing. We probed a finite-depth monitored U(1) charge-sharpening crossover on real superconducting chips (up to 54 qubits) to dissect why mid-circuit measurements leak charge and test what spectator dynamical decoupling actually fixes.

### What Experiment Was Run
Using the free IBM Quantum Open Plan, we ran **258 zero-SWAP circuits (264,192 real shots)** across **two 156-qubit IBM Heron r2 processors** (`ibm_fez` and `ibm_kingston`) in **82 seconds** of QPU time, running a 3-arm control ablation (bare mid-circuit measurement vs. silent 1.2 µs delay vs. spectator XY4 pulses) and benchmarking SVD-truncated MPS decoding up to N=54.

![Mid-circuit measurement 3-arm ablation and spectator XY4 dynamical decoupling across ibm_fez and ibm_kingston]({{ "/assets/experiments/quantum-ibm-mcm/fig.png" | relative_url }})

### Headline Discovery
Enabling mid-circuit measurements triggered an immediate **5× to 8× jump in charge leakage** across every size (`12–54` qubits): our 3-arm control proved **~75–80%** comes from passive spectator <i>T</i><sub>1</sub> decay during the readout barrier and **~20–25%** from active readout-pulse disturbance (MIST). Spectator XY4 pulses cut signed-mean charge bias by **21%–34%** (beating even silent delay) and improved exact Q-sector retention over bare MCM in all 6 conditions—while sitting slightly below silent delay on exact Q-sector retention in 5/6 conditions because XY4 symmetrizes unidirectional <i>T</i><sub>1</sub> decay into bidirectional Q ±1 depolarization. Per-bond MPS truncation error jumped **+59%** in the low-measurement regime at N=54 (`0.0396` vs. `0.0249`).
