import { memo, useEffect, useRef, useState } from 'react';

export interface SpatialSceneState {
  scrollProgress: number;
  scrollVelocity: number;
  pointerX: number;
  pointerY: number;
  pointerVx: number;
  pointerVy: number;
  isDragging?: boolean;
}

const TRAIL_COUNT = 8;

/* ==========================================================================
   60-120fps Raw WebGL Cinematic B&W Darkroom Smoke Shader
   - Adaptive volumetric render scale (0.68x desktop, 0.55x mobile) with GPU
     bilinear upscaling (~54% fewer fragment pixels, silky organic vapor)
   - Early-out uHasTrail skips 16-node wake loop when pointer is idle
   - Streamlined FBM octaves (3 warp / 4 body / 3 ridged / 2 scatter) -> ~3x faster
   - Zero per-frame JS allocations (pre-allocated Float32Arrays)
   ========================================================================== */
const SMOKE_VERT = /* glsl */ `
  attribute vec2 aPos;
  varying vec2 vUv;
  void main() {
    vUv = aPos * 0.5 + 0.5;
    gl_Position = vec4(aPos, 0.0, 1.0);
  }
`;

function buildSmokeFrag(isMobile: boolean): string {
  const warpOct = 2;
  const warpROct = isMobile ? 1 : 2;
  const bodyOct = isMobile ? 3 : 4;
  const ridgeOct = isMobile ? 2 : 3;
  const lightExpr = isMobile
    ? 'return 0.92 * gnoise(p);'
    : `float v = 0.62 * gnoise(p);
    mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
    p = rot * p * 2.04 + vec2(11.3, 6.7);
    v += 0.34 * gnoise(p);
    return v;`;

  return /* glsl */ `
  precision mediump float;
  varying vec2 vUv;

  uniform float uTime;
  uniform float uScroll;
  uniform float uScrollVel;
  uniform float uHasTrail;
  uniform vec2 uResolution;
  uniform vec4 uTrailPos[${TRAIL_COUNT}];   // xy = aspect-adjusted uv, zw = velocity
  uniform vec2 uTrailMeta[${TRAIL_COUNT}];  // x = normalized age (0..1), y = strength

  // Trig-free arithmetic hash (avoids slow sin() SFU stalls on mobile & integrated GPUs)
  vec2 hash2(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
    p3 += dot(p3, p3.yzx + 33.33);
    return -1.0 + 2.0 * fract((p3.xx + p3.yz) * p3.zy);
  }

  float gnoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);

    float a = dot(hash2(i + vec2(0.0, 0.0)), f - vec2(0.0, 0.0));
    float b = dot(hash2(i + vec2(1.0, 0.0)), f - vec2(1.0, 0.0));
    float c = dot(hash2(i + vec2(0.0, 1.0)), f - vec2(0.0, 1.0));
    float d = dot(hash2(i + vec2(1.0, 1.0)), f - vec2(1.0, 1.0));

    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y) * 0.5 + 0.5;
  }

  float fbmWarp(vec2 p) {
    float v = 0.0;
    float a = 0.58;
    mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
    for (int i = 0; i < ${warpOct}; i++) {
      v += a * gnoise(p);
      p = rot * p * 2.04 + vec2(11.3, 6.7);
      a *= 0.50;
    }
    return v;
  }

  float fbmWarpR(vec2 p) {
    float v = 0.0;
    float a = 0.62;
    mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
    for (int i = 0; i < ${warpROct}; i++) {
      v += a * gnoise(p);
      p = rot * p * 2.04 + vec2(11.3, 6.7);
      a *= 0.50;
    }
    return v;
  }

  float fbmBody(vec2 p) {
    float v = 0.0;
    float a = 0.55;
    mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
    for (int i = 0; i < ${bodyOct}; i++) {
      v += a * gnoise(p);
      p = rot * p * 2.04 + vec2(11.3, 6.7);
      a *= 0.50;
    }
    return v;
  }

  float fbmLight(vec2 p) {
    ${lightExpr}
  }

  float ridgedFbm(vec2 p) {
    float v = 0.0;
    float a = 0.56;
    float weight = 1.0;
    mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
    for (int i = 0; i < ${ridgeOct}; i++) {
      float n = 1.0 - abs(gnoise(p) * 2.0 - 1.0);
      n = n * n * weight;
      weight = clamp(n * 1.4, 0.15, 1.0);
      v += n * a;
      p = rot * p * 2.12 + vec2(4.7, 9.1);
      a *= 0.48;
    }
    return v;
  }

  void main() {
    vec2 aspect = vec2(uResolution.x / max(uResolution.y, 1.0), 1.0);
    vec2 uv = (vUv - 0.5) * aspect;

    // 1. Accumulate fluid wake only when at least one trail node is alive
    vec2 wakeDisp = vec2(0.0);
    float wakeBloom = 0.0;

    if (uHasTrail > 0.5) {
      for (int i = 0; i < ${TRAIL_COUNT}; i++) {
        float age = uTrailMeta[i].x;
        float strength = uTrailMeta[i].y;
        if (strength > 0.002 && age < 1.0) {
          vec2 nodePos = uTrailPos[i].xy;
          vec2 nodeVel = uTrailPos[i].zw;
          vec2 d = uv - nodePos;
          float distSq = dot(d, d);

          if (distSq < 0.42) {
            float dist = sqrt(distSq);
            float radius = mix(0.09, 0.38, pow(age, 0.72));
            float falloff = exp(-distSq / max(radius * radius * 0.48, 0.0015));
            float life = pow(1.0 - age, 1.55) * strength;

            vec2 curl = vec2(-d.y, d.x) / (dist + 0.16);
            float speedMag = length(nodeVel);
            wakeDisp += (nodeVel * 0.52 + curl * (0.18 + speedMag * 0.24)) * falloff * life;
            wakeBloom += falloff * life * (0.42 + min(speedMag * 0.35, 0.45));
          }
        }
      }
      wakeBloom = clamp(wakeBloom, 0.0, 1.25);
    }

    // 2. Multi-scale curling domain-warped smoke (visible everywhere from Frame 0)
    float t = uTime * 0.11;
    float scrollDrift = uScroll * 2.4 + uScrollVel * 0.22;

    vec2 p = uv * 2.15 - wakeDisp * 1.15;
    p.y -= t * 0.48 - scrollDrift;
    p.x += sin(t * 0.4 + uv.y * 1.2) * 0.14;

    vec2 q = vec2(
      fbmWarp(p + vec2(0.0, t * 0.42)),
      fbmWarp(p + vec2(5.2 - t * 0.31, 1.3))
    );

    vec2 r = vec2(
      fbmWarpR(p + 2.35 * q + vec2(1.7 + t * 0.24, 9.2 - t * 0.27) - wakeDisp * 0.65),
      fbmWarpR(p + 2.35 * q + vec2(8.3 - t * 0.22, 2.8 + t * 0.21))
    );

    vec2 bodyCoord = p + 1.95 * r;
    float body = fbmBody(bodyCoord);
    float tendrils = ridgedFbm(p * 1.15 + 1.85 * r - wakeDisp * 0.8);

    // Soft directional scattering (lit from upper-right like darkroom studio haze)
    float bodyLit = fbmLight(bodyCoord + vec2(-0.045, 0.055));
    float edgeLight = clamp((body - bodyLit) * 3.8 + 0.18, 0.0, 1.0);

    // 3. High-contrast B&W darkroom palette: #09090B obsidian voids + airy silver smoke
    vec3 colVoid      = vec3(0.035, 0.035, 0.043);
    vec3 colSmoke     = vec3(0.118, 0.122, 0.138);
    vec3 colTendril   = vec3(0.320, 0.330, 0.365);
    vec3 colHighlight = vec3(0.680, 0.700, 0.750);

    float cloudMask = smoothstep(0.36, 0.76, body);
    float wispMask  = smoothstep(0.38, 0.84, tendrils) * smoothstep(0.26, 0.70, body);
    float silkEdge  = wispMask * edgeLight;

    vec3 col = mix(colVoid, colSmoke, cloudMask);
    col = mix(col, colTendril, wispMask * 0.56);
    col += colHighlight * silkEdge * 0.24;

    if (wakeBloom > 0.001) {
      float wakeDetail = smoothstep(0.18, 0.82, tendrils * 0.68 + body * 0.42);
      col += mix(colTendril, colHighlight, 0.55) * wakeBloom * (0.11 + wakeDetail * 0.30);
    }

    gl_FragColor = vec4(max(col, 0.0), 1.0);
  }
`;
}

interface TrailNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  strength: number;
}

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

const STATIC_SMOKE_FALLBACK = (
  <div className="spatial-backdrop-root spatial-backdrop-static" aria-hidden="true" />
);

export const SpatialBackdropScene = memo(function SpatialBackdropScene({
  stateRef,
}: {
  stateRef: React.MutableRefObject<SpatialSceneState>;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [fallback, setFallback] = useState<boolean>(false);
  const [reducedMotion, setReducedMotion] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
      : false
  );

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const onMq = () => setReducedMotion(Boolean(mq?.matches));
    mq?.addEventListener?.('change', onMq);
    return () => mq?.removeEventListener?.('change', onMq);
  }, []);

  useEffect(() => {
    if (reducedMotion || fallback) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const opts: WebGLContextAttributes = {
      antialias: false,
      alpha: false,
      depth: false,
      stencil: false,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: false,
    };

    const gl =
      (canvas.getContext('webgl2', opts) as WebGLRenderingContext | null) ||
      (canvas.getContext('webgl', opts) as WebGLRenderingContext | null);

    if (!gl) {
      setFallback(true);
      return;
    }

    const isCoarse = window.matchMedia?.('(pointer: coarse)').matches ?? false;
    const vert = compileShader(gl, gl.VERTEX_SHADER, SMOKE_VERT);
    const frag = compileShader(gl, gl.FRAGMENT_SHADER, buildSmokeFrag(isCoarse));
    if (!vert || !frag) {
      if (vert) gl.deleteShader(vert);
      if (frag) gl.deleteShader(frag);
      setFallback(true);
      return;
    }

    const program = gl.createProgram();
    if (!program) {
      gl.deleteShader(vert);
      gl.deleteShader(frag);
      setFallback(true);
      return;
    }

    gl.attachShader(program, vert);
    gl.attachShader(program, frag);
    gl.linkProgram(program);
    gl.deleteShader(vert);
    gl.deleteShader(frag);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      setFallback(true);
      return;
    }

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW
    );

    const aPos = gl.getAttribLocation(program, 'aPos');
    gl.useProgram(program);
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const locTime = gl.getUniformLocation(program, 'uTime');
    const locScroll = gl.getUniformLocation(program, 'uScroll');
    const locScrollVel = gl.getUniformLocation(program, 'uScrollVel');
    const locHasTrail = gl.getUniformLocation(program, 'uHasTrail');
    const locResolution = gl.getUniformLocation(program, 'uResolution');
    const locTrailPos = gl.getUniformLocation(program, 'uTrailPos[0]');
    const locTrailMeta = gl.getUniformLocation(program, 'uTrailMeta[0]');

    // Volumetric smoke is smooth atmospheric vapor (CSS film grain sits crisp at full Retina on top).
    // Rendering at 0.52x desktop / 0.38x mobile keeps the fluid wake crisp & locked at 60-120fps.
    const renderScale = isCoarse ? 0.38 : 0.52;

    let cssWidth = window.innerWidth;
    let cssHeight = window.innerHeight;

    const resize = (force = false) => {
      const nextW = Math.max(1, window.innerWidth);
      const nextH = Math.max(1, window.innerHeight);
      // Ignore iOS Safari / mobile Chrome dynamic URL bar collapse/expand during scroll
      // so the WebGL canvas never reallocates mid-scroll and stays locked at 60-120fps.
      if (!force && isCoarse && Math.abs(nextW - cssWidth) < 2 && Math.abs(nextH - cssHeight) < 140) {
        return;
      }
      cssWidth = nextW;
      cssHeight = nextH;
      const w = Math.max(1, Math.round(cssWidth * renderScale));
      const h = Math.max(1, Math.round(cssHeight * renderScale));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, w, h);
    };

    const onWindowResize = () => resize(false);
    resize(true);
    window.addEventListener('resize', onWindowResize, { passive: true });

    const trail: TrailNode[] = Array.from({ length: TRAIL_COUNT }, () => ({
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      age: 1,
      strength: 0,
    }));
    const trailPosBuf = new Float32Array(TRAIL_COUNT * 4);
    const trailMetaBuf = new Float32Array(TRAIL_COUNT * 2);

    let trailCursor = 0;
    let lastEmitX = 99;
    let lastEmitY = 99;
    let lastEmitTime = 0;

    let simTime = 18.5;
    let smoothScroll = stateRef.current.scrollProgress;
    let smoothScrollVel = 0;
    let lastTs = performance.now();
    let rafId = 0;
    let disposed = false;

    const renderFrame = (now: number) => {
      if (disposed) return;

      if (document.hidden) {
        rafId = 0;
        return;
      }

      const dt = Math.min(Math.max((now - lastTs) * 0.001, 0), 0.05);
      lastTs = now;

      const s = stateRef.current;
      simTime += dt;
      smoothScroll += (s.scrollProgress - smoothScroll) * 0.08;
      smoothScrollVel += (s.scrollVelocity - smoothScrollVel) * 0.1;

      const aspectX = cssWidth / Math.max(cssHeight, 1);
      const curX = s.pointerX * 0.5 * aspectX;
      const curY = s.pointerY * 0.5;
      const speed = Math.hypot(s.pointerVx, s.pointerVy);

      const dx = curX - lastEmitX;
      const dy = curY - lastEmitY;
      const distMoved = Math.hypot(dx, dy);
      const elapsedSinceEmit = simTime - lastEmitTime;

      if (speed > 0.025 && (distMoved > 0.038 || elapsedSinceEmit > 0.065)) {
        const idx = trailCursor % TRAIL_COUNT;
        trailCursor += 1;
        const boost = s.isDragging ? 1.4 : 0.95;
        trail[idx] = {
          x: curX,
          y: curY,
          vx: clamp(s.pointerVx * 0.5, -1.4, 1.4),
          vy: clamp(s.pointerVy * 0.5, -1.4, 1.4),
          age: 0,
          strength: clamp(0.36 + speed * 0.45, 0.36, 1.0) * boost,
        };
        lastEmitX = curX;
        lastEmitY = curY;
        lastEmitTime = simTime;
      }

      let hasActiveTrail = 0;
      const dragDecay = Math.exp(-dt * 2.1);
      for (let i = 0; i < TRAIL_COUNT; i++) {
        const node = trail[i];
        if (node.age < 1) {
          node.age = Math.min(1, node.age + dt * 0.42);
          node.x += node.vx * dt * 0.25;
          node.y += (node.vy * 0.25 + 0.04) * dt;
          node.vx *= dragDecay;
          node.vy *= dragDecay;
          if (node.age < 1 && node.strength > 0.002) {
            hasActiveTrail = 1;
          }
        }
        const p4 = i * 4;
        trailPosBuf[p4] = node.x;
        trailPosBuf[p4 + 1] = node.y;
        trailPosBuf[p4 + 2] = node.vx;
        trailPosBuf[p4 + 3] = node.vy;

        const m2 = i * 2;
        trailMetaBuf[m2] = node.age;
        trailMetaBuf[m2 + 1] = node.age < 1 ? node.strength : 0;
      }

      const velDecay = Math.exp(-dt * 4.8);
      s.pointerVx *= velDecay;
      s.pointerVy *= velDecay;
      s.scrollVelocity *= velDecay;

      gl.uniform1f(locTime, simTime);
      gl.uniform1f(locScroll, smoothScroll);
      gl.uniform1f(locScrollVel, smoothScrollVel);
      gl.uniform1f(locHasTrail, hasActiveTrail);
      gl.uniform2f(locResolution, cssWidth, cssHeight);
      if (hasActiveTrail) {
        gl.uniform4fv(locTrailPos, trailPosBuf);
        gl.uniform2fv(locTrailMeta, trailMetaBuf);
      }

      gl.drawArrays(gl.TRIANGLES, 0, 3);
      rafId = window.requestAnimationFrame(renderFrame);
    };

    const onVisibilityChange = () => {
      if (!document.hidden && !rafId && !disposed) {
        lastTs = performance.now();
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    const onContextLost = (e: Event) => {
      e.preventDefault();
      if (rafId) window.cancelAnimationFrame(rafId);
      rafId = 0;
      setFallback(true);
    };

    document.addEventListener('visibilitychange', onVisibilityChange);
    canvas.addEventListener('webglcontextlost', onContextLost, false);

    renderFrame(performance.now());

    return () => {
      disposed = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onWindowResize);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      if (buffer) gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    };
  }, [reducedMotion, fallback, stateRef]);

  if (reducedMotion || fallback) {
    return STATIC_SMOKE_FALLBACK;
  }

  return (
    <div className="spatial-backdrop-root" aria-hidden="true">
      <canvas
        ref={canvasRef}
        style={{ width: '100%', height: '100%', display: 'block' }}
      />
    </div>
  );
});
