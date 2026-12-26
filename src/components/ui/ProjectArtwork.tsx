import type { ReactNode } from 'react';
import type { ProjectItem } from '@/types';

type V3 = [number, number, number];

interface PolyOptions {
  stroke?: string;
  strokeWidth?: number;
  opacity?: number;
  dash?: string;
}

function shade(hex: string, factor: number): string {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const num = parseInt(full, 16);
  const r = Math.min(255, Math.max(0, Math.round(((num >> 16) & 255) * factor)));
  const g = Math.min(255, Math.max(0, Math.round(((num >> 8) & 255) * factor)));
  const b = Math.min(255, Math.max(0, Math.round((num & 255) * factor)));
  return `rgb(${r}, ${g}, ${b})`;
}

/**
 * Миниатюрный ортогональный изометрический конструктор сцен для каталога.
 * Каждый проект собирается из собственного набора объёмов в метрах,
 * а SVG viewBox вычисляется автоматически по габаритам конкретного дома.
 */
class IsoBuilder {
  private nodes: ReactNode[] = [];
  private minX = Infinity;
  private minY = Infinity;
  private maxX = -Infinity;
  private maxY = -Infinity;
  private counter = 0;

  constructor(private scale = 21) {}

  p([x, y, z]: V3): [number, number] {
    const px = (x - z) * 0.866 * this.scale;
    const py = ((x + z) * 0.5 - y * 1.08) * this.scale;
    this.minX = Math.min(this.minX, px);
    this.maxX = Math.max(this.maxX, px);
    this.minY = Math.min(this.minY, py);
    this.maxY = Math.max(this.maxY, py);
    return [px, py];
  }

  private trackSilent([x, y, z]: V3): [number, number] {
    return [(x - z) * 0.866 * this.scale, ((x + z) * 0.5 - y * 1.08) * this.scale];
  }

  poly(points: V3[], fill: string, opts: PolyOptions = {}) {
    const pts = points.map((pt) => this.p(pt));
    const key = `poly-${this.counter++}`;
    this.nodes.push(
      <polygon
        key={key}
        points={pts.map(([px, py]) => `${px.toFixed(1)},${py.toFixed(1)}`).join(' ')}
        fill={fill}
        fillOpacity={opts.opacity ?? 1}
        stroke={opts.stroke ?? 'none'}
        strokeWidth={opts.strokeWidth ?? 0.8}
        strokeLinejoin="round"
        strokeDasharray={opts.dash}
      />,
    );
  }

  box(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: string,
    opts: { top?: string; left?: string; right?: string; stroke?: string; opacity?: number } = {},
  ) {
    const stroke = opts.stroke ?? 'none';
    const opacity = opts.opacity ?? 1;
    // Верхняя грань
    this.poly(
      [
        [x, y + h, z],
        [x + w, y + h, z],
        [x + w, y + h, z + d],
        [x, y + h, z + d],
      ],
      opts.top ?? shade(color, 1.08),
      { stroke, strokeWidth: 0.6, opacity },
    );
    // Левая видимая грань (+Z)
    this.poly(
      [
        [x, y, z + d],
        [x + w, y, z + d],
        [x + w, y + h, z + d],
        [x, y + h, z + d],
      ],
      opts.left ?? shade(color, 0.94),
      { stroke, strokeWidth: 0.6, opacity },
    );
    // Правая видимая грань (+X)
    this.poly(
      [
        [x + w, y, z],
        [x + w, y, z + d],
        [x + w, y + h, z + d],
        [x + w, y + h, z],
      ],
      opts.right ?? shade(color, 0.8),
      { stroke, strokeWidth: 0.6, opacity },
    );
  }

  line(a: V3, b: V3, color: string, width = 1.4, dash?: string) {
    const [x1, y1] = this.p(a);
    const [x2, y2] = this.p(b);
    const key = `line-${this.counter++}`;
    this.nodes.push(
      <line
        key={key}
        x1={x1}
        y1={y1}
        x2={x2}
        y2={y2}
        stroke={color}
        strokeWidth={width}
        strokeLinecap="round"
        strokeDasharray={dash}
      />,
    );
  }

  /** Плоское стекло с отдельной заливкой и линиями рам. */
  glassBox(x: number, y: number, z: number, w: number, h: number, d: number, glass: string, frame: string) {
    this.box(x, y, z, w, h, d, glass, { opacity: 0.86, stroke: 'rgba(16,17,16,0.12)' });
    // Стойки вдоль длинной стороны
    if (w >= d) {
      const count = Math.max(2, Math.round(w / 1.35));
      for (let i = 0; i <= count; i += 1) {
        const px = x + (w * i) / count;
        this.line([px, y, z + d + 0.02], [px, y + h, z + d + 0.02], frame, 2);
      }
      this.line([x, y + h, z + d + 0.02], [x + w, y + h, z + d + 0.02], frame, 2.6);
      this.line([x, y + 0.04, z + d + 0.02], [x + w, y + 0.04, z + d + 0.02], frame, 2.4);
    } else {
      const count = Math.max(2, Math.round(d / 1.35));
      for (let i = 0; i <= count; i += 1) {
        const pz = z + (d * i) / count;
        this.line([x + w + 0.02, y, pz], [x + w + 0.02, y + h, pz], frame, 2);
      }
      this.line([x + w + 0.02, y + h, z], [x + w + 0.02, y + h, z + d], frame, 2.6);
      this.line([x + w + 0.02, y + 0.04, z], [x + w + 0.02, y + 0.04, z + d], frame, 2.4);
    }
  }

  railingX(x0: number, x1: number, z: number, y: number, h = 0.95, frame = '#2a2d2c') {
    this.poly(
      [
        [x0, y, z],
        [x1, y, z],
        [x1, y + h, z],
        [x0, y + h, z],
      ],
      '#cde2e5',
      { opacity: 0.42, stroke: 'rgba(255,255,255,0.5)', strokeWidth: 0.5 },
    );
    this.line([x0, y + h, z], [x1, y + h, z], frame, 1.8);
    const count = Math.max(1, Math.round((x1 - x0) / 1.8));
    for (let i = 0; i <= count; i += 1) {
      const x = x0 + ((x1 - x0) * i) / count;
      this.line([x, y, z], [x, y + h, z], frame, 1);
    }
  }

  deciduousTree(x: number, z: number, height = 4.8, radius = 1.8, colors = ['#737e63', '#68735a', '#889377']) {
    // Мягкая тень на газоне
    const [sx, sy] = this.trackSilent([x + 0.5, 0.02, z - 0.4]);
    const key = `shadow-${this.counter++}`;
    this.nodes.push(
      <ellipse
        key={key}
        cx={sx}
        cy={sy}
        rx={radius * this.scale * 0.95}
        ry={radius * this.scale * 0.52}
        fill="#101110"
        opacity="0.12"
      />,
    );
    this.line([x, 0, z], [x, height * 0.55, z], '#5b4e40', 4);
    const [cx, cy] = this.p([x, height * 0.78, z]);
    const [lx, ly] = this.p([x - radius * 0.45, height * 0.68, z + radius * 0.35]);
    const [rx, ry] = this.p([x + radius * 0.5, height * 0.72, z - radius * 0.3]);
    const k2 = `crown-${this.counter++}`;
    this.nodes.push(
      <g key={k2}>
        <circle cx={lx} cy={ly} r={radius * this.scale * 0.72} fill={colors[1]} />
        <circle cx={rx} cy={ry} r={radius * this.scale * 0.76} fill={colors[2]} />
        <circle cx={cx} cy={cy} r={radius * this.scale * 0.92} fill={colors[0]} />
      </g>,
    );
  }

  pineTree(x: number, z: number, height = 6.5, width = 2.6) {
    const [sx, sy] = this.trackSilent([x, 0, z]);
    const key = `pshadow-${this.counter++}`;
    this.nodes.push(
      <ellipse
        key={key}
        cx={sx}
        cy={sy}
        rx={width * this.scale * 0.45}
        ry={width * this.scale * 0.22}
        fill="#101110"
        opacity="0.14"
      />,
    );
    this.line([x, 0, z], [x, height * 0.45, z], '#4a3e33', 3.5);
    // Ярусные хвойные силуэты
    for (let tier = 0; tier < 3; tier += 1) {
      const baseY = height * (0.22 + tier * 0.2);
      const topY = height * (0.62 + tier * 0.17);
      const half = (width / 2) * (1 - tier * 0.25);
      this.poly(
        [
          [x - half, baseY, z],
          [x, topY, z],
          [x + half, baseY, z],
        ],
        ['#526451', '#5c6e59', '#465848'][tier],
      );
    }
  }

  renderViewBox(pad = 46): string {
    const width = Math.max(420, this.maxX - this.minX + pad * 2);
    const height = Math.max(340, this.maxY - this.minY + pad * 2);
    const x = this.minX - pad - (width - (this.maxX - this.minX) - pad * 2) / 2;
    const y = this.minY - pad - (height - (this.maxY - this.minY) - pad * 2) / 2;
    return `${x.toFixed(1)} ${y.toFixed(1)} ${width.toFixed(1)} ${height.toFixed(1)}`;
  }

  render(): ReactNode {
    return this.nodes;
  }
}

function buildMonolith(p: ProjectItem['palette']): { viewBox: string; nodes: ReactNode } {
  const s = new IsoBuilder(21);
  // Плита участка
  s.box(-10.5, -0.7, -7, 22, 0.5, 20, '#6e7563', { top: '#8a9578' });
  // Терраса: бетонное основание и деревянный настил перед панорамой
  s.box(-8.2, 0, 3.8, 14, 0.3, 5.5, '#d8d3c8');
  s.box(-6.4, 0.3, 4.0, 11.4, 0.05, 4.8, '#b68e62');

  // Фоновые деревья
  s.deciduousTree(-8, -5, 5.2, 1.7);
  s.deciduousTree(-3, -5.8, 4.8, 1.55);
  s.deciduousTree(6, -5.5, 5.4, 1.8);
  s.deciduousTree(8.5, -1.5, 4.6, 1.5);

  // Блок входа и стены первого этажа
  s.box(-6, 0.3, -3.6, 11, 3.2, 0.4, p.wall);
  s.box(-6, 0.3, 3.3, 3.2, 3.2, 0.45, p.wall);
  // Деревянный портал и входная дверь
  s.box(-5.35, 0.3, 3.76, 1.3, 2.65, 0.12, p.accent);
  s.box(-5.35, 0.3, 3.7, 1.6, 2.8, 0.08, '#262927');
  s.box(-5.25, 0.3, 3.86, 1.1, 2.6, 0.06, '#4f3626');
  // Рейки на входном блоке
  for (let i = 0; i < 9; i += 1) {
    s.line([-5.9 + i * 0.32, 0.3, 3.83], [-5.9 + i * 0.32, 3.5, 3.83], p.accent, 2.2);
  }

  // Панорамные стёкла первого этажа
  s.glassBox(-2.8, 0.3, 3.45, 7.3, 3.05, 0.18, p.glass, '#252826');
  s.box(4.65, 0.3, -3.6, 0.35, 3.2, 2.2, p.wall);
  s.glassBox(4.75, 0.3, -1.4, 0.18, 3.05, 4.85, p.glass, '#252826');

  // Плита консоли второго этажа
  s.box(-6.8, 3.5, -4.6, 13.1, 0.32, 10.2, p.roof);
  s.box(-6.4, 3.46, 3.6, 11.6, 0.05, 1.8, '#a87e54');

  // Верхний объём: стеклянная лоджия и массив спальни
  s.box(-6.3, 3.82, -4.2, 10.8, 2.95, 5.3, p.wall);
  s.glassBox(-6.1, 3.82, 1.08, 7.2, 2.8, 0.16, p.glass, '#252826');
  s.box(1.1, 3.82, -4.2, 3.4, 2.95, 8.3, p.wall);
  s.glassBox(4.5, 4.3, -1.4, 0.16, 2.1, 4.0, p.glass, '#252826');
  // Рейки на торце мастер-объёма
  for (let i = 0; i < 10; i += 1) {
    s.line([1.35 + i * 0.12, 3.82, 4.15], [1.35 + i * 0.12, 6.77, 4.15], p.accent, 2);
  }

  // Крыша, парапеты и фонари
  s.box(-6.9, 6.77, -4.8, 12.3, 0.26, 10.4, p.roof);
  s.box(-6.9, 7.03, -4.8, 12.3, 0.28, 0.2, p.roof);
  s.box(-6.9, 7.03, 5.4, 12.3, 0.28, 0.2, p.roof);
  s.box(-6.9, 7.03, -4.6, 0.2, 0.28, 10, p.roof);
  s.box(5.2, 7.03, -4.6, 0.2, 0.28, 10, p.roof);
  s.box(-5.8, 7.03, -3.7, 2.1, 0.16, 1.4, '#343a39', { top: '#7799a2' });
  s.box(-2.2, 7.03, -3.7, 2.1, 0.16, 1.4, '#343a39', { top: '#7799a2' });

  // Колонны и балконные ограждения
  s.line([-6.4, 0.3, 5.0], [-6.4, 3.5, 5.0], '#282b2a', 4);
  s.line([1.0, 0.3, 5.0], [1.0, 3.5, 5.0], '#282b2a', 4);
  s.railingX(-6.7, 1.1, 5.45, 3.82, 1.0, '#333634');

  // Ступени и мебель террасы
  s.box(-3, 0.0, 9.3, 5, 0.1, 0.5, '#dcd7cc');
  s.box(-3, 0.0, 9.75, 5, 0.2, 0.5, '#d5d0c5');
  s.box(0.8, 0.3, 4.6, 2.4, 0.35, 1.0, '#e5dfd3');
  s.box(0.8, 0.65, 4.65, 2.4, 0.32, 0.22, '#d4cbbd');
  s.box(2.8, 0.3, 7.2, 1.0, 0.35, 0.7, '#b68d62');

  // Шезлонги и бассейн
  for (const z of [7.3, 8.8]) {
    s.box(7.3, 0.05, z, 2.0, 0.18, 0.75, '#a87e54');
    s.box(7.4, 0.23, z + 0.05, 1.3, 0.1, 0.65, '#efeae1');
  }
  s.box(-3.5, 0, 11.0, 11.4, 0.16, 0.45, '#e5ddce');
  s.box(-3.5, 0, 14.55, 11.4, 0.16, 0.45, '#e5ddce');
  s.poly(
    [
      [-3.5, 0.06, 11.45],
      [7.9, 0.06, 11.45],
      [7.9, 0.06, 14.55],
      [-3.5, 0.06, 14.55],
    ],
    '#5f9ea8',
    { stroke: '#4b8c97', strokeWidth: 1 },
  );
  for (let i = 0; i < 4; i += 1) {
    s.line([-2.5 + i * 2.5, 0.08, 12], [-1.6 + i * 2.5, 0.08, 12.4], 'rgba(255,255,255,0.45)', 1.2);
  }

  return { viewBox: s.renderViewBox(48), nodes: s.render() };
}

function buildNord(p: ProjectItem['palette']): { viewBox: string; nodes: ReactNode } {
  const s = new IsoBuilder(21);
  // Лесной участок
  s.box(-11, -0.6, -8.5, 22, 0.6, 20, '#6f7b67', { top: '#8a967e' });

  // Сосны на заднем плане
  s.pineTree(-9, -6.5, 8, 3.2);
  s.pineTree(-4.5, -7.5, 7, 2.8);
  s.pineTree(1.5, -7, 8.5, 3.3);
  s.pineTree(7.5, -5, 7.4, 3.0);
  s.pineTree(9.5, -0.5, 6.5, 2.6);

  // Каменный цоколь
  s.box(-8.2, 0, -3.8, 12.6, 0.35, 7.6, '#6b6a64');

  // Длинный объём бара с вертикальной деревянной обшивкой
  s.box(-8, 0.35, -3.5, 12, 2.95, 7, p.wall, {
    left: shade(p.wall, 1.02),
    right: shade(p.wall, 0.88),
  });
  // Вертикальные доски на фронте +Z
  for (let x = -7.9; x <= 4; x += 0.22) {
    s.line([x, 0.35, 3.52], [x, 3.3, 3.52], 'rgba(38,26,17,0.28)', 0.9);
  }

  // Двускатная крыша с разной высотой карнизов
  // Северный скат (дальний)
  s.poly(
    [
      [-8.6, 2.75, -4.3],
      [4.6, 2.75, -4.3],
      [4.6, 6.7, 0.2],
      [-8.6, 6.7, 0.2],
    ],
    shade(p.roof, 0.92),
  );
  // Фронтон справа (+X) — пентакль с витражным стеклом до конька
  s.poly(
    [
      [4.0, 0.35, -3.5],
      [4.0, 2.78, -3.5],
      [4.0, 6.25, 0.2],
      [4.0, 3.25, 3.5],
      [4.0, 0.35, 3.5],
    ],
    shade(p.wall, 0.92),
  );
  s.poly(
    [
      [4.04, 0.45, -2.85],
      [4.04, 2.6, -2.85],
      [4.04, 5.42, 0.2],
      [4.04, 2.95, 2.85],
      [4.04, 0.45, 2.85],
    ],
    p.glass,
    { stroke: '#232726', strokeWidth: 2 },
  );
  // Внутренний тёплый свет за витражом
  s.poly(
    [
      [4.06, 0.55, -1.3],
      [4.06, 2.5, -1.3],
      [4.06, 3.3, 0.2],
      [4.06, 2.9, 1.4],
      [4.06, 0.55, 1.4],
    ],
    '#c9b58c',
    { opacity: 0.35 },
  );
  // Стойки витражного фронтона
  for (const z of [-1.9, -0.95, 0.2, 1.35, 2.2]) {
    const roofH = z <= 0.2 ? 2.6 + ((z + 2.85) / 3.05) * 2.82 : 5.42 - ((z - 0.2) / 2.65) * 2.47;
    s.line([4.08, 0.45, z], [4.08, roofH - 0.05, z], '#222524', 2.5);
  }

  // Южный видимый скат крыши со стоячим фальцем
  s.poly(
    [
      [-8.6, 3.2, 4.45],
      [4.65, 3.2, 4.45],
      [4.65, 6.7, 0.2],
      [-8.6, 6.7, 0.2],
    ],
    p.roof,
    { stroke: '#1f2323', strokeWidth: 1 },
  );
  for (let x = -8.35; x <= 4.4; x += 0.48) {
    s.line([x, 3.2, 4.45], [x, 6.7, 0.2], '#3b4242', 1.15);
  }
  s.line([-8.6, 6.7, 0.2], [4.7, 6.7, 0.2], '#1c2020', 3);
  // Фальцевый снегозадержатель — тонкая графичная линия
  s.line([-8.4, 4.35, 3.45], [4.4, 4.35, 3.45], '#3d4545', 2);

  // Панорамная лента гостиной вдоль террасы
  s.glassBox(-6.6, 0.35, 3.5, 5.6, 2.5, 0.14, p.glass, '#222524');

  // Чёрный печной дымоход
  s.box(-3.4, 5.6, -0.6, 0.42, 1.5, 0.42, '#222626');

  // Крытая веранда вдоль южного фасада с деревянной палубой
  s.box(-8.6, 0, 3.5, 10.2, 0.32, 4.8, '#b38d65');
  for (let x = -8.4; x <= 1.4; x += 0.42) {
    s.line([x, 0.33, 3.55], [x, 0.33, 8.25], 'rgba(70,48,30,0.25)', 0.9);
  }
  // Стойки веранды и деревянные ламели козырька
  for (const x of [-8.3, -4.9, -1.4]) {
    s.line([x, 0.32, 7.8], [x, 2.75, 7.8], '#292d2c', 3.5);
  }
  s.line([-8.5, 2.78, 7.8], [-1.2, 2.78, 7.8], '#292d2c', 4.5);
  for (let x = -8.3; x <= -1.4; x += 0.42) {
    s.line([x, 2.82, 3.6], [x, 2.82, 8.0], '#87664b', 2.6);
  }
  // Уличный стол и лавки
  s.box(-5.8, 0.32, 5.0, 2.4, 0.75, 0.95, '#d6cfc3');
  s.box(-5.6, 0.32, 4.2, 2.0, 0.42, 0.35, '#785b43');
  s.box(-5.6, 0.32, 6.3, 2.0, 0.42, 0.35, '#785b43');

  // Валуны и травы северного ландшафта
  s.box(5.5, 0, 5.8, 1.5, 0.75, 1.2, '#8d8d85');
  s.box(6.6, 0, 6.4, 0.9, 0.5, 0.8, '#a3a399');
  s.deciduousTree(7.6, 3.0, 3.6, 1.2, ['#79876a', '#6c7a5e', '#8b9878']);

  return { viewBox: s.renderViewBox(52), nodes: s.render() };
}

function buildVista(p: ProjectItem['palette']): { viewBox: string; nodes: ReactNode } {
  const s = new IsoBuilder(19);
  // Нижний участок на склоне
  s.box(-11, -0.7, -10, 24, 0.7, 28, '#778366', { top: '#8f9a7d' });

  // Дальние деревья на горизонте склона
  s.deciduousTree(-10, -10, 5.5, 1.8);
  s.deciduousTree(-3, -11, 5.0, 1.6);
  s.deciduousTree(7, -9.5, 5.8, 1.9);
  s.deciduousTree(11.5, -5, 5.2, 1.7);

  // Каменные террасные стилобаты рельефа
  s.box(-10, 0, -9, 17, 2.6, 10.5, '#a99e8c'); // верхняя платформа до y=2.6
  s.box(-9, 0, -1.2, 20, 1.3, 12.2, '#b5aa97'); // средняя платформа до y=1.3

  // ПАВИЛЬОН 1 — верхний, высоко на каменном постаменте
  s.box(-8.5, 2.6, -8.2, 9.8, 2.85, 4.8, p.wall);
  s.glassBox(-7.8, 2.6, -3.42, 8.4, 2.6, 0.16, p.glass, '#2b2d2c');
  s.box(-9.1, 5.45, -8.8, 11, 0.26, 6.8, p.roof);
  // Эксплуатируемая крыша верхнего павильона с открытым контурам
  s.railingX(-9.0, 1.8, -2.1, 5.71, 0.9, '#343736');
  s.box(-6.5, 5.71, -6.2, 3.2, 0.45, 0.85, '#e2dbcf');

  // Открытая верхняя терраса перед верхним павильоном
  s.box(-8.6, 2.6, -3.4, 10.6, 0.08, 3.1, '#bc9569');
  s.railingX(-8.5, 1.8, -0.35, 2.68, 0.95);

  // ПАВИЛЬОН 2 — средний ярус со широкой панорамой и собственной крышей-террасой
  s.box(-6.8, 1.3, -2.6, 12.4, 2.85, 5.6, p.wall);
  s.glassBox(-6.1, 1.3, 2.96, 10.8, 2.6, 0.16, p.glass, '#2b2d2c');
  s.box(5.4, 1.3, -2.4, 0.18, 2.6, 5.0, p.wall);
  s.glassBox(5.48, 1.75, -1.6, 0.14, 1.9, 3.6, p.glass, '#2b2d2c');
  s.box(-7.5, 4.15, -3.2, 13.8, 0.26, 7.4, p.roof);

  // Средняя открытая терраса с деревянным настилом и перголой
  s.box(-8.6, 1.3, 3.0, 17.8, 0.06, 6.5, '#b99062');
  s.railingX(-8.4, 8.8, 9.35, 1.36, 1.0);
  for (const x of [-7.8, -3.8]) {
    s.line([x, 1.36, 4.2], [x, 3.8, 4.2], '#363937', 3);
    s.line([x, 1.36, 8.6], [x, 3.8, 8.6], '#363937', 3);
  }
  for (let x = -7.8; x <= -3.6; x += 0.38) {
    s.line([x, 3.82, 3.8], [x, 3.82, 9.0], '#946f4d', 2.5);
  }

  // Лестницы между уровнями рельефа (белый бетон)
  for (let i = 0; i < 6; i += 1) {
    s.box(3.6, 1.3 + i * 0.22, 0.4 - i * 0.42, 2.2, 0.22, 0.45, '#e5e0d6');
  }
  for (let i = 0; i < 5; i += 1) {
    s.box(6.4, i * 0.26, 11.2 - i * 0.48, 2.4, 0.26, 0.5, '#ded9ce');
  }

  // Нижняя терраса у кромки склона и зеркальный бассейн
  s.box(-4.5, 0, 9.5, 11, 0.22, 6.5, '#d5cfc3');
  s.poly(
    [
      [-2.8, 0.26, 11.2],
      [6.8, 0.26, 11.2],
      [6.8, 0.26, 15.2],
      [-2.8, 0.26, 15.2],
    ],
    '#5e9ba5',
    { stroke: '#d5cfc3', strokeWidth: 4 },
  );
  // Панорамная кромка безбортного бассейна
  s.line([-2.8, 0.27, 15.2], [6.8, 0.27, 15.2], '#9fd0d7', 2.5);

  // Высокие злаки и кусты на склоне справа
  s.deciduousTree(11.5, 7.8, 4.4, 1.45, ['#758166', '#667258', '#889476']);
  for (let i = 0; i < 6; i += 1) {
    s.box(9.8 + (i % 3) * 1.3, 0, 13.5 + Math.floor(i / 3) * 1.4, 0.9, 0.65, 0.9, '#7e8a6a');
  }

  return { viewBox: s.renderViewBox(52), nodes: s.render() };
}

function buildAura(p: ProjectItem['palette']): { viewBox: string; nodes: ReactNode } {
  const s = new IsoBuilder(21);
  // Спокойный садовый участок
  s.box(-10.5, -0.6, -9, 22, 0.6, 23, '#879273', { top: '#a3ad8c' });
  // Деревья на внешнем контуре участка
  s.deciduousTree(-9.5, -7.5, 5.6, 1.7, ['#768368', '#68765b', '#889475']);
  s.deciduousTree(-2.5, -8.2, 5.0, 1.5);
  s.deciduousTree(7.5, -6.8, 5.2, 1.6);
  s.deciduousTree(9.5, 10.8, 4.2, 1.4);

  const plaster = p.wall;
  const wood = p.accent;
  const roofCol = p.roof;

  // Глухие уличные стены — приватность дома снаружи
  s.box(-7.5, 0, -6, 13, 3.1, 0.35, plaster); // северная стена
  s.box(-7.5, 0, -6, 0.35, 3.1, 14.2, plaster); // западная стена

  // ПЕРВОЕ КРЫЛО (задний павильон вдоль сада): внутренняя стеклянная стена смотрит во двор
  s.box(-7.2, 0, -5.7, 12.4, 2.9, 4.6, plaster); // ядро крыла до z=-1.1
  s.glassBox(-6.8, 0.08, -1.12, 11.4, 2.85, 0.16, p.glass, '#383a38');
  // Тёплые деревянные простенки между порталами во внутреннем дворе
  for (const x of [-6.9, -3.2, 0.5, 4.2]) {
    s.box(x, 0, -0.78, 0.38, 3.05, 0.42, wood);
  }

  // Боковой торец заднего крыла с трапецией односкатной крыши
  s.poly(
    [
      [5.2, 0, -5.8],
      [5.2, 5.32, -5.8],
      [5.2, 3.18, 0.2],
      [5.2, 0, 0.2],
    ],
    shade(plaster, 0.84),
  );

  // ВТОРОЕ КРЫЛО (левый павильон вдоль дворика) — стеклянный контур обращён в сад
  s.box(-7.15, 0, -0.4, 4.3, 2.9, 8.8, plaster);
  s.glassBox(-2.86, 0.08, 0.2, 0.16, 2.8, 7.8, p.glass, '#383a38');
  // Спальные ламели на внешнем южном торце крыла
  for (let x = -7.3; x <= -2.9; x += 0.26) {
    s.line([x, 0.2, 8.42], [x, 2.85, 8.42], wood, 1.8);
  }
  // Передняя боковая стена левого крыла под скатом крыши
  s.poly(
    [
      [-7.5, 0, 8.4],
      [-2.5, 0, 8.4],
      [-2.5, 3.15, 8.4],
      [-7.5, 4.95, 8.4],
    ],
    shade(plaster, 0.95),
  );

  // ОДНОСКАТНАЯ КРЫША ЗАДНЕГО КРЫЛА: от улицы вверх (пик y=5.5)
  s.poly(
    [
      [-7.95, 5.55, -6.65],
      [5.95, 5.55, -6.65],
      [5.95, 3.22, 0.55],
      [-7.95, 3.22, 0.55],
    ],
    roofCol,
    { stroke: '#9b9386', strokeWidth: 1 },
  );
  for (let x = -7.7; x <= 5.7; x += 0.62) {
    s.line([x, 5.55, -6.65], [x, 3.22, 0.55], '#bdb4a6', 1);
  }

  // ОДНОСКАТНАЯ КРЫША ЛЕВОГО КРЫЛА: встречный скат к двору (образует световую «бабочку»)
  s.poly(
    [
      [-8.05, 4.95, -0.6],
      [-8.05, 4.95, 8.95],
      [-2.15, 3.18, 8.95],
      [-2.15, 3.18, -0.6],
    ],
    shade(roofCol, 0.97),
    { stroke: '#9b9386', strokeWidth: 1 },
  );
  for (let z = -0.3; z <= 8.6; z += 0.62) {
    s.line([-8.05, 4.95, z], [-2.15, 3.18, z], '#c7bfb1', 1);
  }
  // Световой фонарь над стыком двух скатов во дворе
  s.poly(
    [
      [-7.6, 3.25, -0.5],
      [5.5, 3.25, -0.5],
      [5.5, 3.48, -0.5],
      [-7.6, 3.48, -0.5],
    ],
    p.glass,
  );

  // Двор: деревянная палуба, каменная плита, зеркало воды и одно дерево
  s.box(-2.5, 0, -1.1, 7.4, 0.14, 9.5, '#b68e61');
  for (let x = -2.3; x <= 4.8; x += 0.36) {
    s.line([x, 0.145, -0.5], [x, 0.145, 8.3], 'rgba(74,48,25,0.24)', 0.9);
  }
  // Водное зеркало в каменной раме
  s.poly(
    [
      [-0.6, 0.16, 1.2],
      [3.4, 0.16, 1.2],
      [3.4, 0.16, 3.4],
      [-0.6, 0.16, 3.4],
    ],
    '#76aab0',
    { stroke: '#e9e2d6', strokeWidth: 5 },
  );
  // Бетонные плитки к дереву в центре двора
  s.poly(
    [
      [0.4, 0.16, 4.2],
      [3.8, 0.16, 4.2],
      [3.8, 0.16, 7.6],
      [0.4, 0.16, 7.6],
    ],
    '#e3ddd2',
  );
  s.deciduousTree(2.2, 5.9, 4.9, 1.55, ['#788563', '#6a7857', '#8b9872']);
  // Скамейки и лежак в саду двора
  s.box(-1.8, 0.14, 4.8, 1.4, 0.4, 0.45, wood);
  s.box(4.2, 0.14, 1.4, 0.8, 0.32, 2.0, wood);
  s.box(4.2, 0.14, 4.0, 0.8, 0.32, 2.0, wood);

  return { viewBox: s.renderViewBox(50), nodes: s.render() };
}

const BUILDERS = {
  monolith: buildMonolith,
  nord: buildNord,
  vista: buildVista,
  aura: buildAura,
};

export function ProjectArtwork({
  project,
  className = '',
}: {
  project: ProjectItem;
  className?: string;
}) {
  const { viewBox, nodes } = BUILDERS[project.artwork](project.palette);
  return (
    <div
      className={`flex items-center justify-center overflow-hidden ${className}`}
      style={{ backgroundColor: project.palette.sky }}
    >
      <svg
        viewBox={viewBox}
        preserveAspectRatio="xMidYMid meet"
        className="h-full w-full transition-transform duration-700 ease-out group-hover:scale-[1.035]"
        role="img"
        aria-label={`${project.code} — архитектурный проект — иллюстрация`}
      >
        {nodes}
      </svg>
    </div>
  );
}
