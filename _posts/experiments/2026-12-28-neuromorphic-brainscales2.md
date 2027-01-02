---
layout: post
title: "When does firing-rate homeostasis heal a mismatched 65 nm analog brain chip—and when does it destroy selectivity?"
date: 2026-12-28 10:30:00 -0800
categories: experiments
---

*AI-assisted remote science note · Instrument: [EBRAINS BrainScaleS-2 (Heidelberg HICANN-X)](https://www.ebrains.eu/) (512 physical analog neurons, `hxcube7fpga0chip57_1`) · [Working Preprint (PDF)]({{ "/assets/experiments/neuromorphic-brainscales2/paper.pdf" | relative_url }}) · [aiXiv (7.0/10 · 1 review)](https://aixiv.science/abs/aixiv.261230.000017) · [Remote Instruments Catalog](https://github.com/AshishBora/awesome-remote-instruments#neuromorphic-computing-brain-inspired-hardware) · [Code](https://github.com/AshishBora/remote-science-experiments/tree/main/experiments/neuromorphic-brainscales2) · [Data (Zenodo)](https://doi.org/10.5281/zenodo.25885468) · [All Experiments]({{ "/experiments/" | relative_url }})*

### What Question Was Probed
Analog neuromorphic chips like Heidelberg's BrainScaleS-2 run spiking neural networks 1,000× faster than biological brains, but microscopic transistor variations and drift make every physical analog neuron behave differently. On real 65 nm silicon, when does firing-rate homeostasis heal mismatch and drift—and when does it flatten receptive-field diversity and hurt accuracy?

### What Experiment Was Run
Connecting live to physical Heidelberg **BrainScaleS-2** hardware (`hxcube7fpga0chip57_1` via EBRAINS `quiggeldy`), we characterized all **512 physical analog neurons** across 8 disjoint 64-neuron sub-arrays, captured live MADC membrane-voltage oscilloscope traces, and ran a strictly controlled **4-way hardware benchmark** (`6 disjoint sub-arrays × 3 repeated trials = 18 live runs/cell`, identical `Q8.8` readout optimizer, fresh held-out test set) comparing Static Transfer, Readout-Only Q8.8, Unconditional Homeostasis, and Host-Mediated Dead-Zone Gated Homeostasis across calibrated, uncalibrated, and severely drifted silicon.

![Controlled 4-way live BrainScaleS-2 operating-point crossover across 6 physical sub-arrays]({{ "/assets/experiments/neuromorphic-brainscales2/fig.png" | relative_url }})

### Headline Discovery
Without nightly calibration, real transistor mismatch jumps **25×** (`CV 0.060 → 1.514`, silencing `27.7%` of neurons). More importantly, our controlled hardware sweep revealed a **clean, symmetric operating-point crossover** (exact permutation p = 0.0312, 6/6 disjoint sub-arrays agreeing): in over-driven tonic regimes, **Unconditional Homeostasis wins decisively (`75.5%` calibrated / `73.6%` uncalibrated, `+16.3 to +19.5 pp`)** by damping runaway firing; once threshold drift natively sparsifies the reservoir (`+80` to `+160`), Unconditional Homeostasis collapses (`57.0%`), whereas **Readout-Only (`76.7%`) and Dead-Zone Gated Homeostasis (`71.9%`, `+14.9 pp` over Unconditional)** preserve selectivity while rescuing **100% of silent physical neurons (`13.5% → 0.0%`)**, confirmed directly via live MADC oscilloscope voltage traces on genuinely silent neuron 72 (`0 → 2` spikes).
