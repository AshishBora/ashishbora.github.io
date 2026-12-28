---
layout: post
title: "Can a tiny battery-powered sensor tell stealthy radio jamming apart from everyday Bluetooth traffic?"
date: 2026-12-28 09:10:00 -0800
categories: experiments
---

*AI-assisted remote science note · Instrument: [FIT IoT-LAB Saclay](https://www.iot-lab.info/) (10 physical nodes + hardware OML wattmeters) · [Working Preprint (PDF)]({{ "/assets/experiments/wireless-iotlab-jamming/paper.pdf" | relative_url }}) · [All Experiments]({{ "/experiments/" | relative_url }})*

### What Question Was Probed
Low-power smart sensors (Zigbee, Thread, IEEE 802.15.4) share the crowded 2.4 GHz radio band with everyday Bluetooth devices. When packets start dropping, can a tiny microcontroller tell the difference between harmless nearby Bluetooth traffic and a stealthy radio jammer—without draining its own battery?

### What Experiment Was Run
We ran a live **10-node physical wireless experiment** on the **FIT IoT-LAB** testbed in Saclay, France (7 Cortex-M3 802.15.4 sensor nodes + 3 nRF52840 Bluetooth advertisers across **2,751 real 500-ms radio windows** on both a Wi-Fi-free channel and a live office-Wi-Fi channel), continuously logging every chip's real electrical power draw with hardware OML wattmeters.

![Hardware OML energy Pareto frontier and jamming-induced RX power side-channel on FIT IoT-LAB]({{ "/assets/experiments/wireless-iotlab-jamming/fig.png" | relative_url }})

### Headline Discovery
Standard packet-loss and signal-strength monitors are easily fooled by stealthy jamming (`0.777` cross-node AUROC), whereas combining physical-layer energy features with MAC timing boosted cross-node detection to **`0.903` AUROC (+12.6 pp)** and cut cross-channel false-alarm drift by **3×** (`16.98% → 5.86%`) at a measured hardware energy cost of just **+0.33% to +0.91% (+0.42–1.13 mW)**. Even more strikingly, the hardware wattmeters uncovered a **built-in power side-channel**: heavy Bluetooth traffic added **0.0 mW** to a listening sensor's board power (because its radio ignores non-802.15.4 preambles), whereas reactive 802.15.4 jamming spiked victim board power by **+7.8% to +19.4% (+9.8 to +24.6 mW)**.
