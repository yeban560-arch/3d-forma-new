import { useMemo } from 'react';
import type { ProjectConfig } from '@/types';
import { GlassRailing, GlassWall } from '../VillaArchitecture';
import { InstancedItems, type InstanceItem } from '../instancing';
import type { VillaMaterials } from '../materials';
import { OutdoorSet, SimpleGarage, SolarPanelsLocal, TurnkeyLocal } from './sharedExterior';

const b = (x: number, y: number, z: number, sx: number, sy: number, sz: number): InstanceItem => ({
  position: [x, y, z],
  scale: [sx, sy, sz],
});

/**
 * VISTA 03 — 240 м², 2 этажа, 5 спален.
 * Три ступенчатых объёма: основной павильон первого уровня, смещённый боковой
 * одноэтажный гостевой объём и второй этаж, выступающий на широкую террасу кровли.
 */
export function VistaModel({ m, config }: { m: VillaMaterials; config: ProjectConfig }) {
  const concrete = useMemo(
    () => [
      // Цоколи и фундаментные плиты основного и бокового объёмов.
      b(1.5, 0.2, 0.4, 12.4, 0.4, 8.8), // основной дом: x[-4.5, 7.5], z[-4.0, 4.8]
      b(-7.5, 0.2, 1.15, 6.4, 0.4, 5.6), // гостевое крыло: x[-10.5, -4.5], z[-1.5, 3.8]
      b(1.5, 3.32, 0.4, 12.6, 0.26, 9.4), // плита крыши 1 уровня = пол верхней террасы (верх y=3.45)
      b(-7.5, 2.82, 1.15, 6.4, 0.24, 5.7), // крыша гостевого крыла (ниже — третья отметка!)
      // Парапеты верхней крыши.
      b(-0.55, 6.54, 0.5, 8.3, 0.28, 0.2),
      b(-0.55, 6.54, -4.4, 8.3, 0.28, 0.2),
      b(-4.6, 6.54, -1.95, 0.2, 0.28, 5.1),
      b(3.5, 6.54, -1.95, 0.2, 0.28, 5.1),
    ],
    [],
  );

  const mainSlab = useMemo(() => b(-0.55, 6.28, -1.95, 8.3, 0.25, 5.0), []);

  const cladding = useMemo(
    () => [
      // Боковые и задние стены первого уровня.
      b(7.35, 1.8, 0.4, 0.3, 2.8, 8.8), // правая стена
      b(1.5, 1.8, -3.85, 12.0, 2.8, 0.3), // задняя стена
      // Стены гостевого одноэтажного крыла (низкая отметка y=2.7).
      b(-10.35, 1.575, 1.15, 0.3, 2.35, 5.3),
      b(-7.5, 1.575, 3.65, 6.0, 2.35, 0.3),
      b(-7.5, 1.575, -1.35, 6.0, 2.35, 0.3),
      // Объём второго этажа (y от 3.45 до 6.15): боковые и задняя стены.
      b(-4.15, 4.8, -1.9, 0.3, 2.7, 4.2),
      b(3.05, 4.8, -1.9, 0.3, 2.7, 4.2),
      b(-0.55, 4.8, -3.85, 7.5, 2.7, 0.3),
    ],
    [],
  );

  const louvers = useMemo(() => {
    const items: InstanceItem[] = [];
    for (let i = 0; i < 15; i += 1) {
      items.push(b(7.56, 1.8, -3.65 + i * 0.14, 0.11, 2.65, 0.04));
    }
    return items;
  }, []);

  const guestWindows = useMemo(() => {
    const frames: InstanceItem[] = [];
    const glass: InstanceItem[] = [];
    for (const x of [-9.05, -6.2]) {
      frames.push(b(x, 1.65, 3.82, 1.45, 1.45, 0.08));
      glass.push(b(x, 1.65, 3.88, 1.28, 1.28, 0.03));
    }
    return { frames, glass };
  }, []);

  const interior = useMemo(() => {
    const wood = [
      // Первый уровень: кухня и остров.
      b(-0.8, 0.85, -2.8, 4.4, 0.9, 0.85),
      b(-0.5, 0.85, -1.2, 2.2, 0.9, 0.9),
      // Две спальни второго уровня: кровати.
      b(-2.2, 3.68, -2.1, 1.9, 0.44, 2.1),
      b(1.1, 3.68, -2.1, 1.85, 0.44, 2.1),
    ];
    const fabric = [
      // Матрасы верхних спален и диван внизу.
      b(-2.2, 3.98, -2.05, 1.8, 0.2, 1.95),
      b(1.1, 3.98, -2.05, 1.75, 0.2, 1.95),
      b(-1.6, 0.66, 1.4, 2.6, 0.4, 0.95),
      b(-1.6, 1.0, 1.05, 2.6, 0.5, 0.2),
    ];
    const glow = [
      b(1.5, 3.14, 1.0, 8.6, 0.04, 0.1),
      b(-0.55, 6.05, -1.5, 5.2, 0.04, 0.08),
    ];
    return { wood, fabric, glow };
  }, []);

  // Наружная открытая лестница с террасы земли на верхний уровень (y=3.45).
  const stairs = useMemo(() => {
    const treads: InstanceItem[] = [];
    const rail: InstanceItem[] = [];
    for (let i = 0; i < 12; i += 1) {
      treads.push(b(6.68, 0.15 + i * 0.275, 9.35 - i * 0.37, 1.38, 0.18, 0.4));
    }
    for (const i of [0, 4, 8, 11]) {
      const y = 0.15 + i * 0.275;
      const z = 9.35 - i * 0.37;
      rail.push(b(7.38, y + 0.55, z, 0.05, 1.1, 0.05));
    }
    return { treads, rail };
  }, []);

  const roofTerraceDeck = useMemo(() => [b(1.35, 3.465, 2.5, 12.0, 0.03, 4.4)], []);
  const led = useMemo(() => [b(1.5, 3.17, 5.08, 12.0, 0.03, 0.04), b(-7.5, 2.68, 4.0, 5.8, 0.03, 0.04)], []);

  return (
    <group>
      <InstancedItems items={concrete} material={m.concreteLight} />
      <mesh position={[-0.55, 6.41, -1.95]} material={m.roofGravel}>
        <boxGeometry args={[7.7, 0.02, 4.5]} />
      </mesh>
      <InstancedItems items={[mainSlab]} material={m.concreteLight} />
      <InstancedItems items={cladding} material={m.cladding} />
      <InstancedItems items={louvers} material={m.louverWood} />
      <InstancedItems items={guestWindows.frames} material={m.frame} />
      <InstancedItems items={guestWindows.glass} material={m.glass} />

      {/* Интерьерный пол и интерьер */}
      <mesh position={[1.5, 0.415, 0.4]} material={m.interiorFloor}>
        <boxGeometry args={[11.8, 0.04, 8.2]} />
      </mesh>
      <mesh position={[-7.5, 0.415, 1.15]} material={m.interiorFloor}>
        <boxGeometry args={[5.6, 0.04, 5.0]} />
      </mesh>
      <mesh position={[-0.55, 3.465, -1.95]} material={m.interiorFloor}>
        <boxGeometry args={[7.2, 0.03, 3.9]} />
      </mesh>

      <InstancedItems items={interior.wood} material={m.soffitWood} />
      <InstancedItems items={interior.fabric} material={m.fabric} />
      <InstancedItems items={interior.glow} material={m.interiorGlow} />

      {/* Большая панорама первого этажа и стеклянный фасад второго этажа */}
      <GlassWall axis="x" start={-4.2} end={7.2} at={4.8} bottom={0.4} top={3.2} panels={8} m={m} />
      <GlassWall axis="z" start={-0.4} end={4.5} at={7.46} bottom={0.4} top={3.2} panels={4} m={m} />
      <GlassWall axis="x" start={-4.0} end={2.9} at={0.2} bottom={3.45} top={6.1} panels={5} m={m} />

      {/* Видовая открытая терраса на крыше 1 уровня с ограждениями */}
      <InstancedItems items={roofTerraceDeck} material={m.deckWood} />
      <GlassRailing axis="x" start={-4.55} end={5.85} at={4.96} floorY={3.45} m={m} />
      <GlassRailing axis="z" start={0.25} end={4.9} at={-4.65} floorY={3.45} m={m} />

      {/* Наружная лестница на верхнюю террасу */}
      <InstancedItems items={stairs.treads} material={m.concreteLight} />
      <InstancedItems items={stairs.rail} material={m.metalDark} />

      {/* Опции */}
      {config.terrace && (
        <group position={[-0.8, 0, 7.2]}>
          <OutdoorSet m={m} width={7.6} depth={3.4} />
        </group>
      )}
      {config.garage && (
        <group position={[-14.6, 0, 0]}>
          <SimpleGarage m={m} lighting={config.lighting} />
        </group>
      )}
      {config.solar && (
        <group position={[-0.55, 6.45, -1.9]} scale={[0.82, 1, 0.85]}>
          <SolarPanelsLocal m={m} />
        </group>
      )}
      {config.turnkey && (
        <group position={[3.5, 0.44, 1.2]}>
          <TurnkeyLocal m={m} />
        </group>
      )}
      {config.lighting && <InstancedItems items={led} material={m.emissiveStrip} />}
    </group>
  );
}
