import React, { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { RoundedBox, Edges, Line } from "@react-three/drei";
import { useReducedMotion } from "framer-motion";
import * as THREE from "three";

const ACCENT = "#1e3a8a";
const HOT = "#e8b23a";

// One block per project laid along a helix; winners glow gold.
const Chain = ({ projects }) => {
    const reduce = useReducedMotion();
    const rig = useRef();
    const blocks = useRef([]);
    const link = useRef();
    const start = useRef(null);

    const targets = useMemo(() => projects.map((_, i) => {
        const t = i / (projects.length - 1);
        const a = t * Math.PI * 3.2;
        return new THREE.Vector3(Math.cos(a) * 1.7, (t - 0.5) * 8, Math.sin(a) * 1.7);
    }), [projects]);

    useFrame((state, delta) => {
        if (start.current === null) start.current = state.clock.elapsedTime;
        const elapsed = reduce ? 99 : state.clock.elapsedTime - start.current;

        blocks.current.forEach((b, i) => {
            if (!b) return;
            // Each block falls in from above, staggered top-down, then eases into its slot.
            const k = THREE.MathUtils.clamp((elapsed - i * 0.07) / 0.9, 0, 1);
            const e = 1 - Math.pow(1 - k, 3);
            b.position.set(targets[i].x, targets[i].y + (1 - e) * 6, targets[i].z);
            b.scale.setScalar(e);
            b.rotation.y = -i * 0.45 + (1 - e) * 2;
        });
        if (link.current) {
            link.current.material.opacity = THREE.MathUtils.clamp((elapsed - projects.length * 0.07 - 0.4) / 0.8, 0, 1) * 0.6;
        }
        if (!reduce) {
            const { x, y } = state.pointer;
            rig.current.rotation.y += delta * 0.12;
            rig.current.rotation.x += (y * 0.25 - rig.current.rotation.x) * 0.04;
            rig.current.position.x += (x * 0.4 - rig.current.position.x) * 0.04;
        }
    });

    return (
        <group ref={rig} rotation={[0, 0, -0.35]}>
            <Line ref={link} points={targets} color="#c9962b" lineWidth={1} transparent opacity={0} />
            {projects.map((p, i) => {
                const win = /winner/i.test(p.name);
                // Shade blue -> purple along the chain to echo the brand gradient.
                const t = i / (projects.length - 1);
                const base = new THREE.Color("#0a1a3f").lerp(new THREE.Color("#1e40af"), t);
                const glow = new THREE.Color("#1e3a8a").lerp(new THREE.Color("#3b5bdb"), t);
                return (
                    <group key={p.name} ref={(el) => (blocks.current[i] = el)} scale={0}>
                        <RoundedBox args={[0.62, 0.62, 0.62]} radius={0.08} smoothness={3}>
                            <meshStandardMaterial
                                color={win ? HOT : base}
                                emissive={win ? HOT : glow}
                                emissiveIntensity={win ? 0.45 : 0.2}
                                metalness={0.4}
                                roughness={0.3}
                                transparent
                                opacity={0.95}
                            />
                            <Edges color={win ? "#fff1b8" : "#e8b23a"} threshold={20} />
                        </RoundedBox>
                    </group>
                );
            })}
        </group>
    );
};

const ChainScene = ({ projects }) => (
    <Canvas camera={{ position: [0, 0, 9], fov: 45 }} dpr={[1, 1.5]} gl={{ alpha: true, antialias: true }}>
        <ambientLight intensity={0.5} />
        <directionalLight position={[4, 6, 5]} intensity={2} color="#ffffff" />
        <pointLight position={[-4, -2, 3]} intensity={30} color={ACCENT} />
        <pointLight position={[4, -4, 2]} intensity={25} color="#ffc83d" />
        <Chain projects={projects} />
    </Canvas>
);

export default ChainScene;
