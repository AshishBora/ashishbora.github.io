---
layout: post
title: "Are dust clouds around dead stars permanent rings—or violent, short-lived asteroid smashups?"
date: 2026-12-28 08:35:00 -0800
categories: experiments
---

*AI-assisted remote science note · Instruments: [NASA TESS (20-s & 120-s SPOC)](https://mast.stsci.edu/) & [Zwicky Transient Facility (ZTF)](https://ztf.snad.space/) · [Working Preprint (PDF)]({{ "/assets/experiments/astronomy-wd-debris/paper.pdf" | relative_url }}) · [aiXiv (5.0/10 · 1 review)](https://aixiv.science/abs/aixiv.261230.000015) · [Remote Instruments Catalog](https://github.com/AshishBora/awesome-remote-instruments#radio-optical-astronomy) · [Code](https://github.com/AshishBora/remote-science-experiments/tree/main/experiments/astronomy-wd-debris) · [Data (Zenodo)](https://doi.org/10.5281/zenodo.25885201) · [All Experiments]({{ "/experiments/" | relative_url }})*

### What Question Was Probed
Some dead stars (white dwarfs) are surrounded by shredded remains of asteroids or minor planets that periodically block the star's light as they orbit. Are these dust clouds long-lived, stable rings or short-lived debris clouds from violent fresh collisions?

### What Experiment Was Run
We analyzed **18 real NASA TESS space-telescope FITS light curves** (including brand-new late-2026 Sectors 100, 108, and 109 at **20-second fast cadence**) combined with **6,182 ground-based color epochs** from ZTF across five active debris-transiting white dwarfs, performing **orbit-by-orbit individual transit tracking** across 71 consecutive orbits of `ZTF J0328–1219` and strictly quasi-simultaneous (Δt < 60 min) ZTF (g, r) dip chromaticity tests.

![20-second orbit-by-orbit transit river plot and bootstrap depth collapse of ZTF J0328-1219 in late-2026 TESS Sectors 108-109]({{ "/assets/experiments/astronomy-wd-debris/fig.png" | relative_url }})

### Headline Discovery
In brand-new Sept–Nov 2026 TESS 20-second data for **`ZTF J0328–1219`**, orbit-by-orbit tracking across 71 consecutive orbits caught a **real-time 3.8-fold transit-depth collapse**—from **34.5% (`[32.6%, 36.1%]`)** in Sector 108 down to **9.1% (`[9.2%, 10.9%]`)** just 27 days later in Sector 109. In sharp contrast, Feb 2026 Sector 100 confirms that **`WD 1054–226`** has held its exact **23.095–23.097 minute period** to within `<0.04%` for **7.0 straight years** (`FAP = 1.09×10⁻²²`) even as individual cloud phases rearrange from year to year. Strictly quasi-simultaneous ZTF (g, r) dip pairs exclude optically thin sub-micron reddening (<i>C</i><sub><i>g/r</i></sub> > 1.3), pointing to optically thick clumps or large dust grains.
