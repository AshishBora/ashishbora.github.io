---
layout: post
title: "Do 'dynamic' mid-circuit measurements actually beat standard quantum circuits at 100 qubits?"
date: 2026-12-30 14:35:00 -0800
categories: experiments
---

*AI-assisted remote science note · Instrument: [IBM Quantum Open Plan](https://quantum.ibm.com/) (live 156-qubit `ibm_fez` and `ibm_kingston` Heron r2 processors) · [Working Preprint (PDF)]({{ "/assets/experiments/quantum-dynamic-crossover/paper.pdf" | relative_url }}) · [aiXiv (7.0/10 · 1 review)](https://aixiv.science/abs/aixiv.261231.000005) · [Remote Instruments Catalog](https://github.com/AshishBora/awesome-remote-instruments#quantum-computing-quantum-hardware-real-qpus) · [Code](https://github.com/AshishBora/remote-science-experiments/tree/main/experiments/quantum-dynamic-crossover) · [Data (Zenodo)](https://doi.org/10.5281/zenodo.25885488) · [All Experiments]({{ "/experiments/" | relative_url }})*

### What Question Was Probed
In theory, "dynamic circuits"—measuring helper qubits mid-flight and applying real-time classical feed-forward corrections—can prepare giant entangled GHZ states in constant depth, outperforming standard unitary circuits whose gate depth grows with qubit count. On today's real 156-qubit superconducting processors, at what system size <i>N</i>* does dynamic state preparation actually beat unitary preparation?

### What Experiment Was Run
Running live on two physical 156-qubit IBM Heron r2 chips (**`ibm_fez`** and **`ibm_kingston`**; **153,600 real shots**, 46 s QPU time), we executed matched 2D heavy-hex unitary vs. dynamic (`if_else` feed-forward + active reset) GHZ state-preparation benchmarks up to **<i>N</i> = 100 qubits**, verified exact feed-forward logic, and quantified parity coherence and genuine multipartite entanglement with 400-resample bootstrap 95% confidence intervals.

![Live 100-qubit IBM Heron r2 dynamic vs. unitary GHZ state-preparation crossover benchmark]({{ "/assets/experiments/quantum-dynamic-crossover/fig.png" | relative_url }})

### Headline Discovery
On current Heron r2 hardware, the dynamic-vs-unitary crossover has **not yet arrived up to 100 qubits (<i>N</i>* &gt; 100)**: unitary heavy-hex preparation maintains strictly higher fidelity across the entire 100-qubit regime, delivering **`2.20×` higher certified 24-qubit genuine multipartite entanglement** (`0.569` unitary vs. `0.258` dynamic). Mid-circuit measurement error and classical feed-forward latency still outweigh the saved two-qubit gate depth, pinpointing the concrete hardware readout thresholds required for dynamic circuits to win on 2D heavy-hex lattices.
