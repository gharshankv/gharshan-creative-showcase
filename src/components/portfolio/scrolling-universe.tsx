import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import { CatmullRomCurve3, Group, TubeGeometry, Vector3 } from "three";

const SECTION_IDS = ["home", "services", "skills", "work", "journey", "contact"];
const DEFAULT_ANCHORS = [0, 0.2, 0.4, 0.6, 0.8, 1];
const WORLD_LENGTH = 48;
const STAR_COUNT = 260;

type MutableValue<T> = { current: T };

type ScenePalette = {
  cyan: string;
  violet: string;
  blue: string;
  silver: string;
  star: string;
};

type SceneRefs = {
  progress: MutableValue<number>;
  anchors: MutableValue<number[]>;
  reducedMotion: MutableValue<boolean>;
  stage: MutableValue<HTMLDivElement | null>;
};

function oklchToRgb(value: string): string | null {
  const match = value.match(/^oklch\(\s*([\d.]+)(%?)\s+([\d.]+)\s+(-?[\d.]+)(?:deg)?\s*\)$/i);
  if (!match) return null;

  const lightnessValue = Number(match[1]);
  const lightness = match[2] === "%" ? lightnessValue / 100 : lightnessValue;
  const chroma = Number(match[3]);
  const hue = (Number(match[4]) * Math.PI) / 180;
  const a = chroma * Math.cos(hue);
  const b = chroma * Math.sin(hue);
  const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const linear = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
  const srgb = linear.map((channel) => {
    const clamped = Math.min(1, Math.max(0, channel));
    const encoded = clamped <= 0.0031308 ? clamped * 12.92 : 1.055 * clamped ** (1 / 2.4) - 0.055;
    return Math.round(encoded * 255);
  });

  return `rgb(${srgb[0]}, ${srgb[1]}, ${srgb[2]})`;
}

function readPalette(style: CSSStyleDeclaration): ScenePalette {
  const token = (name: string, fallback: string) => {
    const value = style.getPropertyValue(name).trim();
    return oklchToRgb(value) ?? (value || fallback);
  };

  return {
    cyan: token("--universe-cyan", "#62d9ff"),
    violet: token("--universe-violet", "#9b8cff"),
    blue: token("--universe-blue", "#667dff"),
    silver: token("--universe-silver", "#c7d7e8"),
    star: token("--universe-star", "#e5f4ff"),
  };
}

function makeStarPositions(): Float32Array {
  const positions = new Float32Array(STAR_COUNT * 3);
  for (let index = 0; index < STAR_COUNT; index += 1) {
    const seedA = Math.sin((index + 1) * 127.1) * 43758.5453;
    const seedB = Math.sin((index + 1) * 269.5) * 24634.6345;
    const seedC = Math.sin((index + 1) * 183.3) * 56445.2341;
    const x = seedA - Math.floor(seedA);
    const y = seedB - Math.floor(seedB);
    const z = seedC - Math.floor(seedC);
    positions[index * 3] = (x - 0.5) * 30;
    positions[index * 3 + 1] = (y - 0.5) * 20;
    positions[index * 3 + 2] = 18 - z * 82;
  }
  return positions;
}

function SceneLandmark({
  index,
  palette,
  anchors,
  reducedMotion,
}: {
  index: number;
  palette: ScenePalette;
  anchors: MutableValue<number[]>;
  reducedMotion: MutableValue<boolean>;
}) {
  const groupRef = useRef<Group | null>(null);
  const primaryColor = index % 2 === 0 ? palette.cyan : palette.violet;
  const secondaryColor = index % 2 === 0 ? palette.blue : palette.silver;
  const side = index % 2 === 0 ? -1 : 1;
  const verticalOffset = Math.sin(index * 1.8) * 2.1;
  const satelliteCount = 3 + (index % 3);
  const viewportWidth = useThree((state) => state.size.width);
  const viewportHeight = useThree((state) => state.size.height);

  useFrame(({ clock, camera }) => {
    const group = groupRef.current;
    if (!group) return;

    const fraction = anchors.current[index] ?? DEFAULT_ANCHORS[index] ?? 0;
    const landmarkZ = 11 - fraction * WORLD_LENGTH - 26;
    const depth = camera.position.z - landmarkZ;
    group.visible = viewportWidth >= 640 && depth > 12 && depth < 60;
    if (!group.visible) return;

    const routeX = Math.sin(fraction * Math.PI * 2) * 0.35;
    const halfViewWidth = depth * Math.tan((54 * Math.PI) / 360) * (viewportWidth / viewportHeight);
    const edgeOffset = halfViewWidth - 0.45;
    group.position.set(
      camera.position.x + side * edgeOffset + routeX * 0.12,
      1.1 + verticalOffset,
      landmarkZ,
    );

    if (!reducedMotion.current) {
      const time = clock.getElapsedTime();
      group.rotation.y = Math.sin(time * 0.18 + index) * 0.12;
      group.rotation.z = Math.sin(time * 0.12 + index) * 0.04;
    }
  });

  return (
    <group ref={groupRef}>
      <mesh>
        <icosahedronGeometry args={[0.38 + (index % 2) * 0.05, 1]} />
        <meshStandardMaterial
          color={primaryColor}
          emissive={primaryColor}
          emissiveIntensity={0.1}
          metalness={0.18}
          roughness={0.48}
          transparent
          opacity={0.62}
          depthWrite={false}
        />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0.18 * index, 0]}>
        <torusGeometry args={[0.68, 0.012, 6, 80]} />
        <meshBasicMaterial color={secondaryColor} transparent opacity={0.38} />
      </mesh>
      <mesh rotation={[0.5 + index * 0.18, Math.PI / 3, 0.2]}>
        <torusGeometry args={[0.54, 0.01, 5, 64]} />
        <meshBasicMaterial color={primaryColor} transparent opacity={0.28} />
      </mesh>
      {Array.from({ length: satelliteCount }, (_, satelliteIndex) => {
        const angle = (satelliteIndex / satelliteCount) * Math.PI * 2;
        return (
          <mesh
            key={satelliteIndex}
            position={[Math.cos(angle) * 0.88, Math.sin(angle) * 0.42, Math.sin(angle) * 0.32]}
            scale={0.045 + (satelliteIndex % 2) * 0.015}
          >
            <octahedronGeometry args={[1, 0]} />
            <meshBasicMaterial color={satelliteIndex % 2 === 0 ? primaryColor : secondaryColor} />
          </mesh>
        );
      })}
    </group>
  );
}

function UniverseScene({ palette, refs }: { palette: ScenePalette; refs: SceneRefs }) {
  const starPositions = useMemo(makeStarPositions, []);
  const pathGeometry = useMemo(() => {
    const points = Array.from({ length: 10 }, (_, index) => {
      const progress = index / 9;
      return new Vector3(
        13.5 + Math.sin(progress * Math.PI * 2) * 0.45,
        3.2 + Math.sin(progress * Math.PI * 3) * 0.18,
        12 - progress * (WORLD_LENGTH + 2) - 26,
      );
    });
    return new TubeGeometry(new CatmullRomCurve3(points), 96, 0.007, 5, false);
  }, []);

  useFrame(({ camera }) => {
    const progress = refs.progress.current;
    const targetX = Math.sin(progress * Math.PI * 2) * 0.6;
    const targetY = 1.15 + Math.sin(progress * Math.PI * 3) * 0.12;
    const targetZ = 11 - progress * WORLD_LENGTH;

    camera.position.set(targetX, targetY, targetZ);
    camera.lookAt(targetX * 0.65, targetY - 0.1, targetZ - 8);

    const stage = refs.stage.current;
    if (stage && stage.dataset["sceneReady"] !== "1") stage.dataset["sceneReady"] = "1";
  });

  return (
    <>
      <ambientLight intensity={0.9} />
      <pointLight position={[0, 4, 6]} intensity={8} color={palette.cyan} distance={55} />
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[starPositions, 3]} />
        </bufferGeometry>
        <pointsMaterial color={palette.star} size={0.045} sizeAttenuation transparent opacity={0.72} />
      </points>
      <mesh geometry={pathGeometry}>
        <meshBasicMaterial color={palette.blue} transparent opacity={0.62} />
      </mesh>
      {SECTION_IDS.map((sectionId, index) => (
        <SceneLandmark
          key={sectionId}
          index={index}
          palette={palette}
          anchors={refs.anchors}
          reducedMotion={refs.reducedMotion}
        />
      ))}
    </>
  );
}

export function ScrollingUniverse() {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const progressRef = useRef(0);
  const anchorsRef = useRef([...DEFAULT_ANCHORS]);
  const reducedMotionRef = useRef(false);
  const [palette, setPalette] = useState<ScenePalette | null>(null);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    setPalette(readPalette(getComputedStyle(stage)));

    const updateScrollState = () => {
      const documentHeight = Math.max(document.documentElement.scrollHeight, document.body.scrollHeight);
      const maxScroll = Math.max(1, documentHeight - window.innerHeight);
      progressRef.current = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      anchorsRef.current = SECTION_IDS.map((sectionId, index) => {
        const section = document.getElementById(sectionId);
        if (!section) return DEFAULT_ANCHORS[index] ?? 0;
        const sectionTop = section.getBoundingClientRect().top + window.scrollY;
        return Math.min(1, Math.max(0, sectionTop / maxScroll));
      });
    };

    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateMotionPreference = () => {
      reducedMotionRef.current = motionPreference.matches;
    };
    updateMotionPreference();
    updateScrollState();

    window.addEventListener("scroll", updateScrollState, { passive: true });
    window.addEventListener("resize", updateScrollState);
    motionPreference.addEventListener("change", updateMotionPreference);
    const resizeObserver = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(updateScrollState);
    resizeObserver?.observe(document.body);

    return () => {
      window.removeEventListener("scroll", updateScrollState);
      window.removeEventListener("resize", updateScrollState);
      motionPreference.removeEventListener("change", updateMotionPreference);
      resizeObserver?.disconnect();
    };
  }, []);

  const refs: SceneRefs = {
    progress: progressRef,
    anchors: anchorsRef,
    reducedMotion: reducedMotionRef,
    stage: stageRef,
  };

  return (
    <div
      ref={stageRef}
      className="portfolio-universe-stage pointer-events-none fixed inset-0 z-0 overflow-hidden"
      aria-hidden="true"
    >
      {palette ? (
        <Canvas
          dpr={[1, 1.4]}
          camera={{ position: [0, 1.15, 11], fov: 54, near: 0.1, far: 100 }}
          gl={{ alpha: true, antialias: false, powerPreference: "low-power" }}
          fallback={<div className="absolute inset-0" />}
        >
          <UniverseScene palette={palette} refs={refs} />
        </Canvas>
      ) : null}
    </div>
  );
}