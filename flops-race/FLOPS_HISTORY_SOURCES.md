# Historical Open-Source Distributed & Citizen-Science Compute (2005–2026) — Sources & Methodology

*Compiled: 2026-12-31. Companion dataset: [`FLOPS_HISTORY.json`](./FLOPS_HISTORY.json). Interactive visualization: [`flops_race.html`](./flops_race.html).*

---

## 1. Measurement Methodology & Unit Conventions

All series in `FLOPS_HISTORY.json` are normalized to **TFLOPS** ($10^{12}$ floating-point operations per second; $1{,}000\text{ TFLOPS} = 1\text{ PFLOPS}$; $1{,}000{,}000\text{ TFLOPS} = 1\text{ ExaFLOPS}$).

### 1.1 BOINC Cobblestone-to-FLOPS Conversion
For all BOINC projects (`SETI@home`, `Einstein@Home`, `PrimeGrid`, `World Community Grid`, `Rosetta@home`, `MilkyWay@Home`, `GPUGRID`, `Asteroids@home`, `Amicable Numbers`, `LHC@home`, `Collatz Conjecture`, `Kessler@home`, `Climateprediction.net`, `POEM@Home`), throughput is derived from daily BOINC credit ("cobblestones") reported by **BOINCstats** and **Free-DC**:

$$\text{TFLOPS} = \frac{\text{Recent Average Credit (credits/day)}}{200{,}000}$$

By BOINC's official definition, 1 cobblestone corresponds to $1/200$ day of CPU work on a reference 1 GFLOPS Whetstone machine (i.e. $200\text{ credits/day} = 1\text{ GFLOPS}$). Note that because modern GPU applications earn credit calibrated against reference CPU runtimes, BOINC cobblestone-FLOPS can differ from raw GPU hardware FLOPs or project self-reported CPU-equivalents. For example, on `2026-12-30`, `Einstein@Home` reported **7,250 TFLOPS** via Free-DC BOINC credits (`1.45B credits/day`) alongside **36,058 TFLOPS** self-reported CPU-equivalent on `einsteinathome.org/server_status.php`. For historical cross-project consistency across 2005–2026, this dataset uses the uniform **BOINC cobblestone convention** for all BOINC projects.

### 1.2 Folding@home: Native FLOPS vs. x86-Equivalent FLOPS
Folding@home has historically published **two** distinct aggregate FLOPS figures on its OS statistics page (`fah-web.stanford.edu/cgi-bin/main.py?qtype=osstats`, `stats.foldingathome.org/os`, and `api.foldingathome.org/os`):

1. **x86-Equivalent FLOPS (`tflops`):** Scales GPU and PlayStation 3 Cell Broadband Engine throughput by an empirical speedup factor representing how many standard x86 CPU FLOPs would be required to complete the same molecular-dynamics work (accounting for hardware-accelerated transcendental/math instructions and memory-access efficiency). This is the widely cited headline figure behind Folding@home's **1 PFLOPS (2007)**, **100 PFLOPS (2016)**, and **2.43 ExaFLOPS (April 2020 COVID-19 peak)** milestones, and stood at **19,858 TFLOPS** on `2026-12-30`.
2. **Native FLOPS (`native_tflops`):** Raw hardware floating-point operations retired across participating CPUs and GPUs without the x86 equivalency multiplier. In the CPU-only era (2005–2006), Native $\approx$ x86-equiv. In the GPU/OpenMM era (Core17/Core22/Core23), Native FLOPS is typically **~50%–62%** of x86-equiv (e.g., **~1.50 ExaFLOPS native** at the April 2020 COVID-19 peak; **9,930 TFLOPS native** on `2026-12-30`).

Both series are stored in `FLOPS_HISTORY.json` and can be toggled live in `flops_race.html`.

### 1.3 GIMPS (PrimeNet) Actual FLOPS
GIMPS (`mersenne.org/primenet/`) directly measures **actual sustained TFLOPS** from verified Lucas-Lehmer / PRP / trial-factoring FFT operations executed by `Prime95`, `Mlucas`, `GpuOwl`, and `PRPLL`. On `2026-12-30`, PrimeNet reported **19,823 TFLOPS** (30-day average; 17,785 TFLOPS 24h).

---

## 2. Provenance Tags

Every `(date, project)` cell in `FLOPS_HISTORY.json` carries a provenance tag:

| Tag | Meaning |
| :--- | :--- |
| `published` | Exact value from official project press releases/milestones or peer-reviewed literature (including launch-year zeros prior to project launch and post-hibernation zeros for SETI@home). |
| `live_api` | Live telemetry fetched on `2026-12-30` from `api.foldingathome.org/os`, `mersenne.org/primenet/`, and `stats.free-dc.org` (documented in `GLOBAL_FLOPS_RANKING.md`). |
| `archive_snapshot` | Dated historical BOINCstats / Free-DC / PrimeNet / Folding@home snapshot extracted from timestamped revisions of Wikipedia's *List of volunteer computing projects* and *Folding@home* articles (2009–2025). |
| `interpolated` | Smooth trend/log-linear interpolation between adjacent dated anchor observations where no exact snapshot fell on that frame's date. |

---

## 3. Primary Citations & Anchor Observations

### 3.1 Folding@home (`foldingathome.org`, `api.foldingathome.org/os`, Wikipedia revision archives)
- **Jun 2006:** `180 TFLOPS` (Wikipedia *Folding@home* rev `2006-06-25`, citing Stanford F@H stats)
- **Sep 2007:** `1,000 TFLOPS` (1.0 PFLOPS; Guinness World Record via PS3 Cell + early GPU client)
- **Jun 2008:** `1,300 TFLOPS` (Stanford / *Futures in Biotech 27*)
- **Jun 2010:** `7,870 TFLOPS` (rev `2010-06-29`)
- **Feb 2012:** `8,588 TFLOPS` (rev `2012-06-30`)
- **Jun 2013:** `14,000 TFLOPS` (rev `2013-06-18`)
- **2014:** `40,000 TFLOPS` (Core17/OpenMM GPU expansion, official F@H announcement)
- **Jun 2016 / Sep 2016:** `103,853 TFLOPS` / `136,531 TFLOPS` (rev `2016-06-14` & `2018-06-17`)
- **Jun 2017 / Jun 2019:** `100,000 TFLOPS` / `98,700 TFLOPS` (rev `2017-06-30` & `2019-06-21`)
- **Apr 2020 (COVID-19 Peak):** `2,430,000 TFLOPS` x86-equiv (`2.43 ExaFLOPS`; `2,362,554 TFLOPS` on Apr 10, 2020; `~1,500,000 TFLOPS` / `1.5 ExaFLOPS` native) — officially surpassing the combined TOP500
- **Feb 2021:** `195,596 TFLOPS` x86-equiv (rev `2021-06-07`)
- **Mar 2023:** `29,838 TFLOPS` x86-equiv (rev `2023-06-29`)
- **Dec 2026:** `19,858 TFLOPS` x86-equiv / `9,930 TFLOPS` native (`api.foldingathome.org/os`, `2026-12-30`)

### 3.2 BOINC Projects & GIMPS (`boincstats.com`, `stats.free-dc.org`, `mersenne.org/primenet/`, Wikipedia revision archives)
- **2005–2006:** SETI@home `~80 TFLOPS` (UC Berkeley BOINC papers), Einstein@Home `70 TFLOPS` (APS World Year of Physics 2005 launch), GIMPS `22 TFLOPS` (Sep 2006 43rd Mersenne prime announcement).
- **2009–2010 (`rev 2009-06-24`, `rev 2010-06-29`):** SETI@home `528` → `684 TFLOPS`, Einstein@Home `150` → `181 TFLOPS`, Rosetta@home `~100 TFLOPS`, GIMPS `27 TFLOPS`.
- **Feb 2012 (`rev 2012-06-30`):** SETI@home `593.7`, MilkyWay@Home `555.4`, Einstein@Home `288.8`, GIMPS `78.0`, Rosetta@home `58.0`, LHC@home `0.28 TFLOPS`.
- **Apr–Aug 2013 (`rev 2014-06-18`):** PrimeGrid `2,943.5`, GPUGRID `2,569.2`, World Community Grid `1,850.1` (Help Conquer Cancer GPU campaign), MilkyWay@Home `1,175.0`, Einstein@Home `1,138.0 TFLOPS`.
- **Jan–Feb 2014 (`rev 2014-06-18`):** GIMPS `174.0`, Asteroids@home `135.1 TFLOPS`.
- **Nov 2015 – Jan 2016 (`rev 2016-06-14`):** GPUGRID `1,645.1`, PrimeGrid `1,227.0`, Einstein@Home `904.3`, SETI@home `821.8`, WCG `471.6`, MilkyWay@Home `401.6`, Asteroids@home `220.2`, Rosetta@home `123.5`, LHC@home `4.1 TFLOPS`; GIMPS `330 TFLOPS` (late 2015 PrimeNet).
- **Mar–May 2018 (`rev 2018-06-17`):** GPUGRID `1,965`, PrimeGrid `1,883`, SETI@home `892.2`, GIMPS `462.0 TFLOPS`.
- **Mar–May 2020 (`rev 2020-04-30`, `rev 2021-06-07`):** Rosetta@home `1,799` (COVID-19 spike), Einstein@Home `1,725`, MilkyWay@Home `1,439`, GIMPS `968.1` (`1,350` mid-2020, `1,584` Apr 2021), Asteroids@home `323.8`, LHC@home `20.1` (`43.8` May 2020); SETI@home enters hibernation Mar 31, 2020 (`0 TFLOPS`).
- **2022:** GIMPS `4,710 TFLOPS` (PrimeNet / Wikipedia).
- **Mar 2023 (`rev 2023-06-29`):** GIMPS `5,296.9`, Einstein@Home `4,098.6`, PrimeGrid `2,973.1`, MilkyWay@Home `2,048.2`, Amicable Numbers `1,529.2`, GPUGRID `422.4`, WCG `293.2`, Asteroids@home `55.0`, Rosetta@home `44.3` *(corrected from missing decimal point in Wikipedia's `44307` typo)*, LHC@home `40.4 TFLOPS`.
- **Dec 2026 (`GLOBAL_FLOPS_RANKING.md`, live `2026-12-30`):** GIMPS `19,823`, PrimeGrid `9,250`, Einstein@Home `7,250`, Amicable Numbers `5,250`, Kessler@home `2,995` (launched Nov 2026, non-OSS), WCG `415.5`, MilkyWay@Home `154.5`, Asteroids@home `119.0`, Climateprediction.net `97.0` (restricted Met Office UM / OpenIFS), LHC@home `12.7`, GPUGRID `0` (paused), Rosetta@home `0` (paused), SETI@home `0` (hibernated), Collatz Conjecture `0` (retired Jun 2022), POEM@Home `0` (retired Oct 2016).

### 3.3 Additional Historical Anchors (Collatz Conjecture, Climateprediction.net, POEM@Home, Kessler@home)
- **Collatz Conjecture (2009–2022, Retired):** `623.4 TFLOPS` (Feb 2012, `rev 2012-06-30`), `2,344.1 TFLOPS` (Nov 2015, `rev 2016-06-14`), `6,379.0 TFLOPS` (Jul 2017, `rev 2018-06-17`), `18,532.0 TFLOPS` (Mar 2020, `rev 2020-04-30` — note high BOINC GPU credit-scaling factor on Collatz), retired June 2022 (`0 TFLOPS`).
- **Climateprediction.net (2003–present, Closed / Restricted):** `~40 TFLOPS` (2005 BBC Climate Change Experiment era), `34.9 TFLOPS` (Feb 2012), `25.4 TFLOPS` (Jan 2016), `20.0 TFLOPS` (Mar 2020), `10.2 TFLOPS` (Mar 2023), `97.0 TFLOPS` (`2026-12-30` Free-DC live).
- **POEM@Home (2007–2016, Retired):** `107.8 TFLOPS` (Feb 2012), `~728 TFLOPS` (2013 OpenCL GPU peak), `534.0 TFLOPS` (Nov 2015), officially retired October 2016 (`0 TFLOPS`).
- **Kessler@home (Nov 2026–present, Closed / Restricted):** Public beta launched Nov 4, 2026 (`kesslerathome.org`); `2,995.0 TFLOPS` (`599M credits/day`, `2026-12-30` Free-DC live).

### 3.4 Completeness Audit (Excluded Non-Science / Sub-PFLOPS Projects)
All revisions of Wikipedia's *List of volunteer computing projects* (2009–2025) and live Free-DC rankings (`2026-12-30`) were audited for any other scientific or pure-math project exceeding ~1 PFLOPS historically. Cryptocurrency (`Bitcoin`, `Bitcoin Utopia`), non-scientific cipher/art/gaming projects (`distributed.net`, `Moo! Wrapper`, `Electric Sheep`, `Minecraft@Home`), and smaller sub-500 TFLOPS niche projects (`NFS@Home`, `NumberFields@Home`, `SRBase`, `SiDock@home`) are intentionally excluded to keep the visualization focused on the 16 historically major scientific and pure-math volunteer grids.
