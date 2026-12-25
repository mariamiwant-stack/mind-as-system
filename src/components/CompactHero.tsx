import { ARROW_SVG } from '../data/content';
import { RawSvg } from './fx';

export interface CompactTile {
  icon: string;
  text: string;
}

export interface CompactAction {
  label: string;
  href?: string;
  onClick?: () => void;
  primary?: boolean;
}

/*
 * Компактный кинематографичный hero (для служебных страниц: пошаговый режим урока, настройки).
 * Тёмная сцена с вуалями + заголовок, подзаголовок, кнопки, стеклянные чипы и нижняя строка.
 */
export function CompactHero({
  image,
  eyebrow,
  lines,
  sub,
  tiles = [],
  actions = [],
  slogan,
  credits,
}: {
  image: string;
  eyebrow: string;
  lines: string[];
  sub?: string;
  tiles?: CompactTile[];
  actions?: CompactAction[];
  slogan?: string;
  credits?: string;
}) {
  const btnPrimary =
    'home-btn-primary inline-flex h-11 items-center gap-2.5 rounded-full px-6 text-[14.5px] font-semibold text-white md:h-12 md:px-7';
  const btnGhost =
    'inline-flex h-11 items-center rounded-full border border-white/45 bg-white/15 px-5 text-[14px] font-medium text-white transition-colors hover:bg-white/25 md:h-12 md:px-6 md:text-[15px]';

  return (
    <section className="compact-hero relative isolate overflow-hidden text-white" data-cursor-light="dark" aria-label={lines.join(' ')}>
      <div className="absolute inset-[-2%] -z-10" aria-hidden="true">
        <img
          src={image}
          alt=""
          draggable={false}
          decoding="async"
          className="h-full w-full scale-[1.03] object-cover object-[62%_42%]"
        />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(8,8,28,.94)_0%,rgba(8,8,28,.82)_30%,rgba(8,8,28,.36)_55%,rgba(8,8,28,0)_76%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(6,6,22,.66)_0%,rgba(6,6,22,.16)_26%,rgba(6,6,22,0)_55%,rgba(6,6,22,.55)_86%,rgba(6,6,22,.82)_100%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_8%_46%,rgba(10,8,30,.6),transparent_66%)]" />
      </div>

      <div
        aria-hidden="true"
        className="hero-glow pointer-events-none absolute right-[18%] top-[4%] hidden h-[46%] w-[46%] rounded-full bg-[radial-gradient(circle_at_50%_50%,rgba(255,196,120,.24),rgba(255,150,80,.08)_50%,transparent_72%)] md:block"
      />

      <div className="container-x relative pb-8 pt-28 md:pb-10 md:pt-36">
        <div className="max-w-[760px]">
          <p className="font-mono text-[10.5px] font-semibold uppercase tracking-[.2em] text-white/75 md:text-[11.5px]">
            {eyebrow}
          </p>
          <p className="compact-hero-title mt-4 uppercase">
            {lines.map((l, i) => (
              <span key={i} className="block">
                {l}
              </span>
            ))}
          </p>
          {sub ? (
            <p className="mt-4 font-mono text-[10.5px] font-medium uppercase tracking-[.2em] text-white/85 md:text-[12px]">
              {sub}
            </p>
          ) : null}

          {actions.length ? (
            <div className="mt-6 flex flex-wrap items-center gap-3 md:mt-7">
              {actions.map((a) =>
                a.href ? (
                  <a key={a.label} href={a.href} className={a.primary ? btnPrimary : btnGhost}>
                    {a.label}
                    {a.primary ? <RawSvg svg={ARROW_SVG} className="h-[18px] w-[18px]" /> : null}
                  </a>
                ) : (
                  <button key={a.label} type="button" onClick={a.onClick} className={a.primary ? btnPrimary : btnGhost}>
                    {a.label}
                    {a.primary ? <RawSvg svg={ARROW_SVG} className="h-[18px] w-[18px]" /> : null}
                  </button>
                ),
              )}
            </div>
          ) : null}

          {tiles.length ? (
            <div className="mt-6 flex flex-wrap items-center gap-2.5 md:mt-7">
              {tiles.map((t) => (
                <span
                  key={t.text}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-[#0c0b26]/70 px-3.5 py-2.5"
                >
                  <RawSvg svg={t.icon} className="h-4 w-4 shrink-0 text-[#ffcf8a]" />
                  <span className="font-mono text-[11px] font-semibold uppercase leading-none tracking-[.12em] text-white/90">
                    {t.text}
                  </span>
                </span>
              ))}
            </div>
          ) : null}
        </div>

        {slogan || credits ? (
          <div className="mt-8 flex flex-col gap-2 pt-4 text-center md:flex-row md:items-center md:justify-between md:text-left">
            {slogan ? (
              <p
                className="font-serif text-[12px] font-medium uppercase tracking-[.22em] text-white md:text-[14px]"
                style={{ textShadow: '0 2px 18px rgba(8,6,26,.75)' }}
              >
                {slogan}
              </p>
            ) : (
              <span />
            )}
            {credits ? (
              <p className="font-mono text-[10.5px] font-medium uppercase tracking-[.16em] text-white/75 md:text-[11.5px]">
                {credits}
              </p>
            ) : null}
          </div>
        ) : null}
      </div>
    </section>
  );
}
