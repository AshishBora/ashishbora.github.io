---
layout: post
title: "How much of the 3D ribosome crowding seen inside frozen cells is real biology—and how much is a microscope illusion?"
date: 2026-12-28 21:38:00 -0800
categories: experiments
---

*AI-assisted remote science note · Instruments: [CZII CryoET Data Portal](https://cryoetdataportal.czscience.com/) (300 kV Titan Krios tomograms & `CryoETSim`) · [Working Preprint (PDF)]({{ "/assets/experiments/biology-cryoet-crowding/paper.pdf" | relative_url }}) · [All Experiments]({{ "/experiments/" | relative_url }})*

### What Question Was Probed
Cryo-electron tomography (cryo-ET) takes 3D snapshots of molecular machines like ribosomes packed inside frozen living cells, but the microscope can only tilt $\pm 60^\circ$—creating a "missing wedge" that stretches every molecule vertically like a football. When biologists measure 3D ribosome clustering and "polysome" pairs, how much is real cellular crowding versus missing-wedge distortion, tilted sample slices, or air–water interface flattening?

### What Experiment Was Run
We analyzed **229 distinct 3D cryo-ET tomograms (77,135 ribosomes)** from the open **CZII CryoET Data Portal** spanning 3 living species (*C. reinhardtii* algae, *S. cerevisiae* yeast, *M. mycoides* minimal bacteria), 3 real 300 kV Titan Krios *in vitro* protein phantoms, and simulated ground truth (`CryoETSim`), introducing a **plane-matched tilted-slab spatial null** that removes cryo-FIB sample tilt and decomposing 3D clustering along versus perpendicular to the electron beam ($g_\parallel$ vs. $g_\perp$).

![Missing-wedge anisotropy across 229 real cryo-ET tomograms and simulated ground truth]({{ "/assets/experiments/biology-cryoet-crowding/fig.png" | relative_url }})

### Headline Discovery
First, automated particle pickers split vertically stretched ribosomes into unphysical $<20\text{ nm}$ vertical doublets (**49%–84.5%** polar alignment vs. `30%` isotropic null). Second, after removing both doublets and tilted-lamella geometry (which accounted for ~36% of naive anisotropy), genuine **−4.7%** short-range polar suppression survives in native *C. reinhardtii* ($q_{\text{FDR}} = 9.4\times 10^{-4}$), while *in vitro* phantoms are **3–5× flatter locally** (`9.7–17.2 nm` vs. `35.3–49.8 nm` in cells)—proving their huge `58%–80%` anisotropy comes overwhelmingly from **2D air–water interface monolayer adsorption**, not just missing-wedge blur. Using the equatorial estimator $g_\perp$ recovers an unbiased cross-kingdom ribosome crowding hierarchy (*C. reinhardtii* `1.63` > *M. mycoides* `1.42` > *S. cerevisiae* `1.23`, $p = 2.25\times 10^{-8}$).
