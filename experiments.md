---
layout: page
title: Experiments
permalink: /experiments/
description: "36 real-instrument remote science studies across 11 disciplines plus Cross-Domain flagships (IBM QPUs, tokamaks, synchrotrons, telescopes, brain organoids, IoT/RF arrays, neuromorphic silicon) with 35 open preprints on aiXiv."
---

<style>
.exp-intro {
  margin-bottom: 18px;
  font-size: 14.5px;
  color: #475569;
  line-height: 1.55;
}
.exp-filters {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 20px;
  padding-bottom: 12px;
  border-bottom: 1px solid #e2e8f0;
}
.exp-filter-btn {
  border: 1px solid #e2e8f0;
  background: #f8fafc;
  color: #475569;
  font-size: 13px;
  font-weight: 600;
  padding: 5px 13px;
  border-radius: 999px;
  cursor: pointer;
  transition: background 0.15s, color 0.15s, border-color 0.15s;
}
.exp-filter-btn:hover {
  border-color: #cbd5e1;
  color: #0f172a;
}
.exp-filter-btn.active {
  background: #0f172a;
  color: #ffffff;
  border-color: #0f172a;
}
.exp-list {
  display: flex;
  flex-direction: column;
  gap: 18px;
}
.exp-card {
  display: grid;
  grid-template-columns: 200px 1fr;
  gap: 18px;
  padding: 16px;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  background: #ffffff;
  transition: border-color 0.15s, box-shadow 0.15s;
}
.exp-card:hover {
  border-color: #cbd5e1;
  box-shadow: 0 3px 12px rgba(15, 23, 42, 0.05);
}
.exp-card.hidden {
  display: none;
}
.exp-thumb {
  display: block;
  width: 200px;
  height: 136px;
  border-radius: 6px;
  overflow: hidden;
  border: 1px solid #e2e8f0;
  background: #f8fafc;
}
.exp-thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
.exp-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 7px;
}
.exp-badge {
  font-size: 11px;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 999px;
  background: #f1f5f9;
  color: #334155;
  border: 1px solid #e2e8f0;
}
.exp-badge.inst {
  background: #eff6ff;
  color: #1d4ed8;
  border-color: #bfdbfe;
}
a.exp-badge.inst {
  text-decoration: none;
  transition: background 0.15s, border-color 0.15s;
}
a.exp-badge.inst:hover {
  background: #dbeafe;
  border-color: #93c5fd;
  color: #1e40af;
}
.exp-badge.preprint {
  background: #ecfdf5;
  color: #047857;
  border-color: #a7f3d0;
}
.exp-badge.src-live {
  background: #dcfce7;
  color: #166534;
  border-color: #86efac;
}
.exp-badge.src-open {
  background: #f0f9ff;
  color: #0369a1;
  border-color: #bae6fd;
}
.exp-badge.src-comp {
  background: #f5f3ff;
  color: #6d28d9;
  border-color: #ddd6fe;
}
.exp-source-filters {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-top: -10px;
  margin-bottom: 18px;
  padding-bottom: 12px;
  border-bottom: 1px solid #e2e8f0;
}
.exp-filter-label {
  font-size: 12px;
  font-weight: 600;
  color: #64748b;
  margin-right: 4px;
}
.exp-badge.aixiv-score {
  background: #fef3c7;
  color: #92400e;
  border-color: #fde68a;
}
.exp-main h3 {
  margin: 0 0 6px;
  font-size: 17px;
  font-weight: 600;
  line-height: 1.3;
}
.exp-main h3 a {
  color: #0f172a;
  text-decoration: none;
}
.exp-main h3 a:hover {
  color: #2563eb;
}
.exp-desc {
  margin: 0 0 10px;
  font-size: 14px;
  color: #475569;
  line-height: 1.5;
}
.exp-links {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}
.exp-link {
  display: inline-block;
  font-size: 13px;
  font-weight: 600;
  padding: 4px 11px;
  border-radius: 6px;
  border: 1px solid #cbd5e1;
  color: #0f172a;
  text-decoration: none;
  background: #ffffff;
}
.exp-link:hover {
  background: #f1f5f9;
  border-color: #94a3b8;
}
.exp-link.primary {
  background: #0f172a;
  color: #ffffff;
  border-color: #0f172a;
}
.exp-link.primary:hover {
  background: #1e293b;
}
@media (max-width: 640px) {
  .exp-card {
    grid-template-columns: 1fr;
  }
  .exp-thumb {
    width: 100%;
    height: 160px;
  }
}
</style>

<p class="exp-intro">
  AI-assisted empirical experiments designed, adversarially audited, and run remotely on <strong>free, real physical scientific instruments</strong>—including superconducting quantum processors, seafloor volcano observatories, living human brain organoids, cryo-electron microscopes, synchrotron &amp; muon/neutron beamlines, global meteor &amp; radio antenna networks, multi-city IoT testbeds, robotic arms, fusion tokamaks, analog neuromorphic chips, and space telescopes. These are unpublished working preprints backed by archived raw instrument data (see also <a href="https://github.com/AshishBora/awesome-remote-instruments"><strong>awesome-remote-instruments</strong></a>).
</p>

<div class="exp-filters" id="expFilters">
  <button class="exp-filter-btn active" data-filter="all">All (36)</button>
  <button class="exp-filter-btn" data-filter="cross-domain">Cross-Domain (4)</button>
  <button class="exp-filter-btn" data-filter="biology">Biology &amp; Wetware (4)</button>
  <button class="exp-filter-btn" data-filter="quantum">Quantum Hardware (4)</button>
  <button class="exp-filter-btn" data-filter="astronomy">Astronomy (4)</button>
  <button class="exp-filter-btn" data-filter="space">Space &amp; Ionosphere (4)</button>
  <button class="exp-filter-btn" data-filter="plasma">Plasma &amp; Fusion (3)</button>
  <button class="exp-filter-btn" data-filter="materials">Materials (3)</button>
  <button class="exp-filter-btn" data-filter="wireless">Wireless &amp; IoT (3)</button>
  <button class="exp-filter-btn" data-filter="earth">Earth &amp; Ocean (2)</button>
  <button class="exp-filter-btn" data-filter="robotics">Robotics (2)</button>
  <button class="exp-filter-btn" data-filter="neuromorphic">Neuromorphic (2)</button>
  <button class="exp-filter-btn" data-filter="engineering">Engineering &amp; HIL (1)</button>
</div>

<div class="exp-source-filters" id="expSourceFilters">
  <span class="exp-filter-label">Data Source:</span>
  <button class="exp-filter-btn active" data-source-filter="all">All (36)</button>
  <button class="exp-filter-btn" data-source-filter="live">Live Hardware (9)</button>
  <button class="exp-filter-btn" data-source-filter="open-data">Open Instrument Data (26)</button>
  <button class="exp-filter-btn" data-source-filter="computational">Computational Study (1)</button>
</div>

<div class="exp-list">

  <!-- Wave 7 — 1. Cross-Domain: CRC-6 Online Conformal Risk Control -->
  <div class="exp-card" data-source="open-data" data-domain="cross-domain">
    <a class="exp-thumb" href="{% post_url experiments/2026-12-30-joint-crc6-conformal-hardware %}">
      <img src="{{ "/assets/experiments/joint-crc6-conformal-hardware/fig.png" | relative_url }}" alt="Cross-testbed marginal calibration error and active-regime miscoverage across 8 physical hardware streams" />
    </a>
    <div class="exp-main">
      <div class="exp-badges">
        <span class="exp-badge src-open">Open Instrument Data</span>
        <span class="exp-badge">Cross-Domain</span>
        <a class="exp-badge inst" href="https://cloudgripper.org/" target="_blank" rel="noopener">KTH CloudGripper &#8599;</a>
        <a class="exp-badge inst" href="https://www.iot-lab.info/" target="_blank" rel="noopener">FIT IoT-LAB &#8599;</a>
        <a class="exp-badge inst" href="http://golem.fjfi.cvut.cz/" target="_blank" rel="noopener">GOLEM / MAST &#8599;</a>
        <a class="exp-badge inst" href="https://www.auger.org/opendata" target="_blank" rel="noopener">Pierre Auger &#8599;</a>
        <a class="exp-badge inst" href="https://www.designsafe-ci.org/" target="_blank" rel="noopener">NSF NHERI &#8599;</a>
        <a class="exp-badge inst" href="https://quantum.ibm.com/" target="_blank" rel="noopener">IBM Quantum &#8599;</a>
        <span class="exp-badge aixiv-score">aiXiv Review: 6/10 (1 review)</span>
      </div>
      <h3><a href="{% post_url experiments/2026-12-30-joint-crc6-conformal-hardware %}">Which self-calibrating safety algorithms actually survive real delays, clipping, and jamming across six physical hardware testbeds?</a></h3>
      <p class="exp-desc">Uniting 73,046 real observations across 11 hardware streams and 6 testbeds under one frozen hyperparameter set, we prove an exact clipped-and-delayed conformal bound (0/44 violations) and map the hardware Pareto frontier: PID-ACI wins delayed marginal calibration, Contact-ACI wins delayed sharpness and burst control, and Alarm-Latched ACI boosts jamming TPR 8.9× while unlatching cleanly on permanent benign shifts.</p>
      <div class="exp-links">
        <a class="exp-link primary" href="{% post_url experiments/2026-12-30-joint-crc6-conformal-hardware %}">Overview</a>
        <a class="exp-link" href="{{ "/assets/experiments/joint-crc6-conformal-hardware/paper.pdf" | relative_url }}">Preprint (PDF)</a>
        <a class="exp-link" href="https://aixiv.science/abs/aixiv.270101.000002" target="_blank" rel="noopener">aiXiv</a>
        <a class="exp-link" href="https://github.com/AshishBora/remote-science-experiments/tree/main/experiments/joint-crc6-conformal-hardware" target="_blank" rel="noopener">Code</a>
        <a class="exp-link" href="https://doi.org/10.5281/zenodo.25886331" target="_blank" rel="noopener">Data (Zenodo)</a>
        <a class="exp-link" href="https://github.com/AshishBora/awesome-remote-instruments" target="_blank" rel="noopener">Instruments Catalog &#8599;</a>
      </div>
    </div>
  </div>

  <!-- Wave 7 — 2. Cross-Domain: Wetware x Live BrainScaleS-2 x 100q IBM Heron -->
  <div class="exp-card" data-source="open-data" data-domain="cross-domain">
    <a class="exp-thumb" href="{% post_url experiments/2026-12-30-joint-criticality-staggered %}">
      <img src="{{ "/assets/experiments/joint-criticality-staggered/fig.png" | relative_url }}" alt="Cross-substrate synchronization cascades, 4-color staggered suppression, and live BrainScaleS-2 power-rail control" />
    </a>
    <div class="exp-main">
      <div class="exp-badges">
        <span class="exp-badge src-open">Open Instrument Data</span>
        <span class="exp-badge">Cross-Domain</span>
        <a class="exp-badge inst" href="https://www.ebrains.eu/" target="_blank" rel="noopener">EBRAINS BrainScaleS-2 &#8599;</a>
        <a class="exp-badge inst" href="https://finalspark.com/" target="_blank" rel="noopener">FinalSpark &#8599;</a>
        <a class="exp-badge inst" href="https://braingeneers.gi.ucsc.edu/" target="_blank" rel="noopener">UCSC Braingeneers &#8599;</a>
        <a class="exp-badge inst" href="https://quantum.ibm.com/" target="_blank" rel="noopener">IBM Quantum &#8599;</a>
        <span class="exp-badge aixiv-score">aiXiv Review: 7/10 (1 review)</span>
      </div>
      <h3><a href="{% post_url experiments/2026-12-30-joint-criticality-staggered %}">Can graph-colored staggered driving tame correlated burst avalanches across living brain organoids, 65 nm analog silicon, and 100-qubit quantum chips?</a></h3>
      <p class="exp-desc">Across 16 live BrainScaleS-2 pools, 15 human brain organoids, and 100-qubit IBM Heron arrays, 4-color graph-staggered driving cuts burst clustering by −78.0% and spatial covariance C(1) by −85.7% (p = 3.05 × 10⁻⁵). An uncoupled power-rail control isolates 6.33× synaptic amplification, dead-zone homeostasis rescues 100% of super-additive 55.3% drift collapse, and ΔqBIC separates positive drift from pure organoid reverberation.</p>
      <div class="exp-links">
        <a class="exp-link primary" href="{% post_url experiments/2026-12-30-joint-criticality-staggered %}">Overview</a>
        <a class="exp-link" href="{{ "/assets/experiments/joint-criticality-staggered/paper.pdf" | relative_url }}">Preprint (PDF)</a>
        <a class="exp-link" href="https://aixiv.science/abs/aixiv.270101.000005" target="_blank" rel="noopener">aiXiv</a>
        <a class="exp-link" href="https://github.com/AshishBora/remote-science-experiments/tree/main/experiments/joint-criticality-staggered" target="_blank" rel="noopener">Code</a>
        <a class="exp-link" href="https://doi.org/10.5281/zenodo.25886339" target="_blank" rel="noopener">Data (Zenodo)</a>
        <a class="exp-link" href="https://github.com/AshishBora/awesome-remote-instruments" target="_blank" rel="noopener">Instruments Catalog &#8599;</a>
      </div>
    </div>
  </div>

  <!-- Wave 7 — 3. Cross-Domain: Sun-to-Pampa-to-Seafloor Planetary Closure -->
  <div class="exp-card" data-source="open-data" data-domain="cross-domain">
    <a class="exp-thumb" href="{% post_url experiments/2026-12-30-joint-planetary-storm-closure %}">
      <img src="{{ "/assets/experiments/joint-planetary-storm-closure/fig.png" | relative_url }}" alt="Planetary detectability boundary across six G3–G5 geomagnetic storms from L1 solar wind to seafloor cables and global fiber internet" />
    </a>
    <div class="exp-main">
      <div class="exp-badges">
        <span class="exp-badge src-open">Open Instrument Data</span>
        <span class="exp-badge">Cross-Domain</span>
        <a class="exp-badge inst" href="https://omniweb.gsfc.nasa.gov/" target="_blank" rel="noopener">NASA OMNI L1 &#8599;</a>
        <a class="exp-badge inst" href="https://www.auger.org/opendata" target="_blank" rel="noopener">Pierre Auger &#8599;</a>
        <a class="exp-badge inst" href="https://ooinet.oceanobservatories.org/" target="_blank" rel="noopener">NSF OOI &#8599;</a>
        <a class="exp-badge inst" href="https://www.mbari.org/project/soundscape-listening-room/" target="_blank" rel="noopener">MBARI MARS &#8599;</a>
        <a class="exp-badge inst" href="https://atlas.ripe.net/" target="_blank" rel="noopener">RIPE Atlas &#8599;</a>
        <span class="exp-badge aixiv-score">aiXiv Review: 6/10 (1 review)</span>
      </div>
      <h3><a href="{% post_url experiments/2026-12-30-joint-planetary-storm-closure %}">How deep into Earth do giant solar storms actually penetrate—from L1 solar wind down to seafloor cables and the global fiber internet?</a></h3>
      <p class="exp-desc">Fusing 9 physical instrument networks across six G3–G5 storms (2015–2026), we map a sharp planetary detectability boundary: Pierre Auger's 3,000 km² cosmic-ray scalers and polar NMDB couple tightly to ring-current −SYM-H (q = 0.0135), whereas seafloor observatories (0/26 BH-FDR, &lt; 1.57 dB/[100 nT/min]) and 356,932 live RIPE Atlas pings (0/21 positive GIC, ≤ +0.02 ms RTT) remain resiliently null.</p>
      <div class="exp-links">
        <a class="exp-link primary" href="{% post_url experiments/2026-12-30-joint-planetary-storm-closure %}">Overview</a>
        <a class="exp-link" href="{{ "/assets/experiments/joint-planetary-storm-closure/paper.pdf" | relative_url }}">Preprint (PDF)</a>
        <a class="exp-link" href="https://aixiv.science/abs/aixiv.270101.000004" target="_blank" rel="noopener">aiXiv</a>
        <a class="exp-link" href="https://github.com/AshishBora/remote-science-experiments/tree/main/experiments/joint-planetary-storm-closure" target="_blank" rel="noopener">Code</a>
        <a class="exp-link" href="https://doi.org/10.5281/zenodo.25886369" target="_blank" rel="noopener">Data (Zenodo)</a>
        <a class="exp-link" href="https://github.com/AshishBora/awesome-remote-instruments" target="_blank" rel="noopener">Instruments Catalog &#8599;</a>
      </div>
    </div>
  </div>

  <!-- Wave 7 — 4. Cross-Domain: NULL-UNIFIED-3D -->
  <div class="exp-card" data-source="open-data" data-domain="cross-domain">
    <a class="exp-thumb" href="{% post_url experiments/2026-12-30-joint-null-unified-3d %}">
      <img src="{{ "/assets/experiments/joint-null-unified-3d/fig.png" | relative_url }}" alt="Jammed 3D local-patch hard-core D4 sign flip across whole-cell FIB-SEM and 128 nm Li-ion battery Nano-CT" />
    </a>
    <div class="exp-main">
      <div class="exp-badges">
        <span class="exp-badge src-open">Open Instrument Data</span>
        <span class="exp-badge">Cross-Domain</span>
        <a class="exp-badge inst" href="https://openorganelle.janelia.org/" target="_blank" rel="noopener">OpenOrganelle &#8599;</a>
        <a class="exp-badge inst" href="https://www.cryoetportal.org/" target="_blank" rel="noopener">CZII CryoET &#8599;</a>
        <a class="exp-badge inst" href="https://www.psi.ch/en/user-office" target="_blank" rel="noopener">PSI SµS &#8599;</a>
        <a class="exp-badge inst" href="https://www.isis.stfc.ac.uk/" target="_blank" rel="noopener">ISIS µSR &#8599;</a>
        <a class="exp-badge inst" href="https://quantum.ibm.com/" target="_blank" rel="noopener">IBM Quantum &#8599;</a>
        <span class="exp-badge aixiv-score">aiXiv Review: 6/10 (1 review)</span>
      </div>
      <h3><a href="{% post_url experiments/2026-12-30-joint-null-unified-3d %}">Can one unified physical-null and Gaussian-process framework stop false discoveries across 3D cells, battery nano-CT, muons, organoids, and quantum chips?</a></h3>
      <p class="exp-desc">Across five experimental modalities, FFT-exact jammed local-patch hard-core D4 cavity nulls lift 3D placement from 0% to 100% and flip ghost exclusion into active wetting/tethering in both mouse liver (+18.48 pp) and 128 nm Li-ion battery Nano-CT (+29.72 pp; 0/46 unplanted FPR, 91/91 planted power), while length-scale-constrained GP-ΔqBIC slashes Cryo-ET (0/14), µSR (0/14), and QPU (0/250) correlated-noise false positives to zero.</p>
      <div class="exp-links">
        <a class="exp-link primary" href="{% post_url experiments/2026-12-30-joint-null-unified-3d %}">Overview</a>
        <a class="exp-link" href="{{ "/assets/experiments/joint-null-unified-3d/paper.pdf" | relative_url }}">Preprint (PDF)</a>
        <a class="exp-link" href="https://aixiv.science/abs/aixiv.270101.000003" target="_blank" rel="noopener">aiXiv</a>
        <a class="exp-link" href="https://github.com/AshishBora/remote-science-experiments/tree/main/experiments/joint-null-unified-3d" target="_blank" rel="noopener">Code</a>
        <a class="exp-link" href="https://doi.org/10.5281/zenodo.25886346" target="_blank" rel="noopener">Data (Zenodo)</a>
        <a class="exp-link" href="https://github.com/AshishBora/awesome-remote-instruments" target="_blank" rel="noopener">Instruments Catalog &#8599;</a>
      </div>
    </div>
  </div>

  <!-- Wave 6 — 1. Biology: HHMI Janelia OpenOrganelle FIB-SEM MERCs -->
  <div class="exp-card" data-source="open-data" data-domain="biology">
    <a class="exp-thumb" href="{% post_url experiments/2026-12-30-biology-fibsem-mercs %}">
      <img src="{{ "/assets/experiments/biology-fibsem-mercs/fig.png" | relative_url }}" alt="Hard-core non-overlapping spatial nulls flip ghost exclusion to active molecular tethering across whole-cell FIB-SEM volumes" />
    </a>
    <div class="exp-main">
      <div class="exp-badges">
        <span class="exp-badge src-open">Open Instrument Data</span>
        <span class="exp-badge">Biology &amp; Wetware</span>
        <a class="exp-badge inst" href="https://openorganelle.janelia.org/" target="_blank" rel="noopener">HHMI Janelia OpenOrganelle &#8599;</a>
        <span class="exp-badge aixiv-score">aiXiv Review: 6/10 (1 review)</span>
      </div>
      <h3><a href="{% post_url experiments/2026-12-30-biology-fibsem-mercs %}">Are ER–mitochondria contact sites inside living cells actively tethered—or just unavoidable crowding?</a></h3>
      <p class="exp-desc">Across five mammalian whole-cell 3D FIB-SEM volumes, we show that naive spatial nulls allowing ghost ER interpenetration fabricate a massive −13.26 pp false exclusion artifact. Enforcing physical hard-core non-overlap and anisotropy-preserving rotations flips the sign to statistically robust active molecular tethering (+1.76 pp, 3.55×–4.95× across human cells), while contact budget scales isometrically with mitochondrial surface area.</p>
      <div class="exp-links">
        <a class="exp-link primary" href="{% post_url experiments/2026-12-30-biology-fibsem-mercs %}">Overview</a>
        <a class="exp-link" href="{{ "/assets/experiments/biology-fibsem-mercs/paper.pdf" | relative_url }}">Preprint (PDF)</a>
        <a class="exp-link" href="https://aixiv.science/abs/aixiv.261231.000004" target="_blank" rel="noopener">aiXiv</a>
        <a class="exp-link" href="https://github.com/AshishBora/remote-science-experiments/tree/main/experiments/biology-fibsem-mercs" target="_blank" rel="noopener">Code</a>
        <a class="exp-link" href="https://doi.org/10.5281/zenodo.25885210" target="_blank" rel="noopener">Data (Zenodo)</a>
        <a class="exp-link" href="https://github.com/AshishBora/awesome-remote-instruments#biology-structural-biology-microscopy-wetware-neuroscience" target="_blank" rel="noopener">Instruments Catalog &#8599;</a>
      </div>
    </div>
  </div>

  <!-- Wave 6 — 2. Quantum: 100q Dynamic vs. Unitary GHZ Crossover -->
  <div class="exp-card" data-source="live" data-domain="quantum">
    <a class="exp-thumb" href="{% post_url experiments/2026-12-30-quantum-dynamic-crossover %}">
      <img src="{{ "/assets/experiments/quantum-dynamic-crossover/fig.png" | relative_url }}" alt="Live 100-qubit IBM Heron r2 dynamic vs. unitary GHZ state-preparation crossover benchmark" />
    </a>
    <div class="exp-main">
      <div class="exp-badges">
        <span class="exp-badge src-live">Live Hardware</span>
        <span class="exp-badge">Quantum Hardware</span>
        <a class="exp-badge inst" href="https://quantum.ibm.com/" target="_blank" rel="noopener">IBM Quantum (ibm_fez &amp; ibm_kingston) &#8599;</a>
        <span class="exp-badge aixiv-score">aiXiv Review: 7/10 (1 review)</span>
      </div>
      <h3><a href="{% post_url experiments/2026-12-30-quantum-dynamic-crossover %}">Do 'dynamic' mid-circuit measurements actually beat standard quantum circuits at 100 qubits?</a></h3>
      <p class="exp-desc">Running live 2D heavy-hex GHZ state-preparation benchmarks up to 100 qubits across two 156-qubit IBM Heron r2 processors, we show that the dynamic-vs-unitary crossover has not yet arrived (N* &gt; 100). Unitary preparation maintains strictly higher fidelity across the entire 100-qubit regime, delivering 2.20× higher certified 24-qubit genuine multipartite entanglement (0.569 vs. 0.258).</p>
      <div class="exp-links">
        <a class="exp-link primary" href="{% post_url experiments/2026-12-30-quantum-dynamic-crossover %}">Overview</a>
        <a class="exp-link" href="{{ "/assets/experiments/quantum-dynamic-crossover/paper.pdf" | relative_url }}">Preprint (PDF)</a>
        <a class="exp-link" href="https://aixiv.science/abs/aixiv.261231.000005" target="_blank" rel="noopener">aiXiv</a>
        <a class="exp-link" href="https://github.com/AshishBora/remote-science-experiments/tree/main/experiments/quantum-dynamic-crossover" target="_blank" rel="noopener">Code</a>
        <a class="exp-link" href="https://doi.org/10.5281/zenodo.25885488" target="_blank" rel="noopener">Data (Zenodo)</a>
        <a class="exp-link" href="https://github.com/AshishBora/awesome-remote-instruments#quantum-computing-quantum-hardware-real-qpus" target="_blank" rel="noopener">Instruments Catalog &#8599;</a>
      </div>
    </div>
  </div>

  <!-- Wave 6 — 3. Engineering & HIL: 10-Story TallWood Shake Table -->
  <div class="exp-card" data-source="open-data" data-domain="engineering">
    <a class="exp-thumb" href="{% post_url experiments/2026-12-30-engineering-tallwood-modal-memory %}">
      <img src="{{ "/assets/experiments/engineering-tallwood-modal-memory/fig.png" | relative_url }}" alt="10-story NHERI@UCSD TallWood fundamental modal frequency memory across 22 shake-table tests" />
    </a>
    <div class="exp-main">
      <div class="exp-badges">
        <span class="exp-badge src-open">Open Instrument Data</span>
        <span class="exp-badge">Engineering &amp; HIL</span>
        <a class="exp-badge inst" href="https://www.designsafe-ci.org/" target="_blank" rel="noopener">NSF NHERI@UCSD LHPOST6 &#8599;</a>
        <span class="exp-badge aixiv-score">aiXiv Review: 6/10 (1 review)</span>
      </div>
      <h3><a href="{% post_url experiments/2026-12-30-engineering-tallwood-modal-memory %}">Does a 10-story wooden skyscraper retain subtle structural 'memory' after surviving real earthquakes?</a></h3>
      <p class="exp-desc">Analyzing 4.59 GB of 6-DOF shake-table telemetry across all 22 earthquake and white-noise tests of the full-scale 10-story TallWood building, exact hardware-triggered sample-0 alignment recovers textbook 11-level mode shapes (MAC ≥ 0.9994) while isolating a persistent −1.53% Y-axis frequency shift (p &lt; 0.002) and −1.50% post-repair stiffness memory.</p>
      <div class="exp-links">
        <a class="exp-link primary" href="{% post_url experiments/2026-12-30-engineering-tallwood-modal-memory %}">Overview</a>
        <a class="exp-link" href="{{ "/assets/experiments/engineering-tallwood-modal-memory/paper.pdf" | relative_url }}">Preprint (PDF)</a>
        <a class="exp-link" href="https://aixiv.science/abs/aixiv.270101.000001" target="_blank" rel="noopener">aiXiv</a>
        <a class="exp-link" href="https://github.com/AshishBora/remote-science-experiments/tree/main/experiments/engineering-tallwood-modal-memory" target="_blank" rel="noopener">Code</a>
        <a class="exp-link" href="https://doi.org/10.5281/zenodo.25885232" target="_blank" rel="noopener">Data (Zenodo)</a>
        <a class="exp-link" href="https://github.com/AshishBora/awesome-remote-instruments#engineering-energy-smart-grid-hardware-in-the-loop-labs" target="_blank" rel="noopener">Instruments Catalog &#8599;</a>
      </div>
    </div>
  </div>

  <!-- Wave 6 — 4. Astronomy: LIGO O4a Black-Hole Horizon Echoes -->
  <div class="exp-card" data-source="open-data" data-domain="astronomy">
    <a class="exp-thumb" href="{% post_url experiments/2026-12-30-astronomy-gw-echoes-o4a %}">
      <img src="{{ "/assets/experiments/astronomy-gw-echoes-o4a/fig.png" | relative_url }}" alt="Full-posterior-marginalized 95% CLs upper bounds on black-hole horizon reflectivity in LIGO O4a" />
    </a>
    <div class="exp-main">
      <div class="exp-badges">
        <span class="exp-badge src-open">Open Instrument Data</span>
        <span class="exp-badge">Astronomy</span>
        <a class="exp-badge inst" href="https://gwosc.org/" target="_blank" rel="noopener">LIGO/Virgo/KAGRA GWOSC &#8599;</a>
        <span class="exp-badge aixiv-score">aiXiv Review: 6/10 (1 review)</span>
      </div>
      <h3><a href="{% post_url experiments/2026-12-30-astronomy-gw-echoes-o4a %}">Do LIGO's latest O4a black-hole mergers show any quantum-gravity 'echoes' bouncing off the horizon?</a></h3>
      <p class="exp-desc">Searching the top 25 real LIGO O4a binary black hole mergers with 6,250 off-source time-slides and 45,000 full-posterior-marginalized echo injections, we find no significant post-merger echoes (largest fluctuation GW231123 at p = 0.090) and set smooth 95% CLs upper bounds on horizon reflectivity of |R| &lt; 0.366 (templated) and &lt; 0.652 (unmodeled comb).</p>
      <div class="exp-links">
        <a class="exp-link primary" href="{% post_url experiments/2026-12-30-astronomy-gw-echoes-o4a %}">Overview</a>
        <a class="exp-link" href="{{ "/assets/experiments/astronomy-gw-echoes-o4a/paper.pdf" | relative_url }}">Preprint (PDF)</a>
        <a class="exp-link" href="https://aixiv.science/abs/aixiv.261231.000006" target="_blank" rel="noopener">aiXiv</a>
        <a class="exp-link" href="https://github.com/AshishBora/remote-science-experiments/tree/main/experiments/astronomy-gw-echoes-o4a" target="_blank" rel="noopener">Code</a>
        <a class="exp-link" href="https://doi.org/10.5281/zenodo.25885189" target="_blank" rel="noopener">Data (Zenodo)</a>
        <a class="exp-link" href="https://github.com/AshishBora/awesome-remote-instruments#radio-optical-astronomy" target="_blank" rel="noopener">Instruments Catalog &#8599;</a>
      </div>
    </div>
  </div>

  <!-- Wave 6 — 5. Earth & Ocean: MBARI MARS 11-Yr Blue-Whale Phenology -->
  <div class="exp-card" data-source="open-data" data-domain="earth">
    <a class="exp-thumb" href="{% post_url experiments/2026-12-30-earth-mbari-whale-phenology %}">
      <img src="{{ "/assets/experiments/earth-mbari-whale-phenology/fig.png" | relative_url }}" alt="11-year MBARI MARS deep-sea blue-whale acoustic phenology and Fall 2026 surge" />
    </a>
    <div class="exp-main">
      <div class="exp-badges">
        <span class="exp-badge src-open">Open Instrument Data</span>
        <span class="exp-badge">Earth &amp; Ocean</span>
        <a class="exp-badge inst" href="https://www.mbari.org/project/soundscape-listening-room/" target="_blank" rel="noopener">MBARI MARS Hydrophone &#8599;</a>
        <a class="exp-badge inst" href="https://www.ndbc.noaa.gov/" target="_blank" rel="noopener">NOAA NDBC &#8599;</a>
        <a class="exp-badge inst" href="https://argo.ucsd.edu/" target="_blank" rel="noopener">Argo Floats &#8599;</a>
        <span class="exp-badge aixiv-score">aiXiv Review: 5/10 (1 review)</span>
      </div>
      <h3><a href="{% post_url experiments/2026-12-30-earth-mbari-whale-phenology %}">What do 11 years of deep-sea hydrophone recordings reveal about shifting blue-whale migrations off California?</a></h3>
      <p class="exp-desc">Fusing 11 years of Monterey Bay deep-sea audio with 85,806 hours of coastal winds and 4,087 drift-corrected Argo float profiles, we uncover a significant 11-year phenological advance toward earlier autumn calling (ρ = −0.773, p = 0.0053), a record Fall 2026 surge (+3.96 dB), and moderate positive coupling to subsurface temperature anomalies.</p>
      <div class="exp-links">
        <a class="exp-link primary" href="{% post_url experiments/2026-12-30-earth-mbari-whale-phenology %}">Overview</a>
        <a class="exp-link" href="{{ "/assets/experiments/earth-mbari-whale-phenology/paper.pdf" | relative_url }}">Preprint (PDF)</a>
        <a class="exp-link" href="https://aixiv.science/abs/aixiv.261231.000007" target="_blank" rel="noopener">aiXiv</a>
        <a class="exp-link" href="https://github.com/AshishBora/remote-science-experiments/tree/main/experiments/earth-mbari-whale-phenology" target="_blank" rel="noopener">Code</a>
        <a class="exp-link" href="https://doi.org/10.5281/zenodo.25885226" target="_blank" rel="noopener">Data (Zenodo)</a>
        <a class="exp-link" href="https://github.com/AshishBora/awesome-remote-instruments#earth-science-ocean-seismology-atmospheric-observatories" target="_blank" rel="noopener">Instruments Catalog &#8599;</a>
      </div>
    </div>
  </div>

  <!-- Wave 6 — 6. Plasma & Astroparticle: Pierre Auger Xmax Conformal -->
  <div class="exp-card" data-source="open-data" data-domain="plasma">
    <a class="exp-thumb" href="{% post_url experiments/2026-12-30-plasma-auger-xmax-aci %}">
      <img src="{{ "/assets/experiments/plasma-auger-xmax-aci/fig.png" | relative_url }}" alt="Pierre Auger forward-chaining Xmax feature ablation and Rolling Online ACI coverage stability" />
    </a>
    <div class="exp-main">
      <div class="exp-badges">
        <span class="exp-badge src-open">Open Instrument Data</span>
        <span class="exp-badge">Plasma &amp; Fusion</span>
        <a class="exp-badge inst" href="https://www.auger.org/opendata" target="_blank" rel="noopener">Pierre Auger Observatory &#8599;</a>
        <span class="exp-badge aixiv-score">aiXiv Review: 6/10 (1 review)</span>
      </div>
      <h3><a href="{% post_url experiments/2026-12-30-plasma-auger-xmax-aci %}">Can 24/7 ground water-tank arrays predict ultra-high-energy cosmic-ray composition with self-calibrating error bars?</a></h3>
      <p class="exp-desc">Across 81,155 real Pierre Auger cosmic-ray showers paired with 5-minute weather telemetry, strictly forward-chaining surface-detector curvature and lateral-distribution features boost shower-depth (Xmax) R² by +64%, while Rolling Online ACI locks empirical uncertainty coverage within 0.25–0.71 pp across multi-year atmospheric drift.</p>
      <div class="exp-links">
        <a class="exp-link primary" href="{% post_url experiments/2026-12-30-plasma-auger-xmax-aci %}">Overview</a>
        <a class="exp-link" href="{{ "/assets/experiments/plasma-auger-xmax-aci/paper.pdf" | relative_url }}">Preprint (PDF)</a>
        <a class="exp-link" href="https://aixiv.science/abs/aixiv.261231.000008" target="_blank" rel="noopener">aiXiv</a>
        <a class="exp-link" href="https://github.com/AshishBora/remote-science-experiments/tree/main/experiments/plasma-auger-xmax-aci" target="_blank" rel="noopener">Code</a>
        <a class="exp-link" href="https://doi.org/10.5281/zenodo.25885472" target="_blank" rel="noopener">Data (Zenodo)</a>
        <a class="exp-link" href="https://github.com/AshishBora/awesome-remote-instruments#plasma-physics-fusion-nuclear-particle-high-power-lasers" target="_blank" rel="noopener">Instruments Catalog &#8599;</a>
      </div>
    </div>
  </div>

  <!-- Wave 6 — 7. Materials: SSRL + POWGEN + HAXPES Operando Cathodes -->
  <div class="exp-card" data-source="open-data" data-domain="materials">
    <a class="exp-thumb" href="{% post_url experiments/2026-12-30-materials-operando-cathodes %}">
      <img src="{{ "/assets/experiments/materials-operando-cathodes/fig.png" | relative_url }}" alt="162-scan operando Na-ion cathode XRD phase-splitting and doublet-model bootstrap benchmark" />
    </a>
    <div class="exp-main">
      <div class="exp-badges">
        <span class="exp-badge src-open">Open Instrument Data</span>
        <span class="exp-badge">Materials</span>
        <a class="exp-badge inst" href="https://www-ssrl.slac.stanford.edu/" target="_blank" rel="noopener">SSRL Beamline 2-1 &#8599;</a>
        <a class="exp-badge inst" href="https://neutrons.ornl.gov/powgen" target="_blank" rel="noopener">ORNL POWGEN &#8599;</a>
        <a class="exp-badge inst" href="https://www.esrf.fr/" target="_blank" rel="noopener">Synchrotron HAXPES &#8599;</a>
        <span class="exp-badge aixiv-score">aiXiv Review: 5/10 (1 review)</span>
      </div>
      <h3><a href="{% post_url experiments/2026-12-30-materials-operando-cathodes %}">How often do battery X-ray beamline fits mistake instrument artifacts for real cathode phase transitions?</a></h3>
      <p class="exp-desc">Benchmarking 162 operando Na-ion XRD scans, ORNL POWGEN neutron diffraction, and K-ion HAXPES spectra, we show naive peak fitting without Kα2 doublet modeling inflates false phase-split calls by 3.6× (16.0% → 57.4%), while constrained doublet modeling achieves 0/200 false positives and links lattice-strain asymmetry to 25.0× capacity fade over 29 cycles.</p>
      <div class="exp-links">
        <a class="exp-link primary" href="{% post_url experiments/2026-12-30-materials-operando-cathodes %}">Overview</a>
        <a class="exp-link" href="{{ "/assets/experiments/materials-operando-cathodes/paper.pdf" | relative_url }}">Preprint (PDF)</a>
        <a class="exp-link" href="https://aixiv.science/abs/aixiv.261231.000009" target="_blank" rel="noopener">aiXiv</a>
        <a class="exp-link" href="https://github.com/AshishBora/remote-science-experiments/tree/main/experiments/materials-operando-cathodes" target="_blank" rel="noopener">Code</a>
        <a class="exp-link" href="https://doi.org/10.5281/zenodo.25885385" target="_blank" rel="noopener">Data (Zenodo)</a>
        <a class="exp-link" href="https://github.com/AshishBora/awesome-remote-instruments#synchrotrons-neutron-sources-materials-chemistry" target="_blank" rel="noopener">Instruments Catalog &#8599;</a>
      </div>
    </div>
  </div>

  <!-- Wave 6 — 8. Space & Ionosphere: HamSCI Grape 2 + CORS Solar-Flare Closure -->
  <div class="exp-card" data-source="open-data" data-domain="space">
    <a class="exp-thumb" href="{% post_url experiments/2026-12-30-space-flare-closure %}">
      <img src="{{ "/assets/experiments/space-flare-closure/fig.png" | relative_url }}" alt="Appleton-Hartree solar-flare closure between HamSCI Grape 2 HF Doppler and NOAA CORS GNSS TEC rates" />
    </a>
    <div class="exp-main">
      <div class="exp-badges">
        <span class="exp-badge src-open">Open Instrument Data</span>
        <span class="exp-badge">Space &amp; Ionosphere</span>
        <a class="exp-badge inst" href="https://pswsnetwork.eng.ua.edu/" target="_blank" rel="noopener">HamSCI Grape 2 &#8599;</a>
        <a class="exp-badge inst" href="https://geodesy.noaa.gov/CORS/" target="_blank" rel="noopener">NOAA CORS GNSS &#8599;</a>
        <a class="exp-badge inst" href="https://intermagnet.org/" target="_blank" rel="noopener">INTERMAGNET &#8599;</a>
        <a class="exp-badge inst" href="https://www.swpc.noaa.gov/" target="_blank" rel="noopener">GOES-18 &#8599;</a>
        <span class="exp-badge aixiv-score">aiXiv Review: 6/10 (1 review)</span>
      </div>
      <h3><a href="{% post_url experiments/2026-12-30-space-flare-closure %}">Can backyard citizen-science radio receivers match professional GPS networks on solar-flare physics?</a></h3>
      <p class="exp-desc">Co-registering 168 HamSCI Grape 2 HF Doppler logs, 58 NOAA CORS GNSS receivers, 50 INTERMAGNET magnetometers, and GOES-18 X-ray curves across 8 sunlit M-class flares and 8 quiet controls, we verify tight closure on the exact theoretical Appleton–Hartree 44.8 proportionality (r = 0.892, ρ = 0.810, p = 0.0028).</p>
      <div class="exp-links">
        <a class="exp-link primary" href="{% post_url experiments/2026-12-30-space-flare-closure %}">Overview</a>
        <a class="exp-link" href="{{ "/assets/experiments/space-flare-closure/paper.pdf" | relative_url }}">Preprint (PDF)</a>
        <a class="exp-link" href="https://aixiv.science/abs/aixiv.261231.000010" target="_blank" rel="noopener">aiXiv</a>
        <a class="exp-link" href="https://github.com/AshishBora/remote-science-experiments/tree/main/experiments/space-flare-closure" target="_blank" rel="noopener">Code</a>
        <a class="exp-link" href="https://doi.org/10.5281/zenodo.25886270" target="_blank" rel="noopener">Data (Zenodo)</a>
        <a class="exp-link" href="https://github.com/AshishBora/awesome-remote-instruments#space-orbital-testbeds-ionospheric-science" target="_blank" rel="noopener">Instruments Catalog &#8599;</a>
      </div>
    </div>
  </div>

  <!-- Wave 6 — 9. Wireless & IoT: RIPE Atlas DNS Root Anycast -->
  <div class="exp-card" data-source="open-data" data-domain="wireless">
    <a class="exp-thumb" href="{% post_url experiments/2026-12-30-wireless-ripe-atlas-anycast %}">
      <img src="{{ "/assets/experiments/wireless-ripe-atlas-anycast/fig.png" | relative_url }}" alt="Speed-of-light distance-matched DNS root anycast latency and IPv4 vs. IPv6 topology comparison across 8,053 RIPE Atlas probes" />
    </a>
    <div class="exp-main">
      <div class="exp-badges">
        <span class="exp-badge src-open">Open Instrument Data</span>
        <span class="exp-badge">Wireless &amp; IoT</span>
        <a class="exp-badge inst" href="https://atlas.ripe.net/" target="_blank" rel="noopener">RIPE Atlas &#8599;</a>
        <span class="exp-badge aixiv-score">aiXiv Review: 6/10 (1 review)</span>
      </div>
      <h3><a href="{% post_url experiments/2026-12-30-wireless-ripe-atlas-anycast %}">Do IPv4 and IPv6 traffic from the exact same physical location take different paths across the global DNS root backbone?</a></h3>
      <p class="exp-desc">Measuring 345 MB of live dual-stack probes across 8,053 physical RIPE Atlas boxes (98.5%–99.7% root geolocation coverage), we resolve a speed-of-light Simpson's paradox where F-root beats L-root at every matched distance band and prove that 85.5% (K-root) and 68.2% (F-root) of IPv4 vs. IPv6 anycast route flips occur completely independently.</p>
      <div class="exp-links">
        <a class="exp-link primary" href="{% post_url experiments/2026-12-30-wireless-ripe-atlas-anycast %}">Overview</a>
        <a class="exp-link" href="{{ "/assets/experiments/wireless-ripe-atlas-anycast/paper.pdf" | relative_url }}">Preprint (PDF)</a>
        <a class="exp-link" href="https://aixiv.science/abs/aixiv.261231.000011" target="_blank" rel="noopener">aiXiv</a>
        <a class="exp-link" href="https://github.com/AshishBora/remote-science-experiments/tree/main/experiments/wireless-ripe-atlas-anycast" target="_blank" rel="noopener">Code</a>
        <a class="exp-link" href="https://doi.org/10.5281/zenodo.25886295" target="_blank" rel="noopener">Data (Zenodo)</a>
        <a class="exp-link" href="https://github.com/AshishBora/awesome-remote-instruments#wireless-rf-iot-networking-bare-metal-systems" target="_blank" rel="noopener">Instruments Catalog &#8599;</a>
      </div>
    </div>
  </div>

  <!-- Biology: Glaucoma RGC Neuroprotection Multi-Omics Repurposing -->
  <div class="exp-card" data-source="computational" data-domain="biology">
    <a class="exp-thumb" href="{% post_url experiments/2026-12-29-biology-glaucoma-neuroprotection %}">
      <img src="{{ "/assets/experiments/biology-glaucoma-neuroprotection/fig.png" | relative_url }}" alt="2D ONH transcriptional orthogonality, single-cell RGC regeneration enrichment, and NAM x SS-31 dose-sparing isobologram" />
    </a>
    <div class="exp-main">
      <div class="exp-badges">
        <span class="exp-badge src-comp">Computational Study</span>
        <span class="exp-badge">Biology &amp; Wetware</span>
        <a class="exp-badge inst" href="https://platform.opentargets.org/" target="_blank" rel="noopener">Open Targets &#8599;</a>
        <a class="exp-badge inst" href="https://www.ncbi.nlm.nih.gov/geo/" target="_blank" rel="noopener">NCBI GEO Single-Cell Atlases &#8599;</a>
      </div>
      <h3><a href="{% post_url experiments/2026-12-29-biology-glaucoma-neuroprotection %}">Can safety-gated multi-omics uncover low-dose combination therapies that protect optic nerve cells in glaucoma without liver toxicity?</a></h3>
      <p class="exp-desc">Integrating IOP-independent human glaucoma genetics, chronic RGC and optic nerve head (ONH) transcriptomics, 30,163 single RGCs, and 139,978 human ONH nuclei, we show that while nicotinamide reverses 89–90% of RGC soma disease genes, it leaves ~40% of chronic ONH glial/fibrosis genes unrescued—with Endothelin-2 (EDN2) as the #1 nicotinamide-resistant gene. We nominate untested low-dose NAM + aprocitentan/macitentan synergy (0.0%–2.7% antagonism), cardiolipin stabilization (CRLS1/COX7A2L GWAS; +18.8 pp ODE Bliss synergy), and local ocular Flindokalner (KCNMA1 +2.3× in regenerating RGCs), while documenting four high-value safety/PK kills.</p>
      <div class="exp-links">
        <a class="exp-link primary" href="{% post_url experiments/2026-12-29-biology-glaucoma-neuroprotection %}">Overview</a>
        <a class="exp-link" href="{{ "/assets/experiments/biology-glaucoma-neuroprotection/paper.pdf" | relative_url }}">Preprint (PDF)</a>
        <a class="exp-link" href="https://github.com/AshishBora/glaucoma-rgc-repurpose">Code (GitHub)</a>
        <a class="exp-link" href="https://github.com/AshishBora/awesome-remote-instruments#biology-structural-biology-microscopy-wetware-neuroscience" target="_blank" rel="noopener">Instruments Catalog &#8599;</a>
      </div>
    </div>
  </div>

  <!-- Wave 5 — 1. Earth & Ocean: Axial Seamount Stalled Eruption Criticality -->
  <div class="exp-card" data-source="open-data" data-domain="earth">
    <a class="exp-thumb" href="{% post_url experiments/2026-12-28-earth-axial-seamount %}">
      <img src="{{ "/assets/experiments/earth-axial-seamount/fig.png" | relative_url }}" alt="Axial Seamount 12-year seafloor uplift and sustained brittle tidal stress sensitivity" />
    </a>
    <div class="exp-main">
      <div class="exp-badges">
        <span class="exp-badge src-open">Open Instrument Data</span>
        <span class="exp-badge">Earth &amp; Ocean</span>
        <a class="exp-badge inst" href="https://ooinet.oceanobservatories.org/" target="_blank" rel="noopener">NSF OOI Cabled Array &#8599;</a>
        <a class="exp-badge inst" href="https://www.earthscope.org/" target="_blank" rel="noopener">EarthScope &#8599;</a>
        <a class="exp-badge inst" href="https://www.ndbc.noaa.gov/" target="_blank" rel="noopener">NOAA NDBC &#8599;</a>
        <span class="exp-badge aixiv-score">aiXiv Review: 7/10 (1 review)</span>
      </div>
      <h3><a href="{% post_url experiments/2026-12-28-earth-axial-seamount %}">After slowing down in 2026 without erupting, is the Axial Seamount underwater volcano still cocked to blow?</a></h3>
      <p class="exp-desc">Across 12 years of live seafloor pressure gauges, 348,489 earthquakes, offshore wave buoys, and matched ocean-bottom seismometer/hydrophone waveforms, we removed winter storm-wave detection bias and tested whether Axial Seamount relaxed during its 58% uplift slowdown. Declustered tidal triggering stayed locked at +9.0%/kPa (+9.5%/kPa for larger quakes) and seafloor acoustic-to-seismic admittance held steady within ±0.002 dex—showing the caldera roof remains brittly supercritical.</p>
      <div class="exp-links">
        <a class="exp-link primary" href="{% post_url experiments/2026-12-28-earth-axial-seamount %}">Overview</a>
        <a class="exp-link" href="{{ "/assets/experiments/earth-axial-seamount/paper.pdf" | relative_url }}">Preprint (PDF)</a>
        <a class="exp-link" href="https://aixiv.science/abs/aixiv.261229.000015" target="_blank" rel="noopener">aiXiv</a>
        <a class="exp-link" href="https://github.com/AshishBora/remote-science-experiments/tree/main/experiments/earth-axial-seamount" target="_blank" rel="noopener">Code</a>
        <a class="exp-link" href="https://doi.org/10.5281/zenodo.25885220" target="_blank" rel="noopener">Data (Zenodo)</a>
        <a class="exp-link" href="https://github.com/AshishBora/awesome-remote-instruments#earth-science-ocean-seismology-atmospheric-observatories" target="_blank" rel="noopener">Instruments Catalog &#8599;</a>
      </div>
    </div>
  </div>

  <!-- Wave 5 — 2. Quantum: 100q 4-Color Distance-2 Staggered XY4 DD -->
  <div class="exp-card" data-source="live" data-domain="quantum">
    <a class="exp-thumb" href="{% post_url experiments/2026-12-28-quantum-4color-dd %}">
      <img src="{{ "/assets/experiments/quantum-4color-dd/fig.png" | relative_url }}" alt="4-Color Distance-2 Staggered XY4 across 100 qubits on ibm_fez and ibm_kingston" />
    </a>
    <div class="exp-main">
      <div class="exp-badges">
        <span class="exp-badge src-live">Live Hardware</span>
        <span class="exp-badge">Quantum Hardware</span>
        <a class="exp-badge inst" href="https://quantum.ibm.com/" target="_blank" rel="noopener">IBM Quantum (ibm_fez &amp; ibm_kingston) &#8599;</a>
        <span class="exp-badge aixiv-score">aiXiv Review: 7/10 (1 review)</span>
      </div>
      <h3><a href="{% post_url experiments/2026-12-28-quantum-4color-dd %}">Can 4-color staggered pulses eliminate next-nearest-neighbor error leakage across 100 qubits for free?</a></h3>
      <p class="exp-desc">Across 147,456 live shots on two 100-qubit IBM Heron r2 chips, our exact pairwise-orthogonal 4-Color Distance-2 Staggered XY4 schedule eliminated the next-nearest-neighbor correlation rebound left behind by 2-coloring (−39.7% on ibm_fez, −59.6% on ibm_kingston) and cut excess burst clustering another 36%–46% with zero extra gates. A per-color breakdown proved Color 0 suffers zero marginal error penalty while Colors 1–3 account for 100% of the modest +0.18%–0.42% trade-off.</p>
      <div class="exp-links">
        <a class="exp-link primary" href="{% post_url experiments/2026-12-28-quantum-4color-dd %}">Overview</a>
        <a class="exp-link" href="{{ "/assets/experiments/quantum-4color-dd/paper.pdf" | relative_url }}">Preprint (PDF)</a>
        <a class="exp-link" href="https://aixiv.science/abs/aixiv.261229.000016" target="_blank" rel="noopener">aiXiv</a>
        <a class="exp-link" href="https://github.com/AshishBora/remote-science-experiments/tree/main/experiments/quantum-4color-dd" target="_blank" rel="noopener">Code</a>
        <a class="exp-link" href="https://doi.org/10.5281/zenodo.25885483" target="_blank" rel="noopener">Data (Zenodo)</a>
        <a class="exp-link" href="https://github.com/AshishBora/awesome-remote-instruments#quantum-computing-quantum-hardware-real-qpus" target="_blank" rel="noopener">Instruments Catalog &#8599;</a>
      </div>
    </div>
  </div>

  <!-- Wave 5 — 3. Biology: CZII Cryo-ET Missing-Wedge Ribosome Crowding -->
  <div class="exp-card" data-source="open-data" data-domain="biology">
    <a class="exp-thumb" href="{% post_url experiments/2026-12-28-biology-cryoet-crowding %}">
      <img src="{{ "/assets/experiments/biology-cryoet-crowding/fig.png" | relative_url }}" alt="Missing-wedge anisotropy across 229 real cryo-ET tomograms" />
    </a>
    <div class="exp-main">
      <div class="exp-badges">
        <span class="exp-badge src-open">Open Instrument Data</span>
        <span class="exp-badge">Biology &amp; Wetware</span>
        <a class="exp-badge inst" href="https://www.cryoetportal.org/" target="_blank" rel="noopener">CZII CryoET Data Portal &#8599;</a>
        <span class="exp-badge aixiv-score">aiXiv Reviews: 4.3/10 (6, 4, 3)</span>
      </div>
      <h3><a href="{% post_url experiments/2026-12-28-biology-cryoet-crowding %}">How much of the 3D ribosome crowding seen inside frozen cells is real biology—and how much is a microscope illusion?</a></h3>
      <p class="exp-desc">Across 229 distinct 3D cryo-ET tomograms spanning three living species and real 300 kV phantoms, we uncovered 49%–84.5% unphysical vertical doublet picks and showed that a plane-matched tilted-lamella null separates sample tilt from true missing-wedge suppression. Local neighbor spacing also proved that extreme phantom anisotropy comes mostly from 2D air–water interface monolayers, while equatorial pair correlations recover an unbiased cross-kingdom ribosome crowding hierarchy.</p>
      <div class="exp-links">
        <a class="exp-link primary" href="{% post_url experiments/2026-12-28-biology-cryoet-crowding %}">Overview</a>
        <a class="exp-link" href="{{ "/assets/experiments/biology-cryoet-crowding/paper.pdf" | relative_url }}">Preprint (PDF)</a>
        <a class="exp-link" href="https://aixiv.science/abs/aixiv.261229.000017" target="_blank" rel="noopener">aiXiv</a>
        <a class="exp-link" href="https://github.com/AshishBora/remote-science-experiments/tree/main/experiments/biology-cryoet-crowding" target="_blank" rel="noopener">Code</a>
        <a class="exp-link" href="https://doi.org/10.5281/zenodo.25885205" target="_blank" rel="noopener">Data (Zenodo)</a>
        <a class="exp-link" href="https://github.com/AshishBora/awesome-remote-instruments#biology-structural-biology-microscopy-wetware-neuroscience" target="_blank" rel="noopener">Instruments Catalog &#8599;</a>
      </div>
    </div>
  </div>

  <!-- Wave 5 — 4. Astronomy: GMN 1.98M Orbits Interstellar Meteoroid Flux -->
  <div class="exp-card" data-source="open-data" data-domain="astronomy">
    <a class="exp-thumb" href="{% post_url experiments/2026-12-28-astronomy-gmn-interstellar %}">
      <img src="{{ "/assets/experiments/astronomy-gmn-interstellar/fig.png" | relative_url }}" alt="Interstellar meteoroid flux upper bounds and shower velocity-error calibration across 1.98M GMN orbits" />
    </a>
    <div class="exp-main">
      <div class="exp-badges">
        <span class="exp-badge src-open">Open Instrument Data</span>
        <span class="exp-badge">Astronomy</span>
        <a class="exp-badge inst" href="https://globalmeteornetwork.org/" target="_blank" rel="noopener">Global Meteor Network &#8599;</a>
        <span class="exp-badge aixiv-score">aiXiv Review: 7/10 (1 review)</span>
      </div>
      <h3><a href="{% post_url experiments/2026-12-28-astronomy-gmn-interstellar %}">Are thousands of fast meteors really arriving from interstellar space—or are camera speed errors fooling us?</a></h3>
      <p class="exp-desc">Analyzing 1.98 million real 2025–2026 multi-station meteor orbits, known bound showers revealed that true velocity errors are 4×–11× larger than formal camera uncertainties—causing 200 bound Perseids to look interstellar. Once showers are removed and heavy-tailed errors are modeled, we find a clean null result setting a 95% upper bound below 0.031% overall and below 0.0118% (zero events) at 'Oumuamua/Borisov speeds, with no directional excess toward the Solar Apex or Local Interstellar Cloud.</p>
      <div class="exp-links">
        <a class="exp-link primary" href="{% post_url experiments/2026-12-28-astronomy-gmn-interstellar %}">Overview</a>
        <a class="exp-link" href="{{ "/assets/experiments/astronomy-gmn-interstellar/paper.pdf" | relative_url }}">Preprint (PDF)</a>
        <a class="exp-link" href="https://aixiv.science/abs/aixiv.261229.000018" target="_blank" rel="noopener">aiXiv</a>
        <a class="exp-link" href="https://github.com/AshishBora/remote-science-experiments/tree/main/experiments/astronomy-gmn-interstellar" target="_blank" rel="noopener">Code</a>
        <a class="exp-link" href="https://doi.org/10.5281/zenodo.25885185" target="_blank" rel="noopener">Data (Zenodo)</a>
        <a class="exp-link" href="https://github.com/AshishBora/awesome-remote-instruments#radio-optical-astronomy" target="_blank" rel="noopener">Instruments Catalog &#8599;</a>
      </div>
    </div>
  </div>

  <!-- Wave 5 — 5. Plasma: Cross-Tokamak MAST + GOLEM Conformal Disruption Safety -->
  <div class="exp-card" data-source="open-data" data-domain="plasma">
    <a class="exp-thumb" href="{% post_url experiments/2026-12-28-plasma-cross-tokamak-aci %}">
      <img src="{{ "/assets/experiments/plasma-cross-tokamak-aci/fig.png" | relative_url }}" alt="Cross-tokamak ITPA current-quench scaling and zero-shot Online ACI transfer between GOLEM and MAST" />
    </a>
    <div class="exp-main">
      <div class="exp-badges">
        <span class="exp-badge src-open">Open Instrument Data</span>
        <span class="exp-badge">Plasma &amp; Fusion</span>
        <a class="exp-badge inst" href="https://mastapp.site/" target="_blank" rel="noopener">UKAEA FAIR-MAST &#8599;</a>
        <a class="exp-badge inst" href="http://golem.fjfi.cvut.cz/" target="_blank" rel="noopener">GOLEM Tokamak &#8599;</a>
        <span class="exp-badge aixiv-score">aiXiv Reviews: 5.0/10 (6, 4)</span>
      </div>
      <h3><a href="{% post_url experiments/2026-12-28-plasma-cross-tokamak-aci %}">Can AI disruption safety guarantees survive jumping between two completely different fusion reactors?</a></h3>
      <p class="exp-desc">Combining 2,790 multi-year UKAEA MAST discharges (plus 120 raw current-quench waveforms) with 383 GOLEM discharges spanning 93× in plasma current, strictly pre-termination dimensionless MHD invariants beat raw sensors by +5.3 pp AUROC across 2,529 future shots while Rolling Online ACI tracked every safety target within 0.4 pp. Dropping collinear aspect-ratio-dependent features cut cross-reactor extrapolation error 74× and let Online ACI recover 87.5%–90.1% zero-shot coverage across machines.</p>
      <div class="exp-links">
        <a class="exp-link primary" href="{% post_url experiments/2026-12-28-plasma-cross-tokamak-aci %}">Overview</a>
        <a class="exp-link" href="{{ "/assets/experiments/plasma-cross-tokamak-aci/paper.pdf" | relative_url }}">Preprint (PDF)</a>
        <a class="exp-link" href="https://aixiv.science/abs/aixiv.261229.000019" target="_blank" rel="noopener">aiXiv</a>
        <a class="exp-link" href="https://github.com/AshishBora/remote-science-experiments/tree/main/experiments/plasma-cross-tokamak-aci" target="_blank" rel="noopener">Code</a>
        <a class="exp-link" href="https://doi.org/10.5281/zenodo.25885474" target="_blank" rel="noopener">Data (Zenodo)</a>
        <a class="exp-link" href="https://github.com/AshishBora/awesome-remote-instruments#plasma-physics-fusion-nuclear-particle-high-power-lasers" target="_blank" rel="noopener">Instruments Catalog &#8599;</a>
      </div>
    </div>
  </div>

  <!-- Wave 5 — 6. Wireless: Live 3-City FIT IoT-LAB 1-5% TSCH Power & Inter-City Transfer -->
  <div class="exp-card" data-source="live" data-domain="wireless">
    <a class="exp-thumb" href="{% post_url experiments/2026-12-28-wireless-tsch-diurnal %}">
      <img src="{{ "/assets/experiments/wireless-tsch-diurnal/fig.png" | relative_url }}" alt="Real 1% to 100% TSCH hardware OML power draw across three French FIT IoT-LAB cities" />
    </a>
    <div class="exp-main">
      <div class="exp-badges">
        <span class="exp-badge src-live">Live Hardware</span>
        <span class="exp-badge">Wireless &amp; IoT</span>
        <a class="exp-badge inst" href="https://www.iot-lab.info/" target="_blank" rel="noopener">FIT IoT-LAB &#8599;</a>
        <span class="exp-badge aixiv-score">aiXiv Reviews: 4.7/10 (7, 3, 4)</span>
      </div>
      <h3><a href="{% post_url experiments/2026-12-28-wireless-tsch-diurnal %}">How much battery does radio-jamming detection really cost on sleeping IoT sensors across three cities?</a></h3>
      <p class="exp-desc">Flashing real 1%–5% TSCH hardware sleep firmware across three French FIT IoT-LAB cities and auditing every board's wattmeter and serial log revealed a 14.1× (5% DC) to 78.1× (1% DC) overhead gap between slot-synchronized probing (+0.10 mW) and unsynchronized polling (+8.05 mW). Across a 5.5× inter-city jump in office Wi-Fi, a compact 4-feature linear model held 0.847 AUROC where a Random Forest collapsed, while revealing why online ACI must be alarm-latched during sustained jamming.</p>
      <div class="exp-links">
        <a class="exp-link primary" href="{% post_url experiments/2026-12-28-wireless-tsch-diurnal %}">Overview</a>
        <a class="exp-link" href="{{ "/assets/experiments/wireless-tsch-diurnal/paper.pdf" | relative_url }}">Preprint (PDF)</a>
        <a class="exp-link" href="https://aixiv.science/abs/aixiv.261229.000020" target="_blank" rel="noopener">aiXiv</a>
        <a class="exp-link" href="https://github.com/AshishBora/remote-science-experiments/tree/main/experiments/wireless-tsch-diurnal" target="_blank" rel="noopener">Code</a>
        <a class="exp-link" href="https://doi.org/10.5281/zenodo.25886311" target="_blank" rel="noopener">Data (Zenodo)</a>
        <a class="exp-link" href="https://github.com/AshishBora/awesome-remote-instruments#wireless-rf-iot-networking-bare-metal-systems" target="_blank" rel="noopener">Instruments Catalog &#8599;</a>
      </div>
    </div>
  </div>

  <!-- Wave 5 — 7. Space: Four-Instrument Forbush-Thermosphere Superstorm Closure -->
  <div class="exp-card" data-source="open-data" data-domain="space">
    <a class="exp-thumb" href="{% post_url experiments/2026-12-28-space-forbush-thermo %}">
      <img src="{{ "/assets/experiments/space-forbush-thermo/fig.png" | relative_url }}" alt="Four-instrument Sun-to-Thermosphere closure across May 2024 G5, Jan 2026 G4, and Oct 2026 G3 storms" />
    </a>
    <div class="exp-main">
      <div class="exp-badges">
        <span class="exp-badge src-open">Open Instrument Data</span>
        <span class="exp-badge">Space &amp; Ionosphere</span>
        <a class="exp-badge inst" href="https://omniweb.gsfc.nasa.gov/" target="_blank" rel="noopener">NASA OMNI L1 &#8599;</a>
        <a class="exp-badge inst" href="https://www.e-callisto.org/" target="_blank" rel="noopener">e-CALLISTO &#8599;</a>
        <a class="exp-badge inst" href="https://www.nmdb.eu/nest/" target="_blank" rel="noopener">NMDB &#8599;</a>
        <a class="exp-badge inst" href="https://intermagnet.org/" target="_blank" rel="noopener">INTERMAGNET &#8599;</a>
        <a class="exp-badge inst" href="https://network.satnogs.org/" target="_blank" rel="noopener">SatNOGS &#8599;</a>
        <span class="exp-badge aixiv-score">aiXiv Review: 6/10 (1 review)</span>
      </div>
      <h3><a href="{% post_url experiments/2026-12-28-space-forbush-thermo %}">Can ground neutron monitors tell which solar superstorms will hit Earth's auroras and satellites hardest?</a></h3>
      <p class="exp-desc">Fusing four independent global instrument networks across Solar Cycle 25 storms, we contrasted the May 2024 G5 storm (classic two-step cosmic-ray rigidity hardening) against the Jan 2026 G4 storm—which carved a nearly 2× deeper cosmic-ray hole with an ultra-flat hard magnetic barrier and stronger peak auroral heating, confirmed even on sea-level-only stations. Across both superstorms, auroral heating and satellite drag led the cosmic-ray minimum by 4–6 hours.</p>
      <div class="exp-links">
        <a class="exp-link primary" href="{% post_url experiments/2026-12-28-space-forbush-thermo %}">Overview</a>
        <a class="exp-link" href="{{ "/assets/experiments/space-forbush-thermo/paper.pdf" | relative_url }}">Preprint (PDF)</a>
        <a class="exp-link" href="https://aixiv.science/abs/aixiv.261229.000021" target="_blank" rel="noopener">aiXiv</a>
        <a class="exp-link" href="https://github.com/AshishBora/remote-science-experiments/tree/main/experiments/space-forbush-thermo" target="_blank" rel="noopener">Code</a>
        <a class="exp-link" href="https://doi.org/10.5281/zenodo.25886272" target="_blank" rel="noopener">Data (Zenodo)</a>
        <a class="exp-link" href="https://github.com/AshishBora/awesome-remote-instruments#space-orbital-testbeds-ionospheric-science" target="_blank" rel="noopener">Instruments Catalog &#8599;</a>
      </div>
    </div>
  </div>

  <!-- Wave 5 — 8. Robotics: KTH CloudGripper Contact-Phase Conformal Risk Control -->
  <div class="exp-card" data-source="open-data" data-domain="robotics">
    <a class="exp-thumb" href="{% post_url experiments/2026-12-28-robotics-cloudgripper-cp %}">
      <img src="{{ "/assets/experiments/robotics-cloudgripper-cp/fig.png" | relative_url }}" alt="Contact-Phase Calibration Paradox and Contact-ACI across 6 KTH CloudGripper transfers" />
    </a>
    <div class="exp-main">
      <div class="exp-badges">
        <span class="exp-badge src-open">Open Instrument Data</span>
        <span class="exp-badge">Robotics</span>
        <a class="exp-badge inst" href="https://cloudgripper.org/" target="_blank" rel="noopener">KTH CloudGripper &#8599;</a>
        <span class="exp-badge aixiv-score">aiXiv Reviews: 4.7/10 (6, 4, 4)</span>
      </div>
      <h3><a href="{% post_url experiments/2026-12-28-robotics-cloudgripper-cp %}">Why do vision-guided robot arms fail silently across 'identical' cells—and how does contact-phase calibration fix it?</a></h3>
      <p class="exp-desc">Across 1,499 real manipulation episodes (74,950 frames) on five physical KTH CloudGripper arms, we uncovered a Contact-Phase Calibration Paradox: standard online conformal trackers look calibrated overall while failing on 8.6%–11.4% of active-contact frames. Conditioning causally on past object motion (Contact-ACI) locked sustained-contact miscoverage to 5.3%–5.9% and cut risk-adjusted Winkler scores 17%–28%, while honestly quantifying the first-contact blind spot of vision-only kinematics.</p>
      <div class="exp-links">
        <a class="exp-link primary" href="{% post_url experiments/2026-12-28-robotics-cloudgripper-cp %}">Overview</a>
        <a class="exp-link" href="{{ "/assets/experiments/robotics-cloudgripper-cp/paper.pdf" | relative_url }}">Preprint (PDF)</a>
        <a class="exp-link" href="https://aixiv.science/abs/aixiv.261229.000022" target="_blank" rel="noopener">aiXiv</a>
        <a class="exp-link" href="https://github.com/AshishBora/remote-science-experiments/tree/main/experiments/robotics-cloudgripper-cp" target="_blank" rel="noopener">Code</a>
        <a class="exp-link" href="https://doi.org/10.5281/zenodo.25885540" target="_blank" rel="noopener">Data (Zenodo)</a>
        <a class="exp-link" href="https://github.com/AshishBora/awesome-remote-instruments#robotics-cyber-physical-systems" target="_blank" rel="noopener">Instruments Catalog &#8599;</a>
      </div>
    </div>
  </div>

  <!-- Wave 5 — 9. Materials: PSI/ISIS µSR & Multi-Facility Neutron/Synchrotron Magnetism -->
  <div class="exp-card" data-source="open-data" data-domain="materials">
    <a class="exp-thumb" href="{% post_url experiments/2026-12-28-materials-musr-altermagnet %}">
      <img src="{{ "/assets/experiments/materials-musr-altermagnet/fig.png" | relative_url }}" alt="Three-regime µSR model selection across PSI and ISIS beamlines" />
    </a>
    <div class="exp-main">
      <div class="exp-badges">
        <span class="exp-badge src-open">Open Instrument Data</span>
        <span class="exp-badge">Materials</span>
        <a class="exp-badge inst" href="https://www.psi.ch/en/user-office" target="_blank" rel="noopener">PSI SµS &#8599;</a>
        <a class="exp-badge inst" href="https://www.isis.stfc.ac.uk/" target="_blank" rel="noopener">ISIS µSR &amp; WISH &#8599;</a>
        <a class="exp-badge inst" href="https://www.esrf.fr/" target="_blank" rel="noopener">ESRF ID22 &#8599;</a>
        <span class="exp-badge aixiv-score">aiXiv Review: 6/10 (1 review)</span>
      </div>
      <h3><a href="{% post_url experiments/2026-12-28-materials-musr-altermagnet %}">How can we stop false 'magnetism' calls in ultra-sensitive muon-spin experiments across major beamline facilities?</a></h3>
      <p class="exp-desc">Naive cosine fitting triggered 21.4% false-positive static-magnetism calls on non-ordered muon-spin controls from PSI and ISIS. Adding a physical underdamped coherence bound, a two-component dynamic null, and dispersion-calibrated model selection eliminated all false positives (0/14 real, 0/400 bootstrap) while resolving two muon stopping sites in ordered NaOsO3 and cleanly benchmarking thermal-shift-corrected ISIS WISH neutron sensitivity limits.</p>
      <div class="exp-links">
        <a class="exp-link primary" href="{% post_url experiments/2026-12-28-materials-musr-altermagnet %}">Overview</a>
        <a class="exp-link" href="{{ "/assets/experiments/materials-musr-altermagnet/paper.pdf" | relative_url }}">Preprint (PDF)</a>
        <a class="exp-link" href="https://aixiv.science/abs/aixiv.261229.000023" target="_blank" rel="noopener">aiXiv</a>
        <a class="exp-link" href="https://github.com/AshishBora/remote-science-experiments/tree/main/experiments/materials-musr-altermagnet" target="_blank" rel="noopener">Code</a>
        <a class="exp-link" href="https://doi.org/10.5281/zenodo.25885304" target="_blank" rel="noopener">Data (Zenodo)</a>
        <a class="exp-link" href="https://github.com/AshishBora/awesome-remote-instruments#synchrotrons-neutron-sources-materials-chemistry" target="_blank" rel="noopener">Instruments Catalog &#8599;</a>
      </div>
    </div>
  </div>

  <!-- Wave 5 — 10. Neuromorphic: Live BrainScaleS-2 Active vs. Passive Dendrites -->
  <div class="exp-card" data-source="live" data-domain="neuromorphic">
    <a class="exp-thumb" href="{% post_url experiments/2026-12-29-neuromorphic-bss2-dendrites %}">
      <img src="{{ "/assets/experiments/neuromorphic-bss2-dendrites/fig.png" | relative_url }}" alt="Live BrainScaleS-2 MADC dendritic plateau traces and 192-pair latch-up audit" />
    </a>
    <div class="exp-main">
      <div class="exp-badges">
        <span class="exp-badge src-live">Live Hardware</span>
        <span class="exp-badge">Neuromorphic</span>
        <a class="exp-badge inst" href="https://www.ebrains.eu/" target="_blank" rel="noopener">EBRAINS BrainScaleS-2 &#8599;</a>
        <span class="exp-badge aixiv-score">aiXiv Reviews: 5.0/10 (7, 4, 4)</span>
      </div>
      <h3><a href="{% post_url experiments/2026-12-29-neuromorphic-bss2-dendrites %}">Do artificial 'dendrites' actually help analog brain chips compute better—or does transistor mismatch break them?</a></h3>
      <p class="exp-desc">Across 384 live analog neuron compartments on Heidelberg's 65 nm BrainScaleS-2 chip, uniform active dendritic plateaus split into 69.8% silent and 5.2% runaway latch-up under real mismatch. Passive 2-compartment diffusion (97.1%) beat baseline point neurons and matched threshold-aligned point neurons (95.7%) with half the synapses and readout channels—yet both 2-compartment designs collapsed under drift (27%–34% vs. 84.9% for matched point neurons).</p>
      <div class="exp-links">
        <a class="exp-link primary" href="{% post_url experiments/2026-12-29-neuromorphic-bss2-dendrites %}">Overview</a>
        <a class="exp-link" href="{{ "/assets/experiments/neuromorphic-bss2-dendrites/paper.pdf" | relative_url }}">Preprint (PDF)</a>
        <a class="exp-link" href="https://aixiv.science/abs/aixiv.261229.000024" target="_blank" rel="noopener">aiXiv</a>
        <a class="exp-link" href="https://github.com/AshishBora/remote-science-experiments/tree/main/experiments/neuromorphic-bss2-dendrites" target="_blank" rel="noopener">Code</a>
        <a class="exp-link" href="https://doi.org/10.5281/zenodo.25885470" target="_blank" rel="noopener">Data (Zenodo)</a>
        <a class="exp-link" href="https://github.com/AshishBora/awesome-remote-instruments#neuromorphic-computing-brain-inspired-hardware" target="_blank" rel="noopener">Instruments Catalog &#8599;</a>
      </div>
    </div>
  </div>

  <!-- 1. Biology: Living Human Brain Organoids -->
  <div class="exp-card" data-source="open-data" data-domain="biology">
    <a class="exp-thumb" href="{% post_url experiments/2026-12-28-biology-organoid-criticality %}">
      <img src="{{ "/assets/experiments/biology-organoid-criticality/fig.png" | relative_url }}" alt="Cross-platform convergence to a universal reverberating regime across 52 living human brain organoids" />
    </a>
    <div class="exp-main">
      <div class="exp-badges">
        <span class="exp-badge src-open">Open Instrument Data</span>
        <span class="exp-badge">Biology &amp; Wetware</span>
        <a class="exp-badge inst" href="https://finalspark.com/" target="_blank" rel="noopener">FinalSpark Neuroplatform &#8599;</a>
        <a class="exp-badge inst" href="https://braingeneers.gi.ucsc.edu/" target="_blank" rel="noopener">UCSC Braingeneers &#8599;</a>
        <span class="exp-badge aixiv-score">aiXiv Review: 7/10 (1 review)</span>
      </div>
      <h3><a href="{% post_url experiments/2026-12-28-biology-organoid-criticality %}">Do living human brain organoids truly self-organize near a critical tipping point—or is it an electrode artifact?</a></h3>
      <p class="exp-desc">Across 58 recordings of 52 living human brain organoids from two radically different electrode platforms, we found that 8-electrode subsampling collapses standard avalanche metrics by 75%–88% and exposed a surrogate flaw in standard branching estimators. Deriving an exact cross-channel estimator fixed both artifacts—revealing that once recording duration is matched, both platforms converge to one statistically indistinguishable universal reverberating regime.</p>
      <div class="exp-links">
        <a class="exp-link primary" href="{% post_url experiments/2026-12-28-biology-organoid-criticality %}">Overview</a>
        <a class="exp-link" href="{{ "/assets/experiments/biology-organoid-criticality/paper.pdf" | relative_url }}">Preprint (PDF)</a>
        <a class="exp-link" href="https://aixiv.science/abs/aixiv.261230.000013" target="_blank" rel="noopener">aiXiv</a>
        <a class="exp-link" href="https://github.com/AshishBora/remote-science-experiments/tree/main/experiments/biology-organoid-criticality" target="_blank" rel="noopener">Code</a>
        <a class="exp-link" href="https://doi.org/10.5281/zenodo.25885214" target="_blank" rel="noopener">Data (Zenodo)</a>
        <a class="exp-link" href="https://github.com/AshishBora/awesome-remote-instruments#biology-structural-biology-microscopy-wetware-neuroscience" target="_blank" rel="noopener">Instruments Catalog &#8599;</a>
      </div>
    </div>
  </div>

  <!-- 2. Quantum: 100q Bipartite Staggered DD & Floquet DTC -->
  <div class="exp-card" data-source="live" data-domain="quantum">
    <a class="exp-thumb" href="{% post_url experiments/2026-12-28-quantum-xy4-correlation-paradox %}">
      <img src="{{ "/assets/experiments/quantum-xy4-paradox/fig.png" | relative_url }}" alt="100-qubit Bipartite Staggered-Sublattice XY4 proof-of-fix on IBM Heron r2" />
    </a>
    <div class="exp-main">
      <div class="exp-badges">
        <span class="exp-badge src-live">Live Hardware</span>
        <span class="exp-badge">Quantum Hardware</span>
        <a class="exp-badge inst" href="https://quantum.ibm.com/" target="_blank" rel="noopener">IBM Quantum (ibm_fez &amp; ibm_kingston) &#8599;</a>
        <span class="exp-badge aixiv-score">aiXiv Review: 6/10 (1 review)</span>
      </div>
      <h3><a href="{% post_url experiments/2026-12-28-quantum-xy4-correlation-paradox %}">Do standard quantum error-suppression pulses accidentally create correlated errors across 100 qubits—and when does a staggered fix work?</a></h3>
      <p class="exp-desc">Across 100 connected qubits on two IBM Heron r2 chips, standard synchronized XY4 pulses cut single-qubit errors yet amplified correlated pair errors. Staggering the pulses across alternating sublattices collapsed nearest-neighbor correlations 4.5×–5.2× and cut total error an extra 17%–23% with zero extra gates—while 100-qubit Floquet time-crystal tests mapped the exact boundary where self-echoing drives make extra pulses counterproductive.</p>
      <div class="exp-links">
        <a class="exp-link primary" href="{% post_url experiments/2026-12-28-quantum-xy4-correlation-paradox %}">Overview</a>
        <a class="exp-link" href="{{ "/assets/experiments/quantum-xy4-paradox/paper.pdf" | relative_url }}">Preprint (PDF)</a>
        <a class="exp-link" href="https://aixiv.science/abs/aixiv.261230.000014" target="_blank" rel="noopener">aiXiv</a>
        <a class="exp-link" href="https://github.com/AshishBora/remote-science-experiments/tree/main/experiments/quantum-xy4-paradox" target="_blank" rel="noopener">Code</a>
        <a class="exp-link" href="https://doi.org/10.5281/zenodo.25885514" target="_blank" rel="noopener">Data (Zenodo)</a>
        <a class="exp-link" href="https://github.com/AshishBora/awesome-remote-instruments#quantum-computing-quantum-hardware-real-qpus" target="_blank" rel="noopener">Instruments Catalog &#8599;</a>
      </div>
    </div>
  </div>

  <!-- 3. Astronomy: White Dwarf Debris -->
  <div class="exp-card" data-source="open-data" data-domain="astronomy">
    <a class="exp-thumb" href="{% post_url experiments/2026-12-28-astronomy-white-dwarf-debris %}">
      <img src="{{ "/assets/experiments/astronomy-wd-debris/fig.png" | relative_url }}" alt="20-second orbit-by-orbit transit river plot of ZTF J0328-1219 in late-2026 TESS" />
    </a>
    <div class="exp-main">
      <div class="exp-badges">
        <span class="exp-badge src-open">Open Instrument Data</span>
        <span class="exp-badge">Astronomy</span>
        <a class="exp-badge inst" href="https://www.stsci.edu/" target="_blank" rel="noopener">NASA TESS &#8599;</a>
        <a class="exp-badge inst" href="https://www.ztf.caltech.edu/" target="_blank" rel="noopener">ZTF &#8599;</a>
        <span class="exp-badge aixiv-score">aiXiv Review: 5/10 (1 review)</span>
      </div>
      <h3><a href="{% post_url experiments/2026-12-28-astronomy-white-dwarf-debris %}">Are dust clouds around dead stars permanent rings—or violent, short-lived asteroid smashups?</a></h3>
      <p class="exp-desc">Tracking 71 consecutive orbits of the white dwarf ZTF J0328–1219 in brand-new late-2026 NASA TESS 20-second data, we caught a real-time 3.8-fold transit collapse—from blocking 34.5% of the star's light down to 9.1% in just 27 days. By contrast, a companion system (WD 1054–226) held its 23.1-minute beat to within 0.04% over seven straight years, showing both violent disruption and long-lived stability exist in nature.</p>
      <div class="exp-links">
        <a class="exp-link primary" href="{% post_url experiments/2026-12-28-astronomy-white-dwarf-debris %}">Overview</a>
        <a class="exp-link" href="{{ "/assets/experiments/astronomy-wd-debris/paper.pdf" | relative_url }}">Preprint (PDF)</a>
        <a class="exp-link" href="https://aixiv.science/abs/aixiv.261230.000015" target="_blank" rel="noopener">aiXiv</a>
        <a class="exp-link" href="https://github.com/AshishBora/remote-science-experiments/tree/main/experiments/astronomy-wd-debris" target="_blank" rel="noopener">Code</a>
        <a class="exp-link" href="https://doi.org/10.5281/zenodo.25885201" target="_blank" rel="noopener">Data (Zenodo)</a>
        <a class="exp-link" href="https://github.com/AshishBora/awesome-remote-instruments#radio-optical-astronomy" target="_blank" rel="noopener">Instruments Catalog &#8599;</a>
      </div>
    </div>
  </div>

  <!-- 4. Materials: Synchrotron Hidden Symmetry Atlas -->
  <div class="exp-card" data-source="open-data" data-domain="materials">
    <a class="exp-thumb" href="{% post_url experiments/2026-12-28-materials-synchrotron-symmetry %}">
      <img src="{{ "/assets/experiments/materials-synchrotron-symmetry/fig.png" | relative_url }}" alt="Purely c-axis-selective amino-acid microstrain across 625 Diamond I11 calcite crystals" />
    </a>
    <div class="exp-main">
      <div class="exp-badges">
        <span class="exp-badge src-open">Open Instrument Data</span>
        <span class="exp-badge">Materials</span>
        <a class="exp-badge inst" href="https://www.esrf.fr/" target="_blank" rel="noopener">ESRF ID22 &#8599;</a>
        <a class="exp-badge inst" href="https://www.diamond.ac.uk/" target="_blank" rel="noopener">Diamond Light Source I11 &#8599;</a>
        <span class="exp-badge aixiv-score">aiXiv Review: 6/10 (1 review)</span>
      </div>
      <h3><a href="{% post_url experiments/2026-12-28-materials-synchrotron-symmetry %}">Can synchrotron X-rays automatically separate hidden crystal symmetry-breaking from directional internal strain?</a></h3>
      <p class="exp-desc">Standard statistical tests falsely flagged 54% of pure calcite controls as broken symmetry on high-count synchrotron X-rays. Upgrading to an asymmetric axial-divergence profile and dispersion-calibrated quasi-BIC cut false positives to 1.3% (1/78), recovered true orthorhombic distortion across all 11 ESRF LaFeO₃ temperatures, and extracted a cluster-robust per-mole-ratio elastic susceptibility law across 625 Diamond I11 calcite crystals.</p>
      <div class="exp-links">
        <a class="exp-link primary" href="{% post_url experiments/2026-12-28-materials-synchrotron-symmetry %}">Overview</a>
        <a class="exp-link" href="{{ "/assets/experiments/materials-synchrotron-symmetry/paper.pdf" | relative_url }}">Preprint (PDF)</a>
        <a class="exp-link" href="https://aixiv.science/abs/aixiv.261230.000016" target="_blank" rel="noopener">aiXiv</a>
        <a class="exp-link" href="https://github.com/AshishBora/remote-science-experiments/tree/main/experiments/materials-synchrotron-symmetry" target="_blank" rel="noopener">Code</a>
        <a class="exp-link" href="https://doi.org/10.5281/zenodo.25885444" target="_blank" rel="noopener">Data (Zenodo)</a>
        <a class="exp-link" href="https://github.com/AshishBora/awesome-remote-instruments#synchrotrons-neutron-sources-materials-chemistry" target="_blank" rel="noopener">Instruments Catalog &#8599;</a>
      </div>
    </div>
  </div>

  <!-- 5. Neuromorphic: Live Heidelberg BrainScaleS-2 -->
  <div class="exp-card" data-source="live" data-domain="neuromorphic">
    <a class="exp-thumb" href="{% post_url experiments/2026-12-28-neuromorphic-brainscales2 %}">
      <img src="{{ "/assets/experiments/neuromorphic-brainscales2/fig.png" | relative_url }}" alt="Controlled 4-way live BrainScaleS-2 operating-point crossover across 6 physical sub-arrays" />
    </a>
    <div class="exp-main">
      <div class="exp-badges">
        <span class="exp-badge src-live">Live Hardware</span>
        <span class="exp-badge">Neuromorphic</span>
        <a class="exp-badge inst" href="https://www.ebrains.eu/" target="_blank" rel="noopener">EBRAINS BrainScaleS-2 &#8599;</a>
        <span class="exp-badge aixiv-score">aiXiv Review: 7/10 (1 review)</span>
      </div>
      <h3><a href="{% post_url experiments/2026-12-28-neuromorphic-brainscales2 %}">When does firing-rate homeostasis heal a mismatched 65 nm analog brain chip—and when does it destroy selectivity?</a></h3>
      <p class="exp-desc">Running live on physical Heidelberg BrainScaleS-2 analog silicon (512 neurons across 6 disjoint sub-arrays × 3 trials), we mapped a 25× mismatch jump without calibration and uncovered a clean operating-point crossover: unconditional homeostasis wins decisively in over-driven tonic regimes (75.5%, +19.5 pp), whereas dead-zone gated homeostasis prevents selectivity collapse under severe drift (71.9% vs. 57.0%) while rescuing 100% of silent physical neurons.</p>
      <div class="exp-links">
        <a class="exp-link primary" href="{% post_url experiments/2026-12-28-neuromorphic-brainscales2 %}">Overview</a>
        <a class="exp-link" href="{{ "/assets/experiments/neuromorphic-brainscales2/paper.pdf" | relative_url }}">Preprint (PDF)</a>
        <a class="exp-link" href="https://aixiv.science/abs/aixiv.261230.000017" target="_blank" rel="noopener">aiXiv</a>
        <a class="exp-link" href="https://github.com/AshishBora/remote-science-experiments/tree/main/experiments/neuromorphic-brainscales2" target="_blank" rel="noopener">Code</a>
        <a class="exp-link" href="https://doi.org/10.5281/zenodo.25885468" target="_blank" rel="noopener">Data (Zenodo)</a>
        <a class="exp-link" href="https://github.com/AshishBora/awesome-remote-instruments#neuromorphic-computing-brain-inspired-hardware" target="_blank" rel="noopener">Instruments Catalog &#8599;</a>
      </div>
    </div>
  </div>

  <!-- 6. Space: SatNOGS Thermospheric Drag -->
  <div class="exp-card" data-source="open-data" data-domain="space">
    <a class="exp-thumb" href="{% post_url experiments/2026-12-28-space-thermospheric-drag %}">
      <img src="{{ "/assets/experiments/space-drag/fig.png" | relative_url }}" alt="Two-storm SatNOGS thermospheric drag inversion with bootstrap confidence bands" />
    </a>
    <div class="exp-main">
      <div class="exp-badges">
        <span class="exp-badge src-open">Open Instrument Data</span>
        <span class="exp-badge">Space &amp; Ionosphere</span>
        <a class="exp-badge inst" href="https://network.satnogs.org/" target="_blank" rel="noopener">SatNOGS Global Network &#8599;</a>
        <span class="exp-badge aixiv-score">aiXiv Review: 5/10 (1 review)</span>
      </div>
      <h3><a href="{% post_url experiments/2026-12-28-space-thermospheric-drag %}">Can volunteer-run radio antennas detect solar-storm atmospheric swelling faster than official satellite tracking?</a></h3>
      <p class="exp-desc">Using 1.4 GB of raw radio audio from volunteer SatNOGS ground stations across two major 2026 solar storms (controlled for background solar EUV heating), our 6-hour Doppler inversion caught the peak Jan G4 drag surge 12–18 hours earlier than official orbital updates, revealed atmospheric scale height swelling to 113.8 km above the 82.6 km quiet baseline, and exposed 8–12 km of real-time tracking error.</p>
      <div class="exp-links">
        <a class="exp-link primary" href="{% post_url experiments/2026-12-28-space-thermospheric-drag %}">Overview</a>
        <a class="exp-link" href="{{ "/assets/experiments/space-drag/paper.pdf" | relative_url }}">Preprint (PDF)</a>
        <a class="exp-link" href="https://aixiv.science/abs/aixiv.261230.000018" target="_blank" rel="noopener">aiXiv</a>
        <a class="exp-link" href="https://github.com/AshishBora/remote-science-experiments/tree/main/experiments/space-drag" target="_blank" rel="noopener">Code</a>
        <a class="exp-link" href="https://doi.org/10.5281/zenodo.25885553" target="_blank" rel="noopener">Data (Zenodo)</a>
        <a class="exp-link" href="https://github.com/AshishBora/awesome-remote-instruments#space-orbital-testbeds-ionospheric-science" target="_blank" rel="noopener">Instruments Catalog &#8599;</a>
      </div>
    </div>
  </div>

  <!-- 6. Plasma: Unified GOLEM Tokamak -->
  <div class="exp-card" data-source="open-data" data-domain="plasma">
    <a class="exp-thumb" href="{% post_url experiments/2026-12-28-plasma-golem-runaway-electrons %}">
      <img src="{{ "/assets/experiments/plasma-golem/fig.png" | relative_url }}" alt="Forward-chaining disruption forecasting and rolling-window Online ACI across 1,541 GOLEM discharges" />
    </a>
    <div class="exp-main">
      <div class="exp-badges">
        <span class="exp-badge src-open">Open Instrument Data</span>
        <span class="exp-badge">Plasma &amp; Fusion</span>
        <a class="exp-badge inst" href="http://golem.fjfi.cvut.cz/" target="_blank" rel="noopener">GOLEM Tokamak &#8599;</a>
        <span class="exp-badge aixiv-score">aiXiv Review: 6/10 (1 review)</span>
      </div>
      <h3><a href="{% post_url experiments/2026-12-28-plasma-golem-runaway-electrons %}">Can physics features and online self-calibration keep fusion reactor predictions reliable as the reactor walls drift?</a></h3>
      <p class="exp-desc">Across 1,541 real GOLEM tokamak discharges spanning 25 campaigns and three gases, we disentangled magnetic-fluctuation and gas-pressure effects on runaway electrons and ran a strictly chronological benchmark across 20 unseen future hydrogen campaigns. Pairing magnetic/pressure precursors with rolling-window Online Adaptive Conformal Inference prevented static coverage collapse and tracked every nominal safety target within 0.5–2 percentage points.</p>
      <div class="exp-links">
        <a class="exp-link primary" href="{% post_url experiments/2026-12-28-plasma-golem-runaway-electrons %}">Overview</a>
        <a class="exp-link" href="{{ "/assets/experiments/plasma-golem/paper.pdf" | relative_url }}">Preprint (PDF)</a>
        <a class="exp-link" href="https://aixiv.science/abs/aixiv.261230.000019" target="_blank" rel="noopener">aiXiv</a>
        <a class="exp-link" href="https://github.com/AshishBora/remote-science-experiments/tree/main/experiments/plasma-golem" target="_blank" rel="noopener">Code</a>
        <a class="exp-link" href="https://doi.org/10.5281/zenodo.25885179" target="_blank" rel="noopener">Data (Zenodo)</a>
        <a class="exp-link" href="https://github.com/AshishBora/awesome-remote-instruments#plasma-physics-fusion-nuclear-particle-high-power-lasers" target="_blank" rel="noopener">Instruments Catalog &#8599;</a>
      </div>
    </div>
  </div>

  <!-- 7. Wireless: Multi-Site FIT IoT-LAB -->
  <div class="exp-card" data-source="live" data-domain="wireless">
    <a class="exp-thumb" href="{% post_url experiments/2026-12-28-wireless-iotlab-jamming %}">
      <img src="{{ "/assets/experiments/wireless-iotlab-jamming/fig.png" | relative_url }}" alt="Hardware OML energy Pareto frontier and duty-cycled TSCH overhead scaling on FIT IoT-LAB" />
    </a>
    <div class="exp-main">
      <div class="exp-badges">
        <span class="exp-badge src-live">Live Hardware</span>
        <span class="exp-badge">Wireless &amp; IoT</span>
        <a class="exp-badge inst" href="https://www.iot-lab.info/" target="_blank" rel="noopener">FIT IoT-LAB &#8599;</a>
        <span class="exp-badge aixiv-score">aiXiv Review: 6/10 (1 review)</span>
      </div>
      <h3><a href="{% post_url experiments/2026-12-28-wireless-iotlab-jamming %}">Can a tiny battery-powered sensor tell stealthy radio jamming apart from everyday Bluetooth traffic across different buildings?</a></h3>
      <p class="exp-desc">Running live hardware campaigns across two separate FIT IoT-LAB buildings in France (Saclay and Grenoble) with real wattmeters, we flashed a 96-byte integer detector and 4-line online threshold tracker onto Cortex-M3 sensors. Live on-chip detection hit 0.891 AUROC at under 0.5% slot-synchronized energy cost, and online calibration cut zero-shot cross-building false alarms in half (22.8% → 11.7%).</p>
      <div class="exp-links">
        <a class="exp-link primary" href="{% post_url experiments/2026-12-28-wireless-iotlab-jamming %}">Overview</a>
        <a class="exp-link" href="{{ "/assets/experiments/wireless-iotlab-jamming/paper.pdf" | relative_url }}">Preprint (PDF)</a>
        <a class="exp-link" href="https://aixiv.science/abs/aixiv.261230.000020" target="_blank" rel="noopener">aiXiv</a>
        <a class="exp-link" href="https://github.com/AshishBora/remote-science-experiments/tree/main/experiments/wireless-iotlab-jamming" target="_blank" rel="noopener">Code</a>
        <a class="exp-link" href="https://doi.org/10.5281/zenodo.25886275" target="_blank" rel="noopener">Data (Zenodo)</a>
        <a class="exp-link" href="https://github.com/AshishBora/awesome-remote-instruments#wireless-rf-iot-networking-bare-metal-systems" target="_blank" rel="noopener">Instruments Catalog &#8599;</a>
      </div>
    </div>
  </div>

  <!-- 8. Robotics: Outdoor Aerial 5G Online Conformal Risk Control -->
  <div class="exp-card" data-source="open-data" data-domain="robotics">
    <a class="exp-thumb" href="{% post_url experiments/2026-12-28-robotics-aerpaw-5g-uav %}">
      <img src="{{ "/assets/experiments/robotics-aerpaw-5g-uav/fig.png" | relative_url }}" alt="Multi-step lookahead 5G NR data-muling goodput and burst-outage suppression" />
    </a>
    <div class="exp-main">
      <div class="exp-badges">
        <span class="exp-badge src-open">Open Instrument Data</span>
        <span class="exp-badge">Robotics</span>
        <a class="exp-badge inst" href="https://aerpaw.org/" target="_blank" rel="noopener">NSF AERPAW &#8599;</a>
        <span class="exp-badge aixiv-score">aiXiv Review: 6/10 (1 review)</span>
      </div>
      <h3><a href="{% post_url experiments/2026-12-28-robotics-aerpaw-5g-uav %}">Can online self-calibrating safety margins stop outdoor 5G drones from suffering long wireless blackouts?</a></h3>
      <p class="exp-desc">Evaluating five apples-to-apples online-updated RF predictors across 12,877 real outdoor measurements from NSF AERPAW and a 4.9 GHz 5G UAV testbed, we found that replacing Gaussian uncertainty bounds with Online Adaptive Conformal Inference on the exact same spatial model cut 5G miscoverage from 17.7% to 5.5% and slashed maximum consecutive blackout bursts by 27×–31× even across an abrupt real-world 5G beam-uptilt shift.</p>
      <div class="exp-links">
        <a class="exp-link primary" href="{% post_url experiments/2026-12-28-robotics-aerpaw-5g-uav %}">Overview</a>
        <a class="exp-link" href="{{ "/assets/experiments/robotics-aerpaw-5g-uav/paper.pdf" | relative_url }}">Preprint (PDF)</a>
        <a class="exp-link" href="https://aixiv.science/abs/aixiv.261230.000021" target="_blank" rel="noopener">aiXiv</a>
        <a class="exp-link" href="https://github.com/AshishBora/remote-science-experiments/tree/main/experiments/robotics-aerpaw-5g-uav" target="_blank" rel="noopener">Code</a>
        <a class="exp-link" href="https://doi.org/10.5281/zenodo.25885538" target="_blank" rel="noopener">Data (Zenodo)</a>
        <a class="exp-link" href="https://github.com/AshishBora/awesome-remote-instruments#robotics-cyber-physical-systems" target="_blank" rel="noopener">Instruments Catalog &#8599;</a>
      </div>
    </div>
  </div>

  <!-- 9. Quantum: 54q IBM MCM Shielding -->
  <div class="exp-card" data-source="live" data-domain="quantum">
    <a class="exp-thumb" href="{% post_url experiments/2026-12-28-quantum-ibm-mcm-shielding %}">
      <img src="{{ "/assets/experiments/quantum-ibm-mcm/fig.png" | relative_url }}" alt="IBM Heron r2 MCM dynamical decoupling results" />
    </a>
    <div class="exp-main">
      <div class="exp-badges">
        <span class="exp-badge src-live">Live Hardware</span>
        <span class="exp-badge">Quantum Hardware</span>
        <a class="exp-badge inst" href="https://quantum.ibm.com/" target="_blank" rel="noopener">IBM Quantum (ibm_fez &amp; ibm_kingston) &#8599;</a>
        <span class="exp-badge aixiv-score">aiXiv Review: 5/10 (1 review)</span>
      </div>
      <h3><a href="{% post_url experiments/2026-12-28-quantum-ibm-mcm-shielding %}">Can we stop a quantum computer from losing information while measuring its qubits mid-calculation?</a></h3>
      <p class="exp-desc">Across 264,192 real runs on two 156-qubit IBM Heron r2 chips, measuring qubits mid-circuit caused a 5×–8× jump in charge leakage—roughly 75%–80% from passive spectator decay during the readout barrier and 20%–25% from active readout disturbance. Adding spectator XY4 shielding cut signed-mean charge bias by 21%–34% while revealing a clean tradeoff with exact charge-sector retention due to symmetrized depolarization.</p>
      <div class="exp-links">
        <a class="exp-link primary" href="{% post_url experiments/2026-12-28-quantum-ibm-mcm-shielding %}">Overview</a>
        <a class="exp-link" href="{{ "/assets/experiments/quantum-ibm-mcm/paper.pdf" | relative_url }}">Preprint (PDF)</a>
        <a class="exp-link" href="https://aixiv.science/abs/aixiv.261230.000022" target="_blank" rel="noopener">aiXiv</a>
        <a class="exp-link" href="https://github.com/AshishBora/remote-science-experiments/tree/main/experiments/quantum-ibm-mcm" target="_blank" rel="noopener">Code</a>
        <a class="exp-link" href="https://doi.org/10.5281/zenodo.25885496" target="_blank" rel="noopener">Data (Zenodo)</a>
        <a class="exp-link" href="https://github.com/AshishBora/awesome-remote-instruments#quantum-computing-quantum-hardware-real-qpus" target="_blank" rel="noopener">Instruments Catalog &#8599;</a>
      </div>
    </div>
  </div>

  <!-- 10. Space: Bi-Hemispheric KiwiSDR Array -->
  <div class="exp-card" data-source="live" data-domain="space">
    <a class="exp-thumb" href="{% post_url experiments/2026-12-28-space-kiwisdr-atmospheric-waves %}">
      <img src="{{ "/assets/experiments/space-es-mstid/fig.png" | relative_url }}" alt="De-clustered bi-hemispheric KiwiSDR controls and baseband IQ diagnostics" />
    </a>
    <div class="exp-main">
      <div class="exp-badges">
        <span class="exp-badge src-live">Live Hardware</span>
        <span class="exp-badge">Space &amp; Ionosphere</span>
        <a class="exp-badge inst" href="http://rx.kiwisdr.com/" target="_blank" rel="noopener">KiwiSDR Network &#8599;</a>
        <a class="exp-badge inst" href="https://giro.uml.edu/" target="_blank" rel="noopener">GIRO Digisondes &#8599;</a>
        <span class="exp-badge aixiv-score">aiXiv Review: 5/10 (1 review)</span>
      </div>
      <h3><a href="{% post_url experiments/2026-12-28-space-kiwisdr-atmospheric-waves %}">Can public GPS-locked shortwave radios across both hemispheres act as a phased-array camera for Earth's upper atmosphere?</a></h3>
      <p class="exp-desc">Synchronizing 23 strictly independent GPS-locked public KiwiSDR receivers across North America (winter) and Australia/New Zealand (summer Sporadic-E confirmed at 94% blanketing by live ionosondes) cut spatial aliasing sidelobes by 44%. Controlling for frequency scaling reversed raw scintillation trends, while high-resolution baseband IQ spectrograms proved drifting dual-skywave multipath over steep-incidence New Zealand skip-zone paths.</p>
      <div class="exp-links">
        <a class="exp-link primary" href="{% post_url experiments/2026-12-28-space-kiwisdr-atmospheric-waves %}">Overview</a>
        <a class="exp-link" href="{{ "/assets/experiments/space-es-mstid/paper.pdf" | relative_url }}">Preprint (PDF)</a>
        <a class="exp-link" href="https://aixiv.science/abs/aixiv.261231.000002" target="_blank" rel="noopener">aiXiv</a>
        <a class="exp-link" href="https://github.com/AshishBora/remote-science-experiments/tree/main/experiments/space-es-mstid" target="_blank" rel="noopener">Code</a>
        <a class="exp-link" href="https://doi.org/10.5281/zenodo.25885765" target="_blank" rel="noopener">Data (Zenodo)</a>
        <a class="exp-link" href="https://github.com/AshishBora/awesome-remote-instruments#space-orbital-testbeds-ionospheric-science" target="_blank" rel="noopener">Instruments Catalog &#8599;</a>
      </div>
    </div>
  </div>

  <!-- 11. Astronomy: 20-s M-Dwarf Flares -->
  <div class="exp-card" data-source="open-data" data-domain="astronomy">
    <a class="exp-thumb" href="{% post_url experiments/2026-12-28-astronomy-mdwarf-flares %}">
      <img src="{{ "/assets/experiments/astronomy-mdwarf-flares/fig.png" | relative_url }}" alt="Injection-recovery energy completeness and flare frequency limits across 22 M-dwarf stars" />
    </a>
    <div class="exp-main">
      <div class="exp-badges">
        <span class="exp-badge src-open">Open Instrument Data</span>
        <span class="exp-badge">Astronomy</span>
        <a class="exp-badge inst" href="https://www.stsci.edu/" target="_blank" rel="noopener">NASA TESS &#8599;</a>
        <a class="exp-badge inst" href="https://www.ztf.caltech.edu/" target="_blank" rel="noopener">ZTF &#8599;</a>
        <span class="exp-badge aixiv-score">aiXiv Review: 6/10 (1 review)</span>
      </div>
      <h3><a href="{% post_url experiments/2026-12-28-astronomy-mdwarf-flares %}">Do rapid stellar flares on small red stars cluster in chains—and how much do 2-minute exposures blur them out?</a></h3>
      <p class="exp-desc">Scanning 4.18 million 20-second NASA TESS measurements across 23 M-dwarf stars (527 flares), we found zero flare clustering in fully-convective dwarfs and showed that apparent clustering on young AU Mic is partly confounded by starspot rotation (though a Hawkes cascade still improves fit). We also confirmed 72% of flares rise faster than 2 minutes—smearing peaks 1.7×–2.5×—and set energy-calibrated completeness limits across quiescent JWST hosts.</p>
      <div class="exp-links">
        <a class="exp-link primary" href="{% post_url experiments/2026-12-28-astronomy-mdwarf-flares %}">Overview</a>
        <a class="exp-link" href="{{ "/assets/experiments/astronomy-mdwarf-flares/paper.pdf" | relative_url }}">Preprint (PDF)</a>
        <a class="exp-link" href="https://aixiv.science/abs/aixiv.261231.000003" target="_blank" rel="noopener">aiXiv</a>
        <a class="exp-link" href="https://github.com/AshishBora/remote-science-experiments/tree/main/experiments/astronomy-mdwarf-flares" target="_blank" rel="noopener">Code</a>
        <a class="exp-link" href="https://doi.org/10.5281/zenodo.25885199" target="_blank" rel="noopener">Data (Zenodo)</a>
        <a class="exp-link" href="https://github.com/AshishBora/awesome-remote-instruments#radio-optical-astronomy" target="_blank" rel="noopener">Instruments Catalog &#8599;</a>
      </div>
    </div>
  </div>

</div>

<script>
(function() {
  var domainBtns = document.querySelectorAll('#expFilters .exp-filter-btn');
  var sourceBtns = document.querySelectorAll('#expSourceFilters .exp-filter-btn');
  var cards = document.querySelectorAll('.exp-card');
  var activeDomain = 'all';
  var activeSource = 'all';

  function applyFilters() {
    cards.forEach(function(card) {
      var dOk = (activeDomain === 'all' || card.getAttribute('data-domain') === activeDomain);
      var sOk = (activeSource === 'all' || card.getAttribute('data-source') === activeSource);
      if (dOk && sOk) {
        card.classList.remove('hidden');
      } else {
        card.classList.add('hidden');
      }
    });
  }

  domainBtns.forEach(function(btn) {
    btn.addEventListener('click', function() {
      domainBtns.forEach(function(b) { b.classList.remove('active'); });
      btn.classList.add('active');
      activeDomain = btn.getAttribute('data-filter');
      applyFilters();
    });
  });

  sourceBtns.forEach(function(btn) {
    btn.addEventListener('click', function() {
      sourceBtns.forEach(function(b) { b.classList.remove('active'); });
      btn.classList.add('active');
      activeSource = btn.getAttribute('data-source-filter');
      applyFilters();
    });
  });
})();
</script>
