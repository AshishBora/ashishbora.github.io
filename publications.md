---
layout: page
title: Publications
permalink: /publications/
---

<style>
.research-intro {
  margin-bottom: 14px;
  font-size: 14.5px;
  color: #475569;
}
.research-filters {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 22px;
  padding-bottom: 14px;
  border-bottom: 1px solid #e2e8f0;
}
.filter-btn {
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
.filter-btn:hover {
  border-color: #cbd5e1;
  color: #0f172a;
}
.filter-btn.active {
  background: #0f172a;
  border-color: #0f172a;
  color: #ffffff;
}
.research-section {
  margin-bottom: 28px;
}
.research-section.hidden {
  display: none;
}
.research-section-title {
  margin: 0 0 12px;
  font-size: 14px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.6px;
  color: #64748b;
}
.pub-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.pub-card {
  display: grid;
  grid-template-columns: 176px 1fr;
  gap: 18px;
  align-items: start;
  padding: 18px;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  background: #ffffff;
  box-shadow: 0 1px 4px rgba(15, 23, 42, 0.04);
}
.pub-thumb {
  width: 176px;
  height: 116px;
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
  font-size: 14px;
  line-height: 1.5;
  color: #334155;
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
@media (max-width: 640px) {
  .pub-card {
    grid-template-columns: 1fr;
  }
  .pub-thumb {
    width: 100%;
    height: 150px;
  }
}
</style>

<p class="research-intro">
  Peer-reviewed papers and book chapters on generative modeling, inverse problems, and medical AI. Full publication list and citations on <a href="https://scholar.google.com/citations?user=1z50O0MAAAAJ">Google Scholar</a>.
</p>

<div class="research-filters" role="tablist" aria-label="Filter publications by topic">
  <button class="filter-btn active" data-filter="all" onclick="filterResearch('all')">All</button>
  <button class="filter-btn" data-filter="generative" onclick="filterResearch('generative')">Generative ML</button>
  <button class="filter-btn" data-filter="medical" onclick="filterResearch('medical')">Medical AI</button>
  <button class="filter-btn" data-filter="earlier" onclick="filterResearch('earlier')">Earlier Work</button>
</div>

<!-- SECTION 1: GENERATIVE ML & INVERSE PROBLEMS -->
<section class="research-section" data-category="generative" id="generative-ml">
  <h2 class="research-section-title">Generative Models &amp; Inverse Problems</h2>
  <div class="pub-list">

    <!-- Cambridge 2022 -->
    <article class="pub-card">
      <div class="pub-thumb">
        <svg viewBox="0 0 176 116" aria-hidden="true">
          <defs>
            <linearGradient id="manif-grad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#dbeafe"/>
              <stop offset="100%" stop-color="#e0e7ff"/>
            </linearGradient>
          </defs>
          <rect width="176" height="116" fill="#f8fafc"/>
          <line x1="16" y1="96" x2="160" y2="96" stroke="#e2e8f0" stroke-width="1"/>
          <line x1="26" y1="16" x2="26" y2="104" stroke="#e2e8f0" stroke-width="1"/>
          <path d="M24 84 C52 44, 96 96, 146 46 L158 64 C108 110, 62 62, 36 96 Z" fill="url(#manif-grad)" stroke="#2563eb" stroke-width="1.6"/>
          <path d="M30 90 C58 52, 102 103, 152 55" fill="none" stroke="#60a5fa" stroke-width="1" stroke-dasharray="2 2"/>
          <line x1="94" y1="24" x2="98" y2="71" stroke="#e11d48" stroke-width="1.6" stroke-dasharray="3 2"/>
          <circle cx="94" cy="24" r="4.5" fill="#e11d48" stroke="#ffffff" stroke-width="1.5"/>
          <circle cx="98" cy="71" r="4.5" fill="#1d4ed8" stroke="#ffffff" stroke-width="1.5"/>
          <text x="103" y="27" font-size="9.5" font-weight="600" fill="#be123c">y</text>
          <text x="106" y="75" font-size="9.5" font-weight="600" fill="#1d4ed8">G(z*)</text>
        </svg>
      </div>
      <div class="pub-body">
        <div class="pub-header">
          <h3 class="pub-title">Deep Generative Models and Inverse Problems</h3>
          <span class="pub-venue">Cambridge Univ. Press 2022</span>
        </div>
        <p class="pub-authors">Alexandros G. Dimakis, Ashish Bora, Dave Van Veen, Ajil Jalal, Sriram Vishwanath, Eric Price</p>
        <p class="pub-summary">Book chapter in <em>Mathematical Aspects of Deep Learning</em> surveying the theory and algorithms behind using deep generative priors for compressed sensing and ill-posed inverse problems.</p>
      </div>
    </article>

    <!-- ICLR 2018: AmbientGAN -->
    <article class="pub-card">
      <div class="pub-thumb">
        <svg viewBox="0 0 176 116" aria-hidden="true">
          <rect width="176" height="116" fill="#f8fafc"/>
          <polygon points="14,44 38,34 38,82 14,72" fill="#dbeafe" stroke="#2563eb" stroke-width="1.6"/>
          <text x="26" y="62" font-size="11" font-weight="700" fill="#1d4ed8" text-anchor="middle">G</text>
          <line x1="40" y1="58" x2="52" y2="58" stroke="#64748b" stroke-width="1.5"/>
          <g transform="translate(54,43)">
            <rect width="30" height="30" rx="4" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.2"/>
            <rect x="4" y="4" width="6" height="6" rx="1" fill="#3b82f6"/>
            <rect x="12" y="4" width="6" height="6" rx="1" fill="#60a5fa"/>
            <rect x="20" y="4" width="6" height="6" rx="1" fill="#2563eb"/>
            <rect x="4" y="12" width="6" height="6" rx="1" fill="#60a5fa"/>
            <rect x="12" y="12" width="6" height="6" rx="1" fill="#1d4ed8"/>
            <rect x="20" y="12" width="6" height="6" rx="1" fill="#93c5fd"/>
            <rect x="4" y="20" width="6" height="6" rx="1" fill="#2563eb"/>
            <rect x="12" y="20" width="6" height="6" rx="1" fill="#93c5fd"/>
            <rect x="20" y="20" width="6" height="6" rx="1" fill="#3b82f6"/>
          </g>
          <line x1="86" y1="58" x2="98" y2="58" stroke="#d97706" stroke-width="1.5" stroke-dasharray="2 2"/>
          <g transform="translate(100,43)">
            <rect width="30" height="30" rx="4" fill="#fffbeb" stroke="#d97706" stroke-width="1.4" stroke-dasharray="3 2"/>
            <rect x="4" y="4" width="6" height="6" rx="1" fill="#3b82f6"/>
            <rect x="20" y="4" width="6" height="6" rx="1" fill="#cbd5e1"/>
            <rect x="12" y="12" width="6" height="6" rx="1" fill="#1d4ed8"/>
            <rect x="4" y="20" width="6" height="6" rx="1" fill="#cbd5e1"/>
            <rect x="20" y="20" width="6" height="6" rx="1" fill="#3b82f6"/>
          </g>
          <line x1="132" y1="58" x2="142" y2="58" stroke="#64748b" stroke-width="1.5"/>
          <polygon points="144,34 164,44 164,72 144,82" fill="#dcfce7" stroke="#059669" stroke-width="1.6"/>
          <text x="154" y="62" font-size="11" font-weight="700" fill="#047857" text-anchor="middle">D</text>
          <text x="115" y="88" font-size="8.5" font-weight="600" fill="#b45309" text-anchor="middle">lossy f(x)</text>
        </svg>
      </div>
      <div class="pub-body">
        <div class="pub-header">
          <h3 class="pub-title">AmbientGAN: Generative Models from Lossy Measurements</h3>
          <span class="pub-venue">ICLR 2018 (Oral)</span>
        </div>
        <p class="pub-authors">Ashish Bora, Eric Price, Alexandros G. Dimakis</p>
        <p class="pub-summary">Trains generative adversarial networks directly from noisy, blurred, or incomplete measurements—without ever observing clean samples—with provable distribution recovery guarantees.</p>
        <div class="pub-links">
          <a class="pub-link" href="https://openreview.net/forum?id=Hy7fDog0b">Paper</a>
          <a class="pub-link" href="https://github.com/AshishBora/ambient-gan">Code</a>
          <a class="pub-link" href="/assets/ambientgan/identifiability_note.pdf">Identifiability Note (2026)</a>
          <a class="pub-link" href="https://hexagonmath.org/2612.08318v3">Hexagon</a>
          <a class="pub-link" href="/assets/ambientgan/simplicial_coding_radon.pdf">Simplicial, Coding &amp; Radon Note (2026)</a>
          <a class="pub-link" href="https://hexagonmath.org/2612.11074v1">Hexagon</a>
        </div>
      </div>
    </article>

    <!-- ICML 2017: CSGM -->
    <article class="pub-card">
      <div class="pub-thumb">
        <svg viewBox="0 0 176 116" aria-hidden="true">
          <rect width="176" height="116" fill="#f8fafc"/>
          <rect x="16" y="34" width="16" height="48" rx="8" fill="#dbeafe" stroke="#2563eb" stroke-width="1.5"/>
          <circle cx="24" cy="46" r="2.6" fill="#1d4ed8"/>
          <circle cx="24" cy="58" r="2.6" fill="#3b82f6"/>
          <circle cx="24" cy="70" r="2.6" fill="#60a5fa"/>
          <text x="24" y="96" font-size="9" font-weight="600" fill="#1d4ed8" text-anchor="middle">z</text>
          <line x1="35" y1="58" x2="48" y2="58" stroke="#64748b" stroke-width="1.5"/>
          <polygon points="50,38 84,22 84,94 50,78" fill="#ede9fe" stroke="#6d28d9" stroke-width="1.6"/>
          <text x="67" y="62" font-size="12" font-weight="700" fill="#5b21b6" text-anchor="middle">G</text>
          <line x1="86" y1="58" x2="98" y2="58" stroke="#64748b" stroke-width="1.5"/>
          <rect x="100" y="24" width="60" height="68" rx="6" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.3"/>
          <path d="M106 70 Q116 32, 128 56 T154 44" fill="none" stroke="#6d28d9" stroke-width="2" stroke-linecap="round"/>
          <circle cx="114" cy="48" r="3" fill="#e11d48"/>
          <circle cx="131" cy="58" r="3" fill="#e11d48"/>
          <circle cx="148" cy="49" r="3" fill="#e11d48"/>
          <text x="130" y="104" font-size="8.5" font-weight="600" fill="#475569" text-anchor="middle">O(k log L)</text>
        </svg>
      </div>
      <div class="pub-body">
        <div class="pub-header">
          <h3 class="pub-title">Compressed Sensing using Generative Models</h3>
          <span class="pub-venue">ICML 2017</span>
        </div>
        <p class="pub-authors">Ashish Bora, Ajil Jalal, Eric Price, Alex Dimakis</p>
        <p class="pub-summary">Replaces classical sparsity assumptions with pre-trained generative models for compressed sensing, achieving 5&ndash;10x fewer measurements than Lasso with optimal O(k log L) recovery guarantees.</p>
        <div class="pub-links">
          <a class="pub-link" href="/assets/csgm/paper.pdf">Paper</a>
          <a class="pub-link" href="https://arxiv.org/abs/1703.03208">arXiv</a>
          <a class="pub-link" href="https://github.com/AshishBora/csgm">Code</a>
          <a class="pub-link" href="/assets/csgm/tropical-matroid-srec.pdf">Tropical &amp; Matroid S-REC (2026)</a>
          <a class="pub-link" href="https://hexagonmath.org/2612.11062v1">Hexagon</a>
          <a class="pub-link" href="{{ "/assets/csgm/slides_google_ashish.pdf" | relative_url }}">Slides</a>
          <a class="pub-link" href="{{ "/assets/csgm/poster_icml.pdf" | relative_url }}">Poster</a>
        </div>
      </div>
    </article>

  </div>
</section>

<!-- SECTION 2: MEDICAL AI -->
<section class="research-section" data-category="medical" id="medical-ai">
  <h2 class="research-section-title">ML for Healthcare</h2>
  <div class="pub-list">

    <!-- TVST 2023 -->
    <article class="pub-card">
      <div class="pub-thumb">
        <svg viewBox="0 0 176 116" aria-hidden="true">
          <rect width="176" height="116" fill="#f8fafc"/>
          <circle cx="24" cy="28" r="5.5" fill="#10b981"/>
          <circle cx="24" cy="48" r="5.5" fill="#ef4444"/>
          <circle cx="24" cy="68" r="5.5" fill="#f59e0b"/>
          <circle cx="24" cy="88" r="5.5" fill="#ef4444"/>
          <path d="M32 48 C48 48, 50 28, 66 28" fill="none" stroke="#ef4444" stroke-width="1.6" opacity="0.75"/>
          <path d="M32 88 C48 88, 50 48, 66 48" fill="none" stroke="#ef4444" stroke-width="1.6" opacity="0.75"/>
          <path d="M32 68 L66 68" fill="none" stroke="#f59e0b" stroke-width="1.5" opacity="0.65"/>
          <path d="M32 28 C48 28, 50 88, 66 88" fill="none" stroke="#10b981" stroke-width="1.4" opacity="0.45" stroke-dasharray="3 2"/>
          <rect x="70" y="21" width="88" height="14" rx="4" fill="#fee2e2" stroke="#ef4444" stroke-width="1.3"/>
          <rect x="75" y="26" width="54" height="4" rx="2" fill="#ef4444"/>
          <rect x="70" y="41" width="88" height="14" rx="4" fill="#fee2e2" stroke="#ef4444" stroke-width="1.3"/>
          <rect x="75" y="46" width="46" height="4" rx="2" fill="#f87171"/>
          <rect x="70" y="61" width="88" height="14" rx="4" fill="#fef3c7" stroke="#f59e0b" stroke-width="1.2"/>
          <rect x="75" y="66" width="32" height="4" rx="2" fill="#f59e0b"/>
          <rect x="70" y="81" width="88" height="14" rx="4" fill="#d1fae5" stroke="#10b981" stroke-width="1.2"/>
          <rect x="75" y="86" width="18" height="4" rx="2" fill="#10b981"/>
          <text x="150" y="31" font-size="8.5" font-weight="700" fill="#b91c1c" text-anchor="end">1</text>
          <text x="150" y="51" font-size="8.5" font-weight="700" fill="#b91c1c" text-anchor="end">2</text>
          <text x="150" y="71" font-size="8.5" font-weight="700" fill="#b45309" text-anchor="end">3</text>
          <text x="150" y="91" font-size="8.5" font-weight="700" fill="#047857" text-anchor="end">4</text>
        </svg>
      </div>
      <div class="pub-body">
        <div class="pub-header">
          <h3 class="pub-title">Risk Stratification for Diabetic Retinopathy Screening Order Using Deep Learning: A Multicenter Prospective Study</h3>
          <span class="pub-venue">TVST 2023</span>
        </div>
        <p class="pub-authors">Ashish Bora, Richa Tiwari, Pinal Bavishi, Sunny Virmani, Rayman Huang, Ilana Traynis, Greg S. Corrado, Lily Peng, Dale R. Webster, Avinash V. Varadarajan, Warisara Pattanapongpaiboon, Reena Chopra, Paisan Ruamviboonsuk</p>
        <p class="pub-summary">Multicenter prospective clinical study across five regions of Thailand using deep learning risk scores to prioritize backlogged diabetic retinopathy screenings, boosting sensitivity at median backlog from 73% to 87%.</p>
        <div class="pub-links">
          <a class="pub-link" href="https://tvst.arvojournals.org/article.aspx?articleid=2793096">Paper</a>
        </div>
      </div>
    </article>

    <!-- Lancet Digital Health 2021 -->
    <article class="pub-card">
      <div class="pub-thumb">
        <svg viewBox="0 0 176 116" aria-hidden="true">
          <defs>
            <radialGradient id="fundus-grad" cx="42%" cy="46%" r="55%">
              <stop offset="0%" stop-color="#fde68a"/>
              <stop offset="38%" stop-color="#f59e0b"/>
              <stop offset="85%" stop-color="#b45309"/>
              <stop offset="100%" stop-color="#78350f"/>
            </radialGradient>
          </defs>
          <rect width="176" height="116" fill="#f8fafc"/>
          <circle cx="52" cy="58" r="35" fill="url(#fundus-grad)" stroke="#92400e" stroke-width="1.4"/>
          <circle cx="40" cy="56" r="7" fill="#fef3c7" opacity="0.9"/>
          <path d="M40 56 C52 44, 66 36, 80 38" fill="none" stroke="#991b1b" stroke-width="1.5" opacity="0.75"/>
          <path d="M40 56 C54 60, 68 70, 79 76" fill="none" stroke="#991b1b" stroke-width="1.5" opacity="0.75"/>
          <path d="M40 56 C32 42, 28 32, 34 26" fill="none" stroke="#991b1b" stroke-width="1.2" opacity="0.65"/>
          <path d="M40 56 C32 68, 28 78, 36 86" fill="none" stroke="#991b1b" stroke-width="1.2" opacity="0.65"/>
          <circle cx="64" cy="48" r="8" fill="#38bdf8" opacity="0.32" stroke="#0284c7" stroke-width="1.2" stroke-dasharray="2 2"/>
          <path d="M102 88 L158 88 M102 88 L102 26" stroke="#94a3b8" stroke-width="1.2"/>
          <path d="M102 88 L158 26" stroke="#cbd5e1" stroke-width="1.1" stroke-dasharray="3 2"/>
          <path d="M102 88 Q122 58 158 26" fill="none" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="3 2"/>
          <path d="M102 88 Q108 36 158 26 L158 26 Q122 58 102 88 Z" fill="#2563eb" opacity="0.14"/>
          <path d="M102 88 Q108 36 158 26" fill="none" stroke="#2563eb" stroke-width="2.2" stroke-linecap="round"/>
          <text x="130" y="102" font-size="9" font-weight="600" fill="#1e40af" text-anchor="middle">AUC 0.81</text>
        </svg>
      </div>
      <div class="pub-body">
        <div class="pub-header">
          <h3 class="pub-title">Predicting the Risk of Developing Diabetic Retinopathy Using Deep Learning</h3>
          <span class="pub-venue">The Lancet Digital Health 2021</span>
        </div>
        <p class="pub-authors">Ashish Bora, Siva Balasubramanian, Boris Babenko, Sunny Virmani, Subhashini Venugopalan, Akinori Mitani, Guilherme de Oliveira Marinho, Jorge Cuadros, Paisan Ruamviboonsuk, Greg S. Corrado, Lily Peng, Dale R. Webster, Avinash V. Varadarajan, Naama Hammel, Yun Liu, Pinal Bavishi</p>
        <p class="pub-summary">Discovers a deep-learning retinal biomarker from color fundus photographs that predicts future diabetic retinopathy progression independently of known risk factors (AUC 0.72 &rarr; 0.81).</p>
        <div class="pub-links">
          <a class="pub-link" href="https://www.thelancet.com/journals/landig/article/PIIS2589-7500(20)30250-8/fulltext">Paper</a>
        </div>
      </div>
    </article>

    <!-- Ophthalmology 2019 -->
    <article class="pub-card">
      <div class="pub-thumb">
        <svg viewBox="0 0 176 116" aria-hidden="true">
          <rect width="176" height="116" fill="#f8fafc"/>
          <circle cx="54" cy="58" r="33" fill="#ffedd5" stroke="#ea580c" stroke-width="1.6"/>
          <circle cx="54" cy="58" r="21" fill="#fed7aa" stroke="#c2410c" stroke-width="1.4" stroke-dasharray="3 2"/>
          <circle cx="54" cy="58" r="10" fill="#fff7ed" stroke="#ea580c" stroke-width="1.2"/>
          <line x1="54" y1="25" x2="54" y2="91" stroke="#9a3412" stroke-width="1" opacity="0.5"/>
          <line x1="49" y1="37" x2="59" y2="37" stroke="#9a3412" stroke-width="1.3"/>
          <line x1="49" y1="79" x2="59" y2="79" stroke="#9a3412" stroke-width="1.3"/>
          <line x1="102" y1="24" x2="102" y2="92" stroke="#cbd5e1" stroke-width="1.2"/>
          <rect x="102" y="29" width="56" height="9" rx="3" fill="#1d4ed8"/>
          <rect x="102" y="45" width="44" height="9" rx="3" fill="#3b82f6"/>
          <rect x="102" y="61" width="32" height="9" rx="3" fill="#60a5fa"/>
          <rect x="102" y="77" width="19" height="9" rx="3" fill="#93c5fd"/>
        </svg>
      </div>
      <div class="pub-body">
        <div class="pub-header">
          <h3 class="pub-title">Deep Learning and Glaucoma Specialists: The Relative Importance of Optic Disc Features to Predict Glaucoma Referral in Fundus Photographs</h3>
          <span class="pub-venue">Ophthalmology 2019</span>
        </div>
        <p class="pub-authors">Sonia Phene, R. Carter Dunn, Naama Hammel, Yun Liu, Jonathan Krause, Naho Kitade, Mike Schaekermann, Rory Sayres, Derek J. Wu, Ashish Bora, Christopher Semturs, Anita Misra, Abigail E. Huang, Arielle Spitze, Felipe A. Medeiros, April Y. Maa, Monica Gandhi, Greg S. Corrado, Lily Peng, Dale R. Webster</p>
        <p class="pub-summary">Trains deep learning models to predict referable glaucomatous optic neuropathy and quantifies which optic disc features drive both model and specialist decisions.</p>
        <div class="pub-links">
          <a class="pub-link" href="https://www.sciencedirect.com/science/article/pii/S0161642019318755">Paper</a>
        </div>
      </div>
    </article>

    <!-- IOVS / ARVO 2019: RVO -->
    <article class="pub-card">
      <div class="pub-thumb">
        <svg viewBox="0 0 176 116" aria-hidden="true">
          <defs>
            <radialGradient id="rvo-grad" cx="42%" cy="46%" r="55%">
              <stop offset="0%" stop-color="#fde68a"/>
              <stop offset="40%" stop-color="#f59e0b"/>
              <stop offset="86%" stop-color="#b45309"/>
              <stop offset="100%" stop-color="#78350f"/>
            </radialGradient>
          </defs>
          <rect width="176" height="116" fill="#f8fafc"/>
          <circle cx="54" cy="58" r="34" fill="url(#rvo-grad)" stroke="#92400e" stroke-width="1.4"/>
          <circle cx="42" cy="56" r="6.5" fill="#fef3c7" opacity="0.9"/>
          <!-- Normal vessel -->
          <path d="M42 56 C54 62, 68 70, 79 75" fill="none" stroke="#991b1b" stroke-width="1.4" opacity="0.75"/>
          <!-- Occluded tortuous upper branch -->
          <path d="M42 56 C52 46, 58 42, 65 44 C71 46, 75 38, 82 40" fill="none" stroke="#dc2626" stroke-width="2.4" stroke-linecap="round"/>
          <circle cx="65" cy="44" r="4" fill="#ef4444" opacity="0.45" stroke="#fef08a" stroke-width="1"/>
          <!-- ROC curve on right -->
          <path d="M104 86 L158 86 M104 86 L104 28" stroke="#94a3b8" stroke-width="1.2"/>
          <path d="M104 86 L158 28" stroke="#cbd5e1" stroke-width="1.1" stroke-dasharray="3 2"/>
          <path d="M104 86 Q107 32 158 28" fill="none" stroke="#dc2626" stroke-width="2.2" stroke-linecap="round"/>
          <text x="131" y="101" font-size="9" font-weight="600" fill="#b91c1c" text-anchor="middle">AUC 0.90</text>
        </svg>
      </div>
      <div class="pub-body">
        <div class="pub-header">
          <h3 class="pub-title">Deep Learning for Identifying Retinal Vein Occlusion Features in Fundus Images</h3>
          <span class="pub-venue">IOVS / ARVO 2019</span>
        </div>
        <p class="pub-authors">Ashish Bora, Jonathan Krause, Anita Misra, Carter Dunn, Ali Zaidi, Oscar Kuruvilla, Joshua Carlson, Siva Balasubramanian, Christopher Semturs, Lily Peng, Dale R. Webster</p>
        <p class="pub-summary">Trains a deep learning system on 878,917 fundus photographs (0.22% prevalence) to detect rare retinal vein occlusion features, achieving 0.90 AUC against board-certified retina specialists.</p>
        <div class="pub-links">
          <a class="pub-link" href="https://iovs.arvojournals.org/article.aspx?articleid=2746629">Abstract</a>
        </div>
      </div>
    </article>

  </div>
</section>

<!-- SECTION 3: EARLIER WORK -->
<section class="research-section" data-category="earlier" id="earlier-work">
  <h2 class="research-section-title">Graphs &amp; Earlier Work</h2>
  <div class="pub-list">

    <!-- arXiv 2016: Graphical RNN -->
    <article class="pub-card">
      <div class="pub-thumb">
        <svg viewBox="0 0 176 116" aria-hidden="true">
          <rect width="176" height="116" fill="#f8fafc"/>
          <polygon points="22,92 48,68 154,68 128,92" fill="#f1f5f9" stroke="#cbd5e1" stroke-width="1.2"/>
          <polygon points="22,46 48,22 154,22 128,46" fill="#eff6ff" stroke="#93c5fd" stroke-width="1.2"/>
          <line x1="56" y1="82" x2="56" y2="36" stroke="#2563eb" stroke-width="1.4" stroke-dasharray="2 2"/>
          <line x1="94" y1="76" x2="94" y2="30" stroke="#2563eb" stroke-width="1.4" stroke-dasharray="2 2"/>
          <line x1="124" y1="84" x2="124" y2="38" stroke="#2563eb" stroke-width="1.4" stroke-dasharray="2 2"/>
          <line x1="56" y1="82" x2="94" y2="76" stroke="#64748b" stroke-width="1.4"/>
          <line x1="94" y1="76" x2="124" y2="84" stroke="#64748b" stroke-width="1.4"/>
          <line x1="56" y1="82" x2="124" y2="84" stroke="#94a3b8" stroke-width="1.2"/>
          <line x1="56" y1="36" x2="94" y2="30" stroke="#2563eb" stroke-width="1.5"/>
          <line x1="94" y1="30" x2="124" y2="38" stroke="#2563eb" stroke-width="1.5"/>
          <line x1="56" y1="36" x2="124" y2="38" stroke="#60a5fa" stroke-width="1.3"/>
          <circle cx="56" cy="82" r="5" fill="#64748b" stroke="#ffffff" stroke-width="1.4"/>
          <circle cx="94" cy="76" r="5" fill="#64748b" stroke="#ffffff" stroke-width="1.4"/>
          <circle cx="124" cy="84" r="5" fill="#64748b" stroke="#ffffff" stroke-width="1.4"/>
          <circle cx="56" cy="36" r="5.5" fill="#2563eb" stroke="#ffffff" stroke-width="1.5"/>
          <circle cx="94" cy="30" r="5.5" fill="#0f766e" stroke="#ffffff" stroke-width="1.5"/>
          <circle cx="124" cy="38" r="5.5" fill="#2563eb" stroke="#ffffff" stroke-width="1.5"/>
          <text x="16" y="88" font-size="8.5" font-weight="600" fill="#64748b">t</text>
          <text x="11" y="42" font-size="8.5" font-weight="600" fill="#1d4ed8">t+1</text>
        </svg>
      </div>
      <div class="pub-body">
        <div class="pub-header">
          <h3 class="pub-title">Graphical RNN Models</h3>
          <span class="pub-venue">arXiv 2016</span>
        </div>
        <p class="pub-authors">Ashish Bora, Sugato Basu, Joydeep Ghosh</p>
        <p class="pub-summary">Introduces a recurrent neural framework over arbitrary interaction graphs for spatio-temporal forecasting across dynamic multi-entity systems.</p>
        <div class="pub-links">
          <a class="pub-link" href="/assets/gRNN/paper.pdf">Paper</a>
          <a class="pub-link" href="https://arxiv.org/abs/1612.05054">arXiv</a>
        </div>
      </div>
    </article>

    <!-- Allerton 2016 -->
    <article class="pub-card">
      <div class="pub-thumb">
        <svg viewBox="0 0 176 116" aria-hidden="true">
          <rect width="176" height="116" fill="#f8fafc"/>
          <line x1="34" y1="74" x2="72" y2="30" stroke="#cbd5e1" stroke-width="2"/>
          <line x1="34" y1="74" x2="88" y2="86" stroke="#cbd5e1" stroke-width="2"/>
          <line x1="88" y1="86" x2="142" y2="70" stroke="#cbd5e1" stroke-width="1.6"/>
          <line x1="72" y1="30" x2="88" y2="86" stroke="#cbd5e1" stroke-width="1.5"/>
          <line x1="124" y1="32" x2="142" y2="70" stroke="#cbd5e1" stroke-width="2"/>
          <polyline points="34,74 72,30 88,86 124,32 142,70" fill="none" stroke="#0f766e" stroke-width="2.4" stroke-linejoin="round" stroke-dasharray="5 3"/>
          <line x1="72" y1="30" x2="124" y2="32" stroke="#2563eb" stroke-width="3.4" stroke-linecap="round"/>
          <circle cx="34" cy="74" r="6" fill="#ffffff" stroke="#475569" stroke-width="2"/>
          <circle cx="72" cy="30" r="6.5" fill="#2563eb" stroke="#ffffff" stroke-width="1.8"/>
          <circle cx="124" cy="32" r="6.5" fill="#2563eb" stroke="#ffffff" stroke-width="1.8"/>
          <circle cx="88" cy="86" r="6" fill="#ffffff" stroke="#0f766e" stroke-width="2"/>
          <circle cx="142" cy="70" r="6" fill="#0f766e" stroke="#ffffff" stroke-width="1.8"/>
        </svg>
      </div>
      <div class="pub-body">
        <div class="pub-header">
          <h3 class="pub-title">Edge Conductance Estimation Using MCMC</h3>
          <span class="pub-venue">Allerton 2016</span>
        </div>
        <p class="pub-authors">Ashish Bora, Vivek Borkar, Dinesh Garg, Rajesh Sundaresan</p>
        <p class="pub-summary">Proposes a distributed random-walk Monte Carlo algorithm to estimate effective edge conductances in large graphs with finite-sample concentration guarantees.</p>
        <div class="pub-links">
          <a class="pub-link" href="/assets/edge_conductance/paper.pdf">Paper</a>
          <a class="pub-link" href="https://github.com/AshishBora/edge-conductance-mcmc">Code</a>
          <a class="pub-link" href="/assets/edge_conductance/curvature_bridge.pdf">Curvature Bridge (2026)</a>
          <a class="pub-link" href="https://hexagonmath.org/2612.11070v2" target="_blank" rel="noopener">Hexagon</a>
          <a class="pub-link" href="{% post_url research/2015-12-05-edge-conductance-mcmc %}">Blogpost</a>
          <a class="pub-link" href="/assets/edge_conductance/presentation.pdf">Slides</a>
          <a class="pub-link" href="/assets/edge_conductance/poster.pdf">Poster</a>
        </div>
      </div>
    </article>

    <!-- IJCNN 2014 -->
    <article class="pub-card">
      <div class="pub-thumb">
        <svg viewBox="0 0 176 116" aria-hidden="true">
          <rect width="176" height="116" fill="#f8fafc"/>
          <ellipse cx="60" cy="58" rx="46" ry="36" fill="none" stroke="#fed7aa" stroke-width="1.4"/>
          <ellipse cx="60" cy="58" rx="33" ry="25" fill="none" stroke="#fb923c" stroke-width="1.6" stroke-dasharray="3 2"/>
          <ellipse cx="60" cy="58" rx="20" ry="15" fill="#ffedd5" stroke="#ea580c" stroke-width="1.4"/>
          <path d="M27 56 C29 36, 48 31, 62 33 C76 35, 92 44, 93 58 C94 70, 82 81, 66 83" fill="none" stroke="#0f766e" stroke-width="2.4" stroke-linecap="round"/>
          <circle cx="66" cy="83" r="3.5" fill="#0f766e"/>
          <polyline points="116,66 122,66 125,38 128,74 131,66 138,66 141,40 144,74 147,66 153,66 156,42 159,74 162,66" fill="none" stroke="#2563eb" stroke-width="1.8" stroke-linejoin="round"/>
          <text x="140" y="92" font-size="8.5" font-weight="600" fill="#1e40af" text-anchor="middle">spikes</text>
        </svg>
      </div>
      <div class="pub-body">
        <div class="pub-header">
          <h3 class="pub-title">Mimicking the Worm &mdash; An Adaptive Spiking Neural Circuit for Contour Tracking Inspired by C. Elegans Thermotaxis</h3>
          <span class="pub-venue">IJCNN 2014</span>
        </div>
        <p class="pub-authors">Ashish Bora, Arjun Rao, Bipin Rajendran</p>
        <p class="pub-summary">Designs a 10-neuron adaptive spiking neural circuit inspired by <em>C. elegans</em> thermotaxis that tracks noisy 2D temperature contours using spike-timing dynamics.</p>
        <div class="pub-links">
          <a class="pub-link" href="/assets/contour_tracking/paper.pdf">Paper</a>
          <a class="pub-link" href="{% post_url research/2014-11-10-bio-inspired-contour-tracking %}">Blogpost</a>
          <a class="pub-link" href="/assets/contour_tracking/poster.pdf">Poster</a>
        </div>
      </div>
    </article>

  </div>
</section>

<script>
function filterResearch(category) {
  document.querySelectorAll('.filter-btn').forEach(function(btn) {
    btn.classList.toggle('active', btn.getAttribute('data-filter') === category);
  });
  document.querySelectorAll('.research-section').forEach(function(sec) {
    var match = (category === 'all' || sec.getAttribute('data-category') === category);
    sec.classList.toggle('hidden', !match);
  });
}
</script>
