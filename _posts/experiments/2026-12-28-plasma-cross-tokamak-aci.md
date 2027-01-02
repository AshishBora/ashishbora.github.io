---
layout: post
title: "Can AI disruption safety guarantees survive jumping between two completely different fusion reactors?"
date: 2026-12-28 21:39:00 -0800
categories: experiments
---

*AI-assisted remote science note · Instruments: [UKAEA FAIR-MAST](https://mastapp.site/) Spherical Tokamak & [CTU Prague GOLEM Tokamak](http://golem.fjfi.cvut.cz/) · [Working Preprint (PDF)]({{ "/assets/experiments/plasma-cross-tokamak-aci/paper.pdf" | relative_url }}) · [aiXiv (5.0/10 · 2 reviews)](https://aixiv.science/abs/aixiv.261229.000019) · [Remote Instruments Catalog](https://github.com/AshishBora/awesome-remote-instruments#plasma-physics-fusion-nuclear-particle-high-power-lasers) · [Code](https://github.com/AshishBora/remote-science-experiments/tree/main/experiments/plasma-cross-tokamak-aci) · [Data (Zenodo)](https://doi.org/10.5281/zenodo.25885474) · [All Experiments]({{ "/experiments/" | relative_url }})*

### What Question Was Probed
Future fusion power plants like ITER and SPARC cannot afford to crash hundreds of times just to train a disruption-warning AI. Can dimensionless physics features and self-adjusting safety margins ("Online Conformal Inference") transfer across *entirely different tokamaks* spanning nearly 100× in plasma current?

### What Experiment Was Run
We combined **2,790 multi-year discharges** plus **120 streamed raw plasma-current Zarr waveforms** across 5 campaigns (`M5–M9`) from the UK's mega-amp spherical tokamak (**UKAEA FAIR-MAST**) with **383 1-MHz discharges** from Prague's small circular **GOLEM** tokamak—spanning **93× in plasma current and 73× in cross-sectional area**—strictly purging any post-flat-top target leakage and testing both multi-year forward-chaining and zero-shot leave-one-tokamak-out transfer.

![Cross-tokamak ITPA current-quench scaling and zero-shot Online ACI transfer between GOLEM and UKAEA MAST]({{ "/assets/experiments/plasma-cross-tokamak-aci/fig.png" | relative_url }})

### Headline Discovery
Across **2,529 unseen future MAST discharges**, strictly pre-termination dimensionless MHD invariants beat raw dimensional sensors by **+5.34 pp AUROC** (`0.726 → 0.779`, p < 5 × 10<sup>−4</sup>), and Rolling-Window Online ACI tracked every safety coverage target (`80%–95%`) within **0.07–0.42 pp** (where static conformal bands collapsed by 6–16 pp). Across machines, we reproduced MAST's fast spherical-tokamak disruption tail (`2.50 ms/m²`, `81.7%` above the ITPA `1.8 ms/m²` bound vs. `34–40 ms/m²` for controlled/Ohmic decays) and proved that using truly aspect-ratio-invariant `log10(q_edge)` cuts cross-tokamak extrapolation error by **74×** (`88.8 → 1.20 decades`), allowing Online ACI to recover **87.5%–90.1%** coverage zero-shot across two completely different reactors.
