---
layout: post
title: "Can AI still predict fusion reactor collapses weeks later after the reactor walls have changed?"
date: 2026-12-28 08:50:00 -0800
categories: experiments
---

*AI-assisted remote science note · Instrument: [GOLEM Tokamak (CTU Prague)](http://golem.fjfi.cvut.cz/) (Tier A/B) · [Working Preprint (PDF)]({{ "/assets/experiments/plasma-disrupt-transfer/paper.pdf" | relative_url }}) · [All Experiments]({{ "/experiments/" | relative_url }})*

### What Question Was Probed
Machine-learning models that predict sudden plasma collapses ("disruptions") in fusion reactors work well the week they are trained, but routinely fail weeks later when the reactor walls age or change condition—a major safety hurdle for future reactors like ITER and SPARC. How can we make disruption predictors stay reliable across unseen reactor campaigns?

### What Experiment Was Run
We compiled **1,541 real GOLEM tokamak discharges** spanning **25 separate campaigns over 4 months** and evaluated models strictly on *future unseen campaigns* (Leave-One-Campaign-Out) using only the identical first 2 milliseconds of each plasma pulse to eliminate phase-leakage shortcuts.

![Cross-campaign disruption forecasting and Online ACI coverage across 1,541 GOLEM discharges]({{ "/assets/experiments/plasma-disrupt-transfer/fig.png" | relative_url }})

### Headline Discovery
Standard ML on raw sensor signals suffered a severe **−13.8% accuracy drop** (`AUROC 0.949 → 0.811`) on unseen campaigns, and static conformal uncertainty bands collapsed to just **25–30% coverage** during wall-conditioning shifts. Switching to **dimensionless physics features** (electric-field-to-Dreicer ratio, safety-factor proxy, MHD spectral entropy) completely restored cross-campaign accuracy (**`AUROC 0.950`**), while **Online Adaptive Conformal Inference (ACI)** kept safety coverage steady (**`91.6%`** vs. `77.6%` static). Crucially, we also proved a subtle trap: naively Z-scoring physics features on each new campaign *destroys* performance (`0.950 → 0.262`) because physical stability limits are absolute, not relative.
