---
layout: page
title: Labs
permalink: /labs/
---

<style>
.labs-intro {
  margin-bottom: 18px;
  font-size: 14.5px;
  color: #475569;
}
.labs-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

/* 3-column interactive math & simulator card */
.game-card {
  display: grid;
  grid-template-columns: 140px 1fr 290px;
  gap: 18px;
  align-items: start;
  padding: 18px;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  background: #ffffff;
  box-shadow: 0 1px 4px rgba(15, 23, 42, 0.04);
}
.game-thumb {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 140px;
  height: 112px;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
  background: #f8fafc;
  text-decoration: none;
  overflow: hidden;
}
.game-thumb:hover {
  border-color: #cbd5e1;
  background: #f1f5f9;
}
.game-main h3 {
  margin: 0 0 6px;
  font-size: 18px;
  font-weight: 600;
  line-height: 1.25;
}
.game-main h3 a {
  color: #0f172a;
  text-decoration: none;
}
.game-main h3 a:hover {
  color: #2563eb;
}
.game-main p {
  margin: 0 0 10px;
  font-size: 13.5px;
  line-height: 1.5;
  color: #475569;
}
.game-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  margin-bottom: 12px;
}
.game-pill {
  font-size: 11px;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 999px;
  background: #f1f5f9;
  color: #334155;
}
.game-play-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.game-play-btn {
  display: inline-block;
  text-decoration: none !important;
  font-size: 13px;
  font-weight: 600;
  padding: 6px 13px;
  border-radius: 7px;
  background: #0f172a;
  color: #ffffff !important;
}
.game-play-btn:hover { background: #1e293b; }
.game-play-btn.indigo { background: #4f46e5; }
.game-play-btn.indigo:hover { background: #4338ca; }
.game-play-btn.emerald { background: #059669; }
.game-play-btn.emerald:hover { background: #047857; }
.game-play-btn.teal { background: #0f766e; }
.game-play-btn.teal:hover { background: #115e59; }
.game-links {
  border-left: 1px solid #e2e8f0;
  padding-left: 16px;
  font-size: 12.5px;
  line-height: 1.45;
}
.game-links-heading {
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.6px;
  color: #64748b;
  margin: 0 0 8px;
}
.game-links ul {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.game-links li { margin: 0; }
.game-links a {
  color: #2563eb;
  text-decoration: none;
  font-weight: 500;
}
.game-links a:hover { text-decoration: underline; }
.game-meta {
  color: #64748b;
  font-size: 11.5px;
}

/* Standard 2-column card for non-simulator math research */
.pub-card {
  display: grid;
  grid-template-columns: 140px 1fr;
  gap: 18px;
  align-items: start;
  padding: 18px;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  background: #ffffff;
  box-shadow: 0 1px 4px rgba(15, 23, 42, 0.04);
}
.pub-thumb {
  width: 140px;
  height: 112px;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
  background: #f8fafc;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
}
.pub-thumb svg {
  width: 100%;
  height: 100%;
  display: block;
}
.pub-body { min-width: 0; }
.pub-header {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 4px;
}
.pub-title {
  margin: 0;
  font-size: 17px;
  font-weight: 600;
  line-height: 1.3;
  color: #0f172a;
}
.pub-venue {
  font-size: 12px;
  font-weight: 600;
  padding: 2px 9px;
  border-radius: 999px;
  background: #f1f5f9;
  color: #334155;
  white-space: nowrap;
}
.pub-authors {
  margin: 0 0 8px;
  font-size: 13px;
  line-height: 1.45;
  color: #64748b;
}
.pub-summary {
  margin: 0 0 10px;
  font-size: 13.5px;
  line-height: 1.5;
  color: #475569;
}
.pub-links {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.pub-link {
  display: inline-block;
  font-size: 12.5px;
  font-weight: 500;
  padding: 2px 9px;
  border-radius: 6px;
  border: 1px solid #e2e8f0;
  background: #f8fafc;
  color: #2563eb !important;
  text-decoration: none !important;
}
.pub-link:hover {
  border-color: #cbd5e1;
  background: #f1f5f9;
}

@media (max-width: 780px) {
  .game-card, .pub-card {
    grid-template-columns: 1fr;
  }
  .game-thumb, .pub-thumb {
    width: 100%;
    height: 120px;
  }
  .game-links {
    border-left: none;
    border-top: 1px solid #e2e8f0;
    padding-left: 0;
    padding-top: 12px;
  }
}
</style>

<p class="labs-intro">
  Interactive mathematical games, simulators, preprints, and machine-checked Lean 4 formalizations. For peer-reviewed ML and healthcare publications, see <a href="{{ "/publications/" | relative_url }}">Publications</a>; for remote physical-instrument experiments, see <a href="{{ "/experiments/" | relative_url }}">Experiments</a>.
</p>

<div class="labs-list">

  <!-- ReduceIt -->
  <article class="game-card">
    <a class="game-thumb" href="/games/reduce-it/" aria-label="Play ReduceIt">
      <svg width="118" height="92" viewBox="0 0 134 102" aria-hidden="true">
        <polygon points="36,22 98,22 67,78" fill="none" stroke="#334155" stroke-width="2.6"/>
        <line x1="67" y1="44" x2="36" y2="22" stroke="#00b894" stroke-width="2.4" stroke-dasharray="4 3"/>
        <line x1="67" y1="44" x2="98" y2="22" stroke="#00b894" stroke-width="2.4" stroke-dasharray="4 3"/>
        <line x1="67" y1="44" x2="67" y2="78" stroke="#00b894" stroke-width="2.4" stroke-dasharray="4 3"/>
        <circle cx="36" cy="22" r="6.5" fill="#1e293b"/>
        <circle cx="98" cy="22" r="6.5" fill="#1e293b"/>
        <circle cx="67" cy="78" r="6.5" fill="#1e293b"/>
        <circle cx="67" cy="44" r="6.5" fill="#00b894"/>
      </svg>
    </a>
    <div class="game-main">
      <h3><a href="/games/reduce-it/">ReduceIt</a></h3>
      <p>Planar graph reduction puzzle inspired by electrical resistor networks. Reduce each undirected graph to zero vertices using Dead-end, Series, Wye&ndash;Delta, and Delta&ndash;Wye transformations.</p>
      <div class="game-pills">
        <span class="game-pill">100 Planar Puzzles</span>
        <span class="game-pill">Quantum &amp; 2P Variants</span>
        <span class="game-pill">Lean 4</span>
      </div>
      <div class="game-play-row">
        <a class="game-play-btn" href="/games/reduce-it/">Play ReduceIt &rarr;</a>
        <a class="game-play-btn indigo" href="/games/reduce-it/quantum.html">Quantum &rarr;</a>
        <a class="game-play-btn emerald" href="/games/reduce-it/nim.html">Two-Player &rarr;</a>
      </div>
    </div>
    <aside class="game-links">
      <div class="game-links-heading">Papers &amp; Formal Proofs</div>
      <ul>
        <li><a href="/games/reduce-it/tutorial.html">Visual Math Textbook</a> <span class="game-meta">&middot; 7 chapters</span></li>
        <li><a href="https://github.com/AshishBora/reduce-it-lean">Lean 4 Formalization</a> <span class="game-meta">&middot; 41 modules, 0 sorrys</span></li>
        <li><a href="/assets/reduce-it/electroid-planarity-threshold.pdf">P1: Planarity &amp; Genus Thresholds</a> <span class="game-meta">&middot; <a href="https://hexagonmath.org/2612.04231v2">Hexagon</a></span></li>
        <li><a href="/assets/reduce-it/mod2-ydelta-ancilla.pdf">P2: Pauli-Y &amp; Ancilla Unlocking</a> <span class="game-meta">&middot; <a href="https://hexagonmath.org/2612.04601v1">Hexagon</a></span></li>
        <li><a href="/assets/reduce-it/surface-apex-ydelta.pdf">P3: Toroidal Annular Slice Y&ndash;&Delta; &amp; 1-Apex</a> <span class="game-meta">&middot; <a href="https://hexagonmath.org/2612.04628v3">Hexagon</a></span></li>
        <li><a href="/assets/reduce-it/feynman-delta-yy.pdf">P4: 6D &phi;&sup3; Feynman &Delta;&ndash;YY</a> <span class="game-meta">&middot; <a href="https://hexagonmath.org/2612.04631v1">Hexagon</a></span></li>
        <li><a href="/assets/reduce-it/ydelta-complexity-treewidth.pdf">P5: Optimal Y&ndash;&Delta; &amp; Treewidth</a> <span class="game-meta">&middot; <a href="https://hexagonmath.org/2612.04636v1">Hexagon</a></span></li>
      </ul>
    </aside>
  </article>

  <!-- Sprouts -->
  <article class="game-card">
    <a class="game-thumb" href="/games/sprouts/" aria-label="Play Sprouts">
      <svg width="118" height="92" viewBox="0 0 134 102" aria-hidden="true">
        <path d="M 30 56 C 14 14, 72 8, 68 46" fill="none" stroke="#2563eb" stroke-width="3" stroke-linecap="round"/>
        <path d="M 68 46 C 65 76, 118 82, 104 42" fill="none" stroke="#e11d48" stroke-width="3" stroke-linecap="round"/>
        <path d="M 30 56 C 42 94, 92 94, 104 42" fill="none" stroke="#2563eb" stroke-width="3" stroke-linecap="round"/>
        <circle cx="30" cy="56" r="7" fill="#ffffff" stroke="#0f766e" stroke-width="2.5"/>
        <circle cx="68" cy="46" r="7" fill="#ffffff" stroke="#0f766e" stroke-width="2.5"/>
        <circle cx="104" cy="42" r="7" fill="#ffffff" stroke="#0f766e" stroke-width="2.5"/>
        <circle cx="52" cy="21" r="6" fill="#ffffff" stroke="#0f766e" stroke-width="2.5"/>
        <circle cx="68" cy="84" r="6" fill="#475569" stroke="#334155" stroke-width="2"/>
      </svg>
    </a>
    <div class="game-main">
      <h3><a href="/games/sprouts/">Sprouts</a></h3>
      <p>Conway &amp; Paterson's topological paper-and-pencil game. Draw non-crossing curves between live spots and add a new spot along each curve (at most 3 lines per spot).</p>
      <div class="game-pills">
        <span class="game-pill">1P vs AI &amp; 2P</span>
        <span class="game-pill">Normal &amp; Mis&egrave;re</span>
        <span class="game-pill">Lean 4</span>
      </div>
      <a class="game-play-btn teal" href="/games/sprouts/">Play Sprouts &rarr;</a>
    </div>
    <aside class="game-links">
      <div class="game-links-heading">Papers &amp; Formal Proofs</div>
      <ul>
        <li><a href="https://github.com/AshishBora/sprouts-lean">Lean 4 Formalization</a> <span class="game-meta">&middot; 15 modules, 108 theorems</span></li>
        <li><a href="/assets/sprouts/extremal-ksprouts-brussels.pdf">P1: Extremal (k,d)-Sprouts &amp; Surface Brussels</a> <span class="game-meta">&middot; <a href="https://hexagonmath.org/2612.06820v1">Hexagon</a></span></li>
        <li><a href="/assets/sprouts/surface-sprouts-limit-genus.pdf">P2: Surface Sprouts Limit Genus</a> <span class="game-meta">&middot; <a href="https://hexagonmath.org/2612.06821v2">Hexagon</a></span></li>
        <li><a href="/assets/sprouts/chains-fk-period3.pdf">P3: Length-3/2 Chains &amp; F<sub>k</sub> Period-3</a> <span class="game-meta">&middot; <a href="https://hexagonmath.org/2612.06822v2">Hexagon</a></span></li>
        <li><a href="/assets/sprouts/surface-sprouts-pspace.pdf">P4: PSPACE-Completeness of Surface Sprouts</a> <span class="game-meta">&middot; <a href="https://hexagonmath.org/2612.06815v2">Hexagon</a></span></li>
        <li><a href="/assets/sprouts/verified-sprouts-solver.pdf">P5: Machine-Verified Sprouts Checker</a> <span class="game-meta">&middot; <a href="https://hexagonmath.org/2612.06935v1">Hexagon</a></span></li>
      </ul>
    </aside>
  </article>

  <!-- Pursuit-Evasion -->
  <article class="game-card">
    <a class="game-thumb" href="/games/pursuit-evasion/" aria-label="Play Pursuit-Evasion">
      <svg width="118" height="92" viewBox="0 0 134 102" aria-hidden="true">
        <line x1="67" y1="16" x2="104" y2="42" stroke="#94a3b8" stroke-width="2.2"/>
        <line x1="104" y1="42" x2="90" y2="84" stroke="#94a3b8" stroke-width="2.2"/>
        <line x1="90" y1="84" x2="44" y2="84" stroke="#94a3b8" stroke-width="2.2"/>
        <line x1="44" y1="84" x2="30" y2="42" stroke="#94a3b8" stroke-width="2.2"/>
        <line x1="30" y1="42" x2="67" y2="16" stroke="#94a3b8" stroke-width="2.2"/>
        <line x1="67" y1="16" x2="67" y2="52" stroke="#94a3b8" stroke-width="2.2"/>
        <line x1="30" y1="42" x2="67" y2="52" stroke="#94a3b8" stroke-width="2.2"/>
        <line x1="104" y1="42" x2="67" y2="52" stroke="#94a3b8" stroke-width="2.2"/>
        <line x1="44" y1="84" x2="67" y2="52" stroke="#94a3b8" stroke-width="2.2"/>
        <line x1="90" y1="84" x2="67" y2="52" stroke="#94a3b8" stroke-width="2.2"/>
        <circle cx="67" cy="16" r="6" fill="#ffffff" stroke="#475569" stroke-width="2.2"/>
        <circle cx="90" cy="84" r="6" fill="#ffffff" stroke="#475569" stroke-width="2.2"/>
        <circle cx="44" cy="84" r="6" fill="#ffffff" stroke="#475569" stroke-width="2.2"/>
        <circle cx="30" cy="42" r="8.5" fill="#2563eb" stroke="#ffffff" stroke-width="2"/>
        <circle cx="104" cy="42" r="8.5" fill="#2563eb" stroke="#ffffff" stroke-width="2"/>
        <circle cx="67" cy="52" r="8.5" fill="#e11d48" stroke="#ffffff" stroke-width="2"/>
      </svg>
    </a>
    <div class="game-main">
      <h3><a href="/games/pursuit-evasion/">Pursuit&ndash;Evasion (Cops &amp; Robbers)</a></h3>
      <p>Graph-theoretic pursuit&ndash;evasion simulator with exact retrograde minimax AI across curated graphs and variants including Fast Robber, Helicopter Cops, Fog of War, and Hunter &amp; Rabbit.</p>
      <div class="game-pills">
        <span class="game-pill">Exact Minimax AI</span>
        <span class="game-pill">Custom Graph Editor</span>
        <span class="game-pill">Lean 4</span>
      </div>
      <a class="game-play-btn indigo" href="/games/pursuit-evasion/">Play Pursuit&ndash;Evasion &rarr;</a>
    </div>
    <aside class="game-links">
      <div class="game-links-heading">Papers &amp; Formal Proofs</div>
      <ul>
        <li><a href="https://github.com/AshishBora/pursuit-evasion-lean">Lean 4 Formalization</a> <span class="game-meta">&middot; 22 modules, 111 theorems</span></li>
        <li><a href="/assets/pursuit-evasion/digraph-capture-time.pdf">P1: Extremal Directed Capture Time</a> <span class="game-meta">&middot; <a href="https://hexagonmath.org/2612.06930v2">Hexagon</a></span></li>
        <li><a href="/assets/pursuit-evasion/damage-number-spectrum.pdf">P2: Damage&ndash;Capture Spectrum</a> <span class="game-meta">&middot; <a href="https://hexagonmath.org/2612.06931v1">Hexagon</a></span></li>
        <li><a href="/assets/pursuit-evasion/sharp-damage-bounds.pdf">P3: Sharp Cop-Win Damage Bounds</a> <span class="game-meta">&middot; <a href="https://hexagonmath.org/2612.06933v2">Hexagon</a></span></li>
        <li><a href="/assets/pursuit-evasion/surrounding-planar-6v7.pdf">P4: Surrounding Cops &amp; Robbers</a> <span class="game-meta">&middot; <a href="https://hexagonmath.org/2612.06934v2">Hexagon</a></span></li>
        <li><a href="/assets/pursuit-evasion/hunter-rabbit-capture-time.pdf">P5: Multi-Hunter Capture Time</a> <span class="game-meta">&middot; <a href="https://hexagonmath.org/2612.08726v1">Hexagon</a></span></li>
      </ul>
    </aside>
  </article>

  <!-- Dynamical Billiards -->
  <article class="game-card">
    <a class="game-thumb" href="/games/dynamical-billiards/" aria-label="Launch Dynamical Billiards">
      <svg width="118" height="92" viewBox="0 0 134 102" aria-hidden="true">
        <ellipse cx="67" cy="51" rx="54" ry="37" fill="#ffffff" stroke="#1e293b" stroke-width="2.4"/>
        <ellipse cx="67" cy="51" rx="34" ry="20" fill="none" stroke="#cbd5e1" stroke-width="1.4" stroke-dasharray="3 3"/>
        <polyline points="20,34 86,16 116,66 44,85 20,34" fill="none" stroke="#0f766e" stroke-width="2.1" stroke-linejoin="round"/>
        <circle cx="42" cy="51" r="3" fill="#e11d48"/>
        <circle cx="92" cy="51" r="3" fill="#e11d48"/>
        <circle cx="86" cy="16" r="4.5" fill="#2563eb" stroke="#ffffff" stroke-width="1.5"/>
      </svg>
    </a>
    <div class="game-main">
      <h3><a href="/games/dynamical-billiards/">Dynamical Billiards</a></h3>
      <p>Interactive Hamiltonian billiards simulator &amp; puzzle lab. Explore integrable caustics, chaotic dispersion (Sinai, Stadium, Mushroom), polygonal open problems, magnetic orbits, and live Poincar&eacute; sections.</p>
      <div class="game-pills">
        <span class="game-pill">9 Table Classes</span>
        <span class="game-pill">Live Poincar&eacute; Section</span>
        <span class="game-pill">Lean 4</span>
      </div>
      <a class="game-play-btn emerald" href="/games/dynamical-billiards/">Launch Billiards Lab &rarr;</a>
    </div>
    <aside class="game-links">
      <div class="game-links-heading">Papers &amp; Formal Proofs</div>
      <ul>
        <li><a href="https://github.com/AshishBora/billiards-lean">Lean 4 Formalization</a> <span class="game-meta">&middot; 17 modules, 81 theorems</span></li>
        <li><a href="/assets/billiards/toric-refraction-billiards.pdf">P1: Toric Refraction Billiards</a> <span class="game-meta">&middot; <a href="https://hexagonmath.org/2612.06817v1">Hexagon</a></span></li>
        <li><a href="/assets/billiards/grid-polygon-billiards.pdf">P2: All-Genera Grid-Polygon Billiards</a> <span class="game-meta">&middot; <a href="https://hexagonmath.org/2612.06819v1">Hexagon</a></span></li>
        <li><a href="/assets/billiards/rational-no-slip-billiards.pdf">P3: Rational No-Slip Billiards &amp; ADE Groups</a> <span class="game-meta">&middot; <a href="https://hexagonmath.org/2612.08348v2">Hexagon</a></span></li>
      </ul>
    </aside>
  </article>

  <!-- Steiner Tree Simulator -->
  <article class="game-card">
    <a class="game-thumb" href="/games/steiner-tree/" aria-label="Launch Steiner Tree Simulator">
      <svg width="118" height="92" viewBox="0 0 134 102" aria-hidden="true">
        <rect x="6" y="6" width="122" height="90" rx="10" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.4"/>
        <line x1="26" y1="24" x2="108" y2="24" stroke="#cbd5e1" stroke-width="1.5" stroke-dasharray="4 3"/>
        <line x1="26" y1="24" x2="26" y2="78" stroke="#cbd5e1" stroke-width="1.5" stroke-dasharray="4 3"/>
        <line x1="26" y1="78" x2="108" y2="78" stroke="#cbd5e1" stroke-width="1.5" stroke-dasharray="4 3"/>
        <line x1="26" y1="24" x2="46" y2="51" stroke="#2563eb" stroke-width="2.4" stroke-linecap="round"/>
        <line x1="26" y1="78" x2="46" y2="51" stroke="#2563eb" stroke-width="2.4" stroke-linecap="round"/>
        <line x1="46" y1="51" x2="88" y2="51" stroke="#2563eb" stroke-width="2.4" stroke-linecap="round"/>
        <line x1="108" y1="24" x2="88" y2="51" stroke="#2563eb" stroke-width="2.4" stroke-linecap="round"/>
        <line x1="108" y1="78" x2="88" y2="51" stroke="#2563eb" stroke-width="2.4" stroke-linecap="round"/>
        <circle cx="46" cy="51" r="4.8" fill="#f59e0b" stroke="#ffffff" stroke-width="1.6"/>
        <circle cx="88" cy="51" r="4.8" fill="#f59e0b" stroke="#ffffff" stroke-width="1.6"/>
        <circle cx="26" cy="24" r="5.5" fill="#1d4ed8" stroke="#ffffff" stroke-width="1.8"/>
        <circle cx="108" cy="24" r="5.5" fill="#1d4ed8" stroke="#ffffff" stroke-width="1.8"/>
        <circle cx="26" cy="78" r="5.5" fill="#1d4ed8" stroke="#ffffff" stroke-width="1.8"/>
        <circle cx="108" cy="78" r="5.5" fill="#1d4ed8" stroke="#ffffff" stroke-width="1.8"/>
      </svg>
    </a>
    <div class="game-main">
      <h3><a href="/games/steiner-tree/">Steiner Tree Simulator</a></h3>
      <p>Interactive Euclidean (<em>L</em><sub>2</sub>) and Rectilinear (<em>L</em><sub>1</sub>) Steiner minimum tree lab with live 120&deg; Fermat&ndash;Torricelli junctions, Hanan-grid networks, and MST ratio readouts.</p>
      <div class="game-pills">
        <span class="game-pill">Euclidean L2 &amp; Rectilinear L1</span>
        <span class="game-pill">8 Presets</span>
        <span class="game-pill">Lean 4</span>
      </div>
      <a class="game-play-btn" href="/games/steiner-tree/">Launch Steiner Lab &rarr;</a>
    </div>
    <aside class="game-links">
      <div class="game-links-heading">Papers &amp; Formal Proofs</div>
      <ul>
        <li><a href="https://github.com/AshishBora/steiner-tree-lean">Lean 4 Formalization</a> <span class="game-meta">&middot; 7 modules, 27 theorems</span></li>
        <li><a href="/assets/steiner-tree/steiner-3d-euclidean.pdf">P1: Algebraic Bounds on 3D Euclidean Steiner Ratio</a> <span class="game-meta">&middot; <a href="https://hexagonmath.org/2612.08715v1">Hexagon</a></span></li>
        <li><a href="/assets/steiner-tree/steiner-3d-rectilinear.pdf">P2: Higher-Dimensional Hanan Grids &amp; Rectilinear Ratios</a> <span class="game-meta">&middot; <a href="https://hexagonmath.org/2612.08716v2">Hexagon</a></span></li>
        <li><a href="/assets/steiner-tree/necessary-steiner-points-grid.pdf">P3: Necessary Steiner Points on Bounded Integer Grids</a> <span class="game-meta">&middot; <a href="https://hexagonmath.org/2612.08840v1">Hexagon</a></span></li>
      </ul>
    </aside>
  </article>

  <!-- Lights Out Lab -->
  <article class="game-card">
    <a class="game-thumb" href="/games/lights-out/" aria-label="Launch Lights Out Lab">
      <svg width="118" height="92" viewBox="0 0 134 102" aria-hidden="true">
        <rect x="6" y="6" width="122" height="90" rx="10" fill="#0f172a" stroke="#334155" stroke-width="1.4"/>
        <rect x="27" y="15" width="22" height="20" rx="4" fill="#1e293b" stroke="#475569" stroke-width="1.2"/>
        <rect x="56" y="15" width="22" height="20" rx="4" fill="#facc15" stroke="#fde047" stroke-width="1.4"/>
        <rect x="85" y="15" width="22" height="20" rx="4" fill="#1e293b" stroke="#475569" stroke-width="1.2"/>
        <rect x="27" y="41" width="22" height="20" rx="4" fill="#facc15" stroke="#fde047" stroke-width="1.4"/>
        <rect x="56" y="41" width="22" height="20" rx="4" fill="#38bdf8" stroke="#7dd3fc" stroke-width="1.6"/>
        <rect x="85" y="41" width="22" height="20" rx="4" fill="#facc15" stroke="#fde047" stroke-width="1.4"/>
        <rect x="27" y="67" width="22" height="20" rx="4" fill="#1e293b" stroke="#475569" stroke-width="1.2"/>
        <rect x="56" y="67" width="22" height="20" rx="4" fill="#facc15" stroke="#fde047" stroke-width="1.4"/>
        <rect x="85" y="67" width="22" height="20" rx="4" fill="#1e293b" stroke="#475569" stroke-width="1.2"/>
      </svg>
    </a>
    <div class="game-main">
      <h3><a href="/games/lights-out/">Lights Out Lab</a></h3>
      <p>Multi-variant Lights Out simulator with exact <strong>F</strong><sub>2</sub>, <strong>Z</strong><sub>3</sub>, and <strong>Z</strong><sub>4</sub> (Smith Normal Form) solvers, interactive Quiet Patterns (ker <em>A</em>) basis visualizer, Lit-Only &sigma;<sup>+</sup>-game BFS solver, Torus &amp; Hex topologies, and custom wall carving.</p>
      <div class="game-pills">
        <span class="game-pill">F&#x2082; / Z&#x2083; / Z&#x2084; Solver</span>
        <span class="game-pill">Quiet Patterns</span>
        <span class="game-pill">Hex &amp; Torus</span>
      </div>
      <a class="game-play-btn" href="/games/lights-out/">Launch Lights Out Lab &rarr;</a>
    </div>
    <aside class="game-links">
      <div class="game-links-heading">Papers &amp; Formal Proofs</div>
      <ul>
        <li><a href="https://github.com/AshishBora/lights-out-lean">Lean 4 Formalization</a> <span class="game-meta">&middot; 6 modules, 10 headline theorems, 0 sorrys</span></li>
        <li><a href="/assets/lights-out/modular-sutner-obstructions.pdf">P1: Modular Sutner Obstructions &amp; Minimal Counterexamples</a> <span class="game-meta">&middot; 7 pp. &middot; <a href="https://hexagonmath.org/2612.08886v2">Hexagon</a></span></li>
        <li><a href="https://en.wikipedia.org/wiki/Lights_Out_(game)">Wikipedia: Lights Out</a> <span class="game-meta">&middot; Linear algebra &amp; Sutner&rsquo;s theorem</span></li>
        <li><a href="https://www.jaapsch.net/puzzles/lightsol.htm">Jaap&rsquo;s Puzzle Page</a> <span class="game-meta">&middot; Variations &amp; mathematics</span></li>
      </ul>
    </aside>
  </article>

  <!-- Counting Monotonic Subsequences in a Data Stream -->
  <article class="pub-card">
    <div class="pub-thumb">
      <svg viewBox="0 0 140 112" aria-hidden="true">
        <rect width="140" height="112" fill="#f8fafc"/>
        <rect x="14" y="28" width="10" height="56" rx="2.5" fill="#2563eb"/>
        <rect x="30" y="62" width="10" height="22" rx="2.5" fill="#cbd5e1"/>
        <rect x="46" y="40" width="10" height="44" rx="2.5" fill="#2563eb"/>
        <rect x="62" y="22" width="10" height="62" rx="2.5" fill="#cbd5e1"/>
        <rect x="78" y="52" width="10" height="32" rx="2.5" fill="#2563eb"/>
        <rect x="94" y="36" width="10" height="48" rx="2.5" fill="#cbd5e1"/>
        <rect x="110" y="66" width="10" height="18" rx="2.5" fill="#2563eb"/>
        <polyline points="19,26 51,38 83,50 115,64" fill="none" stroke="#e11d48" stroke-width="2" stroke-dasharray="4 2"/>
        <circle cx="19" cy="26" r="3" fill="#e11d48"/>
        <circle cx="51" cy="38" r="3" fill="#e11d48"/>
        <circle cx="83" cy="50" r="3" fill="#e11d48"/>
        <circle cx="115" cy="64" r="3" fill="#e11d48"/>
        <text x="70" y="100" font-size="8.5" font-weight="600" fill="#475569" text-anchor="middle">k-dec-count</text>
      </svg>
    </div>
    <div class="pub-body">
      <div class="pub-header">
        <h3 class="pub-title">Counting Monotonic Subsequences in a Data Stream</h3>
        <span class="pub-venue">Hexagon 2026</span>
      </div>
      <p class="pub-summary">Studies streaming space complexity and communication lower bounds for counting <em>k</em>-length monotonic subsequences, establishing &Omega;(<em>n</em>) exact lower bounds and barriers for <em>k</em> &ge; 3 approximation, paired with a Lean 4 formalization.</p>
      <div class="pub-links">
        <a class="pub-link" href="/assets/projects/cc/streaming_barriers_k3.pdf">Preprint (PDF)</a>
        <a class="pub-link" href="https://hexagonmath.org/2612.08346v1">Hexagon</a>
        <a class="pub-link" href="https://github.com/AshishBora/monotonic-subsequences-lean">Lean 4</a>
        <a class="pub-link" href="/assets/projects/cc/report.pdf">2017 Report</a>
      </div>
    </div>
  </article>

</div>
