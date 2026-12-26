import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { ProjectConfig, TimeOfDay } from '@/types';
import { InstancedItems, type InstanceItem } from './instancing';
import type { VillaMaterials } from './materials';
import { getTexture } from './textures';

const b = (
  x: number,
  y: number,
  z: number,
  sx: number,
  sy: number,
  sz: number,
): InstanceItem => ({ position: [x, y, z], scale: [sx, sy, sz] });

function seededRandom(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/**
 * Газон с реальным отверстием 10,6 × 3,6 м под чашу бассейна.
 * Когда бассейн отключён, отверстие закрывается газонной панелью.
 */
function GroundSurfaces({
  m,
  poolOn,
  mode,
}: {
  m: VillaMaterials;
  poolOn: boolean;
  mode: 'island' | 'landscape';
}) {
  const data = useMemo(() => {
    if (mode === 'island') {
      // Участок 40 × 36 м: x[-20,20], z[-14.5,21.5]. Вырез под воду бассейна: x[-1.2,9.4], z[10.6,14.2].
      const lawnFrame = [
        b(0, -0.55, -1.95, 40, 1.1, 25.1),
        b(0, -0.55, 17.85, 40, 1.1, 7.3),
        b(-10.6, -0.55, 12.4, 18.8, 1.1, 3.6),
        b(14.7, -0.55, 12.4, 10.6, 1.1, 3.6),
      ];
      const plinthFrame = [
        b(0, -1.32, -1.95, 40.6, 0.42, 25.7),
        b(0, -1.32, 17.85, 40.6, 0.42, 7.9),
        b(-10.6, -1.32, 12.4, 19.4, 0.42, 3.62),
        b(14.7, -1.32, 12.4, 11.2, 0.42, 3.62),
      ];
      return { lawnFrame, plinthFrame };
    }

    return {
      lawnFrame: [
        b(0, -0.3, -34.7, 160, 0.6, 90.6),
        b(0, -0.3, 47.1, 160, 0.6, 65.8),
        b(-40.6, -0.3, 12.4, 78.8, 0.6, 3.6),
        b(44.7, -0.3, 12.4, 70.6, 0.6, 3.6),
      ],
      plinthFrame: [] as InstanceItem[],
    };
  }, [mode]);

  return (
    <group>
      {mode === 'landscape' && (
        <mesh position={[0, -1.62, 0]} rotation={[-Math.PI / 2, 0, 0]} material={m.lawn}>
          <planeGeometry args={[460, 460]} />
        </mesh>
      )}
      {mode === 'island' && (
        <>
          <InstancedItems items={data.plinthFrame} material={m.concreteDark} />
          <mesh position={[0, -1.76, 3.5]} rotation={[-Math.PI / 2, 0, 0]} material={m.shadow}>
            <planeGeometry args={[62, 56]} />
          </mesh>
        </>
      )}
      <InstancedItems items={data.lawnFrame} material={m.lawn} />
      {!poolOn && (
        <mesh position={[4.1, -0.025, 12.4]} material={m.lawn}>
          <boxGeometry args={[10.7, 0.05, 3.7]} />
        </mesh>
      )}
    </group>
  );
}

function Pool({ m, timeOfDay, active }: { m: VillaMaterials; timeOfDay: TimeOfDay; active: boolean }) {
  const invalidate = useThree((s) => s.invalidate);
  const rippleUntil = useRef(performance.now() + 4200);
  const lastTs = useRef(performance.now());

  useEffect(() => {
    rippleUntil.current = performance.now() + 5200;
    invalidate();
  }, [timeOfDay, active, invalidate]);

  useFrame(() => {
    if (!active) return;
    const now = performance.now();
    if (now > rippleUntil.current) return;
    const dt = Math.min(0.1, (now - lastTs.current) / 1000);
    lastTs.current = now;
    const waterTexture = getTexture('water');
    waterTexture.offset.x = (waterTexture.offset.x + dt * 0.055) % 1;
    waterTexture.offset.y = (waterTexture.offset.y + dt * 0.032) % 1;
    invalidate();
  });

  const shell = useMemo(
    () => ({
      coping: [
        b(0, 0.1, -2.01, 11.44, 0.24, 0.42),
        b(0, 0.1, 2.01, 11.44, 0.24, 0.42),
        b(-5.51, 0.1, 0, 0.42, 0.24, 3.6),
        b(5.51, 0.1, 0, 0.42, 0.24, 3.6),
      ],
      tile: [
        b(0, -1.04, 0, 10.72, 0.1, 3.72),
        b(0, -0.42, -1.77, 10.62, 1.2, 0.06),
        b(0, -0.42, 1.77, 10.62, 1.2, 0.06),
        b(-5.27, -0.42, 0, 0.06, 1.2, 3.6),
        b(5.27, -0.42, 0, 0.06, 1.2, 3.6),
        // Широкая пляжная ступень в мелком конце
        b(-4.78, -0.72, 0, 0.86, 0.52, 2.4),
      ],
      glow: [
        b(0, -0.32, -1.73, 9.6, 0.05, 0.04),
        b(0, -0.32, 1.73, 9.6, 0.05, 0.04),
      ],
    }),
    [],
  );

  return (
    <group position={[4.1, 0, 12.4]}>
      <InstancedItems items={shell.coping} material={m.coping} />
      <InstancedItems items={shell.tile} material={m.tileDark} />
      <InstancedItems items={shell.glow} material={m.poolGlow} />

      {/* Тонкий щелевой перелив вдоль дальнего бортика */}
      <mesh position={[0, 0.225, 2.05]} material={m.metalDark}>
        <boxGeometry args={[11.1, 0.012, 0.03]} />
      </mesh>

      {/* Водная поверхность: рябь движется после действий пользователя, в покое сцена отдыхает */}
      <mesh
        position={[0, 0.11, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        material={m.water}
        onPointerOver={() => {
          rippleUntil.current = performance.now() + 3800;
          lastTs.current = performance.now();
          invalidate();
        }}
      >
        <planeGeometry args={[10.62, 3.62, 24, 10]} />
      </mesh>
    </group>
  );
}

function Landscape({ m, compact, projectId }: { m: VillaMaterials; compact: boolean; projectId: string }) {
  const data = useMemo(() => {
    const random = seededRandom(202604);
    const trunks: InstanceItem[] = [];
    const crowns: InstanceItem[] = [];
    const shadows: InstanceItem[] = [];

    const islandTreeSpots: Array<[number, number, number]> = [
      [-12.0, -12.5, 0.76],
      [-4.5, -12.6, 0.75],
      [3.5, -12.4, 0.78],
      [12.0, -12.3, 0.76],
      [-18.9, 5.2, 0.76],
      [-18.7, 15.2, 0.74],
      [18.6, -8.0, 0.8],
      [18.8, 1.5, 0.72],
    ];

    const treeSpots: Array<[number, number, number]> = compact
      ? islandTreeSpots
      : [
          [-17.5, -8.5, 1.05],
          [-20.5, -0.5, 1.18],
          [-18, 7.2, 0.95],
          [-14.5, -13.2, 1.2],
          [-6.5, -12.5, 1.0],
          [2.2, -13.2, 1.15],
          [10.2, -11.6, 1.05],
          [15.5, -6.2, 1.18],
          [17.2, 1.4, 0.96],
          [18.5, -13.5, 1.22],
          [-23.5, -10.5, 1.2],
          [-23, 7.5, 1.08],
          [6.5, -18.2, 1.25],
          [-10.5, -17.5, 1.1],
          [22, -8.5, 1.18],
          [-25, 15.5, 1.1],
          [24, -18, 1.3],
        ];

    const greens = ['#68705f', '#788367', '#5a654f', '#858d72', '#6d775d'];

    for (const [x, z, s] of treeSpots) {
      const trunkH = 3.1 * s + random() * 0.7;
      trunks.push(b(x, trunkH / 2, z, 0.34 * s, trunkH, 0.34 * s));
      shadows.push(b(x + 0.7, 0.012, z - 0.4, 6.2 * s, 0.01, 5.6 * s));

      const clusters: Array<[number, number, number, number]> = [
        [0, trunkH + 1.05 * s, 0, 4.1],
        [-1.05, trunkH + 0.35 * s, 0.65, 3.2],
        [0.95, trunkH + 0.62 * s, -0.55, 3.35],
        [0.2, trunkH + 2.05 * s, 0.35, 2.75],
      ];
      clusters.forEach(([ox, oy, oz, size], idx) => {
        crowns.push({
          position: [x + ox * s, oy, z + oz * s],
          scale: [size * s, size * s * 0.88, size * s],
          rotation: [random() * 0.6, random() * Math.PI, random() * 0.5],
          color: greens[(idx + Math.floor(random() * greens.length)) % greens.length],
        });
      });
    }

    // Дальний лесной контур на горизонте нужен только полноэкранному ландшафту.
    if (!compact) {
      for (let i = 0; i < 46; i += 1) {
        const angle = (i / 46) * Math.PI * 2;
        const radius = 54 + random() * 12;
        const x = Math.cos(angle) * radius;
        const z = Math.sin(angle) * radius;
        const s = 1.2 + random() * 0.8;
        trunks.push(b(x, 2.2, z, 0.6, 4.4, 0.6));
        crowns.push({
          position: [x, 5.4, z],
          scale: [5.8 * s, 6.6 * s, 5.8 * s],
          rotation: [0, random() * Math.PI, 0],
          color: greens[i % greens.length],
        });
      }
    }

    // Кустарники вдоль стен и садовой кромки (не перекрывают главный фасад и дорожки).
    const shrubs: InstanceItem[] = [];
    const shrubPalette = ['#667058', '#7b8669', '#59644d', '#8d9578'];
    const addShrub = (x: number, z: number, size: number) => {
      shrubs.push({
        position: [x, size * 0.36, z],
        scale: [size * 1.25, size * 0.88, size * 1.1],
        rotation: [0, random() * Math.PI, 0],
        color: shrubPalette[Math.floor(random() * shrubPalette.length)],
      });
    };

    const backShrubZ = projectId === 'monolith-01' ? -6.1 : -8.3;
    for (let x = -6.0; x <= 6.2; x += 1.25) addShrub(x + (random() - 0.5) * 0.2, backShrubZ, 0.95 + random() * 0.2);
    // Правая линия кустов между крылом дома / лестницей (до x=7.4) и палубой купели (от x=10.1).
    for (let z = -3.0; z <= 8.2; z += 1.35) addShrub(9.35 + (random() - 0.5) * 0.16, z, 0.76 + random() * 0.18);
    if (projectId === 'monolith-01') {
      for (let z = 4.6; z <= 8.8; z += 1.4) addShrub(-14.9, z, 0.75 + random() * 0.25);
    } else {
      // За задней стеной гаража (z = -3.3), не пересекая его проезд.
      for (let x = -18.2; x <= -12.5; x += 1.4) addShrub(x, -6.8, 0.78 + random() * 0.2);
    }
    for (let x = 10.6; x <= 17.5; x += 1.4) addShrub(x, -2.4 - random() * 1.2, 1.05 + random() * 0.4);
    for (let x = -16; x <= -13.5; x += 1.2) addShrub(x, 4.8 + random() * 2, 1.0 + random() * 0.3);

    // Подстриженная архитектурная живая изгородь вдоль задней границы участка.
    const hedge: InstanceItem[] = [];
    for (let x = compact ? -18 : -20; x <= 18; x += 1.5) {
      hedge.push({
        position: [x, 0.68, -10.2],
        scale: [1.56, 1.36 + (random() - 0.5) * 0.06, 1.25],
        color: x % 3 === 0 ? '#5f6b53' : '#68745a',
      });
    }

    // Декоративные камни группами с мульчированием и травой.
    const rocks: InstanceItem[] = [];
    const rockColors = ['#a9a499', '#bab4a8', '#938f86', '#c4bfb4'];
    const rockSpots: Array<[number, number]> = [
      [-14.5, 5.2],
      [-15.6, 6.1],
      [11.6, 0.4],
      [12.5, 1.1],
      [10.8, -4.5],
      [14.6, 6.8],
      [-8.5, -6.2],
    ];
    rockSpots.forEach(([rx, rz], groupIndex) => {
      for (let i = 0; i < 4; i += 1) {
        const s = 0.55 + random() * 0.85;
        rocks.push({
          position: [rx + (random() - 0.5) * 2.2, s * 0.22, rz + (random() - 0.5) * 2],
          scale: [s * 1.4, s * 0.68, s],
          rotation: [random() * 0.4, random() * Math.PI, random() * 0.3],
          color: rockColors[(i + groupIndex) % rockColors.length],
        });
      }
    });

    return { trunks, crowns, shadows, shrubs, hedge, rocks };
  }, [compact, projectId]);

  const gardenPath = useMemo(() => {
    const stones: InstanceItem[] = [];
    for (let i = 0; i < 11; i += 1) {
      stones.push({
        position: [15.85 + Math.sin(i * 0.42) * 0.5, 0.025, 2.4 + i * 1.34],
        scale: [1.05, 0.07, 0.78],
        rotation: [0, Math.sin(i) * 0.08, 0],
      });
    }
    return stones;
  }, []);

  const flowers = useMemo(() => {
    const pots: InstanceItem[] = [];
    const blooms: InstanceItem[] = [];
    const palette = ['#ff4f6d', '#ffbe1f', '#b94df0', '#ff7433', '#ff6ea8'];
    let idx = 0;
    for (const x of [-7.95, -2.65]) {
      for (const z of [10.8, 12.0, 13.2, 14.4, 15.6]) {
        pots.push(b(x, 0.2, z, 0.46, 0.4, 0.46));
        for (let j = 0; j < 4; j += 1) {
          const angle = (j / 4) * Math.PI * 2 + idx * 0.5;
          blooms.push({
            position: [
              x + Math.cos(angle) * 0.13,
              0.52 + (j % 2) * 0.1,
              z + Math.sin(angle) * 0.13,
            ],
            scale: [0.22, 0.2, 0.22],
            color: palette[(idx + j) % palette.length],
          });
        }
        idx += 1;
      }
    }
    return { pots, blooms };
  }, []);

  return (
    <group>
      <InstancedItems items={data.shadows} material={m.shadow} />
      <InstancedItems items={data.trunks} material={m.trunk} shape="cylinder" />
      <InstancedItems items={data.crowns} material={m.foliage} shape="foliage" />
      <InstancedItems items={data.shrubs} material={m.foliage} shape="foliage" />
      <InstancedItems items={data.hedge} material={m.foliage} shape="box" />
      <InstancedItems items={data.rocks} material={m.rock} shape="rock" />
      <InstancedItems items={gardenPath} material={m.paver} />
      <InstancedItems items={flowers.pots} material={m.soffitWood} shape="cylinder" />
      <InstancedItems items={flowers.blooms} material={m.foliage} shape="foliage" />
    </group>
  );
}

/** Опция «Купель с подогревом» — кедровая бочка с металлическими обручами и паром. */
function HotTubZone({ m, active }: { m: VillaMaterials; active: boolean }) {
  const steamRefs = useRef<Array<THREE.Mesh | null>>([null, null, null]);
  const until = useRef(performance.now() + 7000);
  const invalidate = useThree((s) => s.invalidate);

  useEffect(() => {
    until.current = performance.now() + 7000;
    invalidate();
  }, [invalidate]);

  useFrame(() => {
    const now = performance.now();
    if (!active || now > until.current) return;
    const t = now / 1000;
    steamRefs.current.forEach((mesh, i) => {
      if (!mesh) return;
      const phase = (t * 0.32 + i * 0.33) % 1;
      mesh.position.y = 1.25 + phase * 1.6;
      const s = 0.45 + phase * 0.85;
      mesh.scale.set(s, s, s);
    });
    invalidate();
  });

  return (
    <group
      onPointerOver={() => {
        until.current = performance.now() + 4500;
        invalidate();
      }}
    >
      {/* Деревянная палуба под купелью на правом газоне */}
      <mesh position={[12.2, 0.08, 4.8]} material={m.deckWood}>
        <boxGeometry args={[4.2, 0.14, 4.2]} />
      </mesh>
      {/* Кедровые доски чаши */}
      <mesh position={[12.2, 0.68, 4.8]} material={m.soffitWood}>
        <cylinderGeometry args={[1.2, 1.14, 1.06, 28]} />
      </mesh>
      {/* Металлические обручи */}
      {[0.32, 0.98].map((y) => (
        <mesh key={y} position={[12.2, y, 4.8]} rotation={[Math.PI / 2, 0, 0]} material={m.metalDark}>
          <torusGeometry args={[1.2, 0.032, 8, 32]} />
        </mesh>
      ))}
      {/* Блестящая тёплая вода */}
      <mesh position={[12.2, 1.17, 4.8]} material={m.water}>
        <cylinderGeometry args={[1.12, 1.12, 0.05, 28]} />
      </mesh>
      {/* Ступеньки */}
      <mesh position={[12.2, 0.29, 6.08]} material={m.soffitWood}>
        <boxGeometry args={[0.95, 0.3, 0.52]} />
      </mesh>
      <mesh position={[12.2, 0.21, 6.5]} material={m.soffitWood}>
        <boxGeometry args={[0.95, 0.14, 0.35]} />
      </mesh>
      {/* Лёгкий пар над водой */}
      {[0, 1, 2].map((i) => (
        <mesh
          key={i}
          ref={(el) => {
            steamRefs.current[i] = el;
          }}
          position={[12.2 + (i - 1) * 0.3, 1.4 + i * 0.3, 4.8 - i * 0.2]}
          material={m.steam}
        >
          <icosahedronGeometry args={[0.55, 1]} />
        </mesh>
      ))}
    </group>
  );
}

export function SiteEnvironment({
  m,
  config,
  timeOfDay,
  active,
  mode,
  projectId = 'monolith-01',
}: {
  m: VillaMaterials;
  config: ProjectConfig;
  timeOfDay: TimeOfDay;
  active: boolean;
  mode: 'island' | 'landscape';
  projectId?: string;
}) {
  return (
    <group>
      <GroundSurfaces m={m} poolOn={config.pool} mode={mode} />
      {config.pool && <Pool m={m} timeOfDay={timeOfDay} active={active} />}
      {config.landscape && <Landscape m={m} compact={mode === 'island'} projectId={projectId} />}
      {config.hotTub && <HotTubZone m={m} active={active} />}
    </group>
  );
}
