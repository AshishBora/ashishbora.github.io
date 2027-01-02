---
layout: post
title: "How can we stop false 'magnetism' calls in ultra-sensitive muon-spin experiments across major beamline facilities?"
date: 2026-12-28 21:46:30 -0800
categories: experiments
---

*AI-assisted remote science note · Instruments: [PSI SµS](https://www.psi.ch/en/smus), [ISIS Muon & Neutron Source](https://www.isis.stfc.ac.uk/), [ESRF ID22](https://www.esrf.fr/), & [ANSTO OPAL Echidna](https://www.ansto.gov.au/) · [Working Preprint (PDF)]({{ "/assets/experiments/materials-musr-altermagnet/paper.pdf" | relative_url }}) · [aiXiv (6.0/10 · 1 review)](https://aixiv.science/abs/aixiv.261229.000023) · [Remote Instruments Catalog](https://github.com/AshishBora/awesome-remote-instruments#synchrotrons-neutron-sources-materials-chemistry) · [Code](https://github.com/AshishBora/remote-science-experiments/tree/main/experiments/materials-musr-altermagnet) · [Data (Zenodo)](https://doi.org/10.5281/zenodo.25885304) · [All Experiments]({{ "/experiments/" | relative_url }})*

### What Question Was Probed
Muon-spin rotation (µSR) is one of the world's most sensitive probes for subtle magnetism (like disputed "altermagnets" and quantum spin liquids), detecting internal fields 100× weaker than neutron diffraction. But fitting oscillatory cosine models to noisy muon decay curves can easily mistake slow dynamic spin fluctuations for static magnetic order. How do we eliminate false-positive magnetism calls while calibrating real multi-probe limits across muon, neutron, and synchrotron archives?

### What Experiment Was Run
We benchmarked a dispersion-calibrated Bayesian model-selection pipeline (ΔqBIC + physical underdamped coherence bound <i>Q</i><sub>coh</sub> ≥ 2.0 + two-component dynamic null) across **15 real raw µSR histograms** from **PSI SµS** and **ISIS** (strong-moment G-type AFM NaOsO<sub>3</sub> + 14 non-ordered quantum-spin-liquid and non-magnetic garnet controls, plus 400 winning-null parametric bootstraps), paired with <sup>23</sup>Na NMR, **22-temperature ISIS WISH neutron diffraction** on Mn<sub>3</sub>RhGe, **ESRF ID22** LaFeO<sub>3</sub>, and **ANSTO OPAL Echidna** neutron standards.

![Three-regime µSR model selection across PSI and ISIS beamlines separating ordered NaOsO3 from non-ordered controls]({{ "/assets/experiments/materials-musr-altermagnet/fig.png" | relative_url }})

### Headline Discovery
Naive unconstrained cosine fitting triggered **21.4% (3/14) false-positive static-order calls** on non-ordered controls; our constrained ΔqBIC pipeline cut false positives to **0/14 (0.0%)** on real histograms and **0/400 (0.0%)** on winning-null bootstraps while decisively detecting two muon stopping sites in ordered NaOsO<sub>3</sub> (`269.7 mT` and `173.7 mT`, <i>χ</i><sup>2</sup><sub><i>ν</i></sub> = 1.40, ΔqBIC = -147.8; strict critical-regime <i>T</i><sub>N</sub> = 410.08 K). On ISIS WISH Mn<sub>3</sub>RhGe, full pseudo-Voigt profile fitting removed thermal-shift subtraction artifacts (<i>T</i><sub>N</sub> = 195.25 K, counting-statistics limit <i>M</i><sub>res</sub>/<i>M</i><sub>0</sub> < 8.9%), quantitatively illustrating the quadratic I<sub>mag</sub> ∝ M^2 sensitivity gap between powder neutrons and linear-in-M µSR.
