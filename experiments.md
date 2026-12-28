---
layout: page
title: Experiments
permalink: /experiments/
---

<style>
.exp-intro {
  margin-bottom: 14px;
  padding: 12px 16px;
  border-left: 3px solid #2563eb;
  background: #f8fafc;
  border-radius: 0 8px 8px 0;
  font-size: 14px;
  color: #334155;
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

<div class="exp-intro">
  AI-assisted empirical experiments designed and run remotely on <strong>free, real physical scientific instruments</strong>—including superconducting quantum processors, global radio antenna networks, a fusion tokamak, and space/ground telescopes. These are unpublished working preprints and experimental notes backed by archived raw instrument data. See also our curated catalog <a href="https://github.com/AshishBora/awesome-remote-instruments"><strong>awesome-remote-instruments</strong></a>, peer-reviewed papers under <a href="{{ "/publications/" | relative_url }}">Publications</a>, and interactive math labs under <a href="{{ "/labs/" | relative_url }}">Labs</a>.
</div>

<div class="exp-filters" id="expFilters">
  <button class="exp-filter-btn active" data-filter="all">All (7)</button>
  <button class="exp-filter-btn" data-filter="quantum">Quantum Hardware (2)</button>
  <button class="exp-filter-btn" data-filter="space">Space &amp; Ionosphere (2)</button>
  <button class="exp-filter-btn" data-filter="plasma">Plasma &amp; Fusion (2)</button>
  <button class="exp-filter-btn" data-filter="astronomy">Astronomy (1)</button>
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
      <h3><a href="{% post_url experiments/2026-12-28-quantum-ibm-mcm-shielding %}">Stopping Quantum Chips From Leaking Information During Mid-Circuit Measurements</a></h3>
      <p class="exp-desc">264,192 real shots across two 156-qubit IBM Heron r2 chips (up to 54 qubits, 82 s QPU). Decomposed a 5×–8× mid-circuit measurement charge-leakage step (~75–80% passive barrier T1, ~20–25% active MIST) and showed spectator XY4 shielding cuts leakage by 21%–34%, beating even zero-readout delays.</p>
      <div class="exp-links">
        <a class="exp-link primary" href="{% post_url experiments/2026-12-28-quantum-ibm-mcm-shielding %}">Plain-Language Note</a>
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
      <h3><a href="{% post_url experiments/2026-12-28-space-thermospheric-drag %}">Measuring How Solar Storms Inflate Earth's Upper Atmosphere With Crowdsourced Radio Antennas</a></h3>
      <p class="exp-desc">1.4 GB of raw SatNOGS radio audio (163 clock-vetted passes across the Jan 2026 G4 and Oct 2026 G3 storms). Directly measured a +10.6% thermospheric scale-height expansion (3.19×→4.01×→4.91× drag ratio across 486–813 km) and resolved the G4 peak 12–18 hours earlier than operational TLEs.</p>
      <div class="exp-links">
        <a class="exp-link primary" href="{% post_url experiments/2026-12-28-space-thermospheric-drag %}">Plain-Language Note</a>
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
      <h3><a href="{% post_url experiments/2026-12-28-plasma-golem-runaway-electrons %}">How Magnetic Turbulence Protects a Fusion Reactor From Runaway Electrons</a></h3>
      <p class="exp-desc">610 real GOLEM tokamak discharges (473 with 1 MHz X-ray + magnetic-coil waveforms). Showed MHD turbulence precedes runaway X-ray bursts in 99.76% of shots (+4.36 ms lag) and suppresses runaway yield by 4×–25×, alongside a 2.25×/2.80× deuterium-vs-hydrogen isotope effect.</p>
      <div class="exp-links">
        <a class="exp-link primary" href="{% post_url experiments/2026-12-28-plasma-golem-runaway-electrons %}">Plain-Language Note</a>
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
      <h3><a href="{% post_url experiments/2026-12-28-astronomy-white-dwarf-debris %}">Catching a Shattered Asteroid Cloud Evaporate Around a Dead Star in Real Time</a></h3>
      <p class="exp-desc">18 TESS FITS datasets + 6,182 ZTF multi-color epochs across 5 debris-transiting white dwarfs. Caught a real-time disruption &amp; shearing event in ZTF J0328–1219 (43.2%→11.6% depth collapse in 27 days with a comet-tail flip), contrasted with 7-year locked stability in WD 1054–226.</p>
      <div class="exp-links">
        <a class="exp-link primary" href="{% post_url experiments/2026-12-28-astronomy-white-dwarf-debris %}">Plain-Language Note</a>
        <a class="exp-link" href="{{ "/assets/experiments/astronomy-wd-debris/paper.pdf" | relative_url }}">Preprint (PDF)</a>
      </div>
    </div>
  </div>

  <!-- 5. Quantum XY4 Correlation Paradox -->
  <div class="exp-card" data-domain="quantum">
    <a class="exp-thumb" href="{% post_url experiments/2026-12-28-quantum-xy4-correlation-paradox %}">
      <img src="{{ "/assets/experiments/quantum-xy4-paradox/fig.png" | relative_url }}" alt="100-qubit spatial error correlation paradox on IBM Heron r2" />
    </a>
    <div class="exp-main">
      <div class="exp-badges">
        <span class="exp-badge">Quantum Hardware</span>
        <span class="exp-badge inst">IBM Heron r2 (100-qubit array)</span>
      </div>
      <h3><a href="{% post_url experiments/2026-12-28-quantum-xy4-correlation-paradox %}">A Hidden Paradox in Quantum Error-Suppression Pulses Across 100 Qubits</a></h3>
      <p class="exp-desc">278,528 real shots across 100 connected qubits on ibm_fez &amp; ibm_kingston. Synchronized XY4 dynamical decoupling slashes marginal dephasing error by 2.3×–2.8× yet amplifies nearest-neighbor spatial error correlations by 2.45× (Fano 1.05→1.37) by commuting with static ZZ crosstalk.</p>
      <div class="exp-links">
        <a class="exp-link primary" href="{% post_url experiments/2026-12-28-quantum-xy4-correlation-paradox %}">Plain-Language Note</a>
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
      </div>
      <h3><a href="{% post_url experiments/2026-12-28-plasma-disruption-transfer %}">Teaching AI to Predict Fusion Disruptions Even When the Reactor Walls Change</a></h3>
      <p class="exp-desc">1,541 real GOLEM discharges across 25 campaigns (4 months). Dimensionless physics precursors recover raw ML's cross-campaign collapse (LOCO AUROC 0.811→0.950), and Online Adaptive Conformal Inference prevents catastrophic rolling coverage drops (77.6%→91.6%).</p>
      <div class="exp-links">
        <a class="exp-link primary" href="{% post_url experiments/2026-12-28-plasma-disruption-transfer %}">Plain-Language Note</a>
      </div>
    </div>
  </div>

  <!-- 7. Space KiwiSDR MSTID -->
  <div class="exp-card" data-domain="space">
    <a class="exp-thumb" href="{% post_url experiments/2026-12-28-space-kiwisdr-atmospheric-waves %}">
      <img src="{{ "/assets/experiments/space-es-mstid/fig.png" | relative_url }}" alt="2D f-k and MUSIC beamforming from live KiwiSDR array" />
    </a>
    <div class="exp-main">
      <div class="exp-badges">
        <span class="exp-badge">Space &amp; Ionosphere</span>
        <span class="exp-badge inst">KiwiSDR Global Network</span>
      </div>
      <h3><a href="{% post_url experiments/2026-12-28-space-kiwisdr-atmospheric-waves %}">Watching Invisible Waves Ripple Through Earth's Upper Atmosphere With Global Shortwave Radios</a></h3>
      <p class="exp-desc">Live 6-minute GPS-nanosecond-aligned dual-frequency CONUS KiwiSDR array (195 MB raw IQ). 2D f–k &amp; MUSIC beamforming resolved statistically significant altitude-separated wave modes (422 m/s SW at 5 MHz vs. 105 m/s ESE at 10 MHz) with strong vertical E→F coherence.</p>
      <div class="exp-links">
        <a class="exp-link primary" href="{% post_url experiments/2026-12-28-space-kiwisdr-atmospheric-waves %}">Plain-Language Note</a>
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
