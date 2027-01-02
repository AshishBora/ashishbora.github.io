---
layout: post
title: "Do IPv4 and IPv6 traffic from the exact same physical location take different paths across the global DNS root backbone?"
date: 2026-12-30 14:00:00 -0800
categories: experiments
---

*AI-assisted remote science note · Instrument: [RIPE Atlas](https://atlas.ripe.net/) (8,053 live physical hardware probes worldwide) · [Working Preprint (PDF)]({{ "/assets/experiments/wireless-ripe-atlas-anycast/paper.pdf" | relative_url }}) · [aiXiv (6.0/10 · 1 review)](https://aixiv.science/abs/aixiv.261231.000011) · [Remote Instruments Catalog](https://github.com/AshishBora/awesome-remote-instruments#wireless-rf-iot-networking-bare-metal-systems) · [Code](https://github.com/AshishBora/remote-science-experiments/tree/main/experiments/wireless-ripe-atlas-anycast) · [Data (Zenodo)](https://doi.org/10.5281/zenodo.25886295) · [All Experiments]({{ "/experiments/" | relative_url }})*

### What Question Was Probed
Every time you visit a website, your query relies on "anycast" DNS root servers replicated in hundreds of cities worldwide—yet IPv4 and IPv6 packets from the exact same physical box can silently route to completely different continents. How closely do global IPv4 and IPv6 anycast topologies actually match, and do route flips happen together or independently?

### What Experiment Was Run
We analyzed **345 MB of live hardware probe measurements** across **8,053 physical RIPE Atlas probes** worldwide (including `3,600+` paired dual-stack IPv4/IPv6 probes) targeting five DNS root letters (`A, F, K, L, M`), achieving **98.5%–99.7% geolocation coverage** across every root after fixing multi-label NSID parsing and regional airport-code lookups.

![Speed-of-light distance-matched DNS root anycast latency and IPv4 vs. IPv6 topology comparison across 8,053 RIPE Atlas probes]({{ "/assets/experiments/wireless-ripe-atlas-anycast/fig.png" | relative_url }})

### Headline Discovery
Global aggregate latency tables hide a classic **speed-of-light Simpson's paradox**: `F-root` actually beats `L-root` in latency at *every matched physical distance band*, even when raw global medians look reversed due to site-distance composition. Furthermore, symmetric Jaccard route-flip analysis proved that **85.5% (K-root) and 68.2% (F-root)** of IPv4 vs. IPv6 anycast route flips occur **completely independently**—meaning dual-stack networks cannot assume shared fate during routing churn.
