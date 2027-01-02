---
layout: page
title: Labs
permalink: /labs/
description: "Interactive mathematical & physics simulators (N-Body & Shape Space, Dynamical Billiards, 3D Steiner Trees, Sprouts, Pursuit-Evasion, Lights Out, ReduceIt, Stendhal) paired with 41 Hexagon papers and zero-dependency Lean 4 proofs."
---

<style>
.labs-intro {
  margin-bottom: 18px;
  font-size: 14.5px;
  color: #475569;
  line-height: 1.55;
}
.labs-list {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

/* 3-column interactive math & simulator card: compact left, generous right for paper summaries */
.game-card {
  display: grid;
  grid-template-columns: 108px 256px 1fr;
  gap: 18px;
  align-items: stretch;
  padding: 18px;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  background: #ffffff;
  box-shadow: 0 1px 4px rgba(15, 23, 42, 0.04);
}
.game-thumb {
  align-self: start;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 108px;
  height: 88px;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
  background: #f8fafc;
  text-decoration: none;
  overflow: hidden;
}
.game-thumb svg {
  width: 92px;
  height: 74px;
  display: block;
}
.game-thumb:hover {
  border-color: #cbd5e1;
  background: #f1f5f9;
}
.game-main {
  min-width: 0;
}
.game-main h3 {
  margin: 0 0 6px;
  font-size: 17.5px;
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
  margin: 0 0 12px;
  font-size: 13.2px;
  line-height: 1.5;
  color: #475569;
}
.game-play-row {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
  margin-bottom: 10px;
}
.game-play-btn {
  display: inline-block;
  text-decoration: none !important;
  font-size: 12.5px;
  font-weight: 600;
  padding: 5px 11px;
  border-radius: 6px;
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

.game-resources {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding-top: 8px;
  border-top: 1px solid #f1f5f9;
  font-size: 12px;
  line-height: 1.4;
}
.game-resources a {
  color: #2563eb;
  text-decoration: none;
  font-weight: 500;
}
.game-resources a:hover {
  text-decoration: underline;
}
.game-meta {
  color: #64748b;
  font-size: 11.5px;
}

/* Right column: clean paper questions & summaries */
.game-papers {
  border-left: 1px solid #e2e8f0;
  padding-left: 18px;
  min-width: 0;
}
.game-papers-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 13px;
}
.game-paper-item {
  margin: 0;
  padding-bottom: 12px;
  border-bottom: 1px solid #f1f5f9;
}
.game-paper-item:last-child {
  padding-bottom: 0;
  border-bottom: none;
}
.game-paper-item.extra-paper {
  display: none;
}
.game-papers.expanded .game-paper-item.extra-paper {
  display: block;
}
.game-paper-title {
  margin: 0 0 4px;
  font-size: 14px;
  font-weight: 600;
  line-height: 1.35;
}
.game-paper-title a {
  color: #0f172a;
  text-decoration: none;
}
.game-paper-title a:hover {
  color: #2563eb;
  text-decoration: underline;
}
.game-paper-summary {
  margin: 0;
  font-size: 12.8px;
  line-height: 1.5;
  color: #475569;
}
.game-paper-inline-links {
  margin-left: 4px;
  font-size: 11.8px;
  color: #64748b;
  white-space: nowrap;
}
.game-paper-inline-links a {
  color: #2563eb;
  text-decoration: none;
  font-weight: 500;
}
.game-paper-inline-links a:hover {
  text-decoration: underline;
}
.papers-more-btn {
  margin-top: 10px;
  padding: 4px 10px;
  font-size: 12px;
  font-weight: 600;
  color: #2563eb;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 6px;
  cursor: pointer;
}
.papers-more-btn:hover {
  background: #f1f5f9;
  border-color: #cbd5e1;
}

/* Standard 2-column card for non-simulator math research */
.pub-card {
  display: grid;
  grid-template-columns: 108px 1fr;
  gap: 18px;
  align-items: start;
  padding: 18px;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  background: #ffffff;
  box-shadow: 0 1px 4px rgba(15, 23, 42, 0.04);
}
.pub-thumb {
  width: 108px;
  height: 88px;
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
  margin-bottom: 5px;
}
.pub-title {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  line-height: 1.35;
  color: #0f172a;
}
.pub-title a {
  color: #0f172a;
  text-decoration: none;
}
.pub-title a:hover {
  color: #2563eb;
  text-decoration: underline;
}
.pub-summary {
  margin: 0 0 10px;
  font-size: 13.2px;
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
  font-size: 12.2px;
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

@media (max-width: 820px) {
  .game-card, .pub-card {
    grid-template-columns: 1fr;
  }
  .game-thumb, .pub-thumb {
    width: 100%;
    height: 112px;
  }
  .game-papers {
    border-left: none;
    border-top: 1px solid #e2e8f0;
    padding-left: 0;
    padding-top: 14px;
  }
}
</style>

<p class="labs-intro">
  Interactive mathematical games, simulators, and preprints with machine-checked Lean 4 formalizations and automated logical/technical audits via <a href="https://openaireview.org" target="_blank" rel="noopener">OpenAIReview</a>.
</p>

<div class="labs-list">

  <!-- ReduceIt -->
  <article class="game-card">
    <a class="game-thumb" href="{{ "/labs/reduce-it/" | relative_url }}" aria-label="Play ReduceIt">
      <svg viewBox="0 0 134 102" aria-hidden="true">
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
      <h3><a href="{{ "/labs/reduce-it/" | relative_url }}">ReduceIt</a></h3>
      <p>Planar graph reduction puzzle inspired by electrical resistor networks. Reduce each undirected graph to zero vertices using Dead-end, Series, Wye&ndash;Delta, and Delta&ndash;Wye moves.</p>
      <div class="game-play-row">
        <a class="game-play-btn" href="{{ "/labs/reduce-it/" | relative_url }}">Play ReduceIt &rarr;</a>
        <a class="game-play-btn indigo" href="{{ "/labs/reduce-it/quantum.html" | relative_url }}">Quantum &rarr;</a>
        <a class="game-play-btn emerald" href="{{ "/labs/reduce-it/nim.html" | relative_url }}">Two-Player &rarr;</a>
      </div>
      <div class="game-resources">
        <div><a href="{{ "/labs/reduce-it/tutorial.html" | relative_url }}">Visual Math Textbook</a> <span class="game-meta">&middot; 7 chapters</span></div>
        <div><a href="https://github.com/AshishBora/reduce-it-lean">Lean 4 Formalization</a></div>
      </div>
    </div>
    <div class="game-papers">
      <ul class="game-papers-list">
        <li class="game-paper-item">
          <div class="game-paper-title"><a href="{{ "/assets/reduce-it/electroid-planarity-threshold.pdf" | relative_url }}">At what exact size do tangled networks become impossible to untangle with Y&ndash;&Delta; moves?</a></div>
          <p class="game-paper-summary">Every planar network&mdash;and even every 5-vertex non-planar network&mdash;reduces to a single point under electrical series, parallel, and Y&ndash;&Delta; moves. We proved that 6 vertices is the exact threshold: the 6-vertex bipartite graph <em>K</em><sub>3,3</sub> and its higher-genus cousins form permanent obstructions. <span class="game-paper-inline-links"><a href="{{ "/assets/reduce-it/electroid-planarity-threshold.pdf" | relative_url }}">PDF</a> &middot; <a href="https://hexagonmath.org/2612.04231">Hexagon</a></span></p>
        </li>
        <li class="game-paper-item">
          <div class="game-paper-title"><a href="{{ "/assets/reduce-it/treewidth-rankwidth-mod2-ydelta.pdf" | relative_url }}">Does quantum entanglement (rank-width) or classical treewidth control how many helper qubits are needed to dismantle a graph state?</a></div>
          <p class="game-paper-summary">Surprisingly, treewidth tightly bounds ancilla cost from above: every graph of treewidth &le; 3 (even non-planar <em>K</em><sub>3,3</sub>) needs zero ancillas before jumping discontinuously to &Theta;(<em>n</em>) at treewidth 4. Meanwhile, a single local-Clifford operation on a tree (preserving rank-width 1!) explodes ancilla cost from 0 to <em>m</em>&sup2;/2 (exact leading constant 1/2 for <em>K</em><sub><em>m</em>,<em>m</em></sub>). <span class="game-paper-inline-links"><a href="{{ "/assets/reduce-it/treewidth-rankwidth-mod2-ydelta.pdf" | relative_url }}">PDF</a> &middot; <a href="https://hexagonmath.org/2612.11088">Hexagon</a></span></p>
        </li>
        <li class="game-paper-item extra-paper">
          <div class="game-paper-title"><a href="{{ "/assets/reduce-it/feynman-delta-yy.pdf" | relative_url }}">Do Y&ndash;&Delta; moves also simplify particle-physics Feynman diagrams in 6 dimensions?</a></div>
          <p class="game-paper-summary">In 6D &phi;&sup3; quantum field theory, Feynman diagrams transform under a cubic analogue of Y&ndash;&Delta; moves called &Delta;&ndash;YY swaps. We formalized exact algebraic identities and reduction obstructions governing when these diagrams simplify. <span class="game-paper-inline-links"><a href="{{ "/assets/reduce-it/feynman-delta-yy.pdf" | relative_url }}">PDF</a> &middot; <a href="https://hexagonmath.org/2612.04631">Hexagon</a></span></p>
        </li>
        <li class="game-paper-item extra-paper">
          <div class="game-paper-title"><a href="{{ "/assets/reduce-it/ydelta-complexity-treewidth.pdf" | relative_url }}">How many moves does it take to reduce a planar network&mdash;and does treewidth control the cost?</a></div>
          <p class="game-paper-summary">While every planar network is reducible, bounding the shortest reduction sequence is subtle. We established sharp links between Y&ndash;&Delta; reduction length and treewidth, including a degree-4 local move guaranteed to decrease edge count strictly. <span class="game-paper-inline-links"><a href="{{ "/assets/reduce-it/ydelta-complexity-treewidth.pdf" | relative_url }}">PDF</a> &middot; <a href="https://hexagonmath.org/2612.04636">Hexagon</a></span></p>
        </li>
        <li class="game-paper-item extra-paper">
          <div class="game-paper-title"><a href="{{ "/assets/reduce-it/mod2-ydelta-ancilla.pdf" | relative_url }}">Can a single temporary helper wire unlock a frozen quantum-parity graph?</a></div>
          <p class="game-paper-summary">Under mod-2 (Pauli-Y) quantum-circuit rules, many simple graphs freeze with no legal moves remaining. We proved exact algebraic parity invariants separating permanently frozen graphs from those that a single temporary ancilla vertex immediately unlocks. <span class="game-paper-inline-links"><a href="{{ "/assets/reduce-it/mod2-ydelta-ancilla.pdf" | relative_url }}">PDF</a> &middot; <a href="https://hexagonmath.org/2612.04601">Hexagon</a></span></p>
        </li>
        <li class="game-paper-item extra-paper">
          <div class="game-paper-title"><a href="{{ "/assets/reduce-it/surface-apex-ydelta.pdf" | relative_url }}">What happens when you try to reduce networks embedded on a torus instead of the plane?</a></div>
          <p class="game-paper-summary">Embedding a network on a torus lets edges wrap around the handle, defeating standard planar reductions. We characterized exact toroidal annular-slice obstructions and proved how adding a single apex vertex controls reducibility. <span class="game-paper-inline-links"><a href="{{ "/assets/reduce-it/surface-apex-ydelta.pdf" | relative_url }}">PDF</a> &middot; <a href="https://hexagonmath.org/2612.04628">Hexagon</a></span></p>
        </li>
      </ul>
      <button type="button" class="papers-more-btn" data-more-label="Show 5 more papers" data-less-label="Show fewer">Show 5 more papers</button>
    </div>
  </article>

  <!-- Sprouts -->
  <article class="game-card">
    <a class="game-thumb" href="{{ "/labs/sprouts/" | relative_url }}" aria-label="Play Sprouts">
      <svg viewBox="0 0 134 102" aria-hidden="true">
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
      <h3><a href="{{ "/labs/sprouts/" | relative_url }}">Sprouts</a></h3>
      <p>Conway &amp; Paterson's topological paper-and-pencil game. Draw non-crossing curves between live spots and add a new spot along each curve (at most 3 lines per spot).</p>
      <div class="game-play-row">
        <a class="game-play-btn teal" href="{{ "/labs/sprouts/" | relative_url }}">Play Sprouts &rarr;</a>
      </div>
      <div class="game-resources">
        <div><a href="https://github.com/AshishBora/sprouts-lean">Lean 4 Formalization</a></div>
      </div>
    </div>
    <div class="game-papers">
      <ul class="game-papers-list">
        <li class="game-paper-item">
          <div class="game-paper-title"><a href="{{ "/assets/sprouts/dyck-misere-quotient.pdf" | relative_url }}">Does Mis&egrave;re Brussels Sprouts stay finite on Dyck's surface <em>N</em><sub>3</sub>&mdash;and why does adding a third crosscap shatter the Klein-bottle algebra?</a></div>
          <p class="game-paper-summary">Resolving our open problem on higher non-orientable genus, we proved that the Mis&egrave;re quotient of Surface Brussels Sprouts on Dyck's surface <em>N</em><sub>3</sub> is finite of exact order 174 (<em>Q</em><sub>174</sub>, with 25 <em>P</em>-elements and kernel (&#x2124;/2&#x2124;)&sup2;), yielding a closed-form 4-invariant &Phi;<sub>3</sub> and linear-time outcome decision. Adding <em>N</em><sub>3</sub> shatters both the projective-plane identity (<em>RP</em>&sup2;,[1,1])=(<em>RP</em>&sup2;,[2])&sup2; and the Klein-bottle identity (<em>K</em>&sup2;,[1,1,1])=(<em>K</em>&sup2;,[1,2])&sup2;&mdash;re-splitting the <em>Q</em><sub>16</sub> submonoid to exact order 28&mdash;while (<em>N</em><sub>4</sub>,[2,3]) strictly escapes <em>Q</em><sub>174</sub>. <span class="game-paper-inline-links"><a href="{{ "/assets/sprouts/dyck-misere-quotient.pdf" | relative_url }}">PDF</a></span></p>
        </li>
        <li class="game-paper-item">
          <div class="game-paper-title"><a href="{{ "/assets/sprouts/brussels-misere-quotient.pdf" | relative_url }}">Does playing Brussels Sprouts on a Klein bottle vs. a sphere detect the surface's topology&mdash;and generate a wild algebraic monoid?</a></div>
          <p class="game-paper-summary">Across every compact surface <em>S</em><sub><em>g</em></sub> and <em>N</em><sub><em>h</em></sub>, Normal-play Surface Brussels Sprouts acts as an exact Euler-characteristic parity detector (&chi;(<em>S</em>) mod 2). Under Mis&egrave;re play, however, the Klein bottle separates from all orientable surfaces and generates an exact order-16 wild Plambeck&ndash;Siegel Mis&egrave;re quotient <em>Q</em><sub>16</sub> inside a strict 5-tier topological hierarchy through Dyck's surface <em>N</em><sub>3</sub>. <span class="game-paper-inline-links"><a href="{{ "/assets/sprouts/brussels-misere-quotient.pdf" | relative_url }}">PDF</a> &middot; <a href="https://hexagonmath.org/2612.11200">Hexagon</a></span></p>
        </li>
        <li class="game-paper-item extra-paper">
          <div class="game-paper-title"><a href="{{ "/assets/sprouts/chains-fk-period3.pdf" | relative_url }}">Do long chains of Sprouts spots repeat in a hidden period-3 winning rhythm?</a></div>
          <p class="game-paper-summary">In combinatorial game theory, periodic Sprague&ndash;Grundy ("nimber") sequences solve arbitrarily large positions at once. We proved exact period-3 nimber behavior for length-3/2 chain families through <em>F</em><sub>30</sub>. <span class="game-paper-inline-links"><a href="{{ "/assets/sprouts/chains-fk-period3.pdf" | relative_url }}">PDF</a> &middot; <a href="https://hexagonmath.org/2612.06822">Hexagon</a></span></p>
        </li>
        <li class="game-paper-item extra-paper">
          <div class="game-paper-title"><a href="{{ "/assets/sprouts/verified-sprouts-solver.pdf" | relative_url }}">Can a proof assistant verify who wins planar Sprouts without trusting any external search program?</a></div>
          <p class="game-paper-summary">Historically, Sprouts outcomes depended on large unverified C++ search trees. We built a zero-trust certificate checker inside Lean 4's kernel that verifies exact Normal (<em>n</em> &le; 7) and Mis&egrave;re (<em>n</em> &le; 5) Sprouts winners directly from first principles. <span class="game-paper-inline-links"><a href="{{ "/assets/sprouts/verified-sprouts-solver.pdf" | relative_url }}">PDF</a> &middot; <a href="https://hexagonmath.org/2612.06935">Hexagon</a></span></p>
        </li>
        <li class="game-paper-item extra-paper">
          <div class="game-paper-title"><a href="{{ "/assets/sprouts/extremal-ksprouts-brussels.pdf" | relative_url }}">How long can a game of Sprouts last if you change the spot degree or play on curved surfaces?</a></div>
          <p class="game-paper-summary">Standard 3-line planar Sprouts always terminates between 2<em>n</em> and 3<em>n</em>&minus;1 moves. We proved exact minimum and maximum move-length formulas for generalized (<em>k</em>,<em>d</em>)-Sprouts and Surface Brussels Sprouts across arbitrary surfaces. <span class="game-paper-inline-links"><a href="{{ "/assets/sprouts/extremal-ksprouts-brussels.pdf" | relative_url }}">PDF</a> &middot; <a href="https://hexagonmath.org/2612.06820">Hexagon</a></span></p>
        </li>
        <li class="game-paper-item extra-paper">
          <div class="game-paper-title"><a href="{{ "/assets/sprouts/surface-sprouts-pspace.pdf" | relative_url }}">How hard is it computationally to decide who wins Surface Sprouts?</a></div>
          <p class="game-paper-summary">We proved that determining the winner of Surface (<em>k</em>,1)-Sprouts is PSPACE-complete, placing it in the same complexity class as generalized chess and Go. <span class="game-paper-inline-links"><a href="{{ "/assets/sprouts/surface-sprouts-pspace.pdf" | relative_url }}">PDF</a> &middot; <a href="https://hexagonmath.org/2612.06815">Hexagon</a></span></p>
        </li>
        <li class="game-paper-item extra-paper">
          <div class="game-paper-title"><a href="{{ "/assets/sprouts/surface-sprouts-limit-genus.pdf" | relative_url }}">If you add enough handles to the playing surface, do Sprouts outcomes stabilize?</a></div>
          <p class="game-paper-summary">It was natural to expect that giving players arbitrarily high genus would make Sprouts outcomes settle into a simple asymptotic regime. We disproved naive limit-genus conjectures with explicit orientable surface counterexamples. <span class="game-paper-inline-links"><a href="{{ "/assets/sprouts/surface-sprouts-limit-genus.pdf" | relative_url }}">PDF</a> &middot; <a href="https://hexagonmath.org/2612.06821">Hexagon</a></span></p>
        </li>
      </ul>
      <button type="button" class="papers-more-btn" data-more-label="Show 5 more papers" data-less-label="Show fewer">Show 5 more papers</button>
    </div>
  </article>

  <!-- Pursuit-Evasion -->
  <article class="game-card">
    <a class="game-thumb" href="{{ "/labs/pursuit-evasion/" | relative_url }}" aria-label="Play Pursuit-Evasion">
      <svg viewBox="0 0 134 102" aria-hidden="true">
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
      <h3><a href="{{ "/labs/pursuit-evasion/" | relative_url }}">Pursuit&ndash;Evasion (Cops &amp; Robbers)</a></h3>
      <p>Graph-theoretic pursuit&ndash;evasion simulator with exact retrograde minimax AI across curated graphs and variants including Fast Robber, Helicopter Cops, Fog of War, and Hunter &amp; Rabbit.</p>
      <div class="game-play-row">
        <a class="game-play-btn indigo" href="{{ "/labs/pursuit-evasion/" | relative_url }}">Play Pursuit&ndash;Evasion &rarr;</a>
      </div>
      <div class="game-resources">
        <div><a href="https://github.com/AshishBora/pursuit-evasion-lean">Lean 4 Formalization</a></div>
      </div>
    </div>
    <div class="game-papers">
      <ul class="game-papers-list">
        <li class="game-paper-item">
          <div class="game-paper-title"><a href="{{ "/assets/pursuit-evasion/damage-number-spectrum.pdf" | relative_url }}">Even when the cop is guaranteed to win, how much of the graph can the robber vandalize first?</a></div>
          <p class="game-paper-summary">Measuring the distinct vertices a robber visits ("damage number") before capture creates a subtle trade-off with capture time. We mapped the exact damage&ndash;capture spectrum and resolved Cox &amp; Sanaei's open Problem 6.1. <span class="game-paper-inline-links"><a href="{{ "/assets/pursuit-evasion/damage-number-spectrum.pdf" | relative_url }}">PDF</a> &middot; <a href="https://hexagonmath.org/2612.06931">Hexagon</a></span></p>
        </li>
        <li class="game-paper-item">
          <div class="game-paper-title"><a href="{{ "/assets/pursuit-evasion/sharp-damage-bounds.pdf" | relative_url }}">Do "double-fan" graphs really maximize robber damage on single-cop maps?</a></div>
          <p class="game-paper-summary">Double-fan graphs were conjectured to achieve the worst-case damage number on cop-win graphs. We refuted the double-fan conjecture and proved tighter upper and lower damage bounds. <span class="game-paper-inline-links"><a href="{{ "/assets/pursuit-evasion/sharp-damage-bounds.pdf" | relative_url }}">PDF</a> &middot; <a href="https://hexagonmath.org/2612.06933">Hexagon</a></span></p>
        </li>
        <li class="game-paper-item extra-paper">
          <div class="game-paper-title"><a href="{{ "/assets/pursuit-evasion/hunter-rabbit-capture-time.pdf" | relative_url }}">In "Fox in a Hole," how fast can multiple hunters catch an invisible fox that must move every night?</a></div>
          <p class="game-paper-summary">With one hunter on an <em>n</em>-hole path, capture takes 2<em>n</em>&minus;4 rounds and leaf vertices can always be pruned. We proved exact multi-hunter capture-time formulas for paths, cycles (exposing a mod-4 parity gap at <em>k</em>=2), and caterpillars&mdash;and showed that leaf-pruning fails for every <em>k</em> &ge; 2. <span class="game-paper-inline-links"><a href="{{ "/assets/pursuit-evasion/hunter-rabbit-capture-time.pdf" | relative_url }}">PDF</a> &middot; <a href="https://hexagonmath.org/2612.08726">Hexagon</a></span></p>
        </li>
        <li class="game-paper-item extra-paper">
          <div class="game-paper-title"><a href="{{ "/assets/pursuit-evasion/hunter-rabbit-bridges.pdf" | relative_url }}">How do zero forcing, Hall's matching surplus, Boolean matrix mortality, and spectral expansion control "Fox in a Hole"?</a></div>
          <p class="game-paper-summary">Connecting Hunter &amp; Rabbit to four branches of discrete mathematics, we refuted <em>h</em>(<em>G</em>) &le; <em>Z</em>(<em>G</em>) (via <em>P</em><sub>6</sub><sup>2</sup>) and proved the sharp bound <em>h</em>(<em>G</em>) &le; <em>Z</em>(<em>G</em>) + 1 for all <em>k</em> &ge; 2, Hall-surplus lower bounds on bipartite graphs, exact time-reversal duality <em>h</em>(<em>G</em>) = <em>h</em>(<em>G</em><sup>rev</sup>) via mortal Boolean matrix words, and an integer-quadratic Tanner spectral bound. <span class="game-paper-inline-links"><a href="{{ "/assets/pursuit-evasion/hunter-rabbit-bridges.pdf" | relative_url }}">PDF</a> &middot; <a href="https://hexagonmath.org/2612.11085" target="_blank" rel="noopener">Hexagon</a></span></p>
        </li>
        <li class="game-paper-item extra-paper">
          <div class="game-paper-title"><a href="{{ "/assets/pursuit-evasion/digraph-capture-time.pdf" | relative_url }}">How long can a robber stall on a map made entirely of one-way streets?</a></div>
          <p class="game-paper-summary">Replacing two-way roads with directed edges sharply alters worst-case chase lengths. We proved extremal capture-time bounds for both directed and oriented cop-win graphs. <span class="game-paper-inline-links"><a href="{{ "/assets/pursuit-evasion/digraph-capture-time.pdf" | relative_url }}">PDF</a> &middot; <a href="https://hexagonmath.org/2612.06930">Hexagon</a></span></p>
        </li>
        <li class="game-paper-item extra-paper">
          <div class="game-paper-title"><a href="{{ "/assets/pursuit-evasion/surrounding-planar-6v7.pdf" | relative_url }}">How many cops does it take to completely surround a robber on a planar map&mdash;6 or 7?</a></div>
          <p class="game-paper-summary">In Surrounding Cops &amp; Robbers, cops must occupy every neighbor of the robber simultaneously. We constructed an explicit 24-vertex planar graph requiring 6 cops and analyzed the sharp 6-vs-7 planar threshold. <span class="game-paper-inline-links"><a href="{{ "/assets/pursuit-evasion/surrounding-planar-6v7.pdf" | relative_url }}">PDF</a> &middot; <a href="https://hexagonmath.org/2612.06934">Hexagon</a></span></p>
        </li>
      </ul>
      <button type="button" class="papers-more-btn" data-more-label="Show 5 more papers" data-less-label="Show fewer">Show 5 more papers</button>
    </div>
  </article>

  <!-- Dynamical Billiards -->
  <article class="game-card">
    <a class="game-thumb" href="{{ "/labs/dynamical-billiards/" | relative_url }}" aria-label="Launch Dynamical Billiards">
      <svg viewBox="0 0 134 102" aria-hidden="true">
        <ellipse cx="67" cy="51" rx="54" ry="37" fill="#ffffff" stroke="#1e293b" stroke-width="2.4"/>
        <ellipse cx="67" cy="51" rx="34" ry="20" fill="none" stroke="#cbd5e1" stroke-width="1.4" stroke-dasharray="3 3"/>
        <polyline points="20,34 86,16 116,66 44,85 20,34" fill="none" stroke="#0f766e" stroke-width="2.1" stroke-linejoin="round"/>
        <circle cx="42" cy="51" r="3" fill="#e11d48"/>
        <circle cx="92" cy="51" r="3" fill="#e11d48"/>
        <circle cx="86" cy="16" r="4.5" fill="#2563eb" stroke="#ffffff" stroke-width="1.5"/>
      </svg>
    </a>
    <div class="game-main">
      <h3><a href="{{ "/labs/dynamical-billiards/" | relative_url }}">Dynamical Billiards</a></h3>
      <p>Interactive Hamiltonian billiards simulator &amp; puzzle lab. Explore integrable caustics, parameterized elliptical stadia, chaotic dispersion (Sinai, Stadium, Mushroom), polygonal open problems, live Poincar&eacute; sections, and &epsilon;-grid area-fill rates.</p>
      <div class="game-play-row">
        <a class="game-play-btn emerald" href="{{ "/labs/dynamical-billiards/" | relative_url }}">Launch Billiards Lab &rarr;</a>
      </div>
      <div class="game-resources">
        <div><a href="https://github.com/AshishBora/billiards-lean">Lean 4 Formalization</a></div>
      </div>
    </div>
    <div class="game-papers">
      <ul class="game-papers-list">
        <li class="game-paper-item">
          <div class="game-paper-title"><a href="{{ "/assets/billiards/poncelet-arithmetic-billiards.pdf" | relative_url }}">Why do rational elliptical billiards only close in 4 periods&mdash;and how do they encode the ancient Congruent Number Problem?</a></div>
          <p class="game-paper-summary">Twisting a rational confocal elliptical billiard onto an elliptic curve with full &#x211A;-rational 2-torsion collapses the rational Poncelet periods sharply to {3, 4, 6, 8} (with explicit genus-0 parametrizations for all 8 branches and an elementary <em>X</em><sub>1</sub>(2, 10) proof ruling out 5 and 10). Moreover, a squarefree integer <em>D</em> &gt; 0 is a congruent number iff it arises from a <em>j</em> = 1728 rational confocal billiard&mdash;every one of which is strictly aperiodic and yields an explicit rational right triangle. <span class="game-paper-inline-links"><a href="{{ "/assets/billiards/poncelet-arithmetic-billiards.pdf" | relative_url }}">PDF</a> &middot; <a href="https://hexagonmath.org/2612.11093" target="_blank" rel="noopener">Hexagon</a></span></p>
        </li>
        <li class="game-paper-item">
          <div class="game-paper-title"><a href="{{ "/assets/billiards/e2-horseshoe-entropy.pdf" | relative_url }}">Can you prove chaos from scratch&mdash;with zero floating-point trust&mdash;inside a smooth strictly convex billiard?</a></div>
          <p class="game-paper-summary">Using pure rational interval arithmetic in Lean 4's kernel (no floating-point trust), we certified a 52-state uniformly hyperbolic topological horseshoe on the real-analytic quartic oval <em>x</em><sup>2</sup> + <em>y</em><sup>2</sup> + 2<em>x</em><sup>2</sup><em>y</em><sup>2</sup> = 1, proving positive topological entropy <em>h</em><sub>top</sub> &ge; ln(1.897) &gt; 0.640, exponential periodic-orbit growth, and a uniform Lyapunov exponent &lambda;(<em>x</em>) &ge; ln(5/4) &gt; 0.223 coexisting with Lazutkin caustics and stable diagonal islands. <span class="game-paper-inline-links"><a href="{{ "/assets/billiards/e2-horseshoe-entropy.pdf" | relative_url }}">PDF</a> &middot; <a href="https://hexagonmath.org/2612.10653">Hexagon</a></span></p>
        </li>
        <li class="game-paper-item extra-paper">
          <div class="game-paper-title"><a href="{{ "/assets/billiards/toric-refraction-billiards.pdf" | relative_url }}">Can a single hub vertex force combinatorial refraction billiards to wind around a torus?</a></div>
          <p class="game-paper-summary">Two 2025 conjectures by Defant &amp; Liu predicted when refractive toric promotion stays contractible vs. winds non-trivially. We disproved both conjectures using an infinite family for <em>m</em> &ge; 5 and a minimal 7-vertex spider tree with a 132-step non-contractible orbit. <span class="game-paper-inline-links"><a href="{{ "/assets/billiards/toric-refraction-billiards.pdf" | relative_url }}">PDF</a> &middot; <a href="https://hexagonmath.org/2612.06817">Hexagon</a></span></p>
        </li>
        <li class="game-paper-item extra-paper">
          <div class="game-paper-title"><a href="{{ "/assets/billiards/rational-no-slip-billiards.pdf" | relative_url }}">When does a rough, spinning billiard ball lock into a finite symmetry group instead of wandering forever?</a></div>
          <p class="game-paper-summary">When friction couples spin and bounce (no-slip billiards), rational two-wall corners collapse strictly to periods 2 or 3, and parallel strips close over &#x211A; iff mass ratio &gamma; &isin; {1/3, 1, 3}. Across all regular <em>N</em>-gons and all real &gamma; &gt; 0, the velocity group is finite in exactly 7 cases&mdash;including two physical icosahedral (<em>A</em><sub>5</sub>) tables. <span class="game-paper-inline-links"><a href="{{ "/assets/billiards/rational-no-slip-billiards.pdf" | relative_url }}">PDF</a> &middot; <a href="https://hexagonmath.org/2612.08348">Hexagon</a></span></p>
        </li>
        <li class="game-paper-item extra-paper">
          <div class="game-paper-title"><a href="{{ "/assets/billiards/generalized-stadia-stability.pdf" | relative_url }}">When you reshape a stadium's circular caps into ellipses or smooth curves, when do stable islands shatter full chaos?</a></div>
          <p class="game-paper-summary">Classic circular-cap stadia are always chaotic, but reshaping the caps creates hidden pockets of stability. We proved exact rational stability boundaries for an infinite nested family of apex-to-apex orbits, strict positivity of the Birkhoff twist (proving non-ergodicity via Moser's theorem), a generalized Donnay threshold <em>a</em><sub>crit</sub>(<em>p</em>) = 2/&radic;<em>p</em>, and that any <em>C</em><sup>2</sup>-smooth cap collapses the ergodic window completely. <span class="game-paper-inline-links"><a href="{{ "/assets/billiards/generalized-stadia-stability.pdf" | relative_url }}">PDF</a> &middot; <a href="https://hexagonmath.org/2612.10636">Hexagon</a></span></p>
        </li>
        <li class="game-paper-item extra-paper">
          <div class="game-paper-title"><a href="{{ "/assets/billiards/grid-polygon-billiards.pdf" | relative_url }}">How many closed 45&deg; billiard loops can live inside a grid polygon with arbitrarily many holes?</a></div>
          <p class="game-paper-summary">Grid polygons with holes define higher-genus translation surfaces for 45&deg; billiard beams. We proved exact all-genera loop-count and parity theorems settling open conjectures on grid-polygon billiards. <span class="game-paper-inline-links"><a href="{{ "/assets/billiards/grid-polygon-billiards.pdf" | relative_url }}">PDF</a> &middot; <a href="https://hexagonmath.org/2612.06819">Hexagon</a></span></p>
        </li>
        <li class="game-paper-item extra-paper">
          <div class="game-paper-title"><a href="{{ "/assets/billiards/smooth-quartic-ovals.pdf" | relative_url }}">Can a completely smooth, strictly convex oval sustain a macroscopic chaotic engine alongside stable islands?</a></div>
          <p class="game-paper-summary">On the real-analytic quartic oval <em>x</em><sup>2</sup> + <em>y</em><sup>2</sup> + <em>&gamma;x</em><sup>2</sup><em>y</em><sup>2</sup> = 1, we proved exact strict convexity iff <em>&gamma;</em> &isin; (&minus;1, 3), simultaneous hyperbolicity of both axis orbits, an <em>&alpha;</em><sup>&minus;1</sup> Birkhoff-twist blow-up on smoothed stadia, and a zero-square-root certification of four polar caps on <em>E</em><sub>2</sub>(1) forming a complete <em>K</em><sub>4</sub> Wojtkowski defocusing engine (2.60% Liouville measure) coexisting with Lazutkin caustics and stable diagonal islands. <span class="game-paper-inline-links"><a href="{{ "/assets/billiards/smooth-quartic-ovals.pdf" | relative_url }}">PDF</a> &middot; <a href="https://hexagonmath.org/2612.10645">Hexagon</a></span></p>
        </li>
      </ul>
      <button type="button" class="papers-more-btn" data-more-label="Show 5 more papers" data-less-label="Show fewer">Show 5 more papers</button>
    </div>
  </article>

  <!-- Steiner Tree Simulator -->
  <article class="game-card">
    <a class="game-thumb" href="{{ "/labs/steiner-tree/" | relative_url }}" aria-label="Launch Steiner Tree Simulator">
      <svg viewBox="0 0 134 102" aria-hidden="true">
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
      <h3><a href="{{ "/labs/steiner-tree/" | relative_url }}">Steiner Tree Simulator</a></h3>
      <p>Interactive 2D and rotatable 3D Euclidean (<em>L</em><sub>2</sub>) and Rectilinear (<em>L</em><sub>1</sub>) Steiner minimum tree lab with live 120&deg; Fermat&ndash;Torricelli junctions, Hanan-grid networks, and MST ratio readouts.</p>
      <div class="game-play-row">
        <a class="game-play-btn" href="{{ "/labs/steiner-tree/" | relative_url }}">Launch Steiner Lab &rarr;</a>
      </div>
      <div class="game-resources">
        <div><a href="https://github.com/AshishBora/steiner-tree-lean">Lean 4 Formalization</a></div>
      </div>
    </div>
    <div class="game-papers">
      <ul class="game-papers-list">
        <li class="game-paper-item">
          <div class="game-paper-title"><a href="{{ "/assets/steiner-tree/bcr-quasibipartization.pdf" | relative_url }}">How sharply can we beat the general Bidirected Cut Relaxation integrality gap beyond quasi-bipartite Steiner trees?</a></div>
          <p class="game-paper-summary">Proving unconditional cut-preserving local eliminations on arbitrary finite graphs, we established exact BCR quasibipartization factors of 4/3 for Steiner-matching graphs (integrality gap &le; 73/45 &approx; 1.6222) and (5 + 4&radic;2)/7 &approx; 1.5224 for arbitrary-degree Steiner star forests (unbounded Steiner component size, integrality gap &le; 1.8523 &lt; 1.898), alongside tight integral thresholds 6/5 and 4/3 and recursive height-<em>H</em> forest bounds. <span class="game-paper-inline-links"><a href="{{ "/assets/steiner-tree/bcr-quasibipartization.pdf" | relative_url }}">PDF</a></span></p>
        </li>
        <li class="game-paper-item">
          <div class="game-paper-title"><a href="{{ "/assets/steiner-tree/steiner-3d-euclidean.pdf" | relative_url }}">How much shorter can a 3D network get by adding junctions&mdash;and is the tetrahedral "sausage" unbeatable?</a></div>
          <p class="game-paper-summary">The 3D Euclidean Steiner ratio remains open in [0.670, 0.784]. Using a trigonometry-free integer helix recurrence, we proved the exact Boerdijk&ndash;Coxeter 3-sausage upper bound (3&radic;3+&radic;7)/10 &approx; 0.78419, verified it is the unique minimizer across 1.5M 3D helices, and tightened the 4-point lower bound. <span class="game-paper-inline-links"><a href="{{ "/assets/steiner-tree/steiner-3d-euclidean.pdf" | relative_url }}">PDF</a> &middot; <a href="https://hexagonmath.org/2612.08715">Hexagon</a></span></p>
        </li>
        <li class="game-paper-item extra-paper">
          <div class="game-paper-title"><a href="{{ "/assets/steiner-tree/necessary-steiner-points-grid.pdf" | relative_url }}">How many junction points can you be forced to use on an <em>M</em> &times; <em>M</em> integer grid?</a></div>
          <p class="game-paper-summary">Every optimal Manhattan tree on <em>n</em> terminals uses at most <em>n</em>&minus;2 Steiner points, but how many can be strictly unavoidable on a bounded grid? We proved universal <em>d</em>-dimensional parity-deficit bounds, exact values <em>S</em>(2,2)=0 and <em>S</em>(3,2)=2, and a star-comb construction forcing at least <em>M</em>&sup2;/6 &minus; <em>O</em>(<em>M</em>) unavoidable Steiner points. <span class="game-paper-inline-links"><a href="{{ "/assets/steiner-tree/necessary-steiner-points-grid.pdf" | relative_url }}">PDF</a> &middot; <a href="https://hexagonmath.org/2612.08840">Hexagon</a></span></p>
        </li>
        <li class="game-paper-item extra-paper">
          <div class="game-paper-title"><a href="{{ "/assets/steiner-tree/steiner-3d-rectilinear.pdf" | relative_url }}">In 3D and higher-dimensional Manhattan routing, when does the exact Steiner ratio lock to <em>n</em>/(2<em>n</em>&minus;2)?</a></div>
          <p class="game-paper-summary">Under <em>L</em><sub>1</sub> distance, Graham &amp; Hwang's 50-year-old conjecture predicts ratio <em>d</em>/(2<em>d</em>&minus;1) in <em>d</em> dimensions (3/5 in 3D). We formalized the <em>d</em>-dimensional Hanan Grid core and proved the exact fixed-terminal ratio <em>n</em>/(2<em>n</em>&minus;2) for all 2 &le; <em>n</em> &le; 2<em>d</em>. <span class="game-paper-inline-links"><a href="{{ "/assets/steiner-tree/steiner-3d-rectilinear.pdf" | relative_url }}">PDF</a> &middot; <a href="https://hexagonmath.org/2612.08716">Hexagon</a></span></p>
        </li>
        <li class="game-paper-item extra-paper">
          <div class="game-paper-title"><a href="{{ "/assets/steiner-tree/tightspan-gromov-steiner.pdf" | relative_url }}">Does a metric space's Gromov curvature control how much Steiner points can shorten a tree?</a></div>
          <p class="game-paper-summary">Building on Dress&ndash;Isbell tight spans and Ivanov&ndash;Tuzhilin's 4-point minimal filling formula (<em>S</em><sub>1</sub>+<em>S</em><sub>2</sub>)/2 + &delta;, we proved the doubly sharp Gromov-hyperbolicity surplus bound SMT<sub>ext</sub>/MST &ge; 2/3 + &delta;/MST&mdash;tight at both &delta;=0 (<em>K</em><sub>4</sub>, 2/3) and &delta;&gt;0 (unit 4-cycle <em>C</em><sub>4</sub>, proving no metric extension can shorten <em>C</em><sub>4</sub>). <span class="game-paper-inline-links"><a href="{{ "/assets/steiner-tree/tightspan-gromov-steiner.pdf" | relative_url }}">PDF</a> &middot; <a href="https://hexagonmath.org/2612.11053" target="_blank" rel="noopener">Hexagon</a></span></p>
        </li>
      </ul>
      <button type="button" class="papers-more-btn" data-more-label="Show 3 more papers" data-less-label="Show fewer">Show 3 more papers</button>
    </div>
  </article>

  <!-- Lights Out Lab -->
  <article class="game-card">
    <a class="game-thumb" href="{{ "/labs/lights-out/" | relative_url }}" aria-label="Launch Lights Out Lab">
      <svg viewBox="0 0 134 102" aria-hidden="true">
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
      <h3><a href="{{ "/labs/lights-out/" | relative_url }}">Lights Out Lab</a></h3>
      <p>Multi-variant Lights Out simulator with exact <strong>F</strong><sub>2</sub>, <strong>Z</strong><sub>3</sub>, and <strong>Z</strong><sub>4</sub> (Smith Normal Form) solvers, interactive Quiet Patterns (ker <em>A</em>) basis visualizer, Lit-Only &sigma;<sup>+</sup>-game BFS solver, Torus &amp; Hex topologies, and custom wall carving.</p>
      <div class="game-play-row">
        <a class="game-play-btn" href="{{ "/labs/lights-out/" | relative_url }}">Launch Lights Out Lab &rarr;</a>
      </div>
      <div class="game-resources">
        <div><a href="https://github.com/AshishBora/lights-out-lean">Lean 4 Formalization</a></div>
      </div>
    </div>
    <div class="game-papers">
      <ul class="game-papers-list">
        <li class="game-paper-item">
          <div class="game-paper-title"><a href="{{ "/assets/lights-out/cods-cycle-complements.pdf" | relative_url }}">When can Lights Out on the complement of a cycle power be solved by a single connected cluster of moves&mdash;and why is (24, 9) the sole sporadic exception?</a></div>
          <p class="game-paper-summary">Completely settling Caro&ndash;Klostermeyer&ndash;Yuster's (2005) open problems on complements of cycle powers <em>C<sub>n</sub><sup>k</sup></em>, we proved an exact biconditional classification for all <em>k</em> &ge; 1, <em>n</em> &ge; 2<em>k</em> + 3: a connected odd dominating set exists iff (<em>n</em>, <em>k</em>) lies outside two sharp infinite lines where 8 | <em>n</em> and <em>n</em> &minus; 2<em>k</em> &isin; {4, 6}&mdash;except for the unique sporadic 24-vertex graph <em>n</em> = 24, <em>k</em> = 9 where a 3-divisibility resonance bridges the antipodal islands&mdash;alongside universal 2-adic nullity lower bounds. <span class="game-paper-inline-links"><a href="{{ "/assets/lights-out/cods-cycle-complements.pdf" | relative_url }}">PDF</a> &middot; <a href="https://hexagonmath.org/2701.00615">Hexagon</a></span></p>
        </li>
        <li class="game-paper-item">
          <div class="game-paper-title"><a href="{{ "/assets/lights-out/quantum-bockstein-sandpile.pdf" | relative_url }}">How do Lights Out "quiet patterns" connect quantum graph states, Bockstein linking forms, and Abelian sandpiles?</a></div>
          <p class="game-paper-summary">An <strong>F</strong><sub>2</sub> Lights Out quiet pattern corresponds exactly to a pure-<em>Y</em> stabilizer (&plusmn;<em>Y</em><sup>&otimes;<em>S</em></sup>) of a quantum graph state, whose Pauli sign equals the diagonal of the Bockstein linking form <em>B</em><sub><em>G</em></sub>. Quiet patterns lift to <strong>Z</strong>/4<strong>Z</strong> iff they lie in rad(<em>B</em><sub><em>G</em></sub>)&mdash;with a sharp 7-vertex hyperbolic-plane separation <em>H</em><sub>7</sub>&mdash;while on <em>d</em>-regular graphs with <em>k</em>|(<em>d</em>+1), chip-firing Laplacians identify directly with Lights Out. <span class="game-paper-inline-links"><a href="{{ "/assets/lights-out/quantum-bockstein-sandpile.pdf" | relative_url }}">PDF</a> &middot; <a href="https://hexagonmath.org/2612.11061">Hexagon</a></span></p>
        </li>
        <li class="game-paper-item extra-paper">
          <div class="game-paper-title"><a href="{{ "/assets/lights-out/modular-sutner-obstructions.pdf" | relative_url }}">Classic on/off Lights Out is always solvable from All-On&mdash;what is the smallest board that breaks with <em>k</em> &ge; 3 colors?</a></div>
          <p class="game-paper-summary">Sutner's 1989 theorem guarantees every 2-state graph is solvable from All-On, but modular (mod <em>k</em>) boards can fail. Checking all 1,096 graphs on <em>n</em> &le; 5 in Lean 4's kernel, we proved the smallest unsolvable graph has 4 vertices when 3|<em>k</em> (<em>C</em><sub>4</sub>), 5 when 3&#8740;<em>k</em> and 5|<em>k</em> (<em>K</em><sub>2,3</sub>), and 6 otherwise&mdash;witnessed by a single 6-vertex tree <em>S</em><sub>2,2</sub> that fails for every <em>k</em> &ge; 3 simultaneously. <span class="game-paper-inline-links"><a href="{{ "/assets/lights-out/modular-sutner-obstructions.pdf" | relative_url }}">PDF</a> &middot; <a href="https://hexagonmath.org/2612.08886">Hexagon</a></span></p>
        </li>
      </ul>
      <button type="button" class="papers-more-btn" data-more-label="Show 1 more paper" data-less-label="Show fewer">Show 1 more paper</button>
    </div>
  </article>

  <!-- Stendhal: Greedy Spiral Leapers -->
  <article class="game-card">
    <a class="game-thumb" href="{{ "/labs/stendhal/" | relative_url }}" aria-label="Launch Stendhal Spiral Explorer">
      <svg viewBox="0 0 134 102" aria-hidden="true">
        <rect x="6" y="6" width="122" height="90" rx="10" fill="#0f172a"/>
        <path d="M 67 51 L 79 51 L 79 39 L 55 39 L 55 63 L 91 63 L 91 27 L 43 27 L 43 75 L 103 75" fill="none" stroke="#334155" stroke-width="2" stroke-linecap="round"/>
        <circle cx="67" cy="51" r="4.5" fill="#f8fafc"/>
        <circle cx="79" cy="39" r="4.5" fill="#ef4444"/>
        <circle cx="55" cy="39" r="4.5" fill="#ef4444"/>
        <circle cx="55" cy="63" r="4.5" fill="#f8fafc"/>
        <circle cx="91" cy="63" r="4.5" fill="#f8fafc"/>
        <circle cx="91" cy="27" r="4.5" fill="#ef4444"/>
        <circle cx="43" cy="27" r="4.5" fill="#ef4444"/>
        <circle cx="43" cy="75" r="4.5" fill="#f8fafc"/>
        <circle cx="103" cy="75" r="4.5" fill="#f8fafc"/>
      </svg>
    </a>
    <div class="game-main">
      <h3><a href="{{ "/labs/stendhal/" | relative_url }}">Stendhal: Greedy Spiral Leapers</a></h3>
      <p>Fast interactive explorer for greedy chess-piece placement on the infinite square spiral (OEIS A308885 &amp; A392177). Explore 1&ndash;8 players, 11 named and custom (<em>a</em>,<em>b</em>)-leapers, directed enmity graphs, and emergent half-plane phase separation across 200,000+ cells.</p>
      <div class="game-play-row">
        <a class="game-play-btn" href="{{ "/labs/stendhal/" | relative_url }}">Launch Stendhal Lab &rarr;</a>
      </div>
      <div class="game-resources">
        <div><a href="https://github.com/AshishBora/stendhal-lean">Lean 4 Formalization</a></div>
      </div>
    </div>
    <div class="game-papers">
      <ul class="game-papers-list">
        <li class="game-paper-item">
          <div class="game-paper-title"><a href="{{ "/assets/stendhal/a308884-five-color.pdf" | relative_url }}">Do all five colors of Sloane's greedy knight spiral (OEIS A308884) crystallize&mdash;and does color 4 vanish or survive forever?</a></div>
          <p class="game-paper-summary">Unconditionally resolving all five color classes of OEIS A308884 on &#x2124;&sup2;, we proved exact radial period-6 crystallization across all 8 octants (shell &ge; 29), exact asymptotic color frequencies (1/3, 1/3, 2/9, 1/9, 0), and that color 4 has density zero yet occurs infinitely often along exactly 7 period-6 axis-seam rays (shell &ge; 18), collapsing membership evaluation to <em>O</em>(1). <span class="game-paper-inline-links"><a href="{{ "/assets/stendhal/a308884-five-color.pdf" | relative_url }}">PDF</a> &middot; <a href="https://hexagonmath.org/2701.01617">Hexagon</a></span></p>
        </li>
        <li class="game-paper-item">
          <div class="game-paper-title"><a href="{{ "/assets/stendhal/seeds-rectangular-hex.pdf" | relative_url }}">Can placing a single knight unjam the entire infinite plane from density 1/3 to 1/2&mdash;and why is rectangular bar <em>n</em> = 2 uniquely anomalous?</a></div>
          <p class="game-paper-summary">We proved three zero-defect phase transitions for greedy spiral knights: (i) pre-placing ONE knight at (&minus;1,&minus;1) (or (2,&minus;1), (&minus;1,2)) destroys the jamming nucleus of A308885 and unjams all of &#x2124;&sup2; to exact checkerboard density 1/2; (ii) across all rectangular spirals <em>R<sub>n</sub></em> starting with bar 1,&hellip;,<em>n</em>, every <em>n</em> &ge; 3 collapses to <em>y</em> &equiv; 0 (mod 3) (density 1/3), while <em>n</em> = 2 is the unique anomaly splitting the plane into checkerboard and crystal halves (exact density 5/12); and (iii) the hexagonal Glinski knight locks into a period-5 rosette crystal of exact density 7/25 &lt; 1/3. <span class="game-paper-inline-links"><a href="{{ "/assets/stendhal/seeds-rectangular-hex.pdf" | relative_url }}">PDF</a> &middot; <a href="https://hexagonmath.org/2701.01616">Hexagon</a></span></p>
        </li>
        <li class="game-paper-item extra-paper">
          <div class="game-paper-title"><a href="{{ "/assets/stendhal/rule110-universality.pdf" | relative_url }}">Can greedy spiral chess-piece placement simulate Rule 110 and perform universal computation?</a></div>
          <p class="game-paper-summary">Constructing a 4-species radius-2 symmetric embedding of Rule 110 (and a 10-species symmetric embedding of all 256 1D elementary cellular automata) directly on the canonical square spiral and Cantor antidiagonal orderings, we proved Turing universality, undecidability of crystallization and asymptotic occupancy, and P-completeness of greedy spiral placement. <span class="game-paper-inline-links"><a href="{{ "/assets/stendhal/rule110-universality.pdf" | relative_url }}">PDF</a> &middot; <a href="https://hexagonmath.org/2701.01618">Hexagon</a></span></p>
        </li>
        <li class="game-paper-item extra-paper">
          <div class="game-paper-title"><a href="{{ "/assets/stendhal/spiral-leapers-crystal.pdf" | relative_url }}">Does the greedy knight spiral (OEIS A308885) stay regular forever, or eventually break into chaos?</a></div>
          <p class="game-paper-summary">Settling N. J. A. Sloane's Feb 2026 open question unconditionally on all of &#x2124;&sup2;, we proved that A308885 locks at shell <em>k</em> = 7 into an exact 4-quadrant 6&times;6 crystal with period-6 axis seams, box count <em>C</em>(6<em>m</em>) = 48<em>m</em>&sup2; + 5<em>m</em>, and exact jamming density 1/3 (strictly below the bipartite 1/2 density of all orthogonal and diagonal leapers). <span class="game-paper-inline-links"><a href="{{ "/assets/stendhal/spiral-leapers-crystal.pdf" | relative_url }}">PDF</a> &middot; <a href="https://hexagonmath.org/2612.11087" target="_blank" rel="noopener">Hexagon</a></span></p>
        </li>
        <li class="game-paper-item extra-paper">
          <div class="game-paper-title"><a href="{{ "/assets/stendhal/first-quadrant-self-healing.pdf" | relative_url }}">Why do greedy knights jam at density 1/3 on the full plane, yet magically self-heal to 1/2 in the first quadrant?</a></div>
          <p class="game-paper-summary">Unconditionally resolving Sloane's Feb 2026 sequence OEIS A392181 on the first-quadrant boustrophedon spiral, we proved it differs from the optimal checkerboard (<em>x</em>+<em>y</em>) mod 2 = 0 at exactly 20 coordinates (all inside [0,7]&times;[0,9]) and coincides identically for every max(<em>x</em>,<em>y</em>) &ge; 10&mdash;yielding exact density 1/2 and a sharp geometry-induced jamming transition from 1/3 to 1/2. <span class="game-paper-inline-links"><a href="{{ "/assets/stendhal/first-quadrant-self-healing.pdf" | relative_url }}">PDF</a> &middot; <a href="https://hexagonmath.org/2612.11109">Hexagon</a></span></p>
        </li>
        <li class="game-paper-item extra-paper">
          <div class="game-paper-title"><a href="{{ "/assets/stendhal/trapped-leapers-spiral.pdf" | relative_url }}">Which greedy spiral leapers escape to infinity&mdash;and why does confining diagonal leapers to the first quadrant trap them in 6 or 8 steps?</a></div>
          <p class="game-paper-summary">We proved universal dilation invariance on &#x2124;&sup2; (every scaled knight (2<em>c</em>,<em>c</em>) traps at step 2015), infinite escape for all orthogonal (<em>a</em>,0) leapers, and a sharp geometry-induced transition where every diagonal (<em>a</em>,<em>a</em>)-leaper escapes along an &#x2113;<sub>1</sub>-diamond spiral on &#x2124;&sup2; yet traps in 6 or 8 steps on &#x2115;&sup2;&mdash;alongside the first pure-kernel Lean 4 certification of Karssen's Trapped Knight (OEIS A316667, square 2084). <span class="game-paper-inline-links"><a href="{{ "/assets/stendhal/trapped-leapers-spiral.pdf" | relative_url }}">PDF</a> &middot; <a href="https://hexagonmath.org/2612.11227" target="_blank" rel="noopener">Hexagon</a></span></p>
        </li>
        <li class="game-paper-item extra-paper">
          <div class="game-paper-title"><a href="{{ "/assets/stendhal/tolerance-threshold-spiral.pdf" | relative_url }}">What happens when greedy spiral pieces tolerate up to <em>r</em> &minus; 1 attacks before rejecting a square?</a></div>
          <p class="game-paper-summary">Proving a universal backward-degree ceiling deg<sup>&minus;</sup><sub><em>L</em></sub>(<em>u</em>) &le; |<em>L</em>|/2 on both &#x2124;&sup2; and &#x2115;&sup2;, we established exact saturation at <em>r</em> &gt; |<em>L</em>|/2, showed that raising Vazir (1,0) to <em>r</em> = 2 gives zero density gain while nucleating a diagonal domain wall flipping the East quadrant's parity, and proved that first-quadrant knights at <em>r</em> = 2 self-heal after 14 defects into the opposite checkerboard from A392181. <span class="game-paper-inline-links"><a href="{{ "/assets/stendhal/tolerance-threshold-spiral.pdf" | relative_url }}">PDF</a> &middot; <a href="https://hexagonmath.org/2612.11256">Hexagon</a></span></p>
        </li>
        <li class="game-paper-item extra-paper">
          <div class="game-paper-title"><a href="{{ "/assets/stendhal/multiplayer-enmity-spiral.pdf" | relative_url }}">When multiple armies of chess pieces take turns on a spiral, when do they blur together, lock out half the board, or never halt?</a></div>
          <p class="game-paper-summary">Building the first general multi-player directed-enmity theory for Stendhal systems, we proved universal non-halting (<em>p</em>(<em>t</em>) &le; <em>t</em>(&Delta;+1)), exact even-parity decoupling (<em>p</em>(<em>t</em>) = <em>t</em>, explaining why even-parity leapers blur together with zero phase separation), exact <em>k</em>-player Vazir interlocking (<em>p</em>(<em>t</em>) = 2<em>t</em>, leaving all odd cells empty), and that any source player with zero enemies eliminates every empty square on &#x2124;&sup2;. <span class="game-paper-inline-links"><a href="{{ "/assets/stendhal/multiplayer-enmity-spiral.pdf" | relative_url }}">PDF</a> &middot; <a href="https://hexagonmath.org/2612.11102">Hexagon</a></span></p>
        </li>
      </ul>
      <button type="button" class="papers-more-btn" data-more-label="Show 6 more papers" data-less-label="Show fewer">Show 6 more papers</button>
    </div>
  </article>

  <!-- N-Body & Shape Space Simulator -->
  <article class="game-card">
    <a class="game-thumb" href="{{ "/labs/n-body/" | relative_url }}" aria-label="Launch N-Body & Shape Space Simulator">
      <svg viewBox="0 0 134 102" aria-hidden="true">
        <rect x="6" y="6" width="122" height="90" rx="10" fill="#0f172a"/>
        <path d="M 67 51 C 48 22, 22 24, 22 51 C 22 78, 48 80, 67 51 C 86 22, 112 24, 112 51 C 112 78, 86 80, 67 51 Z" fill="none" stroke="#38bdf8" stroke-width="2.2" stroke-opacity="0.85"/>
        <circle cx="24" cy="46" r="5.5" fill="#f43f5e"/>
        <circle cx="110" cy="56" r="5.5" fill="#22c55e"/>
        <circle cx="67" cy="51" r="5.5" fill="#fbbf24"/>
      </svg>
    </a>
    <div class="game-main">
      <h3><a href="{{ "/labs/n-body/" | relative_url }}">N-Body &amp; Shape Space Simulator</a></h3>
      <p>Interactive 2D/3D <em>N</em>-body laboratory featuring a live Montgomery Shape Sphere, syzygy word ticker, Newtonian &amp; 1/<em>r</em><sup>&alpha;</sup> potentials (including Roberts's &alpha; = 2 Saari counterexample), logarithmic point vortices, curved <em>S</em>&sup2; gravity, and the Agekyan&ndash;Anosova free-fall map.</p>
      <div class="game-play-row">
        <a class="game-play-btn" href="{{ "/labs/n-body/" | relative_url }}">Launch N-Body Lab &rarr;</a>
      </div>
      <div class="game-resources">
        <div><a href="https://github.com/AshishBora/n-body-lean">Lean 4 Formalization</a></div>
      </div>
    </div>
    <div class="game-papers">
      <ul class="game-papers-list">
        <li class="game-paper-item">
          <div class="game-paper-title"><a href="{{ "/assets/n-body/nbody-powerlaw-general-nbody.pdf" | relative_url }}">For arbitrary <em>N</em> &ge; 4 bodies in any dimension <em>d</em> &ge; 2, when do power-law forces 1/<em>r</em><sup>&alpha;</sup> guarantee polynomial volume decay and global completeness?</a></div>
          <p class="game-paper-summary">Unconditionally extending OpenAI's Dec 29, 2026 completeness program to arbitrary <em>N</em> &ge; 4 bodies (including all <em>N</em> &ge; 6 where Newtonian &alpha; = 1 exhibits positive-volume explosions) and arbitrary <em>d</em> &ge; 2, we proved polynomial high-speed volume decay &nu;(<em>E<sub>W</sub></em>) &le; <em>C W</em><sup>&minus;&theta;<sub><em>N,d</em></sub>(&alpha;)</sup>, <em>L<sup>p</sup></em> speed integrability, and almost-everywhere completeness on (0, &alpha;<sub>dbl</sub>(<em>N</em>, <em>d</em>)) (&alpha;<sub>dbl</sub>(<em>N</em>,2) = 6/(4<em>N</em>&minus;11), &alpha;<sub>dbl</sub>(<em>N</em>,3) = 10/(6<em>N</em>&minus;19), and (4<em>d</em>&minus;2)/(2<em>dN</em>&minus;4<em>d</em>&minus;1) on energy shells), plus a planar 5-body refinement pushing past 2/3 to the exact cubic threshold &alpha;<sub>2D</sub><sup>&star;</sup> &approx; 0.6994. <span class="game-paper-inline-links"><a href="{{ "/assets/n-body/nbody-powerlaw-general-nbody.pdf" | relative_url }}">PDF</a> &middot; <a href="https://hexagonmath.org/2701.01619">Hexagon</a></span></p>
        </li>
        <li class="game-paper-item">
          <div class="game-paper-title"><a href="{{ "/assets/n-body/nbody-powerlaw-five-body.pdf" | relative_url }}">Can five bodies in 3D avoid noncollision explosions even when gravity is steeper than Newton's 1/<em>r</em>&sup2; law?</a></div>
          <p class="game-paper-summary">Unconditionally extending OpenAI's computer-free spatial five-body speed-estimate and completeness theorem to the actual continuous 1/<em>r</em><sup>&alpha;</sup> ODE with zero scaling ansatzes, we proved quantitative polynomial high-speed volume decay &nu;(<em>E<sub>W</sub></em>) &le; <em>C W</em><sup>&minus;<em>c</em></sup> and almost-everywhere two-sided global completeness across all &alpha; &in; (0, &alpha;<sub>&star;</sub>)&mdash;extending strictly into a super-Newtonian window up to the exact cubic threshold &alpha;<sub>&star;</sub> &approx; 1.016928 (unique real root of 24&alpha;&sup3; &minus; 9&alpha;&sup2; + 4&alpha; &minus; 20 = 0) and recovering OpenAI's exact &theta;<sub>5</sub>(1) = 10/377 at &alpha; = 1. <span class="game-paper-inline-links"><a href="{{ "/assets/n-body/nbody-powerlaw-five-body.pdf" | relative_url }}">PDF</a> &middot; <a href="https://hexagonmath.org/2701.00617">Hexagon</a></span></p>
        </li>
        <li class="game-paper-item extra-paper">
          <div class="game-paper-title"><a href="{{ "/assets/n-body/nbody-powerlaw-planar-superhyp.pdf" | relative_url }}">Across which planar power-law forces 1/<em>r</em><sup>&alpha;</sup> is four-body superhyperbolic escape excluded with zero phase volume?</a></div>
          <p class="game-paper-summary">Generalizing OpenAI's planar four-body isolated-triple delay integrability via the exact Bohlin&ndash;Levi-Civita polynomial regularization <em>Q</em> = <em>s<sup>k</sup></em>, we proved zero-volume planar four-body superhyperbolic escape on every regular joint (<em>H</em>, <em>J</em>) level across the entire infinite McGehee regularizable family &alpha;<sub><em>k</em></sub> = 2 &minus; 2/<em>k</em> (<em>k</em> &ge; 2, accumulating at &alpha; = 2) with checkpoint flux <em>O</em>(<em>K</em><sup>&minus;4/(<em>k</em>&minus;1)</sup>) and delay tails &nu;(<em>T<sub>b</sub></em> &gt; <em>t</em>) &le; <em>C t</em><sup>&minus;2(<em>k</em>&minus;1)/(2<em>k</em>&minus;1)</sup>, while proving uniform bounded-gap switch flux across all &alpha; &in; [1, 2). <span class="game-paper-inline-links"><a href="{{ "/assets/n-body/nbody-powerlaw-planar-superhyp.pdf" | relative_url }}">PDF</a></span></p>
        </li>
        <li class="game-paper-item extra-paper">
          <div class="game-paper-title"><a href="{{ "/assets/n-body/nbody-powerlaw-ode.pdf" | relative_url }}">For which power-law forces 1/<em>r</em><sup>&alpha;</sup> do almost all four-body orbits stay globally complete without noncollision blowups?</a></div>
          <p class="game-paper-summary">Unconditionally extending OpenAI's Dec 29, 2026 computer-free four-body completeness theorem (&alpha; = 1: <em>W</em><sup>&minus;1/7</sup> in 2D, <em>W</em><sup>&minus;1/2</sup> in 3D) to the actual continuous 1/<em>r</em><sup>&alpha;</sup> ODE with zero scaling ansatzes, we proved quantitative high-speed volume decay &nu;(<em>E<sub>W</sub></em>) &le; <em>C W</em><sup>&minus;&theta;<sub><em>d</em></sub>(&alpha;)</sup> for all &alpha; &in; (0, 6/5) in 2D (&theta;<sub>2</sub>(&alpha;) = (2&minus;&alpha;)(6&minus;5&alpha;)/(&alpha;(6+&alpha;))) and all &alpha; &in; (0, 4/3) in 3D (&theta;<sub>3</sub>(&alpha;) = (2&minus;&alpha;)(4&minus;3&alpha;)/(2&alpha;))&mdash;yielding almost-everywhere completeness and finite <em>L<sup>p</sup></em> speed moments on every regular (<em>H</em>, <em>J</em>) level&mdash;while the exact Lagrange&ndash;Jacobi identity forbids noncollision blowups and superhyperbolic escape everywhere for all &alpha; &ge; 2 and all <em>N</em> &ge; 2. <span class="game-paper-inline-links"><a href="{{ "/assets/n-body/nbody-powerlaw-ode.pdf" | relative_url }}">PDF</a> &middot; <a href="https://hexagonmath.org/2701.00560">Hexagon</a></span></p>
        </li>
        <li class="game-paper-item extra-paper">
          <div class="game-paper-title"><a href="{{ "/assets/n-body/nbody-powerlaw-superhyp.pdf" | relative_url }}">For which power-law forces 1/<em>r</em><sup>&alpha;</sup> do almost all spatial four-body orbits settle into finite asymptotic velocities without superhyperbolic escape?</a></div>
          <p class="game-paper-summary">Unconditionally generalizing OpenAI's Dec 29, 2026 spatial four-body superhyperbolic exclusion (Theorem 17.1) to the actual continuous 1/<em>r</em><sup>&alpha;</sup> ODE with zero scaling ansatzes, we proved zero-volume superhyperbolic escape across all &alpha; &in; (3/4, 2) via explicit dyadic middle-section flux bounds <em>R</em><sub>0</sub><sup>&minus;(4&alpha;&minus;3)</sup><em>V</em><sup>&minus;(3+4/&alpha;)</sup> on (3/4, 1) and <em>R</em><sub>0</sub><sup>&minus;1</sup><em>V</em><sup>&minus;(12/&alpha;&minus;5)</sup> on [1, 2), and combined with our completeness theorem to establish almost-everywhere two-sided global normal asymptotics <em>q<sub>i</sub></em>(<em>t</em>) = <em>t v<sub>i</sub></em><sup>&plusmn;</sup> + <em>O</em>(|<em>t</em>|<sup>2/(2+&alpha;)</sup>) across the open interval &alpha; &in; (3/4, 4/3) strictly bracketing Newtonian gravity. <span class="game-paper-inline-links"><a href="{{ "/assets/n-body/nbody-powerlaw-superhyp.pdf" | relative_url }}">PDF</a> &middot; <a href="https://hexagonmath.org/2701.00577">Hexagon</a></span></p>
        </li>
        <li class="game-paper-item extra-paper">
          <div class="game-paper-title"><a href="{{ "/assets/n-body/nbody-monograph-c-flux.pdf" | relative_url }}">What scaling exponents and critical logarithmic powers govern power-law <em>N</em>-body transfer cascades?</a></div>
          <p class="game-paper-summary">Consolidating our flux-scaling and boundary-exponent calculations, we proved an <em>N</em>-invariant action&ndash;flux gap <em>f</em> &minus; <em>k<sub>d</sub></em> = 3<em>d</em> &minus; 2 and critical explosion homogeneity &alpha;<sub>expl</sub>(<em>N</em>, <em>d</em>) = 2(3<em>d</em> &minus; 2)/(<em>f</em> + <em>k<sub>d</sub></em>) (placing Newtonian &alpha; = 1 precisely on the planar 5-body boundary), exact model-series boundary log-powers <em>s</em><sub>crit</sub> = 1/5 (3D 5-body), 1 (3D 6-body), and 1/2 (2D 5-body), conditional empty-interior lemmas, and a scalar exponent-inequality dichotomy for <em>k</em> &gt; 0. <span class="game-paper-inline-links"><a href="{{ "/assets/n-body/nbody-monograph-c-flux.pdf" | relative_url }}">PDF</a> &middot; <a href="https://hexagonmath.org/2701.00586">Hexagon</a></span></p>
        </li>
        <li class="game-paper-item extra-paper">
          <div class="game-paper-title"><a href="{{ "/assets/n-body/nbody-monograph-b-equilibria.pdf" | relative_url }}">Which four-body shapes spin rigidly under gravity or fluid vortices&mdash;and why is every equal-opposite-mass convex rhombus unique across all power laws?</a></div>
          <p class="game-paper-summary">Unifying inverse realizability and uniqueness via the Dziobek algebraic sign-coherence identity (<em>T</em><sub>4</sub><em>T</em><sub>3</sub> = <em>w</em><sub>12</sub>&sup2;<em>C</em>&sup2;), we proved that every non-degenerate Dziobek-compatible 4-point shape is realizable by signed fluid vortices (uniquely up to scale for fixed edge weights), whereas positive gravitational masses obey a force-law-invariant rhombus window 1/3 &lt; <em>y</em>&sup2;/<em>x</em>&sup2; &lt; 3, and proved pure-order (zero-calculus) strict monotonicity establishing global uniqueness of convex rhombus central configurations with equal opposite masses for every mass ratio and every &alpha; &ge; 0. <span class="game-paper-inline-links"><a href="{{ "/assets/n-body/nbody-monograph-b-equilibria.pdf" | relative_url }}">PDF</a> &middot; <a href="https://hexagonmath.org/2701.00585">Hexagon</a></span></p>
        </li>
        <li class="game-paper-item extra-paper">
          <div class="game-paper-title"><a href="{{ "/assets/n-body/nbody-monograph-a-complexity.pdf" | relative_url }}">Which algebraic shear identities, bit-budgets, and toy symplectic-analytic barriers govern three-body computation?</a></div>
          <p class="game-paper-summary">Consolidating our algebraic scattering-template and computation-barrier theorems, we proved the reciprocal parabolic-shear identity (1/<em>u</em><sub>1</sub> + 1/<em>u</em><sub>2</sub> = 1 for <em>u</em><sub>1</sub>, <em>u</em><sub>2</sub> &gt; 0), an arithmetic rationality obstruction (reduced numerator &ge; 27) and Sanov <em>F</em><sub>2</sub> barrier at <em>c</em> &ge; 2, discrete stability bit-budget and sensitivity bounds, branchwise area-preserving 4D Minsky encodings (injective iff reversible), and five sharp obstructions to initial-perturbation-robust Newtonian computation. <span class="game-paper-inline-links"><a href="{{ "/assets/n-body/nbody-monograph-a-complexity.pdf" | relative_url }}">PDF</a></span></p>
        </li>
      </ul>
      <button type="button" class="papers-more-btn" data-more-label="Show 6 more papers" data-less-label="Show fewer">Show 6 more papers</button>
    </div>
  </article>

  <!-- Counting Monotonic Subsequences in a Data Stream -->
  <article class="game-card">
    <div class="game-thumb">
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
    <div class="game-main">
      <h3>Counting Monotonic Subsequences</h3>
      <p>Space complexity, permutation-pattern barriers, and RSK supersaturation thresholds for counting <em>k</em>-length decreasing subsequences in a data stream.</p>
      <div class="game-resources">
        <div><a href="{{ "/assets/projects/cc/report.pdf" | relative_url }}">2017 Report (Patched PDF)</a></div>
        <div><a href="https://github.com/AshishBora/monotonic-subsequences-lean">Lean 4 Formalization</a></div>
      </div>
    </div>
    <div class="game-papers">
      <ul class="game-papers-list">
        <li class="game-paper-item">
          <div class="game-paper-title"><a href="{{ "/assets/projects/cc/streaming_barriers_k3.pdf" | relative_url }}">Why is approximating 3-element decreasing patterns in a data stream fundamentally harder than counting 2-element inversions?</a></div>
          <p class="game-paper-summary">Sublinear approximation of 2-element inversions relies on the Diaconis&ndash;Graham inequality comparing inversions to Spearman's footrule. We proved no <em>o</em>(<em>n</em>) analogue exists for 3-decreasing subsequences&mdash;even relative to all 321-avoiding permutations&mdash;via an explicit family with <em>K</em><sub>3</sub> = 1 yet distance &ge; (<em>n</em>+1)/2, alongside an unconditional &Omega;((1/&epsilon;) log(&epsilon;<em>n</em>)) one-pass streaming lower bound. <span class="game-paper-inline-links"><a href="{{ "/assets/projects/cc/streaming_barriers_k3.pdf" | relative_url }}">PDF</a> &middot; <a href="https://hexagonmath.org/2612.08346">Hexagon</a></span></p>
        </li>
        <li class="game-paper-item">
          <div class="game-paper-title"><a href="{{ "/assets/projects/cc/k_chain_supersaturation_rsk.pdf" | relative_url }}">How many <em>k</em>-decreasing subsequences are forced once a permutation's RSK Young diagram crosses its tail threshold?</a></div>
          <p class="game-paper-summary">Connecting streaming pattern counting to Greene&ndash;Kleitman chain partitions, RSK tail mass <em>R</em><sub><em>k</em></sub> = <em>n</em> &minus; LIS<sub><em>k</em>&minus;1</sub>, and comparability-graph Tur&aacute;n supersaturation, we proved the exact closed-form minimum &Phi;(<em>n</em>,<em>k</em>,<em>L</em>) for all <em>k</em> &ge; 2, explicit block-balanced tightness, and a sharp phase transition at <em>r</em> = &lfloor;<em>n</em>/<em>k</em>&rfloor;. <span class="game-paper-inline-links"><a href="{{ "/assets/projects/cc/k_chain_supersaturation_rsk.pdf" | relative_url }}">PDF</a> &middot; <a href="https://hexagonmath.org/2612.11067">Hexagon</a></span></p>
        </li>
      </ul>
    </div>
  </article>

  <!-- Formalized ML & Inference Theory (AmbientGAN, CSGM, Edge Conductance) -->
  <article class="game-card">
    <div class="game-thumb">
      <svg viewBox="0 0 140 112" aria-hidden="true">
        <rect width="140" height="112" fill="#f8fafc"/>
        <circle cx="48" cy="52" r="24" fill="none" stroke="#2563eb" stroke-width="2" opacity="0.85"/>
        <line x1="18" y1="74" x2="78" y2="30" stroke="#e11d48" stroke-width="1.8" stroke-dasharray="4 2"/>
        <line x1="20" y1="34" x2="76" y2="70" stroke="#0d9488" stroke-width="1.8" stroke-dasharray="4 2"/>
        <circle cx="102" cy="34" r="5" fill="#2563eb"/>
        <circle cx="120" cy="54" r="5" fill="#0d9488"/>
        <circle cx="96" cy="72" r="5" fill="#e11d48"/>
        <line x1="102" y1="34" x2="120" y2="54" stroke="#64748b" stroke-width="1.5"/>
        <line x1="120" y1="54" x2="96" y2="72" stroke="#64748b" stroke-width="1.5"/>
        <line x1="96" y1="72" x2="102" y2="34" stroke="#64748b" stroke-width="1.5"/>
        <text x="70" y="100" font-size="8.5" font-weight="600" fill="#475569" text-anchor="middle">ML Theory &amp; Lean 4</text>
      </svg>
    </div>
    <div class="game-main">
      <h3>Formalized ML &amp; Inference Theory</h3>
      <p>Zero-dependency Lean 4 formalizations and theoretical extensions of our earlier papers on AmbientGAN, Compressed Sensing using Generative Models (CSGM), and MCMC Edge Conductance.</p>
      <div class="game-resources">
        <div><a href="https://github.com/AshishBora/ambient-gan/tree/master/lean">AmbientGAN Lean 4</a></div>
        <div><a href="https://github.com/AshishBora/csgm/tree/master/lean">CSGM Lean 4</a></div>
        <div><a href="https://github.com/AshishBora/edge-conductance-mcmc/tree/main/lean">Edge Conductance Lean 4</a></div>
      </div>
    </div>
    <div class="game-papers">
      <ul class="game-papers-list">
        <li class="game-paper-item">
          <div class="game-paper-title"><a href="{{ "/assets/ambientgan/identifiability_note.pdf" | relative_url }}">Can you uniquely recover an image distribution from random 1D Radon projections or lossy measurements?</a></div>
          <p class="game-paper-summary">Settling all five unproved AmbientGAN measurement models, we constructed a 3-line rank-1 vs. rank-3 Gaussian Radon counterexample showing 1-angle projections are not unique, proved a sharp 2-angle Gaussian uniqueness threshold (while non-Gaussians stay non-unique for any fixed <em>m</em> angles), and repaired Theorem 5.4 via an exact Kronecker inverse. <span class="game-paper-inline-links"><a href="{{ "/assets/ambientgan/identifiability_note.pdf" | relative_url }}">PDF</a> &middot; <a href="https://hexagonmath.org/2612.08318">Hexagon</a></span></p>
        </li>
        <li class="game-paper-item">
          <div class="game-paper-title"><a href="{{ "/assets/ambientgan/simplicial_coding_radon.pdf" | relative_url }}">Which simplicial, coding-theoretic, and exterior-algebra structures separate stable partial-observation recovery from blind spots?</a></div>
          <p class="game-paper-summary">Connecting lossy-measurement identifiability to Boolean harmonic analysis, binary linear codes, and exterior algebra (&Lambda;&sup2; &#8477;<sup><em>d</em></sup>), we proved simplicial <em>f</em>-vector TV stability cancelling the 2<sup><em>n</em></sup> curse, dual-distance blind-spot obstructions, and a unified (<em>d</em>, <em>k</em>, <em>m</em>) moment threshold at <em>r</em> = <em>mk</em> linking 2D AmbientGAN and 3D cryo-EM. <span class="game-paper-inline-links"><a href="{{ "/assets/ambientgan/simplicial_coding_radon.pdf" | relative_url }}">PDF</a> &middot; <a href="https://hexagonmath.org/2612.11074">Hexagon</a></span></p>
        </li>
        <li class="game-paper-item extra-paper">
          <div class="game-paper-title"><a href="{{ "/assets/csgm/tropical-matroid-srec.pdf" | relative_url }}">How do tropical rational geometry and matroid bottleneck rank sharpen compressed sensing sample complexity for generative models?</a></div>
          <p class="game-paper-summary">Extending our Lean 4 formalization of CSGM (ICML 2017) to tropical rational generators, we proved Tropical S-REC bounds (&le; (<em>M</em>+1)<sup><em>k</em></sup> subspaces), matroid bottleneck-rank collapse yielding exponential separation over Lemma 4.2, Stanley acyclic-orientation <em>k</em>! covers for graphic arrangements, and a Steinitz <em>m</em> &ge; <em>k</em> zero-slack barrier. <span class="game-paper-inline-links"><a href="{{ "/assets/csgm/tropical-matroid-srec.pdf" | relative_url }}">PDF</a> &middot; <a href="https://hexagonmath.org/2612.11062">Hexagon</a></span></p>
        </li>
        <li class="game-paper-item extra-paper">
          <div class="game-paper-title"><a href="{{ "/assets/edge_conductance/curvature_bridge.pdf" | relative_url }}">How does Ollivier&ndash;Ricci curvature bound graph conductance and accelerate MCMC edge-conductance estimation?</a></div>
          <p class="game-paper-summary">Extending our Lean 4 formalization of Edge Conductance Estimation (Allerton 2016), we proved an unconditional curvature&ndash;conductance sandwich (exact on unit-edge-length <em>K<sub>n</sub></em>), a Foster&ndash;Betti curvature ceiling linked to uniform spanning tree inclusion, and a quadratic <em>L<sub>ij</sub></em>&sup2; sample-complexity speedup for <code>VisitBeforeReturn</code>. <span class="game-paper-inline-links"><a href="{{ "/assets/edge_conductance/curvature_bridge.pdf" | relative_url }}">PDF</a> &middot; <a href="https://hexagonmath.org/2612.11070">Hexagon</a></span></p>
        </li>
      </ul>
      <button type="button" class="papers-more-btn" data-more-label="Show 2 more papers" data-less-label="Show fewer">Show 2 more papers</button>
    </div>
  </article>

</div>

<script>
(function() {
  document.querySelectorAll('.papers-more-btn').forEach(function(btn) {
    btn.addEventListener('click', function() {
      var box = btn.closest('.game-papers');
      if (!box) return;
      var expanded = box.classList.toggle('expanded');
      btn.textContent = expanded
        ? btn.getAttribute('data-less-label')
        : btn.getAttribute('data-more-label');
    });
  });
})();
</script>
