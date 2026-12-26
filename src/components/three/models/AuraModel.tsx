import { useMemo } from 'react';
import type { ProjectConfig } from '@/types';
import { GlassWall } from '../VillaArchitecture';
import { InstancedItems, type InstanceItem } from '../instancing';
import type { VillaMaterials } from '../materials';
import { usePrismGeometry } from './prism';
import { OutdoorSet, SimpleGarage, SolarPanelsLocal, TurnkeyLocal } from './sharedExterior';

const b = (x: number, y: number, z: number, sx: number, sy: number, sz: number): InstanceItem => ({
  position: [x, y, z],
  scale: [sx, sy, sz],
});

/**
 * AURA 04 — 95 м², один этаж, 2 спальни и кабинет.
 * Г-образный дом вокруг приватного внутреннего двора с встречными односкатными крышами
 * и панорамными порталами во внутренний сад. Двор открыт в сторону +X и +Z — прямо к камере.
 */
export function AuraModel({ m, config }: { m: VillaMaterials; config: ProjectConfig }) {
  const walls = useMemo(() => {
    const cladding = [
      // Крыло А (задний объём): x ∈ [-7.0, 5.5], z ∈ [-4.6, -0.3]
      b(-0.75, 1.9, -4.45, 12.5, 3.0, 0.3), // внешняя глухая стена к улице
      // Крыло В (левый объём спален): x ∈ [-7.0, -2.6], z ∈ [-0.3, 7.8]
      b(-6.85, 1.6, 3.75, 0.3, 2.4, 8.1), // внешняя боковая стена
    ];
    const concrete = [
      // Платформы фундамента под два крыла.
      b(-0.75, 0.2, -2.45, 12.9, 0.4, 4.7),
      b(-4.8, 0.2, 3.75, 4.8, 0.4, 8.4),
    ];
    // Мощение внутреннего двора — постоянная планировка дома.
    const patio = [b(1.45, 0.04, 3.85, 8.0, 0.08, 8.0)];

    return { cladding, concrete, patio };
  }, []);

  // Трапециевидные торцевые стены под наклонные крыши (без треугольных щелей сверху).
  const rightEndWingA = usePrismGeometry(
    [
      [-4.6, 0.4],
      [-0.22, 0.4],
      [-0.22, 3.34],
      [-4.6, 4.78],
    ],
    5.25,
    5.55,
    'x',
  );
  const leftBackEndWingB = usePrismGeometry(
    [
      [-7.0, 0.4],
      [-2.6, 0.4],
      [-2.6, 3.32],
      [-7.0, 4.74],
    ],
    7.58,
    7.86,
    'z',
  );

  // Боковые окна в торце крыла А для жизни на торце.
  const sideWin = useMemo(
    () => ({
      frames: [b(5.6, 1.9, -2.3, 0.08, 1.8, 2.2)],
      glass: [b(5.66, 1.9, -2.3, 0.03, 1.64, 2.04)],
    }),
    [],
  );

  // Два ската с встречным наклоном («бабочка» вокруг сада двора).
  const wingARoof = useMemo(() => {
    // От (z = -4.9, y = 4.9) к карнизу двора (z = 0.45, y = 3.15)
    const dz = 0.45 - -4.9;
    const dy = 3.15 - 4.9;
    return {
      len: Math.hypot(dz, dy),
      angle: Math.atan2(-dy, dz),
      midY: (4.9 + 3.15) / 2,
      midZ: (-4.9 + 0.45) / 2,
    };
  }, []);

  const wingBRoof = useMemo(() => {
    // От внешнего левого края (x = -7.45, y = 4.9) вниз к двору (x = -2.15, y = 3.15)
    const dx = -2.15 - -7.45;
    const dy = 3.15 - 4.9;
    return {
      len: Math.hypot(dx, dy),
      angle: Math.atan2(dy, dx), // отрицательный угол вокруг Z: скат идёт вниз вдоль +X
      midX: (-7.45 + -2.15) / 2,
      midY: (4.9 + 3.15) / 2,
    };
  }, []);

  // Интерьер за порталами во двор: кухня-гостиная в крыле А и спальни в крыле В.
  const interior = useMemo(() => {
    const wood = [
      b(-0.5, 0.85, -3.5, 4.2, 0.9, 0.85),
      b(-4.8, 0.65, 2.2, 2.1, 0.4, 1.9),
      b(-4.8, 0.65, 5.5, 2.1, 0.4, 1.9),
    ];
    const fabric = [
      b(-4.8, 0.94, 2.25, 1.95, 0.2, 1.76),
      b(-4.8, 0.94, 5.55, 1.95, 0.2, 1.76),
      b(2.2, 0.66, -2.1, 2.2, 0.4, 0.9),
      b(2.2, 1.0, -2.45, 2.2, 0.5, 0.2),
    ];
    const glow = [
      b(1.2, 3.2, -2.2, 7.4, 0.04, 0.1),
      b(-4.7, 2.95, 3.8, 0.1, 0.04, 6.6),
    ];
    return { wood, fabric, glow };
  }, []);

  const led = useMemo(() => [b(1.4, 3.13, 0.42, 11.8, 0.03, 0.04)], []);

  return (
    <group>
      <InstancedItems items={walls.concrete} material={m.concreteDark} />
      <InstancedItems items={walls.patio} material={m.paver} />
      <InstancedItems items={walls.cladding} material={m.cladding} />

      {/* Тёплые деревянные полы крыльев */}
      <mesh position={[-0.75, 0.415, -2.45]} material={m.interiorFloor}>
        <boxGeometry args={[12.1, 0.04, 4.1]} />
      </mesh>
      <mesh position={[-4.8, 0.415, 3.75]} material={m.interiorFloor}>
        <boxGeometry args={[4.0, 0.04, 7.7]} />
      </mesh>

      {/* Панорамные порталы, смотрящие ВНУТРЬ двора */}
      <GlassWall axis="x" start={-2.5} end={5.35} at={-0.28} bottom={0.4} top={3.12} panels={6} m={m} />
      <GlassWall axis="z" start={0.0} end={7.55} at={-2.56} bottom={0.4} top={3.12} panels={6} m={m} />

      {/* Торцевые трапециевидные стены под скаты */}
      <mesh geometry={rightEndWingA} material={m.cladding} />
      <mesh geometry={leftBackEndWingB} material={m.cladding} />

      {/* Боковое окно на внешней грани */}
      <InstancedItems items={sideWin.frames} material={m.frame} />
      <InstancedItems items={sideWin.glass} material={m.glass} />

      {/* Интерьер */}
      <InstancedItems items={interior.wood} material={m.soffitWood} />
      <InstancedItems items={interior.fabric} material={m.fabric} />
      <InstancedItems items={interior.glow} material={m.interiorGlow} />

      {/* Крыло А: односкатная крыша с наклоном во двор */}
      <group position={[-0.75, wingARoof.midY, wingARoof.midZ]} rotation={[wingARoof.angle, 0, 0]}>
        <mesh material={m.concreteLight}>
          <boxGeometry args={[13.3, 0.22, wingARoof.len + 0.1]} />
        </mesh>
        <mesh position={[0, -0.13, 0]} material={m.soffitWood}>
          <boxGeometry args={[13.0, 0.03, wingARoof.len]} />
        </mesh>
        {config.solar && (
          <group position={[0.4, 0.16, -0.1]}>
            <SolarPanelsLocal m={m} />
          </group>
        )}
      </group>

      {/* Крыло В: встречный скат крыши с левого верхнего края вниз к двору */}
      <group position={[wingBRoof.midX, wingBRoof.midY, 3.9]} rotation={[0, 0, wingBRoof.angle]}>
        <mesh material={m.concreteLight}>
          <boxGeometry args={[wingBRoof.len + 0.1, 0.22, 8.8]} />
        </mesh>
        <mesh position={[0, -0.13, 0]} material={m.soffitWood}>
          <boxGeometry args={[wingBRoof.len, 0.03, 8.6]} />
        </mesh>
      </group>

      {/* Дерево во внутреннем дворе при включённом ландшафте */}
      {config.landscape && (
        <group position={[4.6, 0, 6.6]}>
          <mesh position={[0, 1.1, 0]} material={m.trunk}>
            <cylinderGeometry args={[0.09, 0.13, 2.2, 7]} />
          </mesh>
          <InstancedItems
            shape="foliage"
            material={m.foliage}
            items={[
              { position: [0, 2.7, 0], scale: [2.5, 2.3, 2.5], color: '#6f8f52' },
              { position: [0.6, 2.25, 0.3], scale: [1.7, 1.6, 1.7], color: '#89a867' },
            ]}
          />
        </group>
      )}

      {/* Терраса внутри двора */}
      {config.terrace && (
        <group position={[0.4, 0.08, 4.4]}>
          <OutdoorSet m={m} width={5.0} depth={3.8} />
        </group>
      )}
      {config.garage && (
        <group position={[-12.5, 0, 0]}>
          <SimpleGarage m={m} lighting={config.lighting} />
        </group>
      )}
      {config.turnkey && (
        <group position={[0.6, 0.44, -2.2]}>
          <TurnkeyLocal m={m} />
        </group>
      )}
      {config.lighting && <InstancedItems items={led} material={m.emissiveStrip} />}
    </group>
  );
}
