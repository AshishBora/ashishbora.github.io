---
layout: post
title: "How deep into Earth do giant solar storms actually penetrate—from L1 solar wind down to seafloor cables and the global fiber internet?"
date: 2026-12-30 22:03:00 -0800
categories: experiments
---

*AI-assisted cross-domain remote science note · Instruments: [NASA OMNI L1](https://omniweb.gsfc.nasa.gov/), [NMDB](https://www.nmdb.eu/nest/), [Pierre Auger](https://www.auger.org/opendata), [INTERMAGNET](https://intermagnet.org/), [NSF OOI](https://ooinet.oceanobservatories.org/), [MBARI MARS](https://www.mbari.org/project/soundscape-listening-room/), [RIPE Atlas](https://atlas.ripe.net/) · [Working Preprint (PDF)]({{ "/assets/experiments/joint-planetary-storm-closure/paper.pdf" | relative_url }}) · [Remote Instruments Catalog](https://github.com/AshishBora/awesome-remote-instruments) · [aiXiv (6.0/10 · 1 review)](https://aixiv.science/abs/aixiv.270101.000004) · [Code](https://github.com/AshishBora/remote-science-experiments/tree/main/experiments/joint-planetary-storm-closure) · [Data (Zenodo)](https://doi.org/10.5281/zenodo.25886369) · [All Experiments]({{ "/experiments/" | relative_url }})*

### What Question Was Probed
When a giant coronal mass ejection slams into Earth, its effects clearly cascade from the solar wind into cosmic-ray monitors and high-latitude magnetometers—but how far down does that signal actually penetrate into surface barometers, deep-ocean cabled observatories, and the global optical-fiber internet?

### What Experiment Was Run
Four domain leads fused **9 independent real physical instrument networks** across **6 major geomagnetic storms (2015–2026)** plus matched quiet-Sun controls in two strictly modular tracks: **Track A (2015–2017 Cycle 24)** linking NASA `OMNI`, polar `NMDB`, **Pierre Auger's 3,000 km² water-Cherenkov scalers** (with quiet-time frozen barometry and GLE-72 masking), `INTERMAGNET`, and `OOI` seafloor seismometers; and **Track B (2024–2026 Cycle 25 G5/G4/G3)** adding `MBARI MARS` 900 m hydrophone (`3,541` OOI + `936` MARS hours) and **`356,932` live `RIPE Atlas` pings + `69,988` NTP offsets + `9` `RIPE RIS` BGP ASNs**.

![Planetary detectability boundary across six G3–G5 geomagnetic storms from L1 solar wind to seafloor cables and global fiber internet]({{ "/assets/experiments/joint-planetary-storm-closure/fig.png" | relative_url }})

### Headline Discovery
We map a razor-sharp **planetary detectability boundary**: upper layers couple tightly across hemispheres (Pierre Auger 3,000 km² Forbush decreases of `−1.63%`, `−3.92%`, `−2.00%` tracking polar NMDB at <i>r</i> = 0.639–0.956 and OMNI `−SYM-H` at <i>r</i> = 0.665–0.857; Cycle 25 superstorms passing joint BH-FDR at <i>q</i><sub>BH</sub> = 0.0135). Below the magnetosphere, every tested surface-barometric, deep-seafloor (`0/26` BH-FDR), and positive-degradation fiber-internet (`0/21` one-sided BH-FDR, <i>q</i><sub>BH</sub> ≥ 0.394) channel is statistically null—setting the first multi-storm 95% CL<sub>s</sub> seafloor upper bounds (**`&lt; 1.57 dB/(100 nT/min)`** on OOI, **`&lt; 2.07 dB/(100 nT/min)`** on MARS 60 Hz) and tight G5/G4 internet resilience bounds (**`≤ +0.012–0.021 ms`** high-latitude RTT inflation, **`≤ +1.96 pp`** probe disconnects).
