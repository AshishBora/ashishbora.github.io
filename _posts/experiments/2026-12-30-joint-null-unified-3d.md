---
layout: post
title: "Can one unified physical-null and Gaussian-process framework stop false discoveries across 3D cells, battery nano-CT, muons, organoids, and quantum chips?"
date: 2026-12-30 22:02:00 -0800
categories: experiments
---

*AI-assisted cross-domain remote science note · Instruments: [HHMI Janelia OpenOrganelle](https://openorganelle.janelia.org/), [CZII CryoET](https://www.cryoetportal.org/), [3D Battery Nano-CT](https://doi.org/10.5281/zenodo.12633623), [PSI SµS](https://www.psi.ch/en/user-office) &amp; [ISIS µSR](https://www.isis.stfc.ac.uk/), [IBM Quantum](https://quantum.ibm.com/) · [Working Preprint (PDF)]({{ "/assets/experiments/joint-null-unified-3d/paper.pdf" | relative_url }}) · [Remote Instruments Catalog](https://github.com/AshishBora/awesome-remote-instruments) · [aiXiv (6.0/10 · 1 review)](https://aixiv.science/abs/aixiv.270101.000003) · [Code](https://github.com/AshishBora/remote-science-experiments/tree/main/experiments/joint-null-unified-3d) · [Data (Zenodo)](https://doi.org/10.5281/zenodo.25886346) · [All Experiments]({{ "/experiments/" | relative_url }})*

### What Question Was Probed
Across nanoscale 3D microscopy, synchrotron battery imaging, muon-spin spectroscopy, brain organoids, and superconducting quantum chips, automated discovery pipelines fail in two recurring ways: naive spatial nulls allow objects to overlap like ghosts (and fail completely in jammed 3D volumes), while white-noise statistical tests hallucinate discoveries whenever background noise is temporally or spatially correlated. Can one unified physical-null + Gaussian-process model-selection framework solve both failure modes across five completely different scientific modalities?

### What Experiment Was Run
Combining Biology's FFT-exact **jammed-medium local-patch hard-core <i>D</i><sub>4</sub> cavity null** with Quantum's length-scale-constrained **Gaussian-process quasi-BIC (ΔqBIC<sub>GP</sub>)** and Materials' nested screening suite, we tested all five modalities: 5 whole-cell HHMI OpenOrganelle FIB-SEM volumes (including jammed `17.3%`-ER mouse liver), 128 nm 3D Li-ion battery cathode Nano-CT, 22 Cryo-ET/FIB-SEM/battery radial <i>g</i>(<i>r</i>) curves, 15 PSI/ISIS µSR histograms + operando battery XRD, 17 human brain organoid MEA recordings, and 100-qubit IBM Heron r2 drift streams.

![Jammed 3D local-patch hard-core D4 sign flip across whole-cell FIB-SEM and 128 nm Li-ion battery Nano-CT with planted-contact power audit]({{ "/assets/experiments/joint-null-unified-3d/fig.png" | relative_url }})

### Headline Discovery
On jammed 3D volumes where global rigid-body placement fails (`0.0%`), local-patch <i>D</i><sub>4</sub> cavity nulls achieved **`100.0%` placement** and reproduced the exact excluded-volume sign flip on BOTH mouse liver (`−10.56 pp` ghost → `+18.48 pp`, `13.43×`) and 128 nm Li-ion battery cathodes (`−7.94 pp` ghost → `+29.72 pp`, `5.68×`), verified at **`0/46` (`0.0%`) unplanted FPR and `91/91` (`100.0%`) planted power**. Meanwhile, length-scale-constrained ΔqBIC<sub>GP</sub> slashed Cryo-ET <i>g</i>(<i>r</i>) false positives from `100%` to **`0/14`**, eliminated µSR correlated-ripple false positives to **`0/14`** under `1/f` kernels while proving unconstrained GPs collapse signal power to `0%–8%`, separated slow drift in `11/17` organoids, and cut 250-trial QPU correlated-null false positives from `18.80%` to **`0.00%`** (`93.3%` power).
