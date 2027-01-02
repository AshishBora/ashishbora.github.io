---
layout: post
title: "Can backyard citizen-science radio receivers match professional GPS networks on solar-flare physics?"
date: 2026-12-30 14:05:00 -0800
categories: experiments
---

*AI-assisted remote science note · Instrument: [HamSCI Grape 2](https://hamsci.org/) (168 HF Doppler stations) + NOAA CORS GNSS + INTERMAGNET + GOES-18 · [Working Preprint (PDF)]({{ "/assets/experiments/space-flare-closure/paper.pdf" | relative_url }}) · [aiXiv (6.0/10 · 1 review)](https://aixiv.science/abs/aixiv.261231.000010) · [Remote Instruments Catalog](https://github.com/AshishBora/awesome-remote-instruments#space-orbital-testbeds-ionospheric-science) · [Code](https://github.com/AshishBora/remote-science-experiments/tree/main/experiments/space-flare-closure) · [Data (Zenodo)](https://doi.org/10.5281/zenodo.25886270) · [All Experiments]({{ "/experiments/" | relative_url }})*

### What Question Was Probed
When a solar flare blasts Earth's sunlit atmosphere with X-rays, it suddenly creates extra free electrons in the ionosphere, bending GPS signals and shifting the pitch of bounced shortwave radio waves. Can a distributed citizen-science network of low-cost backyard radio receivers quantitatively match professional dual-frequency GPS networks on the exact theoretical `44.8` proportionality constant predicted by Appleton–Hartree magneto-ionic physics?

### What Experiment Was Run
Across **8 sunlit M-class solar flares and 8 quiet-Sun control days**, we co-registered **168 HamSCI Grape 2** citizen-science HF Doppler station logs, **58 NOAA CORS** dual-frequency GNSS RINEX receivers, **50 INTERMAGNET** magnetometers, and **10 GOES-18** solar X-ray irradiance curves across the continental United States.

![Appleton-Hartree solar-flare closure between HamSCI Grape 2 HF Doppler and NOAA CORS GNSS TEC rates]({{ "/assets/experiments/space-flare-closure/fig.png" | relative_url }})

### Headline Discovery
Citizen-science HF Doppler shifts and professional GNSS total-electron-content rates (<i>d</i>TEC/<i>dt</i>) closed tightly on the **exact theoretical Appleton–Hartree `44.8` proportionality** (<i>r</i> = 0.892, Spearman ρ = 0.810, <i>p</i> = 0.0028) across real continental flare footprints—validating distributed low-cost HF Doppler stations as quantitative ionospheric radiometers during sudden ionospheric disturbances.
