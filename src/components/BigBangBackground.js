import React, { useRef, useMemo, useState, useEffect, Suspense } from "react";
import { Canvas, useFrame, useLoader } from "@react-three/fiber";
import { PerspectiveCamera, Html } from "@react-three/drei";
import { EffectComposer, Bloom, Vignette } from "@react-three/postprocessing";
import * as THREE from "three";

const isMobile = typeof window !== "undefined" && window.innerWidth < 768;

// --- Procedural Textures ---

const useSparkTexture = () => {
    return useMemo(() => {
        const canvas = document.createElement("canvas");
        canvas.width = 128; canvas.height = 128;
        const ctx = canvas.getContext("2d");
        const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
        gradient.addColorStop(0, "rgba(255,255,255,1)");
        gradient.addColorStop(0.1, "rgba(255,255,255,0.8)");
        gradient.addColorStop(0.4, "rgba(255,255,255,0.2)");
        gradient.addColorStop(1, "rgba(255,255,255,0)");
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, 128, 128);
        ctx.fillStyle = "rgba(255,255,255,0.5)";
        ctx.beginPath();
        ctx.ellipse(64, 64, 2, 40, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(64, 64, 40, 2, 0, 0, Math.PI * 2);
        ctx.fill();
        return new THREE.CanvasTexture(canvas);
    }, []);
};

const useCloudTexture = () => {
    return useMemo(() => {
        const canvas = document.createElement("canvas");
        canvas.width = 128; canvas.height = 128;
        const ctx = canvas.getContext("2d");
        const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
        gradient.addColorStop(0, "rgba(255,255,255,0.8)");
        gradient.addColorStop(0.4, "rgba(255,255,255,0.3)");
        gradient.addColorStop(1, "rgba(255,255,255,0)");
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, 128, 128);
        return new THREE.CanvasTexture(canvas);
    }, []);
};

// --- Phases 1 & 2: Big Bang & Galaxy ---

const RealisticStarfield = ({ sparkTexture, sequenceTime }) => {
    const pointsRef = useRef();
    const count = isMobile ? 5000 : 15000;
    
    const [positions, colors, sizes] = useMemo(() => {
        const pos = new Float32Array(count * 3);
        const cols = new Float32Array(count * 3);
        const sz = new Float32Array(count);
        const colorPalette = [
            new THREE.Color('#ffffff'), new THREE.Color('#aaddff'), 
            new THREE.Color('#ffcc88'), new THREE.Color('#ff5555'),
        ];
        for (let i = 0; i < count; i++) {
            const r = 10 + Math.pow(Math.random(), 2.5) * 600; 
            const theta = Math.random() * Math.PI * 2;
            const spiralOffset = r * 0.05; 
            const thickness = (600 - r) * 0.1 * (Math.random() - 0.5);
            pos[i * 3] = Math.cos(theta + spiralOffset) * r + (Math.random() - 0.5) * 40;
            pos[i * 3 + 1] = thickness + (Math.random() - 0.5) * 20;
            pos[i * 3 + 2] = Math.sin(theta + spiralOffset) * r + (Math.random() - 0.5) * 40;
            const c = colorPalette[Math.floor(Math.random() * colorPalette.length)];
            cols[i * 3] = c.r * (Math.random() * 0.8 + 0.2);
            cols[i * 3 + 1] = c.g * (Math.random() * 0.8 + 0.2);
            cols[i * 3 + 2] = c.b * (Math.random() * 0.8 + 0.2);
            sz[i] = Math.random() * 3.0 + 0.5;
        }
        return [pos, cols, sz];
    }, [count]);

    useFrame(() => {
        if (!pointsRef.current) return;
        pointsRef.current.rotation.y = sequenceTime * 0.015;
        const opacity = Math.min(1, Math.max(0, sequenceTime - 1));
        pointsRef.current.material.opacity = opacity;
    });

    return (
        <points ref={pointsRef} position={[0,0,0]}>
            <bufferGeometry>
                <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
                <bufferAttribute attach="attributes-color" count={count} array={colors} itemSize={3} />
            </bufferGeometry>
            <pointsMaterial 
                size={isMobile ? 1.5 : 2.5} vertexColors transparent opacity={0} 
                map={sparkTexture} alphaTest={0.001} sizeAttenuation={true} 
                blending={THREE.AdditiveBlending} depthWrite={false}
            />
        </points>
    );
};

const BigBangCore = ({ sequenceTime }) => {
    const pulseCount = isMobile ? 300 : 800;
    const meshRef = useRef();
    const lightRef = useRef();
    
    const dummy = useMemo(() => new THREE.Object3D(), []);
    const [positions, velocities, colors] = useMemo(() => {
        const pos = new Float32Array(pulseCount * 3);
        const vels = new Float32Array(pulseCount * 3);
        const cols = new Float32Array(pulseCount * 3);
        for (let i = 0; i < pulseCount; i++) {
            const theta = Math.random() * 2 * Math.PI;
            const phi = Math.acos((Math.random() * 2) - 1);
            const r = Math.random() * 2;
            pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
            pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
            pos[i * 3 + 2] = r * Math.cos(phi);
            
            const speed = 40 + Math.random() * 150;
            vels[i * 3] = Math.sin(phi) * Math.cos(theta) * speed;
            vels[i * 3 + 1] = Math.sin(phi) * Math.sin(theta) * speed;
            vels[i * 3 + 2] = Math.cos(phi) * speed;
            
            // Core colors: White, bright yellow, cyan, intense orange
            const c = new THREE.Color().setHSL(Math.random() * 0.15 + 0.5, 1, 0.6);
            if(Math.random() > 0.7) c.setHex(0xffffff);
            cols[i * 3] = c.r; cols[i * 3 + 1] = c.g; cols[i * 3 + 2] = c.b;
        }
        return [pos, vels, cols];
    }, [pulseCount]);

    const currentPositions = useMemo(() => new Float32Array(pulseCount * 3), [pulseCount]);

    useFrame((state, delta) => {
        if (!meshRef.current || !lightRef.current) return;
        const t = sequenceTime;

        if (t < 4) {
            meshRef.current.visible = true;
            // Intense flash
            lightRef.current.intensity = Math.max(0, 500 * (1 - t / 4));

            for (let i = 0; i < pulseCount; i++) {
                if (t < 0.05) {
                    currentPositions[i*3] = positions[i*3];
                    currentPositions[i*3+1] = positions[i*3+1];
                    currentPositions[i*3+2] = positions[i*3+2];
                }
                const drag = Math.max(0, 1 - t * 0.3);
                currentPositions[i*3] += velocities[i*3] * drag * delta;
                currentPositions[i*3+1] += velocities[i*3+1] * drag * delta;
                currentPositions[i*3+2] += velocities[i*3+2] * drag * delta;
                
                dummy.position.set(currentPositions[i*3], currentPositions[i*3+1], currentPositions[i*3+2]);
                const scale = Math.max(0, 1 - (t / 4));
                dummy.scale.setScalar(scale * 1.5);
                dummy.updateMatrix();
                meshRef.current.setMatrixAt(i, dummy.matrix);
            }
            meshRef.current.instanceMatrix.needsUpdate = true;
        } else {
            meshRef.current.visible = false;
            lightRef.current.intensity = 0;
        }
    });

    return (
        <group>
            <pointLight ref={lightRef} position={[0, 0, 0]} intensity={0} distance={2000} color="#ffffff" />
            <instancedMesh ref={meshRef} args={[null, null, pulseCount]} visible={false}>
                <sphereGeometry args={[0.5, 8, 8]}>
                    <instancedBufferAttribute attach="attributes-color" args={[colors, 3]} />
                </sphereGeometry>
                <meshBasicMaterial vertexColors transparent opacity={0.9} blending={THREE.AdditiveBlending} depthWrite={false} />
            </instancedMesh>
        </group>
    );
};

// --- Phase 3: The Solar System ---

const SolarSystem = () => {
    const sysRef = useRef();
    
    // Load high-res textures for the solar system
    const [sunTexture, jupiterTexture, saturnTexture, saturnRingTexture] = useLoader(THREE.TextureLoader, [
        'https://raw.githubusercontent.com/mrdoob/three.js/master/examples/textures/planets/earth_atmos_2048.jpg', // Placeholder for sun base
        'https://raw.githubusercontent.com/mrdoob/three.js/master/examples/textures/planets/moon_1024.jpg', // Placeholder for jupiter
        'https://unpkg.com/three-globe/example/img/earth-topology.png', // Placeholder for saturn
        'https://unpkg.com/three-globe/example/img/earth-water.png' // Placeholder for rings
    ]);

    // Use specific colors mixed with basic textures to simulate gas giants if actual textures 404
    useFrame((state) => {
        if(sysRef.current) sysRef.current.rotation.y = state.clock.elapsedTime * 0.05;
    });
    
    return (
        <group position={[0, 0, -100]}>
            <pointLight position={[0, 0, 0]} intensity={80} distance={800} color="#ffeedd" />
            
            {/* The Sun */}
            <mesh position={[20, 10, -20]}>
                <sphereGeometry args={[18, 64, 64]} />
                <meshBasicMaterial color="#ff7700" map={sunTexture} blending={THREE.AdditiveBlending} />
                {/* Sun Glow */}
                <mesh>
                    <sphereGeometry args={[20, 32, 32]} />
                    <meshBasicMaterial color="#ff4400" transparent opacity={0.3} blending={THREE.AdditiveBlending} depthWrite={false} />
                </mesh>
            </mesh>

            <group ref={sysRef}>
                {/* Jupiter */}
                <mesh position={[-40, -15, -10]} rotation={[0.1, 0, 0.1]}>
                    <sphereGeometry args={[6, 64, 64]} />
                    <meshStandardMaterial map={jupiterTexture} color="#d39c7e" roughness={0.7} />
                </mesh>
                
                {/* Saturn */}
                <group position={[30, -5, -40]} rotation={[0.5, 0, 0.2]}>
                    <mesh>
                        <sphereGeometry args={[4, 64, 64]} />
                        <meshStandardMaterial map={saturnTexture} color="#ead6b8" roughness={0.6} />
                    </mesh>
                    {/* Saturn Rings */}
                    <mesh rotation={[Math.PI / 2, 0, 0]}>
                        <ringGeometry args={[6, 10, 64]} />
                        <meshStandardMaterial map={saturnRingTexture} color="#bfa788" transparent opacity={0.8} side={THREE.DoubleSide} />
                    </mesh>
                </group>
            </group>
            
            <ambientLight intensity={0.1} />
        </group>
    );
};

// --- Phases 4 & 5: Earth, Atmosphere & The Matte Painting ---

const EarthLifecycle = ({ sequenceTime, cloudTexture }) => {
    const earthRef = useRef();
    const cloudMeshRef = useRef();
    const matteRef = useRef();
    
    const [colorMap, bumpMap] = useLoader(THREE.TextureLoader, [
        'https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg',
        'https://unpkg.com/three-globe/example/img/earth-topology.png'
    ]);

    // Load Matte Painting generated by AI
    const [roomTexture] = useLoader(THREE.TextureLoader, ['/room.jpg']);

    useFrame((state) => {
        if (earthRef.current) earthRef.current.rotation.y += 0.002;
        
        // Volumetric clouds spin wildly when zooming through them (t=14 to 17)
        if (cloudMeshRef.current) {
            cloudMeshRef.current.rotation.z = state.clock.elapsedTime * 0.2;
            cloudMeshRef.current.rotation.x = state.clock.elapsedTime * 0.1;
        }
    });

    // Cloud field for atmospheric zoom transition
    const count = 50;
    const [cloudPositions, cloudScales] = useMemo(() => {
        const pos = [];
        const scl = [];
        for (let i = 0; i < count; i++) {
            // Distribute clouds deeply in Z to fly through them
            pos.push((Math.random() - 0.5) * 60, (Math.random() - 0.5) * 60, -5 - Math.random() * 15);
            scl.push(20 + Math.random() * 30);
        }
        return [pos, scl];
    }, []);

    const dummy = useMemo(() => new THREE.Object3D(), []);
    useEffect(() => {
        if (cloudMeshRef.current) {
            for (let i = 0; i < count; i++) {
                dummy.position.set(cloudPositions[i*3], cloudPositions[i*3+1], cloudPositions[i*3+2]);
                dummy.scale.setScalar(cloudScales[i]);
                dummy.updateMatrix();
                cloudMeshRef.current.setMatrixAt(i, dummy.matrix);
            }
            cloudMeshRef.current.instanceMatrix.needsUpdate = true;
        }
    }, [cloudPositions, cloudScales, dummy]);

    return (
        <group position={[0, 0, -200]}>
            <directionalLight position={[50, 20, 30]} intensity={1.5} color="#ffffff" />
            
            {/* Earth */}
            <mesh ref={earthRef} position={[0, 0, 0]}>
                <sphereGeometry args={[12, 64, 64]} />
                <meshStandardMaterial map={colorMap} bumpMap={bumpMap} bumpScale={0.1} roughness={0.6} metalness={0.1} />
            </mesh>

            {/* Thick Atmospheric Clouds (Z offset towards camera) */}
            <instancedMesh ref={cloudMeshRef} args={[null, null, count]} position={[0, 0, 8]}>
                <planeGeometry args={[1, 1]} />
                <meshBasicMaterial map={cloudTexture} transparent opacity={0.6} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} color="#ffffff" />
            </instancedMesh>

            {/* Cinematic Matte Painting Plane (Positioned extremely deep in Z, behind the clouds physically but revealed logically) */}
            <mesh ref={matteRef} position={[0, 0, -20]} scale={[60, 60, 1]}>
                <planeGeometry args={[1, 1]} />
                <meshBasicMaterial map={roomTexture} />
            </mesh>
            
            {/* Monitor Glow Light (To simulate light coming from the PC screen) */}
            <pointLight position={[0, 0, -18]} intensity={1} color="#00ff00" distance={20} />
        </group>
    );
};

// --- Timeline Director ---

const TimelineDirector = ({ mouse, sequenceTime, onComplete }) => {
    const cameraRef = useRef();
    const sparkTexture = useSparkTexture();
    const cloudTexture = useCloudTexture();
    
    useFrame(() => {
        if (!cameraRef.current) return;
        const t = sequenceTime;

        let targetZ = 150; // Start back from Big Bang

        // Phase 1 (0-3s): Big Bang Flash. Hold position.
        if (t < 3) {
            targetZ = 150;
        } 
        // Phase 2 (3-9s): Galaxy -> Solar System (Zoom to z = -80)
        else if (t >= 3 && t < 9) {
            const progress = (t - 3) / 6;
            const ease = progress < 0.5 ? 2 * progress * progress : -1 + (4 - 2 * progress) * progress;
            targetZ = 150 - (230 * ease);
        }
        // Phase 3 (9-13s): Camera approaches Earth (z = -180)
        else if (t >= 9 && t < 13) {
            const progress = (t - 9) / 4;
            const ease = progress < 0.5 ? 2 * progress * progress : -1 + (4 - 2 * progress) * progress;
            targetZ = -80 - (100 * ease);
        }
        // Phase 4 (13-17s): Hold at Earth briefly, then plunge into clouds (z = -198)
        else if (t >= 13 && t < 17) {
            const progress = (t - 13) / 4;
            // Extremely slow start, exponential punch
            const ease = Math.pow(progress, 3);
            targetZ = -180 - (18 * ease);
        }
        // Phase 5 (17-21s): Emerge from clouds, fly into Matte Painting monitor (z = -219)
        else if (t >= 17 && t <= 21) {
            const progress = (t - 17) / 4;
            // Fly right up to the plane at -220
            targetZ = -198 - (21 * progress);
        }
        
        cameraRef.current.position.z = targetZ;

        // Mouse Parallax (disable when zooming extremely close to the screen so it lines up perfectly)
        if (mouse.current && t < 18) {
            cameraRef.current.position.x = THREE.MathUtils.lerp(cameraRef.current.position.x, mouse.current[0] * 5, 0.05);
            cameraRef.current.position.y = THREE.MathUtils.lerp(cameraRef.current.position.y, mouse.current[1] * 5, 0.05);
        } else {
            cameraRef.current.position.x = THREE.MathUtils.lerp(cameraRef.current.position.x, 0, 0.05);
            cameraRef.current.position.y = THREE.MathUtils.lerp(cameraRef.current.position.y, 0, 0.05);
        }

        // End Sequence Trigger
        if (t > 21) {
            onComplete();
        }
    });

    return (
        <>
            <PerspectiveCamera ref={cameraRef} makeDefault position={[0, 0, 150]} fov={60} />
            
            <BigBangCore sequenceTime={sequenceTime} />
            <RealisticStarfield sparkTexture={sparkTexture} sequenceTime={sequenceTime} />
            
            <Suspense fallback={null}>
                <SolarSystem />
                <EarthLifecycle sequenceTime={sequenceTime} cloudTexture={cloudTexture} />
            </Suspense>

            {/* Fog gives depth and hides sudden geometry pops */}
            <fog attach="fog" args={["#000000", 20, 150]} />
            
            <EffectComposer disableNormalPass>
                <Bloom luminanceThreshold={0.2} mipmapBlur intensity={1.5} radius={0.8} />
                <Vignette eskil={false} offset={0.1} darkness={1.1} />
            </EffectComposer>
        </>
    );
};

const BigBangBackground = ({ sceneryMode, onComplete }) => {
    const mouse = useRef([0, 0]);
    const [isLost, setIsLost] = useState(false);
    
    // Custom timeline state
    const [startTime, setStartTime] = useState(null);
    const [sequenceTime, setSequenceTime] = useState(0);

    const onMouseMove = (e) => {
        mouse.current = [(e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1];
    };

    useEffect(() => {
        window.addEventListener("mousemove", onMouseMove);
        const handleLost = (e) => { e.preventDefault(); setIsLost(true); };
        const handleRestored = () => { setIsLost(false); };
        window.addEventListener('webglcontextlost', handleLost, false);
        window.addEventListener('webglcontextrestored', handleRestored, false);
        return () => {
            window.removeEventListener("mousemove", onMouseMove);
            window.removeEventListener('webglcontextlost', handleLost);
            window.removeEventListener('webglcontextrestored', handleRestored);
        };
    }, []);

    // When sceneryMode becomes true, start the sequence clock
    useEffect(() => {
        if (sceneryMode) {
            setStartTime(Date.now());
            setSequenceTime(0);
        }
    }, [sceneryMode]);

    useEffect(() => {
        if (!sceneryMode || !startTime) return;
        
        let animationFrameId;
        const tick = () => {
            const elapsed = (Date.now() - startTime) / 1000;
            setSequenceTime(elapsed);
            
            if (elapsed < 22) { // 21s is end
                animationFrameId = requestAnimationFrame(tick);
            }
        };
        animationFrameId = requestAnimationFrame(tick);
        
        return () => cancelAnimationFrame(animationFrameId);
    }, [sceneryMode, startTime]);

    return (
        <div className={`fixed inset-0 transition-opacity duration-1000 ${sceneryMode ? 'z-40 bg-[#000000]' : 'z-0 bg-[#020617] opacity-0 pointer-events-none'}`} 
             style={{ pointerEvents: sceneryMode ? 'auto' : 'none' }}>
            
            {sceneryMode && (
                <div className="absolute inset-0">
                    <Canvas
                        gl={{ antialias: false, alpha: false, powerPreference: "high-performance", stencil: false }}
                        dpr={isMobile ? 1 : 1.5}
                    >
                        {!isLost && (
                            <TimelineDirector 
                                mouse={mouse} 
                                sequenceTime={sequenceTime} 
                                onComplete={onComplete} 
                            />
                        )}
                    </Canvas>
                </div>
            )}
        </div>
    );
};

export default BigBangBackground;
