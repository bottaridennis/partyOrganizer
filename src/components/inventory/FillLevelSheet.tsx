import { useState } from 'react';
import { CheckCheck } from 'lucide-react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Bottle, TONE_TEXT, fillLabel, fillTone } from '../ui/Bottle';
import { useParty } from '../../lib/party-context';
import { cn } from '../../lib/utils';
import { useToast } from '../ui/Toast';
import type { Product } from '../../types';

const PRESETS = [
  { value: 100, label: 'Piena' },
  { value: 75, label: '¾' },
  { value: 50, label: '½' },
  { value: 25, label: '¼' },
  { value: 10, label: 'Fondo' },
];

/** Quick "how full is the open bottle?" sheet, built for one thumb at the party. */
export function FillLevelSheet({ product, onClose }: { product: Product; onClose: () => void }) {
  const { actions, isOrganizer, me } = useParty();
  const toast = useToast();
  const [level, setLevel] = useState(product.fillLevel ?? 100);
  const [busy, setBusy] = useState<'save' | 'finish' | null>(null);
  const tone = fillTone(level);

  const save = async () => {
    setBusy('save');
    const ok = await toast.run(() => actions.setFillLevel(product, level), `${product.name}: ${level}%`);
    setBusy(null);
    if (ok) onClose();
  };

  const finish = async () => {
    setBusy('finish');
    const outcome = { result: 'done' as 'done' | 'requested' };
    const ok = await toast.run(async () => {
      outcome.result = await actions.finishBottle(product, me?.id || 'GENERAL');
    });
    setBusy(null);
    if (ok) {
      toast.success(outcome.result === 'requested' ? 'Richiesta inviata: un organizzatore toglierà la bottiglia' : product.quantity > 1 ? `Bottiglia finita: ne restano ${product.quantity - 1}, la prossima è piena` : `${product.name} è finito: lo trovi nella lista della spesa`);
      onClose();
    }
  };

  return (
    <Modal
      open
      onClose={onClose}
      size="sm"
      title="Quanto ne è rimasto?"
      description={<><span className="font-semibold text-ink">{product.name}</span> · {product.quantity} {product.quantity === 1 ? 'bottiglia' : 'bottiglie'} in dispensa</>}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Annulla</Button>
          <Button onClick={save} loading={busy === 'save'} disabled={!!busy || level === (product.fillLevel ?? 100)}>Salva {level}%</Button>
        </>
      }
    >
      <div className="flex items-center gap-5">
        <Bottle level={level} height={132} />
        <div className="flex-1 min-w-0">
          <p className={cn('font-display text-5xl font-extrabold tabular leading-none', TONE_TEXT[tone])}>{level}%</p>
          <p className="font-semibold mt-1">{fillLabel(level)}</p>
          <p className="text-sm text-ink-3 mt-1">Livello della bottiglia aperta</p>
        </div>
      </div>

      <div className="grid grid-cols-5 gap-2 mt-6" role="radiogroup" aria-label="Livello rapido">
        {PRESETS.map(p => (
          <button
            key={p.value}
            type="button"
            role="radio"
            aria-checked={level === p.value}
            onClick={() => setLevel(p.value)}
            className={cn(
              'h-12 rounded-xl border text-sm font-bold transition-all',
              level === p.value ? 'bg-ink text-bg border-ink' : 'bg-surface border-line text-ink-2 hover:border-line-strong'
            )}
          >
            {p.label}
          </button>
        ))}
      </div>

      <label htmlFor="fill-range" className="block text-sm font-semibold text-ink-2 mt-5 mb-2">Regola con precisione</label>
      <input
        id="fill-range"
        type="range"
        min={0}
        max={100}
        step={5}
        value={level}
        onChange={e => setLevel(parseInt(e.target.value, 10))}
        className="w-full h-8 accent-[var(--brand)]"
        aria-valuetext={`${level}%`}
      />

      {product.quantity > 0 && (
        <button
          type="button"
          onClick={finish}
          disabled={!!busy}
          className="mt-5 w-full flex items-center gap-3 p-4 rounded-2xl bg-danger-soft text-danger-soft-ink text-left hover:brightness-[0.97] disabled:opacity-60"
        >
          <CheckCheck className="w-5 h-5 shrink-0" />
          <span className="flex-1 min-w-0">
            <span className="block font-bold">Bottiglia finita</span>
            <span className="block text-sm opacity-80">
              {isOrganizer
                ? product.quantity > 1 ? `Toglie 1 bottiglia (ne restano ${product.quantity - 1}) e apre la prossima piena` : 'Era l\'ultima: finisce nella lista della spesa'
                : 'Chiede a un organizzatore di togliere 1 bottiglia'}
            </span>
          </span>
        </button>
      )}
    </Modal>
  );
}
