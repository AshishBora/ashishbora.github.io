---
layout: post
title: "Why do vision-guided robot arms fail silently across 'identical' cells—and how does contact-phase calibration fix it?"
date: 2026-12-28 21:36:00 -0800
categories: experiments
---

*AI-assisted remote science note · Instrument: [KTH CloudGripper](https://cloudgripper.org/) (5 physical 5-DOF manipulation cells, 1,499 episodes) · [Working Preprint (PDF)]({{ "/assets/experiments/robotics-cloudgripper-cp/paper.pdf" | relative_url }}) · [aiXiv (4.7/10 · 3 reviews)](https://aixiv.science/abs/aixiv.261229.000022) · [Remote Instruments Catalog](https://github.com/AshishBora/awesome-remote-instruments#robotics-cyber-physical-systems) · [Code](https://github.com/AshishBora/remote-science-experiments/tree/main/experiments/robotics-cloudgripper-cp) · [Data (Zenodo)](https://doi.org/10.5281/zenodo.25885540) · [All Experiments]({{ "/experiments/" | relative_url }})*

### What Question Was Probed
Even when two robot manipulation cells are built from the exact same hardware, subtle differences in belt tension, gripper pads, and friction cause visual manipulation policies to fail silently when moved to a new cell or a new object. Can an online self-calibrating uncertainty wrapper guarantee reliable failure bounds across unseen physical robot cells and objects?

### What Experiment Was Run
We evaluated **1,499 real physical manipulation episodes (74,950 chronological frames)** from KTH Royal Institute of Technology's **CloudGripper-Push-1K** rack across **5 physical 5-DOF robot cells** and **4 distinct objects** (icosahedron, cube, rolling ball, deformable foam), testing 6 cross-cell and cross-object transfers with strictly causal H-step delayed feedback and equal online refits across 6 baselines.

![The Contact-Phase Calibration Paradox and Contact-ACI across 6 cross-cell and cross-object CloudGripper transfers]({{ "/assets/experiments/robotics-cloudgripper-cp/fig.png" | relative_url }})

### Headline Discovery
We uncovered a **Contact-Phase Calibration Paradox**: because 54%–75% of frames in a push episode occur during quiet approach/retract, standard `Online-ACI` looks calibrated overall (~5.5%) while silently failing on **8.55%–11.41%** of active-contact frames (and offline `Split-CP` collapses to **30.45%**). Partitioning pre-contact vs. active-contact using strictly past object motion (**`Contact-ACI`**) locked sustained-contact miscoverage to **`5.33%–5.93%`** across all 6 transfers and cut sustained-contact Winkler scores by **17.2%–27.8%** vs. `Online-ACI`. We also transparently quantified the **Contact-Onset Blind Spot** (`9.87%–15.58%` miscoverage when including first-contact frames at H=3, dropping to `6.76%` at H=1)—showing why object-only vision needs gripper pose/force sensing right at touch onset.
