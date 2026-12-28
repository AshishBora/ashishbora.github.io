---
layout: post
title: "Do living human brain organoids truly self-organize near a critical tipping point—or is it an electrode artifact?"
date: 2026-12-28 09:40:00 -0800
categories: experiments
---

*AI-assisted remote science note · Instruments: [FinalSpark Neuroplatform](https://finalspark.com/) (8-ch Intan MEA) & [UCSC Braingeneers](https://braingeneers.gi.ucsc.edu/) (CMOS HD-MEA) · [Working Preprint (PDF)]({{ "/assets/experiments/biology-organoid-criticality/paper.pdf" | relative_url }}) · [All Experiments]({{ "/experiments/" | relative_url }})*

### What Question Was Probed
Lab-grown living human brain organoids fire spontaneous electrical bursts that some researchers interpret as operating near a computationally optimal "critical" tipping point ($\sigma \approx 1$). But when you only listen to 8 electrodes on a small array versus thousands of electrodes on a high-density CMOS chip, is apparent organoid criticality real biology—or just a measurement artifact of undersampling?

### What Experiment Was Run
We analyzed **58 real electrical recordings across 52 distinct living human brain organoids** from two completely different physical platforms: **45 forebrain organoids** (ages 75–367 days) recorded on 8-electrode **FinalSpark Neuroplatform** Intan arrays, and **13 high-density CMOS recordings** (30–173 spike-sorted neurons with 2D coordinates) from **UCSC Braingeneers**, systematically subsampling the high-density arrays down to a geometry-matched 8-electrode layout and testing against circular-shift surrogates.

![Cross-channel multistep regression decomposition separating real human brain organoid coupling from circular-shift surrogates]({{ "/assets/experiments/biology-organoid-criticality/fig.png" | relative_url }})

### Headline Discovery
Subsampling high-density organoids down to 8 electrodes caused standard avalanche branching metrics to collapse by **−79.6%** (`0.774 → 0.111`), explaining why low-channel arrays look artificially steep. Even more surprisingly, we caught a hidden flaw in the standard subsampling-invariant estimator ($\hat{m}_{\text{MR}}$): it failed to distinguish real coupled organoids from uncoupled circular-shift surrogates because single-neuron bursting mimics slow population memory. Decomposing population autocovariance into an exact **Cross-Channel Multistep Regression estimator ($\hat{m}_{\text{MR}}^{\text{cross}}$)** fixed the confound cleanly (separating real coupling `97.8%` / `62.6%` from surrogates `−2.4%` / `−0.8%`, $p \le 2.4\times 10^{-4}$), stayed invariant to **<1%** down to 8 electrodes, and revealed a **conserved reverberating regime** across both hardware platforms ($\hat{m}_{\text{MR}}^{\text{cross}} = 0.980$, $\tau=199\text{ ms}$ on Braingeneers; $0.993$, $\tau=576\text{ ms}$ on older FinalSpark organoids).
