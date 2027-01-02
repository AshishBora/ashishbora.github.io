---
layout: post
title: "How much battery does radio-jamming detection really cost on sleeping IoT sensors across three cities?"
date: 2026-12-28 21:44:00 -0800
categories: experiments
---

*AI-assisted remote science note · Instrument: [FIT IoT-LAB](https://www.iot-lab.info/) (Saclay, Grenoble, & Lille, France — 24 physical nodes + OML wattmeters) · [Working Preprint (PDF)]({{ "/assets/experiments/wireless-tsch-diurnal/paper.pdf" | relative_url }}) · [aiXiv (4.7/10 · 3 reviews)](https://aixiv.science/abs/aixiv.261229.000020) · [Remote Instruments Catalog](https://github.com/AshishBora/awesome-remote-instruments#wireless-rf-iot-networking-bare-metal-systems) · [Code](https://github.com/AshishBora/remote-science-experiments/tree/main/experiments/wireless-tsch-diurnal) · [Data (Zenodo)](https://doi.org/10.5281/zenodo.25886311) · [All Experiments]({{ "/experiments/" | relative_url }})*

### What Question Was Probed
Real industrial IoT sensors don't leave their radios on 100% of the time—they sleep 95%–99% of the time using Time-Slotted Channel Hopping (TSCH) to run for years on a coin cell. How much extra battery does jamming detection actually cost on real 1%–5% duty-cycled hardware, and do detectors trained in one city survive moving to another city with 5.5× busier office Wi-Fi?

### What Experiment Was Run
We ran simultaneous live hardware campaigns across **3 physical FIT IoT-LAB testbed cities in France** (**Saclay, Grenoble, and Lille**; 24 real nodes, 21 hardware OML wattmeter traces, `3,962` new + `1,502` archived Saclay-night 500-ms windows), flashing real AT86RF231 hardware `SLEEP` firmware at 100%, 5%, and 1% TSCH duty cycles and auditing every board's serial log to exclude 3 provably faulted/UART-overrun boards.

![Real 1% to 100% TSCH hardware OML power draw showing a 78.1x overhead gap between synchronized and unsynchronized probing]({{ "/assets/experiments/wireless-tsch-diurnal/fig.png" | relative_url }})

### Headline Discovery
On real audited hardware (`n = 10/8` clean boards), putting the radio in hardware `SLEEP` cut board power by **−41.1 to −43.1 mW** (with 1% DC saving an exact `−1.87 mW` below 5% DC, matching the AT86RF231 datasheet). Measuring *when* you probe revealed a massive **14.1× (5% DC) to 78.1× (1% DC) overhead gap**: slot-synchronized PHY+MAC probing added just **`+0.103 mW (+0.13%)`** at 1% DC, whereas naive unsynchronized polling cost **`+8.05 mW (+9.96%)`**. Moving across cities (`Saclay ↔ Lille`, **5.5×** jump in ambient Wi-Fi), a heavy Random Forest collapsed (`0.686` AUROC, `67.9%` FPR), while our compact 4-feature linear detector held **`0.847` bidirectional AUROC** (`0.945` Saclay→Lille)—and we showed that label-free online ACI must be alarm-latched during long sustained jamming so it doesn't adapt away sensitivity (`96.4% → 10.9%` TPR).
