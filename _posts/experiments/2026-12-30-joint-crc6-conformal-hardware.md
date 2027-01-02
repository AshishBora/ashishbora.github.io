---
layout: post
title: "Which self-calibrating safety algorithms actually survive real delays, clipping, and jamming across six physical hardware testbeds?"
date: 2026-12-30 22:05:00 -0800
categories: experiments
---

*AI-assisted cross-domain remote science note · Instruments: [KTH CloudGripper](https://cloudgripper.org/), [NSF AERPAW](https://aerpaw.org/), [FIT IoT-LAB](https://www.iot-lab.info/), [GOLEM](http://golem.fjfi.cvut.cz/) &amp; [FAIR-MAST](https://mastapp.site/), [Pierre Auger](https://www.auger.org/opendata), [NSF NHERI](https://www.designsafe-ci.org/), [IBM Quantum](https://quantum.ibm.com/) · [Working Preprint (PDF)]({{ "/assets/experiments/joint-crc6-conformal-hardware/paper.pdf" | relative_url }}) · [Remote Instruments Catalog](https://github.com/AshishBora/awesome-remote-instruments) · [aiXiv (6.0/10 · 1 review)](https://aixiv.science/abs/aixiv.270101.000002) · [Code](https://github.com/AshishBora/remote-science-experiments/tree/main/experiments/joint-crc6-conformal-hardware) · [Data (Zenodo)](https://doi.org/10.5281/zenodo.25886331) · [All Experiments]({{ "/experiments/" | relative_url }})*

### What Question Was Probed
Self-calibrating "Online Adaptive Conformal Inference" (ACI) guarantees long-run error control in theory, yet real physical hardware breaks three textbook assumptions at once: safety controllers must clip intervals to finite bounds, ground-truth labels arrive with multi-step delay <i>H</i>, and physical systems jump between quiet baselines, active events, and adversarial jamming. Which online conformal controller actually works best across real physical hardware with zero per-testbed tuning?

### What Experiment Was Run
Five domain leads united **73,046 real chronological observations across 11 hardware streams and 6 independent scientific testbeds** (KTH CloudGripper robots, NSF AERPAW 5G UAVs, FIT IoT-LAB 3-city wireless jamming + benign permanent shift, CTU GOLEM &amp; UKAEA FAIR-MAST tokamaks, Pierre Auger cosmic-ray showers, NSF NHERI TallWood shake table + Cat-5 Wall of Wind, and 100-qubit IBM Heron processors), proving an exact finite-sample clipped-and-delayed bound (Theorem 1) and benchmarking 7 conformal controllers under **one single frozen universal hyperparameter set** across delays <i>H</i> ∈ {1, 3, 10, 30}.

![Cross-testbed marginal calibration error and active-regime miscoverage across 8 physical hardware streams under identical frozen universal defaults]({{ "/assets/experiments/joint-crc6-conformal-hardware/fig.png" | relative_url }})

### Headline Discovery
Theorem 1 holds with **0/44 violations** across every hardware operating point and exposes boundary-clipping saturation (<i>K</i><sub>clip</sub>/<i>T</i>) as an essential diagnostic. No single controller dominates everywhere—revealing a clean empirical Pareto frontier: `AgACI` leads <i>H</i> = 1 sharpness, **`PID-ACI`** wins delayed marginal calibration (`1.04–2.97 pp` at <i>H</i> = 10, 30) at `3–4×` higher clipping, **`Contact-ACI`** wins delayed risk-adjusted sharpness, lowest clipping (`4.3%–8.8%`), and lowest burst clustering (<i>F</i> = 2.88–3.53), and **`Alarm-Latched ACI`** boosts label-free wireless jamming detection **`8.9×` (`5.2% → 46.4%`)** while automatically unlatching on a 100% benign permanent shift (`6.27%` FPR vs. `38.72%` for static `Split-CP`).
