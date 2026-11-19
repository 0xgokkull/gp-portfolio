import React, { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useReducedMotion } from "framer-motion";
import * as THREE from "three";

// Domain-warped fbm -> flowing silk ribbons in gold and soft navy over white.
const fragment = /* glsl */ `
precision highp float;
uniform float uTime;
uniform float uScroll;
uniform vec2 uMouse;
uniform vec2 uRes;
varying vec2 vUv;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) { v += a * noise(p); p = p * 2.02 + 17.0; a *= 0.5; }
  return v;
}

void main() {
  vec2 p = (vUv - 0.5) * vec2(uRes.x / uRes.y, 1.0) * 1.05;
  p += uMouse * 0.12;
  float t = uTime * 0.06 + uScroll * 1.5;

  vec2 q = vec2(fbm(p + t), fbm(p + vec2(5.2, 1.3) - t * 0.8));
  vec2 r = vec2(fbm(p + 1.8 * q + vec2(1.7, 9.2) + t * 0.6), fbm(p + 1.8 * q + vec2(8.3, 2.8) - t * 0.5));
  float f = fbm(p + 1.8 * r);

  // Thin silk folds: bright crest lines where the warped field crosses band edges.
  float band = abs(sin((f * 3.4 + r.x * 1.6) * 3.14159));
  float crest = pow(1.0 - band, 2.5);
  float edge = pow(1.0 - band, 18.0); // thin highlight on each fold
  float sheen = smoothstep(0.35, 0.85, f);

  vec3 white = vec3(1.0);
  vec3 cream = vec3(1.0, 0.965, 0.88);
  vec3 ice = vec3(0.91, 0.935, 0.985);
  vec3 gold = vec3(0.89, 0.69, 0.2);
  vec3 navy = vec3(0.16, 0.27, 0.6);

  vec3 col = mix(cream, ice, smoothstep(0.25, 0.75, q.y));
  col = mix(col, white, 0.12);
  float goldSide = smoothstep(0.35, 0.75, q.x);
  col = mix(col, gold, crest * 0.55 * goldSide + sheen * 0.14 * goldSide);
  col = mix(col, navy, crest * 0.30 * (1.0 - goldSide));
  col = mix(col, white, edge * 0.85);

  // Keep the left (text) column calmer so headings stay crisp.
  float calm = smoothstep(0.05, 0.55, vUv.x);
  col = mix(mix(white, col, 0.7), col, calm);
  gl_FragColor = vec4(col, 1.0);
}`;

const vertex = /* glsl */ `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

const Silk = () => {
    const reduce = useReducedMotion();
    const { size } = useThree();
    const mat = useRef();
    const mouse = useRef(new THREE.Vector2());
    const uniforms = useMemo(() => ({
        uTime: { value: 0 }, uScroll: { value: 0 }, uMouse: { value: new THREE.Vector2() }, uRes: { value: new THREE.Vector2(1, 1) },
    }), []);

    useEffect(() => {
        const onMove = (e) => mouse.current.set(e.clientX / window.innerWidth - 0.5, 0.5 - e.clientY / window.innerHeight);
        window.addEventListener("pointermove", onMove, { passive: true });
        return () => window.removeEventListener("pointermove", onMove);
    }, []);

    useFrame((_, delta) => {
        const u = mat.current.uniforms;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const s = max > 0 ? window.scrollY / max : 0;
        if (!reduce) u.uTime.value += delta;
        u.uScroll.value += (s - u.uScroll.value) * 0.06;
        u.uMouse.value.lerp(mouse.current, 0.04);
        u.uRes.value.set(size.width, size.height);
    });

    return (
        <mesh frustumCulled={false}>
            <planeGeometry args={[2, 2]} />
            <shaderMaterial ref={mat} uniforms={uniforms} vertexShader={vertex} fragmentShader={fragment} depthWrite={false} />
        </mesh>
    );
};

const SilkBackground = () => (
    <Canvas dpr={1} gl={{ antialias: false, alpha: false, powerPreference: "low-power" }}>
        <Silk />
    </Canvas>
);

export default SilkBackground;
