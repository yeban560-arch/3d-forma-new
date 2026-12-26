import { useMemo } from 'react';
import type { ProjectConfig } from '@/types';
import { InstancedItems, type InstanceItem } from './instancing';
import type { VillaMaterials } from './materials';

const b = (
  x: number,
  y: number,
  z: number,
  sx: number,
  sy: number,
  sz: number,
): InstanceItem => ({ position: [x, y, z], scale: [sx, sy, sz] });

interface GlassWallProps {
  axis: 'x' | 'z';
  start: number;
  end: number;
  at: number;
  bottom: number;
  top: number;
  panels: number;
  m: VillaMaterials;
}

/** Панорамная стеклянная стена из одной оболочки на створку и тонких алюминиевых рам. */
export function GlassWall({ axis, start, end, at, bottom, top, panels, m }: GlassWallProps) {
  const { glassItems, frameItems } = useMemo(() => {
    const length = Math.abs(end - start);
    const dir = end >= start ? 1 : -1;
    const height = top - bottom;
    const panelWidth = length / panels;
    const glass: InstanceItem[] = [];
    const frames: InstanceItem[] = [];

    for (let i = 0; i < panels; i += 1) {
      const centerCoord = start + dir * (i + 0.5) * panelWidth;
      glass.push(
        axis === 'x'
          ? b(centerCoord, bottom + height / 2, at, panelWidth - 0.045, height - 0.1, 0.035)
          : b(at, bottom + height / 2, centerCoord, 0.035, height - 0.1, panelWidth - 0.045),
      );
    }

    for (let i = 0; i <= panels; i += 1) {
      const coord = start + dir * i * panelWidth;
      frames.push(
        axis === 'x'
          ? b(coord, bottom + height / 2, at, 0.058, height, 0.12)
          : b(at, bottom + height / 2, coord, 0.12, height, 0.058),
      );
    }

    if (axis === 'x') {
      frames.push(b((start + end) / 2, top - 0.03, at, length + 0.08, 0.08, 0.14));
      frames.push(b((start + end) / 2, bottom + 0.025, at, length + 0.08, 0.06, 0.14));
    } else {
      frames.push(b(at, top - 0.03, (start + end) / 2, 0.14, 0.08, length + 0.08));
      frames.push(b(at, bottom + 0.025, (start + end) / 2, 0.14, 0.06, length + 0.08));
    }

    return { glassItems: glass, frameItems: frames };
  }, [axis, start, end, at, bottom, top, panels]);

  return (
    <group>
      <InstancedItems items={glassItems} material={m.glass} />
      <InstancedItems items={frameItems} material={m.frame} />
    </group>
  );
}

interface RailingProps {
  axis: 'x' | 'z';
  start: number;
  end: number;
  at: number;
  floorY: number;
  m: VillaMaterials;
}

export function GlassRailing({ axis, start, end, at, floorY, m }: RailingProps) {
  const { glass, metal } = useMemo(() => {
    const length = Math.abs(end - start);
    const count = Math.max(1, Math.round(length / 1.65));
    const paneW = length / count;
    const glassItems: InstanceItem[] = [];
    const metalItems: InstanceItem[] = [];
    const h = 1.02;
    const y = floorY + h / 2;

    for (let i = 0; i < count; i += 1) {
      const c = start + (i + 0.5) * ((end - start) / count);
      glassItems.push(
        axis === 'x'
          ? b(c, y, at, paneW - 0.04, h - 0.06, 0.024)
          : b(at, y, c, 0.024, h - 0.06, paneW - 0.04),
      );
    }
    for (let i = 0; i <= count; i += 1) {
      const c = start + i * ((end - start) / count);
      metalItems.push(
        axis === 'x'
          ? b(c, y, at, 0.032, h, 0.042)
          : b(at, y, c, 0.042, h, 0.032),
      );
    }
    metalItems.push(
      axis === 'x'
        ? b((start + end) / 2, floorY + h + 0.02, at, length + 0.05, 0.045, 0.07)
        : b(at, floorY + h + 0.02, (start + end) / 2, 0.07, 0.045, length + 0.05),
    );
    return { glass: glassItems, metal: metalItems };
  }, [axis, start, end, at, floorY]);

  return (
    <group>
      <InstancedItems items={glass} material={m.railGlass} />
      <InstancedItems items={metal} material={m.railCap} />
    </group>
  );
}

function ArchitectureShell({ m }: { m: VillaMaterials }) {
  const lists = useMemo(() => {
    const cladding: InstanceItem[] = [];
    const concrete: InstanceItem[] = [];
    const darkConcrete: InstanceItem[] = [];
    const soffit: InstanceItem[] = [];
    const louvers: InstanceItem[] = [];
    const metal: InstanceItem[] = [];
    const door: InstanceItem[] = [];
    const railCap: InstanceItem[] = [];
    const paver: InstanceItem[] = [];

    // Фундамент, цокольное перекрытие и базовая бетонная площадка террасы.
    darkConcrete.push(b(-1.5, 0.08, -0.2, 12.6, 0.16, 8.3));
    concrete.push(b(-1.5, 0.27, -0.2, 13.0, 0.26, 8.8));
    concrete.push(b(-1.5, 0.21, 6.55, 13.6, 0.38, 4.8));

    // Ступени входной группы строго по оси входной двери (x = -5.75), вне чаши бассейна.
    concrete.push(b(-5.75, 0.28, 9.12, 4.8, 0.24, 0.42));
    concrete.push(b(-5.75, 0.19, 9.52, 4.8, 0.18, 0.42));
    concrete.push(b(-5.75, 0.1, 9.92, 4.8, 0.1, 0.42));

    // Плитняковая дорожка от калитки к дому по левой лужайке, не пересекающая бассейн.
    for (let i = 0; i < 7; i += 1) {
      paver.push(b(-5.75, 0.025, 10.75 + i * 1.32, 2.4, 0.08, 0.92));
    }
    // Боковая бетонно-каменная дорожка вдоль правого фасада.
    paver.push(b(5.42, 0.02, -0.2, 1.35, 0.07, 8.0));

    // Стены первого этажа: сплошная тыльная стена, левая и часть правой стены.
    cladding.push(b(-1.5, 2.025, -3.9, 12.0, 3.25, 0.28));
    concrete.push(b(-7.36, 2.025, -0.1, 0.28, 3.25, 7.6));
    cladding.push(b(4.36, 2.025, -1.85, 0.28, 3.25, 4.1));

    // Приглушённый фасад входной группы с глубоким порталом двери.
    cladding.push(b(-6.975, 2.025, 3.66, 1.05, 3.25, 0.28));
    cladding.push(b(-4.675, 2.025, 3.66, 0.75, 3.25, 0.28));
    cladding.push(b(-5.75, 3.385, 3.66, 1.4, 0.53, 0.28));
    soffit.push(b(-5.75, 3.62, 3.5, 2.85, 0.04, 0.62));

    // Вертикальные деревянные рейки вдоль правой части первого этажа.
    for (let i = 0; i < 30; i += 1) {
      const z = -3.74 + i * 0.126;
      louvers.push(b(4.62, 2.04, z, 0.15, 3.04, 0.042));
    }

    // Консольная плита второго этажа и тёплая подшивка консоли.
    concrete.push(b(-1.75, 3.8, 0.45, 13.3, 0.3, 10.3));
    soffit.push(b(-1.75, 3.642, 4.72, 13.1, 0.024, 1.72));

    // Короб второго этажа: угловая композиция из террасного остекления и объёма мастер-спальни.
    cladding.push(b(-8.22, 5.375, -0.1, 0.28, 2.85, 8.9)); // левая стена до начала балкона
    cladding.push(b(-1.75, 5.375, -4.45, 13.0, 2.85, 0.26)); // задняя стена

    // Правый объём мастер-спальни с окном на +X.
    cladding.push(b(4.75, 5.375, -2.025, 0.26, 2.85, 4.85));
    cladding.push(b(4.75, 5.375, 4.775, 0.26, 2.85, 1.15));
    cladding.push(b(4.75, 4.1, 2.3, 0.26, 0.3, 3.8));
    cladding.push(b(4.75, 6.61, 2.3, 0.26, 0.38, 3.8));
    // Фронтальный торец мастер-объёма, выдвинутый к балкону.
    cladding.push(b(3.22, 5.375, 5.33, 3.25, 2.85, 0.26));
    // Тонкие декоративные теневые швы на фронтальном торце.
    for (let i = 0; i < 6; i += 1) {
      metal.push(b(1.85 + i * 0.52, 5.375, 5.465, 0.014, 2.65, 0.012));
    }
    // Перегородка лоджии.
    concrete.push(b(1.58, 5.375, 4.85, 0.12, 2.85, 1.0));

    // Акцентные вертикальные ламели у мастер-объёма на верхнем уровне.
    for (let i = 0; i < 11; i += 1) {
      louvers.push(b(1.78 + i * 0.115, 5.375, 5.53, 0.045, 2.68, 0.14));
    }

    // Деревянный настил открытого балкона.
    const deckOnBalcony = b(-3.24, 3.968, 4.975, 9.68, 0.03, 1.24);

    // Плоская крыша, парапеты и кровельное покрытие.
    concrete.push(b(-1.75, 6.92, 0.45, 13.5, 0.24, 10.5));
    concrete.push(b(-1.75, 7.21, 5.6, 13.5, 0.34, 0.2));
    concrete.push(b(-1.75, 7.21, -4.7, 13.5, 0.34, 0.2));
    concrete.push(b(-8.35, 7.21, 0.45, 0.2, 0.34, 10.3));
    concrete.push(b(4.85, 7.21, 0.45, 0.2, 0.34, 10.3));

    // Тонкие архитектурные колонны под консолью.
    metal.push(b(-8.05, 2.025, 5.32, 0.2, 3.25, 0.2));
    metal.push(b(1.48, 2.025, 5.32, 0.2, 3.25, 0.2));
    // Карнизные сливные патрубки / минималистичные вертикальные направляющие сзади.
    metal.push(b(4.62, 2.0, -4.1, 0.06, 3.2, 0.06));
    // Тонкая теневая планка под фасадной кромкой крыши.
    metal.push(b(-1.75, 6.805, 5.64, 13.3, 0.045, 0.04));
    metal.push(b(5.05, 6.805, 0.45, 0.04, 0.045, 10.3));

    // Портальная дверь с длинной вертикальной ручкой.
    door.push(b(-5.75, 1.76, 3.29, 1.32, 2.64, 0.09));
    railCap.push(b(-5.32, 1.65, 3.36, 0.035, 1.06, 0.045));

    return {
      cladding,
      concrete,
      darkConcrete,
      soffit,
      louvers,
      metal,
      door,
      railCap,
      paver,
      deckOnBalcony: [deckOnBalcony],
    };
  }, []);

  return (
    <group>
      <InstancedItems items={lists.cladding} material={m.cladding} />
      <InstancedItems items={lists.concrete} material={m.concreteLight} />
      <InstancedItems items={lists.darkConcrete} material={m.concreteDark} />
      <InstancedItems items={lists.soffit} material={m.soffitWood} />
      <InstancedItems items={lists.louvers} material={m.louverWood} />
      <InstancedItems items={lists.metal} material={m.metalDark} />
      <InstancedItems items={lists.door} material={m.door} />
      <InstancedItems items={lists.railCap} material={m.railCap} />
      <InstancedItems items={lists.paver} material={m.paver} />
      <InstancedItems items={lists.deckOnBalcony} material={m.deckWood} />

      {/* Дверная коробка */}
      <mesh position={[-6.44, 1.78, 3.81]} material={m.metalDark}>
        <boxGeometry args={[0.065, 2.72, 0.07]} />
      </mesh>
      <mesh position={[-5.06, 1.78, 3.81]} material={m.metalDark}>
        <boxGeometry args={[0.065, 2.72, 0.07]} />
      </mesh>
      <mesh position={[-5.75, 3.13, 3.81]} material={m.metalDark}>
        <boxGeometry args={[1.44, 0.065, 0.07]} />
      </mesh>

      {/* Фронтальное панорамное остекление первого этажа и угловая возвратка */}
      <GlassWall axis="x" start={-4.28} end={4.32} at={3.78} bottom={0.44} top={3.62} panels={6} m={m} />
      <GlassWall axis="z" start={0.2} end={3.68} at={4.38} bottom={0.44} top={3.62} panels={3} m={m} />

      {/* Остекление балкона второго этажа, боковое окно мастер-спальни и ограждения */}
      <GlassWall axis="x" start={-8.02} end={1.56} at={4.35} bottom={3.96} top={6.74} panels={7} m={m} />
      <GlassWall axis="z" start={0.4} end={4.2} at={4.75} bottom={4.25} top={6.42} panels={3} m={m} />
      <GlassRailing axis="x" start={-8.12} end={1.56} at={5.58} floorY={3.95} m={m} />
      <GlassRailing axis="z" start={4.35} end={5.56} at={-8.14} floorY={3.95} m={m} />

      {/* Гравийная площадка крыши, фонари и вентиляционный блок */}
      <mesh position={[-1.75, 7.045, 0.45]} material={m.roofGravel}>
        <boxGeometry args={[12.9, 0.03, 9.9]} />
      </mesh>
      {[-5.4, -2.0, 1.3].map((x) => (
        <group key={x} position={[x, 0, -1.2]}>
          <mesh position={[0, 7.14, 0]} material={m.frame}>
            <boxGeometry args={[1.72, 0.2, 1.32]} />
          </mesh>
          <mesh position={[0, 7.26, 0]} material={m.glass}>
            <boxGeometry args={[1.52, 0.035, 1.12]} />
          </mesh>
        </group>
      ))}
      <mesh position={[3.3, 7.3, -3.3]} material={m.metalDark}>
        <boxGeometry args={[1.15, 0.48, 0.78]} />
      </mesh>
    </group>
  );
}

/** Интерьер, который виден сквозь панорамные стёкла днём и тепло светится вечером. */
function InteriorSpaces({ m }: { m: VillaMaterials }) {
  const lists = useMemo(() => {
    const wall: InstanceItem[] = [];
    const wood: InstanceItem[] = [];
    const fabric: InstanceItem[] = [];
    const fabricDark: InstanceItem[] = [];
    const concrete: InstanceItem[] = [];
    const darkConcrete: InstanceItem[] = [];
    const metal: InstanceItem[] = [];
    const glow: InstanceItem[] = [];
    const curtain: InstanceItem[] = [];

    // Пол первого этажа и потолочные световые карнизы.
    const floor: InstanceItem[] = [b(-1.5, 0.415, -0.1, 11.7, 0.05, 7.5)];

    // Задняя кухонная стенка и остров.
    wood.push(b(-0.6, 1.95, -3.62, 7.0, 3.0, 0.12));
    concrete.push(b(-0.6, 0.86, -1.65, 2.7, 0.88, 0.98));
    concrete.push(b(-0.6, 1.32, -1.65, 2.85, 0.06, 1.08));
    darkConcrete.push(b(-0.6, 0.47, -1.65, 2.5, 0.1, 0.86));
    for (let i = 0; i < 3; i += 1) {
      const x = -1.4 + i * 0.8;
      metal.push(b(x, 0.85, -0.75, 0.05, 0.8, 0.05));
      wood.push(b(x, 1.25, -0.75, 0.38, 0.07, 0.38));
      // Подвесные светильники над островом.
      metal.push(b(x, 3.1, -1.65, 0.012, 1.1, 0.012));
      glow.push(b(x, 2.52, -1.65, 0.18, 0.12, 0.18));
    }

    // Стена под консольную лестницу и парящие дубовые ступени.
    wall.push(b(-3.75, 2.02, -0.1, 0.16, 3.2, 5.2));
    for (let i = 0; i < 12; i += 1) {
      wood.push(b(-3.14, 0.62 + i * 0.245, 1.95 - i * 0.34, 1.18, 0.085, 0.35));
    }

    // Гостиная зона: каминный монолит, ковёр, диванная группа.
    darkConcrete.push(b(2.0, 1.65, -3.28, 1.9, 2.4, 0.45));
    glow.push(b(2.0, 0.95, -3.04, 1.25, 0.16, 0.04));
    curtain.push(b(1.85, 0.45, 1.45, 3.5, 0.02, 2.9));

    fabric.push(b(1.85, 0.68, 2.5, 3.15, 0.42, 0.96));
    fabric.push(b(1.85, 1.04, 2.86, 3.15, 0.62, 0.24));
    fabric.push(b(2.88, 0.62, 1.95, 0.9, 0.3, 1.35));
    fabricDark.push(b(0.42, 0.96, 2.52, 0.38, 0.38, 0.22));
    fabricDark.push(b(2.95, 0.98, 2.5, 0.42, 0.42, 0.2));
    darkConcrete.push(b(1.55, 0.58, 1.05, 1.35, 0.26, 0.78));
    wood.push(b(1.55, 0.73, 1.05, 0.42, 0.04, 0.32));

    // Перегородка спален верхнего уровня, две кровати и прикроватный свет.
    wall.push(b(-3.2, 5.3, 1.3, 9.4, 2.68, 0.18));
    for (const x of [-5.4, -1.5]) {
      wood.push(b(x, 4.2, 2.65, 1.95, 0.46, 2.2));
      fabric.push(b(x, 4.5, 2.68, 1.86, 0.24, 2.08));
      fabric.push(b(x - 0.45, 4.68, 1.92, 0.72, 0.16, 0.45));
      fabric.push(b(x + 0.45, 4.68, 1.92, 0.72, 0.16, 0.45));
      wood.push(b(x, 4.75, 1.62, 2.4, 1.5, 0.12));
      fabricDark.push(b(x, 4.62, 3.1, 1.8, 0.05, 0.8));
      for (const side of [-1, 1]) {
        wood.push(b(x + side * 1.32, 4.3, 1.92, 0.48, 0.46, 0.44));
        glow.push(b(x + side * 1.32, 5.55, 1.92, 0.14, 0.28, 0.14));
      }
    }

    // Мастер-спальня за боковым окном справа.
    wall.push(b(3.15, 5.3, 0.2, 3.0, 2.68, 0.12));
    wood.push(b(3.2, 4.2, 1.6, 1.95, 0.46, 2.2));
    fabric.push(b(3.2, 4.5, 1.63, 1.86, 0.24, 2.08));
    fabric.push(b(2.75, 4.67, 0.9, 0.7, 0.15, 0.42));
    fabric.push(b(3.65, 4.67, 0.9, 0.7, 0.15, 0.42));
    wood.push(b(3.2, 4.75, 0.48, 2.4, 1.5, 0.12));
    glow.push(b(4.2, 5.55, 0.8, 0.14, 0.3, 0.14));

    // Льняные шторы в простенках у окон второго этажа.
    curtain.push(b(-7.86, 5.35, 4.16, 0.34, 2.72, 0.16));
    curtain.push(b(1.4, 5.35, 4.16, 0.34, 2.72, 0.16));
    curtain.push(b(4.55, 5.35, 0.62, 0.16, 2.15, 0.36));
    curtain.push(b(4.55, 5.35, 3.98, 0.16, 2.15, 0.36));

    // Тёплая линия света по периметру потолка первого этажа.
    glow.push(b(0.2, 3.59, 0.0, 6.8, 0.03, 0.12));

    return {
      wall,
      wood,
      fabric,
      fabricDark,
      concrete,
      darkConcrete,
      metal,
      glow,
      curtain,
      floor,
    };
  }, []);

  return (
    <group>
      <InstancedItems items={lists.floor} material={m.interiorFloor} />
      <InstancedItems items={lists.wall} material={m.interiorWall} />
      <InstancedItems items={lists.wood} material={m.soffitWood} />
      <InstancedItems items={lists.fabric} material={m.fabric} />
      <InstancedItems items={lists.fabricDark} material={m.fabricDark} />
      <InstancedItems items={lists.concrete} material={m.concreteLight} />
      <InstancedItems items={lists.darkConcrete} material={m.concreteDark} />
      <InstancedItems items={lists.metal} material={m.metalDark} />
      <InstancedItems items={lists.glow} material={m.interiorGlow} />
      <InstancedItems items={lists.curtain} material={m.curtain} />
    </group>
  );
}

function GarageBlock({ m, lighting }: { m: VillaMaterials; lighting: boolean }) {
  const items = useMemo(() => {
    const cladding: InstanceItem[] = [];
    const concrete: InstanceItem[] = [];
    const soffit: InstanceItem[] = [];
    const slats: InstanceItem[] = [];
    const metal: InstanceItem[] = [];

    // Пристрой слева: x[-13.3, -7.5], z[-3.8, 4.6] — стыкуется с левой стеной дома, фронт выдвинут вперёд.
    concrete.push(b(-10.4, 0.21, 0.4, 5.8, 0.38, 8.4));
    cladding.push(b(-13.16, 1.8, 0.4, 0.28, 2.8, 8.4));
    concrete.push(b(-10.4, 1.8, -3.66, 5.5, 2.8, 0.28));

    cladding.push(b(-12.875, 1.8, 4.46, 0.85, 2.8, 0.28));
    cladding.push(b(-7.925, 1.8, 4.46, 0.85, 2.8, 0.28));
    concrete.push(b(-10.4, 2.96, 4.46, 4.1, 0.48, 0.28));

    // Плоская крыша гаража ниже уровня второго этажа, с аккуратным парапетом.
    concrete.push(b(-10.3, 3.31, 0.4, 6.2, 0.22, 8.8));
    concrete.push(b(-10.3, 3.49, 4.72, 6.2, 0.15, 0.18));
    concrete.push(b(-13.32, 3.49, 0.4, 0.18, 0.15, 8.6));
    soffit.push(b(-10.4, 3.19, 4.65, 5.6, 0.025, 0.45));

    // Секционные горизонтальные створки ворот шириной 4,1 м, обращённые вперёд.
    for (let i = 0; i < 7; i += 1) {
      slats.push(b(-10.4, 0.56 + i * 0.325, 4.45, 4.04, 0.306, 0.07));
    }

    metal.push(b(-12.45, 1.56, 4.49, 0.06, 2.32, 0.12));
    metal.push(b(-8.35, 1.56, 4.49, 0.06, 2.32, 0.12));

    return {
      cladding,
      concrete,
      roof: [b(-10.3, 3.43, 0.4, 5.6, 0.03, 8.1)],
      soffit,
      slats,
      metal,
    };
  }, []);

  return (
    <group>
      <InstancedItems items={items.cladding} material={m.cladding} />
      <InstancedItems items={items.concrete} material={m.concreteLight} />
      <InstancedItems items={items.roof} material={m.roofGravel} />
      <InstancedItems items={items.soffit} material={m.soffitWood} />
      <InstancedItems items={items.slats} material={m.frame} />
      <InstancedItems items={items.metal} material={m.metalDark} />
      {/* Подъездная дорога из крупноформатного камня (x от −14,1 до −8,5) */}
      <mesh position={[-11.3, 0.025, 10.6]} material={m.paver}>
        <boxGeometry args={[5.6, 0.07, 11.8]} />
      </mesh>
      {/* Встроенный линейный светильник над воротами реагирует на переключатель подсветки */}
      {lighting && (
        <mesh position={[-10.4, 2.71, 4.63]} material={m.emissiveStrip}>
          <boxGeometry args={[3.6, 0.035, 0.05]} />
        </mesh>
      )}
      <mesh position={[-11.3, 0.012, 7.2]} rotation={[-Math.PI / 2, 0, 0]} material={m.shadow}>
        <planeGeometry args={[8.5, 11]} />
      </mesh>
    </group>
  );
}

function TerraceDeck({ m }: { m: VillaMaterials }) {
  const data = useMemo(() => {
    const deck: InstanceItem[] = [
      b(-1.5, 0.424, 6.55, 13.4, 0.034, 4.7),
      // Палуба для шезлонгов расположена справа от восточного бортика бассейна (бортик заканчивается на x=9.82).
      b(11.95, 0.035, 12.4, 3.3, 0.09, 4.6),
    ];
    const pergolaMetal: InstanceItem[] = [];
    const pergolaWood: InstanceItem[] = [];
    const legs: InstanceItem[] = [];
    const seats: InstanceItem[] = [];
    const backs: InstanceItem[] = [];
    const fabric: InstanceItem[] = [];

    // Четыре стойки перголы на открытой части террасы (между входом и гостиной, в стороне от гаражного проезда).
    for (const x of [-6.35, -2.55]) {
      for (const z of [5.3, 8.3]) {
        pergolaMetal.push(b(x, 1.715, z, 0.1, 2.55, 0.1));
      }
    }
    pergolaMetal.push(b(-4.45, 2.96, 5.3, 4.0, 0.13, 0.12));
    pergolaMetal.push(b(-4.45, 2.96, 8.3, 4.0, 0.13, 0.12));
    pergolaMetal.push(b(-6.35, 2.96, 6.8, 0.12, 0.13, 3.2));
    pergolaMetal.push(b(-2.55, 2.96, 6.8, 0.12, 0.13, 3.2));

    for (let i = 0; i < 18; i += 1) {
      pergolaWood.push(b(-6.28 + i * 0.214, 3.07, 6.8, 0.065, 0.13, 3.3));
    }

    // Обеденный стол и шесть кресел.
    legs.push(
      b(-5.25, 0.79, 6.42, 0.06, 0.7, 0.06),
      b(-3.65, 0.79, 6.42, 0.06, 0.7, 0.06),
      b(-5.25, 0.79, 7.18, 0.06, 0.7, 0.06),
      b(-3.65, 0.79, 7.18, 0.06, 0.7, 0.06),
    );

    for (const cx of [-5.1, -4.45, -3.8]) {
      for (const side of [-1, 1]) {
        const cz = side < 0 ? 5.92 : 7.68;
        seats.push(b(cx, 0.86, cz, 0.45, 0.07, 0.44));
        backs.push(b(cx, 1.1, cz + side * 0.2, 0.45, 0.45, 0.055));
        for (const lx of [-0.18, 0.18]) {
          for (const lz of [-0.17, 0.17]) {
            legs.push(b(cx + lx, 0.65, cz + lz, 0.035, 0.42, 0.035));
          }
        }
      }
    }

    // Уличный диван с мягкими подушками и журнальный столик.
    fabric.push(b(2.7, 0.64, 7.2, 2.85, 0.32, 0.92));
    fabric.push(b(2.7, 0.96, 6.85, 2.85, 0.5, 0.2));
    fabric.push(b(1.35, 0.85, 7.2, 0.2, 0.4, 0.9));
    fabric.push(b(4.05, 0.85, 7.2, 0.2, 0.4, 0.9));
    pergolaWood.push(b(2.7, 0.54, 7.2, 2.98, 0.09, 1.04));

    // Три шезлонга на отдельной деревянной палубе справа от бассейна.
    for (const z of [10.85, 12.4, 13.95]) {
      pergolaWood.push(b(11.95, 0.2, z, 1.85, 0.09, 0.66));
      fabric.push(b(11.8, 0.27, z, 1.42, 0.09, 0.58));
      // Наклонная спинка в сторону дома и бассейна.
      legs.push({
        position: [12.7, 0.43, z],
        scale: [0.68, 0.08, 0.62],
        rotation: [0, 0, -0.62],
      });
      for (const lx of [11.25, 12.6]) {
        for (const lz of [-0.25, 0.25]) {
          legs.push(b(lx, 0.13, z + lz, 0.06, 0.16, 0.06));
        }
      }
    }

    return { deck, pergolaMetal, pergolaWood, legs, seats, backs, fabric };
  }, []);

  return (
    <group>
      <InstancedItems items={data.deck} material={m.deckWood} />
      <InstancedItems items={data.pergolaMetal} material={m.metalDark} />
      <InstancedItems items={data.pergolaWood} material={m.louverWood} />
      <InstancedItems items={data.legs} material={m.metalDark} />
      <InstancedItems items={data.seats} material={m.louverWood} />
      <InstancedItems items={data.backs} material={m.louverWood} />
      <InstancedItems items={data.fabric} material={m.fabric} />

      {/* Столешница из камня */}
      <mesh position={[-4.45, 1.16, 6.8]} material={m.coping}>
        <boxGeometry args={[2.1, 0.07, 1.04]} />
      </mesh>
      {/* Спинки шезлонгов в матерчатом исполнении */}
      {[
        [12.7, 0.51, 10.85],
        [12.7, 0.51, 12.4],
        [12.7, 0.51, 13.95],
      ].map((pos, index) => (
        <mesh key={index} position={pos as [number, number, number]} rotation={[0, 0, -0.62]} material={m.fabric}>
          <boxGeometry args={[0.6, 0.08, 0.58]} />
        </mesh>
      ))}
      {/* Два ярких терракотовых пляжных зонта на солнечной палубе */}
      {[
        [10.85, 11.55],
        [10.85, 13.25],
      ].map(([x, z], index) => (
        <group key={index} position={[x, 0, z]}>
          <mesh position={[0, 1.12, 0]} material={m.soffitWood}>
            <cylinderGeometry args={[0.035, 0.04, 2.1, 8]} />
          </mesh>
          <mesh position={[0, 2.26, 0]} material={m.terracottaMat}>
            <coneGeometry args={[1.08, 0.48, 12]} />
          </mesh>
          <mesh position={[0, 2.52, 0]} material={m.soffitWood}>
            <sphereGeometry args={[0.055, 8, 6]} />
          </mesh>
        </group>
      ))}

      {/* Мягкие круглые кофейные столики / пуфы */}
      <mesh position={[1.4, 0.62, 8.25]} material={m.coping}>
        <cylinderGeometry args={[0.36, 0.4, 0.34, 20]} />
      </mesh>
      <mesh position={[3.85, 0.62, 8.25]} material={m.concreteDark}>
        <cylinderGeometry args={[0.28, 0.3, 0.28, 20]} />
      </mesh>
    </group>
  );
}

function ArchitecturalLighting({ m }: { m: VillaMaterials }) {
  const strips = useMemo(
    () => [
      // Световые линии под кромкой консоли и балкона
      b(-1.75, 3.655, 5.52, 12.8, 0.028, 0.04),
      b(-3.24, 6.68, 4.55, 9.2, 0.03, 0.06),
      // Подсветка проступей ступеней входа
      b(-5.75, 0.355, 9.34, 4.4, 0.025, 0.025),
      b(-5.75, 0.255, 9.74, 4.4, 0.025, 0.025),
      b(-5.75, 0.135, 10.14, 4.4, 0.025, 0.025),
      // Световой след у входной двери и по карнизу мастер-объёма
      b(-5.75, 3.12, 3.83, 1.3, 0.03, 0.04),
      b(3.2, 6.66, 5.48, 2.6, 0.03, 0.04),
      // Линия скрытого света вдоль реек правого фасада
      b(4.7, 0.52, -1.85, 0.04, 0.03, 3.85),
    ],
    [],
  );

  const bollardPosts = useMemo(() => {
    const posts: InstanceItem[] = [];
    const caps: InstanceItem[] = [];
    // Фонари стоят по обе стороны пешеходной дорожки (x = -5.75) на расстоянии от чаши бассейна.
    for (const z of [11.4, 13.4, 15.4, 17.4]) {
      for (const x of [-7.25, -4.25]) {
        posts.push(b(x, 0.36, z, 0.1, 0.72, 0.1));
        caps.push(b(x, 0.73, z, 0.11, 0.07, 0.11));
      }
    }
    return { posts, caps };
  }, []);

  return (
    <group>
      <InstancedItems items={strips} material={m.emissiveStrip} />
      <InstancedItems items={bollardPosts.posts} material={m.metalDark} />
      <InstancedItems items={bollardPosts.caps} material={m.emissiveStrip} />

      {/* Настенные бра у входа */}
      <mesh position={[-6.98, 2.05, 3.84]} material={m.metalDark}>
        <boxGeometry args={[0.14, 0.42, 0.1]} />
      </mesh>
      <mesh position={[-6.98, 2.05, 3.9]} material={m.emissiveStrip}>
        <boxGeometry args={[0.08, 0.34, 0.02]} />
      </mesh>
    </group>
  );
}

/** Подсветка работает отдельно от каркаса светильников: физически видны световые пятна на стенах/земле. */
export function LightPools({
  m,
  timeOfDay,
  garage,
}: {
  m: VillaMaterials;
  timeOfDay: string;
  garage: boolean;
}) {
  void timeOfDay;
  const spots: Array<[number, number, number, number, number]> = [
    [-6.95, 0.45, 3.95, 3.2, 3.2],
    [-5.75, 0.45, 3.6, 3.8, 3.2],
    ...(garage ? ([[-10.4, 0.09, 6.2, 7.5, 7.5]] as Array<[number, number, number, number, number]>) : []),
    [-5.75, 0.03, 11.8, 6.5, 6.5],
    [-5.75, 0.03, 15.8, 7.0, 7.0],
    [4.9, 0.03, -1.8, 4.5, 6.5],
    [-3.2, 3.98, 5.0, 4.2, 3.0],
  ];

  return (
    <group>
      {spots.map(([x, y, z, sx, sz], i) => (
        <mesh
          key={i}
          position={[x, y + 0.015, z]}
          rotation={[-Math.PI / 2, 0, 0]}
          material={m.glowGround}
          renderOrder={6}
        >
          <planeGeometry args={[sx, sz]} />
        </mesh>
      ))}
    </group>
  );
}

/** Опция «Солнечная станция» — 8 фотомодулей на фронтальной половине плоской крыши. */
function SolarArray({ m }: { m: VillaMaterials }) {
  const positions = useMemo(() => {
    const items: Array<[number, number]> = [];
    for (const x of [-6.3, -3.3, -0.3, 2.7]) {
      items.push([x, 1.2], [x, 2.85]);
    }
    return items;
  }, []);

  return (
    <group>
      {positions.map(([x, z], i) => (
        <group key={i} position={[x, 7.2, z]} rotation={[0.24, 0, 0]}>
          <mesh material={m.solarFrame}>
            <boxGeometry args={[2.06, 0.08, 1.2]} />
          </mesh>
          <mesh position={[0, 0.05, 0]} material={m.solarPanel}>
            <boxGeometry args={[1.9, 0.025, 1.05]} />
          </mesh>
          <mesh position={[-0.7, -0.1, 0]} material={m.metalDark}>
            <boxGeometry args={[0.06, 0.2, 0.9]} />
          </mesh>
          <mesh position={[0.7, -0.1, 0]} material={m.metalDark}>
            <boxGeometry args={[0.06, 0.2, 0.9]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/** Опция «Отделка под ключ» — яркие ковры, кресла и люстра, видные через панораму. */
function TurnkeyInterior({ m }: { m: VillaMaterials }) {
  return (
    <group>
      {/* Терракотовый дизайнерский ковёр поверх базового */}
      <mesh position={[1.75, 0.468, 1.5]} material={m.terracottaMat}>
        <boxGeometry args={[2.7, 0.012, 2.2]} />
      </mesh>
      {/* Два цветных дизайнерских кресла */}
      <group position={[3.25, 0, 0.35]} rotation={[0, 0.55, 0]}>
        <mesh position={[0, 0.68, 0]} material={m.emeraldMat}>
          <boxGeometry args={[0.88, 0.36, 0.88]} />
        </mesh>
        <mesh position={[0, 1.05, -0.33]} material={m.emeraldMat}>
          <boxGeometry args={[0.88, 0.58, 0.2]} />
        </mesh>
        <mesh position={[-0.4, 0.85, 0]} material={m.emeraldMat}>
          <boxGeometry args={[0.14, 0.34, 0.86]} />
        </mesh>
        <mesh position={[0.4, 0.85, 0]} material={m.emeraldMat}>
          <boxGeometry args={[0.14, 0.34, 0.86]} />
        </mesh>
      </group>
      <group position={[-0.35, 0, 1.65]} rotation={[0, -0.35, 0]}>
        <mesh position={[0, 0.68, 0]} material={m.cobaltMat}>
          <boxGeometry args={[0.86, 0.36, 0.86]} />
        </mesh>
        <mesh position={[0, 1.05, -0.32]} material={m.cobaltMat}>
          <boxGeometry args={[0.86, 0.58, 0.2]} />
        </mesh>
      </group>
      {/* Каскадная люстра из пяти светящихся шаров */}
      {[
        [0.2, 2.5, 1.0],
        [0.8, 2.2, 1.4],
        [1.4, 2.75, 1.1],
        [1.9, 2.35, 1.6],
        [1.0, 2.05, 0.6],
      ].map(([x, y, z], index) => (
        <group key={index}>
          <mesh position={[x, (3.6 + y) / 2, z]} material={m.metalDark}>
            <boxGeometry args={[0.015, 3.6 - y, 0.015]} />
          </mesh>
          <mesh position={[x, y, z]} material={m.interiorGlow}>
            <sphereGeometry args={[0.18, 14, 10]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export function VillaArchitecture({ m, config, timeOfDay }: { m: VillaMaterials; config: ProjectConfig; timeOfDay: string }) {
  return (
    <group>
      {/* Мягкая имитация контактной тени под основным объёмом */}
      <mesh position={[-1.5, 0.012, -0.2]} rotation={[-Math.PI / 2, 0, 0]} material={m.shadow}>
        <planeGeometry args={[22, 17]} />
      </mesh>
      <ArchitectureShell m={m} />
      <InteriorSpaces m={m} />
      {config.turnkey && <TurnkeyInterior m={m} />}
      {config.garage && <GarageBlock m={m} lighting={config.lighting} />}
      {config.terrace && <TerraceDeck m={m} />}
      {config.solar && <SolarArray m={m} />}
      {config.lighting && <ArchitecturalLighting m={m} />}
      {config.lighting && <LightPools m={m} timeOfDay={timeOfDay} garage={config.garage} />}
    </group>
  );
}
