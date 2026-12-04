import React, { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import { useReducedMotion } from "framer-motion";
import * as THREE from "three";

const R = 2.1;

// Fibonacci sphere: spreads n points evenly over a sphere of radius r.
export const spherePoints = (n, r = R) => Array.from({ length: n }, (_, i) => {
    const y = 1 - (2 * i + 1) / n;
    const ring = Math.sqrt(1 - y * y);
    const a = i * Math.PI * (3 - Math.sqrt(5));
    return [Math.cos(a) * ring * r, y * r, Math.sin(a) * ring * r];
});

const Globe = ({ items }) => {
    const reduce = useReducedMotion();
    const rig = useRef();
    const chips = useRef([]);
    const points = useMemo(() => spherePoints(items.length), [items.length]);
    const v = useMemo(() => new THREE.Vector3(), []);

    useFrame((state, delta) => {
        if (!reduce) {
            const { x, y } = state.pointer;
            rig.current.rotation.y += delta * 0.15;
            rig.current.rotation.x += (-y * 0.4 - rig.current.rotation.x) * 0.04;
            rig.current.rotation.z += (x * 0.2 - rig.current.rotation.z) * 0.04;
        }
        // Dim chips on the far side so the globe reads as 3D.
        points.forEach((p, i) => {
            const el = chips.current[i];
            if (!el) return;
            v.set(...p).applyEuler(rig.current.rotation);
            el.style.opacity = 0.15 + 0.85 * ((v.z + R) / (2 * R));
        });
    });

    return (
        <group ref={rig}>
            <mesh>
                <icosahedronGeometry args={[R * 0.92, 2]} />
                <meshBasicMaterial color="#1e3a8a" wireframe transparent opacity={0.12} />
            </mesh>
            <mesh>
                <sphereGeometry args={[0.35, 32, 32]} />
                <meshBasicMaterial color="#e8b23a" transparent opacity={0.6} />
            </mesh>
            {items.map(([Icon, label], i) => (
                <Html key={label} position={points[i]} center distanceFactor={7} zIndexRange={[0, 0]}>
                    <div ref={(el) => (chips.current[i] = el)}
                        className="inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-line bg-white/85 px-3.5 py-1.5 text-sm font-medium text-fg shadow-sm">
                        <Icon className="text-accent" size={16} aria-hidden /> {label}
                    </div>
                </Html>
            ))}
        </group>
    );
};

const StackGlobe = ({ items }) => (
    <Canvas camera={{ position: [0, 0, 8], fov: 45 }} dpr={[1, 1.5]} gl={{ alpha: true, antialias: true }}>
        <Globe items={items} />
    </Canvas>
);

export default StackGlobe;
