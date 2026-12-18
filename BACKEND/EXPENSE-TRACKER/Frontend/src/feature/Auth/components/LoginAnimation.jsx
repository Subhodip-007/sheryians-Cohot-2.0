import React, { useEffect, useRef } from 'react';

/**
 * LoginAnimation
 * Full-bleed living Van Gogh x Expense Tracker Risograph print for a login panel.
 * Renders swirling GPU vortex clouds, distant blue hills, flame-like cypress trees,
 * a rippling golden wheat field with red poppies, and 30+ 3D-bending vintage banknotes
 * through a color-preserving 45° halftone & micro-ASCII WebGL shader.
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
    const rand = mulberry32(202612199);

    // =========================================================================
    // 2. INTERACTIVE WIND GUST WAKE STATE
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
      const touch = e.touches && e.touches[0];
      const clientX = touch ? touch.clientX : e.clientX;
      const clientY = touch ? touch.clientY : e.clientY;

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
        pointer.vx = clamp((nx - pointer.x) * 20, -1.4, 1.4);
        pointer.vy = clamp((ny - pointer.y) * 20, -1.4, 1.4);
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
    // 3. PROCEDURAL VINTAGE ENGRAVED BANKNOTE SPRITE (RENDERED ONCE)
    // =========================================================================
    function createBanknoteSprite() {
      const bw = 240;
      const bh = 108;
      const c = document.createElement('canvas');
      c.width = bw;
      c.height = bh;
      const ctx = c.getContext('2d');

      // Aged cream-sage banknote paper
      const bg = ctx.createLinearGradient(0, 0, bw, bh);
      bg.addColorStop(0.0, '#eae6c8');
      bg.addColorStop(0.5, '#d8dcba');
      bg.addColorStop(1.0, '#c8d1a8');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, bw, bh);

      // Subtle engraved background micro-lines
      ctx.strokeStyle = 'rgba(48, 79, 54, 0.16)';
      ctx.lineWidth = 1;
      for (let y = 10; y < bh - 10; y += 4) {
        ctx.beginPath();
        ctx.moveTo(10, y);
        ctx.lineTo(bw - 10, y);
        ctx.stroke();
      }

      // Outer deep olive banknote frame
      ctx.strokeStyle = '#25422e';
      ctx.lineWidth = 5;
      ctx.strokeRect(5, 5, bw - 10, bh - 10);

      // Inner ornate double hairline border
      ctx.strokeStyle = '#4e7350';
      ctx.lineWidth = 2;
      ctx.strokeRect(12, 12, bw - 24, bh - 24);
      ctx.strokeStyle = '#1d3525';
      ctx.lineWidth = 1;
      ctx.strokeRect(16, 16, bw - 32, bh - 32);

      // Corner guilloché rosettes + corner denomination badges
      const corners = [
        [26, 25],
        [bw - 26, 25],
        [26, bh - 25],
        [bw - 26, bh - 25]
      ];
      for (let i = 0; i < corners.length; i++) {
        const [cx, cy] = corners[i];
        ctx.fillStyle = '#33593c';
        ctx.beginPath();
        ctx.ellipse(cx, cy, 13, 9, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#e7e4c5';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.ellipse(cx, cy, 9.5, 6, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Left & right vintage treasury seals & serial strokes
      ctx.strokeStyle = '#3d6344';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(58, bh * 0.52, 15, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(bw - 58, bh * 0.52, 15, 0, Math.PI * 2);
      ctx.stroke();

      // Subtle wavy decorative filigree flanking the center medallion
      ctx.strokeStyle = '#2c4c34';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(40, 26);
      ctx.lineTo(84, 26);
      ctx.moveTo(bw - 84, 26);
      ctx.lineTo(bw - 40, 26);
      ctx.moveTo(42, bh - 26);
      ctx.lineTo(86, bh - 26);
      ctx.moveTo(bw - 86, bh - 26);
      ctx.lineTo(bw - 42, bh - 26);
      ctx.stroke();

      // Central engraved oval portrait medallion
      ctx.save();
      ctx.translate(bw * 0.5, bh * 0.5);

      ctx.fillStyle = '#203b2a';
      ctx.beginPath();
      ctx.ellipse(0, 0, 31, 39, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#d9ddb8';
      ctx.beginPath();
      ctx.ellipse(0, 0, 25, 33, 0, 0, Math.PI * 2);
      ctx.fill();

      // Painterly engraved portrait bust inside medallion
      ctx.fillStyle = '#223e2c';
      // Shoulders
      ctx.beginPath();
      ctx.ellipse(0, 22, 18, 13, 0, Math.PI, Math.PI * 2);
      ctx.fill();
      // Head
      ctx.beginPath();
      ctx.ellipse(0, -4, 11, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      // Sunlit painterly cheek/brow highlight
      ctx.fillStyle = '#9aa884';
      ctx.beginPath();
      ctx.ellipse(-2.5, -6, 6, 8, -0.2, 0, Math.PI * 2);
      ctx.fill();

      // Medallion inner ring
      ctx.strokeStyle = '#e7e4c5';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(0, 0, 28, 36, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      return c;
    }

    const billSprite = createBanknoteSprite();

    // =========================================================================
    // 4. PROCEDURAL VAN GOGH LANDSCAPE DATA (CYPRESSES, OLIVES, WHEAT, POPPIES)
    // =========================================================================

    // A. Gnarled Olive & Cypress Midground Bushes (Left & Right horizon)
    const oliveStrokes = [];
    const oliveClusters = [
      { cx: 0.14, cy: 0.57, rx: 0.17, ry: 0.085, count: 165, palette: ['#1d4631', '#3d6e47', '#89ad7f', '#c7d9ad', '#28573c'] },
      { cx: 0.25, cy: 0.55, rx: 0.11, ry: 0.065, count: 85,  palette: ['#183c2b', '#2f613d', '#6d9464', '#b4cc99'] },
      { cx: 0.58, cy: 0.54, rx: 0.09, ry: 0.045, count: 55,  palette: ['#133829', '#255537', '#557d4d'] },
      { cx: 0.87, cy: 0.58, rx: 0.12, ry: 0.065, count: 75,  palette: ['#113325', '#2a5a34', '#568540', '#96a847'] }
    ];
    for (let c = 0; c < oliveClusters.length; c++) {
      const cl = oliveClusters[c];
      for (let i = 0; i < cl.count; i++) {
        const ang = rand() * Math.PI * 2;
        const rad = Math.pow(rand(), 0.55);
        const x = cl.cx + Math.cos(ang) * cl.rx * rad;
        const y = cl.cy + Math.sin(ang) * cl.ry * rad;
        oliveStrokes.push({
          x,
          y,
          len: 0.014 + rand() * 0.022,
          wid: 0.004 + rand() * 0.006,
          angle: ang + (rand() - 0.5) * 0.9,
          color: cl.palette[Math.floor(rand() * cl.palette.length)],
          phase: rand() * Math.PI * 2
        });
      }
    }

    // B. Towering Flame-Shaped Cypresses on the Right (Main spire + twin companion)
    const cypressTrees = [
      { baseX: 0.785, baseY: 0.62, height: 0.24, maxHalfW: 0.048, seed: 1, swayAmp: 0.016 },
      { baseX: 0.865, baseY: 0.63, height: 0.445, maxHalfW: 0.072, seed: 2, swayAmp: 0.024 }
    ];

    const cypressStrokes = [];
    const CYPRESS_COLORS = ['#092228', '#0e332d', '#164a38', '#236342', '#3f7848', '#8c8a3c'];

    for (let tIdx = 0; tIdx < cypressTrees.length; tIdx++) {
      const tr = cypressTrees[tIdx];
      const count = tIdx === 1 ? 260 : 120;
      for (let i = 0; i < count; i++) {
        const hFrac = rand(); // 0 = base, 1 = flame tip
        // Classic Van Gogh cypress flame profile: bulbous lower-mid, tapering sharply to flickering apex
        const env = Math.pow(1 - hFrac, 0.72) * Math.sin(Math.min(1, hFrac * 1.15 + 0.14) * Math.PI * 0.88);
        const xOff = (rand() - 0.5) * 2.0 * tr.maxHalfW * (0.25 + env * 1.15);
        const edgeBoost = Math.abs(xOff) / Math.max(0.005, tr.maxHalfW * (0.25 + env));

        // Darker core, sunlit olive-emerald & warm ochre strokes licking up the outer edges
        let colIdx = Math.floor(rand() * 3);
        if (edgeBoost > 0.65 && rand() < 0.62) colIdx = 3 + Math.floor(rand() * 2);
        if (xOff < 0 && edgeBoost > 0.55 && rand() < 0.25) colIdx = 5;

        cypressStrokes.push({
          treeIdx: tIdx,
          hFrac,
          xOff,
          len: (0.022 + rand() * 0.032) * (1.0 - hFrac * 0.35),
          wid: (0.005 + rand() * 0.0075) * (1.0 - hFrac * 0.42),
          curve: (xOff >= 0 ? 1 : -1) * (0.18 + rand() * 0.35),
          phase: rand() * Math.PI * 2,
          color: CYPRESS_COLORS[colIdx]
        });
      }
    }
    cypressStrokes.sort((a, b) => a.hFrac - b.hFrac);

    // C. Rippling Golden Van Gogh Wheat Field (~920 curved impasto strokes)
    const wheatStrokes = [];
    const WHEAT_PALETTE = [
      '#9e6b17', // Deep amber shadow
      '#c78d1c', // Warm golden ochre
      '#dfa826', // Classic Van Gogh wheat gold
      '#f2c946', // Sunlit cadmium yellow
      '#f8df76', // Pale sunlit grain highlight
      '#7a7d28'  // Occasional olive-gold grass blade
    ];

    for (let i = 0; i < 920; i++) {
      // Distribute back-to-front with perspective density
      const depth = Math.pow(rand(), 0.78); // 0 = horizon, 1 = foreground bottom
      const y = 0.575 + depth * 0.46;
      const x = -0.05 + rand() * 1.10;

      // Foreground lower-right has greener grass tufts for the poppies
      const inPoppyPatch = x > 0.52 && y > 0.74;
      let color;
      if (inPoppyPatch && rand() < 0.46) {
        const gRoll = rand();
        color = gRoll < 0.35 ? '#265c34' : gRoll < 0.72 ? '#4d823b' : '#7ea340';
      } else {
        const r = rand();
        if (r < 0.16) color = WHEAT_PALETTE[0];
        else if (r < 0.40) color = WHEAT_PALETTE[1];
        else if (r < 0.68) color = WHEAT_PALETTE[2];
        else if (r < 0.88) color = WHEAT_PALETTE[3];
        else if (r < 0.96) color = WHEAT_PALETTE[4];
        else color = WHEAT_PALETTE[5];
      }

      wheatStrokes.push({
        x,
        y,
        depth,
        len: (0.022 + rand() * 0.036) * (0.52 + depth * 1.18),
        wid: (0.0028 + rand() * 0.0046) * (0.55 + depth * 1.15),
        lean: 0.45 + (rand() - 0.5) * 0.65 + Math.sin(x * 7.5 + y * 5.0) * 0.35,
        arch: (rand() - 0.35) * 0.55,
        phase: rand() * Math.PI * 2,
        color
      });
    }
    wheatStrokes.sort((a, b) => a.y - b.y);

    // D. Vibrant Crimson Poppies in the lower-right foreground
    const poppies = [];
    for (let i = 0; i < 28; i++) {
      const cluster = i < 20;
      const x = cluster ? 0.58 + rand() * 0.40 : 0.36 + rand() * 0.25;
      const y = cluster ? 0.75 + rand() * 0.24 : 0.84 + rand() * 0.15;
      poppies.push({
        x,
        y,
        r: (0.0065 + rand() * 0.009) * (0.65 + (y - 0.7) * 1.4),
        phase: rand() * Math.PI * 2,
        petals: 4 + Math.floor(rand() * 2)
      });
    }
    poppies.sort((a, b) => a.y - b.y);

    // E. 30 Sinuous 3D-Bending Fluttering Banknotes (Sky, Midground & Foreground)
    const bills = [];
    function resetBill(b, initial = false) {
      // Three depth tiers: distant sky (0), mid-wind (1), hero foreground (2)
      const tierRoll = b.tier !== undefined ? b.tier : (rand() < 0.42 ? 0 : rand() < 0.78 ? 1 : 2);
      b.tier = tierRoll;

      if (initial) {
        b.x = -0.05 + rand() * 1.08;
        b.y = tierRoll === 0 ? 0.04 + rand() * 0.46 : tierRoll === 1 ? 0.12 + rand() * 0.62 : 0.14 + rand() * 0.80;
      } else {
        // Spawn mostly along the sweeping upper-left / top wind intake
        if (rand() < 0.62) {
          b.x = -0.14 - rand() * 0.12;
          b.y = 0.02 + rand() * 0.82;
        } else {
          b.x = 0.05 + rand() * 0.85;
          b.y = -0.12 - rand() * 0.10;
        }
      }

      const scaleBase = tierRoll === 0 ? 0.055 + rand() * 0.038 : tierRoll === 1 ? 0.105 + rand() * 0.052 : 0.175 + rand() * 0.075;
      b.length = scaleBase;
      b.height = scaleBase * 0.45;
      b.vx = (0.032 + rand() * 0.038) * (0.68 + tierRoll * 0.34);
      b.vy = (0.012 + rand() * 0.022) * (0.72 + tierRoll * 0.28);
      b.baseAngle = -0.45 + rand() * 1.45;
      b.rotSpeed = (rand() - 0.5) * 0.38;
      b.waveAmp = 0.15 + rand() * 0.18;
      b.waveFreq = 4.2 + rand() * 2.4;
      b.flutterSpeed = 2.6 + rand() * 2.2;
      b.twistPhase = rand() * Math.PI * 2;
      b.twistSpeed = 0.8 + rand() * 1.1;
      b.phase = rand() * Math.PI * 2;
    }

    for (let i = 0; i < 30; i++) {
      const b = { tier: i < 13 ? 0 : i < 24 ? 1 : 2 };
      resetBill(b, true);
      bills.push(b);
    }

    // =========================================================================
    // 5. STAGE 1 — HIGH-DPI OFFSCREEN PAINTERLY SCENE & 3D BILL RENDERER
    // =========================================================================
    const sceneCanvas = document.createElement('canvas');
    const sceneCtx = sceneCanvas.getContext('2d');
    let CW = 1024;
    let CH = 768;

    function resizeSceneBuffer(cssW, cssH) {
      const aspect = cssW / Math.max(1, cssH);
      if (aspect >= 1) {
        CW = 1024;
        CH = Math.max(576, Math.round(CW / aspect));
      } else {
        CH = 1024;
        CW = Math.max(576, Math.round(CH * aspect));
      }
      sceneCanvas.width = CW;
      sceneCanvas.height = CH;
    }

    function getPointerPush(nx, ny) {
      if (pointer.strength <= 0.01) return { dx: 0, dy: 0 };
      const px = nx - pointer.x;
      const py = ny - pointer.y;
      const d2 = px * px + py * py;
      if (d2 >= 0.065) return { dx: 0, dy: 0 };
      const f = (1 - d2 / 0.065) * pointer.strength;
      return { dx: pointer.vx * f, dy: pointer.vy * f };
    }

    // Draws a genuinely bent, rippling 3D ribbon banknote using textured affine strips
    function drawFlutteringBill(ctx, b, W, H, minDim, t) {
      const strips = b.tier === 2 ? 12 : b.tier === 1 ? 10 : 7;
      const lenPx = b.length * minDim;
      const halfHPx = b.height * minDim * 0.5;
      const cx = b.x * W;
      const cy = b.y * H;

      const angle = b.baseAngle + Math.sin(t * 0.65 + b.phase) * 0.28 + t * b.rotSpeed * 0.15;
      const cosA = Math.cos(angle);
      const sinA = Math.sin(angle);

      const sw = billSprite.width / strips;
      const sh = billSprite.height;

      // Sample ribbon spine points with sinuous S-wave bend and 3D twist foreshortening
      const topPts = [];
      const botPts = [];
      const shades = [];

      for (let i = 0; i <= strips; i++) {
        const u = i / strips;
        const localX = (u - 0.5) * lenPx;
        const waveArg = u * b.waveFreq - t * b.flutterSpeed + b.phase;
        const localY = Math.sin(waveArg) * lenPx * b.waveAmp;

        // Slope of the wave gives authentic directional shading on crests vs troughs
        const dWave = Math.cos(waveArg);
        // Subtle 3D ribbon twist along its length
        const twist = Math.cos(t * b.twistSpeed + b.twistPhase + u * 1.35);
        const foreshorten = (0.34 + 0.66 * Math.abs(twist)) * (twist < 0 ? -1 : 1);

        // Rotate spine point into canvas space
        const sx = cx + localX * cosA - localY * sinA;
        const sy = cy + localX * sinA + localY * cosA;

        // Perpendicular normal tilted slightly by wave slope
        const tiltNorm = dWave * 0.22;
        const nx = -sinA + cosA * tiltNorm;
        const ny = cosA + sinA * tiltNorm;
        const nLen = Math.hypot(nx, ny) || 1;
        const ux = (nx / nLen) * halfHPx * foreshorten;
        const uy = (ny / nLen) * halfHPx * foreshorten;

        topPts.push({ x: sx - ux, y: sy - uy });
        botPts.push({ x: sx + ux, y: sy + uy });
        shades.push(dWave * 0.65 + (Math.abs(twist) - 0.5) * 0.35);
      }

      // Draw each textured quad strip using exact affine matrix transform
      for (let i = 0; i < strips; i++) {
        const tl = topPts[i];
        const tr = topPts[i + 1];
        const bl = botPts[i];

        const a = (tr.x - tl.x) / sw;
        const bM = (tr.y - tl.y) / sw;
        const c = (bl.x - tl.x) / sh;
        const d = (bl.y - tl.y) / sh;

        // Skip degenerate edge-on slivers
        if (Math.abs(a * d - bM * c) < 0.0005) continue;

        ctx.save();
        ctx.setTransform(a, bM, c, d, tl.x, tl.y);
        // +0.7px overlap eliminates hairline seams between curved ribbon strips
        ctx.drawImage(billSprite, i * sw, 0, sw, sh, 0, 0, sw + 0.7, sh);

        // Directional sunlight/shadow across the S-curve folds
        const shVal = (shades[i] + shades[i + 1]) * 0.5;
        if (shVal < 0) {
          ctx.fillStyle = `rgba(18, 42, 32, ${clamp(-shVal * 0.44, 0, 0.48)})`;
          ctx.fillRect(0, 0, sw + 0.7, sh);
        } else {
          ctx.fillStyle = `rgba(255, 248, 212, ${clamp(shVal * 0.24, 0, 0.28)})`;
          ctx.fillRect(0, 0, sw + 0.7, sh);
        }
        ctx.restore();
      }
    }

    function renderVanGoghScene(t) {
      const ctx = sceneCtx;
      const W = CW;
      const H = CH;
      const minDim = Math.min(W, H);
      const gust = Math.sin(t * 0.65) * 0.7 + Math.sin(t * 1.45) * 0.3;

      ctx.clearRect(0, 0, W, H);

      // -----------------------------------------------------------------------
      // 1. DISTANT SKY BILLS (Tier 0 — soaring high inside the swirling clouds)
      // -----------------------------------------------------------------------
      for (let i = 0; i < bills.length; i++) {
        if (bills[i].tier === 0) {
          drawFlutteringBill(ctx, bills[i], W, H, minDim, t);
        }
      }

      // -----------------------------------------------------------------------
      // 2. DISTANT ROLLING BLUE-INDIGO MOUNTAINS (Mid-horizon ridge)
      // -----------------------------------------------------------------------
      ctx.save();
      const drawMountainBand = (yBase, amp1, amp2, phase, fillStyle, strokeStyle) => {
        ctx.beginPath();
        ctx.moveTo(0, H * 0.72);
        for (let i = 0; i <= 48; i++) {
          const u = i / 48;
          const ridge =
            yBase -
            Math.sin(u * Math.PI * 2.2 + phase) * amp1 -
            Math.cos(u * Math.PI * 5.4 - phase * 0.7) * amp2;
          ctx.lineTo(u * W, ridge * H);
        }
        ctx.lineTo(W, H * 0.72);
        ctx.closePath();
        ctx.fillStyle = fillStyle;
        ctx.fill();

        // Thick impasto ridge highlight stroke
        ctx.strokeStyle = strokeStyle;
        ctx.lineWidth = Math.max(2.2, minDim * 0.005);
        ctx.stroke();
      };

      drawMountainBand(0.525, 0.036, 0.014, 0.4, '#294d85', '#7ca7d6');
      drawMountainBand(0.552, 0.025, 0.010, 1.8, '#1e3c6b', '#527eb5');
      ctx.restore();

      // -----------------------------------------------------------------------
      // 3. GNARLED OLIVE TREES & HORIZON BUSHES (Left & Mid-Right)
      // -----------------------------------------------------------------------
      ctx.save();
      // Subtle dark gnarled trunk accents beneath the left olive bush
      ctx.strokeStyle = '#182b3b';
      ctx.lineCap = 'round';
      ctx.lineWidth = Math.max(4, minDim * 0.011);
      ctx.beginPath();
      ctx.moveTo(W * 0.14, H * 0.65);
      ctx.quadraticCurveTo(W * 0.13, H * 0.60, W * 0.17, H * 0.58);
      ctx.moveTo(W * 0.19, H * 0.65);
      ctx.quadraticCurveTo(W * 0.21, H * 0.61, W * 0.24, H * 0.59);
      ctx.stroke();

      // Painterly swirling olive foliage brushstrokes
      for (let i = 0; i < oliveStrokes.length; i++) {
        const st = oliveStrokes[i];
        const push = getPointerPush(st.x, st.y);
        const sway = Math.sin(t * 1.4 + st.phase + gust) * 0.004 + push.dx * 0.015;
        const x = (st.x + sway) * W;
        const y = (st.y + push.dy * 0.01) * H;
        const len = st.len * minDim;
        const ang = st.angle + Math.sin(t * 1.8 + st.phase) * 0.12;

        ctx.strokeStyle = st.color;
        ctx.lineWidth = Math.max(2.0, st.wid * minDim);
        ctx.beginPath();
        ctx.moveTo(x - Math.cos(ang) * len * 0.5, y - Math.sin(ang) * len * 0.5);
        ctx.quadraticCurveTo(
          x - Math.sin(ang) * len * 0.22,
          y + Math.cos(ang) * len * 0.22,
          x + Math.cos(ang) * len * 0.5,
          y + Math.sin(ang) * len * 0.5
        );
        ctx.stroke();
      }
      ctx.restore();

      // -----------------------------------------------------------------------
      // 4. ICONIC TOWERING FLAME-SHAPED CYPRESSES (Right Side)
      // -----------------------------------------------------------------------
      ctx.save();
      ctx.lineCap = 'round';

      // Dark painterly core silhouette first so the cypress reads boldly against bright clouds
      for (let tIdx = 0; tIdx < cypressTrees.length; tIdx++) {
        const tr = cypressTrees[tIdx];
        const tipSway = Math.sin(t * 1.05 + tr.seed + gust * 0.7) * tr.swayAmp;
        const bx = tr.baseX * W;
        const by = tr.baseY * H;
        const ty = (tr.baseY - tr.height) * H;
        const tx = (tr.baseX + tipSway) * W;
        const hw = tr.maxHalfW * W;

        ctx.fillStyle = '#0a2429';
        ctx.beginPath();
        ctx.moveTo(bx - hw * 0.78, by);
        ctx.bezierCurveTo(
          bx - hw * 1.15, by - (by - ty) * 0.36,
          tx - hw * 0.45, by - (by - ty) * 0.76,
          tx, ty
        );
        ctx.bezierCurveTo(
          tx + hw * 0.45, by - (by - ty) * 0.76,
          bx + hw * 1.15, by - (by - ty) * 0.36,
          bx + hw * 0.78, by
        );
        ctx.closePath();
        ctx.fill();
      }

      // 380 upward-licking flame-like impasto cypress strokes
      for (let i = 0; i < cypressStrokes.length; i++) {
        const cs = cypressStrokes[i];
        const tr = cypressTrees[cs.treeIdx];
        const bendWeight = Math.pow(cs.hFrac, 1.55);
        const swayX =
          (Math.sin(t * 1.05 + tr.seed + gust * 0.7) * tr.swayAmp +
            Math.sin(t * 2.2 + cs.phase) * 0.004) *
          bendWeight;

        const nx = tr.baseX + cs.xOff + swayX;
        const ny = tr.baseY - cs.hFrac * tr.height;
        const push = getPointerPush(nx, ny);

        const x0 = (nx + push.dx * 0.02 * bendWeight) * W;
        const y0 = (ny + push.dy * 0.012 * bendWeight) * H;
        const len = cs.len * minDim;
        const cx = x0 + cs.curve * len + swayX * W * 0.35;
        const cy = y0 - len * 0.55;
        const x1 = x0 + cs.curve * len * 0.45 + swayX * W * 0.5;
        const y1 = y0 - len;

        ctx.strokeStyle = cs.color;
        ctx.lineWidth = Math.max(1.8, cs.wid * minDim);
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.quadraticCurveTo(cx, cy, x1, y1);
        ctx.stroke();
      }
      ctx.restore();

      // -----------------------------------------------------------------------
      // 5. MID-ALTITUDE BANKNOTES (Tier 1 — weaving across sky & cypress ridge)
      // -----------------------------------------------------------------------
      for (let i = 0; i < bills.length; i++) {
        if (bills[i].tier === 1) {
          drawFlutteringBill(ctx, bills[i], W, H, minDim, t);
        }
      }

      // -----------------------------------------------------------------------
      // 6. SWAYING GOLDEN VAN GOGH WHEAT FIELD (Lower 43% of canvas)
      // -----------------------------------------------------------------------
      ctx.save();
      // Undulating golden-ochre hillside underpainting
      const fieldGrad = ctx.createLinearGradient(0, H * 0.56, 0, H);
      fieldGrad.addColorStop(0.0, '#d9a429');
      fieldGrad.addColorStop(0.35, '#e8bc35');
      fieldGrad.addColorStop(0.75, '#c78c1c');
      fieldGrad.addColorStop(1.0, '#8f5f14');
      ctx.fillStyle = fieldGrad;

      ctx.beginPath();
      ctx.moveTo(0, H);
      ctx.lineTo(0, H * 0.61);
      for (let i = 0; i <= 32; i++) {
        const u = i / 32;
        const hillY = 0.605 - Math.sin(u * Math.PI * 1.4 - 0.3) * 0.032 + Math.cos(u * 9.0) * 0.008;
        ctx.lineTo(u * W, hillY * H);
      }
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fill();

      // 920 rhythmic curved golden wheat impasto strokes rippling in wind waves
      ctx.lineCap = 'round';
      for (let i = 0; i < wheatStrokes.length; i++) {
        const ws = wheatStrokes[i];
        const push = getPointerPush(ws.x, ws.y);
        const wave =
          Math.sin(t * 2.1 - ws.x * 8.5 + ws.y * 4.2 + gust) * 0.32 +
          Math.sin(t * 3.4 + ws.phase) * 0.12 +
          push.dx * 0.85;

        const x0 = ws.x * W;
        const y0 = ws.y * H;
        const len = ws.len * minDim;
        const bendX = Math.sin(ws.lean + wave) * len;
        const bendY = -Math.cos(ws.lean * 0.45) * len * 0.68;

        ctx.strokeStyle = ws.color;
        ctx.lineWidth = Math.max(1.5, ws.wid * minDim);
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.quadraticCurveTo(
          x0 + bendX * 0.45 + ws.arch * len * 0.35,
          y0 + bendY * 0.72,
          x0 + bendX,
          y0 + bendY + push.dy * minDim * 0.015
        );
        ctx.stroke();
      }

      // Vibrant Crimson Poppies in lower-right foreground
      for (let i = 0; i < poppies.length; i++) {
        const po = poppies[i];
        const push = getPointerPush(po.x, po.y);
        const sway = Math.sin(t * 2.0 - po.x * 7.5 + po.phase + gust) * 0.008 + push.dx * 0.022;
        const px = (po.x + sway) * W;
        const py = (po.y + push.dy * 0.012) * H;
        const r = po.r * minDim;

        // Scarlet petals
        ctx.fillStyle = '#cf2e20';
        for (let p = 0; p < po.petals; p++) {
          const a = (p / po.petals) * Math.PI * 2 + po.phase;
          ctx.beginPath();
          ctx.arc(px + Math.cos(a) * r * 0.45, py + Math.sin(a) * r * 0.45, r * 0.65, 0, Math.PI * 2);
          ctx.fill();
        }
        // Bright vermilion glint + dark poppy center
        ctx.fillStyle = '#f05435';
        ctx.beginPath();
        ctx.arc(px - r * 0.2, py - r * 0.25, r * 0.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#1b1615';
        ctx.beginPath();
        ctx.arc(px, py, r * 0.28, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // -----------------------------------------------------------------------
      // 7. HERO FOREGROUND BANKNOTES (Tier 2 — sweeping large across sky & wheat)
      // -----------------------------------------------------------------------
      for (let i = 0; i < bills.length; i++) {
        if (bills[i].tier === 2) {
          drawFlutteringBill(ctx, bills[i], W, H, minDim, t);
        }
      }
    }

    // =========================================================================
    // 6. STAGE 2 — WEBGL SWIRLING VAN GOGH SKY + 45° HALFTONE & MICRO-ASCII SHADER
    // =========================================================================
    const gl = mainCanvas.getContext('webgl', {
      antialias: false,
      alpha: false,
      preserveDrawingBuffer: false
    });

    const ASCII_CHARS = ' .,:;+*#%$';
    function createAsciiAtlas() {
      const cell = 32;
      const c = document.createElement('canvas');
      c.width = cell * ASCII_CHARS.length;
      c.height = cell;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 24px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace';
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

      uniform sampler2D uScene;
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
        for (int i = 0; i < 4; i++) {
          v += amp * vnoise(p);
          p = rot * p * 2.02 + vec2(17.1, 31.7);
          amp *= 0.50;
        }
        return v;
      }

      // Twist coordinate around a Van Gogh cloud vortex center
      vec2 vortexWarp(vec2 p, vec2 center, float radius, float strength) {
        vec2 d = p - center;
        float dist = length(d);
        float falloff = exp(-dist * dist / (radius * radius));
        float ang = strength * falloff;
        float s = sin(ang), c = cos(ang);
        return center + mat2(c, -s, s, c) * d;
      }

      // Painterly Van Gogh swirling sky (cobalt, turquoise currents, creamy spiral clouds)
      vec3 vanGoghSky(vec2 uv, float t) {
        float aspect = uRes.x / max(1.0, uRes.y);
        vec2 p = vec2(uv.x * aspect, uv.y);

        // Two iconic swirling cumulus vortices on the right & upper-right + gentle left eddy
        p = vortexWarp(p, vec2(0.76 * aspect, 0.14), 0.34, 2.55 + sin(t * 0.25) * 0.22);
        p = vortexWarp(p, vec2(0.66 * aspect, 0.36), 0.26, -2.35 + cos(t * 0.22) * 0.20);
        p = vortexWarp(p, vec2(0.18 * aspect, 0.22), 0.28, 1.75);

        vec2 drift = vec2(-t * 0.022, t * 0.004);
        vec2 sp = p * 2.55 + drift;

        // Multi-stage domain warp creating flowing impasto currents
        vec2 q = vec2(fbm(sp), fbm(sp + vec2(4.7, 1.9)));
        vec2 r = vec2(
          fbm(sp + 1.85 * q + vec2(2.1, 8.3) + t * 0.015),
          fbm(sp + 1.85 * q + vec2(7.6, 3.2) - t * 0.012)
        );
        float flow = fbm(sp + 1.6 * r);

        // Impasto brushstroke ribs riding along the curl stream
        float strokes = sin((p.x * 16.0 + p.y * 8.0 + flow * 9.5) * 2.4 - t * 0.35) * 0.5 + 0.5;
        float fineBrush = vnoise(sp * 7.5 + r * 4.0);

        // Iconic bright swirling white cloud pillows (strongest upper-right & mid-right)
        float cloudBias = smoothstep(0.05, 0.95, uv.x * 0.6 + uv.y * 0.45);
        float cloudMask = smoothstep(0.46, 0.74, flow + cloudBias * 0.18 + strokes * 0.08);
        float turqBand = smoothstep(0.32, 0.62, r.x) * (1.0 - cloudMask * 0.65);

        vec3 deepCobalt = vec3(0.118, 0.335, 0.665);
        vec3 cerulean   = vec3(0.285, 0.565, 0.815);
        vec3 turquoise  = vec3(0.385, 0.725, 0.735);
        vec3 creamCloud = vec3(0.968, 0.952, 0.882);

        vec3 sky = mix(deepCobalt, cerulean, clamp(flow * 1.1 + strokes * 0.22, 0.0, 1.0));
        sky = mix(sky, turquoise, turqBand * 0.72);
        sky = mix(sky, creamCloud, cloudMask);

        // Subtle impasto brushstroke luminance texture
        sky *= 0.94 + fineBrush * 0.11;
        return clamp(sky, 0.0, 1.0);
      }

      float halftone45(vec2 fragPx, float pitch, float darkness) {
        float s = 0.70710678;
        mat2 rot45 = mat2(s, -s, s, s);
        vec2 p = (rot45 * fragPx) / pitch;
        vec2 cellId = floor(p);
        vec2 f = fract(p) - 0.5;
        float jitter = (hash21(cellId) - 0.5) * 0.045;
        float d = length(f);
        float radius = sqrt(clamp(darkness + jitter, 0.0, 1.0)) * 0.69;
        float aa = max(0.04, 1.15 / pitch);
        return 1.0 - smoothstep(radius - aa, radius + aa, d);
      }

      float microAscii(vec2 fragPx, float pitch, float darkness) {
        vec2 cellSize = vec2(pitch * 1.12, pitch * 1.62);
        vec2 local = fract(fragPx / cellSize);
        local.y = 1.0 - local.y;
        float idx = floor(clamp(darkness * 9.99, 0.0, 9.0));
        vec2 atlasUv = vec2((idx + local.x) / 10.0, local.y);
        return texture2D(uAscii, atlasUv).r;
      }

      void main() {
        vec2 fragPx = gl_FragCoord.xy;
        float pitch = 3.5 * uDpr;

        // Warm archival cotton print paper
        vec3 paperBase = vec3(0.960, 0.938, 0.858);
        float grain = (hash21(floor(fragPx * 0.9)) - 0.5) * 0.042;
        float fiber = (vnoise(fragPx * vec2(0.07, 0.36)) - 0.5) * 0.024;
        vec3 paperCol = paperBase + vec3(grain + fiber, grain * 0.92 + fiber, grain * 0.78 + fiber);

        // 1. Swirling GPU Van Gogh Sky printed through 45° Risograph halftone
        vec3 skyRaw = vanGoghSky(vUv, uTime);
        float skyLum = dot(skyRaw, vec3(0.299, 0.587, 0.114));
        float skyDark = clamp((1.0 - skyLum) * 1.12, 0.04, 0.94);

        // Richly saturated print ink version of the sky hue
        vec3 skyInk = clamp(mix(skyRaw * 0.82, skyRaw, 0.55), 0.0, 1.0);
        float skyHT = halftone45(fragPx, pitch, skyDark);
        float skyAsc = microAscii(fragPx, pitch * 1.18, clamp(skyDark * 0.95, 0.0, 1.0));
        float skyMask = mix(skyHT, skyAsc, 0.28);
        vec3 skyPrint = mix(paperCol, skyInk + vec3(grain * 0.25), clamp(skyMask, 0.0, 1.0));

        // 2. Composite Foreground Landscape & 3D Fluttering Banknotes
        vec4 scene = texture2D(uScene, vUv);
        float alpha = scene.a;

        if (alpha < 0.02) {
          vec2 vc = vUv - 0.5;
          float vig = 1.0 - dot(vc, vc) * 0.22;
          gl_FragColor = vec4(skyPrint * mix(0.93, 1.0, clamp(vig, 0.0, 1.0)), 1.0);
          return;
        }

        vec3 fgCol = scene.rgb;
        float fgLum = dot(fgCol, vec3(0.299, 0.587, 0.114));
        float fgDark = clamp(1.0 - smoothstep(0.04, 0.94, fgLum), 0.0, 1.0);

        // Preserve vibrant yellow wheat, crimson poppies, cypress teal & banknote sage
        // by lightly tinting the local paper under bright golden/sage strokes
        float chroma = max(fgCol.r, max(fgCol.g, fgCol.b)) - min(fgCol.r, min(fgCol.g, fgCol.b));
        vec3 warmUnder = mix(paperCol, fgCol, clamp(0.42 + chroma * 0.45, 0.0, 0.82));
        vec3 fgInk = clamp(fgCol * 0.88, 0.0, 1.0);

        float fgHT = halftone45(fragPx, pitch * 0.92, clamp(fgDark * 1.06 + 0.08, 0.0, 1.0));
        float fgAsc = microAscii(fragPx, pitch * 1.12, clamp(fgDark * 1.12 + 0.12, 0.0, 1.0));
        float fgMask = mix(fgHT, fgAsc, 0.58);
        fgMask = mix(fgMask, 1.0, smoothstep(0.72, 0.95, fgDark) * 0.58);

        vec3 fgPrint = mix(warmUnder, fgInk + vec3(grain * 0.22), clamp(fgMask, 0.0, 1.0));

        vec3 finalCol = mix(skyPrint, fgPrint, smoothstep(0.05, 0.82, alpha));

        vec2 vc = vUv - 0.5;
        float vig = 1.0 - dot(vc, vc) * 0.22;
        finalCol *= mix(0.93, 1.0, clamp(vig, 0.0, 1.0));

        gl_FragColor = vec4(finalCol, 1.0);
      }
    `;

    let program = null;
    let vertexBuf = null;
    let sceneTex = null;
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

          sceneTex = gl.createTexture();
          gl.activeTexture(gl.TEXTURE0);
          gl.bindTexture(gl.TEXTURE_2D, sceneTex);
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
            uScene: gl.getUniformLocation(program, 'uScene'),
            uAscii: gl.getUniformLocation(program, 'uAscii'),
            uRes: gl.getUniformLocation(program, 'uRes'),
            uTime: gl.getUniformLocation(program, 'uTime'),
            uDpr: gl.getUniformLocation(program, 'uDpr')
          };

          gl.uniform1i(uniforms.uScene, 0);
          gl.uniform1i(uniforms.uAscii, 1);
          useWebGL = true;
        }
      }
    }

    const fallbackCtx = !useWebGL ? mainCanvas.getContext('2d') : null;

    // =========================================================================
    // 7. RESPONSIVE SIZING & 60FPS ANIMATION LOOP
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
      resizeSceneBuffer(cssW, cssH);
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
      pointer.strength *= pointer.active ? 0.94 : 0.86;

      // Update swirling Van Gogh wind physics on all 30 fluttering banknotes
      for (let i = 0; i < bills.length; i++) {
        const b = bills[i];
        const curlX = Math.sin(elapsed * 0.95 + b.y * 5.2 + b.phase) * 0.024;
        const curlY = Math.cos(elapsed * 1.15 + b.x * 4.4 + b.phase) * 0.018;

        b.x += (b.vx + curlX) * dt;
        b.y += (b.vy + curlY) * dt;

        // Pointer wind gust blows nearby banknotes dynamically
        if (pointer.strength > 0.01) {
          const dx = b.x - pointer.x;
          const dy = b.y - pointer.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < 0.075) {
            const push = (1 - d2 / 0.075) * pointer.strength;
            b.x += pointer.vx * push * 0.035;
            b.y += pointer.vy * push * 0.035;
            b.baseAngle += pointer.vx * push * 0.05;
          }
        }

        if (b.x > 1.24 || b.y > 1.18 || b.y < -0.24) {
          resetBill(b, false);
        }
      }

      renderVanGoghScene(elapsed);

      if (useWebGL && gl) {
        gl.viewport(0, 0, mainCanvas.width, mainCanvas.height);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, sceneTex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sceneCanvas);

        gl.uniform2f(uniforms.uRes, mainCanvas.width, mainCanvas.height);
        gl.uniform1f(uniforms.uTime, elapsed);
        gl.uniform1f(uniforms.uDpr, dpr);

        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      } else if (fallbackCtx) {
        const grad = fallbackCtx.createLinearGradient(0, 0, 0, mainCanvas.height * 0.65);
        grad.addColorStop(0, '#2a6bb0');
        grad.addColorStop(0.55, '#63b4bc');
        grad.addColorStop(1, '#f4eed7');
        fallbackCtx.fillStyle = grad;
        fallbackCtx.fillRect(0, 0, mainCanvas.width, mainCanvas.height);
        fallbackCtx.drawImage(sceneCanvas, 0, 0, mainCanvas.width, mainCanvas.height);
      }

      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    // =========================================================================
    // 8. CLEANUP
    // =========================================================================
    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      window.removeEventListener('mousemove', handlePointerMove);
      window.removeEventListener('touchmove', handlePointerMove);
      window.removeEventListener('mouseleave', handlePointerLeave);

      if (gl) {
        if (sceneTex) gl.deleteTexture(sceneTex);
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