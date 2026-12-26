import type { ReactNode } from 'react';

interface PlanProps {
  artwork: 'monolith' | 'nord' | 'vista' | 'aura';
  floor?: number;
}

const INK = '#101110';
const WALL = '#101110';
const GLASS = '#5c858e';

function L({
  x1,
  y1,
  x2,
  y2,
  w = 7,
  color = WALL,
  dash,
}: {
  x1: number | string;
  y1: number | string;
  x2: number | string;
  y2: number | string;
  w?: number;
  color?: string;
  dash?: string;
}) {
  return (
    <line
      x1={x1}
      y1={y1}
      x2={x2}
      y2={y2}
      stroke={color}
      strokeWidth={w}
      strokeDasharray={dash}
      strokeLinecap="square"
    />
  );
}

function Label({ x, y, text, area, dark = false }: { x: number; y: number; text: string; area?: string; dark?: boolean }) {
  return (
    <g textAnchor="middle">
      <text
        x={x}
        y={y}
        fontFamily="Manrope, Arial, sans-serif"
        fontSize="11.5"
        fontWeight="600"
        fill={dark ? '#68705F' : '#101110'}
      >
        {text}
      </text>
      {area && (
        <text
          x={x}
          y={y + 15}
          fontFamily="Manrope, Arial, sans-serif"
          fontSize="10"
          fill="#6e7069"
        >
          {area}
        </text>
      )}
    </g>
  );
}

function Bed({ x, y, w = 54, h = 66 }: { x: number; y: number; w?: number; h?: number }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill="#e8e3d9" stroke="#b6b0a4" strokeWidth="1" />
      <rect x={x + 4} y={y + 4} width={w / 2 - 6} height={13} fill="#f7f5ef" stroke="#b6b0a4" strokeWidth="0.8" />
      <rect x={x + w / 2 + 2} y={y + 4} width={w / 2 - 6} height={13} fill="#f7f5ef" stroke="#b6b0a4" strokeWidth="0.8" />
      <line x1={x} y1={y + h * 0.4} x2={x + w} y2={y + h * 0.4} stroke="#b6b0a4" strokeWidth="1" />
    </g>
  );
}

function Sofa({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  return (
    <g fill="#e2dbd0" stroke="#b5ada0" strokeWidth="1">
      <rect x={x} y={y} width={w} height={h} rx="2" />
      <rect x={x} y={y} width={w} height={5} fill="#cfc6b7" />
    </g>
  );
}

function PlantCircle({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill="#68705F" fillOpacity="0.14" stroke="#68705F" strokeWidth="1" strokeDasharray="3 3" />
      <circle cx={x} cy={y} r={r * 0.55} fill="#68705F" fillOpacity="0.18" />
    </g>
  );
}

function PlanShell({
  code,
  floorLabel,
  children,
}: {
  code: string;
  floorLabel: string;
  children: ReactNode;
}) {
  return (
    <svg
      viewBox="0 0 760 540"
      className="h-full w-full"
      role="img"
      aria-label={`${code} — ${floorLabel}`}
    >
      <rect width="760" height="540" fill="#F7F5EF" />
      <g stroke="#101110" strokeOpacity="0.04" strokeWidth="1">
        {Array.from({ length: 16 }, (_, i) => (
          <line key={`gx${i}`} x1={i * 50} x2={i * 50} y1="0" y2="540" />
        ))}
        {Array.from({ length: 11 }, (_, i) => (
          <line key={`gy${i}`} x1="0" x2="760" y1={i * 50} y2={i * 50} />
        ))}
      </g>

      {/* Стрелка севера */}
      <g transform="translate(702, 68)">
        <circle cx="0" cy="0" r="20" fill="none" stroke="#101110" strokeOpacity="0.4" />
        <path d="M0 -13 L6 9 L0 5 L-6 9 Z" fill="#101110" />
        <text x="0" y="-26" textAnchor="middle" fontFamily="Manrope, Arial" fontSize="10" fill="#101110">
          С
        </text>
      </g>

      {children}

      <g fontFamily="Manrope, Arial, sans-serif" fontSize="10" fill="#555750">
        <text x="26" y="508">
          {code} · {floorLabel} · предварительная планировка
        </text>
        <g transform="translate(590, 505)">
          <rect x="0" y="-6" width="20" height="6" fill="#101110" />
          <rect x="20" y="-6" width="20" height="6" fill="none" stroke="#101110" strokeWidth="1" />
          <text x="0" y="12" fontSize="9">0</text>
          <text x="34" y="12" fontSize="9">1 м</text>
        </g>
      </g>
    </svg>
  );
}

export function FloorPlanArtwork({ artwork, floor = 1 }: PlanProps) {
  if (artwork === 'monolith') {
    if (floor === 2) {
      return (
        <PlanShell code="MONOLITH 01 · 180 м²" floorLabel="План 2 этажа">
          {/* Тёплый фон комнат */}
          <rect x="180" y="70" width="380" height="230" fill="#ffffff" />
          <rect x="180" y="300" width="270" height="76" fill="#b88d5e" fillOpacity="0.16" />
          {/* Перегородки */}
          <L x1="180" y1="70" x2="560" y2="70" w={10} />
          <L x1="180" y1="70" x2="180" y2="300" w={10} />
          <L x1="560" y1="70" x2="560" y2="300" w={10} />
          <L x1="180" y1="300" x2="255" y2="300" w={8} color={GLASS} />
          <L x1="285" y1="300" x2="420" y2="300" w={8} color={GLASS} />
          <L x1="450" y1="300" x2="560" y2="300" w={8} color={GLASS} />
          <L x1="375" y1="70" x2="375" y2="168" />
          <L x1="375" y1="198" x2="375" y2="245" />
          <L x1="375" y1="275" x2="375" y2="300" />
          <L x1="460" y1="70" x2="460" y2="170" />
          <L x1="460" y1="198" x2="460" y2="245" />
          <L x1="460" y1="275" x2="460" y2="300" />
          <L x1="375" y1="185" x2="405" y2="185" />
          <L x1="435" y1="185" x2="560" y2="185" />
          {/* Мебель */}
          <Bed x={197} y={90} w={62} h={78} />
          <Bed x={392} y={88} w={52} h={68} />
          <Bed x={476} y={88} w={58} h={68} />
          <rect x="190" y="245" width="44" height="44" fill="none" stroke="#9a958b" />
          <text x="212" y="270" textAnchor="middle" fontSize="9" fontFamily="Arial">ВАННА</text>
          {/* Балконное ограждение */}
          <line x1="178" y1="376" x2="452" y2="376" stroke={GLASS} strokeWidth="2.5" />
          <Label x={264} y={162} text="Мастер-спальня" area="21,5 м²" />
          <Label x={418} y={145} text="Спальня 2" area="13 м²" />
          <Label x={510} y={145} text="Спальня 3" area="14 м²" />
          <Label x={315} y={338} text="Открытый балкон" area="Ограждение из стекла" dark />
          <text x="252" y="238" textAnchor="middle" fontFamily="Manrope, Arial" fontSize="10" fill="#555">Санузел</text>
          <text x="425" y="252" textAnchor="middle" fontFamily="Manrope, Arial" fontSize="10" fill="#555">Холл</text>
          <text x="515" y="250" textAnchor="middle" fontFamily="Manrope, Arial" fontSize="10" fill="#555">Санузел</text>
        </PlanShell>
      );
    }

    return (
      <PlanShell code="MONOLITH 01 · 180 м²" floorLabel="План 1 этажа">
        {/* Пристрой гаража (опция) слева от дома */}
        <rect x="68" y="86" width="126" height="210" fill="#efece5" stroke="#7d7b74" strokeWidth="2" strokeDasharray="6 5" />
        <rect x="103" y="118" width="56" height="120" rx="10" fill="none" stroke="#a3a098" strokeWidth="1.4" />
        <Label x={131} y={322} text="Гараж (опция)" />

        <rect x="200" y="70" width="360" height="230" fill="#ffffff" />
        <rect x="200" y="300" width="360" height="84" fill="#b88d5e" fillOpacity="0.15" />

        {/* Наружные стены */}
        <L x1="200" y1="70" x2="560" y2="70" w={10} />
        <L x1="200" y1="70" x2="200" y2="300" w={10} />
        <L x1="560" y1="70" x2="560" y2="300" w={10} />
        <L x1="200" y1="300" x2="352" y2="300" w={8} color={GLASS} />
        <L x1="382" y1="300" x2="420" y2="300" w={10} />
        <L x1="452" y1="300" x2="560" y2="300" w={10} />

        {/* Приватное крыло справа: x=350..560 */}
        <L x1="350" y1="70" x2="350" y2="248" w={6} />
        <L x1="350" y1="276" x2="350" y2="300" w={6} />
        <L x1="350" y1="172" x2="412" y2="172" w={6} />
        <L x1="440" y1="172" x2="560" y2="172" w={6} />
        <L x1="448" y1="172" x2="448" y2="212" w={6} />
        <L x1="448" y1="238" x2="448" y2="300" w={6} />

        {/* Кухня-столовая и гостиная открытого контура */}
        <rect x="206" y="76" width="136" height="22" fill="#ded8cd" stroke="#b6b0a4" />
        <rect x="234" y="118" width="78" height="24" fill="#e8e2d7" stroke="#b6b0a4" />
        <Sofa x={212} y={252} w={108} h={32} />
        <rect x="244" y="220" width="42" height="20" fill="#ded8cd" stroke="#b6b0a4" />

        {/* Мебель спальни и санузла */}
        <Bed x={364} y={82} w={54} h={70} />
        <rect x="482" y="78" width="68" height="20" fill="#e6e0d6" stroke="#b6b0a4" />
        <rect x="460" y="184" width="84" height="30" fill="#dce9ec" stroke="#8fb0b6" />
        {Array.from({ length: 6 }, (_, i) => (
          <line key={i} x1={362} y1={206 + i * 14} x2={398} y2={206 + i * 14} stroke="#99958d" strokeWidth="1.5" />
        ))}

        <Label x={276} y={176} text="Кухня-столовая" />
        <Label x={274} y={212} text="Гостиная" />
        <Label x={466} y={128} text="Гостевая спальня" area="14 м²" />
        <text x="412" y={292} textAnchor="middle" fontFamily="Manrope, Arial" fontSize="9.5" fill="#555">Холл</text>
        <Label x={504} y={254} text="Санузел" />

        {/* Деревянная терраса и бассейн */}
        <Label x={380} y={346} text="Деревянная терраса (опция)" dark />
        <rect x="240" y="410" width="280" height="62" fill="#77aeb8" fillOpacity="0.35" stroke="#4f8791" strokeWidth="1.5" />
        <text x="380" y="445" textAnchor="middle" fontFamily="Manrope, Arial" fontSize="11.5" fontWeight="600" fill="#214c56">
          Бассейн (опция)
        </text>
      </PlanShell>
    );
  }

  if (artwork === 'nord') {
    return (
      <PlanShell code="NORD 02 · 120 м²" floorLabel="План 1 этажа · Витражный фронтон">
        {/* Терраса вдоль южного фасада */}
        <rect x="105" y="268" width="540" height="86" fill="#a9805a" fillOpacity="0.17" />
        {Array.from({ length: 24 }, (_, i) => (
          <line key={i} x1={118 + i * 22} y1="270" x2={118 + i * 22} y2="352" stroke="#85634c" strokeOpacity="0.25" />
        ))}
        <rect x="105" y="56" width="540" height="214" fill="#ffffff" />

        {/* Внешний контур */}
        <L x1="105" y1="56" x2="645" y2="56" w={11} />
        <L x1="105" y1="56" x2="105" y2="270" w={11} />
        {/* Витраж справа — торец гостиной */}
        <L x1="645" y1="56" x2="645" y2="270" w={10} color={GLASS} />
        <line x1="645" y1="56" x2="645" y2="270" stroke={INK} strokeWidth="1" strokeDasharray="3 7" />

        {/* Спальное крыло слева */}
        <L x1="222" y1="56" x2="222" y2="268" />
        <L x1="328" y1="56" x2="328" y2="268" />
        <L x1="105" y1="166" x2="328" y2="166" />
        <rect x="346" y="56" width="82" height="92" fill="#efece6" stroke="#101110" strokeWidth="5" />
        <text x="387" y="106" textAnchor="middle" fontFamily="Manrope, Arial" fontSize="10.5" fontWeight="600">Санузел</text>
        <L x1="328" y1="192" x2="395" y2="192" w={6} />
        <L x1="426" y1="192" x2="428" y2="192" w={6} />

        {/* Кухня-гостиная открытого контура */}
        <rect x="436" y="62" width="188" height="24" fill="#ded8cd" stroke="#b6b0a4" />
        <rect x="478" y="115" width="84" height="26" fill="#e8e2d7" stroke="#b6b0a4" />
        <Sofa x={540} y={192} w={86} h={34} />
        <Bed x={120} y={68} w={70} h={76} />
        <Bed x={238} y={178} w={62} h={74} />

        <Label x={162} y={150} text="Спальня 1" area="13,5 м²" />
        <Label x={268} y={156} text="Спальня 2" area="12 м²" />
        <text x="160" y="242" textAnchor="middle" fontFamily="Manrope, Arial" fontSize="10" fill="#555">Спальня 3 / кабинет</text>
        <Label x={535} y={162} text="Гостиная-кухня" area="Потолок до конька 5,4 м" />
        <Label x={375} y={312} text="Крытая веранда с ламелями" dark />
        <text x="640" y="36" textAnchor="end" fontFamily="Manrope, Arial" fontSize="10" fill="#4f7982">
          Скатный витраж до конька
        </text>
      </PlanShell>
    );
  }

  if (artwork === 'vista') {
    if (floor === 2) {
      return (
        <PlanShell code="VISTA 03 · 240 м²" floorLabel="План 2 уровня · Мастер-крыло">
          <rect x="150" y="80" width="360" height="220" fill="#ffffff" />
          {/* Каменный стилобат и терассы разных отметок */}
          <rect x="120" y="300" width="440" height="92" fill="#8d7d6b" fillOpacity="0.14" stroke="#8d7d6b" strokeDasharray="5 4" />
          <L x1="150" y1="80" x2="510" y2="80" w={10} />
          <L x1="150" y1="80" x2="150" y2="300" w={10} />
          <L x1="510" y1="80" x2="510" y2="300" w={10} />
          <L x1="150" y1="300" x2="240" y2="300" w={8} color={GLASS} />
          <L x1="270" y1="300" x2="390" y2="300" w={8} color={GLASS} />
          <L x1="420" y1="300" x2="510" y2="300" w={8} color={GLASS} />

          <L x1="330" y1="80" x2="330" y2="185" />
          <L x1="330" y1="215" x2="330" y2="300" />
          <L x1="425" y1="80" x2="425" y2="150" />
          <L x1="425" y1="178" x2="425" y2="300" />
          <L x1="330" y1="195" x2="390" y2="195" />
          <L x1="420" y1="195" x2="510" y2="195" />
          <Bed x={168} y={104} w={86} h={96} />
          <rect x="342" y="90" width="70" height="36" fill="#d9e8ea" stroke="#78a1a8" />
          <text x="377" y="112" textAnchor="middle" fontSize="9" fill="#4f7780" fontFamily="Arial">SPA / ВАННА</text>

          <Label x={238} y={238} text="Мастер-спальня" area="Угловая панорама и видовая ванная" />
          <text x="467" y="242" textAnchor="middle" fontFamily="Manrope, Arial" fontSize="11" fontWeight="600">Гардеробная</text>
          <Label x={340} y={348} text="Видовая терраса на отметке верхнего яруса" dark />
        </PlanShell>
      );
    }

    return (
      <PlanShell code="VISTA 03 · 240 м²" floorLabel="План 1 уровня · Каскад ярусов">
        <rect x="96" y="46" width="290" height="180" fill="#ffffff" />
        <rect x="170" y="190" width="420" height="150" fill="#ffffff" />
        {/* Террасы двух уровней */}
        <rect x="72" y="226" width="100" height="124" fill="#b88d5e" fillOpacity="0.16" />
        <rect x="170" y="340" width="420" height="82" fill="#b88d5e" fillOpacity="0.16" />

        {/* Контуры ступенчатых объёмов */}
        <polyline
          points="96,226 96,46 386,46 386,190 590,190 590,340 170,340"
          fill="none"
          stroke={WALL}
          strokeWidth="10"
          strokeLinejoin="miter"
        />
        <L x1="96" y1="226" x2="170" y2="226" w={8} color={GLASS} />
        <L x1="200" y1="340" x2="350" y2="340" w={8} color={GLASS} />
        <L x1="382" y1="340" x2="570" y2="340" w={8} color={GLASS} />
        <L x1="590" y1="340" x2="590" y2="190" w={8} color={GLASS} />

        <L x1="250" y1="190" x2="250" y2="260" />
        <L x1="170" y1="270" x2="235" y2="270" />
        <L x1="425" y1="190" x2="425" y2="262" />
        <Bed x={180} y={198} w={56} h={56} />
        <Bed x={435} y={204} w={60} h={74} />
        <Sofa x={112} y={62} w={140} h={40} />
        <rect x="128" y="138" width="90" height="30" fill="#ded8cd" stroke="#b6b0a4" />

        <Label x={240} y={118} text="Гостиная-столовая" area="Сквозной свет вдоль яруса" />
        <Label x={212} y={312} text="Спальня 1" />
        <Label x={498} y={318} text="Спальня 2" />
        <Label x={380} y={386} text="Терраса яруса 1 · до 96 м² в комплексе" dark />
        <text x="122" y="292" textAnchor="middle" fontSize="10" fontFamily="Manrope, Arial" fill="#68705F">Ярус 2</text>
        <text x="620" y="258" fontFamily="Manrope, Arial" fontSize="10" fill="#68705F">Склон участка ↓</text>
      </PlanShell>
    );
  }

  // AURA 04 — дом вокруг приватного внутреннего двора
  return (
    <PlanShell code="AURA 04 · 95 м²" floorLabel="План 1 этажа · Внутренний двор">
      {/* Двор в центре */}
      <rect x="304" y="184" width="230" height="204" fill="#68705F" fillOpacity="0.12" />
      <PlantCircle x={452} y={312} r={36} />
      <rect x="344" y="206" width="102" height="58" fill="#74a6ad" fillOpacity="0.5" stroke="#4f7e85" strokeWidth="1.5" />
      <Label x={398} y={296} text="Приватный сад" dark />

      {/* L-образные крылья */}
      <rect x="96" y="76" width="438" height="110" fill="#ffffff" />
      <rect x="96" y="184" width="208" height="210" fill="#ffffff" />

      <polyline
        points="96,184 96,76 534,76 534,186"
        fill="none"
        stroke={WALL}
        strokeWidth="10"
      />
      <polyline
        points="304,394 96,394 96,184"
        fill="none"
        stroke={WALL}
        strokeWidth="10"
      />
      {/* Внутренние стеклянные порталы во двор */}
      <L x1="118" y1="186" x2="200" y2="186" w={8} color={GLASS} />
      <L x1="226" y1="186" x2="292" y2="186" w={8} color={GLASS} />
      <L x1="304" y1="196" x2="304" y2="268" w={8} color={GLASS} />
      <L x1="304" y1="300" x2="304" y2="378" w={8} color={GLASS} />

      {/* Перегородки */}
      <L x1="216" y1="76" x2="216" y2="130" w={6} />
      <L x1="216" y1="154" x2="216" y2="186" w={6} />
      <L x1="96" y1="292" x2="176" y2="292" w={6} />
      <L x1="204" y1="292" x2="304" y2="292" w={6} />

      {/* Мебель */}
      <Bed x={126} y={206} w={62} h={74} />
      <Bed x={130} y={306} w={62} h={72} />
      <Sofa x={248} y={90} w={108} h={32} />
      <rect x="382" y="82" width="130" height="20" fill="#ded8cd" stroke="#b6b0a4" />

      <Label x={200} y={282} text="Спальня 1" area="13,8 м²" />
      <Label x={198} y={382} text="Спальня 2 · 12 м²" />
      <Label x={360} y={150} text="Кухня-гостиная · Световой фонарь" area="Конёк односкатной крыши 4,6 м" />
      <text x="420" y="368" textAnchor="middle" fontFamily="Manrope, Arial" fontSize="10.5" fill="#68705F" fontWeight="600">
        Односкатные крыши «бабочкой» к свету
      </text>
    </PlanShell>
  );
}
