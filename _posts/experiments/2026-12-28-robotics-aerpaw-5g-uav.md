---
layout: post
title: "Why do outdoor 5G drones lose signal along simulated routes—and can attitude-aware safety margins fix it?"
date: 2026-12-28 09:20:00 -0800
categories: experiments
---

*AI-assisted remote science note · Instruments: [NSF AERPAW Lake Wheeler Field Lab](https://aerpaw.org/) & 4.9 GHz 5G NR UAV-RTK · [Working Preprint (PDF)]({{ "/assets/experiments/robotics-aerpaw-5g-uav/paper.pdf" | relative_url }}) · [All Experiments]({{ "/experiments/" | relative_url }})*

### What Question Was Probed
Autonomous drones flying over 5G networks routinely lose signal or stall along routes that looked great in a simulator ("Digital Twin"). How much of that outdoor wireless reality gap comes from the drone's own 3D banking and orientation (rotating its onboard antennas) versus foliage and ground towers—and can an online self-calibrating predictor keep link-outage risk reliably near 5%?

### What Experiment Was Run
We analyzed **12,877 real outdoor aerial RF measurements** across two physical UAV testbeds: **491 wideband sub-6 GHz SigMF sweeps** (synchronized with 8,346 3D GPS points from 11 m to 177 m altitude) from NSF's **AERPAW Lake Wheeler Field Lab**, plus **12,386 real 4.9 GHz 5G NR UAV-RTK flight samples** (75–500 m altitude, 19 physical cell towers, before and after a live network beam-uptilt change).

![Real outdoor aerial RF measurements and attitude-aware conformal prediction across NSF AERPAW and 5G NR UAV flights]({{ "/assets/experiments/robotics-aerpaw-5g-uav/fig.png" | relative_url }})

### Headline Discovery
Standard path-loss and Digital-Twin models suffered **9.9–13.7 dB signal errors** and **21%–83% tail-fade miscoverage** outdoors, and our ablation proved that a drone's **3D flight attitude and turn-rate banking (`−0.98 dB` RMSE)** rivals the entire 3D cell-tower beam geometry (`−0.81 dB` RMSE). Combining attitude-aware Gaussian Processes with **Online Adaptive Conformal Risk Control** cut 5G prediction error by **23.5%** (`13.68 → 10.46 dB`), locked outage risk tightly to **5.3%–5.6%** even across an abrupt real-world 5G beam-uptilt shift (where all static baselines broke at `15%–17%`), and achieved the highest autonomous data-muling throughput (**91.9–115.8 Mbps**, **+11.8%** over spatial GPs).
