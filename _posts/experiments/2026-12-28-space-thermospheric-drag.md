---
layout: post
title: "Can volunteer-run radio antennas detect solar-storm atmospheric swelling faster than official satellite tracking?"
date: 2026-12-28 08:10:00 -0800
categories: experiments
---

*AI-assisted remote science note · Instrument: [SatNOGS Global Network](https://network.satnogs.org/) (163 clock-vetted passes, 1.4 GB raw audio) · [Working Preprint (PDF)]({{ "/assets/experiments/space-drag/paper.pdf" | relative_url }}) · [aiXiv (5.0/10 · 1 review)](https://aixiv.science/abs/aixiv.261230.000018) · [Remote Instruments Catalog](https://github.com/AshishBora/awesome-remote-instruments#space-orbital-testbeds-ionospheric-science) · [Code](https://github.com/AshishBora/remote-science-experiments/tree/main/experiments/space-drag) · [Data (Zenodo)](https://doi.org/10.5281/zenodo.25885553) · [All Experiments]({{ "/experiments/" | relative_url }})*

### What Question Was Probed
When a geomagnetic solar storm hits Earth, it heats and puffs up the thin upper atmosphere (thermosphere), causing low-Earth-orbit satellites to experience sudden extra drag. Standard satellite tracking updates (TLEs) lag by 12–48 hours. Can free, volunteer-run radio antennas on the ground measure this storm-driven atmospheric swelling *hours earlier*—even after separating background solar-EUV heating from storm heating?

### What Experiment Was Run
We pulled **1.4 GB of raw radio audio** (163 clock-vetted satellite passes across 4 CubeSats orbiting at ~480–815 km) from the free global **SatNOGS** ground-station network spanning two major 2026 geomagnetic storms (Jan 19–21 G4 and Oct 10 G3), evaluating both storms over an **identical 5.0-day window (`[-1, +4]` days)**, subtracting quiet-time NRLMSIS 2.1 solar EUV (<i>F</i><sub>10.7</sub>) scale-height expansion, and computing **1,000× bootstrap 95% confidence bands**.

![Two-storm SatNOGS sub-day thermospheric drag inversion with bootstrap 95% confidence bands]({{ "/assets/experiments/space-drag/fig.png" | relative_url }})

### Headline Discovery
Our 6-hour SatNOGS Doppler inversion resolved the peak Jan 2026 G4 drag surge at **4.91× [95% CI: 1.63–8.49×]**—catching the peak **12–18 hours earlier** than smeared operational TLEs and strictly above quiet/NRLMSIS 2.1 (`1.62×`)—while exposing **8–12 km** of real-time operational tracking error. After subtracting quiet-time solar EUV expansion (Δ<i>H</i><sub>EUV</sub> = +5.4 km), the Jan G4 effective scale height reached **113.8 km [95% CI: `99.5–120.0 km`]**, strictly above the quiet EUV baseline (`82.6 km`).
