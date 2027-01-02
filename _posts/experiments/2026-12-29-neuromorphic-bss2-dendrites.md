---
layout: post
title: "Do artificial 'dendrites' actually help analog brain chips compute better—or does transistor mismatch break them?"
date: 2026-12-29 02:40:00 -0800
categories: experiments
---

*AI-assisted remote science note · Instrument: [Heidelberg BrainScaleS-2](https://electronicvisions.github.io/hbp-sp9-guidebook/) (live physical 65 nm HICANN-X analog silicon `hxcube7fpga0chip57_1` via EBRAINS) · [Working Preprint (PDF)]({{ "/assets/experiments/neuromorphic-bss2-dendrites/paper.pdf" | relative_url }}) · [aiXiv (5.0/10 · 3 reviews)](https://aixiv.science/abs/aixiv.261229.000024) · [Remote Instruments Catalog](https://github.com/AshishBora/awesome-remote-instruments#neuromorphic-computing-brain-inspired-hardware) · [Code](https://github.com/AshishBora/remote-science-experiments/tree/main/experiments/neuromorphic-bss2-dendrites) · [Data (Zenodo)](https://doi.org/10.5281/zenodo.25885470) · [All Experiments]({{ "/experiments/" | relative_url }})*

### What Question Was Probed
Biological brain cells don't just add up inputs at a single point—they use branched "dendrites" that can fire sustained electrical plateaus to hold short-term memory. Analog neuromorphic chips like Heidelberg's BrainScaleS-2 let us wire real physical multi-compartment dendrites in 65 nm silicon. Under real microscopic transistor mismatch and parameter drift, do active dendritic plateaus actually outperform passive two-compartment circuits or standard point neurons when given the exact same silicon budget?

### What Experiment Was Run
Running live on physical Heidelberg **BrainScaleS-2** analog silicon (`hxcube7fpga0chip57_1`), we ran a strictly resource-matched benchmark across **384 physical analog neuron compartments** (`6` disjoint 64-compartment pools spanning both hemispheres × 2 live trials each, plus live MADC oscilloscope voltage traces and a matched-threshold `Point-64 (+35)` silicon control), comparing **Active 2-Compartment Plateaus**, **Passive 2-Compartment RC Diffusion**, and **Single-Compartment Point Neurons** across temporal memory delays (`10–110 µs` hw = `10–110 ms` bio), uncalibrated silicon, and parameter drift.

![Live BrainScaleS-2 MADC dendritic plateau traces and 192-pair population latch-up audit]({{ "/assets/experiments/neuromorphic-bss2-dendrites/fig.png" | relative_url }})

### Headline Discovery
First, scaling uniform-parameter active dendritic plateaus across **192 real physical pairs** exposed a dramatic mismatch failure: even though single-cell MADC oscilloscope traces showed a clean `+89.5 LSB` somatic plateau, population-wide transistor mismatch split active pairs into **`69.8%` silent** and **`5.2%` runaway latch-up** (`CV = 4.04` vs. `0.0%` runaway and `CV = 0.77` for passive pairs). Second, at `45 µs` hw (`45 ms` bio), **passive 2-compartment RC diffusion (`97.1%`)** beat baseline point neurons (`94.3%`, p=0.03125) and matched threshold-aligned point neurons (`95.7%`, p=0.2500) while using **half the synapses (256 vs. 512) and half the readout channels (32 vs. 64)**. Finally, under CapMem threshold drift, inter-compartment resistive attenuation caused **both** two-compartment designs to collapse (`27.1%` / `33.7%`) while threshold-matched point neurons stayed at **`84.9%`** (p=0.03125, 6/6 pools)—mapping the exact physical trade-off of analog dendrites on real silicon.
