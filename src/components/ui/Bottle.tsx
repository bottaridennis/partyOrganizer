import { useId } from 'react';
import { cn } from '../../lib/utils';

export type FillTone = 'ok' | 'warn' | 'danger';

/** Colour band for a bottle's fill level. */
export const fillTone = (level: number): FillTone => (level <= 20 ? 'danger' : level <= 50 ? 'warn' : 'ok');

export const fillLabel = (level: number) =>
  level >= 100 ? 'Piena' : level >= 70 ? 'Quasi piena' : level >= 45 ? 'A metà' : level > 20 ? 'Meno di metà' : level > 0 ? 'Quasi vuota' : 'Vuota';

const TONE_FILL: Record<FillTone, string> = { ok: 'var(--ok)', warn: 'var(--warn)', danger: 'var(--danger)' };
export const TONE_TEXT: Record<FillTone, string> = { ok: 'text-ok', warn: 'text-warn', danger: 'text-danger' };

/**
 * Bottle silhouette filled to `level` percent. The liquid area is the body
 * of the bottle (shoulder to base), so 50% reads as "half a bottle".
 */
export function Bottle({ level, height = 64, className }: { level: number; height?: number; className?: string }) {
  const id = useId().replace(/:/g, '');
  const pct = Math.max(0, Math.min(100, level));
  // Body spans y=30..118 in the 48×120 viewBox.
  const top = 30;
  const bottom = 118;
  const liquidY = bottom - ((bottom - top) * pct) / 100;
  const path =
    'M19 2h10v18c0 4 13 8 13 18v72a8 8 0 0 1-8 8H14a8 8 0 0 1-8-8V38c0-10 13-14 13-18z';
  return (
    <svg viewBox="0 0 48 120" width={(height * 48) / 120} height={height} className={cn('shrink-0', className)} aria-hidden>
      <defs>
        <clipPath id={`b-${id}`}>
          <path d={path} />
        </clipPath>
      </defs>
      <path d={path} fill="var(--surface-3)" />
      <rect
        x="0"
        y={liquidY}
        width="48"
        height={120 - liquidY}
        fill={TONE_FILL[fillTone(pct)]}
        clipPath={`url(#b-${id})`}
        style={{ transition: 'y 500ms ease, height 500ms ease' }}
      />
      {/* glass highlight */}
      <path d="M11 44v58" stroke="white" strokeOpacity=".45" strokeWidth="3" strokeLinecap="round" clipPath={`url(#b-${id})`} />
      <path d={path} fill="none" stroke="var(--line-strong)" strokeWidth="2" />
    </svg>
  );
}
