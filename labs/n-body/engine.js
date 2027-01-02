/**
 * N-Body Problem & Shape Space Physics Engine
 * Pure ES/CommonJS/Browser-compatible module (UMD-style export).
 *
 * Supports:
 *  - Newtonian 1/r gravity (2D & 3D)
 *  - General power-law 1/r^alpha potential (alpha in [0.1, 3.0], including Roberts's alpha=2 Saari counterexample)
 *  - 2D Logarithmic Point Vortices (first-order Hamiltonian with signed vorticities Gamma_k)
 *  - Curved S^2 (Unit Sphere) N-body with cotangent potential U = sum m_i m_j cot(d_ij)
 *  - Integrators: Symplectic Yoshida 4th-order, Adaptive Dormand-Prince RK45, Classical RK4
 *  - Exact Montgomery Shape Sphere S^2 projection (Jacobi coordinates + Hopf map)
 *  - Live Syzygy crossing detection & middle-body word extraction
 *  - Agekyan-Anosova free-fall curvilinear triangle domain D
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.NBodyEngine = factory();
  }
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const BODY_COLORS = [
    '#ffd479', // luminous gold
    '#6fd3c1', // luminous teal
    '#86aef8', // sky blue
    '#d597f2', // lavender
    '#f2f0e9', // warm white
    '#f59e7a', // coral
    '#93e9be', // mint
    '#fca5a5', // soft rose
  ];

  // Yoshida 4th-order symplectic coefficients
  const CBRT2 = Math.cbrt(2);
  const Y_W1 = 1 / (2 - CBRT2);
  const Y_W0 = -CBRT2 / (2 - CBRT2);
  const Y_C = [Y_W1 / 2, (Y_W0 + Y_W1) / 2, (Y_W0 + Y_W1) / 2, Y_W1 / 2];
  const Y_D = [Y_W1, Y_W0, Y_W1];

  // Dormand-Prince RK45 tableau
  const DP_A21 = 1 / 5;
  const DP_A31 = 3 / 40, DP_A32 = 9 / 40;
  const DP_A41 = 44 / 45, DP_A42 = -56 / 15, DP_A43 = 32 / 9;
  const DP_A51 = 19372 / 6561, DP_A52 = -25360 / 2187, DP_A53 = 64448 / 6561, DP_A54 = -212 / 729;
  const DP_A61 = 9017 / 3168, DP_A62 = -355 / 33, DP_A63 = 46732 / 5247, DP_A64 = 49 / 176, DP_A65 = -5103 / 18656;
  const DP_B1 = 35 / 384, DP_B3 = 500 / 1113, DP_B4 = 125 / 192, DP_B5 = -2187 / 6784, DP_B6 = 11 / 84;
  // Error coefficients (5th - 4th order)
  const DP_E1 = 71 / 57600, DP_E3 = -71 / 16695, DP_E4 = 71 / 1920, DP_E5 = -17253 / 339200, DP_E6 = 22 / 525, DP_E7 = -1 / 40;

  function cloneBodies(bodies) {
    return bodies.map((b, idx) => ({
      id: b.id != null ? b.id : idx + 1,
      m: b.m,
      x: b.x || 0,
      y: b.y || 0,
      z: b.z || 0,
      vx: b.vx || 0,
      vy: b.vy || 0,
      vz: b.vz || 0,
      color: b.color || BODY_COLORS[idx % BODY_COLORS.length],
    }));
  }

  /**
   * Compute accelerations for 2nd-order modes ('newton', 'powerlaw', 'sphere').
   * Returns flat array [ax0, ay0, az0, ax1, ay1, az1, ...]
   */
  function computeAccelerations(bodies, opts) {
    const mode = (opts && opts.mode) || 'newton';
    const alpha = mode === 'newton' ? 1.0 : ((opts && opts.alpha != null) ? opts.alpha : 1.0);
    const softening = (opts && opts.softening != null) ? opts.softening : 0.0;
    const eps2 = softening * softening;
    const n = bodies.length;
    const acc = new Float64Array(n * 3);

    if (mode === 'sphere') {
      // Curved S^2 cotangent potential:
      // q_i'' = sum_{j!=i} m_j (q_j - (q_i . q_j) q_i) / (1 - (q_i . q_j)^2)^(3/2) - |v_i|^2 q_i
      for (let i = 0; i < n; i++) {
        const bi = bodies[i];
        let ax = 0, ay = 0, az = 0;
        for (let j = 0; j < n; j++) {
          if (i === j) continue;
          const bj = bodies[j];
          const dot = bi.x * bj.x + bi.y * bj.y + bi.z * bj.z;
          const sin2 = Math.max(1 - dot * dot + eps2, 1e-12);
          const invSin3 = bj.m / (sin2 * Math.sqrt(sin2));
          ax += (bj.x - dot * bi.x) * invSin3;
          ay += (bj.y - dot * bi.y) * invSin3;
          az += (bj.z - dot * bi.z) * invSin3;
        }
        const v2 = bi.vx * bi.vx + bi.vy * bi.vy + bi.vz * bi.vz;
        acc[i * 3] = ax - v2 * bi.x;
        acc[i * 3 + 1] = ay - v2 * bi.y;
        acc[i * 3 + 2] = az - v2 * bi.z;
      }
      return acc;
    }

    // Newtonian (alpha = 1) or General Power-Law U = sum m_i m_j / r^alpha
    // a_i = alpha * sum_{j!=i} m_j (q_j - q_i) / (r^2 + eps^2)^((alpha + 2)/2)
    const exp = (alpha + 2) / 2;
    for (let i = 0; i < n; i++) {
      const bi = bodies[i];
      for (let j = i + 1; j < n; j++) {
        const bj = bodies[j];
        const dx = bj.x - bi.x;
        const dy = bj.y - bi.y;
        const dz = bj.z - bi.z;
        const r2 = dx * dx + dy * dy + dz * dz + eps2;
        if (r2 < 1e-18) continue;
        let inv;
        if (alpha === 1.0) {
          inv = 1.0 / (r2 * Math.sqrt(r2));
        } else if (alpha === 2.0) {
          inv = 2.0 / (r2 * r2);
        } else {
          inv = alpha * Math.pow(r2, -exp);
        }
        const fx = dx * inv;
        const fy = dy * inv;
        const fz = dz * inv;
        acc[i * 3] += bj.m * fx;
        acc[i * 3 + 1] += bj.m * fy;
        acc[i * 3 + 2] += bj.m * fz;
        acc[j * 3] -= bi.m * fx;
        acc[j * 3 + 1] -= bi.m * fy;
        acc[j * 3 + 2] -= bi.m * fz;
      }
    }
    return acc;
  }

  /**
   * Compute 2D point-vortex velocities:
   * dx_k/dt = -(1 / 2pi) sum_{j!=k} Gamma_j (y_k - y_j) / r_kj^2
   * dy_k/dt = +(1 / 2pi) sum_{j!=k} Gamma_j (x_k - x_j) / r_kj^2
   */
  function computeVortexVelocities(bodies, opts) {
    const softening = (opts && opts.softening != null) ? opts.softening : 0.0;
    const eps2 = softening * softening;
    const n = bodies.length;
    const vel = new Float64Array(n * 3);
    const inv2Pi = 1 / (2 * Math.PI);

    for (let i = 0; i < n; i++) {
      const bi = bodies[i];
      let vx = 0, vy = 0;
      for (let j = 0; j < n; j++) {
        if (i === j) continue;
        const bj = bodies[j];
        const dx = bi.x - bj.x;
        const dy = bi.y - bj.y;
        const r2 = dx * dx + dy * dy + eps2;
        if (r2 < 1e-18) continue;
        const fac = (bj.m * inv2Pi) / r2;
        vx -= dy * fac;
        vy += dx * fac;
      }
      vel[i * 3] = vx;
      vel[i * 3 + 1] = vy;
      vel[i * 3 + 2] = 0;
    }
    return vel;
  }

  /**
   * Project positions onto unit sphere S^2 and velocities onto tangent plane.
   */
  function projectToSphere(bodies) {
    for (let i = 0; i < bodies.length; i++) {
      const b = bodies[i];
      const norm = Math.hypot(b.x, b.y, b.z);
      if (norm > 1e-12) {
        b.x /= norm;
        b.y /= norm;
        b.z /= norm;
      }
      const qv = b.x * b.vx + b.y * b.vy + b.z * b.vz;
      b.vx -= qv * b.x;
      b.vy -= qv * b.y;
      b.vz -= qv * b.z;
    }
  }

  /**
   * Symplectic Yoshida 4th-order step (for 'newton' and 'powerlaw').
   */
  function stepYoshida4(bodies, dt, opts) {
    const n = bodies.length;
    for (let s = 0; s < 3; s++) {
      const cdt = Y_C[s] * dt;
      for (let i = 0; i < n; i++) {
        bodies[i].x += bodies[i].vx * cdt;
        bodies[i].y += bodies[i].vy * cdt;
        bodies[i].z += bodies[i].vz * cdt;
      }
      const acc = computeAccelerations(bodies, opts);
      const ddt = Y_D[s] * dt;
      for (let i = 0; i < n; i++) {
        bodies[i].vx += acc[i * 3] * ddt;
        bodies[i].vy += acc[i * 3 + 1] * ddt;
        bodies[i].vz += acc[i * 3 + 2] * ddt;
      }
    }
    const c4dt = Y_C[3] * dt;
    for (let i = 0; i < n; i++) {
      bodies[i].x += bodies[i].vx * c4dt;
      bodies[i].y += bodies[i].vy * c4dt;
      bodies[i].z += bodies[i].vz * c4dt;
    }
  }

  /**
   * Classical RK4 step (supports all modes: newton, powerlaw, vortex, sphere).
   */
  function stepRK4(bodies, dt, opts) {
    const mode = (opts && opts.mode) || 'newton';
    const n = bodies.length;

    if (mode === 'vortex') {
      const k1 = computeVortexVelocities(bodies, opts);
      const tmp = cloneBodies(bodies);
      for (let i = 0; i < n; i++) {
        tmp[i].x = bodies[i].x + 0.5 * dt * k1[i * 3];
        tmp[i].y = bodies[i].y + 0.5 * dt * k1[i * 3 + 1];
      }
      const k2 = computeVortexVelocities(tmp, opts);
      for (let i = 0; i < n; i++) {
        tmp[i].x = bodies[i].x + 0.5 * dt * k2[i * 3];
        tmp[i].y = bodies[i].y + 0.5 * dt * k2[i * 3 + 1];
      }
      const k3 = computeVortexVelocities(tmp, opts);
      for (let i = 0; i < n; i++) {
        tmp[i].x = bodies[i].x + dt * k3[i * 3];
        tmp[i].y = bodies[i].y + dt * k3[i * 3 + 1];
      }
      const k4 = computeVortexVelocities(tmp, opts);
      for (let i = 0; i < n; i++) {
        const vx = (k1[i * 3] + 2 * k2[i * 3] + 2 * k3[i * 3] + k4[i * 3]) / 6;
        const vy = (k1[i * 3 + 1] + 2 * k2[i * 3 + 1] + 2 * k3[i * 3 + 1] + k4[i * 3 + 1]) / 6;
        bodies[i].x += dt * vx;
        bodies[i].y += dt * vy;
        bodies[i].z = 0;
        bodies[i].vx = vx;
        bodies[i].vy = vy;
        bodies[i].vz = 0;
      }
      return;
    }

    // Second-order RK4 (newton, powerlaw, sphere)
    const a1 = computeAccelerations(bodies, opts);
    const tmp = cloneBodies(bodies);
    const v1x = new Float64Array(n), v1y = new Float64Array(n), v1z = new Float64Array(n);
    for (let i = 0; i < n; i++) {
      v1x[i] = bodies[i].vx; v1y[i] = bodies[i].vy; v1z[i] = bodies[i].vz;
      tmp[i].x = bodies[i].x + 0.5 * dt * v1x[i];
      tmp[i].y = bodies[i].y + 0.5 * dt * v1y[i];
      tmp[i].z = bodies[i].z + 0.5 * dt * v1z[i];
      tmp[i].vx = bodies[i].vx + 0.5 * dt * a1[i * 3];
      tmp[i].vy = bodies[i].vy + 0.5 * dt * a1[i * 3 + 1];
      tmp[i].vz = bodies[i].vz + 0.5 * dt * a1[i * 3 + 2];
    }

    const a2 = computeAccelerations(tmp, opts);
    const v2x = new Float64Array(n), v2y = new Float64Array(n), v2z = new Float64Array(n);
    for (let i = 0; i < n; i++) {
      v2x[i] = tmp[i].vx; v2y[i] = tmp[i].vy; v2z[i] = tmp[i].vz;
      tmp[i].x = bodies[i].x + 0.5 * dt * v2x[i];
      tmp[i].y = bodies[i].y + 0.5 * dt * v2y[i];
      tmp[i].z = bodies[i].z + 0.5 * dt * v2z[i];
      tmp[i].vx = bodies[i].vx + 0.5 * dt * a2[i * 3];
      tmp[i].vy = bodies[i].vy + 0.5 * dt * a2[i * 3 + 1];
      tmp[i].vz = bodies[i].vz + 0.5 * dt * a2[i * 3 + 2];
    }

    const a3 = computeAccelerations(tmp, opts);
    const v3x = new Float64Array(n), v3y = new Float64Array(n), v3z = new Float64Array(n);
    for (let i = 0; i < n; i++) {
      v3x[i] = tmp[i].vx; v3y[i] = tmp[i].vy; v3z[i] = tmp[i].vz;
      tmp[i].x = bodies[i].x + dt * v3x[i];
      tmp[i].y = bodies[i].y + dt * v3y[i];
      tmp[i].z = bodies[i].z + dt * v3z[i];
      tmp[i].vx = bodies[i].vx + dt * a3[i * 3];
      tmp[i].vy = bodies[i].vy + dt * a3[i * 3 + 1];
      tmp[i].vz = bodies[i].vz + dt * a3[i * 3 + 2];
    }

    const a4 = computeAccelerations(tmp, opts);
    for (let i = 0; i < n; i++) {
      const v4x = tmp[i].vx, v4y = tmp[i].vy, v4z = tmp[i].vz;
      bodies[i].x += (dt / 6) * (v1x[i] + 2 * v2x[i] + 2 * v3x[i] + v4x);
      bodies[i].y += (dt / 6) * (v1y[i] + 2 * v2y[i] + 2 * v3y[i] + v4y);
      bodies[i].z += (dt / 6) * (v1z[i] + 2 * v2z[i] + 2 * v3z[i] + v4z);
      bodies[i].vx += (dt / 6) * (a1[i * 3] + 2 * a2[i * 3] + 2 * a3[i * 3] + a4[i * 3]);
      bodies[i].vy += (dt / 6) * (a1[i * 3 + 1] + 2 * a2[i * 3 + 1] + 2 * a3[i * 3 + 1] + a4[i * 3 + 1]);
      bodies[i].vz += (dt / 6) * (a1[i * 3 + 2] + 2 * a2[i * 3 + 2] + 2 * a3[i * 3 + 2] + a4[i * 3 + 2]);
    }

    if (mode === 'sphere') {
      projectToSphere(bodies);
    }
  }

  /**
   * Pack/unpack state vector for RK45 Dormand-Prince.
   */
  function evalRHS(y, bodiesTemplate, opts) {
    const mode = (opts && opts.mode) || 'newton';
    const n = bodiesTemplate.length;
    const tmp = bodiesTemplate.map((b, i) => {
      if (mode === 'vortex') {
        return { m: b.m, x: y[i * 2], y: y[i * 2 + 1], z: 0, vx: 0, vy: 0, vz: 0 };
      }
      const o = i * 6;
      return { m: b.m, x: y[o], y: y[o + 1], z: y[o + 2], vx: y[o + 3], vy: y[o + 4], vz: y[o + 5] };
    });

    if (mode === 'vortex') {
      const vel = computeVortexVelocities(tmp, opts);
      const dy = new Float64Array(n * 2);
      for (let i = 0; i < n; i++) {
        dy[i * 2] = vel[i * 3];
        dy[i * 2 + 1] = vel[i * 3 + 1];
      }
      return dy;
    }

    const acc = computeAccelerations(tmp, opts);
    const dy = new Float64Array(n * 6);
    for (let i = 0; i < n; i++) {
      const o = i * 6;
      dy[o] = y[o + 3];
      dy[o + 1] = y[o + 4];
      dy[o + 2] = y[o + 5];
      dy[o + 3] = acc[i * 3];
      dy[o + 4] = acc[i * 3 + 1];
      dy[o + 5] = acc[i * 3 + 2];
    }
    return dy;
  }

  /**
   * Adaptive Dormand-Prince RK45 integrator advancing by total time dt.
   */
  function stepRK45(bodies, dt, opts) {
    const mode = (opts && opts.mode) || 'newton';
    const tol = (opts && opts.tol != null) ? opts.tol : 1e-10;
    const n = bodies.length;
    const dim = mode === 'vortex' ? n * 2 : n * 6;

    const y = new Float64Array(dim);
    for (let i = 0; i < n; i++) {
      const b = bodies[i];
      if (mode === 'vortex') {
        y[i * 2] = b.x;
        y[i * 2 + 1] = b.y;
      } else {
        const o = i * 6;
        y[o] = b.x; y[o + 1] = b.y; y[o + 2] = b.z;
        y[o + 3] = b.vx; y[o + 4] = b.vy; y[o + 5] = b.vz;
      }
    }

    let t = 0;
    let h = dt;
    const hMin = Math.max(Math.abs(dt) * 1e-8, 1e-10);
    const maxSubsteps = 10000;
    let substeps = 0;
    const yt = new Float64Array(dim);
    const yNew = new Float64Array(dim);

    while (t < dt - 1e-14 && substeps < maxSubsteps) {
      substeps++;
      if (t + h > dt) h = dt - t;

      const k1 = evalRHS(y, bodies, opts);
      for (let i = 0; i < dim; i++) yt[i] = y[i] + h * DP_A21 * k1[i];
      const k2 = evalRHS(yt, bodies, opts);
      for (let i = 0; i < dim; i++) yt[i] = y[i] + h * (DP_A31 * k1[i] + DP_A32 * k2[i]);
      const k3 = evalRHS(yt, bodies, opts);
      for (let i = 0; i < dim; i++) yt[i] = y[i] + h * (DP_A41 * k1[i] + DP_A42 * k2[i] + DP_A43 * k3[i]);
      const k4 = evalRHS(yt, bodies, opts);
      for (let i = 0; i < dim; i++) yt[i] = y[i] + h * (DP_A51 * k1[i] + DP_A52 * k2[i] + DP_A53 * k3[i] + DP_A54 * k4[i]);
      const k5 = evalRHS(yt, bodies, opts);
      for (let i = 0; i < dim; i++) yt[i] = y[i] + h * (DP_A61 * k1[i] + DP_A62 * k2[i] + DP_A63 * k3[i] + DP_A64 * k4[i] + DP_A65 * k5[i]);
      const k6 = evalRHS(yt, bodies, opts);

      for (let i = 0; i < dim; i++) {
        yNew[i] = y[i] + h * (DP_B1 * k1[i] + DP_B3 * k3[i] + DP_B4 * k4[i] + DP_B5 * k5[i] + DP_B6 * k6[i]);
      }
      const k7 = evalRHS(yNew, bodies, opts);

      let errNorm = 0;
      for (let i = 0; i < dim; i++) {
        const err = h * (DP_E1 * k1[i] + DP_E3 * k3[i] + DP_E4 * k4[i] + DP_E5 * k5[i] + DP_E6 * k6[i] + DP_E7 * k7[i]);
        const scale = tol + tol * Math.max(Math.abs(y[i]), Math.abs(yNew[i]));
        const r = err / scale;
        errNorm += r * r;
      }
      errNorm = Math.sqrt(errNorm / dim);

      if (errNorm <= 1.0 || h <= hMin) {
        y.set(yNew);
        t += h;
        const fac = errNorm === 0 ? 2.0 : Math.min(2.0, Math.max(0.2, 0.9 * Math.pow(errNorm, -0.2)));
        h = Math.max(hMin, Math.min(dt, h * fac));
      } else {
        const fac = Math.max(0.1, 0.9 * Math.pow(errNorm, -0.25));
        h = Math.max(hMin, h * fac);
      }
    }

    if (mode === 'vortex') {
      const vel = evalRHS(y, bodies, opts);
      for (let i = 0; i < n; i++) {
        bodies[i].x = y[i * 2];
        bodies[i].y = y[i * 2 + 1];
        bodies[i].z = 0;
        bodies[i].vx = vel[i * 2];
        bodies[i].vy = vel[i * 2 + 1];
        bodies[i].vz = 0;
      }
    } else {
      for (let i = 0; i < n; i++) {
        const o = i * 6;
        bodies[i].x = y[o]; bodies[i].y = y[o + 1]; bodies[i].z = y[o + 2];
        bodies[i].vx = y[o + 3]; bodies[i].vy = y[o + 4]; bodies[i].vz = y[o + 5];
      }
      if (mode === 'sphere') {
        projectToSphere(bodies);
      }
    }
  }

  /**
   * Unified step dispatcher.
   */
  function step(bodies, dt, opts) {
    const mode = (opts && opts.mode) || 'newton';
    const integrator = (opts && opts.integrator) || (mode === 'vortex' || mode === 'sphere' ? 'rk4' : 'yoshida4');

    if (integrator === 'rk45') {
      stepRK45(bodies, dt, opts);
    } else if (integrator === 'rk4' || mode === 'vortex' || mode === 'sphere') {
      stepRK4(bodies, dt, opts);
    } else {
      stepYoshida4(bodies, dt, opts);
    }
  }

  /**
   * Compute physical diagnostics & conserved quantities:
   * - For newton / powerlaw / sphere: T, U, H = T - U, J = (Jx, Jy, Jz), |J|, I (moment of inertia), com
   * - For vortex: H, Px, Py, L (angular impulse), totalGamma, I
   */
  function computeDiagnostics(bodies, opts) {
    const mode = (opts && opts.mode) || 'newton';
    const alpha = mode === 'newton' ? 1.0 : ((opts && opts.alpha != null) ? opts.alpha : 1.0);
    const softening = (opts && opts.softening != null) ? opts.softening : 0.0;
    const eps2 = softening * softening;
    const n = bodies.length;

    if (mode === 'vortex') {
      let H = 0;
      let Px = 0, Py = 0, L = 0, totalGamma = 0;
      for (let i = 0; i < n; i++) {
        const bi = bodies[i];
        totalGamma += bi.m;
        Px += bi.m * bi.x;
        Py += bi.m * bi.y;
        L += bi.m * (bi.x * bi.x + bi.y * bi.y);
        for (let j = i + 1; j < n; j++) {
          const bj = bodies[j];
          const dx = bi.x - bj.x;
          const dy = bi.y - bj.y;
          const r2 = Math.max(dx * dx + dy * dy + eps2, 1e-18);
          H -= (bi.m * bj.m / (4 * Math.PI)) * Math.log(r2);
        }
      }
      // Geometric moment of inertia about origin for display
      let I = 0;
      for (let i = 0; i < n; i++) {
        I += Math.abs(bodies[i].m) * (bodies[i].x * bodies[i].x + bodies[i].y * bodies[i].y);
      }
      return {
        mode: 'vortex',
        H,
        Px,
        Py,
        L,
        J: L,
        Jx: 0,
        Jy: 0,
        Jz: L,
        I,
        totalGamma,
      };
    }

    let totalMass = 0;
    let cx = 0, cy = 0, cz = 0;
    let T = 0;
    let Jx = 0, Jy = 0, Jz = 0;

    for (let i = 0; i < n; i++) {
      const b = bodies[i];
      totalMass += b.m;
      cx += b.m * b.x;
      cy += b.m * b.y;
      cz += b.m * b.z;
      T += 0.5 * b.m * (b.vx * b.vx + b.vy * b.vy + b.vz * b.vz);
      Jx += b.m * (b.y * b.vz - b.z * b.vy);
      Jy += b.m * (b.z * b.vx - b.x * b.vz);
      Jz += b.m * (b.x * b.vy - b.y * b.vx);
    }

    if (totalMass > 0) {
      cx /= totalMass; cy /= totalMass; cz /= totalMass;
    }

    let I = 0;
    for (let i = 0; i < n; i++) {
      const b = bodies[i];
      const dx = b.x - cx, dy = b.y - cy, dz = b.z - cz;
      I += b.m * (dx * dx + dy * dy + dz * dz);
    }

    let U = 0;
    let minDist = Infinity;
    for (let i = 0; i < n; i++) {
      const bi = bodies[i];
      for (let j = i + 1; j < n; j++) {
        const bj = bodies[j];
        if (mode === 'sphere') {
          const dot = Math.max(-1 + 1e-12, Math.min(1 - 1e-12, bi.x * bj.x + bi.y * bj.y + bi.z * bj.z));
          const sinD = Math.sqrt(Math.max(1 - dot * dot, 1e-12));
          U += bi.m * bj.m * (dot / sinD);
          const d = Math.acos(dot);
          if (d < minDist) minDist = d;
        } else {
          const dx = bj.x - bi.x, dy = bj.y - bi.y, dz = bj.z - bi.z;
          const r2 = dx * dx + dy * dy + dz * dz + eps2;
          const r = Math.sqrt(r2);
          if (r < minDist) minDist = r;
          if (alpha === 1.0) {
            U += (bi.m * bj.m) / r;
          } else if (alpha === 2.0) {
            U += (bi.m * bj.m) / r2;
          } else {
            U += (bi.m * bj.m) * Math.pow(r2, -alpha / 2);
          }
        }
      }
    }

    const H = T - U;
    const Jmag = Math.hypot(Jx, Jy, Jz);
    return {
      mode,
      T,
      U,
      H,
      Jx,
      Jy,
      Jz,
      J: Jmag,
      I,
      minDist,
      com: { x: cx, y: cy, z: cz },
    };
  }

  /**
   * Montgomery Shape Sphere S^2 projection for N = 3 bodies.
   * Uses mass-weighted Jacobi coordinates (w1, w2) and the Hopf map:
   *   s1 = (|w1|^2 - |w2|^2) / I
   *   s2 = 2 (w1 . w2) / I
   *   s3 = 2 (w1 x w2) / I   (signed in 2D; signed by z-orientation in 3D)
   *
   * Returns { x: s1, y: s2, z: s3, I, area } on the unit sphere x^2 + y^2 + z^2 = 1.
   */
  function computeShapeSphere(bodies) {
    if (!bodies || bodies.length !== 3) return null;
    const b1 = bodies[0], b2 = bodies[1], b3 = bodies[2];
    const m1 = Math.abs(b1.m) || 1;
    const m2 = Math.abs(b2.m) || 1;
    const m3 = Math.abs(b3.m) || 1;

    const mu1 = (m1 * m2) / (m1 + m2);
    const mu2 = (m3 * (m1 + m2)) / (m1 + m2 + m3);
    const s1f = Math.sqrt(mu1);
    const s2f = Math.sqrt(mu2);

    const cm12x = (m1 * b1.x + m2 * b2.x) / (m1 + m2);
    const cm12y = (m1 * b1.y + m2 * b2.y) / (m1 + m2);
    const cm12z = (m1 * b1.z + m2 * b2.z) / (m1 + m2);

    const w1x = s1f * (b2.x - b1.x);
    const w1y = s1f * (b2.y - b1.y);
    const w1z = s1f * (b2.z - b1.z);

    const w2x = s2f * (b3.x - cm12x);
    const w2y = s2f * (b3.y - cm12y);
    const w2z = s2f * (b3.z - cm12z);

    const n1 = w1x * w1x + w1y * w1y + w1z * w1z;
    const n2 = w2x * w2x + w2y * w2y + w2z * w2z;
    const I = n1 + n2;
    if (I < 1e-18) {
      return { x: 0, y: 0, z: 0, I: 0, area: 0 };
    }

    const dot = w1x * w2x + w1y * w2y + w1z * w2z;
    const cx = w1y * w2z - w1z * w2y;
    const cy = w1z * w2x - w1x * w2z;
    const cz = w1x * w2y - w1y * w2x;

    // For planar motion, cx = cy = 0 so cz is the exact signed cross product.
    // For 3D motion, use magnitude of cross product with sign from cz (or b3.z if cz === 0).
    let signedCross;
    if (Math.abs(cx) < 1e-12 && Math.abs(cy) < 1e-12) {
      signedCross = cz;
    } else {
      const mag = Math.hypot(cx, cy, cz);
      const sgn = cz !== 0 ? Math.sign(cz) : (b3.z >= 0 ? 1 : -1);
      signedCross = sgn * mag;
    }

    return {
      x: (n1 - n2) / I,
      y: (2 * dot) / I,
      z: (2 * signedCross) / I,
      I,
      area: signedCross,
    };
  }

  /**
   * Compute the exact positions of the 3 binary collision punctures C12, C23, C31
   * and the 2 Lagrange equilateral poles L+, L- on the Montgomery Shape Sphere
   * for the current masses [m1, m2, m3].
   */
  function getShapeSphereLandmarks(bodies) {
    const m1 = bodies && bodies[0] ? (Math.abs(bodies[0].m) || 1) : 1;
    const m2 = bodies && bodies[1] ? (Math.abs(bodies[1].m) || 1) : 1;
    const m3 = bodies && bodies[2] ? (Math.abs(bodies[2].m) || 1) : 1;

    const c12 = computeShapeSphere([
      { m: m1, x: 0, y: 0, z: 0 },
      { m: m2, x: 0, y: 0, z: 0 },
      { m: m3, x: 1, y: 0, z: 0 },
    ]);
    const c23 = computeShapeSphere([
      { m: m1, x: 0, y: 0, z: 0 },
      { m: m2, x: 1, y: 0, z: 0 },
      { m: m3, x: 1, y: 0, z: 0 },
    ]);
    const c31 = computeShapeSphere([
      { m: m1, x: 0, y: 0, z: 0 },
      { m: m2, x: 1, y: 0, z: 0 },
      { m: m3, x: 0, y: 0, z: 0 },
    ]);
    const lPlus = computeShapeSphere([
      { m: m1, x: -0.5, y: 0, z: 0 },
      { m: m2, x: 0.5, y: 0, z: 0 },
      { m: m3, x: 0, y: Math.sqrt(3) / 2, z: 0 },
    ]);
    const lMinus = computeShapeSphere([
      { m: m1, x: -0.5, y: 0, z: 0 },
      { m: m2, x: 0.5, y: 0, z: 0 },
      { m: m3, x: 0, y: -Math.sqrt(3) / 2, z: 0 },
    ]);

    return {
      C12: { x: c12.x, y: c12.y, z: 0, label: 'C₁₂' },
      C23: { x: c23.x, y: c23.y, z: 0, label: 'C₂₃' },
      C31: { x: c31.x, y: c31.y, z: 0, label: 'C₃₁' },
      Lplus: { x: lPlus.x, y: lPlus.y, z: lPlus.z, label: 'L₊' },
      Lminus: { x: lMinus.x, y: lMinus.y, z: lMinus.z, label: 'L₋' },
    };
  }

  /**
   * Detect a syzygy (collinear crossing, s3 changes sign) between prevBodies and currBodies.
   * Returns null if no crossing, or { middleBody: 1|2|3, tau, point } where middleBody is
   * the 1-indexed body lying between the other two at the collinear instant.
   */
  function detectSyzygy(prevBodies, currBodies, prevShape, currShape) {
    if (!prevBodies || !currBodies || prevBodies.length !== 3 || currBodies.length !== 3) {
      return null;
    }
    const ps = prevShape || computeShapeSphere(prevBodies);
    const cs = currShape || computeShapeSphere(currBodies);
    if (!ps || !cs) return null;

    // Strict sign change across z = 0 (ignore tiny numerical chatter near 0)
    const z0 = ps.z;
    const z1 = cs.z;
    if (z0 === 0 || z1 === 0) return null;
    if ((z0 > 0 && z1 > 0) || (z0 < 0 && z1 < 0)) return null;

    const tau = Math.abs(z0) / (Math.abs(z0) + Math.abs(z1));
    const q = [0, 1, 2].map((i) => ({
      x: prevBodies[i].x + tau * (currBodies[i].x - prevBodies[i].x),
      y: prevBodies[i].y + tau * (currBodies[i].y - prevBodies[i].y),
      z: prevBodies[i].z + tau * (currBodies[i].z - prevBodies[i].z),
    }));

    const d12 = Math.hypot(q[0].x - q[1].x, q[0].y - q[1].y, q[0].z - q[1].z);
    const d23 = Math.hypot(q[1].x - q[2].x, q[1].y - q[2].y, q[1].z - q[2].z);
    const d31 = Math.hypot(q[2].x - q[0].x, q[2].y - q[0].y, q[2].z - q[0].z);

    let middleBody;
    if (d23 >= d12 && d23 >= d31) {
      middleBody = 1; // 2 and 3 are outermost => 1 is in the middle
    } else if (d31 >= d12 && d31 >= d23) {
      middleBody = 2; // 3 and 1 are outermost => 2 is in the middle
    } else {
      middleBody = 3; // 1 and 2 are outermost => 3 is in the middle
    }

    const sx = ps.x + tau * (cs.x - ps.x);
    const sy = ps.y + tau * (cs.y - ps.y);
    const sn = Math.hypot(sx, sy) || 1;
    return {
      middleBody,
      tau,
      point: { x: sx / sn, y: sy / sn, z: 0 },
    };
  }

  /**
   * Agekyan-Anosova free-fall map:
   * Domain D: xi in [0, 0.5], eta >= 0, (xi + 0.5)^2 + eta^2 <= 1.
   * Returns 3 equal-mass zero-velocity bodies shifted to the center-of-mass frame.
   */
  function isInsideAgekyanAnosova(xi, eta) {
    if (xi < -1e-9 || xi > 0.5 + 1e-9 || eta < -1e-9) return false;
    const dx = xi + 0.5;
    return dx * dx + eta * eta <= 1.0 + 1e-9;
  }

  function agekyanAnosovaToBodies(xi, eta, scale) {
    const s = scale != null ? scale : 1.5;
    // Clamp into D safely
    const cXi = Math.max(0, Math.min(0.5, xi));
    const maxEta = Math.sqrt(Math.max(0, 1 - (cXi + 0.5) * (cXi + 0.5)));
    const cEta = Math.max(0.02, Math.min(maxEta, eta));

    const raw = [
      { x: -0.5 * s, y: 0 },
      { x: 0.5 * s, y: 0 },
      { x: cXi * s, y: cEta * s },
    ];
    const cx = (raw[0].x + raw[1].x + raw[2].x) / 3;
    const cy = (raw[0].y + raw[1].y + raw[2].y) / 3;

    return raw.map((p, idx) => ({
      id: idx + 1,
      m: 1.0,
      x: p.x - cx,
      y: p.y - cy,
      z: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      color: BODY_COLORS[idx],
    }));
  }

  /**
   * Curated Presets (11 presets covering all force laws, geometries, and landmark orbits).
   */
  function getPresets() {
    const sqrt3 = Math.sqrt(3);

    // Lagrange equilateral speed for m=1, R=1
    const vLag = Math.pow(3, -0.25);

    // Euler collinear omega for m=1 at (-1,0), (0,0), (1,0)
    const wEuler = Math.sqrt(1.25);

    // Roberts alpha=2 4-body equal-mass Saari counterexample (oscillating 3D rhombus / Hip-Hop)
    // I(t) === 4.000000 for all t, H === 0, non-rigidly oscillating pairwise distances!
    const wRob = 0.85;
    const vzRob = Math.sqrt(2.5 / 2 - wRob * wRob); // sqrt(1.25 - 0.7225) = sqrt(0.5275)

    // Curved S^2 relative equilibrium: 3 equal masses on latitude z0 = 0.5, rho = sqrt(3)/2
    const z0Sph = 0.5;
    const rhoSph = Math.sqrt(1 - z0Sph * z0Sph);
    const cSph = 1 - 1.5 * rhoSph * rhoSph; // -1/8
    const wSph = Math.sqrt(3 / Math.pow(1 - cSph * cSph, 1.5));

    // Sitnikov 3D primaries: m1 = m2 = 0.5 on elliptical Kepler orbit (e = 0.35, a = 0.5 => r_peri = 0.325)
    const sitE = 0.35;
    const sitA = 0.5;
    const sitRp = sitA * (1 - sitE);
    const sitVp = Math.sqrt(0.125 * (1 + sitE) / sitRp);

    // 4-Body Rotating Square: exact omega = sqrt(1/4 + 1/sqrt(2))
    const wSq4 = Math.sqrt(0.25 + 1 / Math.SQRT2);

    // 5-Body Mini Solar System: M=10 star + 4 Keplerian planets shifted to zero COM & momentum
    const solarRaw = [
      { m: 10.0, r: 0, ang: 0 },
      { m: 0.015, r: 0.7, ang: 0.2 },
      { m: 0.025, r: 1.15, ang: 1.8 },
      { m: 0.04, r: 1.75, ang: 3.6 },
      { m: 0.02, r: 2.5, ang: 5.1 },
    ];
    const solarBodies = solarRaw.map((p, idx) => {
      const v = p.r > 0 ? Math.sqrt(10.0 / p.r) : 0;
      return {
        id: idx + 1,
        m: p.m,
        x: p.r * Math.cos(p.ang),
        y: p.r * Math.sin(p.ang),
        z: 0,
        vx: -v * Math.sin(p.ang),
        vy: v * Math.cos(p.ang),
        vz: 0,
        color: BODY_COLORS[idx % BODY_COLORS.length],
      };
    });
    {
      let tm = 0, cx = 0, cy = 0, vx = 0, vy = 0;
      for (const b of solarBodies) {
        tm += b.m; cx += b.m * b.x; cy += b.m * b.y; vx += b.m * b.vx; vy += b.m * b.vy;
      }
      for (const b of solarBodies) {
        b.x -= cx / tm; b.y -= cy / tm; b.vx -= vx / tm; b.vy -= vy / tm;
      }
    }

    // 6-Body Klemperer Rosette: 3 heavy (M1=2.0, R1=1.0) + 3 light (M2=0.5, R2=rho)
    // Solve a1(1, rho)/1 = a2(1, rho)/rho to machine precision via 60-step bisection
    const M1K = 2.0, M2K = 0.5;
    function klempererRadialOmega2(rho) {
      const pts = [];
      for (let k = 0; k < 6; k++) {
        const th = (k * Math.PI) / 3;
        const isHeavy = k % 2 === 0;
        const r = isHeavy ? 1.0 : rho;
        pts.push({ m: isHeavy ? M1K : M2K, x: r * Math.cos(th), y: r * Math.sin(th) });
      }
      function inwardAcc(idx, r) {
        const bi = pts[idx];
        const ux = bi.x / r, uy = bi.y / r;
        let ar = 0;
        for (let j = 0; j < 6; j++) {
          if (j === idx) continue;
          const dx = pts[j].x - bi.x, dy = pts[j].y - bi.y;
          const d2 = dx * dx + dy * dy;
          const d3 = d2 * Math.sqrt(d2);
          ar += pts[j].m * (-(dx * ux + dy * uy)) / d3;
        }
        return ar;
      }
      return { w1sq: inwardAcc(0, 1.0) / 1.0, w2sq: inwardAcc(1, rho) / rho };
    }
    let rhoLo = 0.65, rhoHi = 1.65;
    for (let iter = 0; iter < 60; iter++) {
      const mid = 0.5 * (rhoLo + rhoHi);
      const { w1sq, w2sq } = klempererRadialOmega2(mid);
      // As rho increases, w2sq decreases relative to w1sq
      if (w1sq - w2sq < 0) rhoLo = mid;
      else rhoHi = mid;
    }
    const rhoK = 0.5 * (rhoLo + rhoHi);
    const wKlemperer = Math.sqrt(klempererRadialOmega2(rhoK).w1sq);
    const klempererBodies = [0, 1, 2, 3, 4, 5].map((k) => {
      const th = (k * Math.PI) / 3;
      const isHeavy = k % 2 === 0;
      const r = isHeavy ? 1.0 : rhoK;
      return {
        id: k + 1,
        m: isHeavy ? M1K : M2K,
        x: r * Math.cos(th),
        y: r * Math.sin(th),
        z: 0,
        vx: -wKlemperer * r * Math.sin(th),
        vy: wKlemperer * r * Math.cos(th),
        vz: 0,
        color: BODY_COLORS[k % BODY_COLORS.length],
      };
    });

    // 7-Body Maxwell Saturn Ring: M0=20 + 6 ring moons m=0.05 at R=1.6
    const M0Sat = 20.0, mSat = 0.05, RSat = 1.6;
    const wSat = Math.sqrt((M0Sat + mSat * (1.25 + 1 / sqrt3)) / (RSat * RSat * RSat));
    const saturnBodies = [
      { id: 1, m: M0Sat, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, color: BODY_COLORS[0] },
      ...[0, 1, 2, 3, 4, 5].map((k) => {
        const th = (k * Math.PI) / 3;
        return {
          id: k + 2,
          m: mSat,
          x: RSat * Math.cos(th),
          y: RSat * Math.sin(th),
          z: 0,
          vx: -wSat * RSat * Math.sin(th),
          vy: wSat * RSat * Math.cos(th),
          vz: 0,
          color: BODY_COLORS[(k + 1) % BODY_COLORS.length],
        };
      }),
    ];

    // Helper: shift gravitational system to exact zero COM & zero total momentum
    function centerComAndMomentum(list) {
      let tm = 0, cx = 0, cy = 0, cz = 0, vx = 0, vy = 0, vz = 0;
      for (const b of list) {
        tm += b.m;
        cx += b.m * b.x; cy += b.m * b.y; cz += b.m * (b.z || 0);
        vx += b.m * b.vx; vy += b.m * b.vy; vz += b.m * (b.vz || 0);
      }
      if (tm > 0) {
        for (const b of list) {
          b.x -= cx / tm; b.y -= cy / tm; b.z = (b.z || 0) - cz / tm;
          b.vx -= vx / tm; b.vy -= vy / tm; b.vz = (b.vz || 0) - vz / tm;
        }
      }
      return list;
    }

    // 2-Body Eccentric Binary (5:1): a=1.2, e=0.55 at apocenter
    const bin5A = 1.2, bin5E = 0.55, bin5M1 = 5, bin5M2 = 1;
    const bin5R = bin5A * (1 + bin5E);
    const bin5V = Math.sqrt(((bin5M1 + bin5M2) / bin5A) * ((1 - bin5E) / (1 + bin5E)));
    const bin5Bodies = centerComAndMomentum([
      { id: 1, m: bin5M1, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, color: BODY_COLORS[0] },
      { id: 2, m: bin5M2, x: bin5R, y: 0, z: 0, vx: 0, vy: bin5V, vz: 0, color: BODY_COLORS[1] },
    ]);

    // 2-Body Star + Elliptical Planet (20:1): a=1.4, e=0.65 at apocenter
    const pl20A = 1.4, pl20E = 0.65, pl20M1 = 20, pl20M2 = 1;
    const pl20R = pl20A * (1 + pl20E);
    const pl20V = Math.sqrt(((pl20M1 + pl20M2) / pl20A) * ((1 - pl20E) / (1 + pl20E)));
    const pl20Bodies = centerComAndMomentum([
      { id: 1, m: pl20M1, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, color: BODY_COLORS[0] },
      { id: 2, m: pl20M2, x: pl20R, y: 0, z: 0, vx: 0, vy: pl20V, vz: 0, color: BODY_COLORS[1] },
    ]);

    // 3-Body Burrau's Pythagorean (3:4:5), scaled by 0.5, exact COM at (0,0)
    const burrauBodies = centerComAndMomentum([
      { id: 1, m: 3, x: 0.5, y: 1.5, z: 0, vx: 0, vy: 0, vz: 0, color: BODY_COLORS[0] },
      { id: 2, m: 4, x: -1.0, y: -0.5, z: 0, vx: 0, vy: 0, vz: 0, color: BODY_COLORS[1] },
      { id: 3, m: 5, x: 0.5, y: -0.5, z: 0, vx: 0, vy: 0, vz: 0, color: BODY_COLORS[2] },
    ]);

    // 3-Body Trojan L4 Equilibrium (25:1:0.01), L=1.6, exact rigid rotation
    const trojL = 1.6, trojM1 = 25, trojM2 = 1, trojM3 = 0.01;
    const trojW = Math.sqrt((trojM1 + trojM2 + trojM3) / (trojL * trojL * trojL));
    const trojBodies = centerComAndMomentum([
      { id: 1, m: trojM1, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, color: BODY_COLORS[0] },
      { id: 2, m: trojM2, x: trojL, y: 0, z: 0, vx: 0, vy: 0, vz: 0, color: BODY_COLORS[1] },
      { id: 3, m: trojM3, x: trojL * 0.5, y: trojL * sqrt3 * 0.5, z: 0, vx: 0, vy: 0, vz: 0, color: BODY_COLORS[2] },
    ]);
    for (const b of trojBodies) {
      b.vx = -trojW * b.y;
      b.vy = trojW * b.x;
    }

    // 3-Body Hierarchical Sun-Planet-Moon (20:0.5:0.005)
    const spmM = 20, spmMp = 0.5, spmMm = 0.005, spmR = 1.8, spmRm = 0.14;
    const spmVp = Math.sqrt((spmM + spmMp + spmMm) / spmR);
    const spmVm = Math.sqrt((spmMp + spmMm) / spmRm);
    const spmBodies = centerComAndMomentum([
      { id: 1, m: spmM, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, color: BODY_COLORS[0] },
      { id: 2, m: spmMp, x: spmR, y: 0, z: 0, vx: 0, vy: spmVp, vz: 0, color: BODY_COLORS[1] },
      { id: 3, m: spmMm, x: spmR + spmRm, y: 0, z: 0, vx: 0, vy: spmVp + spmVm, vz: 0, color: BODY_COLORS[2] },
    ]);

    // 4-Body Circumbinary Planets (5:3:0.05:0.02)
    const cbM1 = 5, cbM2 = 3, cbAb = 0.7, cbMb = cbM1 + cbM2;
    const cbVb = Math.sqrt(cbMb / cbAb);
    const cbR3 = 1.85, cbA3 = 1.1, cbV3 = Math.sqrt(cbMb / cbR3);
    const cbR4 = 2.65, cbA4 = 3.9, cbV4 = Math.sqrt(cbMb / cbR4);
    const cbBodies = centerComAndMomentum([
      { id: 1, m: cbM1, x: -(cbM2 / cbMb) * cbAb, y: 0, z: 0, vx: 0, vy: -(cbM2 / cbMb) * cbVb, vz: 0, color: BODY_COLORS[0] },
      { id: 2, m: cbM2, x: (cbM1 / cbMb) * cbAb, y: 0, z: 0, vx: 0, vy: (cbM1 / cbMb) * cbVb, vz: 0, color: BODY_COLORS[1] },
      { id: 3, m: 0.05, x: cbR3 * Math.cos(cbA3), y: cbR3 * Math.sin(cbA3), z: 0, vx: -cbV3 * Math.sin(cbA3), vy: cbV3 * Math.cos(cbA3), vz: 0, color: BODY_COLORS[2] },
      { id: 4, m: 0.02, x: cbR4 * Math.cos(cbA4), y: cbR4 * Math.sin(cbA4), z: 0, vx: -cbV4 * Math.sin(cbA4), vy: cbV4 * Math.cos(cbA4), vz: 0, color: BODY_COLORS[3] },
    ]);

    // 5-Body Nested Binary + Outer Trio (4:2:1:0.6:0.4) built in exact Jacobi coordinates
    const trM1 = 4, trM2 = 2, trAb = 0.18, trM12 = trM1 + trM2;
    const trVb = Math.sqrt(trM12 / trAb);
    const trapeziumBodies = [
      { id: 1, m: trM1, x: -(trM2 / trM12) * trAb, y: 0, z: 0, vx: 0, vy: -(trM2 / trM12) * trVb, vz: 0, color: BODY_COLORS[0] },
      { id: 2, m: trM2, x: (trM1 / trM12) * trAb, y: 0, z: 0, vx: 0, vy: (trM1 / trM12) * trVb, vz: 0, color: BODY_COLORS[1] },
    ];
    {
      const trOuter = [
        { m: 1.0, r: 0.70, ang: 0.5 },
        { m: 0.6, r: 1.50, ang: 2.6 },
        { m: 0.4, r: 2.95, ang: 4.7 },
      ];
      let mPrev = trM12;
      trOuter.forEach((o, i) => {
        const mTot = mPrev + o.m;
        const vRel = Math.sqrt(mTot / o.r);
        const rx = o.r * Math.cos(o.ang), ry = o.r * Math.sin(o.ang);
        const vx = -vRel * Math.sin(o.ang), vy = vRel * Math.cos(o.ang);
        for (const b of trapeziumBodies) {
          b.x -= (o.m / mTot) * rx; b.y -= (o.m / mTot) * ry;
          b.vx -= (o.m / mTot) * vx; b.vy -= (o.m / mTot) * vy;
        }
        trapeziumBodies.push({
          id: i + 3,
          m: o.m,
          x: (mPrev / mTot) * rx,
          y: (mPrev / mTot) * ry,
          z: 0,
          vx: (mPrev / mTot) * vx,
          vy: (mPrev / mTot) * vy,
          vz: 0,
          color: BODY_COLORS[(i + 2) % BODY_COLORS.length],
        });
        mPrev = mTot;
      });
    }

    // 3D Power-Law Extension Presets (alpha = 1.25, 1.015, 0.55)
    const pl4SuperBodies = centerComAndMomentum([
      { id: 1, m: 1.15, x: 1.0, y: 0, z: 0.15, vx: 0, vy: 1.02, vz: 0.45, color: BODY_COLORS[0] },
      { id: 2, m: 1.15, x: -1.0, y: 0, z: 0.15, vx: 0, vy: -1.02, vz: 0.45, color: BODY_COLORS[1] },
      { id: 3, m: 0.95, x: 0, y: 1.0, z: -0.18, vx: -1.02, vy: 0, vz: -0.54, color: BODY_COLORS[2] },
      { id: 4, m: 0.95, x: 0, y: -1.0, z: -0.18, vx: 1.02, vy: 0, vz: -0.54, color: BODY_COLORS[3] },
    ]);

    const pl5SuperBodies = centerComAndMomentum([
      ...[0, 1, 2].map((k) => {
        const th = (2 * Math.PI * k) / 3;
        return {
          id: k + 1,
          m: 1.2,
          x: 1.2 * Math.cos(th),
          y: 1.2 * Math.sin(th),
          z: 0,
          vx: -1.08 * Math.sin(th),
          vy: 1.08 * Math.cos(th),
          vz: 0,
          color: BODY_COLORS[k],
        };
      }),
      { id: 4, m: 0.9, x: 0.05, y: 0, z: 0.95, vx: 0, vy: 0.25, vz: 0, color: BODY_COLORS[3] },
      { id: 5, m: 0.9, x: -0.05, y: 0, z: -0.95, vx: 0, vy: -0.25, vz: 0, color: BODY_COLORS[4] },
    ]);

    const pl6SubBodies = centerComAndMomentum(
      [0, 1, 2, 3, 4, 5].map((k) => {
        const th = (k * Math.PI) / 3;
        const even = k % 2 === 0;
        const v = 0.92;
        return {
          id: k + 1,
          m: 1.0,
          x: 1.2 * Math.cos(th),
          y: 1.2 * Math.sin(th),
          z: even ? 0.55 : -0.55,
          vx: -v * Math.sin(th),
          vy: v * Math.cos(th),
          vz: even ? 0.18 : -0.18,
          color: BODY_COLORS[k % BODY_COLORS.length],
        };
      })
    );

    // 4-Vortex Chaotic Bounded: 4 unequal positive vortices centered at vorticity center (sum Gamma_i q_i = 0)
    // Positive-definite angular impulse L = sum Gamma_i r_i^2 guarantees strict boundedness for all t!
    const v4Raw = [
      { id: 1, m: 2.0, x: -0.75, y: -0.25 },
      { id: 2, m: 1.5, x: 0.85, y: -0.40 },
      { id: 3, m: 1.2, x: 0.15, y: 0.85 },
      { id: 4, m: 0.9, x: -0.25, y: 0.25 },
    ];
    {
      let tg = 0, vx = 0, vy = 0;
      for (const b of v4Raw) { tg += b.m; vx += b.m * b.x; vy += b.m * b.y; }
      for (const b of v4Raw) { b.x -= vx / tg; b.y -= vy / tg; }
    }
    const vortex4Bodies = v4Raw.map((b, i) => ({
      id: b.id, m: b.m, x: b.x, y: b.y, z: 0, vx: 0, vy: 0, vz: 0, color: BODY_COLORS[i],
    }));

    return {
      binary_5to1: {
        id: 'binary_5to1',
        name: '2-Body Eccentric Binary (5:1)',
        shortName: 'Binary 5:1',
        category: 'Newtonian 2-Body',
        mode: 'newton',
        alpha: 1.0,
        integrator: 'yoshida4',
        dt: 0.002,
        period: 2 * Math.PI * Math.sqrt((bin5A * bin5A * bin5A) / (bin5M1 + bin5M2)),
        is3D: false,
        defaultCloseup: false,
        softening: 0,
        viewRadius: 1.8,
        description: 'Unequal-mass 5:1 eccentric Kepler binary (a = 1.2, e = 0.55) launched from apocenter around the exact center of mass.',
        bodies: bin5Bodies,
      },
      planet_20to1: {
        id: 'planet_20to1',
        name: '2-Body Star + Elliptical Planet (20:1)',
        shortName: 'Star + Planet 20:1',
        category: 'Newtonian 2-Body',
        mode: 'newton',
        alpha: 1.0,
        integrator: 'yoshida4',
        dt: 0.002,
        period: 2 * Math.PI * Math.sqrt((pl20A * pl20A * pl20A) / (pl20M1 + pl20M2)),
        is3D: false,
        defaultCloseup: false,
        softening: 0,
        viewRadius: 2.6,
        description: 'Heavy star (M = 20) with a 20:1 elliptical planet (a = 1.4, e = 0.65) demonstrating reflex stellar wobble around the barycenter.',
        bodies: pl20Bodies,
      },
      figure8: {
        id: 'figure8',
        name: 'Figure-Eight Choreography',
        shortName: 'Figure-Eight',
        category: 'Newtonian 3-Body',
        mode: 'newton',
        alpha: 1.0,
        integrator: 'yoshida4',
        dt: 0.002,
        period: 6.32591398,
        is3D: false,
        defaultCloseup: false,
        softening: 0,
        viewRadius: 1.6,
        description: 'Chenciner–Montgomery (2000) zero-angular-momentum 3-body choreography. All 3 equal masses chase each other along a single ∞-curve, producing a periodic 3-1-2-3-1-2 syzygy word on the Montgomery shape sphere.',
        bodies: [
          { id: 1, m: 1, x: -0.97000436, y: 0.24308753, z: 0, vx: 0.466203685, vy: 0.43236573, vz: 0, color: BODY_COLORS[0] },
          { id: 2, m: 1, x: 0.97000436, y: -0.24308753, z: 0, vx: 0.466203685, vy: 0.43236573, vz: 0, color: BODY_COLORS[1] },
          { id: 3, m: 1, x: 0, y: 0, z: 0, vx: -0.93240737, vy: -0.86473146, vz: 0, color: BODY_COLORS[2] },
        ],
      },
      lagrange: {
        id: 'lagrange',
        name: 'Lagrange Equilateral',
        shortName: 'Lagrange',
        category: 'Newtonian 3-Body',
        mode: 'newton',
        alpha: 1.0,
        integrator: 'yoshida4',
        dt: 0.002,
        period: (2 * Math.PI) / vLag,
        is3D: false,
        defaultCloseup: false,
        softening: 0,
        viewRadius: 1.6,
        description: 'Lagrange (1772) equilateral relative equilibrium. The 3 bodies rotate rigidly in a circle, pinning the shape-sphere trajectory to the North Lagrange Pole L₊ = (0, 0, +1).',
        bodies: [0, 1, 2].map((k) => {
          const th = (2 * Math.PI * k) / 3;
          return {
            id: k + 1,
            m: 1,
            x: Math.cos(th),
            y: Math.sin(th),
            z: 0,
            vx: -vLag * Math.sin(th),
            vy: vLag * Math.cos(th),
            vz: 0,
            color: BODY_COLORS[k],
          };
        }),
      },
      euler: {
        id: 'euler',
        name: 'Euler Collinear',
        shortName: 'Euler',
        category: 'Newtonian 3-Body',
        mode: 'newton',
        alpha: 1.0,
        integrator: 'yoshida4',
        dt: 0.002,
        period: (2 * Math.PI) / wEuler,
        is3D: false,
        defaultCloseup: false,
        softening: 0,
        viewRadius: 1.7,
        description: 'Euler (1767) collinear relative equilibrium. Sits on the syzygy equator of S²; because it is linearly unstable, tiny numerical perturbations eventually break the line into chaotic scattering.',
        bodies: [
          { id: 1, m: 1, x: -1, y: 0, z: 0, vx: 0, vy: -wEuler, vz: 0, color: BODY_COLORS[0] },
          { id: 2, m: 1, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, color: BODY_COLORS[1] },
          { id: 3, m: 1, x: 1, y: 0, z: 0, vx: 0, vy: wEuler, vz: 0, color: BODY_COLORS[2] },
        ],
      },
      broucke_henon: {
        id: 'broucke_henon',
        name: 'Broucke–Hénon Periodic',
        shortName: 'Broucke–Hénon',
        category: 'Newtonian 3-Body',
        mode: 'newton',
        alpha: 1.0,
        integrator: 'rk45',
        dt: 0.003,
        period: 4 * Math.PI,
        is3D: false,
        defaultCloseup: true,
        softening: 0,
        viewRadius: 2.3,
        description: 'Broucke (1975) & Hénon (1976) linearly stable equal-mass periodic orbit with non-zero angular momentum. Two bodies dance in a tight loop while the third orbits around them.',
        bodies: [
          { id: 1, m: 1, x: -0.9892620043, y: 0, z: 0, vx: 0, vy: 1.9169244185, vz: 0, color: BODY_COLORS[0] },
          { id: 2, m: 1, x: 2.2096177241, y: 0, z: 0, vx: 0, vy: 0.1910268738, vz: 0, color: BODY_COLORS[1] },
          { id: 3, m: 1, x: -1.2203557198, y: 0, z: 0, vx: 0, vy: -2.1079512923, vz: 0, color: BODY_COLORS[2] },
        ],
      },
      moth: {
        id: 'moth',
        name: 'Moth I Choreography',
        shortName: 'Moth I',
        category: 'Newtonian 3-Body',
        mode: 'newton',
        alpha: 1.0,
        integrator: 'rk45',
        dt: 0.003,
        period: 14.89431,
        is3D: false,
        defaultCloseup: true,
        softening: 0,
        viewRadius: 1.8,
        description: 'Šuvakov–Dmitrašinović (2013) Moth I zero-angular-momentum periodic orbit, winding a rich symmetric knot around the three binary punctures on the shape sphere.',
        bodies: [
          { id: 1, m: 1, x: -1, y: 0, z: 0, vx: 0.464445237398966, vy: 0.396059973403921, vz: 0, color: BODY_COLORS[0] },
          { id: 2, m: 1, x: 1, y: 0, z: 0, vx: 0.464445237398966, vy: 0.396059973403921, vz: 0, color: BODY_COLORS[1] },
          { id: 3, m: 1, x: 0, y: 0, z: 0, vx: -0.928890474797932, vy: -0.792119946807842, vz: 0, color: BODY_COLORS[2] },
        ],
      },
      butterfly: {
        id: 'butterfly',
        name: 'Butterfly I Orbit',
        shortName: 'Butterfly I',
        category: 'Newtonian 3-Body',
        mode: 'newton',
        alpha: 1.0,
        integrator: 'rk45',
        dt: 0.002,
        period: 6.23467,
        is3D: false,
        defaultCloseup: true,
        softening: 0,
        viewRadius: 1.6,
        description: 'Šuvakov–Dmitrašinović (2013) Butterfly I periodic orbit with tight figure-wing loops and a symmetric palindrome syzygy word.',
        bodies: [
          { id: 1, m: 1, x: -1, y: 0, z: 0, vx: 0.306892758965492, vy: 0.125506782829762, vz: 0, color: BODY_COLORS[0] },
          { id: 2, m: 1, x: 1, y: 0, z: 0, vx: 0.306892758965492, vy: 0.125506782829762, vz: 0, color: BODY_COLORS[1] },
          { id: 3, m: 1, x: 0, y: 0, z: 0, vx: -0.613785517930984, vy: -0.251013565659524, vz: 0, color: BODY_COLORS[2] },
        ],
      },
      sitnikov: {
        id: 'sitnikov',
        name: 'Sitnikov 3D Oscillatory',
        shortName: 'Sitnikov 3D',
        category: 'Newtonian 3-Body',
        mode: 'newton',
        alpha: 1.0,
        integrator: 'yoshida4',
        dt: 0.002,
        is3D: true,
        defaultCloseup: true,
        softening: 0,
        viewRadius: 1.4,
        description: 'Sitnikov (1960) 3D restricted 3-body problem: two equal primaries orbit on an eccentric ellipse in the xy-plane while a light third body oscillates vertically along the z-axis (Smale horseshoe chaos!).',
        bodies: [
          { id: 1, m: 0.5, x: sitRp, y: 0, z: 0, vx: 0, vy: sitVp, vz: 0, color: BODY_COLORS[0] },
          { id: 2, m: 0.5, x: -sitRp, y: 0, z: 0, vx: 0, vy: -sitVp, vz: 0, color: BODY_COLORS[1] },
          { id: 3, m: 1e-4, x: 0, y: 0, z: 0.55, vx: 0, vy: 0, vz: 0, color: BODY_COLORS[2] },
        ],
      },
      schubart: {
        id: 'schubart',
        name: 'Schubart 1D Collinear',
        shortName: 'Schubart 1D',
        category: 'Newtonian 3-Body',
        mode: 'newton',
        alpha: 1.0,
        integrator: 'rk45',
        dt: 0.004,
        is3D: false,
        defaultCloseup: true,
        softening: 0.02,
        viewRadius: 1.4,
        description: 'Schubart (1956) 1D collinear periodic orbit: the middle body shuttles symmetrically back and forth between the two outer bodies with regularized binary bounces.',
        bodies: [
          { id: 1, m: 1, x: -1.0, y: 0, z: 0, vx: -0.35, vy: 0, vz: 0, color: BODY_COLORS[0] },
          { id: 2, m: 1, x: 0.0, y: 0, z: 0, vx: 0.70, vy: 0, vz: 0, color: BODY_COLORS[1] },
          { id: 3, m: 1, x: 1.0, y: 0, z: 0, vx: -0.35, vy: 0, vz: 0, color: BODY_COLORS[2] },
        ],
      },
      burrau: {
        id: 'burrau',
        name: "Burrau's Pythagorean (3:4:5)",
        shortName: 'Burrau 3:4:5',
        category: 'Newtonian 3-Body',
        mode: 'newton',
        alpha: 1.0,
        integrator: 'rk45',
        dt: 0.003,
        is3D: false,
        defaultCloseup: true,
        softening: 0,
        viewRadius: 3.5,
        description: "Burrau's (1913) classic unequal-mass benchmark: masses 3, 4, 5 placed at the vertices of a 3-4-5 right triangle and released from rest into chaotic close encounters.",
        bodies: burrauBodies,
      },
      trojan_l4: {
        id: 'trojan_l4',
        name: 'Trojan L4 Equilibrium (25:1:0.01)',
        shortName: 'Trojan L4 25:1:0.01',
        category: 'Newtonian 3-Body',
        mode: 'newton',
        alpha: 1.0,
        integrator: 'yoshida4',
        dt: 0.002,
        period: (2 * Math.PI) / trojW,
        is3D: false,
        defaultCloseup: false,
        softening: 0,
        viewRadius: 2.2,
        description: 'Exact Lagrange equilateral triangle with mass ratio 25:1:0.01 (μ = 0.03845 < Routh stability bound 0.03852), rotating rigidly in linear stability.',
        bodies: trojBodies,
      },
      sun_planet_moon: {
        id: 'sun_planet_moon',
        name: 'Hierarchical Sun–Planet–Moon (20:0.5:0.005)',
        shortName: 'Sun–Planet–Moon',
        category: 'Newtonian 3-Body',
        mode: 'newton',
        alpha: 1.0,
        integrator: 'rk45',
        dt: 0.002,
        is3D: false,
        defaultCloseup: true,
        softening: 0,
        viewRadius: 2.4,
        description: 'Hierarchical 3-body system: Sun (20), Planet (0.5) at R = 1.8, and Moon (0.005) orbiting well inside the Planet Hill sphere (r = 0.14 < 0.365).',
        bodies: spmBodies,
      },
      roberts_saari: {
        id: 'roberts_saari',
        name: 'Roberts α=2 Saari Counterexample',
        shortName: 'Roberts α=2 Rhombus',
        category: 'Power-Law 1/r²',
        mode: 'powerlaw',
        alpha: 2.0,
        integrator: 'yoshida4',
        dt: 0.002,
        is3D: true,
        defaultCloseup: false,
        softening: 0,
        viewRadius: 1.6,
        description: '4-body equal-mass oscillating rhombus under the inverse-cube force (U = Σ mᵢmⱼ/rᵢⱼ², α = 2) with H = 0 and İ(0) = 0. By Lagrange–Jacobi (Ï = 4H = 0), moment of inertia I(t) ≡ 4 stays strictly constant while pairwise distances oscillate non-rigidly by 20%!',
        bodies: [
          { id: 1, m: 1, x: 1, y: 0, z: 0, vx: 0, vy: wRob, vz: vzRob, color: BODY_COLORS[0] },
          { id: 2, m: 1, x: -1, y: 0, z: 0, vx: 0, vy: -wRob, vz: vzRob, color: BODY_COLORS[1] },
          { id: 3, m: 1, x: 0, y: 1, z: 0, vx: -wRob, vy: 0, vz: -vzRob, color: BODY_COLORS[2] },
          { id: 4, m: 1, x: 0, y: -1, z: 0, vx: wRob, vy: 0, vz: -vzRob, color: BODY_COLORS[3] },
        ],
      },
      pl4_super: {
        id: 'pl4_super',
        name: '4-Body Super-Newtonian Slingshot (α=1.25)',
        shortName: '4-Body α=1.25 (3D)',
        category: 'Power-Law 1/r^α',
        mode: 'powerlaw',
        alpha: 1.25,
        integrator: 'rk45',
        dt: 0.003,
        is3D: true,
        defaultCloseup: true,
        softening: 0,
        viewRadius: 4.0,
        description: '3D 4-body super-Newtonian slingshot at α = 1.25 < α_crit = 4/3: strictly inside the proven a.e. complete regime above Newtonian gravity.',
        bodies: pl4SuperBodies,
      },
      pl5_super: {
        id: 'pl5_super',
        name: '5-Body Super-Newtonian Close Encounter (α=1.015)',
        shortName: '5-Body α=1.015 (3D)',
        category: 'Power-Law 1/r^α',
        mode: 'powerlaw',
        alpha: 1.015,
        integrator: 'rk45',
        dt: 0.003,
        is3D: true,
        defaultCloseup: true,
        softening: 0,
        viewRadius: 3.3,
        description: '3D 5-body bipyramid close encounter at α = 1.015 < α_crit ≈ 1.0169: super-Newtonian regime where a.e. global completeness still holds in 3D.',
        bodies: pl5SuperBodies,
      },
      pl6_sub: {
        id: 'pl6_sub',
        name: '6-Body Sub-Newtonian Complete Regime (α=0.55)',
        shortName: '6-Body α=0.55 (3D)',
        category: 'Power-Law 1/r^α',
        mode: 'powerlaw',
        alpha: 0.55,
        integrator: 'rk45',
        dt: 0.003,
        is3D: true,
        defaultCloseup: false,
        softening: 0,
        viewRadius: 2.0,
        description: '3D 6-body tilted octahedron at α = 0.55 < α_crit = 10/17 ≈ 0.588: inside the proven a.e. complete sub-Newtonian window for N = 6 in 3D.',
        bodies: pl6SubBodies,
      },
      vortex3: {
        id: 'vortex3',
        name: '3-Vortex Integrable Triangle',
        shortName: '3-Vortex Integrable',
        category: 'Point Vortices',
        mode: 'vortex',
        alpha: 1.0,
        integrator: 'rk4',
        dt: 0.01,
        is3D: false,
        defaultCloseup: false,
        softening: 0,
        viewRadius: 1.7,
        description: 'Three point vortices with positive vorticities Γ = (+2, +1, +1). By Gröbli & Poincaré, any 3-vortex system in the plane is Liouville-integrable, conserving H, linear impulse (Pₓ, Pᵧ), and angular impulse L.',
        bodies: [
          { id: 1, m: 2.0, x: -0.7, y: -0.3, z: 0, vx: 0, vy: 0, vz: 0, color: BODY_COLORS[0] },
          { id: 2, m: 1.0, x: 0.85, y: -0.35, z: 0, vx: 0, vy: 0, vz: 0, color: BODY_COLORS[1] },
          { id: 3, m: 1.0, x: 0.15, y: 0.85, z: 0, vx: 0, vy: 0, vz: 0, color: BODY_COLORS[2] },
        ],
      },
      vortex4: {
        id: 'vortex4',
        name: '4-Vortex Chaotic Bounded',
        shortName: '4-Vortex Chaotic',
        category: 'Point Vortices',
        mode: 'vortex',
        alpha: 1.0,
        integrator: 'rk4',
        dt: 0.008,
        is3D: false,
        defaultCloseup: true,
        softening: 0,
        viewRadius: 1.8,
        description: 'Four unequal positive vortices Γ = (+2.0, +1.5, +1.2, +0.9) centered at their vorticity center. Non-integrable 4-vortex chaos mathematically confined to the arena by positive-definite angular impulse L.',
        bodies: vortex4Bodies,
      },
      vortex_crystal: {
        id: 'vortex_crystal',
        name: '4-Body Vortex Crystal (Paper 2 Witness)',
        shortName: '4-Vortex Crystal',
        category: 'Point Vortices',
        mode: 'vortex',
        alpha: 1.0,
        integrator: 'rk4',
        dt: 0.005,
        period: (40 * Math.PI * Math.PI) / 39,
        is3D: false,
        defaultCloseup: false,
        softening: 0,
        viewRadius: 2.6,
        description: 'Exact Lean-verified 4-vortex rhombus crystal: (±1, 0) with Γ = +11 and (0, ±2) with Γ = −4. Rotates rigidly at exact ω = 39/(20π) with all 6 pairwise distances strictly constant.',
        bodies: [
          { id: 1, m: 11, x: 1, y: 0, z: 0, vx: 0, vy: 0, vz: 0, color: BODY_COLORS[0] },
          { id: 2, m: 11, x: -1, y: 0, z: 0, vx: 0, vy: 0, vz: 0, color: BODY_COLORS[1] },
          { id: 3, m: -4, x: 0, y: 2, z: 0, vx: 0, vy: 0, vz: 0, color: BODY_COLORS[2] },
          { id: 4, m: -4, x: 0, y: -2, z: 0, vx: 0, vy: 0, vz: 0, color: BODY_COLORS[3] },
        ],
      },
      square4: {
        id: 'square4',
        name: '4-Body Rotating Square',
        shortName: '4-Body Square',
        category: 'Many-Body N > 3',
        mode: 'newton',
        alpha: 1.0,
        integrator: 'yoshida4',
        dt: 0.002,
        period: (2 * Math.PI) / wSq4,
        is3D: false,
        defaultCloseup: false,
        softening: 0,
        viewRadius: 1.6,
        description: 'Four equal unit masses at (±1, 0) and (0, ±1) in exact circular relative equilibrium with ω = √(1/4 + 1/√2).',
        bodies: [
          { id: 1, m: 1, x: 1, y: 0, z: 0, vx: 0, vy: wSq4, vz: 0, color: BODY_COLORS[0] },
          { id: 2, m: 1, x: 0, y: 1, z: 0, vx: -wSq4, vy: 0, vz: 0, color: BODY_COLORS[1] },
          { id: 3, m: 1, x: -1, y: 0, z: 0, vx: 0, vy: -wSq4, vz: 0, color: BODY_COLORS[2] },
          { id: 4, m: 1, x: 0, y: -1, z: 0, vx: wSq4, vy: 0, vz: 0, color: BODY_COLORS[3] },
        ],
      },
      solar5: {
        id: 'solar5',
        name: '5-Body Mini Solar System',
        shortName: '5-Body Solar System',
        category: 'Many-Body N > 3',
        mode: 'newton',
        alpha: 1.0,
        integrator: 'yoshida4',
        dt: 0.002,
        is3D: false,
        defaultCloseup: false,
        softening: 0,
        viewRadius: 3.2,
        description: 'Central star (M = 10) surrounded by 4 planets at r = 0.7, 1.15, 1.75, 2.5 in circular Keplerian orbits shifted to zero center-of-mass momentum.',
        bodies: solarBodies,
      },
      circumbinary4: {
        id: 'circumbinary4',
        name: '4-Body Circumbinary Planets (5:3:0.05:0.02)',
        shortName: 'Circumbinary 4-Body',
        category: 'Many-Body N > 3',
        mode: 'newton',
        alpha: 1.0,
        integrator: 'yoshida4',
        dt: 0.002,
        is3D: false,
        defaultCloseup: false,
        softening: 0,
        viewRadius: 3.3,
        description: 'Inner circular binary (5:3, sep 0.7) orbited by two Tatooine-style circumbinary planets at R = 1.85 and 2.65 around the exact barycenter.',
        bodies: cbBodies,
      },
      trapezium5: {
        id: 'trapezium5',
        name: '5-Body Nested Binary + Outer Trio (4:2:1:0.6:0.4)',
        shortName: 'Nested Binary + Trio',
        category: 'Many-Body N > 3',
        mode: 'newton',
        alpha: 1.0,
        integrator: 'rk45',
        dt: 0.002,
        is3D: false,
        defaultCloseup: true,
        softening: 0,
        viewRadius: 4.3,
        description: 'Unequal-mass 5-body Jacobi hierarchy (4:2:1:0.6:0.4): tight inner binary orbited by three Hill-spaced outer companions staying bounded inside the arena.',
        bodies: trapeziumBodies,
      },
      klemperer6: {
        id: 'klemperer6',
        name: '6-Body Klemperer Rosette',
        shortName: '6-Body Klemperer',
        category: 'Many-Body N > 3',
        mode: 'newton',
        alpha: 1.0,
        integrator: 'yoshida4',
        dt: 0.002,
        period: (2 * Math.PI) / wKlemperer,
        is3D: false,
        defaultCloseup: false,
        softening: 0,
        viewRadius: 2.0,
        description: 'Klemperer (1962) alternating 6-body rosette: 3 heavy (M₁ = 2) and 3 light (M₂ = 0.5) masses on concentric radii solved to machine precision so all 6 rotate rigidly.',
        bodies: klempererBodies,
      },
      saturn7: {
        id: 'saturn7',
        name: '7-Body Maxwell Saturn Ring',
        shortName: '7-Body Saturn Ring',
        category: 'Many-Body N > 3',
        mode: 'newton',
        alpha: 1.0,
        integrator: 'yoshida4',
        dt: 0.002,
        period: (2 * Math.PI) / wSat,
        is3D: false,
        defaultCloseup: false,
        softening: 0,
        viewRadius: 2.2,
        description: 'Maxwell (1859) stable planetary ring: central planet M₀ = 20 with 6 ring moons (m = 0.05) on a regular hexagon (M₀/m = 400 > Maxwell stability bound 0.43·6³ ≈ 93).',
        bodies: saturnBodies,
      },
      sphere_eq: {
        id: 'sphere_eq',
        name: 'Curved S² Relative Equilibrium',
        shortName: 'Curved S² Sphere',
        category: 'Curved S²',
        mode: 'sphere',
        alpha: 1.0,
        integrator: 'rk4',
        dt: 0.003,
        period: (2 * Math.PI) / wSph,
        is3D: true,
        defaultCloseup: false,
        softening: 0,
        viewRadius: 1.45,
        description: 'Three equal masses on the unit sphere S² under the cotangent potential U = Σ mᵢmⱼ cot(dᵢⱼ), rotating rigidly along the latitude circle z = 0.5 with exact angular velocity ω = √(3 / sin³d).',
        bodies: [0, 1, 2].map((k) => {
          const th = (2 * Math.PI * k) / 3;
          return {
            id: k + 1,
            m: 1.0,
            x: rhoSph * Math.cos(th),
            y: rhoSph * Math.sin(th),
            z: z0Sph,
            vx: -wSph * rhoSph * Math.sin(th),
            vy: wSph * rhoSph * Math.cos(th),
            vz: 0,
            color: BODY_COLORS[k],
          };
        }),
      },
    };
  }

  /**
   * Compute the Power-Law N-Body Completeness Regime for (N, dim, alpha).
   * Returns { status, label, detail, theta, alphaCrit, alphaCritLabel, alphaExpl, regimeColor }.
   */
  function getCompletenessRegime(N, dim, alpha) {
    const n = Math.max(2, Math.round(N));
    const d = dim === 3 ? 3 : 2;
    const a = Number(alpha);

    let alphaCrit, alphaCritLabel, alphaExpl;
    if (n <= 3) {
      alphaCrit = 2.0;
      alphaCritLabel = '2';
      alphaExpl = Infinity;
    } else if (n === 4 && d === 2) {
      alphaCrit = 6 / 5;
      alphaCritLabel = '6/5';
      alphaExpl = 2.0;
    } else if (n === 4 && d === 3) {
      alphaCrit = 4 / 3;
      alphaCritLabel = '4/3';
      alphaExpl = 14 / 3;
    } else if (n === 5 && d === 2) {
      alphaCrit = 0.699392;
      alphaCritLabel = '0.6994';
      alphaExpl = 1.0;
    } else if (n === 5 && d === 3) {
      alphaCrit = 1.016928;
      alphaCritLabel = '1.0169';
      alphaExpl = 14 / 9;
    } else if (d === 2) {
      const denom = 4 * n - 11;
      alphaCrit = 6 / denom;
      alphaCritLabel = `6/${denom}`;
      alphaExpl = 2 / (n - 3);
    } else {
      const denom = 6 * n - 19;
      alphaCrit = 10 / denom;
      alphaCritLabel = `10/${denom}`;
      alphaExpl = 14 / (6 * n - 21);
    }

    if (a >= 2.0) {
      return {
        status: 'wall',
        label: 'Lagrange–Jacobi no-blowup wall',
        detail: `α ≥ 2: strong-force Lagrange–Jacobi wall prevents finite-time blowup for all N = ${n}.`,
        theta: null,
        alphaCrit,
        alphaCritLabel,
        alphaExpl,
        regimeColor: '#60a5fa',
      };
    }

    if (n <= 3) {
      return {
        status: 'complete',
        label: 'Classical a.e. complete',
        detail: `N = ${n} (${d}D): classically a.e. complete for all α < 2 (no non-collision singularities).`,
        theta: null,
        alphaCrit,
        alphaCritLabel,
        alphaExpl,
        regimeColor: '#4ade80',
      };
    }

    if (a < alphaCrit) {
      let theta = 0;
      if (n === 4 && d === 2) {
        theta = ((2 - a) * (6 - 5 * a)) / (a * (6 + a));
      } else if (n === 4 && d === 3) {
        theta = ((2 - a) * (4 - 3 * a)) / (2 * a);
      } else if (n === 5 && d === 2) {
        let delta;
        if (a <= 0.544044) {
          delta = 1 / (a + 1);
        } else if (a <= 0.644743) {
          delta = (4 - 5 * a) / (a * (3 * a + 2));
        } else if (a <= 0.674655) {
          delta = (3 * (2 - a) * (4 - 5 * a)) / (a * (18 * a * a + 7 * a + 4));
        } else {
          delta = (-3 * (41 * a * a * a - 36 * a * a + 28 * a - 16)) / (a * (17 * a * a + 4 * a + 8));
        }
        theta = Math.min(delta, ((2 / a - 1) * delta) / (10 + delta));
      } else if (n === 5 && d === 3) {
        const tSmall = ((4 - 2 * a) * (10 - 11 * a)) / (a * (10 + a));
        const cubicNum = -(24 * a * a * a - 9 * a * a + 4 * a - 20);
        const tCubic = (10 * cubicNum) / (a * (377 - 120 * (1 - a) * (1 - a)));
        theta = Math.max(0, Math.max(tSmall, tCubic));
      } else if (d === 2) {
        theta = ((2 - a) * (6 - (4 * n - 11) * a)) / (a * (6 + a));
      } else {
        theta = ((4 - 2 * a) * (10 - (6 * n - 19) * a)) / (a * (10 + a));
      }
      theta = Math.max(0, theta);
      return {
        status: 'complete',
        label: `Proven a.e. complete · θ ≈ ${theta < 0.01 ? theta.toExponential(2) : theta.toFixed(4)}`,
        detail: `N = ${n} (${d}D): α = ${a.toFixed(3)} < α_crit = ${alphaCritLabel} (${alphaCrit.toFixed(4)}). Singular set has measure zero (tail exponent θ ≈ ${theta.toFixed(4)}).`,
        theta,
        alphaCrit,
        alphaCritLabel,
        alphaExpl,
        regimeColor: '#4ade80',
      };
    }

    // Exact isolated proven points inside [alphaCrit, 2)
    if (n >= 6 && Math.abs(a - 1.0) < 1e-3) {
      return {
        status: 'blowup',
        label: 'Proven blowup (α = 1, OpenAI)',
        detail: `N = ${n} (${d}D): exact Newtonian α = 1 has positive-volume finite-time blowup (OpenAI).`,
        theta: null,
        alphaCrit,
        alphaCritLabel,
        alphaExpl,
        regimeColor: '#f87171',
      };
    }

    if (n === 5 && d === 2 && Math.abs(a - 1.0) < 1e-3) {
      return {
        status: 'complete',
        label: 'Proven a.e. complete (α = 1, OpenAI (log log W)⁻²)',
        detail: 'N = 5 (2D): exact Newtonian α = 1 is proven a.e. complete via the OpenAI (log log W)⁻² bound, giving disjoint proven set (0, 0.6994) ∪ {1}.',
        theta: null,
        alphaCrit,
        alphaCritLabel,
        alphaExpl,
        regimeColor: '#4ade80',
      };
    }

    // Open / unknown regime: alphaCrit <= a < 2 (excluding exact proven points above)
    return {
      status: 'open',
      label: 'Open / unknown regime',
      detail: `N = ${n} (${d}D): α_crit = ${alphaCritLabel} (${alphaCrit.toFixed(4)}) ≤ α < 2 — completeness vs. blowup is open.`,
      theta: null,
      alphaCrit,
      alphaCritLabel,
      alphaExpl,
      regimeColor: '#9ca3af',
    };
  }

  return {
    BODY_COLORS,
    cloneBodies,
    computeAccelerations,
    computeVortexVelocities,
    projectToSphere,
    stepYoshida4,
    stepRK4,
    stepRK45,
    step,
    computeDiagnostics,
    computeShapeSphere,
    getShapeSphereLandmarks,
    detectSyzygy,
    isInsideAgekyanAnosova,
    agekyanAnosovaToBodies,
    getCompletenessRegime,
    getPresets,
  };
}));
