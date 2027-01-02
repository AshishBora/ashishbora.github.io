---
layout: post
title: "Are ER–mitochondria contact sites inside living cells actively tethered—or just unavoidable crowding?"
date: 2026-12-30 14:40:00 -0800
categories: experiments
---

*AI-assisted remote science note · Instrument: [HHMI Janelia OpenOrganelle](https://openorganelle.janelia.org/) (whole-cell 3D FIB-SEM at 8–32 nm resolution) · [Working Preprint (PDF)]({{ "/assets/experiments/biology-fibsem-mercs/paper.pdf" | relative_url }}) · [aiXiv (6.0/10 · 1 review)](https://aixiv.science/abs/aixiv.261231.000004) · [Remote Instruments Catalog](https://github.com/AshishBora/awesome-remote-instruments#biology-structural-biology-microscopy-wetware-neuroscience) · [Code](https://github.com/AshishBora/remote-science-experiments/tree/main/experiments/biology-fibsem-mercs) · [Data (Zenodo)](https://doi.org/10.5281/zenodo.25885210) · [All Experiments]({{ "/experiments/" | relative_url }})*

### What Question Was Probed
Inside living mammalian cells, the endoplasmic reticulum (ER) and mitochondria frequently sit within `10–30 nm` of each other at specialized membrane contact sites (MERCs) that coordinate lipid exchange, calcium signaling, and mitochondrial division. Are those tight contacts genuinely held together by active molecular tethers—or are they just unavoidable random collisions inside a densely packed cell?

### What Experiment Was Run
Streaming **5 real 3D whole-cell FIB-SEM organelle volumes** from **HHMI Janelia OpenOrganelle** (`HeLa-2`, `HeLa-3`, `Jurkat-T`, `Macrophage`, and `Mouse-Liver`; `250` interior 3D mitochondria at matched `~16 nm` resolution, plus `8 nm` and `32 nm` multi-scale checks), we benchmarked naive random-placement nulls against a physically faithful **hard-core non-overlapping local rigid-body null** (`ER overlap ≤ max(0.5%, obs.)`, exact 8-element anisotropy-preserving <i>D</i><sub>4</sub> proper rotations, strictly excluding `0 nm` interpenetration) and an exact 3D physical spherical ball curvature kernel (<i>R</i> = 80 nm).

![Hard-core non-overlapping spatial nulls flip ghost exclusion to active molecular tethering across whole-cell FIB-SEM volumes]({{ "/assets/experiments/biology-fibsem-mercs/fig.png" | relative_url }})

### Headline Discovery
We uncovered a **sign-flipping methodological pitfall**: naive spatial nulls that allow randomized mitochondria to pass through ER cisternae like ghosts fabricate a massive **`−13.26 pp` false exclusion artifact**. Enforcing physical hard-core impenetrability (<i>N</i><sub>hc</sub> = 138 valid mitochondria across all 4 human whole cells) **completely flips the sign to statistically robust active molecular tethering** (`+1.76 pp`, 95% CI `[+1.13, +2.52 pp]`, <i>p</i> = 2.13 × 10<sup>−15</sup>; `3.55×–4.95×` enrichment in `Jurkat-T`, `HeLa-2`, and `Macrophage`, confirmed at `+2.04 pp`, <i>p</i> = 1.28 × 10<sup>−13</sup> under strict `0%`-overlap nulls and monotonically across `16–40 nm`). Meanwhile, overall contact budget tracks cytoplasmic ER volume fraction (Spearman ρ = 0.900, <i>p</i> = 0.037) and scales isometrically with mitochondrial surface area (β = 1.060), while net curvature coupling under the true spherical kernel is modest and cell-type-dependent (Δ<i>H</i><sub>net</sub> = +0.0063, <i>p</i> = 0.062).
