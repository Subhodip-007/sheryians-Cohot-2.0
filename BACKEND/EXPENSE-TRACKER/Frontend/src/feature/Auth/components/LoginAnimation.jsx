import React, { useEffect, useRef } from 'react';

/**
 * LoginAnimation
 * Full-bleed living botanical print component for a login panel.
 * Renders an upward-gazing ('komorebi') study of overhanging tree boughs,
 * 2,200+ individually drawn leaves, drifting petals, and GPU volumetric cumulus clouds
 * through a 45-degree Risograph halftone & colorful micro-ASCII WebGL printmaking shader.
 */
const LoginAnimation = ({ className = '', style = {} }) => {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    const mainCanvas = canvasRef.current;
    if (!container || !mainCanvas) return;

    // =========================================================================
    // 1. DETERMINISTIC PRNG & MATH HELPERS
    // =========================================================================
    function mulberry32(seed) {
      let a = seed >>> 0;
      return function () {
        a |= 0;
        a = (a + 0x6d2b79f5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    }

    const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
    const rand = mulberry32(202612139);

    // =========================================================================
    // 2. PASSIVE INTERACTIVE WIND WAKE STATE
    // =========================================================================
    const pointer = {
      x: -1,
      y: -1,
      vx: 0,
      vy: 0,
      active: false,
      strength: 0
    };

    const handlePointerMove = (e) => {
      const rect = mainCanvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;

      const inside =
        clientX >= rect.left &&
        clientX <= rect.right &&
        clientY >= rect.top &&
        clientY <= rect.bottom;

      if (!inside) {
        pointer.active = false;
        return;
      }

      const nx = clamp((clientX - rect.left) / rect.width, 0, 1);
      const ny = clamp((clientY - rect.top) / rect.height, 0, 1);

      if (pointer.active) {
        pointer.vx = clamp((nx - pointer.x) * 18, -1.2, 1.2);
        pointer.vy = clamp((ny - pointer.y) * 18, -1.2, 1.2);
      }
      pointer.x = nx;
      pointer.y = ny;
      pointer.active = true;
      pointer.strength = 1.0;
    };

    const handlePointerLeave = () => {
      pointer.active = false;
    };

    window.addEventListener('mousemove', handlePointerMove, { passive: true });
    window.addEventListener('touchmove', handlePointerMove, { passive: true });
    window.addEventListener('mouseleave', handlePointerLeave, { passive: true });

    // =========================================================================
    // 3. ARTICULATED RECURSIVE BOTANICAL CANOPY ARCHITECTURE (NO LAND/GROUND)
    // =========================================================================
    const branches = [];
    const bgClusters = [];
    const leaves = [];

    const bgAnchors = [
      { x: 0.04, y: 0.14, rx: 0.22, ry: 0.18, count: 16 },
      { x: 0.12, y: 0.62, rx: 0.18, ry: 0.24, count: 14 },
      { x: 0.94, y: 0.12, rx: 0.18, ry: 0.16, count: 14 },
      { x: 0.96, y: 0.44, rx: 0.14, ry: 0.18, count: 10 }
    ];
    for (let a = 0; a < bgAnchors.length; a++) {
      const an = bgAnchors[a];
      for (let i = 0; i < an.count; i++) {
        bgClusters.push({
          x: an.x + (rand() - 0.5) * an.rx * 1.4,
          y: an.y + (rand() - 0.5) * an.ry * 1.4,
          r: 0.035 + rand() * 0.055,
          phase: rand() * Math.PI * 2,
          sway: 0.35 + rand() * 0.35
        });
      }
    }

    function buildBranch(cfg) {
      const {
        x0, y0, angle, length, width, depth, maxDepth,
        swayWeight, phase, side, parentId
      } = cfg;

      const segs = depth === 0 ? 7 : depth === 1 ? 5 : 4;
      const pts = [{ x: x0, y: y0 }];
      let cx = x0;
      let cy = y0;
      let curAng = angle;

      for (let s = 1; s <= segs; s++) {
        const step = length / segs;
        const gnarl = (rand() - 0.5) * (depth === 0 ? 0.18 : 0.28);
        const arch = side === 'left' ? -0.045 : 0.055;
        curAng += gnarl + arch;
        cx += Math.cos(curAng) * step;
        cy += Math.sin(curAng) * step;
        pts.push({ x: cx, y: cy });
      }

      const id = branches.length;
      branches.push({
        id,
        parentId,
        pts,
        width,
        depth,
        swayWeight,
        phase,
        side
      });

      if (depth < maxDepth) {
        const childCount = depth === 0 ? 4 : depth === 1 ? 3 : 2;
        for (let c = 0; c < childCount; c++) {
          const tAttach = 0.38 + (c / Math.max(1, childCount - 1)) * 0.58;
          const idx = Math.min(pts.length - 1, Math.floor(tAttach * (pts.length - 1)));
          const origin = pts[idx];

          const spreadSign = c % 2 === 0 ? -1 : 1;
          const spreadAng = spreadSign * (0.28 + rand() * 0.44);
          const childAng = curAng + spreadAng;
          const childLen = length * (0.58 + rand() * 0.24);
          const childW = width * (0.52 + rand() * 0.16);

          buildBranch({
            x0: origin.x,
            y0: origin.y,
            angle: childAng,
            length: childLen,
            width: childW,
            depth: depth + 1,
            maxDepth,
            swayWeight: swayWeight + 0.32 + rand() * 0.18,
            phase: phase + 0.45 + rand() * 0.8,
            side,
            parentId: id
          });
        }
      }

      if (depth >= 1) {
        const sprayNodes = depth === 1 ? 4 : depth === 2 ? 7 : 9;
        for (let n = 0; n < sprayNodes; n++) {
          const frac = 0.22 + (n / Math.max(1, sprayNodes - 1)) * 0.78;
          const pIdx = Math.min(pts.length - 1, Math.floor(frac * (pts.length - 1)));
          const anchor = pts[pIdx];

          const rosetteCount = depth === 3 ? 11 : depth === 2 ? 9 : 6;
          for (let k = 0; k < rosetteCount; k++) {
            const radAng = rand() * Math.PI * 2;
            const dist = Math.pow(rand(), 0.65) * (depth === 3 ? 0.058 : 0.048);
            const lx = anchor.x + Math.cos(radAng) * dist;
            const ly = anchor.y + Math.sin(radAng) * dist * 0.82;

            const sunExposure = clamp(
              0.72 - ly * 0.45 - Math.abs(lx - 0.35) * 0.35 + (rand() - 0.5) * 0.36,
              0,
              1
            );

            let tone = 1;
            const accentRoll = rand();
            if (accentRoll < 0.055 && sunExposure > 0.42) {
              tone = 4;
            } else if (sunExposure > 0.76) {
              tone = 3;
            } else if (sunExposure > 0.50) {
              tone = 2;
            } else if (sunExposure > 0.26) {
              tone = 1;
            } else {
              tone = 0;
            }

            leaves.push({
              x: lx,
              y: ly,
              len: 0.011 + rand() * 0.014,
              wid: 0.0036 + rand() * 0.0044,
              angle: radAng + (rand() - 0.5) * 0.65,
              swayWeight: swayWeight + 0.35 + rand() * 0.35,
              phase: phase + rand() * Math.PI * 2,
              tone,
              layer: tone === 0 ? 0 : tone === 1 ? 1 : tone === 2 ? 2 : 3
            });
          }
        }
      }
    }

    buildBranch({
      x0: -0.05, y0: 0.94, angle: -0.78, length: 0.54, width: 0.046,
      depth: 0, maxDepth: 3, swayWeight: 0.16, phase: 0.2, side: 'left', parentId: -1
    });

    buildBranch({
      x0: -0.04, y0: 0.42, angle: -0.34, length: 0.44, width: 0.030,
      depth: 0, maxDepth: 3, swayWeight: 0.22, phase: 1.4, side: 'left', parentId: -1
    });

    buildBranch({
      x0: 0.14, y0: -0.04, angle: 0.68, length: 0.36, width: 0.022,
      depth: 0, maxDepth: 3, swayWeight: 0.28, phase: 2.5, side: 'left', parentId: -1
    });

    buildBranch({
      x0: 1.04, y0: 0.12, angle: 2.68, length: 0.40, width: 0.025,
      depth: 0, maxDepth: 3, swayWeight: 0.24, phase: 3.7, side: 'right', parentId: -1
    });

    buildBranch({
      x0: 1.05, y0: 0.46, angle: 2.94, length: 0.32, width: 0.018,
      depth: 0, maxDepth: 3, swayWeight: 0.30, phase: 5.0, side: 'right', parentId: -1
    });

    leaves.sort((a, b) => a.layer - b.layer);

    // =========================================================================
    // 4. 56 DRIFTING 3D-TUMBLING WINDBORNE LEAVES & TERRACOTTA PETALS
    // =========================================================================
    const drifters = [];
    function resetDrifter(p, initial = false) {
      p.x = initial ? rand() : 0.05 + rand() * 0.95;
      p.y = initial ? rand() : -0.06 + rand() * 0.45;
      p.vx = 0.024 + rand() * 0.042;
      p.vy = 0.014 + rand() * 0.028;
      p.phase = rand() * Math.PI * 2;
      p.spin = 1.6 + rand() * 3.2;
      p.tumble = 1.2 + rand() * 2.4;
      p.len = 0.008 + rand() * 0.007;
      p.wid = 0.0032 + rand() * 0.0028;
      p.isTerracotta = rand() < 0.34;
      p.isOchre = !p.isTerracotta && rand() < 0.35;
      p.life = initial ? rand() * 8.0 : 0;
      p.maxLife = 7.0 + rand() * 6.5;
    }

    for (let i = 0; i < 56; i++) {
      const p = {};
      resetDrifter(p, true);
      drifters.push(p);
    }

    // =========================================================================
    // 5. STAGE 1 — HIGH-DPI OFFSCREEN BOTANICAL CANOPY RENDERER
    // =========================================================================
    const canopyCanvas = document.createElement('canvas');
    const canopyCtx = canopyCanvas.getContext('2d');
    let CW = 1024;
    let CH = 768;

    function resizeCanopyBuffer(cssW, cssH) {
      const aspect = cssW / Math.max(1, cssH);
      if (aspect >= 1) {
        CW = 1024;
        CH = Math.max(576, Math.round(CW / aspect));
      } else {
        CH = 1024;
        CW = Math.max(576, Math.round(CH * aspect));
      }
      canopyCanvas.width = CW;
      canopyCanvas.height = CH;
    }

    const LEAF_FILLS = [
      '#0b2e33',
      '#154f3d',
      '#47855f',
      '#dea33a',
      '#c95138'
    ];

    function getWindOffset(nx, ny, swayWeight, phase, t, gust) {
      const wave =
        Math.sin(t * 1.15 - nx * 3.6 + ny * 1.8 + gust) * 0.011 +
        Math.sin(t * 2.55 + phase) * 0.0024;
      let dx = wave * swayWeight;
      let dy = Math.cos(t * 0.95 + phase) * 0.0032 * swayWeight;

      if (pointer.strength > 0.01) {
        const px = nx - pointer.x;
        const py = ny - pointer.y;
        const d2 = px * px + py * py;
        if (d2 < 0.055) {
          const push = (1 - d2 / 0.055) * pointer.strength * swayWeight;
          dx += pointer.vx * push * 0.022;
          dy += pointer.vy * push * 0.018;
        }
      }
      return { dx, dy };
    }

    function renderBotanicalLayer(t) {
      const ctx = canopyCtx;
      const W = CW;
      const H = CH;
      const minDim = Math.min(W, H);
      const gust = Math.sin(t * 0.55) * 0.7 + Math.sin(t * 1.35) * 0.3;

      ctx.clearRect(0, 0, W, H);

      ctx.save();
      ctx.globalAlpha = 0.28;
      ctx.fillStyle = '#194557';
      for (let i = 0; i < bgClusters.length; i++) {
        const bg = bgClusters[i];
        const w = getWindOffset(bg.x, bg.y, bg.sway, bg.phase, t, gust);
        ctx.beginPath();
        ctx.arc((bg.x + w.dx) * W, (bg.y + w.dy) * H, bg.r * minDim, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      ctx.save();
      for (let b = 0; b < 4; b++) {
        const bx = (0.12 + b * 0.19 + Math.sin(t * 0.32 + b * 1.3) * 0.018) * W;
        const bw = (0.06 + (b % 2) * 0.035) * W;
        const grad = ctx.createLinearGradient(bx, 0, bx + W * 0.32, H * 0.95);
        grad.addColorStop(0.0, 'rgba(244, 232, 186, 0.14)');
        grad.addColorStop(0.55, 'rgba(244, 232, 186, 0.05)');
        grad.addColorStop(1.0, 'rgba(244, 232, 186, 0.0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(bx, 0);
        ctx.lineTo(bx + bw, 0);
        ctx.lineTo(bx + bw + W * 0.35, H);
        ctx.lineTo(bx + W * 0.26, H);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (let i = 0; i < branches.length; i++) {
        const br = branches[i];
        const pts = br.pts;
        const n = pts.length;

        for (let s = 0; s < n - 1; s++) {
          const f0 = s / (n - 1);
          const f1 = (s + 1) / (n - 1);
          const w0 = getWindOffset(pts[s].x, pts[s].y, br.swayWeight * (0.4 + f0 * 0.6), br.phase, t, gust);
          const w1 = getWindOffset(pts[s + 1].x, pts[s + 1].y, br.swayWeight * (0.4 + f1 * 0.6), br.phase, t, gust);

          const x0 = (pts[s].x + w0.dx) * W;
          const y0 = (pts[s].y + w0.dy) * H;
          const x1 = (pts[s + 1].x + w1.dx) * W;
          const y1 = (pts[s + 1].y + w1.dy) * H;

          const segWidth = Math.max(1.2, br.width * minDim * (1.0 - f0 * 0.58));

          ctx.strokeStyle = br.depth === 0 ? '#111d29' : '#162630';
          ctx.lineWidth = segWidth;
          ctx.beginPath();
          ctx.moveTo(x0, y0);
          ctx.lineTo(x1, y1);
          ctx.stroke();

          if (br.depth <= 1 && segWidth > 3.5) {
            ctx.strokeStyle = 'rgba(218, 178, 112, 0.38)';
            ctx.lineWidth = Math.max(1.0, segWidth * 0.24);
            ctx.beginPath();
            ctx.moveTo(x0 - segWidth * 0.22, y0 - segWidth * 0.22);
            ctx.lineTo(x1 - segWidth * 0.22, y1 - segWidth * 0.22);
            ctx.stroke();
          }
        }
      }

      let lastTone = -1;
      for (let i = 0; i < leaves.length; i++) {
        const lf = leaves[i];
        if (lf.tone !== lastTone) {
          ctx.fillStyle = LEAF_FILLS[lf.tone];
          lastTone = lf.tone;
        }

        const w = getWindOffset(lf.x, lf.y, lf.swayWeight, lf.phase, t, gust);
        const cx = (lf.x + w.dx) * W;
        const cy = (lf.y + w.dy) * H;
        const ang = lf.angle + Math.sin(t * 2.2 + lf.phase) * 0.14 + w.dx * 10.0;
        const L = lf.len * minDim;
        const B = lf.wid * minDim;

        const cosA = Math.cos(ang);
        const sinA = Math.sin(ang);

        const tx = cx + cosA * L;
        const ty = cy + sinA * L;
        const mx = cx + cosA * (L * 0.48);
        const my = cy + sinA * (L * 0.48);
        const nx = -sinA * B;
        const ny = cosA * B;

        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.quadraticCurveTo(mx + nx, my + ny, tx, ty);
        ctx.quadraticCurveTo(mx - nx, my - ny, cx, cy);
        ctx.fill();
      }

      for (let i = 0; i < drifters.length; i++) {
        const p = drifters[i];
        const px = p.x * W;
        const py = p.y * H;
        const rot = t * p.spin + p.phase;
        const tilt = 0.28 + 0.72 * Math.abs(Math.cos(t * p.tumble + p.phase));
        const L = p.len * minDim;
        const B = p.wid * minDim * tilt;

        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(rot);
        ctx.fillStyle = p.isTerracotta ? '#c95138' : p.isOchre ? '#dea33a' : '#47855f';
        ctx.beginPath();
        ctx.moveTo(-L * 0.5, 0);
        ctx.quadraticCurveTo(0, B, L * 0.5, 0);
        ctx.quadraticCurveTo(0, -B, -L * 0.5, 0);
        ctx.fill();
        ctx.restore();
      }
    }

    // =========================================================================
    // 6. STAGE 2 — WEBGL VOLUMETRIC CLOUDS + 45° HALFTONE & MICRO-ASCII SHADER
    // =========================================================================
    const gl = mainCanvas.getContext('webgl', {
      antialias: false,
      alpha: false,
      preserveDrawingBuffer: false
    });

    const ASCII_CHARS = ' .,:;+*#%@';
    function createAsciiAtlas() {
      const cell = 32;
      const c = document.createElement('canvas');
      c.width = cell * ASCII_CHARS.length;
      c.height = cell;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 25px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (let i = 0; i < ASCII_CHARS.length; i++) {
        ctx.fillText(ASCII_CHARS[i], i * cell + cell * 0.5, cell * 0.54);
      }
      return c;
    }

    const VERT_SRC = `
      attribute vec2 aPos;
      varying vec2 vUv;
      void main() {
        vUv = aPos * 0.5 + 0.5;
        vUv.y = 1.0 - vUv.y;
        gl_Position = vec4(aPos, 0.0, 1.0);
      }
    `;

    const FRAG_SRC = `
      precision highp float;
      varying vec2 vUv;

      uniform sampler2D uCanopy;
      uniform sampler2D uAscii;
      uniform vec2 uRes;
      uniform float uTime;
      uniform float uDpr;

      float hash21(vec2 p) {
        p = fract(p * vec2(123.34, 456.21));
        p += dot(p, p + 45.32);
        return fract(p.x * p.y);
      }

      float vnoise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        float a = hash21(i);
        float b = hash21(i + vec2(1.0, 0.0));
        float c = hash21(i + vec2(0.0, 1.0));
        float d = hash21(i + vec2(1.0, 1.0));
        return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
      }

      float fbm(vec2 p) {
        float v = 0.0;
        float amp = 0.52;
        mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
        for (int i = 0; i < 5; i++) {
          v += amp * vnoise(p);
          p = rot * p * 2.04 + vec2(17.1, 31.7);
          amp *= 0.50;
        }
        return v;
      }

      float cloudField(vec2 uv, float t) {
        vec2 aspectUv = vec2(uv.x * (uRes.x / max(1.0, uRes.y)), uv.y);
        vec2 drift = vec2(-t * 0.016, t * 0.004);
        vec2 p = aspectUv * 2.35 + drift;

        vec2 q = vec2(fbm(p + vec2(0.0, 0.0)), fbm(p + vec2(5.2, 1.3)));
        vec2 r = vec2(fbm(p + 1.85 * q + vec2(1.7, 9.2) + t * 0.012),
                      fbm(p + 1.85 * q + vec2(8.3, 2.8) - t * 0.009));
        float base = fbm(p + 1.65 * r);

        float diagBand = 1.0 - abs((uv.x * 0.82 + uv.y * 0.68) - 0.86) * 1.25;
        float density = base * 0.88 + clamp(diagBand, -0.25, 0.55) * 0.42;
        return smoothstep(0.47, 0.86, density);
      }

      float halftone45(vec2 fragPx, float pitch, float darkness) {
        float s = 0.70710678;
        mat2 rot45 = mat2(s, -s, s, s);
        vec2 p = (rot45 * fragPx) / pitch;
        vec2 cellId = floor(p);
        vec2 f = fract(p) - 0.5;
        float jitter = (hash21(cellId) - 0.5) * 0.045;
        float d = length(f);
        float radius = sqrt(clamp(darkness + jitter, 0.0, 1.0)) * 0.67;
        float aa = max(0.04, 1.15 / pitch);
        return 1.0 - smoothstep(radius - aa, radius + aa, d);
      }

      float microAscii(vec2 fragPx, float pitch, float darkness) {
        vec2 cellSize = vec2(pitch * 1.12, pitch * 1.65);
        vec2 local = fract(fragPx / cellSize);
        float idx = floor(clamp(darkness * 9.99, 0.0, 9.0));
        vec2 atlasUv = vec2((idx + local.x) / 10.0, local.y);
        return texture2D(uAscii, atlasUv).r;
      }

      void main() {
        vec2 fragPx = gl_FragCoord.xy;
        float pitch = 3.6 * uDpr;

        vec3 paperBase = vec3(0.957, 0.933, 0.843);
        float grain = (hash21(floor(fragPx * 0.9)) - 0.5) * 0.042;
        float fiber = (vnoise(fragPx * vec2(0.08, 0.35)) - 0.5) * 0.025;
        vec3 paperCol = paperBase + vec3(grain + fiber, grain * 0.92 + fiber, grain * 0.78 + fiber);

        float c0 = cloudField(vUv, uTime);
        float cLit = cloudField(vUv + vec2(-0.018, -0.022), uTime);
        float selfShadow = clamp((c0 - cLit) * 2.6 + 0.45, 0.0, 1.0);

        vec3 prussianInk = vec3(0.047, 0.165, 0.302);
        vec3 ceruleanInk = vec3(0.141, 0.353, 0.522);

        float skyGrad = smoothstep(0.0, 1.0, vUv.y * 0.85 + vUv.x * 0.25);
        float skyDarkness = mix(0.84, 0.56, skyGrad);

        float cloudShadowDark = mix(0.04, 0.52, smoothstep(0.25, 0.95, selfShadow));
        float skyCloudDarkness = mix(skyDarkness, cloudShadowDark, c0);
        vec3 skyInkCol = mix(prussianInk, ceruleanInk, mix(skyGrad * 0.45, 0.55, c0));

        float skyHalftone = halftone45(fragPx, pitch, skyCloudDarkness);
        vec3 skyPrint = mix(paperCol, skyInkCol + vec3(grain * 0.3), skyHalftone);

        vec4 canopy = texture2D(uCanopy, vUv);
        float alpha = canopy.a;

        if (alpha < 0.02) {
          vec2 vc = vUv - 0.5;
          float vig = 1.0 - dot(vc, vc) * 0.24;
          gl_FragColor = vec4(skyPrint * mix(0.92, 1.0, clamp(vig, 0.0, 1.0)), 1.0);
          return;
        }

        vec3 col = canopy.rgb;
        float lum = dot(col, vec3(0.299, 0.587, 0.114));
        float leafDark = clamp(1.0 - smoothstep(0.05, 0.92, lum), 0.0, 1.0);

        float isTerra = smoothstep(0.16, 0.36, col.r - col.g);
        float isOchre = smoothstep(0.18, 0.42, col.r - col.b) * smoothstep(0.08, 0.30, col.g - col.b) * (1.0 - isTerra);
        float isSage  = smoothstep(0.05, 0.20, col.g - col.r) * smoothstep(0.32, 0.62, lum);

        vec3 forestJade = vec3(0.098, 0.325, 0.251);
        vec3 sageVerd   = vec3(0.310, 0.545, 0.396);
        vec3 sunlitOch  = vec3(0.875, 0.639, 0.227);
        vec3 terracotta = vec3(0.784, 0.322, 0.227);

        vec3 botInk = mix(prussianInk, forestJade, smoothstep(0.14, 0.35, lum));
        botInk = mix(botInk, sageVerd, isSage);
        botInk = mix(botInk, sunlitOch, isOchre);
        botInk = mix(botInk, terracotta, isTerra);

        float asciiMask = microAscii(fragPx, pitch * 1.15, clamp(leafDark * 1.08 + 0.12, 0.0, 1.0));
        float htMask = halftone45(fragPx, pitch * 0.92, leafDark);

        float printMask = mix(htMask, asciiMask, 0.72);
        printMask = mix(printMask, 1.0, smoothstep(0.78, 0.96, leafDark) * 0.55);

        vec3 leafPaper = mix(paperCol, mix(paperCol, sunlitOch, 0.38), isOchre * 0.7);
        vec3 canopyPrint = mix(leafPaper, botInk + vec3(grain * 0.25), clamp(printMask, 0.0, 1.0));

        vec3 finalCol = mix(skyPrint, canopyPrint, smoothstep(0.05, 0.85, alpha));

        vec2 vc = vUv - 0.5;
        float vig = 1.0 - dot(vc, vc) * 0.24;
        finalCol *= mix(0.92, 1.0, clamp(vig, 0.0, 1.0));

        gl_FragColor = vec4(finalCol, 1.0);
      }
    `;

    let program = null;
    let vertexBuf = null;
    let canopyTex = null;
    let asciiTex = null;
    let vs = null;
    let fs = null;
    let uniforms = null;
    let useWebGL = false;

    if (gl) {
      const compile = (type, src) => {
        const sh = gl.createShader(type);
        gl.shaderSource(sh, src);
        gl.compileShader(sh);
        if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
          gl.deleteShader(sh);
          return null;
        }
        return sh;
      };

      vs = compile(gl.VERTEX_SHADER, VERT_SRC);
      fs = compile(gl.FRAGMENT_SHADER, FRAG_SRC);

      if (vs && fs) {
        program = gl.createProgram();
        gl.attachShader(program, vs);
        gl.attachShader(program, fs);
        gl.linkProgram(program);

        if (gl.getProgramParameter(program, gl.LINK_STATUS)) {
          gl.useProgram(program);

          vertexBuf = gl.createBuffer();
          gl.bindBuffer(gl.ARRAY_BUFFER, vertexBuf);
          gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
          const aPos = gl.getAttribLocation(program, 'aPos');
          gl.enableVertexAttribArray(aPos);
          gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

          canopyTex = gl.createTexture();
          gl.activeTexture(gl.TEXTURE0);
          gl.bindTexture(gl.TEXTURE_2D, canopyTex);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

          const atlas = createAsciiAtlas();
          asciiTex = gl.createTexture();
          gl.activeTexture(gl.TEXTURE1);
          gl.bindTexture(gl.TEXTURE_2D, asciiTex);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlas);

          uniforms = {
            uCanopy: gl.getUniformLocation(program, 'uCanopy'),
            uAscii: gl.getUniformLocation(program, 'uAscii'),
            uRes: gl.getUniformLocation(program, 'uRes'),
            uTime: gl.getUniformLocation(program, 'uTime'),
            uDpr: gl.getUniformLocation(program, 'uDpr')
          };

          gl.uniform1i(uniforms.uCanopy, 0);
          gl.uniform1i(uniforms.uAscii, 1);
          useWebGL = true;
        }
      }
    }

    const fallbackCtx = !useWebGL ? mainCanvas.getContext('2d') : null;

    // =========================================================================
    // 7. RESPONSIVE SIZING & ANIMATION LOOP
    // =========================================================================
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let cssW = container.clientWidth || window.innerWidth;
    let cssH = container.clientHeight || window.innerHeight;

    const handleResize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      cssW = Math.max(1, container.clientWidth || window.innerWidth);
      cssH = Math.max(1, container.clientHeight || window.innerHeight);
      mainCanvas.width = Math.floor(cssW * dpr);
      mainCanvas.height = Math.floor(cssH * dpr);
      resizeCanopyBuffer(cssW, cssH);
    };

    handleResize();
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    let rafId = 0;
    let lastTs = 0;
    let elapsed = 0;

    const animate = (ts) => {
      if (!lastTs) lastTs = ts;
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      elapsed += dt;

      pointer.vx *= 0.86;
      pointer.vy *= 0.86;
      pointer.strength *= pointer.active ? 0.94 : 0.85;

      for (let i = 0; i < drifters.length; i++) {
        const p = drifters[i];
        p.life += dt;
        const curlX = Math.sin(elapsed * 1.15 + p.y * 4.8 + p.phase) * 0.022;
        const curlY = Math.cos(elapsed * 1.45 + p.x * 4.2 + p.phase) * 0.014;
        p.x += (p.vx + curlX) * dt;
        p.y += (p.vy + curlY) * dt;

        if (pointer.strength > 0.01) {
          const dx = p.x - pointer.x;
          const dy = p.y - pointer.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < 0.055) {
            const push = (1 - d2 / 0.055) * pointer.strength;
            p.x += pointer.vx * push * 0.025;
            p.y += pointer.vy * push * 0.025;
          }
        }

        if (p.life > p.maxLife || p.x > 1.08 || p.y > 1.08 || p.x < -0.08) {
          resetDrifter(p, false);
        }
      }

      renderBotanicalLayer(elapsed);

      if (useWebGL && gl) {
        gl.viewport(0, 0, mainCanvas.width, mainCanvas.height);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, canopyTex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canopyCanvas);

        gl.uniform2f(uniforms.uRes, mainCanvas.width, mainCanvas.height);
        gl.uniform1f(uniforms.uTime, elapsed);
        gl.uniform1f(uniforms.uDpr, dpr);

        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      } else if (fallbackCtx) {
        const grad = fallbackCtx.createLinearGradient(0, 0, mainCanvas.width, mainCanvas.height);
        grad.addColorStop(0, '#0c2a4d');
        grad.addColorStop(0.55, '#245a85');
        grad.addColorStop(1, '#f4eed7');
        fallbackCtx.fillStyle = grad;
        fallbackCtx.fillRect(0, 0, mainCanvas.width, mainCanvas.height);
        fallbackCtx.drawImage(canopyCanvas, 0, 0, mainCanvas.width, mainCanvas.height);
      }

      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    // =========================================================================
    // 8. COMPLETE REACT LIFECYCLE CLEANUP
    // =========================================================================
    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      window.removeEventListener('mousemove', handlePointerMove);
      window.removeEventListener('touchmove', handlePointerMove);
      window.removeEventListener('mouseleave', handlePointerLeave);

      if (gl) {
        if (canopyTex) gl.deleteTexture(canopyTex);
        if (asciiTex) gl.deleteTexture(asciiTex);
        if (vertexBuf) gl.deleteBuffer(vertexBuf);
        if (program) gl.deleteProgram(program);
        if (vs) gl.deleteShader(vs);
        if (fs) gl.deleteShader(fs);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className={className}
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        overflow: 'hidden',
        margin: 0,
        padding: 0,
        backgroundColor: '#f4eed7',
        ...style
      }}
    >
      <canvas
        ref={canvasRef}
        style={{
          display: 'block',
          width: '100%',
          height: '100%'
        }}
      />
    </div>
  );
};

export default LoginAnimation;