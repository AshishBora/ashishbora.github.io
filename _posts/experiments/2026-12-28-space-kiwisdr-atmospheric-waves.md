---
layout: post
title: "Can a continent-wide network of public shortwave radios act as a camera for invisible atmospheric waves?"
date: 2026-12-28 09:00:00 -0800
categories: experiments
---

*AI-assisted remote science note · Instrument: [KiwiSDR Global Network](http://rx.kiwisdr.com/) (Tier A) · [Working Preprint (PDF)]({{ "/assets/experiments/space-es-mstid/paper.pdf" | relative_url }}) · [All Experiments]({{ "/experiments/" | relative_url }})*

### What Question Was Probed
Earth's upper atmosphere constantly ripples with invisible acoustic-gravity waves (MSTIDs) and drifting metallic-ion patches (Sporadic-$E$) that distort GPS and radio communications. Can a zero-cost regional grid of volunteer GPS-locked shortwave receivers act as a giant 2D phased-array camera to track the speed, direction, and dispersion of these waves?

### What Experiment Was Run
Building on a dual-frequency (5 & 10 MHz) continental pilot that resolved altitude-separated wave trains and vertical coupling, we executed a **live 16-station dense regional capture** across the US Northeast, Mid-Atlantic, and Midwest listening to atomic-clock WWV 10 MHz (**1.0 GB total raw IQ**, **13 full 20-minute hardware-GPS-locked nodes** with 19.9 min exact common GNSS overlap and 13 mHz co-located receiver agreement) and applied 2D Bartlett $f$–$\mathbf{k}$ and MUSIC beamforming with 1,000-shuffle permutation tests.

![Dense 13-node KiwiSDR array sidelobe suppression and gravity-wave dispersion]({{ "/assets/experiments/space-es-mstid/fig.png" | relative_url }})

### Headline Discovery
Tightening the station spacing from `540 km` to `65.5 km` cut spatial aliasing sidelobes by **44%** (`PSLR` improved from `0.04` to `2.59 dB`), producing a razor-sharp single-hotspot 2D sky camera. Both beamforming methods agreed **100% across all 6 wave-period bands** (`1.5–25 min`) and resolved **three statistically significant ($p = 0.005\text{–}0.027$) atmospheric gravity-wave modes** following textbook positive Hines dispersion (**`+17.4 m/s` per minute of wave period**): accelerating from **`102.2 m/s`** at ~2.25 min, to **`162.6 m/s` WSW** at the ~4 min Brunt–Väisälä cutoff ($p = 0.005$), up to a classic **`246.6 m/s` W/WSW F2-layer MSTID** at ~10 min (`coh = 0.668`, $p = 0.027$) — directly tracking the westward-sweeping winter afternoon sunset terminator.
