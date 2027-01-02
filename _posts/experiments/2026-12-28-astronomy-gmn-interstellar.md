---
layout: post
title: "Are thousands of fast meteors really arriving from interstellar space—or are camera speed errors fooling us?"
date: 2026-12-28 21:40:00 -0800
categories: experiments
---

*AI-assisted remote science note · Instrument: [Global Meteor Network (GMN)](https://globalmeteornetwork.org/) (1,000+ multi-station optical cameras) · [Working Preprint (PDF)]({{ "/assets/experiments/astronomy-gmn-interstellar/paper.pdf" | relative_url }}) · [aiXiv (7.0/10 · 1 review)](https://aixiv.science/abs/aixiv.261229.000018) · [Remote Instruments Catalog](https://github.com/AshishBora/awesome-remote-instruments#radio-optical-astronomy) · [Code](https://github.com/AshishBora/remote-science-experiments/tree/main/experiments/astronomy-gmn-interstellar) · [Data (Zenodo)](https://doi.org/10.5281/zenodo.25885185) · [All Experiments]({{ "/experiments/" | relative_url }})*

### What Question Was Probed
Every year, global meteor camera networks record tens of thousands of meteors that *appear* to move faster than the Sun's escape velocity—seemingly arriving from interstellar space like 'Oumuamua or Borisov. Are those genuinely interstellar rocks, or just ordinary Solar System meteors whose speeds were slightly mismeasured?

### What Experiment Was Run
We harvested **1,977,216 real multi-station meteor trajectories** (1.84 GB of raw 2025–2026 observations from the **Global Meteor Network**), applied strict 4-station quality cuts (`41,921` Gold orbits; `25,389` sporadic non-shower orbits), calibrated true velocity errors directly on known bound meteor showers (Perseids, Geminids, Orionids, Quadrantids), ran a sporadic-only profile-likelihood deconvolution, and back-propagated hyperbolic candidates along 3D Keplerian orbits to their true incoming directions at infinity (correcting for 56.3° median solar gravity bending).

![Interstellar meteoroid flux upper bounds and shower velocity-error calibration across 1.98 million GMN orbits]({{ "/assets/experiments/astronomy-gmn-interstellar/fig.png" | relative_url }})

### Headline Discovery
Known bound meteor showers provided a smoking gun: real velocity errors are **4.0× to 10.9× larger** than the network's formal Monte Carlo error bars, causing **200 ordinary bound Perseids (`4.16%`)** and **14 Orionids (`1.92%`)** to falsely look interstellar even after strict quality cuts. Once known showers are excluded and realistic heavy-tailed errors are modeled, the data show a **clean null result** (ΔBIC = -9.4 favoring zero interstellar population), setting a tight 95% upper bound of **`<0.031%`** (`3.14×10⁻⁴`) overall and **`<0.0118%`** (`1.18×10⁻⁴`, **zero observed events**) at 'Oumuamua/Borisov speeds (<i>v</i><sub>∞</sub> ≥ 26.3 km/s), with **zero directional excess** toward either the Solar Apex (p=1.000) or Local Interstellar Cloud inflow (p=0.647).
