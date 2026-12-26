import { useState } from 'react';
import { ArrowUpRight, Check, CreditCard, Sparkles } from 'lucide-react';
import { PACKAGE_TIERS } from '@/config/company';
import { useStore } from '@/store/useStore';
import type { ExtraKey, ProjectConfig } from '@/types';
import { EXTRA_KEYS, calculateMonthlyPayment, calculatePrice, formatRubles, getShortExtraLabel } from '@/utils/pricing';
import { AnimatedPrice } from '@/components/ui/AnimatedPrice';
import { Reveal } from '@/components/ui/Reveal';

const SOLID_BG = ['#146348', '#C43E1E', '#2148BE'];

export function CommercialPackages() {
  const config = useStore((s) => s.config);
  const applyConfig = useStore((s) => s.applyConfig);
  const openConfigurator = useStore((s) => s.openConfigurator);
  const showToast = useStore((s) => s.showToast);
  const sendCommentToForm = useStore((s) => s.sendCommentToForm);

  const [downPercent, setDownPercent] = useState(20);
  const [years, setYears] = useState(15);
  const [rate, setRate] = useState(14.5);

  const totalPrice = calculatePrice(config).total;
  const plan = calculateMonthlyPayment(totalPrice, downPercent, years, rate);

  const applyPackage = (pkgConfig: ProjectConfig, label: string) => {
    applyConfig({ ...pkgConfig });
    showToast(`Пакет «${label}» применён — модель и цена обновлены`);
  };

  const isSelected = (pkgConfig: ProjectConfig) =>
    (Object.keys(pkgConfig) as Array<keyof ProjectConfig>).every((key) => config[key] === pkgConfig[key]);

  return (
    <section
      aria-labelledby="packages-title"
      className="relative overflow-hidden border-y border-obsidian/10 bg-butter"
    >
      <div className="mx-auto max-w-[1600px] px-5 py-20 sm:px-8 lg:px-12 lg:py-28">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <Reveal>
            <div className="flex items-center gap-2 text-[11px] font-bold tracking-[0.18em] uppercase text-obsidian">
              <span className="h-3 w-3 rounded-full bg-coral" />
              <span className="h-3 w-3 rounded-full bg-olive" />
              <span className="h-3 w-3 rounded-full bg-cobalt" />
              <span className="ml-2">Готовые комплектации · понятная выгода</span>
            </div>
            <h2 id="packages-title" className="mt-5 font-serif text-5xl leading-[1.03] tracking-tight text-obsidian sm:text-6xl lg:text-7xl">
              Выберите пакет <span className="text-coral italic">или соберите свой.</span>
            </h2>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="max-w-md text-sm leading-[1.8] text-obsidian/75 sm:text-[15px]">
              Готовые сочетания опций на примере виллы MONOLITH 01 (180 м²) сразу применяются к модели и цене. Ниже можно посчитать примерный ежемесячный платёж по любой вашей сборке.
            </p>
          </Reveal>
        </div>

        {/* Три цветных пакета */}
        <div className="mt-12 grid grid-cols-1 gap-7 lg:grid-cols-3">
          {PACKAGE_TIERS.map((pkg, index) => {
            const price = calculatePrice(pkg.config);
            const selected = isSelected(pkg.config);
            const solid = SOLID_BG[index];
            const includedExtras = EXTRA_KEYS.filter((key) => pkg.config[key as ExtraKey]);

            return (
              <Reveal key={pkg.id} delay={index * 0.08}>
                <article className={`flex h-full flex-col overflow-hidden bg-white shadow-sm transition-shadow hover:shadow-xl ${selected ? 'ring-2 ring-obsidian' : 'border border-obsidian/10'}`}>
                  <div className="relative p-6 sm:p-7" style={{ backgroundColor: solid }}>
                    {pkg.recommended && (
                      <span className="absolute top-4 right-4 bg-sun px-2.5 py-1 text-[10px] font-extrabold tracking-wider text-obsidian uppercase">
                        Хит выбора
                      </span>
                    )}
                    <p className="text-[10px] font-semibold tracking-[0.2em] text-white/80 uppercase">
                      Комплектация 0{index + 1}
                    </p>
                    <h3 className="mt-2 font-serif text-4xl text-white">{pkg.name}</h3>
                    <p className="mt-3 min-h-[44px] max-w-sm text-xs leading-relaxed text-white/85">{pkg.tagline}</p>
                    <div className="mt-5 border-t border-white/25 pt-4">
                      <p className="text-[10px] text-white/75">Предварительная цена пакета</p>
                      <p className="font-serif text-4xl text-sun">
                        <AnimatedPrice value={price.total} />
                      </p>
                      <p className="mt-1 text-[11px] text-white/75">≈ {formatRubles(price.pricePerSqm)} за м²</p>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col p-6 sm:p-7" style={{ backgroundColor: pkg.softColor }}>
                    <div className="flex flex-wrap gap-1.5">
                      {includedExtras.map((key) => (
                        <span
                          key={key}
                          className="border border-obsidian/15 bg-white/85 px-2 py-1 text-[10px] font-semibold text-obsidian"
                        >
                          {getShortExtraLabel(key)}
                        </span>
                      ))}
                    </div>
                    <ul className="mt-5 space-y-2.5">
                      {pkg.highlights.map((item) => (
                        <li key={item} className="flex items-start gap-2.5 text-xs leading-relaxed text-obsidian/85">
                          <span
                            className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-white"
                            style={{ backgroundColor: solid }}
                          >
                            <Check size={11} strokeWidth={3} />
                          </span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-auto pt-6">
                      {selected && (
                        <p className="mb-3 text-center text-[11px] font-bold tracking-wide text-obsidian">
                          ✓ Эта комплектация сейчас выбрана у вас
                        </p>
                      )}
                      <div className="flex flex-col gap-2 sm:flex-row lg:flex-col xl:flex-row">
                        <button
                          type="button"
                          onClick={() => applyPackage(pkg.config, pkg.name)}
                          className="flex-1 border-2 px-3 py-3 text-xs font-bold transition hover:bg-white"
                          style={{ borderColor: solid, color: solid }}
                        >
                          {selected ? 'Применить снова' : 'Применить пакет'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            applyPackage(pkg.config, pkg.name);
                            openConfigurator();
                          }}
                          className="flex flex-1 items-center justify-center gap-1.5 px-3 py-3 text-xs font-bold text-white transition hover:brightness-110"
                          style={{ backgroundColor: solid }}
                        >
                          Смотреть в 3D
                          <ArrowUpRight size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>

        {/* Калькулятор ежемесячного платежа */}
        <div className="mt-12 grid grid-cols-1 overflow-hidden border-2 border-obsidian bg-white lg:grid-cols-12">
          <div className="p-6 sm:p-10 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center bg-cobalt text-white">
                  <CreditCard size={20} />
                </span>
                <h3 className="font-serif text-3xl text-obsidian sm:text-4xl">Платёж в месяц по вашей сборке</h3>
              </div>
              <span className="bg-butter px-3 py-1 text-xs font-bold text-obsidian">
                Сборка: {formatRubles(totalPrice)}
              </span>
            </div>

            <div className="mt-8 space-y-7">
              <div>
                <div className="flex items-center justify-between text-sm">
                  <label htmlFor="down-percent" className="font-semibold text-obsidian">
                    Первоначальный взнос
                  </label>
                  <span className="font-bold text-cobalt">
                    {downPercent}% · {formatRubles(plan.downPayment)}
                  </span>
                </div>
                <input
                  id="down-percent"
                  type="range"
                  min={0}
                  max={50}
                  step={5}
                  value={downPercent}
                  onChange={(e) => setDownPercent(Number(e.target.value))}
                  className="mt-3 h-2 w-full cursor-pointer accent-[#2855D9]"
                />
                <div className="mt-1 flex justify-between text-[10px] text-obsidian/45">
                  <span>Без взноса</span>
                  <span>50%</span>
                </div>
              </div>

              <div>
                <p className="text-sm font-semibold text-obsidian">Срок финансирования</p>
                <div className="mt-3 grid grid-cols-4 gap-2" role="group" aria-label="Срок кредита">
                  {[5, 10, 15, 20].map((y) => (
                    <button
                      key={y}
                      type="button"
                      onClick={() => setYears(y)}
                      aria-pressed={years === y}
                      className={`py-2.5 text-xs font-bold transition ${
                        years === y ? 'bg-cobalt text-white' : 'border border-obsidian/15 text-obsidian hover:bg-sky-tint'
                      }`}
                    >
                      {y} лет
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-sm">
                  <label htmlFor="loan-rate" className="font-semibold text-obsidian">
                    Примерная ставка для расчёта (годовых)
                  </label>
                  <span className="font-bold text-coral-deep">{rate.toFixed(1).replace('.', ',')}%</span>
                </div>
                <input
                  id="loan-rate"
                  type="range"
                  min={0}
                  max={30}
                  step={0.5}
                  value={rate}
                  onChange={(e) => setRate(Number(e.target.value))}
                  className="mt-3 h-2 w-full cursor-pointer accent-[#E85A36]"
                />
                <p className="mt-1 text-[11px] text-obsidian/50">
                  Ставку можно менять ползунком, чтобы сравнить разные сценарии семейной ипотеки или рассрочки от застройщика.
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-between bg-azure-dark p-6 text-white sm:p-10 lg:col-span-5">
            <div>
              <p className="flex items-center gap-2 text-xs font-bold tracking-[0.14em] text-sun uppercase">
                <Sparkles size={14} />
                Ориентировочный платёж
              </p>
              <p className="mt-5 font-serif text-5xl leading-none text-sun sm:text-6xl">
                <AnimatedPrice value={plan.monthlyPayment} />
                <span className="ml-2 font-sans text-sm font-medium text-white/85">/ мес</span>
              </p>
              <div className="mt-8 grid grid-cols-2 gap-4 border-t border-white/20 pt-5 text-xs">
                <div>
                  <p className="text-white/70">Сумма финансирования</p>
                  <p className="mt-1 text-base font-bold text-white">{formatRubles(plan.loanAmount)}</p>
                </div>
                <div>
                  <p className="text-white/70">Взнос при старте</p>
                  <p className="mt-1 text-base font-bold text-white">{formatRubles(plan.downPayment)}</p>
                </div>
              </div>
            </div>
            <div className="mt-8">
              <p className="text-[11px] leading-relaxed text-white/75">
                Демонстрационный аннуитетный расчёт без привязки к конкретному банку. Не является кредитным предложением или публичной офертой: реальные ставки, лимиты и субсидии банков уточняются при запуске продаж.
              </p>
              <button
                type="button"
                onClick={() =>
                  sendCommentToForm(
                    `Хочу уточнить условия финансирования. Выбранная комплектация: ${formatRubles(
                      totalPrice,
                    )}, ориентировочный платёж ${formatRubles(plan.monthlyPayment)}/мес (взнос ${plan.downPercent}% = ${formatRubles(
                      plan.downPayment,
                    )}, срок ${plan.years} лет, ставка для примера ${plan.annualRate}%).`,
                  )
                }
                className="mt-5 w-full bg-sun px-5 py-4 text-xs font-extrabold text-obsidian transition hover:bg-white"
              >
                Запросить персональное предложение
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
