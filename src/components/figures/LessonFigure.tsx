import type { Lesson } from '../../data/content';
import { DrawSvg } from '../motion';
import { RawSvg } from '../fx';
import { ForgettingCurve } from './ForgettingCurve';
import { MotionChain, CHAIN_LESSON5, CHAIN_LESSON6 } from './MotionChain';
import { AttentionGate } from './AttentionGate';
import { ImageBoost } from './ImageBoost';
import { AssociationLink } from './AssociationLink';
import { DigitCodes } from './DigitCodes';
import { ToolPicker } from './ToolPicker';
import { WorkPipeline } from './WorkPipeline';
import { OutcomesFigure } from './OutcomesFigure';

/**
 * Единая точка рендера схемы урока:
 *  - урок 1 → нативная «Кривая забывания» (полноразмерная или compact);
 *  - уроки 2–9 → живые интерактивные схемы (полные или компактные миниатюры);
 *  - запасной вариант → прежний SVG из content.json (DrawSvg / RawSvg).
 */
export function LessonFigure({
  lesson,
  compact = false,
  mode = 'draw',
  className,
  caption,
}: {
  lesson: Lesson;
  compact?: boolean;
  mode?: 'draw' | 'raw';
  className?: string;
  caption?: string;
}) {
  const n = lesson.number;
  if (n === 0) return <OutcomesFigure compact={compact} className={className} caption={caption} />;
  if (n === 1) return <ForgettingCurve compact={compact} className={className} />;
  if (n === 2) return <AttentionGate compact={compact} className={className} caption={caption} />;
  if (n === 3) return <ImageBoost compact={compact} className={className} caption={caption} />;
  if (n === 4) return <AssociationLink compact={compact} className={className} caption={caption} />;
  if (n === 5) return <MotionChain config={CHAIN_LESSON5} compact={compact} className={className} caption={caption} />;
  if (n === 6) return <MotionChain config={CHAIN_LESSON6} compact={compact} className={className} caption={caption} />;
  if (n === 7) return <DigitCodes compact={compact} className={className} caption={caption} />;
  if (n === 8) return <ToolPicker compact={compact} className={className} caption={caption} />;
  if (n === 9) return <WorkPipeline compact={compact} className={className} caption={caption} />;
  if (mode === 'raw') {
    return <RawSvg svg={lesson.demo.fig} className={className} />;
  }
  return <DrawSvg svg={lesson.demo.fig} className={className} />;
}
