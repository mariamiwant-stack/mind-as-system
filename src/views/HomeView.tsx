import { useApp } from '../state/AppContext';
import { usePrefersReducedMotion } from '../components/fx';
import { HeroCinema } from '../components/home/HeroCinema';
import { BentoRow, HomeFooter, NextStepCard, PathModules, StatStrip } from '../components/home/HomeSections';

function scrollToPath(reduced: boolean) {
  const el = document.getElementById('path');
  if (!el) return;
  // Native smooth scrolling does not advance in a background tab — jump instantly there.
  const smooth = !reduced && document.visibilityState === 'visible';
  el.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' });
}

export default function HomeView() {
  const { pct, doneCount, recommendedLessonId } = useApp();
  const reduced = usePrefersReducedMotion();
  const recId = recommendedLessonId ?? 5;

  return (
    <div className="home-cinema">
      <HeroCinema pct={pct} done={doneCount} recId={recId} onScrollToPath={() => scrollToPath(reduced)} />

      <div className="container-x relative z-10 pb-2 pt-6 md:pt-7">
        <StatStrip />
        <NextStepCard />
        <PathModules />
        <BentoRow />
      </div>

      <HomeFooter />
    </div>
  );
}
