---
layout: page
title: Games
permalink: /games/
---

<style>
.games-list {
  display: flex;
  flex-direction: column;
  gap: 18px;
  margin-top: 8px;
}
.game-card {
  display: grid;
  grid-template-columns: 126px 1fr 255px;
  gap: 16px;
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
  width: 126px;
  height: 104px;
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
  font-size: 19px;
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
.game-play-btn:hover {
  background: #1e293b;
}
.game-play-btn.indigo {
  background: #4f46e5;
}
.game-play-btn.indigo:hover {
  background: #4338ca;
}
.game-play-btn.emerald {
  background: #059669;
}
.game-play-btn.emerald:hover {
  background: #047857;
}
.game-play-btn.teal {
  background: #0f766e;
}
.game-play-btn.teal:hover {
  background: #115e59;
}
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
.game-links li {
  margin: 0;
}
.game-links a {
  color: #2563eb;
  text-decoration: none;
  font-weight: 500;
}
.game-links a:hover {
  text-decoration: underline;
}
.game-meta {
  color: #64748b;
  font-size: 11.5px;
}
@media (max-width: 720px) {
  .game-card {
    grid-template-columns: 1fr;
  }
  .game-thumb {
    width: 100%;
    height: 110px;
  }
  .game-links {
    border-left: none;
    border-top: 1px solid #e2e8f0;
    padding-left: 0;
    padding-top: 12px;
  }
}
</style>

<div class="games-list">

  <!-- ReduceIt -->
  <section class="game-card">
    <a class="game-thumb" href="/games/reduce-it/" aria-label="Play ReduceIt">
      <svg width="114" height="90" viewBox="0 0 134 102" aria-hidden="true">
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
      <p>A planar graph reduction puzzle inspired by electrical resistor networks. Reduce each undirected graph to zero vertices using Dead-end, Series, Wye&ndash;Delta, and Delta&ndash;Wye transformations.</p>
      <div class="game-pills">
        <span class="game-pill">100 Planar Puzzles</span>
        <span class="game-pill">Desktop &amp; Mobile</span>
        <span class="game-pill">Auto-save</span>
      </div>
      <div class="game-play-row">
        <a class="game-play-btn" href="/games/reduce-it/">Play ReduceIt &rarr;</a>
        <a class="game-play-btn indigo" href="/games/reduce-it/quantum.html">Play Quantum Version &rarr;</a>
        <a class="game-play-btn emerald" href="/games/reduce-it/nim.html">Play Two-Player Version &rarr;</a>
      </div>
    </div>

    <aside class="game-links">
      <div class="game-links-heading">Papers &amp; Formal Proofs</div>
      <ul>
        <li>
          <a href="/games/reduce-it/tutorial.html">Visual Math Textbook</a>
          <span class="game-meta">&middot; 7 chapters, 22 diagrams</span>
        </li>
        <li>
          <a href="https://github.com/AshishBora/reduce-it-lean">Lean 4 Formalization</a>
          <span class="game-meta">&middot; 41 modules, 0 sorrys</span>
        </li>
        <li>
          <a href="/assets/reduce-it/electroid-planarity-threshold.pdf">P1: Planarity &amp; Genus Thresholds</a>
          <span class="game-meta">&middot; 35 pp. &middot; <a href="https://hexagonmath.org/2612.04231v2">Hexagon</a></span>
        </li>
        <li>
          <a href="/assets/reduce-it/mod2-ydelta-ancilla.pdf">P2: Pauli-Y &amp; Ancilla Unlocking</a>
          <span class="game-meta">&middot; 13 pp. &middot; <a href="https://hexagonmath.org/2612.04601v1">Hexagon</a></span>
        </li>
        <li>
          <a href="/assets/reduce-it/surface-apex-ydelta.pdf">P3: Toroidal Annular Slice Y&ndash;&Delta; &amp; 1-Apex</a>
          <span class="game-meta">&middot; 22 pp. &middot; <a href="https://hexagonmath.org/2612.04628v3">Hexagon</a></span>
        </li>
        <li>
          <a href="/assets/reduce-it/feynman-delta-yy.pdf">P4: 6D &phi;&sup3; Feynman &Delta;&ndash;YY</a>
          <span class="game-meta">&middot; 26 pp. &middot; <a href="https://hexagonmath.org/2612.04631v1">Hexagon</a></span>
        </li>
        <li>
          <a href="/assets/reduce-it/ydelta-complexity-treewidth.pdf">P5: Optimal Y&ndash;&Delta; &amp; Treewidth</a>
          <span class="game-meta">&middot; 25 pp. &middot; <a href="https://hexagonmath.org/2612.04636v1">Hexagon</a></span>
        </li>
      </ul>
    </aside>
  </section>

  <!-- Sprouts -->
  <section class="game-card">
    <a class="game-thumb" href="/games/sprouts/" aria-label="Play Sprouts">
      <svg width="114" height="90" viewBox="0 0 134 102" aria-hidden="true">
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
      <p>Conway &amp; Paterson's topological paper-and-pencil game. Take turns drawing non-crossing curves between live spots and adding a new spot along each curve (at most 3 lines per spot).</p>
      <div class="game-pills">
        <span class="game-pill">1P vs AI</span>
        <span class="game-pill">2 Players</span>
        <span class="game-pill">2&ndash;6 Spots</span>
        <span class="game-pill">Normal &amp; Mis&egrave;re</span>
      </div>
      <a class="game-play-btn teal" href="/games/sprouts/">Play Sprouts &rarr;</a>
    </div>

    <aside class="game-links">
      <div class="game-links-heading">Papers &amp; Formal Proofs</div>
      <ul>
        <li>
          <a href="https://github.com/AshishBora/sprouts-lean">Lean 4 Formalization</a>
          <span class="game-meta">&middot; 15 modules, 108 theorems, 0 sorrys</span>
        </li>
        <li>
          <a href="/assets/sprouts/extremal-ksprouts-brussels.pdf">P1: Extremal (k,d)-Sprouts &amp; Surface Brussels</a>
          <span class="game-meta">&middot; 16 pp. &middot; <a href="https://hexagonmath.org/2612.06820v1">Hexagon</a></span>
        </li>
        <li>
          <a href="/assets/sprouts/surface-sprouts-limit-genus.pdf">P2: Surface Sprouts Limit Genus &amp; Counterexamples</a>
          <span class="game-meta">&middot; 14 pp. &middot; <a href="https://hexagonmath.org/2612.06821v2">Hexagon</a></span>
        </li>
        <li>
          <a href="/assets/sprouts/chains-fk-period3.pdf">P3: Length-3/2 Chains &amp; F<sub>k</sub> Period-3 to F<sub>30</sub></a>
          <span class="game-meta">&middot; 16 pp. &middot; <a href="https://hexagonmath.org/2612.06822v2">Hexagon</a></span>
        </li>
        <li>
          <a href="/assets/sprouts/surface-sprouts-pspace.pdf">P4: PSPACE-Completeness of Surface (k,1)-Sprouts</a>
          <span class="game-meta">&middot; 12 pp. &middot; <a href="https://hexagonmath.org/2612.06815v2">Hexagon</a></span>
        </li>
        <li>
          <a href="/assets/sprouts/verified-sprouts-solver.pdf">P5: Machine-Verified Planar Sprouts Certificate Checker</a>
          <span class="game-meta">&middot; 15 pp. &middot; <a href="https://hexagonmath.org/2612.06935v1">Hexagon</a></span>
        </li>
      </ul>
    </aside>
  </section>

  <!-- Pursuit-Evasion -->
  <section class="game-card">
    <a class="game-thumb" href="/games/pursuit-evasion/" aria-label="Play Pursuit-Evasion">
      <svg width="114" height="90" viewBox="0 0 134 102" aria-hidden="true">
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
        <!-- Blue Cops -->
        <circle cx="30" cy="42" r="8.5" fill="#2563eb" stroke="#ffffff" stroke-width="2"/>
        <circle cx="104" cy="42" r="8.5" fill="#2563eb" stroke="#ffffff" stroke-width="2"/>
        <!-- Red Robber -->
        <circle cx="67" cy="52" r="8.5" fill="#e11d48" stroke="#ffffff" stroke-width="2"/>
      </svg>
    </a>

    <div class="game-main">
      <h3><a href="/games/pursuit-evasion/">Pursuit&ndash;Evasion (Cops &amp; Robbers)</a></h3>
      <p>Classic graph-theoretic pursuit&ndash;evasion game with an exact retrograde minimax solver. Play as Cops, Robber, or 2P across curated graphs (Trees, Grids, Cube Q&#x2083;, Petersen, Dodecahedron, Torus) and variants including Fast Robber, Helicopter Cops, Fog of War, and Fox in a Hole (Hunter &amp; Rabbit).</p>
      <div class="game-pills">
        <span class="game-pill">Exact Minimax AI</span>
        <span class="game-pill">Classic &middot; Fast &middot; Helicopter &middot; Fog</span>
        <span class="game-pill">Custom Graph Editor</span>
      </div>
      <a class="game-play-btn indigo" href="/games/pursuit-evasion/">Play Pursuit&ndash;Evasion &rarr;</a>
    </div>

    <aside class="game-links">
      <div class="game-links-heading">Papers &amp; Formal Proofs</div>
      <ul>
        <li>
          <a href="https://github.com/AshishBora/pursuit-evasion-lean">Lean 4 Formalization</a>
          <span class="game-meta">&middot; 22 modules, 111 theorems, 0 sorrys</span>
        </li>
        <li>
          <a href="/assets/pursuit-evasion/digraph-capture-time.pdf">P1: Extremal Directed &amp; Oriented Capture Time</a>
          <span class="game-meta">&middot; 15 pp. &middot; <a href="https://hexagonmath.org/2612.06930v2">Hexagon</a></span>
        </li>
        <li>
          <a href="/assets/pursuit-evasion/damage-number-spectrum.pdf">P2: Damage&ndash;Capture Spectrum &amp; Cox&ndash;Sanaei 6.1</a>
          <span class="game-meta">&middot; 15 pp. &middot; <a href="https://hexagonmath.org/2612.06931v1">Hexagon</a></span>
        </li>
        <li>
          <a href="/assets/pursuit-evasion/sharp-damage-bounds.pdf">P3: Sharp Cop-Win Damage Bounds &amp; Double-Fan Refutation</a>
          <span class="game-meta">&middot; 16 pp. &middot; <a href="https://hexagonmath.org/2612.06933v2">Hexagon</a></span>
        </li>
        <li>
          <a href="/assets/pursuit-evasion/surrounding-planar-6v7.pdf">P4: Surrounding Cops &amp; Robbers: 24-Vertex s(G)=6 &amp; 6-vs-7 Barrier</a>
          <span class="game-meta">&middot; 15 pp. &middot; <a href="https://hexagonmath.org/2612.06934v2">Hexagon</a></span>
        </li>
        <li>
          <a href="/assets/pursuit-evasion/hunter-rabbit-capture-time.pdf">P5: Multi-Hunter Capture Time in Hunter &amp; Rabbit</a>
          <span class="game-meta">&middot; 16 pp. &middot; <a href="https://hexagonmath.org/2612.08726v1">Hexagon</a></span>
        </li>
      </ul>
    </aside>
  </section>

  <!-- Dynamical Billiards -->
  <section class="game-card">
    <a class="game-thumb" href="/games/dynamical-billiards/" aria-label="Launch Dynamical Billiards">
      <svg width="114" height="90" viewBox="0 0 134 102" aria-hidden="true">
        <!-- Outer ellipse table -->
        <ellipse cx="67" cy="51" rx="54" ry="37" fill="#ffffff" stroke="#1e293b" stroke-width="2.4"/>
        <!-- Confocal ellipse caustic -->
        <ellipse cx="67" cy="51" rx="34" ry="20" fill="none" stroke="#cbd5e1" stroke-width="1.4" stroke-dasharray="3 3"/>
        <!-- Specular billiard trajectory -->
        <polyline points="20,34 86,16 116,66 44,85 20,34" fill="none" stroke="#0f766e" stroke-width="2.1" stroke-linejoin="round"/>
        <!-- Foci -->
        <circle cx="42" cy="51" r="3" fill="#e11d48"/>
        <circle cx="92" cy="51" r="3" fill="#e11d48"/>
        <!-- Moving particle -->
        <circle cx="86" cy="16" r="4.5" fill="#2563eb" stroke="#ffffff" stroke-width="1.5"/>
      </svg>
    </a>

    <div class="game-main">
      <h3><a href="/games/dynamical-billiards/">Dynamical Billiards</a></h3>
      <p>Interactive Hamiltonian billiards simulator &amp; puzzle lab. Explore integrable caustics (Circle, Ellipse, Rectangle), chaotic dispersion (Sinai, Bunimovich Stadium, Mushroom), polygonal open problems (Fagnano, obtuse triangles, Tokarsky 26-gon), magnetic cyclotron orbits, live Birkhoff Poincar&eacute; sections, and Lyapunov chaos bundles.</p>
      <div class="game-pills">
        <span class="game-pill">9 Table Classes</span>
        <span class="game-pill">Live Poincar&eacute; Section</span>
        <span class="game-pill">Chaos Bundle &amp; Magnetic</span>
        <span class="game-pill">7 Math Challenges</span>
      </div>
      <a class="game-play-btn emerald" href="/games/dynamical-billiards/">Launch Billiards Lab &rarr;</a>
    </div>

    <aside class="game-links">
      <div class="game-links-heading">Papers &amp; Formal Proofs</div>
      <ul>
        <li>
          <a href="https://github.com/AshishBora/billiards-lean">Lean 4 Formalization</a>
          <span class="game-meta">&middot; 17 modules, 81 theorems, 0 sorrys</span>
        </li>
        <li>
          <a href="/assets/billiards/toric-refraction-billiards.pdf">P1: Toric Refraction Billiards &amp; Conjecture Disproofs</a>
          <span class="game-meta">&middot; 13 pp. &middot; <a href="https://hexagonmath.org/2612.06817v1">Hexagon</a></span>
        </li>
        <li>
          <a href="/assets/billiards/grid-polygon-billiards.pdf">P2: All-Genera Grid-Polygon Billiards</a>
          <span class="game-meta">&middot; 13 pp. &middot; <a href="https://hexagonmath.org/2612.06819v1">Hexagon</a></span>
        </li>
        <li>
          <a href="/assets/billiards/rational-no-slip-billiards.pdf">P3: Rational No-Slip Billiards &amp; ADE Velocity Groups</a>
          <span class="game-meta">&middot; 15 pp. &middot; <a href="https://hexagonmath.org/2612.08348v2">Hexagon</a></span>
        </li>
        <li>
          <a href="https://en.wikipedia.org/wiki/Dynamical_billiards">Wikipedia: Dynamical billiards</a>
          <span class="game-meta">&middot; Integrability, ergodicity &amp; chaos</span>
        </li>
      </ul>
    </aside>
  </section>

  <!-- Steiner Tree Simulator -->
  <section class="game-card">
    <a class="game-thumb" href="/games/steiner-tree/" aria-label="Launch Steiner Tree Simulator">
      <svg width="114" height="90" viewBox="0 0 134 102" aria-hidden="true">
        <rect x="6" y="6" width="122" height="90" rx="10" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.4"/>
        <!-- MST dashed overlay -->
        <line x1="26" y1="24" x2="108" y2="24" stroke="#cbd5e1" stroke-width="1.5" stroke-dasharray="4 3"/>
        <line x1="26" y1="24" x2="26" y2="78" stroke="#cbd5e1" stroke-width="1.5" stroke-dasharray="4 3"/>
        <line x1="26" y1="78" x2="108" y2="78" stroke="#cbd5e1" stroke-width="1.5" stroke-dasharray="4 3"/>
        <!-- Euclidean Steiner Tree (2 Fermat-Torricelli 120-deg junctions) -->
        <line x1="26" y1="24" x2="46" y2="51" stroke="#2563eb" stroke-width="2.4" stroke-linecap="round"/>
        <line x1="26" y1="78" x2="46" y2="51" stroke="#2563eb" stroke-width="2.4" stroke-linecap="round"/>
        <line x1="46" y1="51" x2="88" y2="51" stroke="#2563eb" stroke-width="2.4" stroke-linecap="round"/>
        <line x1="108" y1="24" x2="88" y2="51" stroke="#2563eb" stroke-width="2.4" stroke-linecap="round"/>
        <line x1="108" y1="78" x2="88" y2="51" stroke="#2563eb" stroke-width="2.4" stroke-linecap="round"/>
        <!-- Steiner points -->
        <circle cx="46" cy="51" r="4.8" fill="#f59e0b" stroke="#ffffff" stroke-width="1.6"/>
        <circle cx="88" cy="51" r="4.8" fill="#f59e0b" stroke="#ffffff" stroke-width="1.6"/>
        <!-- Terminals -->
        <circle cx="26" cy="24" r="5.5" fill="#1d4ed8" stroke="#ffffff" stroke-width="1.8"/>
        <circle cx="108" cy="24" r="5.5" fill="#1d4ed8" stroke="#ffffff" stroke-width="1.8"/>
        <circle cx="26" cy="78" r="5.5" fill="#1d4ed8" stroke="#ffffff" stroke-width="1.8"/>
        <circle cx="108" cy="78" r="5.5" fill="#1d4ed8" stroke="#ffffff" stroke-width="1.8"/>
      </svg>
    </a>

    <div class="game-main">
      <h3><a href="/games/steiner-tree/">Steiner Tree Simulator (2D &amp; 3D Lab)</a></h3>
      <p>Interactive 2D &amp; rotatable 3D Euclidean (<em>L</em><sub>2</sub>) and Rectilinear (<em>L</em><sub>1</sub>) Steiner minimum tree lab. Add, remove, and drag terminals in real time to explore exact 120&deg; Fermat&ndash;Torricelli junctions, Hanan-grid networks, the 3/5 regular octahedron, and the Boerdijk&ndash;Coxeter 3-sausage alongside live MST comparison.</p>
      <div class="game-pills">
        <span class="game-pill">2D &amp; 3D Lab</span>
        <span class="game-pill">Euclidean L2</span>
        <span class="game-pill">Rectilinear L1</span>
        <span class="game-pill">Exact + Heuristic</span>
      </div>
      <a class="game-play-btn" href="/games/steiner-tree/">Launch Steiner Lab &rarr;</a>
    </div>

    <aside class="game-links">
      <div class="game-links-heading">Papers &amp; Formal Proofs</div>
      <ul>
        <li>
          <a href="https://github.com/AshishBora/steiner-tree-lean">Lean 4 Formalization</a>
          <span class="game-meta">&middot; 7 modules, 27 theorems, 0 sorrys</span>
        </li>
        <li>
          <a href="/assets/steiner-tree/steiner-3d-euclidean.pdf">P1: Algebraic Bounds on the 3D Euclidean Steiner Ratio</a>
          <span class="game-meta">&middot; <a href="https://hexagonmath.org/2612.08715v1">Hexagon</a></span>
        </li>
        <li>
          <a href="/assets/steiner-tree/steiner-3d-rectilinear.pdf">P2: Higher-Dimensional Hanan Grids &amp; Exact Rectilinear Ratios</a>
          <span class="game-meta">&middot; Submitted to Hexagon</span>
        </li>
        <li>
          <a href="/assets/steiner-tree/necessary-steiner-points-grid.pdf">P3: Necessary Steiner Points on Bounded Integer Grids</a>
          <span class="game-meta">&middot; Submitted to Hexagon</span>
        </li>
        <li>
          <a href="https://en.wikipedia.org/wiki/Steiner_tree_problem">Wikipedia: Steiner tree problem</a>
          <span class="game-meta">&middot; Euclidean, Rectilinear &amp; Gilbert&ndash;Pollak</span>
        </li>
      </ul>
    </aside>
  </section>

  <!-- Lights Out Lab -->
  <section class="game-card">
    <a class="game-thumb" href="/games/lights-out/" aria-label="Launch Lights Out Lab">
      <svg width="114" height="90" viewBox="0 0 134 102" aria-hidden="true">
        <rect x="6" y="6" width="122" height="90" rx="10" fill="#0f172a" stroke="#334155" stroke-width="1.4"/>
        <!-- 3x3 glowing Lights Out tiles (plus-cross lit) -->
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
      <p>Multi-variant Lights Out simulator with exact <strong>F</strong><sub>2</sub>, <strong>Z</strong><sub>3</sub>, and <strong>Z</strong><sub>4</sub> (Smith Normal Form) solvers, interactive Quiet Patterns (ker <em>A</em>) basis visualizer, Lit-Only &sigma;<sup>+</sup>-game BFS solver, Moore/Diagonal/Row-Col rules, Torus &amp; Hex topologies, and custom wall carving.</p>
      <div class="game-pills">
        <span class="game-pill">F&#x2082; / Z&#x2083; / Z&#x2084; Solver</span>
        <span class="game-pill">Quiet Patterns</span>
        <span class="game-pill">Lit-Only &sigma;&#x207A;</span>
        <span class="game-pill">Hex &amp; Torus</span>
      </div>
      <a class="game-play-btn" href="/games/lights-out/">Launch Lights Out Lab &rarr;</a>
    </div>

    <aside class="game-links">
      <div class="game-links-heading">References &amp; Formal Proofs</div>
      <ul>
        <li>
          <a href="https://github.com/AshishBora/lights-out-lean">Lean 4 Formalization</a>
          <span class="game-meta">&middot; In progress</span>
        </li>
        <li>
          <a href="https://en.wikipedia.org/wiki/Lights_Out_(game)">Wikipedia: Lights Out</a>
          <span class="game-meta">&middot; Linear algebra &amp; Sutner&rsquo;s theorem</span>
        </li>
        <li>
          <a href="https://www.jaapsch.net/puzzles/lightsol.htm">Jaap&rsquo;s Puzzle Page</a>
          <span class="game-meta">&middot; Lights Out variations &amp; mathematics</span>
        </li>
      </ul>
    </aside>
  </section>

</div>
