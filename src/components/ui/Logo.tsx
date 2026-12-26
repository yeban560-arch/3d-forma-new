interface LogoProps {
  tone?: 'dark' | 'light';
  className?: string;
  withMonogram?: boolean;
}

/**
 * Оригинальный геометрический знак FORMA:
 * архитектурный план с угловым консольным выносом и смещённой плоскостью.
 */
export function LogoMark({
  tone = 'dark',
  size = 34,
  className = '',
}: {
  tone?: 'dark' | 'light';
  size?: number;
  className?: string;
}) {
  const stroke = tone === 'dark' ? '#141614' : '#FFF8EE';
  const accent = '#E85A36';
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect x="1" y="1" width="38" height="38" stroke={stroke} strokeWidth="1.4" />
      <path d="M10 30V10h20M10 20h14" stroke={stroke} strokeWidth="2.8" />
      <rect x="27" y="15" width="5" height="15" fill={accent} />
    </svg>
  );
}

export function Logo({
  tone = 'dark',
  className = '',
  withMonogram = true,
}: LogoProps) {
  return (
    <span className={`inline-flex items-center gap-3 ${className}`}>
      {withMonogram && <LogoMark tone={tone} />}
      <span className="flex flex-col leading-none">
        <span
          className={`font-sans text-[19px] font-extrabold tracking-[0.22em] ${
            tone === 'dark' ? 'text-obsidian' : 'text-ivory'
          }`}
        >
          FORMA
        </span>
        <span
          className={`mt-1 text-[8px] font-semibold tracking-[0.3em] uppercase ${
            tone === 'dark' ? 'text-obsidian/45' : 'text-ivory/50'
          }`}
        >
          AXIOM × FORMA
        </span>
      </span>
    </span>
  );
}
