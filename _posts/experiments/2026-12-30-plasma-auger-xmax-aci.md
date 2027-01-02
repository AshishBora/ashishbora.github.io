---
layout: post
title: "Can 24/7 ground water-tank arrays predict ultra-high-energy cosmic-ray composition with self-calibrating error bars?"
date: 2026-12-30 14:15:00 -0800
categories: experiments
---

*AI-assisted remote science note · Instrument: [Pierre Auger Observatory Open Data](https://opendata.auger.org/) (Release 3 hybrid surface &amp; fluorescence detectors, 81,155 showers) · [Working Preprint (PDF)]({{ "/assets/experiments/plasma-auger-xmax-aci/paper.pdf" | relative_url }}) · [aiXiv (6.0/10 · 1 review)](https://aixiv.science/abs/aixiv.261231.000008) · [Remote Instruments Catalog](https://github.com/AshishBora/awesome-remote-instruments#plasma-physics-fusion-nuclear-particle-high-power-lasers) · [Code](https://github.com/AshishBora/remote-science-experiments/tree/main/experiments/plasma-auger-xmax-aci) · [Data (Zenodo)](https://doi.org/10.5281/zenodo.25885472) · [All Experiments]({{ "/experiments/" | relative_url }})*

### What Question Was Probed
When ultra-high-energy cosmic rays strike Earth's atmosphere, fluorescence telescopes directly measure their shower depth (<i>X</i><sub>max</sub>, which tells protons apart from iron nuclei) but only operate on dark moonless nights (~15% duty cycle), whereas ground water-tank arrays run 24/7. Can ground-array wavefront geometry predict <i>X</i><sub>max</sub> while guaranteeing calibrated uncertainty bounds across years of changing weather?

### What Experiment Was Run
Using **81,155 real ultra-high-energy cosmic-ray showers** from **Pierre Auger Release 3** paired with 5-minute atmospheric telemetry, we ran strictly forward-chaining (zero future leakage) reconstructions combining surface-detector wavefront curvature and lateral-distribution features with Rolling Online Adaptive Conformal Inference (ACI), alongside an explicit station-count ablation above the `2.5 EeV` hybrid boundary and solar/anti-sidereal exposure nulls.

![Pierre Auger forward-chaining Xmax feature ablation and Rolling Online ACI coverage stability]({{ "/assets/experiments/plasma-auger-xmax-aci/fig.png" | relative_url }})

### Headline Discovery
Adding physically grounded surface-detector curvature and lateral-distribution features boosted <i>X</i><sub>max</sub> reconstruction <i>R</i><sup>2</sup> by **`+64%`** over baseline energy/zenith models, while **Rolling Online ACI locked empirical uncertainty coverage within `0.25–0.71 pp`** of target across multi-year atmospheric drift—validated against clean solar and anti-sidereal exposure nulls (<i>p</i> = 0.92 and <i>p</i> = 0.56).
