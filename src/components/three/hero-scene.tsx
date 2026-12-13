"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

/* ------------------------------------------------------------------ */
/*  3D simplex noise (Ashima Arts / Stefan Gustavson, MIT)             */
/* ------------------------------------------------------------------ */
const NOISE_GLSL = /* glsl */ `
vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1.0/6.0,1.0/3.0);
  const vec4 D=vec4(0.0,0.5,1.0,2.0);
  vec3 i=floor(v+dot(v,C.yyy));
  vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz);
  vec3 l=1.0-g;
  vec3 i1=min(g.xyz,l.zxy);
  vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx;
  vec3 x2=x0-i2+C.yyy;
  vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(
            i.z+vec4(0.0,i1.z,i2.z,1.0))
          +i.y+vec4(0.0,i1.y,i2.y,1.0))
          +i.x+vec4(0.0,i1.x,i2.x,1.0));
  float n_=0.142857142857;
  vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.0*floor(p*ns.z*ns.z);
  vec4 x_=floor(j*ns.z);
  vec4 y_=floor(j-7.0*x_);
  vec4 x=x_*ns.x+ns.yyyy;
  vec4 y=y_*ns.x+ns.yyyy;
  vec4 h=1.0-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy);
  vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.0+1.0;
  vec4 s1=floor(b1)*2.0+1.0;
  vec4 sh=-step(h,vec4(0.0));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;
  vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x);
  vec3 p1=vec3(a0.zw,h.y);
  vec3 p2=vec3(a1.xy,h.z);
  vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
  vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0);
  m=m*m;
  return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}
`;

const BLOB_VERTEX = /* glsl */ `
uniform float uTime;
uniform float uAmp;
varying vec3 vNormal;
varying vec3 vViewPos;
varying float vNoise;
${NOISE_GLSL}
void main(){
  float n = snoise(position * 0.85 + vec3(uTime * 0.22, uTime * 0.17, uTime * 0.12));
  float n2 = snoise(position * 2.1 - uTime * 0.3) * 0.25;
  float d = (n + n2) * uAmp;
  vec3 displaced = position + normal * d;
  vNoise = n;
  vNormal = normalize(normalMatrix * normal);
  vec4 mv = modelViewMatrix * vec4(displaced, 1.0);
  vViewPos = mv.xyz;
  gl_Position = projectionMatrix * mv;
}
`;

const BLOB_FRAGMENT = /* glsl */ `
uniform vec3 uColorA;
uniform vec3 uColorB;
uniform vec3 uColorC;
uniform float uOpacity;
varying vec3 vNormal;
varying vec3 vViewPos;
varying float vNoise;
void main(){
  vec3 viewDir = normalize(-vViewPos);
  float fresnel = pow(1.0 - abs(dot(vNormal, viewDir)), 2.2);
  vec3 col = mix(uColorA, uColorB, smoothstep(-0.6, 0.8, vNoise));
  col = mix(col, uColorC, fresnel * 0.55);
  float alpha = (0.12 + fresnel * 0.88) * uOpacity;
  gl_FragColor = vec4(col, alpha);
}
`;

const WIRE_FRAGMENT = /* glsl */ `
uniform vec3 uColorC;
uniform float uOpacity;
varying vec3 vNormal;
varying vec3 vViewPos;
varying float vNoise;
void main(){
  float fresnel = pow(1.0 - abs(dot(vNormal, normalize(-vViewPos))), 1.5);
  gl_FragColor = vec4(uColorC, (0.015 + fresnel * 0.16) * uOpacity);
}
`;

type Pointer = { x: number; y: number };

/* Deterministic pseudo-random generator so the galaxy is stable between renders */
function createRandom(seed: number) {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return (state - 1) / 2147483646;
  };
}

function MorphBlob({ pointer, isDark, offsetX }: { pointer: React.RefObject<Pointer>; isDark: boolean; offsetX: number }) {
  const group = useRef<THREE.Group>(null);
  const material = useRef<THREE.ShaderMaterial>(null);

  // Both blob materials share this uniforms object; it is mutated through
  // the material ref (three.js keeps the same reference).
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uAmp: { value: 0.22 },
      uOpacity: { value: 1 },
      uColorA: { value: new THREE.Color("#6366f1") },
      uColorB: { value: new THREE.Color("#c026d3") },
      uColorC: { value: new THREE.Color("#67e8f9") },
    }),
    []
  );

  useEffect(() => {
    const u = material.current?.uniforms;
    if (!u) return;
    u.uOpacity.value = isDark ? 1 : 0.8;
    (u.uColorC.value as THREE.Color).set(isDark ? "#67e8f9" : "#4f46e5");
  }, [isDark]);

  useFrame((state, delta) => {
    const u = material.current?.uniforms;
    const g = group.current;
    if (!u || !g) return;
    // Per-frame uniform updates are the intended three.js pattern; nothing
    // here feeds back into React rendering.
    // eslint-disable-next-line react-hooks/immutability
    u.uTime.value += delta;
    const p = pointer.current ?? { x: 0, y: 0 };
    g.rotation.y += delta * 0.12;
    g.rotation.x = THREE.MathUtils.lerp(g.rotation.x, p.y * 0.35, 0.04);
    g.rotation.z = THREE.MathUtils.lerp(g.rotation.z, -p.x * 0.2, 0.04);
    g.position.x = THREE.MathUtils.lerp(g.position.x, offsetX + p.x * 0.25, 0.05);
    g.position.y = Math.sin(state.clock.elapsedTime * 0.6) * 0.12;
    // Wobble harder when the pointer is far from center
    const energy = Math.min(1, Math.hypot(p.x, p.y));
    u.uAmp.value = THREE.MathUtils.lerp(u.uAmp.value, 0.2 + energy * 0.12, 0.03);
  });

  const blending = isDark ? THREE.AdditiveBlending : THREE.NormalBlending;

  return (
    <group ref={group} position={[offsetX, 0, 0]}>
      <mesh>
        <icosahedronGeometry args={[1.75, 40]} />
        <shaderMaterial
          ref={material}
          vertexShader={BLOB_VERTEX}
          fragmentShader={BLOB_FRAGMENT}
          uniforms={uniforms}
          transparent
          depthWrite={false}
          blending={blending}
        />
      </mesh>
      <mesh scale={1.04}>
        <icosahedronGeometry args={[1.75, 5]} />
        <shaderMaterial
          vertexShader={BLOB_VERTEX}
          fragmentShader={WIRE_FRAGMENT}
          uniforms={uniforms}
          transparent
          wireframe
          depthWrite={false}
          blending={blending}
        />
      </mesh>
      <OrbitRings isDark={isDark} />
    </group>
  );
}

/* A small comet that rides the inner orbit ring, with a fading tail */
const COMET_POINTS = 36;
const COMET_VERTEX = /* glsl */ `
uniform float uPixelRatio;
attribute float aFade;
varying float vFade;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = (2.0 + 22.0 * aFade * aFade) * uPixelRatio * (6.0 / -mv.z);
  vFade = aFade;
}
`;
const COMET_FRAGMENT = /* glsl */ `
uniform vec3 uColor;
uniform vec3 uHead;
varying float vFade;
void main() {
  float d = length(gl_PointCoord - 0.5);
  float glow = smoothstep(0.5, 0.0, d);
  vec3 col = mix(uColor, uHead, smoothstep(0.75, 1.0, vFade));
  gl_FragColor = vec4(col, glow * glow * (0.15 + 0.85 * vFade) * vFade);
}
`;

function Comet({ radius, isDark }: { radius: number; isDark: boolean }) {
  const pts = useRef<THREE.Points>(null);
  const { gl } = useThree();
  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(COMET_POINTS * 3), 3));
    const fade = new Float32Array(COMET_POINTS);
    for (let i = 0; i < COMET_POINTS; i++) fade[i] = 1 - i / COMET_POINTS;
    g.setAttribute("aFade", new THREE.BufferAttribute(fade, 1));
    return g;
  }, []);
  useEffect(() => () => geometry.dispose(), [geometry]);
  const uniforms = useMemo(
    () => ({
      uPixelRatio: { value: Math.min(gl.getPixelRatio(), 1.75) },
      uColor: { value: new THREE.Color(isDark ? "#a5b4fc" : "#6366f1") },
      uHead: { value: new THREE.Color(isDark ? "#ffffff" : "#4338ca") },
    }),
    [gl, isDark],
  );

  useFrame((state) => {
    const g = pts.current?.geometry;
    if (!g) return;
    const pos = g.attributes.position.array as Float32Array;
    const t = state.clock.elapsedTime * 0.55;
    for (let i = 0; i < COMET_POINTS; i++) {
      const a = t - i * 0.022;
      pos[i * 3] = Math.cos(a) * radius;
      pos[i * 3 + 1] = Math.sin(a) * radius;
      pos[i * 3 + 2] = 0;
    }
    g.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={pts} geometry={geometry} frustumCulled={false}>
      <shaderMaterial
        vertexShader={COMET_VERTEX}
        fragmentShader={COMET_FRAGMENT}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={isDark ? THREE.AdditiveBlending : THREE.NormalBlending}
      />
    </points>
  );
}

function OrbitRings({ isDark }: { isDark: boolean }) {
  const a = useRef<THREE.Mesh>(null);
  const b = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    if (a.current) a.current.rotation.z += delta * 0.25;
    if (b.current) b.current.rotation.z -= delta * 0.18;
  });

  const ringColor = isDark ? "#a5b4fc" : "#6366f1";

  return (
    <>
      <mesh ref={a} rotation={[Math.PI / 2.3, 0.3, 0]}>
        <torusGeometry args={[2.55, 0.006, 8, 200]} />
        <meshBasicMaterial color={ringColor} transparent opacity={isDark ? 0.55 : 0.4} />
      </mesh>
      <mesh ref={b} rotation={[Math.PI / 1.8, -0.5, 0.4]}>
        <torusGeometry args={[2.95, 0.004, 8, 200]} />
        <meshBasicMaterial color={isDark ? "#e879f9" : "#a21caf"} transparent opacity={isDark ? 0.35 : 0.3} />
      </mesh>
      {/* Comet shares the inner ring's tilt so it travels exactly along it */}
      <group rotation={[Math.PI / 2.3, 0.3, 0]}>
        <Comet radius={2.55} isDark={isDark} />
      </group>
    </>
  );
}

function Galaxy({ count, isDark }: { count: number; isDark: boolean }) {
  const points = useRef<THREE.Points>(null);

  const { positions, colors } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const inner = new THREE.Color(isDark ? "#c4b5fd" : "#6366f1");
    const outer = new THREE.Color(isDark ? "#22d3ee" : "#0891b2");
    const branches = 4;
    const rand = createRandom(7);
    for (let i = 0; i < count; i++) {
      const r = Math.pow(rand(), 0.7) * 11;
      const branch = ((i % branches) / branches) * Math.PI * 2;
      const spin = r * 0.32;
      const spread = Math.pow(rand(), 3) * (rand() < 0.5 ? 1 : -1) * 0.9 * (1 + r * 0.1);
      const spreadY = Math.pow(rand(), 3) * (rand() < 0.5 ? 1 : -1) * 0.6;
      const spreadZ = Math.pow(rand(), 3) * (rand() < 0.5 ? 1 : -1) * 0.9 * (1 + r * 0.1);
      positions[i * 3] = Math.cos(branch + spin) * r + spread;
      positions[i * 3 + 1] = spreadY;
      positions[i * 3 + 2] = Math.sin(branch + spin) * r + spreadZ;
      const c = inner.clone().lerp(outer, r / 11);
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }
    return { positions, colors };
  }, [count, isDark]);

  useFrame((_, delta) => {
    if (points.current) points.current.rotation.y += delta * 0.03;
  });

  return (
    <points ref={points} rotation={[0.55, 0, 0.12]} position={[0, -0.6, -3]}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.035}
        sizeAttenuation
        vertexColors
        transparent
        opacity={isDark ? 0.9 : 0.55}
        depthWrite={false}
        blending={isDark ? THREE.AdditiveBlending : THREE.NormalBlending}
      />
    </points>
  );
}

function CameraRig({ pointer }: { pointer: React.RefObject<Pointer> }) {
  useFrame(({ camera }) => {
    const p = pointer.current ?? { x: 0, y: 0 };
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, p.x * 0.7, 0.03);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, -p.y * 0.45, 0.03);
    camera.lookAt(0, 0, 0);
  });
  return null;
}

/* Puts the blob behind the portrait on wide screens, centered otherwise */
function Scene({ pointer, isDark, alignRight }: { pointer: React.RefObject<Pointer>; isDark: boolean; alignRight: boolean }) {
  const { size, viewport } = useThree();
  const isWide = size.width >= 1024;
  const offsetX = alignRight && isWide
    ? (Math.min(400, size.width * 0.25) / (size.width / 2)) * (viewport.width / 2)
    : 0;
  const scale = isWide ? 1 : 0.7;

  return (
    <>
      <CameraRig pointer={pointer} />
      <Galaxy count={isWide ? 2600 : 1200} isDark={isDark} />
      <group scale={scale} position={[0, isWide ? 0 : 0.9, 0]}>
        <MorphBlob pointer={pointer} isDark={isDark} offsetX={offsetX / scale} />
      </group>
    </>
  );
}

export default function HeroScene({ isDark, alignRight }: { isDark: boolean; alignRight: boolean }) {
  const wrapper = useRef<HTMLDivElement>(null);
  const pointer = useRef<Pointer>({ x: 0, y: 0 });
  const [visible, setVisible] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setReducedMotion(mq.matches);

    const onMove = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    // Stop rendering when the hero is scrolled out of view
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0 });
    if (wrapper.current) io.observe(wrapper.current);

    return () => {
      window.removeEventListener("pointermove", onMove);
      io.disconnect();
    };
  }, []);

  return (
    <div ref={wrapper} className="absolute inset-0" aria-hidden="true">
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 0, 7], fov: 45 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        frameloop={reducedMotion ? "demand" : visible ? "always" : "never"}
        style={{ pointerEvents: "none" }}
      >
        <Scene pointer={pointer} isDark={isDark} alignRight={alignRight} />
      </Canvas>
    </div>
  );
}
