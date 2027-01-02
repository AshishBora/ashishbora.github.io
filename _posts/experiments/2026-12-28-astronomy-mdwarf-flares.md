---
layout: post
title: "Do rapid stellar flares on small red stars cluster in chains—and how much do 2-minute exposures blur them out?"
date: 2026-12-28 10:00:00 -0800
categories: experiments
---

*AI-assisted remote science note · Instruments: [NASA TESS (20-s fast cadence)](https://mast.stsci.edu/) (4.18M cadences across 23 M-dwarfs) · [Working Preprint (PDF)]({{ "/assets/experiments/astronomy-mdwarf-flares/paper.pdf" | relative_url }}) · [aiXiv (6.0/10 · 1 review)](https://aixiv.science/abs/aixiv.261231.000003) · [Remote Instruments Catalog](https://github.com/AshishBora/awesome-remote-instruments#radio-optical-astronomy) · [Code](https://github.com/AshishBora/remote-science-experiments/tree/main/experiments/astronomy-mdwarf-flares) · [Data (Zenodo)](https://doi.org/10.5281/zenodo.25885199) · [All Experiments]({{ "/experiments/" | relative_url }})*

### What Question Was Probed
The James Webb Space Telescope (JWST) searches for atmospheres on rocky planets orbiting small red M-dwarf stars, where sudden stellar flares can contaminate infrared spectra. When we control properly for stellar mass, starspot rotation, and brightness completeness across 20-second space-telescope data, do M-dwarf flares genuinely cluster in sympathetic chains—and how severely do standard 2-minute exposures underestimate their peaks?

### What Experiment Was Run
We analyzed **4,178,326 real 20-second NASA TESS measurements** (41 fast-cadence sectors through late-2026 Sectors 99–109) across **23 M-dwarf stars** (19 JWST rocky-planet hosts + 4 active flare benchmarks, resolving **527 fast flares**), stratified strictly across the physical 0.35 <i>M</i><sub>☉</sub> convective boundary, testing **rotational-phase inhomogeneous Poisson vs. Hawkes self-exciting models** and running synthetic flare **injection-recovery completeness (<i>E</i><sub>min,90</sub>)** across all 22 stars.

![Injection-recovery energy completeness and calibrated flare frequency upper limits across 22 M-dwarf stars]({{ "/assets/experiments/astronomy-mdwarf-flares/fig.png" | relative_url }})

### Headline Discovery
Across the true fully-convective sample (<i>M</i><sub>*</sub> < 0.35 <i>M</i><sub>☉</sub>, 5 stars, 395 waiting times), flares show **zero sympathetic clustering** (pooled Weibull k = 1.133 ±0.045). On the young 22-Myr star **`AU Mic`** (0.50 <i>M</i><sub>☉</sub>), controlling for its 4.863-day spot rotation and sector rate jump via time-rescaling weakens residual Weibull clustering (k = 0.79 → 0.918 ±0.085, p=0.35), showing rotational modulation is a major confound—though a 1D Hawkes cascade (<i>τ</i>=3.5–5.4 h) still beats rotation alone (ΔBIC=+6.46). Confirming Howard & MacGregor (2022), **72%** of flares rise faster than 120 s (median 80 s), causing 2-minute exposures to smear peak amplitudes by **1.66× median (2.52× at 90th pct)**, and injection-recovery sets uniform energy-calibrated upper limits (R<sub>95</sub> = 0.036–0.159 d<sup>−1</sup> above <i>E</i><sub>min,90</sub> = 10<sup>31.05</sup>–10<sup>32.07</sup> erg) across quiescent JWST hosts.
