---
layout: post
title: "Can physics features and online self-calibration keep fusion reactor predictions reliable as the reactor walls drift?"
date: 2026-12-28 08:30:00 -0800
categories: experiments
---

*AI-assisted remote science note · Instrument: [GOLEM Tokamak (CTU Prague)](http://golem.fjfi.cvut.cz/) (1,541 real discharges across 25 campaigns) · [Working Preprint (PDF)]({{ "/assets/experiments/plasma-golem/paper.pdf" | relative_url }}) · [aiXiv (6.0/10 · 1 review)](https://aixiv.science/abs/aixiv.261230.000019) · [Remote Instruments Catalog](https://github.com/AshishBora/awesome-remote-instruments#plasma-physics-fusion-nuclear-particle-high-power-lasers) · [Code](https://github.com/AshishBora/remote-science-experiments/tree/main/experiments/plasma-golem) · [Data (Zenodo)](https://doi.org/10.5281/zenodo.25885179) · [All Experiments]({{ "/experiments/" | relative_url }})*

### What Question Was Probed
Inside a fusion tokamak, unmeasured week-to-week wall-conditioning drift causes machine-learning disruption and runaway-electron predictors to lose accuracy and safety coverage on future campaigns. Separating hydrogen, deuterium, and helium plasmas cleanly across 1,541 real discharges, how do magnetic fluctuations, fuel mass, and operating controls govern runaway electrons—and how can strictly causal predictors stay calibrated across unseen future campaigns?

### What Experiment Was Run
We harvested **1,541 consecutive real physical discharges** spanning 57 dates and three gases (H<sub>2</sub>, D<sub>2</sub>, He) from the remotely accessible **GOLEM Tokamak** at CTU Prague, combining control-matched multi-gas runaway-electron analysis (`n = 473` simultaneous 1 MHz X-ray and Rogowski discharges) with a strictly **forward-chaining chronological benchmark** across **20 unseen future H<sub>2</sub> campaigns** (`n = 757`) using only the first 2 milliseconds of each plasma pulse.

![Forward-chaining disruption forecasting and rolling-window Online ACI coverage across 1,541 GOLEM discharges]({{ "/assets/experiments/plasma-golem/fig.png" | relative_url }})

### Headline Discovery
After cleanly separating short-pulse Helium discharges and controlling for working-gas pressure and drive voltages, axisymmetric magnetic fluctuations retain a significant residual anti-correlation with runaway X-rays (partial Spearman <i>ρ</i> = -0.157, p = 1.84 × 10<sup>−3</sup>), while control-matched D<sub>2</sub>/H<sub>2</sub> isotope ratios narrow to a modest `1.17×`. On strictly future H<sub>2</sub> campaigns, adding (B<sub>t</sub>, p<sub>WG</sub>) lifted premature-disruption AUROC from `0.824 → 0.978` (with physics features slashing worst-case shift RMSE from `24.74 → 6.44 ms`), while **Rolling-Window (W=60) Online Adaptive Conformal Inference (ACI)** prevented static coverage collapse (`75.6%–78.3%`) and tracked every nominal safety target within **0.5–2.0 pp** (`93.0%` at 95%, `88.8%` at 90%, `84.3%` at 85%, `79.5%` at 80%).
