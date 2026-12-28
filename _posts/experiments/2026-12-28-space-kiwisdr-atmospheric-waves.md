---
layout: post
title: "Can a continent-wide network of public shortwave radios act as a camera for invisible atmospheric waves?"
date: 2026-12-28 09:00:00 -0800
categories: experiments
---

*AI-assisted remote science note · Instrument: [KiwiSDR Global Network](http://rx.kiwisdr.com/) (Tier A) · [All Experiments]({{ "/experiments/" | relative_url }})*

### What Question Was Probed
Earth's upper atmosphere constantly ripples with invisible acoustic-gravity waves (MSTIDs) and drifting metallic-ion patches (Sporadic-$E$) that distort GPS and radio communications. Can a zero-cost continental grid of volunteer GPS-locked shortwave receivers act as a giant 2D phased-array camera to track the speed, direction, and vertical coupling of these waves?

### What Experiment Was Run
We simultaneously recorded **6-minute GPS-nanosecond-aligned raw radio streams** (195 MB) across a continental US network of public **KiwiSDR** receivers listening to two atomic-clock broadcast frequencies at once—5 MHz (bouncing off the lower E/F1 layer at ~120–170 km) and 10 MHz (bouncing off the higher F2 layer at ~220–260 km)—and applied 2D radio-array beamforming ($f$–$\mathbf{k}$ and MUSIC).

![2D f-k and MUSIC slowness-azimuth beamforming from live GPS-locked KiwiSDR array]({{ "/assets/experiments/space-es-mstid/fig.png" | relative_url }})

### Headline Discovery
Both beamforming algorithms detected statistically significant ($p < 0.05$) **altitude-separated wave trains** moving in completely different directions and speeds—a fast **422 m/s southwestward wave** in the lower layer (5 MHz) versus a slower **105 m/s east-southeastward wave** in the upper layer (10 MHz)—with strong vertical coherence (`0.53–0.63`) and a consistent `+19` to `+46 s` upward time lag between layers. We also diagnosed spatial aliasing from wide station spacing, giving the exact blueprint for a dense 12–16 station regional capture.
