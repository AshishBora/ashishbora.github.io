---
layout: post
title: "Do rapid stellar flares on small red stars cluster in chains—and how badly do they contaminate JWST exoplanet spectra?"
date: 2026-12-28 10:00:00 -0800
categories: experiments
---

*AI-assisted remote science note · Instruments: [NASA TESS (20-s fast cadence)](https://mast.stsci.edu/) & [Zwicky Transient Facility (ZTF)](https://ztf.snad.space/) · [Working Preprint (PDF)]({{ "/assets/experiments/astronomy-mdwarf-flares/paper.pdf" | relative_url }}) · [All Experiments]({{ "/experiments/" | relative_url }})*

### What Question Was Probed
The James Webb Space Telescope (JWST) searches for atmospheres on rocky exoplanets orbiting small red stars (M-dwarfs like TRAPPIST-1, LHS 1140, and Proxima Cen). But M-dwarfs erupt in sudden stellar flares that can masquerade as planetary atmospheric signals. Do these flares happen randomly or in rapid sympathetic chains, how badly do standard 2-minute telescope exposures blur out their peaks, and how strongly do they bias JWST infrared spectra?

### What Experiment Was Run
We analyzed **4,178,326 real 20-second NASA TESS space-telescope measurements** (41 fast-cadence sectors through late-2026 Sectors 99–109) paired with **7,653 real multi-color ZTF ground epochs** across **23 M-dwarf stars** (19 JWST rocky-planet hosts + 4 active flare benchmarks), resolving **527 fast flares** and **479 inter-flare waiting times**.

![Dynamo-regime split in sympathetic M-dwarf flare cascades across 20-second NASA TESS light curves]({{ "/assets/experiments/astronomy-mdwarf-flares/fig.png" | relative_url }})

### Headline Discovery
We found a **2.4σ dynamo-regime split** ($p < 0.018$): partially-convective early/young M-dwarfs (`AU Mic`, `GJ 1243`, `EV Lac`) erupt in clustered **sympathetic cascades** (Weibull $k = 0.864$; `AU Mic` $k = 0.785$, boosting 3-hour JWST transit second-flare risk by **1.44×**), whereas fully-convective late M-dwarfs (`Proxima Cen`, `Wolf 359`, `YZ CMi`) erupt purely randomly ($k = 1.025$). Moreover, **72%** of flares rise faster than TESS's standard 2-minute cadence (median 80 s), causing 2-minute exposures to understate peak amplitudes by **1.66× median (2.52× at 90th pct)**, and ZTF color ratios reveal **$4{,}500\text{–}4{,}855\text{ K}$ warm faculae/cool flares** that inject **3.2× more JWST infrared ($4.5\ \mu\text{m}$) contamination** than the standard $9{,}000\text{ K}$ flare assumption.
