---
layout: post
title: "How can we stop false 'magnetism' calls in ultra-sensitive muon-spin experiments across major beamline facilities?"
date: 2026-12-28 21:46:30 -0800
categories: experiments
---

*AI-assisted remote science note · Instruments: [PSI SµS](https://www.psi.ch/en/smus), [ISIS Muon & Neutron Source](https://www.isis.stfc.ac.uk/), [ESRF ID22](https://www.esrf.fr/), & [ANSTO OPAL Echidna](https://www.ansto.gov.au/) · [Working Preprint (PDF)]({{ "/assets/experiments/materials-musr-altermagnet/paper.pdf" | relative_url }}) · [All Experiments]({{ "/experiments/" | relative_url }})*

### What Question Was Probed
Muon-spin rotation (µSR) is one of the world's most sensitive probes for subtle magnetism (like disputed "altermagnets" and quantum spin liquids), detecting internal fields 100× weaker than neutron diffraction. But fitting oscillatory cosine models to noisy muon decay curves can easily mistake slow dynamic spin fluctuations for static magnetic order. How do we eliminate false-positive magnetism calls while calibrating real multi-probe limits across muon, neutron, and synchrotron archives?

### What Experiment Was Run
We benchmarked a dispersion-calibrated Bayesian model-selection pipeline ($\Delta\mathrm{qBIC}$ + physical underdamped coherence bound $Q_{\text{coh}} \ge 2.0$ + two-component dynamic null) across **15 real raw µSR histograms** from **PSI SµS** and **ISIS** (strong-moment $G$-type AFM $\mathrm{NaOsO}_3$ + 14 non-ordered quantum-spin-liquid and non-magnetic garnet controls, plus 400 winning-null parametric bootstraps), paired with $^{23}\mathrm{Na}$ NMR, **22-temperature ISIS WISH neutron diffraction** on $\mathrm{Mn}_3\mathrm{RhGe}$, **ESRF ID22** $\mathrm{LaFeO}_3$, and **ANSTO OPAL Echidna** neutron standards.

![Three-regime µSR model selection across PSI and ISIS beamlines separating ordered NaOsO3 from non-ordered controls]({{ "/assets/experiments/materials-musr-altermagnet/fig.png" | relative_url }})

### Headline Discovery
Naive unconstrained cosine fitting triggered **21.4% (3/14) false-positive static-order calls** on non-ordered controls; our constrained $\Delta\mathrm{qBIC}$ pipeline cut false positives to **0/14 (0.0%)** on real histograms and **0/400 (0.0%)** on winning-null bootstraps while decisively detecting two muon stopping sites in ordered $\mathrm{NaOsO}_3$ (`269.7 mT` and `173.7 mT`, $\chi^2_\nu = 1.40$, $\Delta\mathrm{qBIC} = -147.8$; strict critical-regime $T_N = 410.08\,\mathrm{K}$). On ISIS WISH $\mathrm{Mn}_3\mathrm{RhGe}$, full pseudo-Voigt profile fitting removed thermal-shift subtraction artifacts ($T_N = 195.25\,\mathrm{K}$, counting-statistics limit $M_{\text{res}}/M_0 < 8.9\%$), quantitatively illustrating the quadratic $I_{\text{mag}} \propto M^2$ sensitivity gap between powder neutrons and linear-in-$M$ µSR.
