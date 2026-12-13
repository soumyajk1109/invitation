import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";
import { clamp } from "../wedding.config";
import { locate } from "../timeline";
import { templeGround } from "./layout";

type Progress = { current: number };

const STONE = "#6d6560";
const SKY = "#c5d5e6";

export function TempleScene({ progress, weights }: { progress: Progress; weights: number[] }) {
  const cameraTarget = useMemo(() => new THREE.Vector3(), []);
  const lookTarget = useMemo(() => new THREE.Vector3(), []);
  const frieze = useFriezeTexture();

  useFrame(({ camera }) => {
    const place = locate(progress.current, weights);
    const index = place.index;
    const local = place.local;
    const narrow = (camera as THREE.PerspectiveCamera).aspect < 0.85;
    const desired = cameraTarget;
    const look = lookTarget;

    if (index <= 0) {
      desired.set(0, narrow ? 2.5 : 2.15, narrow ? 20.5 : 18.2);
      look.set(0, 3.15, 3.2);
    } else if (index === 1) {
      desired.set(0, narrow ? 1.72 : 1.48, narrow ? 15.8 : 14.4);
      look.set(0, 1.15, 9.4);
    } else if (index === 2) {
      const near = smooth(local);
      desired.set(0, THREE.MathUtils.lerp(1.5, 2.15, near), THREE.MathUtils.lerp(14.4, 14.8, near));
      look.set(0, THREE.MathUtils.lerp(1.15, 0.55, near), THREE.MathUtils.lerp(9.4, 10.7, near));
    } else if (index === 3) {
      const z = THREE.MathUtils.lerp(10.8, -6.2, local);
      const follow = narrow ? 6.6 : 4.5;
      desired.set(narrow ? 0.35 : 0.85, templeGround(z) + (narrow ? 1.85 : 1.65), z + follow);
      look.set(0, templeGround(z) + 1.15, z + 0.2);
    } else {
      desired.set(0, 1.72, -0.35);
      look.set(0, 1.15, -5.6);
    }

    camera.position.copy(desired);
    camera.lookAt(look);
  });

  return (
    <>
      <color attach="background" args={[SKY]} />
      <fog attach="fog" args={[SKY, 18, 42]} />
      <ambientLight intensity={0.55} />
      <hemisphereLight args={["#e7eef6", "#8d847c", 0.7]} />
      <directionalLight position={[6, 14, 10]} intensity={1.25} color="#fff4e2" />
      <pointLight position={[0, 2.6, -2]} intensity={18} distance={16} color="#fff1dc" />
      <directionalLight position={[-4, 6, -6]} intensity={0.35} color="#d5e4f2" />
      <Courtyard />
      <Facade />
      <Hall frieze={frieze} />
    </>
  );
}

function Courtyard() {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 12]}>
      <planeGeometry args={[28, 22]} />
      <meshStandardMaterial color="#c9beb2" roughness={0.95} />
    </mesh>
  );
}

function Facade() {
  const texture = useTexture("/temple/belur-front.jpg");
  const mesh = useRef<THREE.Mesh>(null);
  texture.colorSpace = THREE.SRGBColorSpace;

  useFrame(({ camera }) => {
    const material = mesh.current?.material as THREE.MeshBasicMaterial | undefined;
    if (!material) return;
    material.opacity = clamp((camera.position.z - 3.6) / 1.8);
    material.depthWrite = material.opacity > 0.9;
  });

  return (
    <mesh ref={mesh} position={[0, 1.72, 3.2]}>
      <planeGeometry args={[16.3, 9]} />
      <meshBasicMaterial map={texture} transparent toneMapped={false} />
    </mesh>
  );
}

function Hall({ frieze }: { frieze: THREE.Texture | null }) {
  const stone = useMemo(
    () => new THREE.MeshStandardMaterial({ color: STONE, map: frieze ?? undefined, roughness: 0.84 }),
    [frieze],
  );
  const dark = useMemo(() => new THREE.MeshStandardMaterial({ color: "#8d847c", roughness: 0.92 }), []);
  const positions = useMemo(() => {
    const list: [number, number, number][] = [];
    for (let z = 1.4; z >= -9.2; z -= 2.25) {
      list.push([-2.15, 0.46, z], [2.15, 0.46, z]);
    }
    return list;
  }, []);

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.46, -4]} material={dark}>
        <planeGeometry args={[8.4, 12]} />
      </mesh>
      <mesh position={[0, 3.55, -4]} material={stone}>
        <boxGeometry args={[8.2, 0.22, 12]} />
      </mesh>
      <mesh position={[0, 1.9, -10.1]} material={stone}>
        <boxGeometry args={[8.2, 3.2, 0.28]} />
      </mesh>
      {[-3.7, 3.7].map((x) => (
        <JaliWall key={x} x={x} />
      ))}
      {positions.map((position) => (
        <LathePillar key={position.join(",")} position={position} />
      ))}
    </group>
  );
}

function LathePillar({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.18, 0]}>
        <boxGeometry args={[0.46, 0.36, 0.46]} />
        <meshStandardMaterial color="#514c48" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.85, 0]}>
        <cylinderGeometry args={[0.16, 0.2, 0.95, 16]} />
        <meshStandardMaterial color="#7b746e" roughness={0.62} />
      </mesh>
      <mesh position={[0, 1.45, 0]}>
        <sphereGeometry args={[0.26, 18, 14]} />
        <meshStandardMaterial color="#6a635d" roughness={0.55} />
      </mesh>
      <mesh position={[0, 2.05, 0]}>
        <cylinderGeometry args={[0.13, 0.2, 0.7, 14]} />
        <meshStandardMaterial color="#8a837c" roughness={0.6} />
      </mesh>
      <mesh position={[0, 2.55, 0]}>
        <cylinderGeometry args={[0.34, 0.16, 0.42, 14]} />
        <meshStandardMaterial color="#5e5854" roughness={0.7} />
      </mesh>
    </group>
  );
}

function JaliWall({ x }: { x: number }) {
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 128;
    canvas.height = 256;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    ctx.fillStyle = "#4e4844";
    ctx.fillRect(0, 0, 128, 256);
    ctx.fillStyle = "#d7e6f4";
    for (let y = 10; y < 250; y += 16) {
      for (let px = 8; px < 120; px += 16) {
        ctx.beginPath();
        ctx.arc(px, y, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    map.wrapS = THREE.RepeatWrapping;
    map.wrapT = THREE.RepeatWrapping;
    map.repeat.set(1, 2);
    return map;
  }, []);

  return (
    <mesh position={[x, 1.9, -4]} rotation={[0, x > 0 ? -Math.PI / 2 : Math.PI / 2, 0]}>
      <planeGeometry args={[11, 3.1]} />
      <meshBasicMaterial map={texture ?? undefined} toneMapped={false} />
    </mesh>
  );
}

function useFriezeTexture() {
  return useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 128;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    ctx.fillStyle = "#6e675f";
    ctx.fillRect(0, 0, 256, 128);
    for (let i = 0; i < 8; i += 1) {
      ctx.strokeStyle = "rgba(40, 34, 30, 0.45)";
      ctx.strokeRect(4 + i * 32, 18, 26, 36);
      ctx.beginPath();
      ctx.moveTo(8 + i * 32, 70);
      ctx.lineTo(17 + i * 32, 96);
      ctx.lineTo(26 + i * 32, 70);
      ctx.stroke();
    }
    ctx.fillStyle = "rgba(90, 80, 72, 0.55)";
    for (let y = 0; y < 128; y += 18) ctx.fillRect(0, y, 256, 3);
    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(4, 1);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }, []);
}

function smooth(value: number) {
  const t = clamp(value);
  return t * t * (3 - 2 * t);
}
