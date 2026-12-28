---
layout: post
title: "Do hot plasma 'blobs' at the edge of a fusion reactor erupt randomly—or in correlated avalanches?"
date: 2026-12-28 10:10:00 -0800
categories: experiments
---

*AI-assisted remote science note · Instrument: [GOLEM Tokamak (CTU Prague)](http://golem.fjfi.cvut.cz/) (307 multi-isotope probe discharges) · [Working Preprint (PDF)]({{ "/assets/experiments/plasma-golem-sol-blobs/paper.pdf" | relative_url }}) · [All Experiments]({{ "/experiments/" | relative_url }})*

### What Question Was Probed
At the outer edge ("scrape-off layer") of a fusion tokamak, hot filaments of plasma called "blobs" peel off and slam into the reactor walls—the primary driver of wall erosion in ITER and SPARC. Do these blobs obey a single universal statistical law ($K = 1.5 S^2 + 3$) across different fuels (Hydrogen, Deuterium, Helium), and do they arrive randomly or in correlated avalanches?

### What Experiment Was Run
We harvested **307 real multi-isotope discharges** (`152` Helium, `111` Hydrogen, `44` Deuterium) from the **GOLEM Tokamak** equipped with $1\,\text{MHz}$ **Ball-Pen + Langmuir** probes (measuring fast electron temperature and density simultaneously) and **Double-Rake** radial probe arrays ($n = 148$).

![Multi-isotope skewness-kurtosis scaling of scrape-off layer plasma blobs across 307 GOLEM tokamak discharges]({{ "/assets/experiments/plasma-golem-sol-blobs/fig.png" | relative_url }})

### Headline Discovery
Real edge plasma blobs decisively depart from the ideal $a = 1.5$ Gamma-blob law—following a much steeper **$K = 2.76 S^2 + 3.96$** ($R^2 = 0.695$, and $K = 2.90 S^2 + 2.81$ for $1\,\text{MHz}$ electron temperature) that steepens sharply from Hydrogen ($a=2.39$) to Helium ($a=6.74$) while Deuterium remains near-Gaussian. Waiting times between blobs prove **avalanche / self-organized criticality (SOC) clustering** in **85.3%** of discharges (median Weibull $k_W = 0.729$, $p = 5.1\times 10^{-26}$), turbulent radial flux scales strongly with edge safety factor ($\rho = +0.524$, $p = 1.1\times 10^{-21}$), and radial probe arrays show kurtosis jumping outward from `7.5` to `17.8` near the wall.
