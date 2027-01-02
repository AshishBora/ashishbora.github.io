---
layout: post
title: "Do LIGO's latest O4a black-hole mergers show any quantum-gravity 'echoes' bouncing off the horizon?"
date: 2026-12-30 14:25:00 -0800
categories: experiments
---

*AI-assisted remote science note · Instrument: [LIGO/Virgo/KAGRA GWOSC](https://gwosc.org/) (O4a / GWTC-4.0 gravitational-wave interferometers) · [Working Preprint (PDF)]({{ "/assets/experiments/astronomy-gw-echoes-o4a/paper.pdf" | relative_url }}) · [aiXiv (6.0/10 · 1 review)](https://aixiv.science/abs/aixiv.261231.000006) · [Remote Instruments Catalog](https://github.com/AshishBora/awesome-remote-instruments#radio-optical-astronomy) · [Code](https://github.com/AshishBora/remote-science-experiments/tree/main/experiments/astronomy-gw-echoes-o4a) · [Data (Zenodo)](https://doi.org/10.5281/zenodo.25885189) · [All Experiments]({{ "/experiments/" | relative_url }})*

### What Question Was Probed
In Einstein's general relativity, a black hole's event horizon is a perfect one-way absorber. Exotic quantum-gravity models instead predict partially reflective near-horizon structures that should bounce back faint "gravitational-wave echoes" milliseconds after two black holes merge. Do LIGO's latest O4a mergers show any evidence of horizon echoes once we honestly propagate full mass, spin, and redshift uncertainty?

### What Experiment Was Run
We analyzed the **top 25 real binary black hole mergers from LIGO O4a / GWTC-4.0**, calibrated empirical detector noise backgrounds with **6,250 off-source time-slides**, and executed **45,000 full-posterior-marginalized echo injections** that jointly draw source-frame final mass, redshift, and spin (<i>M</i><sub><i>f</i>,src</sub>, <i>z</i>, <i>a<sub>f</sub></i>) into both the echo delay time Δ<i>t</i><sub>echo</sub> and ringdown parameters (<i>f</i><sub>220</sub>, τ<sub>220</sub>).

![Full-posterior-marginalized 95% CLs upper bounds on black-hole horizon reflectivity in LIGO O4a]({{ "/assets/experiments/astronomy-gw-echoes-o4a/fig.png" | relative_url }})

### Headline Discovery
We find **no statistically significant evidence for post-merger gravitational-wave echoes** across the O4a catalog (transparently noting the largest single-event fluctuation `GW231123` at <i>p</i><sub>global</sub> = 0.090), and establish smooth, conservative **95% CL<sub>s</sub> upper limits on near-horizon reflectivity of |<i>R</i>|<sub>95%</sub> &lt; 0.366** (expected `&lt; 0.250`) for templated echoes and **`&lt; 0.652`** for an unmodeled spectral comb search—showing why full-posterior marginalization is essential to avoid overly optimistic fixed-delay limits.
