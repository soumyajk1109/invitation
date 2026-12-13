import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";
import { clamp } from "../wedding.config";
import { locate, walkAmount } from "../timeline";
import { templeGround } from "./layout";

type Progress = { current: number };

const ART = {
  kavya: "/art/kavya-stand.png?v=2",
  mayur: "/art/mayur-stand.png?v=2",
  join: "/art/couple-join.png?v=2",
  walkA: "/art/couple-walk-a.png?v=2",
  walkB: "/art/couple-walk-b.png?v=2",
  finale: "/art/couple-finale.png?v=2",
  namaste: "/art/couple-namaste.png?v=1",
};

function smooth(value: number) {
  const t = clamp(value);
  return t * t * (3 - 2 * t);
}

function makeCutout(map: THREE.Texture) {
  map.colorSpace = THREE.SRGBColorSpace;
  const material = new THREE.MeshBasicMaterial({
    map,
    transparent: true,
    alphaTest: 0.12,
    depthWrite: false,
    toneMapped: false,
    side: THREE.DoubleSide,
  });
  return material;
}

export function Couple({ progress, weights }: { progress: Progress; weights: number[] }) {
  const maps = useTexture(ART);
  const materials = useMemo(
    () => ({
      kavya: makeCutout(maps.kavya),
      mayur: makeCutout(maps.mayur),
      join: makeCutout(maps.join),
      walkA: makeCutout(maps.walkA),
      walkB: makeCutout(maps.walkB),
      finale: makeCutout(maps.finale),
      namaste: makeCutout(maps.namaste),
    }),
    [maps],
  );

  const kavya = useRef<THREE.Group>(null);
  const mayur = useRef<THREE.Group>(null);
  const paired = useRef<THREE.Group>(null);
  const shadowL = useRef<THREE.Mesh>(null);
  const shadowR = useRef<THREE.Mesh>(null);

  useFrame(({ camera }) => {
    const narrow = (camera as THREE.PerspectiveCamera).aspect < 0.85;
    const spread = narrow ? 0.62 : 1.02;
    const k = kavya.current;
    const m = mayur.current;
    const p = paired.current;
    const sl = shadowL.current;
    const sr = shadowR.current;
    if (!k || !m || !p || !sl || !sr) return;

    const place = locate(progress.current, weights);
    const index = place.index;
    const local = place.local;

    const showSeparate = index === 1 || (index === 2 && local < 0.72);
    k.visible = showSeparate;
    m.visible = showSeparate;
    p.visible = index === 2 ? local >= 0.34 : index >= 3;
    sl.visible = index >= 1;
    sr.visible = index >= 1;

    const placeShadow = (mesh: THREE.Mesh, x: number, z: number, lift: number) => {
      mesh.position.set(x, 0.025, z);
      const closeness = 1 - clamp(lift / 1.7);
      const size = 0.34 + closeness * 0.7;
      mesh.scale.set(size, size, 1);
      (mesh.material as THREE.MeshBasicMaterial).opacity = 0.08 + closeness * 0.22;
    };

    materials.kavya.opacity = 1;
    materials.mayur.opacity = 1;

    if (index <= 0) {
      k.visible = false;
      m.visible = false;
      p.visible = false;
      sl.visible = false;
      sr.visible = false;
    }

    if (index === 1) {
      const tk = smooth(clamp(local / 0.62));
      const tm = smooth(clamp((local - 0.1) / 0.62));
      const yk = (1 - tk) * 0.42;
      const ym = (1 - tm) * 0.42;
      k.position.set(THREE.MathUtils.lerp(-spread - 0.35, -spread, tk), yk, 9.35);
      m.position.set(THREE.MathUtils.lerp(spread + 0.35, spread, tm), ym, 9.35);
      k.scale.setScalar(narrow ? 0.84 : 1);
      m.scale.setScalar(narrow ? 0.84 : 1);
      k.rotation.y = 0.08;
      m.rotation.y = -0.08;
      materials.kavya.opacity = tk;
      materials.mayur.opacity = tm;
      placeShadow(sl, k.position.x, 9.35, yk);
      placeShadow(sr, m.position.x, 9.35, ym);
    }

    if (index === 2) {
      const approach = smooth(clamp(local / 0.5));
      const xk = THREE.MathUtils.lerp(-spread, narrow ? -0.42 : -0.58, approach);
      const xm = THREE.MathUtils.lerp(spread, narrow ? 0.42 : 0.58, approach);
      const zStand = THREE.MathUtils.lerp(9.35, 10.85, approach);
      k.position.set(xk, 0, zStand);
      m.position.set(xm, 0, zStand);
      k.rotation.y = THREE.MathUtils.lerp(0.08, 0.45, approach);
      m.rotation.y = THREE.MathUtils.lerp(-0.08, -0.45, approach);
      const joined = smooth(clamp((local - 0.32) / 0.2));
      materials.kavya.opacity = 1 - joined;
      materials.mayur.opacity = 1 - joined;
      p.position.set(0, 0, zStand);
      p.rotation.y = 0;
      p.scale.setScalar(narrow ? 0.78 : 1);
      materials.join.opacity = joined;
      materials.walkA.opacity = 0;
      materials.walkB.opacity = 0;
      materials.finale.opacity = 0;
      materials.namaste.opacity = 0;
      placeShadow(sl, 0, zStand, 0);
      sl.scale.x = 1.55;
      sr.visible = joined < 0.45;
      if (sr.visible) placeShadow(sr, xm, zStand, 0);
    }

    if (index === 3) {
      const u = walkAmount(progress.current, weights);
      const z = THREE.MathUtils.lerp(10.85, -6.2, u);
      const y = templeGround(z);
      p.position.set(0, y, z);
      p.rotation.y = 0.18;
      p.scale.setScalar(narrow ? 0.7 : 0.86);
      const stride = Math.floor(u * 14);
      materials.join.opacity = u < 0.04 ? 1 : 0;
      materials.walkA.opacity = u < 0.04 ? 0 : stride % 2 === 0 ? 1 : 0;
      materials.walkB.opacity = u < 0.04 ? 0 : stride % 2 === 1 ? 1 : 0;
      materials.finale.opacity = 0;
      materials.namaste.opacity = 0;
      placeShadow(sl, 0, z, 0);
      sl.position.y = y + 0.03;
      sl.scale.x = 1.7;
      sr.visible = false;
      k.visible = false;
      m.visible = false;
    }

    if (index >= 4) {
      const y = templeGround(-5.6);
      p.position.set(0, y, -5.6);
      p.rotation.y = 0;
      p.scale.setScalar(narrow ? 0.78 : 0.92);
      materials.join.opacity = 0;
      materials.walkA.opacity = 0;
      materials.walkB.opacity = 0;
      materials.finale.opacity = 0;
      materials.namaste.opacity = 1;
      placeShadow(sl, 0, -5.6, 0);
      sl.position.y = y + 0.03;
      sl.scale.x = 1.8;
      sr.visible = false;
      k.visible = false;
      m.visible = false;
    }
  });

  return (
    <group>
      <group ref={kavya}>
        <Sprite material={materials.kavya} width={1.05} />
      </group>
      <group ref={mayur}>
        <Sprite material={materials.mayur} width={1.08} />
      </group>
      <group ref={paired}>
        <Sprite material={materials.join} width={2.48} />
        <Sprite material={materials.walkA} width={2.36} />
        <Sprite material={materials.walkB} width={2.36} />
        <Sprite material={materials.finale} width={2.48} />
        <Sprite material={materials.namaste} width={2.35} />
      </group>
      <mesh ref={shadowL} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <circleGeometry args={[0.46, 24]} />
        <meshBasicMaterial color="#6d5642" transparent opacity={0.26} depthWrite={false} />
      </mesh>
      <mesh ref={shadowR} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <circleGeometry args={[0.46, 24]} />
        <meshBasicMaterial color="#6d5642" transparent opacity={0.26} depthWrite={false} />
      </mesh>
    </group>
  );
}

function Sprite({ material, width }: { material: THREE.Material; width: number }) {
  const height = 2.2;
  return <mesh position={[0, height / 2, 0]} material={material} renderOrder={2}><planeGeometry args={[width, height]} /></mesh>;
}
