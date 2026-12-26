import { COMPANY } from '@/config/company';
import { PROJECTS } from '@/data/projects';
import { PROJECT_RENDERS } from '@/data/renders';

function getProjectObjById(projectId?: string) {
  return PROJECTS.find((p) => p.id === projectId) ?? PROJECTS[0];
}
import type { ProjectConfig } from '@/types';
import {
  EXTRA_KEYS,
  calculatePrice,
  formatRubles,
  getFacadeInfo,
  getFrameInfo,
} from './pricing';

export interface EstimateInput {
  config: ProjectConfig;
  projectLabel?: string;
  projectId?: string;
}

const escapeHtml = (value: string): string =>
  value.replace(
    /[&<>"']/g,
    (ch) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch] ??
      ch,
  );

const LOGO_SVG = `<svg width="156" height="40" viewBox="0 0 156 40" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="FORMA">
  <rect x="1" y="1" width="38" height="38" stroke="#101110" stroke-width="1.6"/>
  <path d="M10 30V10h20M10 20h14" stroke="#101110" stroke-width="3"/>
  <rect x="30" y="10" width="8" height="28" fill="#E85A36"/>
  <text x="50" y="27" font-family="Arial, sans-serif" font-size="19" font-weight="700" letter-spacing="4" fill="#101110">FORMA</text>
</svg>`;

export function buildEstimateHtml({ config, projectLabel, projectId }: EstimateInput): string {
  const price = calculatePrice(config, projectId);
  const projectObj = getProjectObjById(projectId);
  const imageUrl = PROJECT_RENDERS[projectObj.id]?.day ?? '';
  const selectedKeys = EXTRA_KEYS.filter((k) => config[k]);
  const facade = getFacadeInfo(config.facade);
  const frame = getFrameInfo(config.frameColor);
  const now = new Date();
  const dateLabel = now.toLocaleDateString('ru-RU', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
  const numberLabel = `FM-${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}-${String(now.getHours()).padStart(2, '0')}${String(now.getMinutes()).padStart(2, '0')}`;
  const project = projectLabel || `${projectObj.code} · ${projectObj.area} м²`;

  const rowsHtml = [
    `<tr><td><strong>Базовая комплектация ${escapeHtml(projectObj.code)}</strong><small>${price.area} м² · конструктив, остекление, планировка и базовый дуб</small></td><td class="num">${escapeHtml(formatRubles(price.basePrice))}</td></tr>`,
    ...selectedKeys.map(
      (key) =>
        `<tr><td><strong>${escapeHtml(COMPANY.pricing.options[key].label)}</strong><small>Включено в конфигурацию</small></td><td class="num">${escapeHtml(formatRubles(COMPANY.pricing.options[key].price))}</td></tr>`,
    ),
    `<tr><td><strong>Фасад: ${escapeHtml(facade.name)}</strong><small>${
      price.facadeDelta === 0 ? 'Базовый материал фасада' : 'Разница к базовому натуральному дубу'
    }</small></td><td class="num accent">${escapeHtml(price.facadeDelta === 0 ? 'включено' : formatRubles(price.facadeDelta))}</td></tr>`,
  ].join('');

  return `<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Расчёт ${escapeHtml(project)} — ${escapeHtml(COMPANY.name)}</title>
<style>
  :root { --ink: #171816; --muted: #6f7069; --line: #dedad0; --paper: #f5f2ec; --terracotta: #94452e; }
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; background: #e6e3dc; color: var(--ink); }
  body { font-family: 'Manrope', -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif; font-size: 12px; line-height: 1.45; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  .page { width: 210mm; min-height: 297mm; margin: 16px auto; background: #fff; padding: 14mm 16mm 13mm; box-shadow: 0 12px 40px rgba(16,17,16,.12); display: flex; flex-direction: column; }
  .top { display: flex; justify-content: space-between; align-items: flex-start; padding-bottom: 14px; border-bottom: 1px solid var(--ink); }
  .meta { text-align: right; color: var(--muted); font-size: 10px; line-height: 1.6; }
  .eyebrow { margin-top: 16px; color: var(--terracotta); font-size: 10px; font-weight: 700; letter-spacing: .16em; text-transform: uppercase; }
  h1 { margin: 4px 0 10px; font-family: Georgia, 'Times New Roman', serif; font-weight: 400; font-size: 32px; line-height: 1.1; }
  .hero-photo { position: relative; margin-bottom: 10px; }
  .hero-photo img { display: block; width: 100%; height: 78mm; object-fit: cover; background: #efece6; }
  .photo-caption { display: flex; justify-content: space-between; font-size: 9px; color: var(--muted); margin-bottom: 10px; }
  .chips { display: grid; grid-template-columns: repeat(3, 1fr); border: 1px solid var(--line); margin-bottom: 12px; }
  .chip { padding: 8px 11px; border-right: 1px solid var(--line); }
  .chip:last-child { border-right: 0; }
  .chip span { display: block; color: var(--muted); font-size: 9px; text-transform: uppercase; letter-spacing: .08em; }
  .chip b { display: block; margin-top: 2px; font-size: 12px; font-weight: 600; }
  table { width: 100%; border-collapse: collapse; }
  th { text-align: left; font-size: 9px; text-transform: uppercase; letter-spacing: .1em; color: var(--muted); padding: 0 0 5px; border-bottom: 1px solid var(--ink); }
  th.num, td.num { text-align: right; white-space: nowrap; }
  td { padding: 6px 0; border-bottom: 1px solid var(--line); vertical-align: middle; font-size: 11px; }
  td small { color: var(--muted); font-size: 10px; margin-left: 8px; }
  td.num { font-variant-numeric: tabular-nums; font-weight: 600; }
  td.accent { color: var(--terracotta); }
  .summary { margin-top: 12px; background: var(--paper); border-top: 2px solid var(--ink); padding: 12px 15px; display: flex; justify-content: space-between; align-items: center; }
  .summary small { display: block; color: var(--muted); font-size: 10px; }
  .total { font-family: Georgia, serif; font-size: 28px; }
  .per-sqm { text-align: right; font-size: 11px; }
  .disclaimer { margin-top: 10px; padding: 9px 12px; border: 1px solid var(--line); color: #575952; font-size: 10px; line-height: 1.5; }
  .footer { margin-top: auto; padding-top: 12px; display: flex; justify-content: space-between; gap: 16px; color: var(--muted); font-size: 10px; }
  .toolbar { position: sticky; top: 0; z-index: 5; background: #171816; color: #f5f2ec; padding: 11px 18px; display: flex; justify-content: center; align-items: center; gap: 18px; }
  .toolbar button { background: #d8c8a8; color: #171816; border: 0; padding: 9px 20px; font: inherit; font-weight: 700; cursor: pointer; }
  .toolbar span { font-size: 12px; color: #e2dfd8; }
  @media print {
    @page { size: A4 portrait; margin: 0; }
    html, body { background: #fff; }
    .toolbar { display: none !important; }
    .page { width: 210mm; min-height: 296mm; margin: 0; box-shadow: none; padding: 11mm 14mm 11mm; }
    .hero-photo img { height: 70mm; }
  }
</style>
</head>
<body>
  <div class="toolbar">
    <span>В окне печати выберите «Сохранить как PDF» — кириллица и изображение сохраняются</span>
    <button type="button" onclick="window.print()">Печать / Сохранить в PDF</button>
  </div>
  <main class="page">
    <header class="top">
      ${LOGO_SVG}
      <div class="meta">
        <strong style="color:#171816">${escapeHtml(COMPANY.partnership)}</strong><br/>
        Предварительный расчёт · ${escapeHtml(numberLabel)}<br/>
        ${escapeHtml(dateLabel)}
      </div>
    </header>

    <div class="eyebrow">Персональная комплектация дома</div>
    <h1>${escapeHtml(project)}</h1>

    <div class="hero-photo">${imageUrl ? `<img src="${imageUrl}" alt="Визуализация проекта" />` : ''}</div>
    <div class="photo-caption"><span>${escapeHtml(projectObj.code)} · Характер и атмосфера проекта</span><span>Изображение носит характер визуализации</span></div>

    <section class="chips">
      <div class="chip"><span>Площадь дома</span><b>${price.area} м²</b></div>
      <div class="chip"><span>Фасад</span><b>${escapeHtml(facade.name)}</b></div>
      <div class="chip"><span>Рамы остекления</span><b>${escapeHtml(frame.name)}</b></div>
    </section>

    <table>
      <thead><tr><th>Состав выбранной комплектации</th><th class="num">Стоимость</th></tr></thead>
      <tbody>${rowsHtml}</tbody>
    </table>

    <section class="summary">
      <div>
        <small>Итоговая предварительная стоимость</small>
        <div class="total">${formatRubles(price.total)}</div>
      </div>
      <div class="per-sqm">
        Цена 1 м²<br/>
        <strong style="font-size:15px;color:#171816">${formatRubles(price.pricePerSqm)}</strong>
      </div>
    </section>

    <div class="disclaimer">
      <strong>Важно: расчёт предварительный.</strong> Документ сформирован автоматически в интерактивном конфигураторе FORMA для сравнения вариантов комплектации и не является публичной офертой. Итоговая стоимость строительства определяется после обследования участка, геологических изысканий, подготовки рабочей документации, выбора инженерных решений и уточнения логистики. Подсветка и визуальные эффекты показаны схематично.
    </div>

    <footer class="footer">
      <div>${escapeHtml(COMPANY.contacts.city)} · ${escapeHtml(COMPANY.contacts.phone)} · ${escapeHtml(COMPANY.contacts.email)}</div>
      <div>${escapeHtml(COMPANY.partnership)}</div>
    </footer>
  </main>
  <script>window.addEventListener('load', function(){ setTimeout(function(){ window.print(); }, 450); });</script>
</body>
</html>`;
}

export function downloadEstimateHtmlFile(html: string, filename: string): void {
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export function openPrintableEstimate(input: EstimateInput): 'opened' | 'downloaded' {
  const html = buildEstimateHtml(input);
  const win = window.open('', '_blank');
  if (!win) {
    downloadEstimateHtmlFile(
      html,
      `Raschet-FORMA-MONOLITH-01-${new Date().toISOString().slice(0, 10)}.html`,
    );
    return 'downloaded';
  }
  win.opener = null;
  win.document.open('text/html;charset=utf-8');
  win.document.write(html);
  win.document.close();
  win.focus();
  return 'opened';
}

export function buildCatalogHtml(): string {
  const year = new Date().getFullYear();
  const pages = PROJECTS.map((p, idx) => {
    const isLast = idx === PROJECTS.length - 1;
    return `<section class="sheet" style="${isLast ? 'page-break-after:auto;' : ''}">
      <header class="c-head">
        <div><strong style="letter-spacing:.22em;font-size:15px">FORMA</strong> <span style="color:#777;font-size:11px">· ${escapeHtml(COMPANY.partnership)}</span></div>
        <div style="font-size:11px;color:#666">Каталог проектов загородных домов · ${year}</div>
      </header>
      <div class="banner" style="background:${p.tintColor};border-left:12px solid ${p.accentColor}">
        <div>
          <div class="tag" style="color:${p.accentColor}">Проект 0${idx + 1} · ${escapeHtml(p.conceptLabel)}</div>
          <h1 style="color:${p.accentColor}">${escapeHtml(p.code)}</h1>
          <p class="tagline">${escapeHtml(p.tagline)}</p>
        </div>
      </div>
      <img src="${PROJECT_RENDERS[p.id].day}" alt="${escapeHtml(p.code)}" style="width:100%;height:76mm;object-fit:cover;display:block;background:#efece6;margin-top:12px"/><p style="font-size:9px;color:#777;margin:4px 0 0">Визуализация проекта</p>
      <div class="stats">
        <div><small>Площадь</small><b>${p.area} м²</b></div>
        <div><small>Этажность</small><b>${p.floors === 1 ? '1 этаж' : `${p.floors} этажа`}</b></div>
        <div><small>Спальни</small><b>${p.bedrooms}</b></div>
        <div><small>Террасы</small><b>${p.terraceArea} м²</b></div>
      </div>
      <p class="desc">${escapeHtml(p.description)}</p>
      <h3>Ключевые решения проекта</h3>
      <ul>${p.features.map((f) => `<li>${escapeHtml(f)}</li>`).join('')}</ul>
      <div class="notes">
        <p><strong>Рекомендуемый участок:</strong> ${escapeHtml(p.plotAdvice)}</p>
        <p><strong>Ориентация и свет:</strong> ${escapeHtml(p.orientation)}</p>
        <p><strong>Высота потолков:</strong> ${escapeHtml(p.ceilingHeight)} · санузлов по концепции: ${p.bathrooms}</p>
      </div>
      <div class="price-box">Предварительная цена базовой комплектации ${escapeHtml(p.code)} (${p.area} м²): <b>${formatRubles(p.basePrice)}</b> · открыть проект можно в 3D-конфигураторе.</div>
      <footer class="c-foot">${escapeHtml(COMPANY.contacts.phone)} · ${escapeHtml(COMPANY.contacts.email)} · Расчёты предварительные, не являются публичной офертой.</footer>
    </section>`;
  }).join('');

  return `<!doctype html><html lang="ru"><head><meta charset="utf-8"><title>Каталог домов FORMA</title>
  <style>
    *{box-sizing:border-box} body{margin:0;background:#e8e5dd;color:#141614;font-family:'Manrope',Arial,sans-serif;-webkit-print-color-adjust:exact;print-color-adjust:exact}
    .bar{position:sticky;top:0;background:#173F35;color:#FFF8EE;padding:12px;text-align:center;z-index:2}
    .bar button{background:#FFB629;color:#141614;border:0;padding:10px 20px;font-weight:700;cursor:pointer;margin-left:16px}
    .sheet{width:210mm;min-height:297mm;margin:14px auto;padding:14mm 16mm;background:#FFFDF8;display:flex;flex-direction:column;page-break-after:always}
    .c-head{display:flex;justify-content:space-between;padding-bottom:12px;border-bottom:2px solid #141614}
    .banner{margin-top:10px;padding:14px 18px;border-radius:2px}
    .tag{font-size:10px;font-weight:700;letter-spacing:.16em;text-transform:uppercase}
    h1{font-family:Georgia,serif;font-size:34px;margin:4px 0;font-weight:400}
    .tagline{margin:0;font-size:12px;max-width:155mm}
    .stats{display:grid;grid-template-columns:repeat(4,1fr);border:1px solid #dcd6ca;margin-top:8px}
    .stats div{padding:7px 10px;border-right:1px solid #dcd6ca}.stats div:last-child{border-right:0}
    .stats small{display:block;color:#666;font-size:10px;text-transform:uppercase}.stats b{font-size:15px}
    .desc{font-size:11px;line-height:1.5;margin:10px 0;color:#333}
    h3{font-size:12px;text-transform:uppercase;letter-spacing:.1em;margin:6px 0}
    ul{margin:6px 0;padding-left:16px;font-size:11px;line-height:1.45}
    .notes{background:#F6F1E8;padding:10px 14px;font-size:11px;margin-top:8px}.notes p{margin:3px 0}
    .price-box{margin-top:14px;border:1.5px solid #141614;padding:12px 14px;font-size:12px}
    .c-foot{margin-top:auto;padding-top:14px;font-size:10px;color:#666;border-top:1px solid #ddd}
    @media print{@page{size:A4 portrait;margin:0}.bar{display:none}.sheet{margin:0;box-shadow:none}}
  </style></head><body>
  <div class="bar">Каталог из 4 проектов готов к сохранению: нажмите «Сохранить как PDF» <button onclick="window.print()">Печать / PDF</button></div>
  ${pages}
  <script>window.addEventListener('load',function(){setTimeout(function(){window.print();},500);});</script>
  </body></html>`;
}

export function openCatalogPdf(): 'opened' | 'downloaded' {
  const html = buildCatalogHtml();
  const win = window.open('', '_blank');
  if (!win) {
    downloadEstimateHtmlFile(html, 'Katalog-FORMA-4-proekta.html');
    return 'downloaded';
  }
  win.opener = null;
  win.document.open('text/html;charset=utf-8');
  win.document.write(html);
  win.document.close();
  win.focus();
  return 'opened';
}
