/**
 * Dynamical Billiards — Curated Mathematical Challenges
 */

import { detectPeriodicOrbit } from './engine.js';

/**
 * Distance from point P to line segment AB.
 */
function pointToSegmentDist(px, py, ax, ay, bx, by) {
  const dx = bx - ax;
  const dy = by - ay;
  const l2 = dx * dx + dy * dy;
  if (l2 < 1e-12) return Math.hypot(px - ax, py - ay);
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l2));
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}

export const CHALLENGES = [
  {
    id: 'fagnano',
    number: 1,
    title: "Fagnano's Triangle",
    subtitle: 'Find a 3-bounce periodic orbit in an acute triangle',
    tableId: 'triangle',
    tableParams: { alpha: 60, beta: 55 },
    magneticB: 0,
    chaosMode: false,
    description:
      'Every acute triangle contains a unique minimal-perimeter inscribed triangle whose vertices are the feet of its three altitudes. Aim a trajectory that closes in exactly 3 bounces!',
    hint:
      'Connect the feet of two altitudes of the triangle (the points where perpendiculars from opposite vertices meet the sides). Or use "Show Fagnano Orbit" to study it first!',
    evaluate({ particle }) {
      if (!particle) {
        return { solved: false, progress: 0, statusText: 'Launch inside the acute triangle to find a period-3 orbit.' };
      }
      const det = particle.periodicOrbit || detectPeriodicOrbit(particle.bounceHistory, 0.045, 0.065);
      if (det && det.period === 3) {
        return {
          solved: true,
          progress: 1,
          statusText: `Solved! Period-3 Fagnano orbit found (length ${det.length.toFixed(3)}).`,
        };
      }
      const p = Math.min(0.85, particle.bounces / 6);
      return {
        solved: false,
        progress: p,
        statusText: det
          ? `Found period-${det.period} orbit — keep aiming for period 3!`
          : `Bounces: ${particle.bounces} — searching for a 3-bounce closed loop.`,
      };
    },
  },

  {
    id: 'ellipse-focus',
    number: 2,
    title: 'Focus-to-Focus Whispering',
    subtitle: 'Bounce between the two foci of an ellipse 5+ times',
    tableId: 'ellipse',
    tableParams: { eccentricity: 0.75 },
    magneticB: 0,
    chaosMode: false,
    description:
      'An ellipse reflects every ray passing through one focus directly through the other focus (the whispering-gallery optical property). Launch a ray through either focus and watch 5+ consecutive segments pass through the foci!',
    hint:
      'Start your drag directly on the left focus F₁ (or right focus F₂) and aim in any non-horizontal direction.',
    evaluate({ particle, table }) {
      if (!particle || !table.foci) {
        return { solved: false, progress: 0, statusText: 'Drag from one of the marked foci (F₁ or F₂) to launch.' };
      }
      const [f1, f2] = table.foci;
      let streak = 0;
      let maxStreak = 0;
      const tol = 0.045;
      for (const seg of particle.segments) {
        const d1 = pointToSegmentDist(f1.x, f1.y, seg.x1, seg.y1, seg.x2, seg.y2);
        const d2 = pointToSegmentDist(f2.x, f2.y, seg.x1, seg.y1, seg.x2, seg.y2);
        if (d1 <= tol || d2 <= tol) {
          streak++;
          if (streak > maxStreak) maxStreak = streak;
        } else {
          streak = 0;
        }
      }
      if (maxStreak >= 5) {
        return {
          solved: true,
          progress: 1,
          statusText: `Solved! ${maxStreak} consecutive focus-to-focus segments observed!`,
        };
      }
      return {
        solved: false,
        progress: Math.min(0.95, maxStreak / 5),
        statusText: `Focus-passing segments: ${maxStreak} / 5`,
      };
    },
  },

  {
    id: 'mushroom-trap',
    number: 3,
    title: 'Mushroom Integrable Trap',
    subtitle: 'Stay trapped in the semicircular cap for 30+ bounces',
    tableId: 'mushroom',
    tableParams: { stemWidthRatio: 0.7 },
    magneticB: 0,
    chaosMode: false,
    description:
      'Bunimovich\'s Mushroom has a sharp boundary between chaos and order. Launch a particle that stays strictly inside the semicircular cap for 30+ bounces without ever entering the rectangular stem!',
    hint:
      'Launch near the top of the semicircular cap almost tangentially (horizontally) so its circular caustic has radius larger than half the stem width (w/2 = 0.35).',
    evaluate({ particle }) {
      if (!particle) {
        return { solved: false, progress: 0, statusText: 'Launch in the upper semicircular cap.' };
      }
      // Check if any bounce entered the stem (y < -1e-3)
      const enteredStem = particle.bounceHistory.some(b => b.y < -1e-3) || particle.y < -1e-3;
      if (enteredStem) {
        return {
          solved: false,
          progress: 0,
          statusText: 'Entered the chaotic stem! Try aiming more tangentially near the outer rim of the cap.',
        };
      }
      const b = particle.bounces;
      if (b >= 30) {
        return {
          solved: true,
          progress: 1,
          statusText: `Solved! Trapped in the integrable cap for ${b} bounces!`,
        };
      }
      return {
        solved: false,
        progress: Math.min(0.98, b / 30),
        statusText: `Cap bounces without entering stem: ${b} / 30`,
      };
    },
  },

  {
    id: 'stadium-chaos',
    number: 4,
    title: 'Bunimovich Divergence',
    subtitle: 'Watch a 10⁻⁴ rad bundle spread >100× within 15 bounces',
    tableId: 'stadium',
    tableParams: { straightRatio: 1.6 },
    magneticB: 0,
    chaosMode: true,
    description:
      'Even without convex scatterers, the Bunimovich Stadium is strongly chaotic via defocusing. Launch a tightly collimated Chaos Bundle (Δθ = 10⁻⁴ rad) and watch it diverge by more than 100× within 15 bounces!',
    hint:
      'Chaos Bundle mode is already enabled! Launch diagonally so the bundle hits both semicircular end-caps instead of bouncing purely vertically between the flat walls.',
    evaluate({ bundle, bundleStats }) {
      if (!bundle || !bundleStats) {
        return { solved: false, progress: 0, statusText: 'Click & drag inside the stadium to launch the Chaos Bundle.' };
      }
      const { maxRatio, avgBounces } = bundleStats;
      if (maxRatio >= 100 && avgBounces <= 16.5) {
        return {
          solved: true,
          progress: 1,
          statusText: `Solved! Bundle spread reached ${Math.round(maxRatio)}× in ${avgBounces.toFixed(1)} bounces!`,
        };
      }
      if (avgBounces > 16.5 && maxRatio < 100) {
        return {
          solved: false,
          progress: Math.min(0.9, maxRatio / 100),
          statusText: `Spread was ${maxRatio.toFixed(1)}× after 15 bounces — avoid purely vertical bouncing!`,
        };
      }
      return {
        solved: false,
        progress: Math.min(0.95, maxRatio / 100),
        statusText: `Spread: ${maxRatio.toFixed(1)}× / 100× (avg bounces: ${avgBounces.toFixed(1)} / 15)`,
      };
    },
  },

  {
    id: 'sinai-periodic',
    number: 5,
    title: 'Sinai Periodic Orbit',
    subtitle: 'Find a short periodic orbit (period ≤ 6) in the Sinai billiard',
    tableId: 'sinai',
    tableParams: { scattererRadius: 0.42 },
    magneticB: 0,
    chaosMode: false,
    description:
      'Though almost every orbit in the Sinai billiard is chaotic, unstable periodic orbits are dense! Find a short periodic orbit (period ≤ 6) either bouncing in the corridor or reflecting symmetrically off the central scatterer.',
    hint:
      'Try launching purely vertically in the left/right corridor (x = ±0.7) for a period-2 orbit, or aim straight radially at the center (0, 0) from a midpoint of a wall!',
    evaluate({ particle }) {
      if (!particle) {
        return { solved: false, progress: 0, statusText: 'Launch inside the Sinai billiard to find a period ≤ 6 orbit.' };
      }
      const det = particle.periodicOrbit || detectPeriodicOrbit(particle.bounceHistory, 0.04, 0.06);
      if (det && det.period <= 6) {
        return {
          solved: true,
          progress: 1,
          statusText: `Solved! Found a period-${det.period} orbit in the Sinai billiard!`,
        };
      }
      return {
        solved: false,
        progress: Math.min(0.7, particle.bounces / 10),
        statusText: det
          ? `Found period-${det.period} orbit — aim for period ≤ 6.`
          : `Bounces: ${particle.bounces} — searching for a short closed orbit.`,
      };
    },
  },

  {
    id: 'obtuse-hunt',
    number: 6,
    title: 'Obtuse Triangle Hunt',
    subtitle: 'Find a periodic orbit in a 105° obtuse triangle',
    tableId: 'triangle',
    tableParams: { alpha: 37.5, beta: 37.5 }, // gamma = 105° isosceles obtuse triangle
    magneticB: 0,
    chaosMode: false,
    description:
      'Whether every obtuse triangle has a periodic billiard orbit is a famous open problem (proved up to ~112.3° by Schwartz & Hooper). Find a periodic orbit (period ≤ 12) in this 105° obtuse triangle!',
    hint:
      'Try launching vertically straight up/down near the center of symmetry, or perpendicular to one of the equal sides!',
    evaluate({ particle }) {
      if (!particle) {
        return { solved: false, progress: 0, statusText: 'Launch inside the 105° obtuse triangle.' };
      }
      const det = particle.periodicOrbit || detectPeriodicOrbit(particle.bounceHistory, 0.045, 0.065);
      if (det && det.period <= 12) {
        return {
          solved: true,
          progress: 1,
          statusText: `Solved! Found a period-${det.period} periodic orbit in the 105° obtuse triangle!`,
        };
      }
      return {
        solved: false,
        progress: Math.min(0.75, particle.bounces / 14),
        statusText: `Bounces: ${particle.bounces} — searching for a periodic orbit (period ≤ 12).`,
      };
    },
  },

  {
    id: 'magnetic-skip',
    number: 7,
    title: 'Magnetic Edge State',
    subtitle: 'Create a skipping orbit around the boundary with B > 0',
    tableId: 'circle',
    tableParams: { radius: 1.0 },
    magneticB: 3.0,
    chaosMode: false,
    description:
      'In a perpendicular magnetic field B > 0, charged particles curve into cyclotron arcs of radius R = 1/|B|. Launch near the wall to create a chiral "skipping-orbit" edge state (12+ consecutive boundary skips)!',
    hint:
      'With B ≈ 3.0, start near the outer boundary of the circle and launch roughly along the wall (or slightly outward) so the cyclotron arc repeatedly skips along the rim instead of forming an interior Larmor loop.',
    evaluate({ particle, magneticB }) {
      if (Math.abs(magneticB) < 0.5) {
        return { solved: false, progress: 0, statusText: 'Set Magnetic Field B ≥ 0.5 to curve trajectories.' };
      }
      if (!particle) {
        return { solved: false, progress: 0, statusText: 'Launch near the boundary to create a skipping edge state.' };
      }
      if (particle.isLoop) {
        return {
          solved: false,
          progress: 0,
          statusText: 'Trapped in an interior Larmor loop! Launch closer to the wall so the orbit skips along the boundary.',
        };
      }
      // Count bounces whose flight time is short (skipping along edge rather than crossing diameter)
      let skips = 0;
      for (let i = 1; i < particle.bounceHistory.length; i++) {
        const dt = particle.bounceHistory[i].totalTime - particle.bounceHistory[i - 1].totalTime;
        if (dt < 1.35) skips++;
      }
      if (skips >= 12) {
        return {
          solved: true,
          progress: 1,
          statusText: `Solved! Magnetic skipping edge state achieved (${skips} skips at B = ${magneticB.toFixed(1)})!`,
        };
      }
      return {
        solved: false,
        progress: Math.min(0.95, skips / 12),
        statusText: `Boundary skips: ${skips} / 12 (B = ${magneticB.toFixed(1)})`,
      };
    },
  },
];
