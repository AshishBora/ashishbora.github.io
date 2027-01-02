---
layout: post
title: "Can public GPS-locked shortwave radios across both hemispheres act as a phased-array camera for Earth's upper atmosphere?"
date: 2026-12-28 09:00:00 -0800
categories: experiments
---

*AI-assisted remote science note · Instruments: [KiwiSDR Global Network](http://rx.kiwisdr.com/) (23 de-clustered NH + SH sites, 1.67 GB raw IQ) & [GIRO Digisondes](https://giro.uml.edu/) · [Working Preprint (PDF)]({{ "/assets/experiments/space-es-mstid/paper.pdf" | relative_url }}) · [aiXiv (5.0/10 · 1 review)](https://aixiv.science/abs/aixiv.261231.000002) · [Code](https://github.com/AshishBora/remote-science-experiments/tree/main/experiments/space-es-mstid) · [Data (Zenodo)](https://doi.org/10.5281/zenodo.25885765) · [All Experiments]({{ "/assets/experiments/" | relative_url }})*

### What Question Was Probed
Earth's upper atmosphere constantly ripples with winter gravity waves (MSTIDs) in one hemisphere and thin summer metallic-ion sheets ("Sporadic-E") in the other. Can a zero-cost, GPS-locked grid of volunteer public shortwave receivers (KiwiSDRs) suppress spatial aliasing and separate winter F-region wave trains from summer Sporadic-E reflection in real time?

### What Experiment Was Run
On the same day (2026-12-28), we ran two pre-flight vetted live GPS-locked KiwiSDR phased-array captures (strictly 1 channel per host, **1.67 GB total raw IQ**): a **Northern-Hemisphere winter array** (10 strictly independent de-clustered US sites on WWV 10 MHz) and a **Southern-Hemisphere summer array** (13 strictly independent de-clustered AU/NZ sites on RNZ 15.72 MHz paired with live Australian GIRO Digisondes confirming `foEs = 4.15–4.80 MHz`, 94.4% blanketing), using multi-segment Welch beamforming, <i>f</i><sup>−1.5</sup> frequency-normalized <i>S</i><sub>4</sub>, and high-resolution (0.05 Hz) baseband IQ diagnostics.

![De-clustered bi-hemispheric controls, frequency-normalized scintillation, and 0.05 Hz baseband IQ beat diagnostics]({{ "/assets/experiments/space-es-mstid/fig.png" | relative_url }})

### Headline Discovery
Tightening station spacing from `540 km` to `66–76 km` cut 2D array sidelobes by **44%** (`PSLR` `0.04 → 2.35–2.59 dB`), resolving a westward winter gravity-wave mode (`152.6 m/s`, p=0.028). Normalizing 15.72 MHz <i>S</i><sub>4</sub> for <i>f</i><sup>−1.5</sup> Rytov scaling **reversed the raw scintillation sign** (`0.470` SH summer vs. `0.362` NH winter, p=0.0014), while oblique SH Es paths stayed cleaner in single-mode splitting (`0.074` vs. `0.175`, p=0.0085). High-resolution baseband IQ spectrograms over steep-incidence New Zealand skip-zone paths (`182–378 km`, N=5 independent sites) ruled out zero-Doppler groundwave or AM sidebands, proving drifting dual-skywave multipath (`split 0.745` vs. `0.175`, kurtosis `−1.47` vs. `+1.30`, p=6.7 × 10<sup>−4</sup>).
