import { useMemo, type ReactNode } from 'react';
import type { ProjectConfig, TimeOfDay } from '@/types';
import { getFacadeInfo, getFrameInfo } from '@/utils/pricing';

type V3 = [number, number, number];

interface FallbackProps {
  config: ProjectConfig;
  timeOfDay?: TimeOfDay;
  darkCaption?: boolean;
  caption?: string;
  transparentSky?: boolean;
}

function shade(hex: string, factor: number): string {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const num = parseInt(full, 16);
  const r = Math.min(255, Math.max(0, Math.round(((num >> 16) & 255) * factor)));
  const g = Math.min(255, Math.max(0, Math.round(((num >> 8) & 255) * factor)));
  const b = Math.min(255, Math.max(0, Math.round((num & 255) * factor)));
  return `rgb(${r}, ${g}, ${b})`;
}

/**
 * Аккуратная изометрическая проекция точно тех же габаритов, что и наша 3D-вилла MONOLITH 01.
 * Используется как мгновенный постер, запасная сцена без WebGL и живая схема в секции 04.
 */
class IsoArt {
  nodes: ReactNode[] = [];
  private minX = Infinity;
  private minY = Infinity;
  private maxX = -Infinity;
  private maxY = -Infinity;
  private id = 0;
  private readonly scale = 22;

  private project([x, y, z]: V3): [number, number] {
    const px = (x - z) * 0.866 * this.scale;
    const py = ((x + z) * 0.5 - y * 1.1) * this.scale;
    this.minX = Math.min(this.minX, px);
    this.maxX = Math.max(this.maxX, px);
    this.minY = Math.min(this.minY, py);
    this.maxY = Math.max(this.maxY, py);
    return [px, py];
  }

  poly(pts: V3[], fill: string, stroke = 'none', sw = 0.5, opacity = 1) {
    const key = `p-${this.id++}`;
    const coords = pts.map((pt) => this.project(pt).map((n) => n.toFixed(2)).join(',')).join(' ');
    this.nodes.push(
      <polygon key={key} points={coords} fill={fill} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" opacity={opacity} />,
    );
  }

  box(x: number, y: number, z: number, w: number, h: number, d: number, color: string, topColor?: string, opacity = 1) {
    const s = 'rgba(16,17,16,0.10)';
    this.poly(
      [
        [x, y + h, z],
        [x + w, y + h, z],
        [x + w, y + h, z + d],
        [x, y + h, z + d],
      ],
      topColor ?? shade(color, 1.08),
      s,
      0.6,
      opacity,
    );
    this.poly(
      [
        [x, y, z + d],
        [x + w, y, z + d],
        [x + w, y + h, z + d],
        [x, y + h, z + d],
      ],
      shade(color, 0.93),
      s,
      0.6,
      opacity,
    );
    this.poly(
      [
        [x + w, y, z],
        [x + w, y, z + d],
        [x + w, y + h, z + d],
        [x + w, y + h, z],
      ],
      shade(color, 0.78),
      s,
      0.6,
      opacity,
    );
  }

  line(a: V3, b: V3, stroke: string, sw = 1.2) {
    const [x1, y1] = this.project(a);
    const [x2, y2] = this.project(b);
    const key = `l-${this.id++}`;
    this.nodes.push(
      <line key={key} x1={x1} y1={y1} x2={x2} y2={y2} stroke={stroke} strokeWidth={sw} strokeLinecap="round" />,
    );
  }

  glassFront(x: number, y: number, z: number, w: number, h: number, panels: number, glassColor: string, frame: string, warmBackdrop: string | null) {
    if (warmBackdrop) {
      this.poly(
        [
          [x, y, z - 0.5],
          [x + w, y, z - 0.5],
          [x + w, y + h, z - 0.5],
          [x, y + h, z - 0.5],
        ],
        warmBackdrop,
        'none',
        0,
        0.5,
      );
    }
    this.box(x, y, z, w, h, 0.04, glassColor, shade(glassColor, 1.05), 0.58);
    for (let i = 0; i <= panels; i += 1) {
      const px = x + (w * i) / panels;
      this.line([px, y, z + 0.05], [px, y + h, z + 0.05], frame, 1.6);
    }
    this.line([x, y + h, z + 0.05], [x + w, y + h, z + 0.05], frame, 2);
    this.line([x, y, z + 0.05], [x + w, y, z + 0.05], frame, 1.8);
  }

  glassSide(x: number, y: number, z: number, d: number, h: number, panels: number, glassColor: string, frame: string, warmBackdrop: string | null) {
    if (warmBackdrop) {
      this.poly(
        [
          [x - 0.4, y, z],
          [x - 0.4, y, z + d],
          [x - 0.4, y + h, z + d],
          [x - 0.4, y + h, z],
        ],
        warmBackdrop,
        'none',
        0,
        0.5,
      );
    }
    this.box(x, y, z, 0.04, h, d, glassColor, shade(glassColor, 1.05), 0.58);
    for (let i = 0; i <= panels; i += 1) {
      const pz = z + (d * i) / panels;
      this.line([x + 0.05, y, pz], [x + 0.05, y + h, pz], frame, 1.6);
    }
    this.line([x + 0.05, y + h, z], [x + 0.05, y + h, z + d], frame, 2);
    this.line([x + 0.05, y, z], [x + 0.05, y, z + d], frame, 1.8);
  }

  railingFront(x0: number, x1: number, y: number, z: number, frame: string) {
    this.poly(
      [
        [x0, y, z],
        [x1, y, z],
        [x1, y + 1.02, z],
        [x0, y + 1.02, z],
      ],
      '#cde4e7',
      'none',
      0,
      0.36,
    );
    this.line([x0, y + 1.02, z], [x1, y + 1.02, z], frame, 1.5);
    for (let x = x0; x <= x1 + 0.1; x += (x1 - x0) / 6) {
      this.line([x, y, z], [x, y + 1.02, z], frame, 0.9);
    }
  }

  tree(x: number, z: number, scale = 1, dark = false) {
    const greens = dark
      ? ['#2f4739', '#274034', '#395242']
      : ['#68705f', '#59654f', '#7d876d'];
    const trunkH = 2.6 * scale;
    this.line([x, 0, z], [x, trunkH, z], dark ? '#262d29' : '#5d5042', 3 * scale);
    const offsets: Array<[number, number, number, string]> = [
      [-0.6, trunkH + 0.8, 0.5, greens[1]],
      [0.7, trunkH + 1.0, -0.3, greens[2]],
      [0, trunkH + 1.65, 0.1, greens[0]],
    ];
    for (const [ox, oy, oz, col] of offsets) {
      const [cx, cy] = this.project([x + ox * scale, trunkH + (oy - trunkH) * scale, z + oz * scale]);
      const r = 1.55 * scale * this.scale;
      this.nodes.push(
        <circle
          key={`tree-${this.id++}`}
          cx={cx}
          cy={cy}
          r={r}
          fill={col}
        />,
      );
      this.minX = Math.min(this.minX, cx - r);
      this.maxX = Math.max(this.maxX, cx + r);
      this.minY = Math.min(this.minY, cy - r);
      this.maxY = Math.max(this.maxY, cy + r);
    }
  }

  tub(x: number, y: number, z: number, r: number, h: number, wood: string, water: string) {
    const [bx, by] = this.project([x, y, z]);
    const [tx, ty] = this.project([x, y + h, z]);
    const rx = r * 1.2247 * this.scale;
    const ry = r * 0.7071 * this.scale;
    const key = `tub-${this.id++}`;
    const bodyPath = `M ${bx - rx} ${by} L ${tx - rx} ${ty} A ${rx} ${ry} 0 0 1 ${tx + rx} ${ty} L ${bx + rx} ${by} A ${rx} ${ry} 0 0 0 ${bx - rx} ${by} Z`;
    this.nodes.push(
      <g key={key}>
        <path d={bodyPath} fill={wood} />
        {[0.32, 0.82].map((f) => {
          const cy = by + (ty - by) * f;
          return (
            <path
              key={f}
              d={`M ${bx - rx} ${cy} A ${rx} ${ry} 0 0 0 ${bx + rx} ${cy}`}
              fill="none"
              stroke="#2c3031"
              strokeWidth={1.8}
            />
          );
        })}
        <ellipse cx={tx} cy={ty} rx={rx} ry={ry} fill={shade(wood, 1.1)} />
        <ellipse cx={tx} cy={ty} rx={rx * 0.82} ry={ry * 0.82} fill={water} />
        <ellipse cx={tx - 2} cy={ty - 4} rx={rx * 0.45} ry={ry * 0.4} fill="#ffffff" opacity="0.35" />
      </g>,
    );
  }

  viewBox(): string {
    const padX = 22;
    const padY = 18;
    const w = this.maxX - this.minX + padX * 2;
    const h = this.maxY - this.minY + padY * 2;
    return `${(this.minX - padX).toFixed(1)} ${(this.minY - padY).toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}`;
  }
}

export function FallbackIllustration({
  config,
  timeOfDay = 'day',
  caption,
  transparentSky = false,
}: FallbackProps) {
  const { nodes, viewBox, sky } = useMemo(() => {
    const facade = getFacadeInfo(config.facade);
    const frame = getFrameInfo(config.frameColor);
    const isWood = facade.kind === 'wood';
    const night = timeOfDay === 'night';
    const sunset = timeOfDay === 'sunset';

    const skyColor = night ? '#132448' : sunset ? '#ff9e6b' : timeOfDay === 'morning' ? '#e4f5ff' : '#d8efff';
    const grass = night ? '#2f523d' : sunset ? '#75965d' : '#7cc257';
    const concrete = night ? '#bcc3c4' : '#ebe7df';
    const concreteSide = night ? '#8b9397' : '#cbc6bc';
    const slabColor = concrete;
    const body = facade.color;
    const woodSoffit = night ? '#6d533b' : '#b58b5f';
    const louvers = isWood ? (facade.id === 'walnut' ? '#6e4b34' : '#9f764d') : '#85634c';
    const glassCol = night ? '#6e939d' : sunset ? '#9ea5a0' : '#89aeb6';
    const railFrame = frame.color === '#eae8e2' ? '#8b8c87' : frame.color;
    const warmInterior = night ? '#f0bd74' : sunset ? '#f4cf92' : null;

    const s = new IsoArt();

    // Основание макета — общие координаты с 3D-сценой (x ∈ [-20, 20], z ∈ [-14.5, 21.5]).
    s.box(-20, -1.15, -14.5, 40, 1.1, 36, night ? '#232b2b' : '#5c615a', grass);

    // Дальние деревья за домом.
    if (config.landscape) {
      const backTrees: Array<[number, number, number]> = [
        [-16, -11.5, 0.95],
        [-8.5, -12.5, 0.9],
        [0, -12.5, 0.88],
        [8.5, -11.8, 0.92],
        [15.2, -9.5, 0.86],
        [-17.5, -3.5, 0.9],
      ];
      for (const [tx, tz, ts] of backTrees) s.tree(tx, tz, ts, night);
      // Живая изгородь позади дома.
      s.box(-18, 0, -9.6, 33, 1.2, 0.9, night ? '#2c3f33' : '#627158');
    }

    // Гараж (опция) слева: выдвинутое нижнее крыло с воротами вперёд (z = 4.6).
    if (config.garage) {
      s.box(-13.3, 0, -3.8, 5.8, 0.4, 8.4, concreteSide);
      s.box(-13.15, 0.4, -3.65, 5.5, 2.8, 8.1, body);
      s.box(-13.4, 3.2, -3.95, 6.2, 0.22, 8.8, slabColor, concrete);
      // Фронт гаража с воротами: четыре плоскости вокруг проёма, чтобы не перекрывать створки.
      s.box(-13.3, 0.4, 4.32, 0.85, 2.8, 0.28, body);
      s.box(-8.35, 0.4, 4.32, 0.85, 2.8, 0.28, body);
      s.box(-12.45, 2.72, 4.32, 4.1, 0.48, 0.28, slabColor);
      s.box(-12.45, 0.4, 4.46, 4.1, 2.32, 0.06, night ? '#2d3438' : '#303334');
      for (let i = 1; i < 6; i += 1) {
        const y = 0.4 + (2.32 * i) / 6;
        s.line([-12.4, y, 4.55], [-8.4, y, 4.55], 'rgba(255,255,255,0.25)', 0.8);
      }
      // Подъезд на каменной брусчатке на своём участке слева (x от −14,1 до −8,5).
      s.poly(
        [
          [-14.1, 0.01, 4.6],
          [-8.5, 0.01, 4.6],
          [-8.5, 0.01, 16.5],
          [-14.1, 0.01, 16.5],
        ],
        night ? '#525b5d' : '#cfc9be',
      );
    }

    // Фундамент и бетонная площадка террасы.
    s.box(-8.0, 0, -4.6, 13.0, 0.4, 8.6, concreteSide, slabColor);
    s.box(-8.3, 0, 3.9, 13.6, 0.4, 5.05, concreteSide, slabColor);
    // Ступени к двери (x = -5.75).
    s.box(-8.15, 0, 9.0, 4.8, 0.28, 0.42, slabColor);
    s.box(-8.15, 0, 9.42, 4.8, 0.18, 0.42, slabColor);
    s.box(-8.15, 0, 9.84, 4.8, 0.09, 0.42, slabColor);

    // Дорожка из плит перед входом — на газоне слева от бассейна.
    for (let i = 0; i < 7; i += 1) {
      const z = 10.7 + i * 1.32;
      s.box(-6.95, 0, z, 2.4, 0.06, 0.88, night ? '#b0b4b3' : '#d8d2c6');
    }

    // Внутренний пол и мебель (видны сквозь стекло).
    s.box(-7.3, 0.4, -3.7, 11.5, 0.05, 7.5, woodSoffit);
    // Кухонный остров и лестница.
    s.box(-1.4, 0.45, -2.0, 2.6, 0.88, 0.95, concreteSide);
    for (let i = 0; i < 10; i += 1) {
      s.box(-3.5, 0.6 + i * 0.27, 1.8 - i * 0.34, 1.05, 0.09, 0.34, woodSoffit);
    }
    // Диван.
    s.box(0.6, 0.45, 1.9, 2.6, 0.42, 0.95, '#cfc6b8');
    if (config.turnkey) {
      s.box(0.2, 0.455, 0.45, 2.7, 0.015, 2.1, '#e85a36');
      s.box(2.7, 0.46, 0.35, 0.85, 0.42, 0.85, '#1f9168');
      s.box(-0.1, 0.46, 1.1, 0.82, 0.42, 0.82, '#2f62e8');
    }

    // Стены первого этажа.
    s.box(-7.5, 0.4, -4.0, 12.0, 3.25, 0.3, body);
    s.box(-7.5, 0.4, -3.8, 0.3, 3.25, 7.4, concrete);
    s.box(4.25, 0.4, -3.9, 0.3, 3.25, 4.05, body);
    // Левая входная часть фасада с дверью.
    s.box(-7.5, 0.4, 3.5, 3.2, 3.25, 0.32, body);
    s.box(-6.42, 0.4, 3.84, 1.3, 2.65, 0.1, night ? '#503526' : '#543928');
    s.line([-5.42, 1.2, 3.97], [-5.42, 2.3, 3.97], '#d9d3c8', 1.5);

    // Вертикальные рейки на правом фасаде.
    for (let i = 0; i < 28; i += 1) {
      const z = -3.75 + i * 0.14;
      s.box(4.58, 0.45, z, 0.13, 3.05, 0.045, louvers);
    }

    // Панорамные стёкла (перед входным блоком уже стоит стена, поэтому рисуем поверх точно в проёмах).
    s.glassFront(-4.28, 0.44, 3.78, 8.56, 3.16, 6, glassCol, frame.color, warmInterior);
    s.glassSide(4.39, 0.44, 0.2, 3.5, 3.16, 3, glassCol, frame.color, warmInterior);

    // Плита и консоль второго этажа: подшивка рисуется до плиты, чтобы остаться под ней.
    s.box(-8.25, 3.62, 3.88, 13.0, 0.03, 1.65, woodSoffit);
    s.box(-8.4, 3.65, -4.7, 13.3, 0.3, 10.3, concreteSide, slabColor);

    // Колонны лоджии.
    s.box(-8.12, 0.4, 5.2, 0.18, 3.25, 0.18, '#2b2e2d');
    s.box(1.4, 0.4, 5.2, 0.18, 3.25, 0.18, '#2b2e2d');

    // Верхний этаж: единый объём с глубоким балконом, стеклянной стеной и мастер-блоком.
    s.box(-8.22, 3.95, -4.45, 12.95, 2.85, 5.65, body); // задняя часть этажа (до z = 1.2)
    // Интерьер спален за балконным стеклом.
    if (warmInterior) {
      s.poly(
        [
          [-7.9, 4.0, 2.4],
          [1.45, 4.0, 2.4],
          [1.45, 6.7, 2.4],
          [-7.9, 6.7, 2.4],
        ],
        warmInterior,
        'none',
        0,
        night ? 0.75 : 0.4,
      );
    }
    s.glassFront(-8.0, 3.96, 4.35, 9.56, 2.78, 7, glassCol, frame.color, null);
    // Мастер-блок справа — нижняя плоскость точно на полу 3.95, верх ровно по отметке 6.80.
    s.box(1.6, 3.95, -0.4, 3.15, 2.85, 5.78, body);
    // Боковое окно мастер-блока на грани x = 4.75.
    s.box(4.74, 4.25, 0.5, 0.05, 2.18, 3.7, glassCol, glassCol, 0.7);
    s.line([4.8, 4.25, 0.5], [4.8, 6.43, 0.5], frame.color, 1.6);
    for (let i = 1; i < 3; i += 1) {
      const z = 0.5 + (3.7 * i) / 3;
      s.line([4.8, 4.25, z], [4.8, 6.43, z], frame.color, 1.4);
    }
    // Акцентные ламели на переднем торце мастер-блока.
    for (let i = 0; i < 9; i += 1) {
      s.box(1.72 + i * 0.12, 4.0, 5.33, 0.05, 2.72, 0.12, louvers);
    }

    // Ограждение балкона по кромке плиты (z = 5.58).
    s.railingFront(-8.12, 1.56, 3.95, 5.58, railFrame);

    // ЕДИНАЯ плоская крыша с четырьмя парапетами и фонарями — без двойных пересекающихся крыш.
    s.box(-8.5, 6.8, -4.8, 13.5, 0.24, 10.5, concreteSide, slabColor);
    s.box(-8.5, 7.04, -4.8, 13.5, 0.32, 0.2, slabColor);
    s.box(-8.5, 7.04, 5.5, 13.5, 0.32, 0.2, slabColor);
    s.box(-8.5, 7.04, -4.6, 0.2, 0.32, 10.1, slabColor);
    s.box(4.8, 7.04, -4.6, 0.2, 0.32, 10.1, slabColor);
    for (const x of [-5.4, -1.8]) {
      s.box(x, 7.04, -1.5, 1.5, 0.14, 1.1, frame.color, night ? '#566e78' : '#87a8b0');
    }
    if (config.solar) {
      for (const x of [-6.3, -3.3, -0.3, 2.7]) {
        for (const z of [1.2, 2.85]) {
          s.box(x - 0.95, 7.06, z - 0.52, 1.9, 0.14, 1.04, '#183f8a', '#2468d8');
          s.line([x, 7.22, z - 0.5], [x, 7.22, z + 0.5], '#9bc2ff', 0.8);
        }
      }
    }

    // Терраса с перголой, столом и диваном (опция).
    if (config.terrace) {
      s.box(-7.6, 0.4, 4.15, 12.6, 0.06, 4.75, woodSoffit);
      for (const px of [-6.35, -2.55]) {
        for (const pz of [5.3, 8.3]) {
          s.box(px, 0.45, pz, 0.1, 2.5, 0.1, '#292d2c');
        }
      }
      for (let i = 0; i < 16; i += 1) {
        const x = -6.28 + i * 0.214;
        s.line([x, 2.98, 5.2], [x, 2.98, 8.45], louvers, 2.2);
      }
      // Обеденный стол и кресла.
      s.box(-5.5, 1.15, 6.25, 2.1, 0.08, 1.05, '#dfd7c9');
      s.line([-5.3, 0.45, 6.4], [-5.3, 1.15, 6.4], '#2c2f2e', 1.6);
      s.line([-3.6, 0.45, 7.15], [-3.6, 1.15, 7.15], '#2c2f2e', 1.6);
      s.box(1.5, 0.46, 6.5, 2.6, 0.34, 0.9, '#dfd8cc');
      s.box(1.5, 0.8, 6.52, 2.6, 0.45, 0.2, '#cfc6b8');
    }

    // Шезлонги на деревянной палубе справа от бассейна — идут вместе с террасой.
    if (config.terrace) {
      s.box(10.3, 0, 10.1, 3.3, 0.08, 4.6, woodSoffit);
      for (const z of [10.8, 12.35, 13.9]) {
        s.box(11.1, 0.08, z, 1.7, 0.14, 0.64, woodSoffit);
        s.box(11.15, 0.22, z + 0.05, 1.2, 0.08, 0.54, '#efeae1');
      }
    }

    // Бассейн с бортиками и водой (опция) — на своём месте справа от пешеходной дорожки.
    if (config.pool) {
      const wx = -1.2;
      const wz = 10.6;
      s.box(wx - 0.42, 0, wz - 0.42, 11.44, 0.22, 0.42, '#e3d9c7');
      s.box(wx - 0.42, 0, wz + 3.6, 11.44, 0.22, 0.42, '#e3d9c7');
      s.box(wx - 0.42, 0, wz, 0.42, 0.22, 3.6, '#e3d9c7');
      s.box(wx + 10.6, 0, wz, 0.42, 0.22, 3.6, '#e3d9c7');
      const waterColor = night
        ? config.lighting
          ? '#2dd4f5'
          : '#1f5973'
        : sunset
          ? '#4ab3c2'
          : '#21c8db';
      s.poly(
        [
          [wx, 0.14, wz],
          [wx + 10.6, 0.14, wz],
          [wx + 10.6, 0.14, wz + 3.6],
          [wx, 0.14, wz + 3.6],
        ],
        waterColor,
        '#3f8491',
        0.6,
        night ? 0.95 : 0.92,
      );
      for (let i = 0; i < 3; i += 1) {
        s.line([wx + 1.2 + i * 2.6, 0.16, wz + 0.9], [wx + 2.5 + i * 2.6, 0.16, wz + 1.4], 'rgba(255,255,255,0.45)', 0.9);
      }
    }

    // Купель с подогревом на деревянной палубе справа (опция).
    if (config.hotTub) {
      s.box(10.1, 0, 2.7, 4.2, 0.14, 4.2, woodSoffit);
      s.tub(12.2, 0.14, 4.8, 1.18, 1.04, woodSoffit, night ? '#39bfd6' : '#32cadc');
    }

    // Цветные цветочные кадки вдоль дорожки при включённом ландшафте.
    if (config.landscape) {
      for (const x of [-7.95, -2.65]) {
        for (const z of [10.8, 13.2, 15.6]) {
          s.box(x - 0.24, 0, z - 0.24, 0.48, 0.35, 0.48, woodSoffit);
          const pts: V3[] = [
            [x - 0.22, 0.45, z],
            [x, 0.68, z],
            [x + 0.22, 0.45, z],
            [x, 0.38, z - 0.22],
            [x, 0.38, z + 0.22],
          ];
          const colors = ['#ff4f6d', '#ffbe1f', '#b94df0', '#ff7433'];
          pts.forEach((pt, index) => {
            s.poly(
              [
                [pt[0] - 0.1, pt[1], pt[2] - 0.1],
                [pt[0] + 0.1, pt[1], pt[2] - 0.1],
                [pt[0] + 0.1, pt[1], pt[2] + 0.1],
                [pt[0] - 0.1, pt[1], pt[2] + 0.1],
              ],
              colors[(index + Math.round(z)) % colors.length],
            );
          });
        }
      }
    }

    // Кусты, камни и ближние деревья по краям участка (не закрывают главный фасад).
    if (config.landscape) {
      for (const [sx, sz] of [
        [-14.8, 6.2],
        [-14.2, 8.0],
        [12.8, 3.2],
        [13.6, -1.0],
        [-4.0, -5.8],
        [2.0, -5.8],
      ]) {
        s.box(sx - 0.5, 0, sz - 0.5, 1.0, 0.65, 1.0, night ? '#364b3c' : '#6d795d');
      }
      for (const [rx, rz] of [
        [-16.2, 11.0],
        [14.8, 4.4],
        [14.5, -4.2],
      ]) {
        s.box(rx, 0, rz, 1.0, 0.48, 0.8, night ? '#687176' : '#b9b3a7');
      }
      s.tree(-16.5, 8.6, 0.88, night);
    }

    // Архитектурная подсветка: световые линии под консолью, ступени и световые пятна.
    if (config.lighting) {
      const glow = night ? '#ffd082' : sunset ? '#ffd28e' : '#e6be84';
      s.line([-8.2, 3.63, 5.58], [4.7, 3.63, 5.58], glow, night ? 3 : 1.7);
      s.line([-5.75 - 2.2, 0.29, 9.43], [-5.75 + 2.2, 0.29, 9.43], glow, night ? 2.2 : 1.3);
      s.line([-5.75 - 2.2, 0.19, 9.84], [-5.75 + 2.2, 0.19, 9.84], glow, night ? 2.2 : 1.3);
      // Садовые светильники на газоне вдоль дорожки.
      for (const z of [11.4, 13.4, 15.4, 17.4]) {
        for (const x of [-7.25, -4.25]) {
          s.line([x, 0, z], [x, 0.7, z], night ? '#2a2e2d' : '#3a3d3c', 1.4);
          s.line([x - 0.05, 0.7, z], [x + 0.05, 0.7, z], glow, night ? 3.4 : 2.2);
        }
      }
    }

    return { nodes: s.nodes, viewBox: s.viewBox(), sky: skyColor };
  }, [config, timeOfDay]);

  return (
    <svg
      viewBox={viewBox}
      preserveAspectRatio="xMidYMid meet"
      className="h-full w-full select-none"
      role="img"
      aria-label="Архитектурная изометрия виллы MONOLITH 01"
      style={{ background: transparentSky ? 'transparent' : sky }}
    >
      {nodes}
      {caption && (
        <text
          x={Number(viewBox.split(' ')[0]) + 6}
          y={Number(viewBox.split(' ')[1]) + Number(viewBox.split(' ')[3]) - 8}
          fill={timeOfDay === 'night' ? '#F5F3EE' : '#101110'}
          opacity="0.62"
          fontFamily="Manrope, Arial, sans-serif"
          fontSize={Number((Number(viewBox.split(' ')[2]) * 0.011).toFixed(1))}
          letterSpacing="1.5"
        >
          {caption}
        </text>
      )}
    </svg>
  );
}
