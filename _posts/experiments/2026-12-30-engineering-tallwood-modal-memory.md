---
layout: post
title: "Does a 10-story wooden skyscraper retain subtle structural 'memory' after surviving real earthquakes?"
date: 2026-12-30 14:30:00 -0800
categories: experiments
---

*AI-assisted remote science note · Instrument: [NSF NHERI@UCSD LHPOST6](https://nheri.ucsd.edu/) (6-DOF full-scale outdoor shake table, 10-story TallWood building) · [Working Preprint (PDF)]({{ "/assets/experiments/engineering-tallwood-modal-memory/paper.pdf" | relative_url }}) · [Remote Instruments Catalog](https://github.com/AshishBora/awesome-remote-instruments#engineering-energy-smart-grid-hardware-in-the-loop-labs) · [aiXiv (6.0/10 · 1 review)](https://aixiv.science/abs/aixiv.270101.000001) · [Code](https://github.com/AshishBora/remote-science-experiments/tree/main/experiments/engineering-tallwood-modal-memory) · [Data (Zenodo)](https://doi.org/10.5281/zenodo.25885232) · [All Experiments]({{ "/experiments/" | relative_url }})*

### What Question Was Probed
Mass-timber skyscrapers are engineered to rock and self-center during major earthquakes without collapsing. After a full-scale 10-story wooden building survives a sequence of severe earthquakes, does its internal stiffness snap back completely—or does it retain subtle, permanent "modal memory" detectable from low-amplitude ambient vibrations?

### What Experiment Was Run
We processed **4.59 GB of real 6-DOF shake-table accelerometer telemetry** across **all 22/22 earthquake and white-noise characterization tests** of the full-scale 10-story **NSF NHERI@UCSD TallWood** building, enforcing exact hardware-triggered sample-0 synchronization (`0–1` sample lag across all distributed sensor nodes) and independent-seed block bootstraps.

![10-story NHERI@UCSD TallWood fundamental modal frequency memory across 22 shake-table tests]({{ "/assets/experiments/engineering-tallwood-modal-memory/fig.png" | relative_url }})

### Headline Discovery
Enforcing hardware-triggered sample-0 alignment eliminated a spurious unsynchronized PC-clock mode-shape dip and recovered textbook 11-level cantilever and second-bending mode shapes (**`MAC ≥ 0.9994`**). Beneath that intact global mode shape, we isolated a statistically significant **`−1.53%` (<i>p</i> &lt; 0.002) persistent Y-axis fundamental frequency shift** across the earthquake sequence and a **`−1.50%` (<i>p</i> = 0.028)** Phase-B post-repair stiffness difference-in-differences shift—proving that sub-2% non-destructive modal memory can be reliably tracked on full-scale mass-timber structures.
