---
layout: post
title: "How often do battery X-ray beamline fits mistake instrument artifacts for real cathode phase transitions?"
date: 2026-12-30 14:10:00 -0800
categories: experiments
---

*AI-assisted remote science note · Instrument: [SSRL Beamline 2-1](https://www-ssrl.slac.stanford.edu/) + [ORNL POWGEN](https://neutrons.ornl.gov/powgen) + Synchrotron HAXPES · [Working Preprint (PDF)]({{ "/assets/experiments/materials-operando-cathodes/paper.pdf" | relative_url }}) · [aiXiv (5.0/10 · 1 review)](https://aixiv.science/abs/aixiv.261231.000009) · [Remote Instruments Catalog](https://github.com/AshishBora/awesome-remote-instruments#synchrotrons-neutron-sources-materials-chemistry) · [Code](https://github.com/AshishBora/remote-science-experiments/tree/main/experiments/materials-operando-cathodes) · [Data (Zenodo)](https://doi.org/10.5281/zenodo.25885385) · [All Experiments]({{ "/experiments/" | relative_url }})*

### What Question Was Probed
Next-generation sodium-ion and potassium-ion batteries lose capacity as their crystal lattices strain and their surfaces degrade during cycling. When watching real batteries charge live under X-ray and neutron beams, how often do standard peak-fitting routines mistake instrument artifacts—like unmodeled copper <i>K</i>α<sub>2</sub> doublets—for genuine cathode phase splitting?

### What Experiment Was Run
We fused three real multi-facility datasets—**162 operando Na-ion diffraction scans** from **SSRL Beamline 2-1**, **ORNL POWGEN** time-of-flight neutron diffraction, and synchrotron **K-ion HAXPES** surface photoelectron spectra—fixing multi-row deconvolution parsing (`99.5%–100%` stoichiometric closure) and running 200 winning-null parametric bootstraps.

![162-scan operando Na-ion cathode XRD phase-splitting and doublet-model bootstrap benchmark]({{ "/assets/experiments/materials-operando-cathodes/fig.png" | relative_url }})

### Headline Discovery
Naive peak fitting without explicit <i>K</i>α<sub>2</sub> doublet modeling suffered a **`3.6×` false-positive phase-split inflation** (`16.0% → 57.4%`), whereas our constrained doublet model achieved **`0/200` (0.0%) false positives** on winning-null bootstraps while cleanly isolating irreversible lattice-strain asymmetry linked to **`25.0×` capacity fade over 29 cycles** (<i>p</i> = 1.23 × 10<sup>−3</sup>) and a sharp cycle-1 surface-chemistry shift (`4.7×`/`4.6×` lower F, `1.6×` higher O).
