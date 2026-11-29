import {
    Component,
    type ReactNode,
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
} from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';

interface ErrorBoundaryState {
    hasError: boolean;
}

class CanvasErrorBoundary extends Component<
    { children: ReactNode; fallback: ReactNode },
    ErrorBoundaryState
> {
    state: ErrorBoundaryState = { hasError: false };

    static getDerivedStateFromError(): ErrorBoundaryState {
        return { hasError: true };
    }

    render() {
        if (this.state.hasError) {
            return this.props.fallback;
        }

        return this.props.children;
    }
}

function hash2D(x: number, y: number): number {
    const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
    return n - Math.floor(n);
}

/**
 * Adds subtle side-edge shading, 4-rib zipper track, and matte grain for the back/gusset material.
 */
function applyBackLaminateFinish(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
) {
    const sideShade = ctx.createLinearGradient(0, 0, width, 0);
    sideShade.addColorStop(0, 'rgba(50, 25, 14, 0.14)');
    sideShade.addColorStop(0.08, 'rgba(50, 25, 14, 0.03)');
    sideShade.addColorStop(0.5, 'rgba(255, 255, 255, 0.02)');
    sideShade.addColorStop(0.92, 'rgba(50, 25, 14, 0.03)');
    sideShade.addColorStop(1, 'rgba(50, 25, 14, 0.14)');
    ctx.fillStyle = sideShade;
    ctx.fillRect(0, 0, width, height);

    const zipperStart = Math.round(height * 0.09);
    for (let r = 0; r < 4; r++) {
        const y = zipperStart + r * 11;
        ctx.fillStyle = 'rgba(50, 25, 14, 0.09)';
        ctx.fillRect(0, y, width, 3);
        ctx.fillStyle = 'rgba(255, 252, 246, 0.4)';
        ctx.fillRect(0, y + 3, width, 2);
    }

    for (let i = 0; i < 3200; i++) {
        const gx = hash2D(i, 1.3) * width;
        const gy = hash2D(i, 7.9) * height;
        const alpha = hash2D(i, 3.7) * 0.02;
        ctx.fillStyle =
            i % 2 === 0
                ? `rgba(50, 25, 14, ${alpha})`
                : `rgba(255, 255, 255, ${alpha * 1.1})`;
        ctx.fillRect(gx, gy, 2, 2);
    }
}

/**
 * Builds the 3D front texture directly from the real /images/lumeri-coffee-packaging.png
 * by cropping the front panel cleanly (excluding transparent margins and angled side gusset).
 */
function createFrontPhotoTexture(): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 1536;

    const ctx = canvas.getContext('2d');
    if (ctx) {
        const w = canvas.width;
        const h = canvas.height;
        const splitY = Math.round(h * 0.775);

        // Exact sampled base colors from lumeri-coffee-packaging.png (R=242,G=225,B=206 / R=50,G=25,B=14)
        ctx.fillStyle = '#EEDCC8';
        ctx.fillRect(0, 0, w, splitY);
        ctx.fillStyle = '#32190E';
        ctx.fillRect(0, splitY, w, h - splitY);
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;

    const img = new Image();
    img.src = '/images/lumeri-coffee-packaging.png';
    img.onload = () => {
        const drawCtx = canvas.getContext('2d');
        if (!drawCtx) return;

        // Exact pouch bounds in 1219x1290 PNG: minX=308..maxX=894, minY=146..maxY=1152.
        // Front panel starts after the ~40px left side-gusset at sx=348, sw=544, sy=148, sh=1002.
        drawCtx.drawImage(
            img,
            348,
            148,
            544,
            1002,
            0,
            0,
            canvas.width,
            canvas.height,
        );
        texture.needsUpdate = true;
    };

    return texture;
}

/**
 * Back & side-gusset texture using exact sampled colors from lumeri-coffee-packaging.png.
 */
function createBackPouchTexture(): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 1536;

    const ctx = canvas.getContext('2d');
    if (ctx) {
        const w = canvas.width;
        const h = canvas.height;
        const splitY = Math.round(h * 0.775);

        ctx.fillStyle = '#EEDCC8';
        ctx.fillRect(0, 0, w, splitY);

        ctx.fillStyle = '#32190E';
        ctx.fillRect(0, splitY, w, h - splitY);

        ctx.textAlign = 'center';
        ctx.fillStyle = '#32190E';
        ctx.font = '700 44px "Playfair Display", Georgia, serif';
        ctx.fillText('LUMÉRI COFFEE', w / 2, 470);

        ctx.fillStyle = '#9E6B33';
        ctx.fillRect(w / 2 - 52, 506, 104, 2.5);

        ctx.fillStyle = '#4A2B1D';
        ctx.font = '500 22px "Inter", sans-serif';
        ctx.fillText('HOUSE BLEND · WHOLE BEAN', w / 2, 570);

        ctx.fillStyle = '#32190E';
        ctx.font = 'italic 400 28px "Playfair Display", Georgia, serif';
        ctx.fillText('Smooth · Balanced · Refined', w / 2, 655);

        ctx.fillStyle = '#4A2B1D';
        ctx.font = '500 20px "Inter", sans-serif';
        ctx.fillText('Espresso  ·  Pour-Over  ·  Cold Brew', w / 2, 745);

        ctx.fillStyle = '#EEDCC8';
        ctx.font = '600 24px "Inter", sans-serif';
        ctx.fillText('250 g  ·  SMALL BATCH SPECIALTY ROASTED', w / 2, splitY + 122);

        applyBackLaminateFinish(ctx, w, h);
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;
    texture.needsUpdate = true;
    return texture;
}

/**
 * Subtle bump map for 4-rib zipper track and matte laminate micro-grain.
 */
function createPouchSurfaceBumpTexture(): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 768;

    const ctx = canvas.getContext('2d');
    if (ctx) {
        const w = canvas.width;
        const h = canvas.height;

        ctx.fillStyle = '#808080';
        ctx.fillRect(0, 0, w, h);

        const zipperStart = Math.round(h * 0.09);
        for (let r = 0; r < 4; r++) {
            const y = zipperStart + r * 5.5;
            ctx.fillStyle = '#B2B2B2';
            ctx.fillRect(0, y, w, 2);
            ctx.fillStyle = '#5A5A5A';
            ctx.fillRect(0, y + 2, w, 1.5);
        }

        for (let i = 0; i < 3600; i++) {
            const gx = hash2D(i, 4.1) * w;
            const gy = hash2D(i, 9.2) * h;
            const v = Math.floor(120 + hash2D(i, 2.7) * 18);
            ctx.fillStyle = `rgb(${v}, ${v}, ${v})`;
            ctx.fillRect(gx, gy, 2, 2);
        }
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;
    return texture;
}

/**
 * Custom parametric Stand-Up Box Pouch geometry matching the exact proportions
 * of lumeri-coffee-packaging.png, with linear physical-X UVs so the photo texture never stretches.
 */
function createStandUpPouchGeometry(): THREE.BufferGeometry {
    const radialSegments = 96;
    const heightSegments = 72;

    const positions: number[] = [];
    const uvs: number[] = [];
    const frontIndices: number[] = [];
    const backIndices: number[] = [];
    const bottomIndices: number[] = [];

    const halfW = 0.67;
    const totalHeight = 2.34;
    const halfH = totalHeight / 2;

    const getPoint = (uPerim: number, vHeight: number): THREE.Vector3 => {
        const theta = -Math.PI / 2 + uPerim * Math.PI * 2;
        const cosT = Math.cos(theta);
        const sinT = Math.sin(theta);

        const widthAtV = halfW + 0.012 * Math.sin(vHeight * Math.PI);

        const signSin = Math.sign(sinT);
        const absSin = Math.abs(sinT);
        const signCos = Math.sign(cosT);
        const absCos = Math.abs(cosT);

        // Crisp upright box-pouch corners
        const boxyX = signSin * Math.pow(absSin, 0.26) * widthAtV;

        // Natural filled pouch depth: fuller at bottom-mid, pinching cleanly to flat zipper & heat seal
        let halfD = 0.014;
        if (vHeight < 0.855) {
            const bodyV = vHeight / 0.855;
            const taper = 1 - Math.pow(bodyV, 2.1) * 0.68;
            const belly = Math.sin(bodyV * Math.PI) * 0.045;
            halfD = 0.27 * taper + belly;
        } else if (vHeight < 0.91) {
            const t = (vHeight - 0.855) / 0.055;
            const smooth = t * t * (3 - 2 * t);
            halfD = THREE.MathUtils.lerp(0.088, 0.015, smooth);
        } else {
            halfD = 0.011;
        }

        // Zipper track subtle ridge
        const zipperBump =
            Math.exp(-Math.pow((vHeight - 0.895) / 0.012, 2)) * 0.009;
        halfD += zipperBump;

        // Broad, gently curved front & back faces
        let z = signCos * Math.pow(absCos, 0.25) * halfD;

        // Quad-seal vertical corner seams
        const cornerMask = Math.exp(-Math.pow((absSin - 0.85) / 0.065, 2));
        const seamRib = cornerMask * (vHeight < 0.88 ? 0.012 : 0.003);
        z += signCos * seamRib;

        // Side gusset inward V-fold crease
        const sideCenterMask = Math.pow(absSin, 10);
        const gussetActive =
            vHeight < 0.86 ? 1 - Math.pow(vHeight / 0.86, 3) : 0;
        const gussetCrease = sideCenterMask * gussetActive * 0.075;

        const x = boxyX - signSin * gussetCrease;
        const y = -halfH + vHeight * totalHeight;

        return new THREE.Vector3(x, y, z);
    };

    const cols = radialSegments + 1;
    const halfSeg = radialSegments / 2;

    for (let iy = 0; iy <= heightSegments; iy++) {
        const v = iy / heightSegments;
        for (let ix = 0; ix <= radialSegments; ix++) {
            const u = ix / radialSegments;
            const pt = getPoint(u, v);
            positions.push(pt.x, pt.y, pt.z);

            // Linear physical-X mapping prevents horizontal text stretching
            const normX = THREE.MathUtils.clamp((pt.x / halfW + 1) * 0.5, 0, 1);
            const localU = ix <= halfSeg ? normX : 1 - normX;
            uvs.push(localU, v);
        }
    }

    for (let iy = 0; iy < heightSegments; iy++) {
        for (let ix = 0; ix < radialSegments; ix++) {
            const a = iy * cols + ix;
            const b = a + 1;
            const c = (iy + 1) * cols + ix;
            const d = c + 1;

            const target = ix < halfSeg ? frontIndices : backIndices;
            target.push(a, b, d);
            target.push(a, d, c);
        }
    }

    // Folded bottom gusset
    const bottomCenterIdx = positions.length / 3;
    positions.push(0, -halfH + 0.11, 0);
    uvs.push(0.5, 0.05);

    for (let ix = 0; ix < radialSegments; ix++) {
        const a = ix;
        const b = ix + 1;
        bottomIndices.push(bottomCenterIdx, b, a);
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute(
        'position',
        new THREE.Float32BufferAttribute(positions, 3),
    );
    geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));

    const allIndices = [...frontIndices, ...backIndices, ...bottomIndices];
    geometry.setIndex(allIndices);

    geometry.clearGroups();
    geometry.addGroup(0, frontIndices.length, 0);
    geometry.addGroup(frontIndices.length, backIndices.length, 1);
    geometry.addGroup(
        frontIndices.length + backIndices.length,
        bottomIndices.length,
        2,
    );

    geometry.computeVertexNormals();
    return geometry;
}

function CoffeePouchMesh() {
    const geometry = useMemo(() => createStandUpPouchGeometry(), []);
    const frontTexture = useMemo(() => createFrontPhotoTexture(), []);
    const backTexture = useMemo(() => createBackPouchTexture(), []);
    const bumpTexture = useMemo(() => createPouchSurfaceBumpTexture(), []);

    useEffect(() => {
        return () => {
            geometry.dispose();
            frontTexture.dispose();
            backTexture.dispose();
            bumpTexture.dispose();
        };
    }, [geometry, frontTexture, backTexture, bumpTexture]);

    const materials = useMemo(
        () => [
            new THREE.MeshStandardMaterial({
                map: frontTexture,
                bumpMap: bumpTexture,
                bumpScale: 0.006,
                roughness: 0.65,
                metalness: 0.03,
            }),
            new THREE.MeshStandardMaterial({
                map: backTexture,
                bumpMap: bumpTexture,
                bumpScale: 0.006,
                roughness: 0.65,
                metalness: 0.03,
            }),
            new THREE.MeshStandardMaterial({
                color: '#32190E',
                bumpMap: bumpTexture,
                bumpScale: 0.006,
                roughness: 0.72,
                metalness: 0.03,
            }),
        ],
        [frontTexture, backTexture, bumpTexture],
    );

    useEffect(() => {
        return () => {
            materials.forEach((m) => m.dispose());
        };
    }, [materials]);

    return (
        <group position={[0, 0.14, 0]} rotation={[0, 0.2, 0]}>
            <mesh
                geometry={geometry}
                material={materials}
                castShadow
                receiveShadow
            />

            {/* Subtle flush degassing valve on upper back */}
            <mesh
                position={[0, 0.58, -0.21]}
                rotation={[-Math.PI / 2, 0, 0]}
            >
                <cylinderGeometry args={[0.048, 0.048, 0.01, 24]} />
                <meshStandardMaterial
                    color="#3E2115"
                    roughness={0.72}
                    metalness={0.08}
                />
            </mesh>
        </group>
    );
}

function SceneRig({ reducedMotion }: { reducedMotion: boolean }) {
    const groupRef = useRef<THREE.Group>(null);

    useFrame((state, delta) => {
        if (!groupRef.current || reducedMotion) {
            return;
        }
        const elapsed = state.clock.getElapsedTime();
        const targetZ = Math.sin(elapsed * 0.8) * 0.006;
        groupRef.current.rotation.z = THREE.MathUtils.lerp(
            groupRef.current.rotation.z,
            targetZ,
            Math.min(1, delta * 3),
        );
    });

    return (
        <group ref={groupRef}>
            <CoffeePouchMesh />
        </group>
    );
}

function StaticPackagingFallback() {
    return (
        <img
            src="/images/lumeri-coffee-packaging.png"
            alt="LUMÉRI Coffee House Blend Packaging"
            className="h-full w-full object-contain drop-shadow-[0_24px_32px_rgba(43,27,22,0.16)] select-none"
            draggable={false}
        />
    );
}

export default function CoffeeProduct3D() {
    const [webglSupported, setWebglSupported] = useState<boolean>(true);
    const [reducedMotion, setReducedMotion] = useState<boolean>(false);
    const [isTouchDevice, setIsTouchDevice] = useState<boolean>(false);
    const [isHovered, setIsHovered] = useState<boolean>(false);
    const [isDragging, setIsDragging] = useState<boolean>(false);
    const [isTouch3DActive, setIsTouch3DActive] = useState<boolean>(false);
    const [hasActivated3D, setHasActivated3D] = useState<boolean>(false);

    const isDraggingRef = useRef<boolean>(false);

    useEffect(() => {
        try {
            const canvas = document.createElement('canvas');
            const gl =
                canvas.getContext('webgl2') || canvas.getContext('webgl');
            setWebglSupported(Boolean(gl));
        } catch {
            setWebglSupported(false);
        }

        const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
        setReducedMotion(motionQuery.matches);
        const handleMotionChange = (event: MediaQueryListEvent) => {
            setReducedMotion(event.matches);
        };
        motionQuery.addEventListener('change', handleMotionChange);

        const touchQuery = window.matchMedia('(pointer: coarse)');
        setIsTouchDevice(touchQuery.matches);
        const handleTouchChange = (event: MediaQueryListEvent) => {
            setIsTouchDevice(event.matches);
        };
        touchQuery.addEventListener('change', handleTouchChange);

        return () => {
            motionQuery.removeEventListener('change', handleMotionChange);
            touchQuery.removeEventListener('change', handleTouchChange);
        };
    }, []);

    const isPopOutActive =
        webglSupported &&
        (isTouchDevice ? isTouch3DActive : isHovered || isDragging);

    useEffect(() => {
        if (isPopOutActive && !hasActivated3D) {
            setHasActivated3D(true);
        }
    }, [isPopOutActive, hasActivated3D]);

    useEffect(() => {
        const handleGlobalPointerUp = () => {
            if (isDraggingRef.current) {
                isDraggingRef.current = false;
                setIsDragging(false);
            }
        };

        window.addEventListener('pointerup', handleGlobalPointerUp);
        window.addEventListener('pointercancel', handleGlobalPointerUp);
        return () => {
            window.removeEventListener('pointerup', handleGlobalPointerUp);
            window.removeEventListener('pointercancel', handleGlobalPointerUp);
        };
    }, []);

    const handleMouseEnter = useCallback(() => {
        if (isTouchDevice) return;
        setIsHovered(true);
    }, [isTouchDevice]);

    const handleMouseLeave = useCallback(() => {
        if (isTouchDevice) return;
        setIsHovered(false);
    }, [isTouchDevice]);

    const handleOrbitStart = useCallback(() => {
        isDraggingRef.current = true;
        setIsDragging(true);
    }, []);

    const handleOrbitEnd = useCallback(() => {
        isDraggingRef.current = false;
        setIsDragging(false);
    }, []);

    return (
        <div className="relative flex h-[380px] w-full items-center justify-center overflow-visible sm:h-[440px] lg:h-[500px]">
            <div
                onMouseEnter={handleMouseEnter}
                onMouseLeave={handleMouseLeave}
                onClick={
                    isTouchDevice && webglSupported && !isTouch3DActive
                        ? () => setIsTouch3DActive(true)
                        : undefined
                }
                className="relative aspect-[1219/1290] h-full max-h-full w-auto max-w-full overflow-visible"
            >
                {/* Base Layer: Original Transparent Studio Packaging Photo */}
                <img
                    src="/images/lumeri-coffee-packaging.png"
                    alt="LUMÉRI Coffee House Blend Packaging"
                    className={`pointer-events-none h-full w-full object-contain drop-shadow-[0_20px_28px_rgba(43,27,22,0.14)] transition-opacity duration-500 select-none ${
                        isPopOutActive ? 'opacity-30' : 'opacity-100'
                    }`}
                    draggable={false}
                />

                {/* Top Layer: 3D Pop-Out Model using the original photo texture on its front surface */}
                {webglSupported && hasActivated3D && (
                    <CanvasErrorBoundary fallback={<StaticPackagingFallback />}>
                        <div
                            className={`absolute inset-0 origin-center transition-all ${
                                reducedMotion ? 'duration-150' : 'duration-500'
                            } ease-[cubic-bezier(0.22,1,0.36,1)] ${
                                isPopOutActive
                                    ? 'pointer-events-auto -translate-y-6 scale-[1.16] opacity-100 drop-shadow-[0_28px_40px_rgba(43,27,22,0.22)]'
                                    : 'pointer-events-none translate-y-2 scale-[0.92] opacity-0'
                            }`}
                        >
                            <Canvas
                                shadows
                                dpr={[1, 2]}
                                frameloop={isPopOutActive ? 'always' : 'demand'}
                                gl={{
                                    antialias: true,
                                    alpha: true,
                                    toneMapping: THREE.NoToneMapping,
                                }}
                                camera={{ position: [0, 0.02, 5.65], fov: 34 }}
                                className="touch-none cursor-grab active:cursor-grabbing"
                            >
                                {/* Balanced neutral-warm studio light preserving original photo colors */}
                                <ambientLight intensity={1.08} color="#FFFFFF" />
                                <directionalLight
                                    position={[3.0, 4.5, 5.0]}
                                    intensity={0.42}
                                    color="#FFFDF9"
                                    castShadow
                                    shadow-mapSize={[1024, 1024]}
                                />
                                <directionalLight
                                    position={[-3.5, 1.5, 2.5]}
                                    intensity={0.22}
                                    color="#F8F1E7"
                                />

                                <SceneRig reducedMotion={reducedMotion} />

                                <ContactShadows
                                    position={[0, -1.08, 0]}
                                    opacity={0.3}
                                    scale={4.5}
                                    blur={2.5}
                                    far={2.8}
                                    color="#32190E"
                                />

                                <OrbitControls
                                    enableZoom={false}
                                    enablePan={false}
                                    enableDamping
                                    dampingFactor={0.05}
                                    minPolarAngle={Math.PI / 3.4}
                                    maxPolarAngle={Math.PI / 1.75}
                                    onStart={handleOrbitStart}
                                    onEnd={handleOrbitEnd}
                                />
                            </Canvas>
                        </div>
                    </CanvasErrorBoundary>
                )}
            </div>

            {webglSupported && (
                <div className="pointer-events-none absolute right-0 -bottom-2 left-0 z-10 flex justify-center">
                    {isTouchDevice ? (
                        <button
                            type="button"
                            onClick={() => setIsTouch3DActive((prev) => !prev)}
                            className="pointer-events-auto rounded-full bg-pure-white/95 px-4 py-1.5 text-[11px] font-medium tracking-wide text-espresso ring-1 ring-black/[0.08] shadow-sm backdrop-blur-sm transition-colors hover:bg-neutral-50"
                        >
                            {isTouch3DActive ? 'Exit 3D View' : 'Tap for 3D Pop-Out'}
                        </button>
                    ) : (
                        <span className="rounded-full bg-pure-white/90 px-3.5 py-1 text-[11px] font-medium tracking-wide text-muted-foreground ring-1 ring-black/[0.06] shadow-xs backdrop-blur-sm">
                            {isPopOutActive
                                ? 'Drag to rotate 360°'
                                : 'Hover for 3D view'}
                        </span>
                    )}
                </div>
            )}
        </div>
    );
}
