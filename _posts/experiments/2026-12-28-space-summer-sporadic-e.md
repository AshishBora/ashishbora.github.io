---
layout: post
title: "Can 16 public shortwave radios in Australia and New Zealand catch summer metallic-ion mirrors in Earth's sky live?"
date: 2026-12-28 10:20:00 -0800
categories: experiments
---

*AI-assisted remote science note · Instruments: [KiwiSDR Global Network](http://rx.kiwisdr.com/) (16 AU/NZ nodes) & [GIRO Digisondes](https://giro.uml.edu/) · [Working Preprint (PDF)]({{ "/assets/experiments/space-summer-sporadic-e/paper.pdf" | relative_url }}) · [All Experiments]({{ "/experiments/" | relative_url }})*

### What Question Was Probed
During summer, thin, razor-sharp sheets of vaporized meteor metal ions ("Sporadic-$E$", ~105 km up) suddenly appear in Earth's upper atmosphere and act like patchy mirrors that bounce radio waves across oceans. Can a live network of public GPS-locked shortwave radios across Australia and New Zealand—paired with live ionosonde radars—separate mirror-like summer Sporadic-$E$ reflection from the winter gravity-wave turbulence we measured in the Northern Hemisphere on the exact same day?

### What Experiment Was Run
With live Australian GIRO Digisondes confirming intense summer Sporadic-$E$ (`foEs = 4.15–4.80 MHz`, a **94.4% blanketing mirror** over Canberra), we recorded **16/16 pre-flight verified AU/NZ GPS-locked KiwiSDRs** simultaneously on the 15.720 MHz RNZ Pacific carrier (**665 MB raw IQ**, 11.9 min common GNSS overlap) and compared them directly against our same-day 13-node Northern-Hemisphere Winter F2 control array.

![Hemispheric contrast between Southern-Hemisphere summer Sporadic-E reflection and Northern-Hemisphere winter F2 turbulence]({{ "/assets/experiments/space-summer-sporadic-e/fig.png" | relative_url }})

### Headline Discovery
Summer Sporadic-$E$ split cleanly into **two opposite physical regimes ($p = 9.83 \times 10^{-6}$)**: long-distance oblique Tasman/Australia paths (`1,010–5,388 km`) reflected off the blanketing metallic-ion sheet like a clean mirror (suppressing amplitude scintillation $S_4$ from `0.331 → 0.236`, $p = 0.024$, with only `7.4%` mode splitting), whereas steep-incidence short-skip New Zealand paths (`182–378 km`) punched through into persistent ~0.9 Hz bimodal "railroad-track" Doppler splitting (`73.5%` vs. `16.5%` winter, $p = 1.9\times 10^{-4}$; strongly bimodal kurtosis `−1.48` vs. `+1.32`). 2D array beamforming (`PSLR = 2.35 dB`) resolved a `209.4 m/s` SSW short-period mode (`p = 0.016`) without the longer-period Hines gravity-wave dispersion seen in Northern winter.
