import React, { useEffect, useRef } from 'react';

const BAYER_8X8 = [
  [ 0, 32,  8, 40,  2, 34, 10, 42],
  [48, 16, 56, 24, 50, 18, 58, 26],
  [12, 44,  4, 36, 14, 46,  6, 38],
  [60, 28, 52, 20, 62, 30, 54, 22],
  [ 3, 35, 11, 43,  1, 33,  9, 41],
  [51, 19, 59, 27, 49, 17, 57, 25],
  [15, 47,  7, 39, 13, 45,  5, 37],
  [63, 31, 55, 23, 61, 29, 53, 21]
];

function hexToRgbNorm(hex, fallback) {
  if (typeof hex !== 'string') return fallback;
  let clean = hex.trim().replace(/^#/, '');
  if (clean.length === 3) {
    clean = clean[0] + clean[0] + clean[1] + clean[1] + clean[2] + clean[2];
  }
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return fallback;
  const num = parseInt(clean, 16);
  return [
    ((num >> 16) & 255) / 255,
    ((num >> 8) & 255) / 255,
    (num & 255) / 255
  ];
}

export const LoginBackground = ({
  pixelSize = 3,
  speed = 1,
  inkColor = '#2260B8',
  bgColor = '#FFFFFF',
  className = '',
  style = {}
}) => {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const inkRgb = hexToRgbNorm(inkColor, [0.133, 0.376, 0.722]);
    const bgRgb = hexToRgbNorm(bgColor, [1.0, 1.0, 1.0]);

    // Smooth pointer parallax state (±1.5%)
    const pointer = { tx: 0, ty: 0, x: 0, y: 0 };

    const handlePointerMove = (e) => {
      const w = window.innerWidth || 1;
      const h = window.innerHeight || 1;
      const cx = e.touches ? e.touches[0].clientX : e.clientX;
      const cy = e.touches ? e.touches[0].clientY : e.clientY;
      pointer.tx = ((cx / w) - 0.5) * 2.0;
      pointer.ty = ((cy / h) - 0.5) * 2.0;
    };

    const handlePointerLeave = () => {
      pointer.tx = 0;
      pointer.ty = 0;
    };

    window.addEventListener('mousemove', handlePointerMove, { passive: true });
    window.addEventListener('touchmove', handlePointerMove, { passive: true });
    window.addEventListener('mouseleave', handlePointerLeave, { passive: true });

    // =========================================================================
    // WEBGL 8x8 BAYER ORDERED-DITHERED CLOUDSCAPE SHADER
    // =========================================================================
    const gl = canvas.getContext('webgl', {
      antialias: false,
      alpha: false,
      preserveDrawingBuffer: false
    });

    const VERT_SRC = `
      attribute vec2 aPos;
      void main() {
        gl_Position = vec4(aPos, 0.0, 1.0);
      }
    `;

    const FRAG_SRC = `
      precision highp float;

      uniform sampler2D uBayer;
      uniform vec2 uRes;
      uniform vec2 uParallax;
      uniform float uTime;
      uniform float uCell;
      uniform vec3 uInkColor;
      uniform vec3 uBgColor;

      float hash21(vec2 p) {
        p = fract(p * vec2(127.1, 311.7));
        p += dot(p, p + 34.53);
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
          p = rot * p * 2.02 + vec2(19.3, 41.7);
          amp *= 0.50;
        }
        return v;
      }

      // Main sculptural billowing cumulus cloud bank
      float cumulusField(vec2 uv, float t) {
        float aspect = uRes.x / max(1.0, uRes.y);
        vec2 p = vec2(uv.x * aspect, uv.y);

        // Gentle horizontal wind drift + parallax
        vec2 drift = vec2(-t * 0.022, t * 0.0025) + uParallax * 0.015;
        vec2 qCoord = p * 2.15 + drift;

        // Multi-octave domain warping for crisp cauliflower silhouettes
        vec2 q = vec2(
          fbm(qCoord + vec2(1.2, 3.4)),
          fbm(qCoord + vec2(6.8, 2.1))
        );
        vec2 r = vec2(
          fbm(qCoord + 1.55 * q + vec2(2.3, 8.7) + t * 0.008),
          fbm(qCoord + 1.55 * q + vec2(9.1, 4.2) - t * 0.006)
        );
        float n = fbm(qCoord + 1.35 * r);

        // Diagonal cumulus ridge: open sky upper-right, billowing mass across middle/bottom
        float horizonSlope = 0.24 + uv.x * 0.22 + sin(uv.x * 4.2 - t * 0.09) * 0.05;
        float verticalMask = smoothstep(horizonSlope - 0.16, horizonSlope + 0.34, uv.y);
        float lowerMass = smoothstep(0.62, 1.08, uv.y) * 0.28;

        float raw = n * 0.92 + verticalMask * 0.54 + lowerMass - 0.42;
        return smoothstep(0.46, 0.72, raw);
      }

      // High-altitude streaky cirrus wisps in the upper sky
      float cirrusField(vec2 uv, float t) {
        float aspect = uRes.x / max(1.0, uRes.y);
        vec2 p = vec2(uv.x * aspect * 1.15 - t * 0.032, uv.y * 5.6) + uParallax * 0.008;
        float w = fbm(p + vec2(fbm(p * 1.4) * 0.9, 0.0));
        float band = smoothstep(0.04, 0.16, uv.y) * (1.0 - smoothstep(0.28, 0.48, uv.y));
        return smoothstep(0.56, 0.78, w) * band;
      }

      void main() {
        // Snap every fragment to its discrete square dither cell
        vec2 cellCoord = floor(gl_FragCoord.xy / uCell);
        vec2 uv = (cellCoord + 0.5) * uCell / uRes;
        uv.y = 1.0 - uv.y; // Top = 0.0, Bottom = 1.0

        // 1. Zenith cobalt sky density (tight 50%–62% checkerboard print tone)
        float skyInk = mix(0.62, 0.44, smoothstep(0.0, 0.72, uv.y));

        // 2. Drifting upper-sky cirrus bands lighten the sky dots
        float cirrus = cirrusField(uv, uTime);
        skyInk = mix(skyInk, 0.16, cirrus * 0.72);

        // 3. Sculptural cumulus cloud mass + analytical upper-left sunlight self-shadowing
        float c0 = cumulusField(uv, uTime);
        float cSun = cumulusField(uv + vec2(-0.022, -0.042), uTime);
        float cUnder = cumulusField(uv + vec2(0.012, 0.055), uTime);

        float selfShadow = clamp((c0 - cSun) * 2.4 + 0.24, 0.0, 1.0);
        float bellyShade = smoothstep(0.42, 0.98, uv.y) * 0.55 + (1.0 - cUnder) * 0.14;
        float cloudShade = clamp(selfShadow * 0.62 + bellyShade * 0.52, 0.0, 1.0);

        // Sunlit crests drop to pure white (0.0 ink); shaded bellies step into crosshatch dots
        float cloudInk = mix(0.0, 0.44, smoothstep(0.26, 0.92, cloudShade));

        // 4. Combine sky & cumulus density
        float inkDensity = mix(skyInk, cloudInk, c0);

        // 5. Exact 8x8 Bayer ordered dithering threshold (strictly binary 2-tone)
        vec2 bayerUv = (mod(cellCoord, 8.0) + 0.5) / 8.0;
        float threshold = texture2D(uBayer, bayerUv).r;
        float isInk = step(threshold, inkDensity);

        vec3 finalColor = mix(uBgColor, uInkColor, isInk);
        gl_FragColor = vec4(finalColor, 1.0);
      }
    `;

    let program = null;
    let vertexBuf = null;
    let bayerTex = null;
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
          gl.bufferData(
            gl.ARRAY_BUFFER,
            new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
            gl.STATIC_DRAW
          );

          const aPos = gl.getAttribLocation(program, 'aPos');
          gl.enableVertexAttribArray(aPos);
          gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

          // Upload exact 8x8 Bayer matrix as a NEAREST-filtered texture
          const bayerData = new Uint8Array(64 * 4);
          for (let y = 0; y < 8; y++) {
            for (let x = 0; x < 8; x++) {
              const v = Math.round(((BAYER_8X8[y][x] + 0.5) / 64) * 255);
              const idx = (y * 8 + x) * 4;
              bayerData[idx] = v;
              bayerData[idx + 1] = v;
              bayerData[idx + 2] = v;
              bayerData[idx + 3] = 255;
            }
          }

          bayerTex = gl.createTexture();
          gl.activeTexture(gl.TEXTURE0);
          gl.bindTexture(gl.TEXTURE_2D, bayerTex);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
          gl.texImage2D(
            gl.TEXTURE_2D,
            0,
            gl.RGBA,
            8,
            8,
            0,
            gl.RGBA,
            gl.UNSIGNED_BYTE,
            bayerData
          );

          uniforms = {
            uBayer: gl.getUniformLocation(program, 'uBayer'),
            uRes: gl.getUniformLocation(program, 'uRes'),
            uParallax: gl.getUniformLocation(program, 'uParallax'),
            uTime: gl.getUniformLocation(program, 'uTime'),
            uCell: gl.getUniformLocation(program, 'uCell'),
            uInkColor: gl.getUniformLocation(program, 'uInkColor'),
            uBgColor: gl.getUniformLocation(program, 'uBgColor')
          };

          gl.uniform1i(uniforms.uBayer, 0);
          gl.uniform3fv(uniforms.uInkColor, inkRgb);
          gl.uniform3fv(uniforms.uBgColor, bgRgb);
          useWebGL = true;
        }
      }
    }

    // =========================================================================
    // CANVAS 2D BAYER FALLBACK (if WebGL is unavailable)
    // =========================================================================
    const ctx2d = !useWebGL ? canvas.getContext('2d') : null;

    function renderFallback(t, cell) {
      if (!ctx2d) return;
      const W = canvas.width;
      const H = canvas.height;
      const cols = Math.ceil(W / cell);
      const rows = Math.ceil(H / cell);

      ctx2d.fillStyle = bgColor;
      ctx2d.fillRect(0, 0, W, H);
      ctx2d.fillStyle = inkColor;

      for (let r = 0; r < rows; r++) {
        const v = (r + 0.5) / rows;
        for (let c = 0; c < cols; c++) {
          const u = (c + 0.5) / cols;
          const wave =
            Math.sin(u * 5.2 - t * 0.25 + pointer.x * 0.15) * 0.08 +
            Math.sin(u * 11.4 + v * 3.1 - t * 0.18) * 0.045 +
            Math.cos(u * 19.0 - v * 6.0 + t * 0.12) * 0.025;
          const ridge = 0.28 + u * 0.2 + wave;
          const cloud = Math.max(0, Math.min(1, (v - ridge) * 4.2));
          const skyInk = 0.58 - v * 0.14;
          const cloudInk = Math.max(0, Math.min(0.42, (v - ridge - 0.14) * 0.95));
          const density = skyInk * (1 - cloud) + cloudInk * cloud;
          const threshold = (BAYER_8X8[r & 7][c & 7] + 0.5) / 64;
          if (density >= threshold) {
            ctx2d.fillRect(c * cell, r * cell, cell, cell);
          }
        }
      }
    }

    // =========================================================================
    // RESPONSIVE SIZING & 60FPS ANIMATION LOOP
    // =========================================================================
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const handleResize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cssW = Math.max(1, container.clientWidth || window.innerWidth);
      const cssH = Math.max(1, container.clientHeight || window.innerHeight);
      canvas.width = Math.floor(cssW * dpr);
      canvas.height = Math.floor(cssH * dpr);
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
      elapsed += dt * speed;

      // Smoothly ease pointer parallax
      pointer.x += (pointer.tx - pointer.x) * Math.min(1, dt * 3.5);
      pointer.y += (pointer.ty - pointer.y) * Math.min(1, dt * 3.5);

      const cell = Math.max(1, Math.round(pixelSize * dpr));

      if (useWebGL && gl) {
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.uniform2f(uniforms.uRes, canvas.width, canvas.height);
        gl.uniform2f(uniforms.uParallax, pointer.x, pointer.y);
        gl.uniform1f(uniforms.uTime, elapsed);
        gl.uniform1f(uniforms.uCell, cell);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      } else {
        renderFallback(elapsed, Math.max(2, cell));
      }

      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      window.removeEventListener('mousemove', handlePointerMove);
      window.removeEventListener('touchmove', handlePointerMove);
      window.removeEventListener('mouseleave', handlePointerLeave);

      if (gl) {
        if (bayerTex) gl.deleteTexture(bayerTex);
        if (vertexBuf) gl.deleteBuffer(vertexBuf);
        if (program) gl.deleteProgram(program);
        if (vs) gl.deleteShader(vs);
        if (fs) gl.deleteShader(fs);
      }
    };
  }, [pixelSize, speed, inkColor, bgColor]);

  return (
    <div
      ref={containerRef}
      className={className}
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        overflow: 'hidden',
        backgroundColor: bgColor,
        ...style
      }}
    >
      <canvas
        ref={canvasRef}
        style={{
          display: 'block',
          width: '100%',
          height: '100%',
          imageRendering: 'pixelated'
        }}
      />
    </div>
  );
};

export default LoginBackground;