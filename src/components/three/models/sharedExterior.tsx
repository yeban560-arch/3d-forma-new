import { useMemo } from 'react';
import type { VillaMaterials } from '../materials';
import { InstancedItems, type InstanceItem } from '../instancing';

const b = (x: number, y: number, z: number, sx: number, sy: number, sz: number): InstanceItem => ({
  position: [x, y, z],
  scale: [sx, sy, sz],
});

/**
 * Компактный пристроенный гараж в локальных координатах (центр домика в 0,0).
 * Ставится в <group position={[gx, 0, gz]}> на свободном участке сада.
 */
export function SimpleGarage({ m, lighting }: { m: VillaMaterials; lighting: boolean }) {
  const lists = useMemo(() => {
    const cladding: InstanceItem[] = [
      b(-2.46, 1.75, 0, 0.28, 2.7, 6.6),
      b(2.46, 1.75, 0, 0.28, 2.7, 6.6),
      b(-2.0, 1.75, 3.16, 1.2, 2.7, 0.28),
      b(2.0, 1.75, 3.16, 1.2, 2.7, 0.28),
    ];
    const concrete: InstanceItem[] = [
      b(0, 0.2, 0, 5.2, 0.4, 6.6),
      b(0, 1.75, -3.16, 4.7, 2.7, 0.28),
      b(0, 2.85, 3.16, 2.8, 0.5, 0.28),
      b(0, 3.22, 0, 5.6, 0.24, 7.0),
      b(0, 3.46, 3.4, 5.6, 0.14, 0.16),
      b(-2.7, 3.46, 0, 0.16, 0.14, 6.8),
    ];
    const doorSlats: InstanceItem[] = [];
    for (let i = 0; i < 6; i += 1) {
      doorSlats.push(b(0, 0.58 + i * 0.36, 3.17, 2.75, 0.35, 0.07));
    }
    const soffit: InstanceItem[] = [b(0, 3.09, 3.35, 5.0, 0.03, 0.45)];
    return { cladding, concrete, doorSlats, soffit };
  }, []);

  return (
    <group>
      <InstancedItems items={lists.cladding} material={m.cladding} />
      <InstancedItems items={lists.concrete} material={m.concreteLight} />
      <InstancedItems items={lists.doorSlats} material={m.frame} />
      <InstancedItems items={lists.soffit} material={m.soffitWood} />
      {/* Подъезд из каменных плит: локальный z от 3.3 до 8.4 */}
      <mesh position={[0, 0.03, 5.85]} material={m.paver}>
        <boxGeometry args={[4.4, 0.07, 5.1]} />
      </mesh>
      {lighting && (
        <mesh position={[0, 2.59, 3.33]} material={m.emissiveStrip}>
          <boxGeometry args={[2.7, 0.035, 0.05]} />
        </mesh>
      )}
      <mesh position={[0, 0.01, 2]} rotation={[-Math.PI / 2, 0, 0]} material={m.shadow}>
        <planeGeometry args={[7.5, 12]} />
      </mesh>
    </group>
  );
}

/**
 * Терраса с мебелью и зонтом для проектов NORD / VISTA / дворика AURA.
 * Центр настила в локальном (0, 0) на уровне земли y = 0.
 */
export function OutdoorSet({ m, width = 7.6, depth = 3.6 }: { m: VillaMaterials; width?: number; depth?: number }) {
  const lists = useMemo(() => {
    const deck = [b(0, 0.06, 0, width, 0.12, depth)];
    const wood: InstanceItem[] = [];
    const stone: InstanceItem[] = [];
    const metal: InstanceItem[] = [];
    const fabric: InstanceItem[] = [];

    const tx = -width * 0.22;
    const tableW = Math.min(1.9, width * 0.34);
    stone.push(b(tx, 0.82, 0, tableW, 0.07, 1.0));
    for (const lx of [-tableW * 0.38, tableW * 0.38]) {
      for (const lz of [-0.38, 0.38]) {
        metal.push(b(tx + lx, 0.5, lz, 0.05, 0.62, 0.05));
      }
    }
    for (const cx of [tx - tableW * 0.3, tx + tableW * 0.3]) {
      for (const side of [-1, 1]) {
        const cz = side * 0.92;
        wood.push(b(cx, 0.54, cz, 0.42, 0.06, 0.42));
        wood.push(b(cx, 0.8, cz + side * 0.19, 0.42, 0.46, 0.05));
        metal.push(b(cx, 0.32, cz, 0.04, 0.4, 0.04));
      }
    }

    // Небольшой уличный диван справа от обеденной зоны.
    const sx = width * 0.25;
    wood.push(b(sx, 0.2, 0.4, 1.75, 0.14, 0.88));
    fabric.push(b(sx, 0.38, 0.4, 1.68, 0.24, 0.8));
    fabric.push(b(sx, 0.68, 0.74, 1.68, 0.44, 0.16));

    return { deck, wood, stone, metal, fabric };
  }, [width, depth]);

  return (
    <group>
      <InstancedItems items={lists.deck} material={m.deckWood} />
      <InstancedItems items={lists.wood} material={m.louverWood} />
      <InstancedItems items={lists.stone} material={m.coping} />
      <InstancedItems items={lists.metal} material={m.metalDark} />
      <InstancedItems items={lists.fabric} material={m.fabric} />

      {/* Яркий коралловый зонт */}
      <group position={[width * 0.25, 0, -1.0]}>
        <mesh position={[0, 1.1, 0]} material={m.soffitWood}>
          <cylinderGeometry args={[0.035, 0.04, 2.1, 8]} />
        </mesh>
        <mesh position={[0, 2.2, 0]} material={m.terracottaMat}>
          <coneGeometry args={[1.0, 0.46, 12]} />
        </mesh>
      </group>
    </group>
  );
}

/**
 * 8 фотомодулей в плоскости XZ локальной группы.
 * Размещается внутри <group position rotation> на наклонной или плоской крыше.
 */
export function SolarPanelsLocal({ m }: { m: VillaMaterials }) {
  const items = useMemo(() => {
    const list: Array<[number, number]> = [];
    for (const x of [-3.15, -1.05, 1.05, 3.15]) {
      list.push([x, -0.78], [x, 0.78]);
    }
    return list;
  }, []);

  return (
    <group>
      {items.map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <mesh material={m.solarFrame}>
            <boxGeometry args={[1.92, 0.07, 1.32]} />
          </mesh>
          <mesh position={[0, 0.045, 0]} material={m.solarPanel}>
            <boxGeometry args={[1.8, 0.02, 1.2]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/**
 * Дизайнерская отделка (локальный пол в y = 0): терракотовый ковёр,
 * изумрудное и синее кресла и световая люстра — видны через панорамные стёкла.
 */
export function TurnkeyLocal({ m }: { m: VillaMaterials }) {
  return (
    <group>
      <mesh position={[0, 0.02, 0]} material={m.terracottaMat}>
        <boxGeometry args={[3.2, 0.03, 2.5]} />
      </mesh>
      <group position={[1.35, 0, -0.4]} rotation={[0, -0.5, 0]}>
        <mesh position={[0, 0.3, 0]} material={m.emeraldMat}>
          <boxGeometry args={[0.92, 0.4, 0.9]} />
        </mesh>
        <mesh position={[0, 0.7, -0.35]} material={m.emeraldMat}>
          <boxGeometry args={[0.92, 0.58, 0.2]} />
        </mesh>
      </group>
      <group position={[-1.3, 0, 0.35]} rotation={[0, 0.55, 0]}>
        <mesh position={[0, 0.3, 0]} material={m.cobaltMat}>
          <boxGeometry args={[0.9, 0.4, 0.88]} />
        </mesh>
        <mesh position={[0, 0.7, -0.34]} material={m.cobaltMat}>
          <boxGeometry args={[0.9, 0.58, 0.2]} />
        </mesh>
      </group>
      <mesh position={[0, 0.24, 0]} material={m.coping}>
        <cylinderGeometry args={[0.42, 0.46, 0.44, 18]} />
      </mesh>
      {[
        [-0.45, 2.15, -0.2],
        [0, 2.4, 0.1],
        [0.45, 2.05, -0.1],
      ].map(([x, y, z], i) => (
        <mesh key={i} position={[x, y, z]} material={m.interiorGlow}>
          <sphereGeometry args={[0.16, 12, 8]} />
        </mesh>
      ))}
    </group>
  );
}
