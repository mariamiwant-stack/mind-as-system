import { BRAND_MARK } from '../data/content';
import footerCity from '../assets/home/footer-city.jpg';
import { FerzinLabCredit } from './FerzinLabCredit';

/* Общий слим-футер «семьи» (как на странице урока): эмблема + название | О КУРСЕ + панорама. */
export function PageFooter() {
  return (
    <footer className="relative mt-16 overflow-hidden border-t border-[var(--hc-line)] lg:mt-20">
      <img
          decoding="async"
        src={footerCity}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[150px] w-full object-cover opacity-45 [mask-image:linear-gradient(180deg,transparent_0%,#000_55%)]"
      />
      <div className="container-x relative flex flex-col items-center gap-4 py-8 md:flex-row md:justify-between md:gap-8">
        <div className="flex items-center gap-3">
          <a
            href="#/"
            className="flex shrink-0 items-center gap-2.5 font-serif text-[15px] font-semibold text-[var(--hc-ink)]"
            aria-label="Mind as system — на главную"
          >
            <span className="raw-svg block h-7 w-7 text-[var(--hc-ink)]">
              <span dangerouslySetInnerHTML={{ __html: BRAND_MARK }} />
            </span>
            <span>Mind as system</span>
          </a>
          <span className="hidden h-4 w-px bg-[var(--hc-line-2)] sm:block" aria-hidden="true" />
          <a
            href="#/about"
            className="font-mono text-[10.5px] font-semibold uppercase tracking-[.14em] text-[var(--hc-ink-2)] transition-colors hover:text-[var(--hc-ink)]"
          >
            О курсе
          </a>
        </div>
        <div className="flex flex-col items-center gap-2 md:items-end">
          <p className="text-center font-mono text-[9.5px] font-semibold uppercase leading-relaxed tracking-[.16em] text-[var(--hc-ink-2)] md:text-right">
            Лучшая версия тебя начинается здесь
          </p>
          <FerzinLabCredit />
        </div>
      </div>
    </footer>
  );
}
