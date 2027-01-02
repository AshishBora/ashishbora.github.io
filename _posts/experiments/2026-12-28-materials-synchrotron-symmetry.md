---
layout: post
title: "Can synchrotron X-rays automatically separate hidden crystal symmetry-breaking from directional internal strain?"
date: 2026-12-28 09:30:00 -0800
categories: experiments
---

*AI-assisted remote science note · Instruments: [ESRF ID22](https://www.esrf.fr/) & [Diamond Light Source I11](https://www.diamond.ac.uk/) (636 synchrotron HR-PXRD patterns) · [Working Preprint (PDF)]({{ "/assets/experiments/materials-synchrotron-symmetry/paper.pdf" | relative_url }}) · [aiXiv (6.0/10 · 1 review)](https://aixiv.science/abs/aixiv.261230.000016) · [Remote Instruments Catalog](https://github.com/AshishBora/awesome-remote-instruments#synchrotrons-neutron-sources-materials-chemistry) · [Code](https://github.com/AshishBora/remote-science-experiments/tree/main/experiments/materials-synchrotron-symmetry) · [Data (Zenodo)](https://doi.org/10.5281/zenodo.25885444) · [All Experiments]({{ "/experiments/" | relative_url }})*

### What Question Was Probed
Many crystals—from magnets and battery cathodes to biominerals like seashell calcite—look like simple high-symmetry structures under lab X-ray machines, yet hide either true symmetry-lowering phase distortions or directional internal strain. Why do naive statistical model selectors fail on ultra-high-resolution synchrotron X-ray data, and can a calibrated physics screener cleanly separate *true hidden symmetry breaking* from *symmetry-preserving directional microstrain*?

### What Experiment Was Run
We calibrated an **asymmetric split pseudo-Voigt** axial-divergence and **dispersion-calibrated quasi-BIC (ΔqBIC)** screener against a real **NIST SRM 640c Silicon** standard (`0.395 mdeg` RMS) and screened **636 real CC-BY synchrotron HR-PXRD patterns** from **ESRF ID22** (LaFeO<sub>3</sub> across all 11 temperatures from 25 °C to 900 °C) and **Diamond Light Source I11** (625 calcite crystals: 78 pure controls + 547 organic-additive crystals across 24 amino-acid/molecule groups, including a strict vaterite-free sensitivity check on N=219 crystals).

![Purely c-axis-selective amino-acid microstrain and cluster-robust elastic coupling across 625 Diamond I11 calcite crystals]({{ "/assets/experiments/materials-synchrotron-symmetry/fig.png" | relative_url }})

### Headline Discovery
Standard symmetric-profile Poisson BIC falsely flagged **53.8% (42/78)** of pure trigonal calcite controls as monoclinic; adding axial-divergence asymmetry, multiplicity-constrained doublets, and dispersion-calibrated ΔqBIC slashed pure-control false positives to **1.28% (1/78)** while preserving **100% blind detection** of orthorhombic Pbnm symmetry breaking across all 11 ESRF ID22 LaFeO<sub>3</sub> temperatures (median strain error `0.46×10⁻⁴`, superlattice SNR≥ 598 even across the `300 °C` metrical crossover). Across the 625 Diamond I11 calcite crystals (and strictly confirmed on 219 vaterite-free crystals, p=1.0 × 10<sup>−7</sup>), **15/24 additives** survive BH-FDR (q<0.01) for purely c-axis-selective microstrain (led by Glu `1.40`, Thr `1.37`, Ser `1.34`), obeying a cluster-robust per-mole-ratio elastic susceptibility law.
