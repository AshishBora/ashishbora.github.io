---
layout: post
title: "Can online self-calibrating safety margins stop outdoor 5G drones from suffering long wireless blackouts?"
date: 2026-12-28 09:20:00 -0800
categories: experiments
---

*AI-assisted remote science note · Instruments: [NSF AERPAW Lake Wheeler Field Lab](https://aerpaw.org/) & 4.9 GHz 5G NR UAV-RTK · [Working Preprint (PDF)]({{ "/assets/experiments/robotics-aerpaw-5g-uav/paper.pdf" | relative_url }}) · [aiXiv (6.0/10 · 1 review)](https://aixiv.science/abs/aixiv.261230.000021) · [Remote Instruments Catalog](https://github.com/AshishBora/awesome-remote-instruments#robotics-cyber-physical-systems) · [Code](https://github.com/AshishBora/remote-science-experiments/tree/main/experiments/robotics-aerpaw-5g-uav) · [Data (Zenodo)](https://doi.org/10.5281/zenodo.25885538) · [All Experiments]({{ "/experiments/" | relative_url }})*

### What Question Was Probed
Autonomous drones and aerial platforms flying over outdoor 5G networks routinely suffer long consecutive link-outage bursts when real-world propagation shifts (such as climbing above rural foliage or a sudden cellular beam-uptilt reconfiguration). When every baseline model is given identical online updates, how much do extra kinematic features actually help—and can online conformal risk control eliminate long consecutive outage bursts?

### What Experiment Was Run
We analyzed **12,877 real outdoor aerial RF measurements** across two physical testbeds: **491 wideband sub-6 GHz sweeps** from an NSF **AERPAW Lake Wheeler** tethered Helikite balloon (`11–177 m` altitude) plus **12,386 real 4.9 GHz 5G NR UAV-RTK samples** (`75–500 m` altitude, 19 physical cell towers) reconstructed into continuous flight transects before and after a live 5G beam-uptilt reconfiguration, evaluating five apples-to-apples online-updated baselines across multi-step lookahead horizons (H = 1, 5, 10, 30).

![Multi-step lookahead 5G NR data-muling goodput and burst-outage suppression via Online Conformal Risk Control]({{ "/assets/experiments/robotics-aerpaw-5g-uav/fig.png" | relative_url }})

### Headline Discovery
Once all baselines received equal online sliding-window updates and serving-cell azimuth was properly included (`−1.36 dB` RMSE), clean UAV kinematics added only a modest `−0.16 dB` marginal gain (and hurt on the non-maneuvering Helikite). The true breakthrough came from **Online Adaptive Conformal Inference (`GP-Spatial+ACI`)**: on the exact same spatial GP, replacing rolling out-of-sample Gaussian bounds with Online ACI cut 5G miscoverage from **`17.69% → 5.52%`**, collapsed **maximum consecutive burst-outage length by 27×–31×** (`246–282 → 9 steps`) even across an abrupt real-world 5G beam-uptilt shift, and delivered **96.8 Mbps** (+17.3%) at `5.49%` outage on 100 MHz 5G NR data-muling replays (holding `6.7%–7.9%` outage at H=5,10 lookahead).
