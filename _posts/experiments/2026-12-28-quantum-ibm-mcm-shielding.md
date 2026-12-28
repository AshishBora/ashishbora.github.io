---
layout: post
title: "Can we stop a quantum computer from losing information while measuring its qubits mid-calculation?"
date: 2026-12-28 08:20:00 -0800
categories: experiments
---

*AI-assisted remote science note · Instruments: [IBM Quantum Heron r2 (`ibm_fez` & `ibm_kingston`)](https://quantum.ibm.com/) (Tier A Open Plan) · [Working Preprint (PDF)]({{ "/assets/experiments/quantum-ibm-mcm/paper.pdf" | relative_url }}) · [All Experiments]({{ "/experiments/" | relative_url }})*

### What Question Was Probed
Future error-corrected quantum computers must measure *some* qubits in the middle of a calculation without disturbing the *other* ("spectator") qubits that are still computing. We tested a sensitive quantum phase transition ("$U(1)$ charge sharpening") on real superconducting chips to see how mid-circuit measurements behave at scale (up to 54 qubits) and how to protect spectator qubits from errors.

### What Experiment Was Run
Using the free IBM Quantum Open Plan, we ran **258 zero-SWAP circuits (264,192 real quantum shots)** across **two separate 156-qubit IBM Heron r2 quantum processors** (`ibm_fez` and `ibm_kingston`) in just **82 seconds** of QPU time. We ran a 3-arm controlled ablation comparing bare mid-circuit measurements, zero-readout idle delays, and active "dynamical decoupling" (XY4) shielding pulses on spectator qubits, alongside classical Matrix Product State (MPS) decoding benchmarks.

![Three-arm MCM dynamical decoupling ablation on ibm_fez and cross-chip replication on ibm_kingston]({{ "/assets/experiments/quantum-ibm-mcm/fig.png" | relative_url }})

### Headline Discovery
Turning on *any* mid-circuit measurements caused an immediate **5× to 8× jump in quantum charge leakage** across every chip size tested (12 to 54 qubits). Our 3-arm control experiment proved **~75–80%** of that jump comes from spectator qubits decaying ($T_1$ relaxation) while waiting for the slow readout window, and **~20–25%** comes from active readout-pulse disturbance. Applying **XY4 shielding pulses to spectator qubits during readout cut leakage by 21%–34%**—beating even a quiet zero-readout pause—and let `ibm_kingston` match the ideal noiseless theoretical limit (`0.716` vs. `0.718`), while classical MPS truncation error blew up **12.5×** from 12 to 54 qubits.

[Download Full Preprint (PDF)]({{ "/assets/experiments/quantum-ibm-mcm/paper.pdf" | relative_url }})
