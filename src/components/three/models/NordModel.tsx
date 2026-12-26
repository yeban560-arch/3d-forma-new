import { useMemo } from 'react';
import type { ProjectConfig } from '@/types';
import { GlassWall } from '../VillaArchitecture';
import { InstancedItems, type InstanceItem } from '../instancing';
import type { VillaMaterials } from '../materials';
import { useGableGlassGeometry, usePrismGeometry } from './prism';
import { OutdoorSet, SimpleGarage, SolarPanelsLocal, TurnkeyLocal } from './sharedExterior';

const b = (x: number, y: number, z: number, sx: number, sy: number, sz: number): InstanceItem => ({
  position: [x, y, z],
  scale: [sx, sy, sz],
});

/**
 * NORD 02 — 120 м², один этаж, 3 спальни.
 * Северный барн с высокой асимметричной двускатной крышей, витражным фронтоном
 * на гостиную и крытой ламельной верандой вдоль западного крыла.
 */
export function NordModel({ m, config }: { m: VillaMaterials; config: ProjectConfig }) {
  // Дом: x ∈ [-9.5, 4.5], z ∈ [-4.4, 3.2], высота стен до y = 3.2.
  const walls = useMemo(() => {
    const concrete = [
      b(-2.5, 0.2, -0.6, 14.6, 0.4, 8.2), // цоколь
    ];
    const cladding = [
      b(-2.5, 1.8, -4.25, 14.0, 2.8, 0.3), // тыльная стена
      b(-9.35, 1.8, -0.6, 0.3, 2.8, 7.6), // левая стена спален
      b(-6.55, 1.8, 3.05, 5.9, 2.8, 0.3), // спальное крыло на фронте
    ];
    // Спальные окна на деревянном фасаде (затемнённые глубокие проёмы с рамами).
    const windowFrames: InstanceItem[] = [];
    const windowGlass: InstanceItem[] = [];
    for (const wx of [-8.3, -4.85]) {
      windowFrames.push(b(wx, 1.9, 3.22, 1.35, 1.55, 0.08));
      windowGlass.push(b(wx, 1.9, 3.28, 1.18, 1.38, 0.03));
    }
    // Портальная дверь на фронте спального крыла.
    const door = [b(-6.6, 1.62, 3.24, 1.05, 2.4, 0.09)];
    const metal = [
      b(-7.15, 1.62, 3.25, 0.06, 2.46, 0.1),
      b(-6.05, 1.62, 3.25, 0.06, 2.46, 0.1),
      b(-6.6, 2.85, 3.25, 1.16, 0.06, 0.1),
    ];
    // Вертикальный брус — ламели вдоль спального фасада.
    const louvers: InstanceItem[] = [];
    for (let x = -9.35; x <= -3.75; x += 0.28) {
      // Пропускаем дверной проём
      if (x > -7.25 && x < -5.95) continue;
      louvers.push(b(x, 1.82, 3.25, 0.05, 2.74, 0.06));
    }
    return { concrete, cladding, windowFrames, windowGlass, door, metal, louvers };
  }, []);

  // Фронтонное стекло на грани x = 4.62 (видна с главного ракурса камеры +X, +Z).
  const gableGlassGeo = useGableGlassGeometry(4.62, [
    [-3.95, 0.45],
    [2.95, 0.45],
    [2.95, 3.12],
    [-0.6, 6.4],
    [-3.95, 2.85],
  ]);
  const leftGableGeo = usePrismGeometry(
    [
      [-4.4, 0.4],
      [3.2, 0.4],
      [3.2, 3.1],
      [-0.6, 6.62],
      [-4.4, 2.85],
    ],
    -9.65,
    -9.3,
    'x',
  );

  const gableMullions = useMemo(() => {
    const items: InstanceItem[] = [];
    for (const z of [-3.92, -2.75, -1.65, 0.45, 1.7, 2.88]) {
      const topY =
        z >= -0.6
          ? 6.4 + ((z + 0.6) / (2.95 + 0.6)) * (3.12 - 6.4)
          : 2.85 + ((z + 3.95) / (-0.6 + 3.95)) * (6.4 - 2.85);
      const h = Math.max(0.4, topY - 0.45);
      items.push(b(4.66, 0.45 + h / 2, z, 0.075, h, 0.075));
    }
    // Боковые направляющие и нижний ригель.
    items.push(b(4.66, 1.77, 2.98, 0.08, 2.66, 0.08));
    items.push(b(4.66, 1.65, -3.98, 0.08, 2.42, 0.08));
    items.push(b(4.66, 0.47, -0.5, 0.08, 0.08, 6.95));
    return items;
  }, []);

  // Геометрия двух скатов крыши: конёк в z = -0.6 (y = 6.8).
  const roof = useMemo(() => {
    const southAngle = Math.atan2(6.8 - 3.05, 3.85 - -0.6);
    const northAngle = Math.atan2(6.8 - 2.85, -5.05 - -0.6); // симметричная коробка, длина корректна
    const southLen = Math.hypot(3.85 - -0.6, 6.8 - 3.05);
    const northLen = Math.hypot(-5.05 - -0.6, 6.8 - 2.85);
    const ribs: InstanceItem[] = [];
    for (let x = -7.6; x <= 7.6; x += 0.48) {
      ribs.push(b(x, 0.135, 0, 0.035, 0.04, southLen));
    }
    return { southAngle, northAngle, southLen, northLen, ribs };
  }, []);

  // Веранда вдоль западной части фасада: ламельный навес и деревянная палуба.
  const veranda = useMemo(() => {
    const posts: InstanceItem[] = [];
    for (const x of [-9.2, -4.6]) {
      posts.push(b(x, 1.55, 5.75, 0.12, 2.7, 0.12));
    }
    const rafters: InstanceItem[] = [];
    for (let i = 0; i < 20; i += 1) {
      rafters.push(b(-9.3 + i * 0.25, 2.98, 4.55, 0.07, 0.11, 2.85));
    }
    return {
      deck: [b(-6.9, 0.1, 4.55, 5.0, 0.2, 2.7)],
      posts,
      beams: [b(-6.9, 2.92, 5.8, 4.8, 0.14, 0.12), b(-6.9, 2.92, 3.3, 4.8, 0.14, 0.12)],
      rafters,
    };
  }, []);

  // Интерьер: перегородка спального крыла, кухня, диван, кровати.
  const interior = useMemo(() => {
    const walls = [
      b(-3.75, 1.8, -0.6, 0.2, 2.8, 7.3), // перегородка между спальнями и гостиной
      b(-6.5, 1.8, -0.6, 5.4, 2.8, 0.18), // поперечная стена спален
    ];
    const wood = [
      b(0.4, 0.85, -3.65, 5.6, 0.88, 0.85), // кухня вдоль задней стены
      b(-7.3, 0.65, -2.5, 1.8, 0.4, 2.1), // кровать 1
      b(-7.3, 0.65, 1.4, 1.8, 0.4, 2.1), // кровать 2
      b(-5.0, 0.65, -2.5, 1.6, 0.4, 2.1), // кровать 3
    ];
    const fabric = [
      b(-7.3, 0.94, -2.4, 1.72, 0.2, 1.95),
      b(-7.3, 0.94, 1.5, 1.72, 0.2, 1.95),
      b(-5.0, 0.94, -2.4, 1.52, 0.2, 1.95),
      b(1.4, 0.65, -0.8, 2.5, 0.42, 0.95),
      b(1.4, 1.02, -1.18, 2.5, 0.55, 0.22),
    ];
    const glow = [
      b(0.6, 3.1, -0.2, 4.8, 0.04, 0.12), // тёплая подшивка потолка
      b(0.4, 1.32, -3.2, 4.5, 0.04, 0.06),
    ];
    return { walls, wood, fabric, glow };
  }, []);

  const ledStrip = useMemo(() => [b(-2.5, 2.99, 3.86, 14.0, 0.03, 0.04)], []);

  return (
    <group>
      <InstancedItems items={walls.concrete} material={m.concreteDark} />
      <InstancedItems items={walls.cladding} material={m.cladding} />
      <InstancedItems items={walls.windowFrames} material={m.frame} />
      <InstancedItems items={walls.windowGlass} material={m.glass} />
      <InstancedItems items={walls.door} material={m.door} />
      <InstancedItems items={walls.metal} material={m.metalDark} />
      <InstancedItems items={walls.louvers} material={m.louverWood} />

      {/* Внутренний пол */}
      <mesh position={[-2.5, 0.415, -0.6]} material={m.interiorFloor}>
        <boxGeometry args={[13.6, 0.04, 7.5]} />
      </mesh>

      {/* Интерьер */}
      <InstancedItems items={interior.walls} material={m.interiorWall} />
      <InstancedItems items={interior.wood} material={m.soffitWood} />
      <InstancedItems items={interior.fabric} material={m.fabric} />
      <InstancedItems items={interior.glow} material={m.interiorGlow} />

      {/* Панорама гостиной вдоль террасы и боковой витраж спальни */}
      <GlassWall axis="x" start={-3.6} end={4.4} at={3.2} bottom={0.4} top={3.2} panels={5} m={m} />
      <GlassWall axis="z" start={-1.4} end={3.1} at={4.46} bottom={0.4} top={3.2} panels={3} m={m} />

      {/* Витражный фронтон гостиной до конька на грани +X */}
      <mesh geometry={gableGlassGeo} material={m.glass} />
      <InstancedItems items={gableMullions} material={m.frame} />


      {/* Глухой левый фронтон из дерева */}
      <mesh geometry={leftGableGeo} material={m.cladding} />

      {/* Двускатная крыша с фальцем и деревянной подшивкой свесов */}
      <group position={[-2.5, (6.8 + 3.05) / 2, (-0.6 + 3.85) / 2]} rotation={[roof.southAngle, 0, 0]}>
        <mesh material={m.metalDark}>
          <boxGeometry args={[15.6, 0.24, roof.southLen + 0.2]} />
        </mesh>
        <mesh position={[0, -0.135, 0]} material={m.soffitWood}>
          <boxGeometry args={[15.3, 0.03, roof.southLen]} />
        </mesh>
        <InstancedItems items={roof.ribs} material={m.solarFrame} />
        {config.solar && (
          <group position={[-1.0, 0.18, -0.1]}>
            <SolarPanelsLocal m={m} />
          </group>
        )}
      </group>
      <group position={[-2.5, (6.8 + 2.85) / 2, (-0.6 + -5.05) / 2]} rotation={[roof.northAngle, 0, 0]}>
        <mesh material={m.metalDark}>
          <boxGeometry args={[15.6, 0.24, roof.northLen + 0.2]} />
        </mesh>
      </group>
      {/* Коньковая планка */}
      <mesh position={[-2.5, 6.84, -0.6]} material={m.metalDark}>
        <boxGeometry args={[15.8, 0.12, 0.22]} />
      </mesh>

      {/* Печная труба в цвет ската */}
      <mesh position={[-5.5, 6.95, -0.4]} material={m.metalDark}>
        <boxGeometry args={[0.45, 1.2, 0.45]} />
      </mesh>

      {/* Крытая ламельная веранда — постоянная архитектура дома */}
      <InstancedItems items={veranda.deck} material={m.deckWood} />
      <InstancedItems items={veranda.posts} material={m.metalDark} />
      <InstancedItems items={veranda.beams} material={m.louverWood} />
      <InstancedItems items={veranda.rafters} material={m.louverWood} />

      {/* Ступеньки у веранды */}
      <mesh position={[-6.9, 0.06, 6.12]} material={m.concreteLight}>
        <boxGeometry args={[2.8, 0.12, 0.45]} />
      </mesh>

      {/* Опции */}
      {config.terrace && (
        <group position={[3.2, 0, 7.5]}>
          <OutdoorSet m={m} width={7.2} depth={3.4} />
        </group>
      )}
      {config.garage && (
        <group position={[-13.5, 0, 0]}>
          <SimpleGarage m={m} lighting={config.lighting} />
        </group>
      )}
      {config.turnkey && (
        <group position={[1.1, 0.44, 0.85]}>
          <TurnkeyLocal m={m} />
        </group>
      )}
      {config.lighting && <InstancedItems items={ledStrip} material={m.emissiveStrip} />}
    </group>
  );
}
