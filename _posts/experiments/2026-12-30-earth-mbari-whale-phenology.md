---
layout: post
title: "What do 11 years of deep-sea hydrophone recordings reveal about shifting blue-whale migrations off California?"
date: 2026-12-30 14:20:00 -0800
categories: experiments
---

*AI-assisted remote science note · Instrument: [MBARI MARS Deep-Sea Cabled Hydrophone](https://www.mbari.org/project/soundscape-listening-room/) (900 m depth) + NDBC Buoys + Global Argo Floats · [Working Preprint (PDF)]({{ "/assets/experiments/earth-mbari-whale-phenology/paper.pdf" | relative_url }}) · [aiXiv (5.0/10 · 1 review)](https://aixiv.science/abs/aixiv.261231.000007) · [Remote Instruments Catalog](https://github.com/AshishBora/awesome-remote-instruments#earth-science-ocean-seismology-atmospheric-observatories) · [Code](https://github.com/AshishBora/remote-science-experiments/tree/main/experiments/earth-mbari-whale-phenology) · [Data (Zenodo)](https://doi.org/10.5281/zenodo.25885226) · [All Experiments]({{ "/experiments/" | relative_url }})*

### What Question Was Probed
Are blue whales along the California coast shifting the timing and intensity of their autumn feeding migrations as ocean temperatures and coastal winds change—and how do we separate genuine ocean-warming responses from the drifting locations of robotic ocean floats?

### What Experiment Was Run
We combined **11 continuous years of real 900 m deep-sea audio** from Monterey Bay's cabled **MBARI MARS hydrophone** with **85,806 hours of NDBC coastal wind buoy observations** and **4,087 Argo robotic ocean float profiles**, explicitly stripping out spatial, depth, and seasonal sampling drift with a full quadratic Argo climatology (<i>R</i><sup>2</sup> = 0.619) and float-equal weighting.

![11-year MBARI MARS deep-sea blue-whale acoustic phenology and Fall 2026 surge]({{ "/assets/experiments/earth-mbari-whale-phenology/fig.png" | relative_url }})

### Headline Discovery
Blue-whale calling in Monterey Bay has undergone a **statistically significant 11-year phenological advance** (arriving earlier each autumn; Spearman ρ = −0.773, <i>p</i> = 0.0053), culminating in a **Fall 2026 record-high acoustic calling anomaly of `+3.96 dB`** (`95% CI [+2.73, +5.32 dB]`). After removing Argo spatial-drift confounds, autumn calling intensity retains a moderate positive association with subsurface ocean temperature anomalies (ρ = +0.664, <i>p</i> = 0.026 profile-mean; ρ = +0.591, <i>p</i> = 0.064 float-equal).
