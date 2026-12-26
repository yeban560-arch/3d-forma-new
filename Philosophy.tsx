import { ArrowUpRight } from 'lucide-react';
import { Reveal, SectionKicker } from '@/components/ui/Reveal';
import { PHILOSOPHY_PRINCIPLES } from '@/data/content';
import { COMPANY } from '@/config/company';
import { PROJECT_RENDERS } from '@/data/renders';

function SectionDrawing() {
  return (
    <svg
      viewBox="0 0 680 540"
      className="h-auto w-full"
      role="img"
      aria-label="Архитектурный разрез виллы: солнечная ориентация, консоль второго этажа и терраса"
    >
      <defs>
        <pattern id="hatch-section" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="7" stroke="#101110" strokeOpacity="0.24" strokeWidth="1" />
        </pattern>
      </defs>

      <rect width="680" height="540" fill="#F0EDE5" />

      {/* Чертёжная сетка */}
      <g stroke="#101110" strokeOpacity="0.05">
        {Array.from({ length: 14 }, (_, i) => (
          <line key={`x${i}`} x1={20 + i * 48} x2={20 + i * 48} y1="0" y2="540" />
        ))}
        {Array.from({ length: 12 }, (_, i) => (
          <line key={`y${i}`} x1="0" x2="680" y1={18 + i * 46} y2={18 + i * 46} />
        ))}
      </g>

      {/* Солнце и лучи */}
      <circle cx="548" cy="92" r="22" fill="none" stroke="#85634c" strokeWidth="1.4" />
      <circle cx="548" cy="92" r="4" fill="#85634c" />
      <g stroke="#85634c" strokeOpacity="0.55" strokeDasharray="5 6" strokeWidth="1.2">
        <line x1="524" y1="116" x2="326" y2="334" />
        <line x1="546" y1="126" x2="392" y2="338" />
        <line x1="565" y1="114" x2="462" y2="328" />
      </g>
      <text x="586" y="96" fontFamily="Manrope, Arial" fontSize="10" fill="#85634c" letterSpacing="1.5">
        СВЕТ
      </text>

      {/* Рельеф участка */}
      <line x1="40" y1="430" x2="640" y2="430" stroke="#101110" strokeWidth="2" />
      <rect x="80" y="430" width="480" height="34" fill="#101110" fillOpacity="0.05" />

      {/* Стены, фундамент и плиты в разрезе */}
      <g fill="url(#hatch-section)" stroke="#101110" strokeWidth="1.6">
        <rect x="150" y="422" width="320" height="9" />
        <rect x="150" y="326" width="345" height="12" />
        <rect x="132" y="184" width="382" height="13" />
        <rect x="132" y="160" width="16" height="24" />
        <rect x="498" y="160" width="16" height="24" />
      </g>

      {/* Перепонки и колонны */}
      <g stroke="#101110" strokeWidth="3">
        <line x1="152" y1="197" x2="152" y2="326" />
        <line x1="476" y1="197" x2="476" y2="326" />
        <line x1="205" y1="338" x2="205" y2="422" />
        <line x1="468" y1="338" x2="468" y2="422" />
      </g>

      {/* Панорамное остекление в разрезе */}
      <g stroke="#5d838a" strokeWidth="3" strokeOpacity="0.75">
        <line x1="232" y1="338" x2="232" y2="422" />
        <line x1="442" y1="338" x2="442" y2="422" />
        <line x1="318" y1="197" x2="318" y2="326" />
        <line x1="430" y1="197" x2="430" y2="326" />
      </g>

      {/* Тень от консоли */}
      <polygon points="232,338 468,338 428,354 232,354" fill="#85634c" fillOpacity="0.14" />
      <polygon points="446,338 514,338 470,430 404,430" fill="#85634c" fillOpacity="0.09" />

      {/* Дерево на участке */}
      <g stroke="#68705F" fill="none">
        <line x1="562" y1="430" x2="562" y2="342" strokeWidth="2" />
        <circle cx="562" cy="322" r="34" strokeWidth="1.2" fill="#68705F" fillOpacity="0.1" />
        <circle cx="544" cy="336" r="20" strokeWidth="1" fill="#68705F" fillOpacity="0.08" />
        <circle cx="580" cy="334" r="22" strokeWidth="1" fill="#68705F" fillOpacity="0.08" />
      </g>

      {/* Размерные линии */}
      <g stroke="#101110" strokeOpacity="0.6" strokeWidth="1" fill="none">
        <line x1="132" y1="492" x2="514" y2="492" />
        <line x1="132" y1="484" x2="132" y2="500" />
        <line x1="514" y1="484" x2="514" y2="500" />
        <line x1="568" y1="160" x2="568" y2="430" />
        <line x1="561" y1="160" x2="575" y2="160" />
        <line x1="561" y1="338" x2="575" y2="338" />
        <line x1="561" y1="430" x2="575" y2="430" />
      </g>
      <text x="323" y="486" textAnchor="middle" fontFamily="Manrope, Arial" fontSize="11" fill="#101110">
        12 000 мм — жилой контур
      </text>
      <text x="584" y="252" fontFamily="Manrope, Arial" fontSize="10" fill="#101110">
        3,25 м
      </text>
      <text x="584" y="386" fontFamily="Manrope, Arial" fontSize="10" fill="#101110">
        3,25 м
      </text>

      {/* Аннотации */}
      <g fontFamily="Manrope, Arial" fontSize="10.5" fill="#101110">
        <circle cx="476" cy="326" r="3" fill="#85634C" />
        <line x1="476" y1="326" x2="556" y2="278" stroke="#85634C" strokeWidth="1" />
        <text x="458" y="268" fill="#85634C">Консоль защищает от перегрева</text>

        <circle cx="442" cy="380" r="3" fill="#5d838a" />
        <line x1="442" y1="380" x2="558" y2="392" stroke="#5d838a" strokeWidth="1" />
        <text x="446" y="412" fill="#4d7178">Глубокий портал в сад</text>

        <text x="78" y="108" fill="#101110" opacity="0.65" fontSize="10" letterSpacing="2">
          РАЗРЕЗ 1—1 · ПРИНЦИПИАЛЬНАЯ СХЕМА
        </text>
      </g>
    </svg>
  );
}

export function Philosophy() {
  return (
    <section id="architecture" className="section-line bg-[#EFECE6]" aria-labelledby="philosophy-title">
      <span id="philosophy" className="block h-0 scroll-mt-24" />
      <div className="mx-auto max-w-[1600px] px-5 py-24 sm:px-8 lg:px-12 lg:py-32">
        <Reveal>
          <SectionKicker index="02" label="Архитектурная философия" />
        </Reveal>

        <div className="mt-8 grid grid-cols-1 gap-14 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-6">
            <Reveal>
              <h2
                id="philosophy-title"
                className="text-balance font-serif text-[2.8rem] leading-[1.04] font-normal tracking-[-0.03em] text-obsidian sm:text-6xl xl:text-[4.4rem]"
              >
                Свет и пропорция важнее{' '}
                <span className="text-walnut italic">декора.</span>
              </h2>
            </Reveal>

            <Reveal delay={0.1}>
              <p className="mt-8 max-w-xl text-[15px] leading-[1.8] text-obsidian/70 sm:text-base">
                Дом начинается не с фасада, а с того, как утренний свет входит в кухню, куда смотрит гостиная вечером и где можно посидеть в тишине. Наша задача — собрать эти сценарии в ясную, спокойную форму.
              </p>
            </Reveal>

            <div className="mt-12 border-t border-obsidian/12">
              {PHILOSOPHY_PRINCIPLES.map((item, index) => {
                const chipColors = ['bg-coral', 'bg-cobalt', 'bg-olive'];
                return (
                <Reveal key={item.index} delay={0.08 * index}>
                  <article className="group grid grid-cols-[42px_1fr] gap-4 border-b border-obsidian/12 py-7 sm:grid-cols-[64px_1fr]">
                    <span className="font-serif text-2xl text-walnut">{item.index}</span>
                    <div>
                      <h3 className="flex items-center gap-3 text-lg font-semibold tracking-tight text-obsidian sm:text-xl">
                        <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${chipColors[index]}`} />
                        {item.title}
                      </h3>
                      <p className="mt-2.5 max-w-lg text-sm leading-relaxed text-obsidian/65">
                        {item.text}
                      </p>
                    </div>
                  </article>
                </Reveal>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-6 lg:pl-6">
            <Reveal delay={0.15} className="lg:sticky lg:top-28">
              <div className="border border-obsidian/12 bg-[#F0EDE5]">
                <div className="flex items-center justify-between border-b border-obsidian/10 px-5 py-3 text-[10px] font-semibold tracking-[0.16em] text-obsidian/60 uppercase">
                  <span>MONOLITH 01 · Логика объёма</span>
                  <span>Консоль 1,2 м</span>
                </div>
                <SectionDrawing />
                <div className="grid grid-cols-3 border-t border-obsidian/10 text-center">
                  {[
                    ['Юг / юго-запад', 'Открытость к саду'],
                    ['Глубокая лоджия', 'Мягкий рассеянный свет'],
                    ['Чистый парапет', 'Строгая линия горизонта'],
                  ].map(([a, b]) => (
                    <div key={a} className="border-r border-obsidian/10 px-2 py-4 last:border-r-0">
                      <p className="text-xs font-semibold text-obsidian">{a}</p>
                      <p className="mt-1 text-[10px] leading-snug text-obsidian/55">{b}</p>
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>
          </div>
        </div>

        {/* Блок «О компании» — честное позиционирование без выдуманной статистики */}
        <div id="about" className="mt-24 scroll-mt-28 border-t border-obsidian/15 pt-14 lg:mt-32">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
            <Reveal className="lg:col-span-5">
              <SectionKicker index="A" label="О компании" />
              <h3 className="mt-6 font-serif text-4xl leading-tight text-obsidian sm:text-5xl">
                AXIOM × FORMA — пространство точных решений
              </h3>
            </Reveal>
            <Reveal delay={0.1} className="lg:col-span-4">
              <p className="text-[15px] leading-[1.8] text-obsidian/75">
                {COMPANY.partnership} объединяет архитектурное мышление, конструктивную дисциплину и современные цифровые инструменты. Мы проектируем современные загородные дома с плоскими и скатными крышами — от камерных 95 м² до видовых резиденций.
              </p>
              <p className="mt-4 text-sm leading-[1.8] text-obsidian/65">
                Каждый проект в коллекции уже продуман по планировке, пропорциям и свету. Мы адаптируем его под ваш участок: повернём дом к солнцу, изменим ориентацию террас и подберём материалы фасада под ваш вкус.
              </p>
            </Reveal>
            <Reveal delay={0.2} className="lg:col-span-3">
              <div className="border border-obsidian/15 bg-[#EFECE5] p-6">
                <p className="text-xs font-semibold tracking-[0.14em] text-walnut uppercase">
                  Прозрачные правила
                </p>
                <ul className="mt-4 space-y-3 text-xs leading-relaxed text-obsidian/75">
                  <li className="flex gap-2.5">
                    <span className="mt-1.5 h-1 w-1 shrink-0 bg-walnut" />
                    Показываем состав цены построчно, а не одну рекламную цифру.
                  </li>
                  <li className="flex gap-2.5">
                    <span className="mt-1.5 h-1 w-1 shrink-0 bg-walnut" />
                    Сроки этапов и порядок работ заранее фиксируются в договоре.
                  </li>
                  <li className="flex gap-2.5">
                    <span className="mt-1.5 h-1 w-1 shrink-0 bg-walnut" />
                    Перед началом стройки вы получаете понятную смету и рабочие чертежи.
                  </li>
                </ul>
                <a
                  href="#projects"
                  className="mt-6 inline-flex items-center gap-2 text-xs font-semibold text-obsidian underline decoration-walnut/50 underline-offset-4 transition hover:text-walnut"
                >
                  Смотреть коллекцию
                  <ArrowUpRight size={14} />
                </a>
              </div>
            </Reveal>
          </div>
        </div>
      </div>

      {/* Полноширинный кинематографичный кадр визуализации — визуальная пауза между разделами */}
      <Reveal y={16}>
        <div className="relative h-[58vh] min-h-[360px] w-full overflow-hidden bg-obsidian lg:h-[78vh]">
          <img
            src={PROJECT_RENDERS['vista-03'].evening}
            alt="Архитектурная визуализация виллы VISTA 03 в вечернем свете"
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover"
          />
          <div className="absolute right-5 bottom-5 left-5 max-w-md bg-obsidian/80 p-5 text-ivory backdrop-blur-sm sm:right-auto sm:bottom-8 sm:left-10 sm:p-7">
            <p className="text-[10px] font-semibold tracking-[0.2em] text-champagne uppercase">VISTA 03 · Свет и пропорция</p>
            <p className="mt-2 font-serif text-2xl leading-snug sm:text-3xl">
              «Дом запоминается не площадью, а тем, как в нём вечером светится терраса.»
            </p>
            <p className="mt-3 text-[10px] text-ivory/60">
              Визуализация проекта VISTA 03 в вечернем освещении.
            </p>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
