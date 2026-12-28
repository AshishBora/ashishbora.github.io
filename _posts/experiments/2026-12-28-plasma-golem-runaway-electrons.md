---
layout: post
title: "Does magnetic turbulence inside a fusion reactor make \"runaway\" electrons worse—or protect against them?"
date: 2026-12-28 08:10:00 -0800
categories: experiments
---

*AI-assisted remote science note · Instrument: [GOLEM Tokamak (CTU Prague)](http://golem.fjfi.cvut.cz/) (Tier A/B) · [Working Preprint (PDF)]({{ "/assets/experiments/plasma-golem/paper.pdf" | relative_url }}) · [All Experiments]({{ "/experiments/" | relative_url }})*

### What Question Was Probed
Inside a donut-shaped fusion reactor (tokamak), strong electric fields can accelerate electrons to near the speed of light—forming "runaway electron" beams that can damage reactor walls. Scientists want to know how natural magnetic ripples (MHD turbulence) interact with these runaway electrons and whether switching between hydrogen and deuterium fuel changes the risk.

### What Experiment Was Run
We harvested **610 real plasma discharges** (**473** with full simultaneous 1-million-samples-per-second hard X-ray scintillator and magnetic-coil recordings) from the remotely accessible **GOLEM Tokamak** at Czech Technical University in Prague, spanning both hydrogen ($\text{H}_2$) and deuterium ($\text{D}_2$) fuel, and paired causal temporal-ordering tests with multi-objective Gaussian-process surrogate modeling.

![Causal MHD-to-HXR coupling across 473 GOLEM tokamak discharges]({{ "/assets/experiments/plasma-golem/fig.png" | relative_url }})

### Headline Discovery
Magnetic turbulence bursts preceded hard X-ray runaway-electron bursts in **99.76% of discharges (424 out of 425)** by a median of **4.36 milliseconds** ($p = 2.26 \times 10^{-71}$) — and stronger magnetic turbulence actually **suppressed runaway X-ray blasts by 4× to 25×** ($\rho = -0.480$, $p = 1.20 \times 10^{-28}$) by shaking loose the seed electrons before they could avalanche. We also measured a sharp isotope effect: deuterium produced **2.25× stronger plasma pulses** but **2.80× more runaway X-rays** than hydrogen, and showed that reactor wall-conditioning drift shifts X-ray behavior significantly from week to week.

[Download Full 4-Page Preprint (PDF)]({{ "/assets/experiments/plasma-golem/paper.pdf" | relative_url }})
