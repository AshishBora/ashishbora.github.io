---
layout: post
title: "Can ground neutron monitors tell which solar superstorms will hit Earth's auroras and satellites hardest?"
date: 2026-12-28 21:37:00 -0800
categories: experiments
---

*AI-assisted remote science note · Instruments: [e-CALLISTO](https://www.e-callisto.org/), [NMDB](https://www.nmdb.eu/) (11 neutron monitors), [INTERMAGNET](https://intermagnet.org/), & [SatNOGS](https://satnogs.org/) · [Working Preprint (PDF)]({{ "/assets/experiments/space-forbush-thermo/paper.pdf" | relative_url }}) · [aiXiv (6.0/10 · 1 review)](https://aixiv.science/abs/aixiv.261229.000021) · [Remote Instruments Catalog](https://github.com/AshishBora/awesome-remote-instruments#space-orbital-testbeds-ionospheric-science) · [Code](https://github.com/AshishBora/remote-science-experiments/tree/main/experiments/space-forbush-thermo) · [Data (Zenodo)](https://doi.org/10.5281/zenodo.25886272) · [All Experiments]({{ "/experiments/" | relative_url }})*

### What Question Was Probed
When a giant coronal mass ejection (CME) slams into Earth, its magnetic shield temporarily blocks galactic cosmic rays ("Forbush decrease") while simultaneously driving auroral currents that heat and expand Earth's upper atmosphere. Can ground-based neutron monitors measuring the energy spectrum of that cosmic-ray drop distinguish different types of superstorms and track how they couple into auroral heating and satellite drag?

### What Experiment Was Run
We fused **four independent global instrument networks** across three Solar Cycle 25 storms (the May 2024 G5, Jan 2026 G4, and Oct 2026 G3 control): **e-CALLISTO** solar radio spectrometers, **10–11 NMDB** neutron monitors spanning cutoff rigidities `0.10–8.53 GV` (with spike QC and a sea-level-only altitude sensitivity check), **5 INTERMAGNET** 1-minute magnetometers, and **SatNOGS** 6-hour satellite drag estimates.

![Four-instrument Sun-to-Thermosphere closure across the May 2024 G5, Jan 2026 G4, and Oct 2026 G3 solar storms]({{ "/assets/experiments/space-forbush-thermo/fig.png" | relative_url }})

### Headline Discovery
The two superstorms exhibited **sharply contrasting magnetic-barrier physics** that survived sea-level-only restriction: the May 2024 G5 storm showed classic two-step hardening from CME sheath into magnetic cloud (<i>γ</i><sub>eff</sub>: <strong>0.455 → 0.251</strong>; sea-level `0.396 → 0.264`), whereas the Jan 2026 G4 storm carved an **almost 2× deeper cosmic-ray hole (20.17% vs. 11.62%)** with an **ultra-flat, hard barrier across both phases** (<i>γ</i><sub>eff</sub> = <strong>0.133 → 0.133</strong>; sea-level `0.149 → 0.151`) and stronger peak auroral heating (`176.5` vs. `141.6 nT/min`). Across both superstorms, auroral heating and satellite drag led the cosmic-ray minimum by **4–6 hours** (matching impulsive sheath impact before the magnetic cloud core), while the shallow `2.60%` Oct 2026 G3 control showed zero coupling.
