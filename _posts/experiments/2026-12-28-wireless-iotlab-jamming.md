---
layout: post
title: "Can a tiny battery-powered sensor tell stealthy radio jamming apart from everyday Bluetooth traffic across different buildings?"
date: 2026-12-28 09:10:00 -0800
categories: experiments
---

*AI-assisted remote science note · Instrument: [FIT IoT-LAB Saclay & Grenoble](https://www.iot-lab.info/) (5,252 real 500-ms windows + hardware OML wattmeters) · [Working Preprint (PDF)]({{ "/assets/experiments/wireless-iotlab-jamming/paper.pdf" | relative_url }}) · [aiXiv (6.0/10 · 1 review)](https://aixiv.science/abs/aixiv.261230.000020) · [Remote Instruments Catalog](https://github.com/AshishBora/awesome-remote-instruments#wireless-rf-iot-networking-bare-metal-systems) · [Code](https://github.com/AshishBora/remote-science-experiments/tree/main/experiments/wireless-iotlab-jamming) · [Data (Zenodo)](https://doi.org/10.5281/zenodo.25886275) · [All Experiments]({{ "/experiments/" | relative_url }})*

### What Question Was Probed
Low-power smart sensors (Zigbee, Thread, IEEE 802.15.4) share the 2.4 GHz band with Bluetooth. Can a tiny microcontroller tell stealthy radio jamming apart from harmless Bluetooth traffic *live on-chip* without draining its battery—and what happens when you move that exact trained firmware to a completely different building?

### What Experiment Was Run
We ran **three live physical campaigns totaling 5,252 real 500-ms windows** across **two physically separate FIT IoT-LAB testbeds in France** (**Saclay** `exp_467298` & symmetric 12-phase `exp_467313` with 3 real nRF52840 BLE advertisers + 7 Cortex-M3 nodes, and zero-shot **Grenoble** `exp_467312`), flashing a **quantized `int16` Logistic Regression (+96 bytes, <25 CPU cycles, zero floats)** paired with a **4-line on-node Online ACI threshold tracker** while logging real hardware OML wattmeter power.

![Hardware OML energy Pareto frontier and duty-cycled TSCH overhead scaling on FIT IoT-LAB]({{ "/assets/experiments/wireless-iotlab-jamming/fig.png" | relative_url }})

### Headline Discovery
Flashed live on Cortex-M3 hardware in Saclay, our `int16` model achieved **0.891 live on-node AUROC** (`0.837` on hard non-blackout jamming) and **5× higher live hard TPR** at `3.46%` live FPR. Moving the exact same firmware zero-shot to **Grenoble** exposed severe cross-site ambient shift (inflating clean-channel FPR to `22.8%`), which our **4-line on-node ACI tracker cut in half (`22.8% → 11.7%`)** at zero extra radio cost. Hardware wattmeters further showed slot-synchronized probing adds **<0.5%** overhead across 1–100% duty-cycled TSCH radios, while high-intensity 0%-PDR reactive jamming spikes victim RX power by **+9.8 to +18.1 mW** (vs. `0.0 mW` for BLE and `+0.4 mW` for stealthy jamming).
