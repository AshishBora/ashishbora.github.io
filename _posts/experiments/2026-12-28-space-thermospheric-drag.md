---
layout: post
title: "Can volunteer-run radio antennas detect solar-storm atmospheric swelling faster than official satellite tracking?"
date: 2026-12-28 08:00:00 -0800
categories: experiments
---

*AI-assisted remote science note · Instrument: [SatNOGS Global Network](https://network.satnogs.org/) (Tier A) · [Working Preprint (PDF)]({{ "/assets/experiments/space-drag/paper.pdf" | relative_url }}) · [All Experiments]({{ "/experiments/" | relative_url }})*

### What Question Was Probed
When a geomagnetic solar storm hits Earth, it heats and puffs up the thin upper atmosphere (thermosphere), causing low-Earth-orbit satellites to experience sudden extra air drag and drift off their predicted tracks. Standard satellite tracking updates (TLEs) lag by 12–48 hours and blur out rapid surges. Can free, volunteer-run radio antennas on the ground measure this atmospheric swelling *hours earlier* and more accurately than official models?

### What Experiment Was Run
We harvested **1.4 GB of raw radio audio** (**163 clock-vetted satellite passes** across 4 satellites orbiting at ~480 km, ~618 km, and ~815 km altitude) from the free global **SatNOGS** ground-station network spanning two major 2026 geomagnetic storms: the **Jan 19–21 G4 superstorm** ($K_p = 8.67$) and the **Oct 10 G3 storm** ($K_p = 7.33$). By fitting a thermal-drift-corrected Doppler curve to each satellite's radio beacon, we pinpointed exact pass arrival times within **1–2 milliseconds (~10 meters)** — cutting median frequency residual error by **71.7%**.

![Two-storm thermospheric drag inversion from SatNOGS Doppler residuals]({{ "/assets/experiments/space-drag/fig.png" | relative_url }})

### Headline Discovery
Comparing the exact same three spacecraft across both storms removes unknown satellite geometry completely and directly measures the upper atmosphere puffing upward: **effective scale height expanded by +10.6% (from 106.3 km to 117.5 km)**, causing drag to jump **3.19× at 486 km, 4.01× at 617 km, and 4.91× at 813 km**. Our 6-hour radio method caught the peak Jan G4 drag surge **12–18 hours earlier** than official orbital updates, showed standard atmospheric models (NRLMSIS 2.1) underpredicted the surge by **3×**, and exposed **8–12 km** of real-time satellite tracking error right after the storms.

[Download Full 4-Page Preprint (PDF)]({{ "/assets/experiments/space-drag/paper.pdf" | relative_url }})
