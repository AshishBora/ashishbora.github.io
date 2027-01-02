---
layout: post
title: "Do living human brain organoids truly self-organize near a critical tipping point—or is it an electrode artifact?"
date: 2026-12-28 09:40:00 -0800
categories: experiments
---

*AI-assisted remote science note · Instruments: [FinalSpark Neuroplatform](https://finalspark.com/) (8-ch Intan MEA) & [UCSC Braingeneers](https://braingeneers.gi.ucsc.edu/) (CMOS HD-MEA) · [Working Preprint (PDF)]({{ "/assets/experiments/biology-organoid-criticality/paper.pdf" | relative_url }}) · [aiXiv (7.0/10 · 1 review)](https://aixiv.science/abs/aixiv.261230.000013) · [Remote Instruments Catalog](https://github.com/AshishBora/awesome-remote-instruments#biology-structural-biology-microscopy-wetware-neuroscience) · [Code](https://github.com/AshishBora/remote-science-experiments/tree/main/experiments/biology-organoid-criticality) · [Data (Zenodo)](https://doi.org/10.5281/zenodo.25885214) · [All Experiments]({{ "/experiments/" | relative_url }})*

### What Question Was Probed
Lab-grown living human brain organoids fire spontaneous electrical bursts that some researchers interpret as operating near a computationally optimal "critical" tipping point (<i>σ</i> ≈ 1). But when you listen to 8 electrodes on a small array versus hundreds of spike-sorted neurons on a high-density CMOS chip, is apparent organoid criticality real biology—or just a measurement artifact of spatial subsampling and recording duration?

### What Experiment Was Run
We analyzed **58 real electrical recordings across 52 distinct living human brain organoids** from two radically different hardware platforms (**45 forebrain organoids** on 8-electrode **FinalSpark Neuroplatform** Intan arrays and **7 independent organoids** across 13 high-density CMOS recordings from **UCSC Braingeneers**), using radius-pooled 2–4–2 multi-unit emulation, 180-second duration-matched slicing, extended `4–1,000 ms` lag fits, circular-shift surrogates, and a 3-regime synthetic ground-truth benchmark.

![Cross-platform convergence to a universal reverberating regime across 52 living human brain organoids]({{ "/assets/experiments/biology-organoid-criticality/fig.png" | relative_url }})

### Headline Discovery
Subsampling high-density organoids down to 8 electrodes collapsed standard avalanche branching metrics by **−75% to −88%** (p=0.0156, 7/7 organoids). More strikingly, we caught a hidden flaw in the standard subsampling-invariant branching estimator (<i>m̂</i><sub>MR</sub>): it failed to separate real organoids from uncoupled circular-shift surrogates (`0.9903` vs. `0.9905`, p=0.586) because single-channel bursting mimics slow population memory. Decomposing population autocovariance into an exact **Cross-Channel Multistep Regression estimator (<i>m̂</i><sub>MR</sub><sup>cross</sup>)** fixed the confound cleanly (`<1%` subsampling error; separates true coupling `97.4%` / `62.6%` from surrogates `−2.9%` / `−0.8%`), and once recording duration was matched at 180 seconds, **both radically different hardware platforms converged to one statistically indistinguishable universal reverberating regime** (<i>m̂</i><sub>MR</sub><sup>cross</sup> = 0.9895 vs. `0.9849`, p = 0.282).
