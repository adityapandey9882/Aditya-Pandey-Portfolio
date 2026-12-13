"use client";

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

/**
 * Full-page 3D backdrop for everything below the hero. Scrolling the page
 * flies the camera forward through a tunnel of stars, past holographic
 * objects (4D tesseracts, energy cores, gyroscopes) that sit at the sides so
 * they never cover text. Objects react to the cursor; fast scrolling warps.
 */

const DEPTH = 90; // how far the camera travels over the whole page

type Ptr = { x: number; y: number };

function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

const STAR_VERTEX = /* glsl */ `
uniform float uTime;
uniform float uPixelRatio;
attribute float aSize;
attribute float aPhase;
attribute vec3 aColor;
varying vec3 vColor;
varying float vAlpha;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  float twinkle = 0.65 + 0.35 * sin(uTime * 1.6 + aPhase);
  gl_PointSize = aSize * uPixelRatio * (34.0 / -mv.z);
  // fade stars that are very close (avoid giant blobs) or far away
  float d = -mv.z;
  vAlpha = twinkle * smoothstep(0.4, 3.0, d) * (1.0 - smoothstep(40.0, 70.0, d));
  vColor = aColor;
}
`;

const STAR_FRAGMENT = /* glsl */ `
uniform float uOpacity;
varying vec3 vColor;
varying float vAlpha;
void main() {
  vec2 c = gl_PointCoord - 0.5;
  float r = length(c);
  float core = smoothstep(0.5, 0.0, r);
  float glow = pow(core, 2.6);
  gl_FragColor = vec4(vColor, glow * vAlpha * uOpacity);
}
`;

function Stars({ count, isDark }: { count: number; isDark: boolean }) {
  const mat = useRef<THREE.ShaderMaterial>(null);
  const { gl } = useThree();

  const geometry = useMemo(() => {
    const rand = seeded(7);
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const size = new Float32Array(count);
    const phase = new Float32Array(count);
    const palette = isDark
      ? ["#818cf8", "#c084fc", "#22d3ee", "#f0abfc", "#e0e7ff"]
      : ["#4f46e5", "#7c3aed", "#0891b2", "#a21caf", "#6366f1"];
    const colors = palette.map((c) => new THREE.Color(c));
    for (let i = 0; i < count; i++) {
      // Cylinder around the flight path, empty in the middle so the camera never hits a star
      const a = rand() * Math.PI * 2;
      const r = 2.2 + Math.pow(rand(), 0.7) * 9;
      pos[i * 3] = Math.cos(a) * r * 1.5;
      pos[i * 3 + 1] = Math.sin(a) * r;
      pos[i * 3 + 2] = 6 - rand() * (DEPTH + 40);
      const c = colors[Math.floor(rand() * colors.length)];
      col.set([c.r, c.g, c.b], i * 3);
      size[i] = 0.6 + rand() * 1.8;
      phase[i] = rand() * Math.PI * 2;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aColor", new THREE.BufferAttribute(col, 3));
    g.setAttribute("aSize", new THREE.BufferAttribute(size, 1));
    g.setAttribute("aPhase", new THREE.BufferAttribute(phase, 1));
    return g;
  }, [count, isDark]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPixelRatio: { value: Math.min(gl.getPixelRatio(), 1.75) },
      uOpacity: { value: isDark ? 1 : 0.55 },
    }),
    [gl, isDark],
  );

  useFrame((_, delta) => {
    if (mat.current) mat.current.uniforms.uTime.value += delta;
  });

  return (
    <points geometry={geometry} frustumCulled={false}>
      <shaderMaterial
        ref={mat}
        vertexShader={STAR_VERTEX}
        fragmentShader={STAR_FRAGMENT}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={isDark ? THREE.AdditiveBlending : THREE.NormalBlending}
      />
    </points>
  );
}

/* ------------------------------------------------------------------ */
/*  Shared state: pointer (NDC) + flight speed, read inside useFrame   */
/* ------------------------------------------------------------------ */
// Single canvas instance, so plain module-level scratch state is fine (and
// keeps per-frame mutation out of React's render data).
const flight = { speed: 0 }; // camera speed in world units / s, + when scrolling down
const _v = new THREE.Vector3();
const _c = new THREE.Color();
const _proj = new Float32Array(16 * 4);

/** Soft round sprite so point particles render as glowing dots, not squares */
let dotTexture: THREE.CanvasTexture | null = null;
function getDotTexture() {
  if (dotTexture) return dotTexture;
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.35, "rgba(255,255,255,0.75)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  dotTexture = new THREE.CanvasTexture(c);
  return dotTexture;
}

/** 0..1: how visible an object at depth `z` is (only near the camera, i.e. at the screen edge) */
function depthVisibility(cameraZ: number, z: number) {
  const d = cameraZ - z;
  return THREE.MathUtils.smoothstep(d, 1.2, 3.5) * (1 - THREE.MathUtils.smoothstep(d, 7, 11));
}

/** 0..1: how close the mouse is to an object on screen */
function hoverAmount(obj: THREE.Object3D, camera: THREE.Camera, pointer: Ptr) {
  obj.getWorldPosition(_v).project(camera);
  const dx = _v.x - pointer.x;
  const dy = _v.y - -pointer.y;
  return 1 - THREE.MathUtils.smoothstep(Math.hypot(dx * 1.4, dy), 0.08, 0.42);
}

/* ------------------------------------------------------------------ */
/*  Holographic energy material: iridescent fresnel rim, breathing     */
/*  surface, rolling scanlines. Brightens + swells near the cursor.    */
/* ------------------------------------------------------------------ */
const HOLO_VERTEX = /* glsl */ `
uniform float uTime;
uniform float uHover;
varying vec3 vNormal;
varying vec3 vView;
void main() {
  float wobble = sin(position.x * 3.1 + uTime * 1.7) * sin(position.y * 2.7 + uTime * 1.3) * sin(position.z * 3.3 + uTime * 1.1);
  vec3 p = position + normal * wobble * (0.05 + uHover * 0.12);
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  vNormal = normalize(normalMatrix * normal);
  vView = normalize(-mv.xyz);
  gl_Position = projectionMatrix * mv;
}
`;

const HOLO_FRAGMENT = /* glsl */ `
uniform float uTime;
uniform float uHover;
uniform float uOpacity;
uniform float uHue;
uniform vec3 uColor;
varying vec3 vNormal;
varying vec3 vView;
void main() {
  float facing = abs(dot(normalize(vNormal), normalize(vView)));
  float fres = pow(1.0 - facing, 2.4);
  vec3 irid = 0.5 + 0.5 * cos(6.28318 * (vec3(0.0, 0.33, 0.67) + fres * 0.9 + uTime * 0.08 + uHue));
  vec3 col = mix(uColor, irid, 0.6) * (1.0 + uHover * 1.6);
  float scan = 0.9 + 0.1 * sin(gl_FragCoord.y * 0.55 - uTime * 6.0);
  float a = (fres * 0.95 + 0.035 + uHover * 0.12) * scan * uOpacity;
  gl_FragColor = vec4(col, a);
}
`;

function useHoloMaterial(color: string, hue: number, isDark: boolean) {
  return useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: HOLO_VERTEX,
        fragmentShader: HOLO_FRAGMENT,
        uniforms: {
          uTime: { value: 0 },
          uHover: { value: 0 },
          uOpacity: { value: 0 },
          uHue: { value: hue },
          uColor: { value: new THREE.Color(color) },
        },
        transparent: true,
        depthWrite: false,
        blending: isDark ? THREE.AdditiveBlending : THREE.NormalBlending,
      }),
    [color, hue, isDark],
  );
}

/* Ring of particles orbiting an object */
function OrbitDust({ radius, color, count, isDark, opacity }: { radius: number; color: string; count: number; isDark: boolean; opacity: React.RefObject<number> }) {
  const ref = useRef<THREE.Points>(null);
  const mat = useRef<THREE.PointsMaterial>(null);
  const geometry = useMemo(() => {
    const rand = seeded(Math.round(radius * 1000) + count);
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + rand() * 0.08;
      const r = radius * (0.92 + rand() * 0.16);
      pos.set([Math.cos(a) * r, (rand() - 0.5) * 0.12, Math.sin(a) * r], i * 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return g;
  }, [radius, count]);
  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.y += delta * 0.6;
    if (mat.current) mat.current.opacity = (isDark ? 0.9 : 0.7) * opacity.current;
  });

  return (
    <points ref={ref} geometry={geometry} rotation={[0.45, 0, 0.2]}>
      <pointsMaterial
        ref={mat}
        map={getDotTexture()}
        alphaTest={0.01}
        color={color}
        size={0.075}
        sizeAttenuation
        transparent
        opacity={0}
        depthWrite={false}
        blending={isDark ? THREE.AdditiveBlending : THREE.NormalBlending}
      />
    </points>
  );
}

type Placement = { x: number; y: number; z: number; s: number; color: string; index: number; isDark: boolean; pointer: React.RefObject<Ptr> };

/* ------------------------------------------------------------------ */
/*  Energy core: holographic solid + crisp edges + orbiting dust       */
/* ------------------------------------------------------------------ */
function EnergyCore({ kind, x, y, z, s, color, index, isDark, pointer }: Placement & { kind: "ico" | "oct" | "dodeca" | "knot" }) {
  const group = useRef<THREE.Group>(null);
  const body = useRef<THREE.Mesh>(null);
  const edgeMat = useRef<THREE.LineBasicMaterial>(null);
  const vis = useRef(0);
  const hover = useRef(0);
  const spin = useRef(0);

  const geometry = useMemo(() => {
    switch (kind) {
      case "ico": return new THREE.IcosahedronGeometry(1, 0);
      case "oct": return new THREE.OctahedronGeometry(1.1, 0);
      case "dodeca": return new THREE.DodecahedronGeometry(1, 0);
      default: return new THREE.TorusKnotGeometry(0.72, 0.2, 200, 24, 2, 3);
    }
  }, [kind]);
  // 20° threshold: only the real silhouette edges of the solid, not every triangle
  const edges = useMemo(() => (kind === "knot" ? null : new THREE.EdgesGeometry(geometry, 20)), [geometry, kind]);
  const material = useHoloMaterial(color, index * 0.13, isDark);
  useEffect(() => () => { geometry.dispose(); edges?.dispose(); material.dispose(); }, [geometry, edges, material]);

  useFrame((state, delta) => {
    const g = group.current;
    if (!g) return;
    vis.current = depthVisibility(state.camera.position.z, z);
    g.visible = vis.current > 0.01;
    if (!g.visible) return;
    const h = hoverAmount(g, state.camera, pointer.current) * vis.current;
    hover.current += (h - hover.current) * Math.min(1, delta * 6);

    spin.current += delta * (0.25 + hover.current * 2.2);
    g.rotation.set(spin.current * 0.7 + index, spin.current, spin.current * 0.3);
    g.position.y = y + Math.sin(state.clock.elapsedTime * 0.6 + index) * 0.3;
    g.scale.setScalar(s * (1 + hover.current * 0.18));

    const u = (body.current?.material as THREE.ShaderMaterial | undefined)?.uniforms;
    if (!u) return;
    u.uTime.value = state.clock.elapsedTime;
    u.uHover.value = hover.current;
    u.uOpacity.value = vis.current * (isDark ? 1 : 0.8);
    if (edgeMat.current) edgeMat.current.opacity = vis.current * (isDark ? 0.85 : 0.6) * (0.7 + hover.current * 0.3);
  });

  return (
    <group position={[x, y, z]}>
      <group ref={group}>
        <mesh ref={body} geometry={geometry} material={material} />
        {edges && (
          <lineSegments geometry={edges}>
            <lineBasicMaterial ref={edgeMat} color={color} transparent opacity={0} depthWrite={false} blending={isDark ? THREE.AdditiveBlending : THREE.NormalBlending} />
          </lineSegments>
        )}
      </group>
      <OrbitDust radius={1.75 * s} color={color} count={140} isDark={isDark} opacity={vis} />
    </group>
  );
}

/* ------------------------------------------------------------------ */
/*  Tesseract: a 4D hypercube rotating through the 4th dimension and   */
/*  projected into 3D, so the inner cube turns itself inside out.      */
/* ------------------------------------------------------------------ */
const HYPER_VERTS: number[][] = [];
for (let i = 0; i < 16; i++) HYPER_VERTS.push([i & 1 ? 1 : -1, i & 2 ? 1 : -1, i & 4 ? 1 : -1, i & 8 ? 1 : -1]);
const HYPER_EDGES: [number, number][] = [];
for (let i = 0; i < 16; i++) for (let b = 0; b < 4; b++) { const j = i ^ (1 << b); if (i < j) HYPER_EDGES.push([i, j]); }

function Tesseract({ x, y, z, s, color, index, isDark, pointer }: Placement) {
  const group = useRef<THREE.Group>(null);
  const lineObj = useRef<THREE.LineSegments>(null);
  const nodeObj = useRef<THREE.Points>(null);
  const lineMat = useRef<THREE.LineBasicMaterial>(null);
  const nodeMat = useRef<THREE.PointsMaterial>(null);
  const vis = useRef(0);
  const hover = useRef(0);
  const angle = useRef(index);

  const { lines, nodes } = useMemo(() => {
    const lines = new THREE.BufferGeometry();
    lines.setAttribute("position", new THREE.BufferAttribute(new Float32Array(HYPER_EDGES.length * 6), 3));
    lines.setAttribute("color", new THREE.BufferAttribute(new Float32Array(HYPER_EDGES.length * 6), 3));
    const nodes = new THREE.BufferGeometry();
    nodes.setAttribute("position", new THREE.BufferAttribute(new Float32Array(16 * 3), 3));
    return { lines, nodes };
  }, []);
  useEffect(() => () => { lines.dispose(); nodes.dispose(); }, [lines, nodes]);

  const inner = useMemo(() => new THREE.Color(color), [color]);
  const outer = useMemo(() => new THREE.Color(isDark ? "#22d3ee" : "#0e7490"), [isDark]);

  useFrame((state, delta) => {
    const g = group.current;
    const lg = lineObj.current?.geometry;
    const ng = nodeObj.current?.geometry;
    if (!g || !lg || !ng) return;
    vis.current = depthVisibility(state.camera.position.z, z);
    g.visible = vis.current > 0.01;
    if (!g.visible) return;
    const h = hoverAmount(g, state.camera, pointer.current) * vis.current;
    hover.current += (h - hover.current) * Math.min(1, delta * 6);
    const projected = _proj;
    angle.current += delta * (0.45 + hover.current * 2.5);
    const a = angle.current;

    // Rotate in the XW and ZW planes (4D), then a little in XY, then project 4D -> 3D
    const cxw = Math.cos(a), sxw = Math.sin(a);
    const czw = Math.cos(a * 0.7), szw = Math.sin(a * 0.7);
    const cxy = Math.cos(a * 0.3), sxy = Math.sin(a * 0.3);
    for (let i = 0; i < 16; i++) {
      let [px, py, pz, pw] = HYPER_VERTS[i];
      [px, pw] = [px * cxw - pw * sxw, px * sxw + pw * cxw];
      [pz, pw] = [pz * czw - pw * szw, pz * szw + pw * czw];
      [px, py] = [px * cxy - py * sxy, px * sxy + py * cxy];
      const k = 1.6 / (2.6 - pw);
      projected.set([px * k, py * k, pz * k, pw], i * 4);
    }

    const pos = lg.attributes.position.array as Float32Array;
    const col = lg.attributes.color.array as Float32Array;
    HYPER_EDGES.forEach(([i, j], e) => {
      for (const [slot, v] of [[0, i], [1, j]] as const) {
        const o = (e * 2 + slot) * 3;
        pos[o] = projected[v * 4];
        pos[o + 1] = projected[v * 4 + 1];
        pos[o + 2] = projected[v * 4 + 2];
        // colour by 4th-dimension depth: inner cube vs outer cube
        _c.copy(outer).lerp(inner, (projected[v * 4 + 3] + 1) / 2);
        col[o] = _c.r; col[o + 1] = _c.g; col[o + 2] = _c.b;
      }
    });
    lg.attributes.position.needsUpdate = true;
    lg.attributes.color.needsUpdate = true;

    const np = ng.attributes.position.array as Float32Array;
    for (let i = 0; i < 16; i++) { np[i * 3] = projected[i * 4]; np[i * 3 + 1] = projected[i * 4 + 1]; np[i * 3 + 2] = projected[i * 4 + 2]; }
    ng.attributes.position.needsUpdate = true;

    g.rotation.y += delta * 0.15;
    g.position.y = y + Math.sin(state.clock.elapsedTime * 0.5 + index) * 0.3;
    g.scale.setScalar(s * (1 + hover.current * 0.2));
    if (lineMat.current) lineMat.current.opacity = vis.current * (isDark ? 0.9 : 0.7);
    if (nodeMat.current) {
      nodeMat.current.opacity = vis.current;
      nodeMat.current.size = 0.16 + hover.current * 0.14;
    }
  });

  const blending = isDark ? THREE.AdditiveBlending : THREE.NormalBlending;
  return (
    <group position={[x, y, z]}>
      <group ref={group}>
        <lineSegments ref={lineObj} geometry={lines} frustumCulled={false}>
          <lineBasicMaterial ref={lineMat} vertexColors transparent opacity={0} depthWrite={false} blending={blending} />
        </lineSegments>
        <points ref={nodeObj} geometry={nodes} frustumCulled={false}>
          <pointsMaterial ref={nodeMat} map={getDotTexture()} alphaTest={0.01} color={isDark ? "#ffffff" : color} size={0.16} sizeAttenuation transparent opacity={0} depthWrite={false} blending={blending} />
        </points>
      </group>
      <OrbitDust radius={2.1 * s} color={color} count={110} isDark={isDark} opacity={vis} />
    </group>
  );
}

/* ------------------------------------------------------------------ */
/*  Gyroscope: three holographic rings spinning on different axes      */
/* ------------------------------------------------------------------ */
function Gyroscope({ x, y, z, s, color, index, isDark, pointer }: Placement) {
  const group = useRef<THREE.Group>(null);
  const rings = useRef<(THREE.Mesh | null)[]>([]);
  const core = useRef<THREE.Mesh>(null);
  const vis = useRef(0);
  const hover = useRef(0);
  const t = useRef(0);

  const geos = useMemo(() => [1.15, 0.9, 0.65].map((r) => new THREE.TorusGeometry(r, 0.045, 16, 120)), []);
  const coreGeo = useMemo(() => new THREE.IcosahedronGeometry(0.28, 2), []);
  const mat0 = useHoloMaterial(color, index * 0.2, isDark);
  const mat1 = useHoloMaterial("#22d3ee", index * 0.2 + 0.3, isDark);
  const mat2 = useHoloMaterial("#f0abfc", index * 0.2 + 0.6, isDark);
  const coreMat = useHoloMaterial("#ffffff", index * 0.1, isDark);
  const mats = useMemo(() => [mat0, mat1, mat2], [mat0, mat1, mat2]);
  useEffect(() => () => { geos.forEach((g) => g.dispose()); coreGeo.dispose(); }, [geos, coreGeo]);
  useEffect(() => () => { mats.forEach((m) => m.dispose()); coreMat.dispose(); }, [mats, coreMat]);

  useFrame((state, delta) => {
    const g = group.current;
    if (!g) return;
    vis.current = depthVisibility(state.camera.position.z, z);
    g.visible = vis.current > 0.01;
    if (!g.visible) return;
    const h = hoverAmount(g, state.camera, pointer.current) * vis.current;
    hover.current += (h - hover.current) * Math.min(1, delta * 6);
    t.current += delta * (1 + hover.current * 3);
    const [r0, r1, r2] = rings.current;
    if (r0) r0.rotation.set(t.current * 0.6, 0, 0);
    if (r1) r1.rotation.set(0, t.current * 0.9, Math.PI / 4);
    if (r2) r2.rotation.set(t.current * 1.2, t.current * 0.5, 0);
    if (core.current) core.current.scale.setScalar(1 + Math.sin(state.clock.elapsedTime * 3) * 0.12 + hover.current * 0.5);
    g.position.y = y + Math.sin(state.clock.elapsedTime * 0.5 + index) * 0.3;
    g.scale.setScalar(s * (1 + hover.current * 0.15));
    for (const mesh of [...rings.current, core.current]) {
      const m = mesh?.material as THREE.ShaderMaterial | undefined;
      if (!m) continue;
      m.uniforms.uTime.value = state.clock.elapsedTime;
      m.uniforms.uHover.value = hover.current;
      m.uniforms.uOpacity.value = vis.current * 1.6;
    }
  });

  return (
    <group position={[x, y, z]}>
      <group ref={group}>
        {geos.map((geo, i) => (
          <mesh key={i} ref={(el) => { rings.current[i] = el; }} geometry={geo} material={mats[i]} />
        ))}
        <mesh ref={core} geometry={coreGeo} material={coreMat} />
      </group>
      <OrbitDust radius={1.7 * s} color={color} count={120} isDark={isDark} opacity={vis} />
    </group>
  );
}

/* ------------------------------------------------------------------ */
/*  Warp streaks: invisible at rest, stretch into hyperspace lines     */
/*  the faster you scroll.                                             */
/* ------------------------------------------------------------------ */
const WARP_VERTEX = /* glsl */ `
uniform float uStretch;
attribute float aEnd;
varying float vFade;
void main() {
  vec3 p = position;
  p.z += aEnd * uStretch;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  vFade = (1.0 - aEnd) * (1.0 - smoothstep(30.0, 60.0, -mv.z));
  gl_Position = projectionMatrix * mv;
}
`;
const WARP_FRAGMENT = /* glsl */ `
uniform float uOpacity;
uniform vec3 uColor;
varying float vFade;
void main() {
  gl_FragColor = vec4(uColor, vFade * uOpacity);
}
`;

function WarpStreaks({ count, isDark }: { count: number; isDark: boolean }) {
  const obj = useRef<THREE.LineSegments>(null);
  const geometry = useMemo(() => {
    const rand = seeded(99);
    const pos = new Float32Array(count * 6);
    const end = new Float32Array(count * 2);
    for (let i = 0; i < count; i++) {
      const a = rand() * Math.PI * 2;
      const r = 2.5 + rand() * 8;
      const x = Math.cos(a) * r * 1.5, y = Math.sin(a) * r, z = 6 - rand() * (DEPTH + 40);
      pos.set([x, y, z, x, y, z], i * 6);
      end.set([0, 1], i * 2);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aEnd", new THREE.BufferAttribute(end, 1));
    return g;
  }, [count]);
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: WARP_VERTEX,
        fragmentShader: WARP_FRAGMENT,
        uniforms: { uStretch: { value: 0 }, uOpacity: { value: 0 }, uColor: { value: new THREE.Color(isDark ? "#c7d2fe" : "#4f46e5") } },
        transparent: true,
        depthWrite: false,
        blending: isDark ? THREE.AdditiveBlending : THREE.NormalBlending,
      }),
    [isDark],
  );
  useEffect(() => () => { geometry.dispose(); material.dispose(); }, [geometry, material]);

  useFrame(() => {
    const u = (obj.current?.material as THREE.ShaderMaterial | undefined)?.uniforms;
    if (!u) return;
    const v = flight.speed;
    u.uStretch.value = THREE.MathUtils.clamp(v * 0.09, -6, 6);
    u.uOpacity.value = THREE.MathUtils.smoothstep(Math.abs(v), 6, 30) * (isDark ? 0.85 : 0.5);
  });

  return <lineSegments ref={obj} geometry={geometry} material={material} frustumCulled={false} />;
}

/* ------------------------------------------------------------------ */
/*  Camera: flies with the scroll, parallax with the mouse, and        */
/*  widens its field of view (warp kick) when you scroll fast.         */
/* ------------------------------------------------------------------ */
function FlightRig({ pointer }: { pointer: React.RefObject<Ptr> }) {
  useFrame(({ camera }, delta) => {
    const cam = camera as THREE.PerspectiveCamera;
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const target = (window.scrollY / max) * DEPTH;
    const k = 1 - Math.exp(-delta * 4);
    const prevZ = cam.position.z;
    cam.position.z += (-target - cam.position.z) * k;
    cam.position.x += (pointer.current.x * 0.9 - cam.position.x) * k;
    cam.position.y += (-pointer.current.y * 0.6 - cam.position.y) * k;
    cam.rotation.z = Math.sin(cam.position.z * 0.035) * 0.08;

    const instant = delta > 0 ? (prevZ - cam.position.z) / delta : 0;
    flight.speed += (instant - flight.speed) * Math.min(1, delta * 8);

    const fov = 60 + Math.min(Math.abs(flight.speed) * 0.35, 16);
    if (Math.abs(cam.fov - fov) > 0.01) {
      cam.fov = fov;
      cam.updateProjectionMatrix();
    }
  });
  return null;
}

/**
 * Compile every shader as soon as the canvas mounts (while the visitor is
 * still on the hero). Otherwise each object's shader compiles the first time
 * it scrolls into view, which shows up as a hitch in the middle of a scroll.
 * Must render after the objects so they are already in the scene.
 */
function PrecompileShaders() {
  const { gl, scene, camera } = useThree();
  useEffect(() => {
    gl.compile(scene, camera);
  }, [gl, scene, camera]);
  return null;
}

export default function ScrollUniverse({ isDark, active, mobile }: { isDark: boolean; active: boolean; mobile: boolean }) {
  const pointer = useRef<Ptr>({ x: 0, y: 0 });

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  // Objects alternate sides along the flight path
  const common = { isDark, pointer };
  return (
    <Canvas
      // A soft, glowing backdrop: 1x resolution and no MSAA look the same here
      // but roughly halve the GPU fill cost, which keeps scrolling smooth.
      dpr={1}
      camera={{ position: [0, 0, 0], fov: 60, near: 0.1, far: 120 }}
      gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }}
      frameloop={active ? "always" : "never"}
      style={{ pointerEvents: "none" }}
    >
      <Stars count={mobile ? 800 : 1900} isDark={isDark} />
      <WarpStreaks count={mobile ? 160 : 520} isDark={isDark} />
      {/* Phones are too narrow for the side objects without covering text */}
      {!mobile && (
        <>
          <Tesseract {...common} x={4.2} y={0.9} z={-8} s={1.05} color="#a78bfa" index={0} />
          <EnergyCore {...common} kind="knot" x={-4.2} y={-1.2} z={-20} s={1} color="#c084fc" index={1} />
          <Gyroscope {...common} x={4.2} y={-1.2} z={-32} s={1.1} color="#818cf8" index={2} />
          <EnergyCore {...common} kind="ico" x={-4.2} y={1.4} z={-44} s={1.15} color="#22d3ee" index={3} />
          <Tesseract {...common} x={4.2} y={0.6} z={-57} s={1.1} color="#f0abfc" index={4} />
          <EnergyCore {...common} kind="dodeca" x={-4.2} y={-0.8} z={-70} s={1.15} color="#a5b4fc" index={5} />
          <Gyroscope {...common} x={4.2} y={1.2} z={-83} s={1.05} color="#e879f9" index={6} />
        </>
      )}
      <FlightRig pointer={pointer} />
      <PrecompileShaders />
    </Canvas>
  );
}
