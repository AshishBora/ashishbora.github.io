---
layout: page
title: Experiments
permalink: /experiments/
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
  border-color: #0f172a;
  color: #ffffff;
}
.exp-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.exp-card {
  display: grid;
  grid-template-columns: 180px 1fr;
  gap: 18px;
  align-items: start;
  padding: 18px;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  background: #ffffff;
  box-shadow: 0 1px 4px rgba(15, 23, 42, 0.04);
}
.exp-card.hidden {
  display: none;
}
.exp-thumb {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 180px;
  height: 126px;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
  background: #f8fafc;
  overflow: hidden;
}
.exp-thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.exp-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 6px;
}
.exp-badge {
  display: inline-block;
  font-size: 11px;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 999px;
  background: #eff6ff;
  color: #1d4ed8;
  border: 1px solid #bfdbfe;
}
.exp-badge.inst {
  background: #f8fafc;
  color: #475569;
  border-color: #e2e8f0;
}
.exp-badge.preprint {
  background: #ecfdf5;
  color: #047857;
  border-color: #a7f3d0;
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
  AI-assisted empirical experiments designed and run remotely on <strong>free, real physical scientific instruments</strong>—including superconducting quantum processors, global radio antenna networks, a fusion tokamak, and space/ground telescopes. These are unpublished working preprints and experimental notes backed by archived raw instrument data (see also the instrument catalog <a href="https://github.com/AshishBora/awesome-remote-instruments"><strong>awesome-remote-instruments</strong></a>).
</p>

<div class="exp-filters" id="expFilters">
  <button class="exp-filter-btn active" data-filter="all">All (15)</button>
  <button class="exp-filter-btn" data-filter="quantum">Quantum Hardware (3)</button>
  <button class="exp-filter-btn" data-filter="space">Space &amp; Ionosphere (3)</button>
  <button class="exp-filter-btn" data-filter="plasma">Plasma &amp; Fusion (3)</button>
  <button class="exp-filter-btn" data-filter="astronomy">Astronomy (2)</button>
  <button class="exp-filter-btn" data-filter="wireless">Wireless &amp; IoT (1)</button>
  <button class="exp-filter-btn" data-filter="robotics">Robotics (1)</button>
  <button class="exp-filter-btn" data-filter="materials">Materials (1)</button>
  <button class="exp-filter-btn" data-filter="biology">Biology &amp; Wetware (1)</button>
</div>

<div class="exp-list">

  <!-- 1. Quantum IBM MCM -->
  <div class="exp-card" data-domain="quantum">
    <a class="exp-thumb" href="{% post_url experiments/2026-12-28-quantum-ibm-mcm-shielding %}">
      <img src="{{ "/assets/experiments/quantum-ibm-mcm/fig.png" | relative_url }}" alt="IBM Heron r2 MCM dynamical decoupling results" />
    </a>
    <div class="exp-main">
      <div class="exp-badges">
        <span class="exp-badge">Quantum Hardware</span>
        <span class="exp-badge inst">IBM Heron r2 (ibm_fez + ibm_kingston)</span>
        <span class="exp-badge preprint">Working Preprint</span>
      </div>
      <h3><a href="{% post_url experiments/2026-12-28-quantum-ibm-mcm-shielding %}">Can we stop a quantum computer from losing information while measuring its qubits mid-calculation?</a></h3>
      <p class="exp-desc">Using two 156-qubit IBM quantum chips (over 264,000 real runs), we found that measuring even a few qubits mid-circuit causes a sudden 5×–8× jump in errors on surrounding qubits—mostly because idle qubits decay while waiting for the slow readout. Applying simple rhythmic shielding pulses to those waiting qubits cut this leakage by 21%–34%, even outperforming a quiet pause with no measurement at all.</p>
      <div class="exp-links">
        <a class="exp-link primary" href="{% post_url experiments/2026-12-28-quantum-ibm-mcm-shielding %}">Overview</a>
        <a class="exp-link" href="{{ "/assets/experiments/quantum-ibm-mcm/paper.pdf" | relative_url }}">Preprint (PDF)</a>
      </div>
    </div>
  </div>

  <!-- 2. Space Thermospheric Drag -->
  <div class="exp-card" data-domain="space">
    <a class="exp-thumb" href="{% post_url experiments/2026-12-28-space-thermospheric-drag %}">
      <img src="{{ "/assets/experiments/space-drag/fig.png" | relative_url }}" alt="Two-storm SatNOGS thermospheric drag inversion" />
    </a>
    <div class="exp-main">
      <div class="exp-badges">
        <span class="exp-badge">Space &amp; Ionosphere</span>
        <span class="exp-badge inst">SatNOGS Global Network</span>
        <span class="exp-badge preprint">Working Preprint</span>
      </div>
      <h3><a href="{% post_url experiments/2026-12-28-space-thermospheric-drag %}">Can volunteer-run radio antennas detect solar-storm atmospheric swelling faster than official satellite tracking?</a></h3>
      <p class="exp-desc">Using radio recordings from volunteer SatNOGS ground stations across two major 2026 solar storms, we measured Earth's upper atmosphere puffing upward by over 10%. Our 6-hour radio method caught the peak drag surge 12–18 hours earlier than official orbital updates, showed standard atmospheric models underpredicted it by 3×, and exposed 8–12 km of real-time satellite tracking error.</p>
      <div class="exp-links">
        <a class="exp-link primary" href="{% post_url experiments/2026-12-28-space-thermospheric-drag %}">Overview</a>
        <a class="exp-link" href="{{ "/assets/experiments/space-drag/paper.pdf" | relative_url }}">Preprint (PDF)</a>
      </div>
    </div>
  </div>

  <!-- 3. Plasma GOLEM Runaway Electrons -->
  <div class="exp-card" data-domain="plasma">
    <a class="exp-thumb" href="{% post_url experiments/2026-12-28-plasma-golem-runaway-electrons %}">
      <img src="{{ "/assets/experiments/plasma-golem/fig.png" | relative_url }}" alt="GOLEM tokamak MHD-to-HXR coupling" />
    </a>
    <div class="exp-main">
      <div class="exp-badges">
        <span class="exp-badge">Plasma &amp; Fusion</span>
        <span class="exp-badge inst">GOLEM Tokamak (CTU Prague)</span>
        <span class="exp-badge preprint">Working Preprint</span>
      </div>
      <h3><a href="{% post_url experiments/2026-12-28-plasma-golem-runaway-electrons %}">Does magnetic turbulence inside a fusion reactor make "runaway" electrons worse—or protect against them?</a></h3>
      <p class="exp-desc">Analyzing 610 real plasma shots from the GOLEM tokamak in Prague, we found that magnetic turbulence bursts almost always arrive milliseconds before high-energy X-ray blasts (99.8% of the time)—and stronger turbulence actually suppresses runaway electron bursts by 4× to 25× by shaking seed electrons loose early. We also measured how switching from hydrogen to deuterium fuel boosts both plasma strength (2.25×) and runaway X-rays (2.8×).</p>
      <div class="exp-links">
        <a class="exp-link primary" href="{% post_url experiments/2026-12-28-plasma-golem-runaway-electrons %}">Overview</a>
        <a class="exp-link" href="{{ "/assets/experiments/plasma-golem/paper.pdf" | relative_url }}">Preprint (PDF)</a>
      </div>
    </div>
  </div>

  <!-- 4. Astronomy White Dwarf Debris -->
  <div class="exp-card" data-domain="astronomy">
    <a class="exp-thumb" href="{% post_url experiments/2026-12-28-astronomy-white-dwarf-debris %}">
      <img src="{{ "/assets/experiments/astronomy-wd-debris/fig.png" | relative_url }}" alt="ZTF J0328-1219 TESS sliding-window tomography" />
    </a>
    <div class="exp-main">
      <div class="exp-badges">
        <span class="exp-badge">Astronomy</span>
        <span class="exp-badge inst">NASA TESS (S100/108/109) + ZTF</span>
        <span class="exp-badge preprint">Working Preprint</span>
      </div>
      <h3><a href="{% post_url experiments/2026-12-28-astronomy-white-dwarf-debris %}">Are dust clouds around dead stars permanent rings—or violent, short-lived asteroid smashups?</a></h3>
      <p class="exp-desc">Combining late-2026 NASA TESS space-telescope data with over 6,000 ground-based color measurements, we caught a shattered asteroid cloud around the white dwarf ZTF J0328–1219 shearing apart in real time—fading from blocking 43% of the star's light down to 12% in just 27 days while stretching into a comet-like tail. By contrast, a companion system (WD 1054–226) stayed clockwork-stable for seven straight years, showing both regimes exist in nature.</p>
      <div class="exp-links">
        <a class="exp-link primary" href="{% post_url experiments/2026-12-28-astronomy-white-dwarf-debris %}">Overview</a>
        <a class="exp-link" href="{{ "/assets/experiments/astronomy-wd-debris/paper.pdf" | relative_url }}">Preprint (PDF)</a>
      </div>
    </div>
  </div>

  <!-- 5. Quantum XY4 Correlation Paradox -->
  <div class="exp-card" data-domain="quantum">
    <a class="exp-thumb" href="{% post_url experiments/2026-12-28-quantum-xy4-correlation-paradox %}">
      <img src="{{ "/assets/experiments/quantum-xy4-paradox/fig.png" | relative_url }}" alt="100-qubit Bipartite Staggered-Sublattice XY4 proof-of-fix on IBM Heron r2" />
    </a>
    <div class="exp-main">
      <div class="exp-badges">
        <span class="exp-badge">Quantum Hardware</span>
        <span class="exp-badge inst">IBM Heron r2 (100-qubit array)</span>
        <span class="exp-badge preprint">Working Preprint</span>
      </div>
      <h3><a href="{% post_url experiments/2026-12-28-quantum-xy4-correlation-paradox %}">Do standard quantum error-suppression pulses accidentally create correlated errors across neighboring qubits?</a></h3>
      <p class="exp-desc">Across nearly 400,000 real runs on 100 connected qubits on two IBM quantum chips, we found that standard synchronized shielding pulses cut individual errors by more than half yet amplified correlated pair errors by 2.45×. We then proved a zero-overhead fix live on both chips: simply staggering the pulses across alternating qubits collapsed pair correlations by 4.5×–5.2× and cut total error an extra 17%–23% with zero extra gates.</p>
      <div class="exp-links">
        <a class="exp-link primary" href="{% post_url experiments/2026-12-28-quantum-xy4-correlation-paradox %}">Overview</a>
        <a class="exp-link" href="{{ "/assets/experiments/quantum-xy4-paradox/paper.pdf" | relative_url }}">Preprint (PDF)</a>
      </div>
    </div>
  </div>

  <!-- 6. Plasma Disruption Transfer -->
  <div class="exp-card" data-domain="plasma">
    <a class="exp-thumb" href="{% post_url experiments/2026-12-28-plasma-disruption-transfer %}">
      <img src="{{ "/assets/experiments/plasma-disrupt-transfer/fig.png" | relative_url }}" alt="Cross-campaign disruption forecasting and Online ACI on 1,541 GOLEM discharges" />
    </a>
    <div class="exp-main">
      <div class="exp-badges">
        <span class="exp-badge">Plasma &amp; Fusion</span>
        <span class="exp-badge inst">GOLEM Tokamak (1,541 discharges)</span>
        <span class="exp-badge preprint">Working Preprint</span>
      </div>
      <h3><a href="{% post_url experiments/2026-12-28-plasma-disruption-transfer %}">Can AI still predict fusion reactor collapses weeks later after the reactor walls have changed?</a></h3>
      <p class="exp-desc">Across 1,541 real GOLEM tokamak shots spanning 25 campaigns over four months, standard machine-learning models lost significant accuracy and safety coverage as reactor walls drifted. Switching to scale-free physics features restored accuracy on unseen future campaigns, and pairing them with an online self-calibrating safety margin kept warning coverage steady above 91% even through major wall shifts.</p>
      <div class="exp-links">
        <a class="exp-link primary" href="{% post_url experiments/2026-12-28-plasma-disruption-transfer %}">Overview</a>
        <a class="exp-link" href="{{ "/assets/experiments/plasma-disrupt-transfer/paper.pdf" | relative_url }}">Preprint (PDF)</a>
      </div>
    </div>
  </div>

  <!-- 7. Space KiwiSDR MSTID -->
  <div class="exp-card" data-domain="space">
    <a class="exp-thumb" href="{% post_url experiments/2026-12-28-space-kiwisdr-atmospheric-waves %}">
      <img src="{{ "/assets/experiments/space-es-mstid/fig.png" | relative_url }}" alt="Dense 13-node KiwiSDR array sidelobe suppression and gravity-wave dispersion" />
    </a>
    <div class="exp-main">
      <div class="exp-badges">
        <span class="exp-badge">Space &amp; Ionosphere</span>
        <span class="exp-badge inst">KiwiSDR Global Network</span>
        <span class="exp-badge preprint">Working Preprint</span>
      </div>
      <h3><a href="{% post_url experiments/2026-12-28-space-kiwisdr-atmospheric-waves %}">Can a network of public shortwave radios act as a camera for invisible atmospheric waves?</a></h3>
      <p class="exp-desc">Synchronizing a dense regional grid of 13 GPS-locked public KiwiSDR shortwave receivers listening to atomic-clock broadcasts cut spatial aliasing by 44% and turned volunteer radios into a sharp 2D sky camera. Our array resolved three statistically significant gravity-wave modes accelerating from 102 m/s to 247 m/s with wave period, directly tracking the westward-sweeping winter sunset terminator.</p>
      <div class="exp-links">
        <a class="exp-link primary" href="{% post_url experiments/2026-12-28-space-kiwisdr-atmospheric-waves %}">Overview</a>
        <a class="exp-link" href="{{ "/assets/experiments/space-es-mstid/paper.pdf" | relative_url }}">Preprint (PDF)</a>
      </div>
    </div>
  </div>

  <!-- 8. Wireless FIT IoT-LAB BLE vs Jamming -->
  <div class="exp-card" data-domain="wireless">
    <a class="exp-thumb" href="{% post_url experiments/2026-12-28-wireless-iotlab-jamming %}">
      <img src="{{ "/assets/experiments/wireless-iotlab-jamming/fig.png" | relative_url }}" alt="Hardware OML energy Pareto frontier and jamming power side-channel on FIT IoT-LAB" />
    </a>
    <div class="exp-main">
      <div class="exp-badges">
        <span class="exp-badge">Wireless &amp; IoT</span>
        <span class="exp-badge inst">FIT IoT-LAB Saclay (10 nodes + OML)</span>
        <span class="exp-badge preprint">Working Preprint</span>
      </div>
      <h3><a href="{% post_url experiments/2026-12-28-wireless-iotlab-jamming %}">Can a tiny battery-powered sensor tell stealthy radio jamming apart from everyday Bluetooth traffic?</a></h3>
      <p class="exp-desc">Running a live 10-node physical wireless campaign on FIT IoT-LAB in France with hardware wattmeters, we boosted stealthy jamming detection by +12.6 pp while cutting false-alarm drift 3× at under 1% extra battery cost. The wattmeters also uncovered a built-in power side-channel: heavy Bluetooth traffic adds 0.0 mW to a victim sensor, whereas reactive 802.15.4 jamming spikes its power draw by 8%–19%.</p>
      <div class="exp-links">
        <a class="exp-link primary" href="{% post_url experiments/2026-12-28-wireless-iotlab-jamming %}">Overview</a>
        <a class="exp-link" href="{{ "/assets/experiments/wireless-iotlab-jamming/paper.pdf" | relative_url }}">Preprint (PDF)</a>
      </div>
    </div>
  </div>

  <!-- 9. Robotics AERPAW 5G UAV -->
  <div class="exp-card" data-domain="robotics">
    <a class="exp-thumb" href="{% post_url experiments/2026-12-28-robotics-aerpaw-5g-uav %}">
      <img src="{{ "/assets/experiments/robotics-aerpaw-5g-uav/fig.png" | relative_url }}" alt="Real outdoor 5G UAV measurements across NSF AERPAW and 4.9 GHz UAV-RTK" />
    </a>
    <div class="exp-main">
      <div class="exp-badges">
        <span class="exp-badge">Robotics</span>
        <span class="exp-badge inst">NSF AERPAW + 5G NR UAV-RTK</span>
        <span class="exp-badge preprint">Working Preprint</span>
      </div>
      <h3><a href="{% post_url experiments/2026-12-28-robotics-aerpaw-5g-uav %}">Why do outdoor 5G drones lose signal along simulated routes—and can attitude-aware safety margins fix it?</a></h3>
      <p class="exp-desc">Across 12,877 real outdoor drone RF measurements, we found that a drone's own 3D banking and orientation rivals the entire cell-tower beam geometry in driving signal fades. Pairing attitude-aware Gaussian Processes with online conformal risk control cut 5G prediction error by 23.5%, locked outage risk tightly to ~5.5% even across an abrupt real-world 5G beam-uptilt shift, and lifted data-muling throughput by +11.8%.</p>
      <div class="exp-links">
        <a class="exp-link primary" href="{% post_url experiments/2026-12-28-robotics-aerpaw-5g-uav %}">Overview</a>
        <a class="exp-link" href="{{ "/assets/experiments/robotics-aerpaw-5g-uav/paper.pdf" | relative_url }}">Preprint (PDF)</a>
      </div>
    </div>
  </div>

  <!-- 10. Materials Synchrotron Hidden Symmetry -->
  <div class="exp-card" data-domain="materials">
    <a class="exp-thumb" href="{% post_url experiments/2026-12-28-materials-synchrotron-symmetry %}">
      <img src="{{ "/assets/experiments/materials-synchrotron-symmetry/fig.png" | relative_url }}" alt="Purely c-axis-selective amino-acid microstrain across 625 Diamond I11 calcite crystals" />
    </a>
    <div class="exp-main">
      <div class="exp-badges">
        <span class="exp-badge">Materials</span>
        <span class="exp-badge inst">ESRF ID22 + Diamond I11 (636 patterns)</span>
        <span class="exp-badge preprint">Working Preprint</span>
      </div>
      <h3><a href="{% post_url experiments/2026-12-28-materials-synchrotron-symmetry %}">Can synchrotron X-rays automatically separate hidden crystal symmetry-breaking from directional internal strain?</a></h3>
      <p class="exp-desc">Screening 636 real synchrotron X-ray diffraction patterns calibrated against NIST silicon, our automated physics pipeline recovered true orthorhombic distortion in ESRF LaFeO₃ to 2×10⁻⁶ strain accuracy while uncovering purely c-axis-selective microstrain across 625 Diamond I11 calcite crystals—driven by polar/charged amino acids and tightly coupled to elastic lattice expansion with zero false symmetry breaking.</p>
      <div class="exp-links">
        <a class="exp-link primary" href="{% post_url experiments/2026-12-28-materials-synchrotron-symmetry %}">Overview</a>
        <a class="exp-link" href="{{ "/assets/experiments/materials-synchrotron-symmetry/paper.pdf" | relative_url }}">Preprint (PDF)</a>
      </div>
    </div>
  </div>

  <!-- 11. Biology Human Brain Organoid Criticality -->
  <div class="exp-card" data-domain="biology">
    <a class="exp-thumb" href="{% post_url experiments/2026-12-28-biology-organoid-criticality %}">
      <img src="{{ "/assets/experiments/biology-organoid-criticality/fig.png" | relative_url }}" alt="Cross-channel multistep regression decomposition in living human brain organoids" />
    </a>
    <div class="exp-main">
      <div class="exp-badges">
        <span class="exp-badge">Biology &amp; Wetware</span>
        <span class="exp-badge inst">FinalSpark + UCSC Braingeneers (52 organoids)</span>
        <span class="exp-badge preprint">Working Preprint</span>
      </div>
      <h3><a href="{% post_url experiments/2026-12-28-biology-organoid-criticality %}">Do living human brain organoids truly self-organize near a critical tipping point—or is it an electrode artifact?</a></h3>
      <p class="exp-desc">Analyzing 58 recordings across 52 living human brain organoids from two radically different electrode platforms, we proved that 8-electrode subsampling collapses standard avalanche metrics by 80% and exposed a surrogate confound in standard branching estimators. Deriving an exact cross-channel estimator fixed the confound cleanly (subsampling error &lt;1%) and revealed a conserved reverberating regime across both platforms.</p>
      <div class="exp-links">
        <a class="exp-link primary" href="{% post_url experiments/2026-12-28-biology-organoid-criticality %}">Overview</a>
        <a class="exp-link" href="{{ "/assets/experiments/biology-organoid-criticality/paper.pdf" | relative_url }}">Preprint (PDF)</a>
      </div>
    </div>
  </div>

  <!-- 12. Quantum 100q 2D Floquet Time Crystal -->
  <div class="exp-card" data-domain="quantum">
    <a class="exp-thumb" href="{% post_url experiments/2026-12-28-quantum-100q-time-crystal %}">
      <img src="{{ "/assets/experiments/quantum-100q-time-crystal/fig.png" | relative_url }}" alt="100-qubit 2D Floquet Discrete Time Crystal phase diagram on ibm_fez and ibm_kingston" />
    </a>
    <div class="exp-main">
      <div class="exp-badges">
        <span class="exp-badge">Quantum Hardware</span>
        <span class="exp-badge inst">IBM Heron r2 (100-qubit 2D array)</span>
        <span class="exp-badge preprint">Working Preprint</span>
      </div>
      <h3><a href="{% post_url experiments/2026-12-28-quantum-100q-time-crystal %}">Can a 100-qubit quantum chip sustain a 2D time crystal past where classical Pauli-propagation simulators break down?</a></h3>
      <p class="exp-desc">Running 131,072 real shots across 100 connected qubits on two IBM Heron r2 chips in 40 seconds, we observed reproducible many-body coherent revivals missed by weight-2 classical Pauli Propagation and mapped a sharp classical collapse wall (only 38% retained operator norm at weight 8). We also honestly showed that adding extra staggered pulses inside a self-echoing Floquet drive hurts rather than helps.</p>
      <div class="exp-links">
        <a class="exp-link primary" href="{% post_url experiments/2026-12-28-quantum-100q-time-crystal %}">Overview</a>
        <a class="exp-link" href="{{ "/assets/experiments/quantum-100q-time-crystal/paper.pdf" | relative_url }}">Preprint (PDF)</a>
      </div>
    </div>
  </div>

  <!-- 13. Astronomy M-Dwarf 20s Flares -->
  <div class="exp-card" data-domain="astronomy">
    <a class="exp-thumb" href="{% post_url experiments/2026-12-28-astronomy-mdwarf-flares %}">
      <img src="{{ "/assets/experiments/astronomy-mdwarf-flares/fig.png" | relative_url }}" alt="Sympathetic M-dwarf flare cascade dichotomy across 20-second NASA TESS data" />
    </a>
    <div class="exp-main">
      <div class="exp-badges">
        <span class="exp-badge">Astronomy</span>
        <span class="exp-badge inst">NASA TESS (20-s) + ZTF (23 M-dwarfs)</span>
        <span class="exp-badge preprint">Working Preprint</span>
      </div>
      <h3><a href="{% post_url experiments/2026-12-28-astronomy-mdwarf-flares %}">Do rapid stellar flares on small red stars cluster in chains—and how badly do they contaminate JWST exoplanet spectra?</a></h3>
      <p class="exp-desc">Scanning 4.18 million 20-second NASA TESS measurements and 7,653 ZTF color epochs across 23 M-dwarf stars (527 flares), we found that early/young M-dwarfs erupt in clustered sympathetic chains (raising JWST transit flare risk 1.44×) while fully-convective dwarfs erupt randomly. Standard 2-minute exposures smear out 72% of flare peaks by 1.7×–2.5×, and warm 4,500–4,855 K faculae inject 3.2× more JWST infrared contamination than standard models assume.</p>
      <div class="exp-links">
        <a class="exp-link primary" href="{% post_url experiments/2026-12-28-astronomy-mdwarf-flares %}">Overview</a>
        <a class="exp-link" href="{{ "/assets/experiments/astronomy-mdwarf-flares/paper.pdf" | relative_url }}">Preprint (PDF)</a>
      </div>
    </div>
  </div>

  <!-- 14. Plasma GOLEM SOL Blobs -->
  <div class="exp-card" data-domain="plasma">
    <a class="exp-thumb" href="{% post_url experiments/2026-12-28-plasma-golem-sol-blobs %}">
      <img src="{{ "/assets/experiments/plasma-golem-sol-blobs/fig.png" | relative_url }}" alt="Multi-isotope skewness-kurtosis scaling of SOL plasma blobs in GOLEM" />
    </a>
    <div class="exp-main">
      <div class="exp-badges">
        <span class="exp-badge">Plasma &amp; Fusion</span>
        <span class="exp-badge inst">GOLEM Tokamak (307 probe shots)</span>
        <span class="exp-badge preprint">Working Preprint</span>
      </div>
      <h3><a href="{% post_url experiments/2026-12-28-plasma-golem-sol-blobs %}">Do hot plasma "blobs" at the edge of a fusion reactor erupt randomly—or in correlated avalanches?</a></h3>
      <p class="exp-desc">Across 307 multi-isotope GOLEM tokamak discharges with 1 MHz Ball-Pen and radial rake probes, we showed edge plasma filaments decisively depart from the ideal universal Gamma-blob law—steepening sharply from Hydrogen to Helium—and arrive in correlated self-organized criticality avalanches in 85% of discharges rather than randomly.</p>
      <div class="exp-links">
        <a class="exp-link primary" href="{% post_url experiments/2026-12-28-plasma-golem-sol-blobs %}">Overview</a>
        <a class="exp-link" href="{{ "/assets/experiments/plasma-golem-sol-blobs/paper.pdf" | relative_url }}">Preprint (PDF)</a>
      </div>
    </div>
  </div>

  <!-- 15. Space AU/NZ Summer Sporadic-E -->
  <div class="exp-card" data-domain="space">
    <a class="exp-thumb" href="{% post_url experiments/2026-12-28-space-summer-sporadic-e %}">
      <img src="{{ "/assets/experiments/space-summer-sporadic-e/fig.png" | relative_url }}" alt="Hemispheric contrast between Southern-Hemisphere summer Sporadic-E and Northern-Hemisphere winter F2" />
    </a>
    <div class="exp-main">
      <div class="exp-badges">
        <span class="exp-badge">Space &amp; Ionosphere</span>
        <span class="exp-badge inst">KiwiSDR (16 AU/NZ nodes) + GIRO</span>
        <span class="exp-badge preprint">Working Preprint</span>
      </div>
      <h3><a href="{% post_url experiments/2026-12-28-space-summer-sporadic-e %}">Can 16 public shortwave radios in Australia and New Zealand catch summer metallic-ion mirrors in Earth's sky live?</a></h3>
      <p class="exp-desc">Pairing 16 live GPS-locked KiwiSDRs across Australia and New Zealand with live Australian ionosonde radars during an intense summer Sporadic-E event (94% blanketing), we separated clean mirror-like long-distance reflection (suppressing radio fading) from persistent bimodal "railroad-track" Doppler splitting on steep short-skip New Zealand paths—in stark contrast to our same-day Northern-Hemisphere winter array.</p>
      <div class="exp-links">
        <a class="exp-link primary" href="{% post_url experiments/2026-12-28-space-summer-sporadic-e %}">Overview</a>
        <a class="exp-link" href="{{ "/assets/experiments/space-summer-sporadic-e/paper.pdf" | relative_url }}">Preprint (PDF)</a>
      </div>
    </div>
  </div>

</div>

<script>
(function() {
  var btns = document.querySelectorAll('#expFilters .exp-filter-btn');
  var cards = document.querySelectorAll('.exp-card');
  btns.forEach(function(btn) {
    btn.addEventListener('click', function() {
      btns.forEach(function(b) { b.classList.remove('active'); });
      btn.classList.add('active');
      var filter = btn.getAttribute('data-filter');
      cards.forEach(function(card) {
        if (filter === 'all' || card.getAttribute('data-domain') === filter) {
          card.classList.remove('hidden');
        } else {
          card.classList.add('hidden');
        }
      });
    });
  });
})();
</script>
