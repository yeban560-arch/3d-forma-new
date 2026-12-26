import { useState, type FormEvent } from 'react';
import { Check, Copy, Mail, Send } from 'lucide-react';
import { COMPANY } from '@/config/company';
import { PROJECTS, pluralBedrooms } from '@/data/projects';
import type { ProjectConfig } from '@/types';
import { buildConfigSummary, calculatePrice, formatRubles } from '@/utils/pricing';
import { useStore } from '@/store/useStore';

interface QuickLeadFormProps {
  projectId: string;
  config: ProjectConfig;
  formId: string;
  compact?: boolean;
  onClose?: () => void;
}

interface QuickFields {
  name: string;
  contact: string;
  region: string;
  projectId: string;
  comment: string;
}

const REGIONS_QUICK = ['Московская область', 'Санкт-Петербург и ЛО', 'Краснодарский край'];

export function QuickLeadForm({ projectId, config, formId, compact = false, onClose }: QuickLeadFormProps) {
  const [fields, setFields] = useState<QuickFields>({
    name: '',
    contact: '',
    region: '',
    projectId,
    comment: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [result, setResult] = useState<{ text: string; sent: boolean; failed: boolean } | null>(null);
  const [sending, setSending] = useState(false);
  const [copied, setCopied] = useState(false);
  const showToast = useStore((s) => s.showToast);

  const liveMode = !COMPANY.commercial.demoMode && Boolean(COMPANY.commercial.leadWebhookUrl);
  const chosenProject = PROJECTS.find((p) => p.id === fields.projectId) ?? PROJECTS[0];
  const price = calculatePrice(config, chosenProject.id);

  const inputCls =
    'mt-1.5 w-full border border-obsidian/20 bg-white px-3.5 py-2.5 text-sm text-obsidian placeholder:text-obsidian/35 focus:border-coral-deep focus:outline-none focus:ring-2 focus:ring-coral-deep/15';
  const errCls = 'mt-1 text-[11px] font-medium text-coral-deep';

  const handleContactInput = (raw: string) => {
    const hasLetters = /[a-zа-я]/i.test(raw);
    if (hasLetters || raw.includes('@')) {
      setFields((f) => ({ ...f, contact: raw.slice(0, 80) }));
    } else {
      const digits = raw.replace(/\D/g, '').slice(0, 11);
      let out = digits;
      if (digits.startsWith('8')) out = `7${digits.slice(1)}`;
      else if (digits.startsWith('9')) out = `7${digits}`;
      if (out.startsWith('7')) {
        const r = out.slice(1);
        let fmt = '+7';
        if (r.length) fmt += ` (${r.slice(0, 3)}`;
        if (r.length >= 3) fmt += ')';
        if (r.length > 3) fmt += ` ${r.slice(3, 6)}`;
        if (r.length > 6) fmt += `-${r.slice(6, 8)}`;
        if (r.length > 8) fmt += `-${r.slice(8, 10)}`;
        setFields((f) => ({ ...f, contact: fmt }));
      } else {
        setFields((f) => ({ ...f, contact: raw.slice(0, 40) }));
      }
    }
    if (errors.contact) setErrors((e) => ({ ...e, contact: '' }));
  };

  const validate = () => {
    const errs: Record<string, string> = {};
    if (fields.name.trim().replace(/\s+/g, ' ').length < 2) {
      errs.name = 'Напишите, как к вам обращаться (от 2 символов).';
    }
    const c = fields.contact.trim();
    const digits = c.replace(/\D/g, '');
    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(c);
    const isPhone = digits.length === 11 && (digits[0] === '7' || digits[0] === '8');
    if (!isEmail && !isPhone) {
      errs.contact = 'Укажите телефон в формате +7 (900) 000-00-00 или адрес почты.';
    }
    if (fields.region.trim().length < 2) {
      errs.region = 'Укажите регион или город строительства.';
    }
    if (fields.comment.length > 1000) {
      errs.comment = 'Комментарий — не больше 1000 символов.';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const buildMessage = () =>
    [
      `Заявка на проект FORMA`,
      `----------------------------------------`,
      `Имя: ${fields.name.trim().replace(/\s+/g, ' ')}`,
      `Телефон / email: ${fields.contact.trim()}`,
      `Регион строительства: ${fields.region.trim()}`,
      `Проект: ${chosenProject.code} (${chosenProject.area} м², ${chosenProject.floors} эт., ${chosenProject.bedrooms} ${pluralBedrooms(chosenProject.bedrooms)})`,
      `ID проекта в системе: ${chosenProject.id}`,
      `Выбранная конфигурация: ${buildConfigSummary(config)}`,
      `Предварительная стоимость конфигурации: ${formatRubles(price.total)} (база ${formatRubles(price.basePrice)} + дополнения)`,
      fields.comment.trim() ? `Комментарий клиента: ${fields.comment.trim()}` : '',
      `----------------------------------------`,
      `Цена предварительная и не является публичной офертой; уточняется после проверки участка и подготовки сметы.`,
    ]
      .filter(Boolean)
      .join('\n');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    const text = buildMessage();
    if (!liveMode) {
      setResult({ text, sent: false, failed: false });
      return;
    }
    setSending(true);
    try {
      const res = await fetch(COMPANY.commercial.leadWebhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text,
          name: fields.name.trim(),
          contact: fields.contact.trim(),
          region: fields.region.trim(),
          projectId: chosenProject.id,
          projectCode: chosenProject.code,
          config,
          totalPrice: price.total,
        }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setResult({ text, sent: true, failed: false });
    } catch {
      setResult({ text, sent: false, failed: true });
    } finally {
      setSending(false);
    }
  };

  const copyText = async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result.text);
      setCopied(true);
      showToast('Текст заявки скопирован');
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      showToast('Скопируйте текст вручную из окна выше');
    }
  };

  if (result) {
    return (
      <div className={`space-y-4 ${compact ? 'text-xs' : 'text-sm'}`} role="status" aria-live="polite">
        {result.sent ? (
          <p className="flex items-center gap-2 bg-olive/15 px-3 py-2 font-semibold text-forest">
            <Check size={16} /> Заявка принята сервером и передана компании.
          </p>
        ) : (
          <p className="bg-butter px-3 py-2 text-xs leading-relaxed text-obsidian">
            <strong>Заявка подготовлена{result.failed ? ', но сервер не принял отправку' : ''}.</strong>{' '}
            Автоотправка на сайте сейчас не включена — скопируйте текст в один клик или нажмите «Отправить на почту» и отправьте письмо.
          </p>
        )}
        <pre className="max-h-[240px] overflow-auto whitespace-pre-wrap border border-obsidian/15 bg-white p-4 font-sans text-xs leading-relaxed text-obsidian">
          {result.text}
        </pre>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={copyText}
            className="inline-flex items-center gap-2 bg-obsidian px-4 py-2.5 text-xs font-semibold text-ivory transition hover:bg-coral-deep"
          >
            {copied ? <Check size={14} /> : <Copy size={14} />}
            {copied ? 'Скопировано' : 'Скопировать заявку'}
          </button>
          <a
            href={`mailto:${COMPANY.contacts.email}?subject=${encodeURIComponent(`Заявка на ${chosenProject.code}`)}&body=${encodeURIComponent(result.text)}`}
            className="inline-flex items-center gap-2 border border-obsidian px-4 py-2.5 text-xs font-semibold text-obsidian transition hover:bg-butter"
          >
            <Mail size={14} />
            Отправить на почту
          </a>
          <button
            type="button"
            onClick={() => setResult(null)}
            className="ml-auto px-3 py-2.5 text-xs font-medium text-obsidian/60 underline underline-offset-4 hover:text-obsidian"
          >
            Изменить данные
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className={compact ? 'space-y-4' : 'space-y-5'}>
      <div className="rounded-none border-l-2 border-coral-deep bg-butter/70 px-3.5 py-2.5 text-[11px] leading-relaxed text-obsidian/80">
        В заявку автоматически прикрепятся <strong>комплектация, расчёт {formatRubles(price.total)}</strong> и ID проекта.
      </div>

      <div className={`grid gap-4 ${compact ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'}`}>
        <div>
          <label htmlFor={`${formId}-name`} className="text-[11px] font-bold tracking-wider text-obsidian uppercase">
            Имя *
          </label>
          <input
            id={`${formId}-name`}
            type="text"
            autoComplete="name"
            value={fields.name}
            onChange={(e) => {
              setFields((f) => ({ ...f, name: e.target.value }));
              if (errors.name) setErrors((er) => ({ ...er, name: '' }));
            }}
            placeholder="Как к вам обращаться"
            className={inputCls}
          />
          {errors.name && <p className={errCls}>{errors.name}</p>}
        </div>
        <div>
          <label htmlFor={`${formId}-contact`} className="text-[11px] font-bold tracking-wider text-obsidian uppercase">
            Телефон или email *
          </label>
          <input
            id={`${formId}-contact`}
            type="text"
            autoComplete="tel"
            value={fields.contact}
            onChange={(e) => handleContactInput(e.target.value)}
            placeholder="+7 (900) 000-00-00 или mail@site.ru"
            className={inputCls}
          />
          {errors.contact && <p className={errCls}>{errors.contact}</p>}
        </div>
      </div>

      <div>
        <label htmlFor={`${formId}-region`} className="text-[11px] font-bold tracking-wider text-obsidian uppercase">
          Регион строительства *
        </label>
        <input
          id={`${formId}-region`}
          type="text"
          value={fields.region}
          onChange={(e) => {
            setFields((f) => ({ ...f, region: e.target.value }));
            if (errors.region) setErrors((er) => ({ ...er, region: '' }));
          }}
          placeholder="Область, край или город участка"
          className={inputCls}
        />
        <div className="mt-2 flex flex-wrap gap-1.5">
          {REGIONS_QUICK.map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => {
                setFields((f) => ({ ...f, region: r }));
                if (errors.region) setErrors((er) => ({ ...er, region: '' }));
              }}
              className="border border-obsidian/15 bg-white px-2.5 py-1 text-[10px] text-obsidian/75 transition hover:border-coral-deep hover:text-coral-deep"
            >
              {r}
            </button>
          ))}
        </div>
        {errors.region && <p className={errCls}>{errors.region}</p>}
      </div>

      <div>
        <label htmlFor={`${formId}-project`} className="text-[11px] font-bold tracking-wider text-obsidian uppercase">
          Интересующий проект
        </label>
        <select
          id={`${formId}-project`}
          value={fields.projectId}
          onChange={(e) => setFields((f) => ({ ...f, projectId: e.target.value }))}
          className={inputCls}
        >
          {PROJECTS.map((p) => (
            <option key={p.id} value={p.id}>
              {p.code} — {p.area} м² (от {formatRubles(p.basePrice)})
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor={`${formId}-comment`} className="text-[11px] font-bold tracking-wider text-obsidian/70 uppercase">
          Комментарий (необязательно)
        </label>
        <textarea
          id={`${formId}-comment`}
          rows={2}
          value={fields.comment}
          onChange={(e) => setFields((f) => ({ ...f, comment: e.target.value }))}
          placeholder="Стороны света участка, сроки, пожелания по планировке…"
          className={inputCls}
        />
        {errors.comment && <p className={errCls}>{errors.comment}</p>}
      </div>

      <div className="flex flex-wrap items-center gap-2 pt-1">
        <button
          type="submit"
          disabled={sending}
          className="inline-flex items-center gap-2 bg-coral-deep px-5 py-3 text-xs font-bold text-white transition hover:bg-obsidian disabled:opacity-60"
        >
          <Send size={14} />
          {sending ? 'Отправляем…' : liveMode ? 'Отправить заявку' : 'Сформировать заявку'}
        </button>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-3 text-xs font-medium text-obsidian/60 hover:text-obsidian"
          >
            Вернуться к 3D
          </button>
        )}
      </div>
    </form>
  );
}
