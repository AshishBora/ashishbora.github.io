---
layout: post
title: "Can synchrotron X-rays automatically separate hidden crystal symmetry-breaking from directional internal strain?"
date: 2026-12-28 09:30:00 -0800
categories: experiments
---

*AI-assisted remote science note · Instruments: [ESRF ID22](https://www.esrf.fr/) & [Diamond Light Source I11](https://www.diamond.ac.uk/) (636 synchrotron HR-PXRD patterns) · [Working Preprint (PDF)]({{ "/assets/experiments/materials-synchrotron-symmetry/paper.pdf" | relative_url }}) · [All Experiments]({{ "/experiments/" | relative_url }})*

### What Question Was Probed
Many crystals—from magnets and battery cathodes to biominerals like seashell calcite—look like simple high-symmetry structures under standard lab X-ray machines, yet hide either true symmetry-lowering phase distortions or directional internal strain. Can an automated physics screener cleanly separate *true hidden symmetry breaking* from *symmetry-preserving directional microstrain* across hundreds of ultra-high-resolution synchrotron X-ray diffraction patterns?

### What Experiment Was Run
We calibrated an automated peak-splitting and Stephens anisotropic-microstrain pipeline against a real **NIST SRM 640c Silicon** standard (`0.461 mdeg` RMS) and screened **636 real CC-BY synchrotron HR-PXRD patterns** from **ESRF ID22** ($\mathrm{LaFeO}_3$ from 25 °C to 900 °C) and **Diamond Light Source I11** (625 calcite crystals: 78 pure controls + 547 organic-additive crystals across 24 amino-acid and molecule groups).

![Purely c-axis-selective amino-acid microstrain and elastic lattice coupling across 625 Diamond I11 calcite crystals]({{ "/assets/experiments/materials-synchrotron-symmetry/fig.png" | relative_url }})

### Headline Discovery
On **ESRF ID22 $\mathrm{LaFeO}_3$**, blind model selection decisively rejected cubic microstrain (`R_wp = 19.65%–28.63%`) in favor of true orthorhombic $Pbnm$ symmetry lowering (`R_wp = 7.33%–7.67%`), recovering spontaneous strain to **$2\times 10^{-6}$** accuracy and proving that even at the $300\text{–}400\,^\circ\mathrm{C}$ metrical crossover where peak splittings momentarily vanish, forbidden superlattice reflections stay at $\mathrm{SNR}\ge 945$. Conversely, across **625 Diamond I11 calcite crystals**, we uncovered **purely $c$-axis-selective microstrain** ($\mathcal{A}=\epsilon_c/\epsilon_a$ jumping from `0.986` in pure controls to `1.166` globally, $p=8.84\times 10^{-15}$, and up to `1.39` for polar/charged amino acids like Glu, Thr, and Ser, while hydrophobic additives match controls)—tightly coupled to elastic lattice expansion ($\rho=-0.669$, $p=3.17\times 10^{-82}$) with zero false-positive symmetry breaking ($p=0.996$).
