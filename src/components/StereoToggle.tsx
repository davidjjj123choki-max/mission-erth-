import { Glasses } from 'lucide-react';
import type { StereoMode } from '../game/types';

interface StereoToggleProps {
  mode: StereoMode;
  onChange: (mode: StereoMode) => void;
}

const OPTIONS: { id: StereoMode; label: string; title: string }[] = [
  { id: '2d', label: '2D', title: '2D (Стандартен 4K изглед)' },
  { id: 'sbs', label: 'SBS 3D', title: 'RealD 3D / 3D ТВ (Side-by-Side Half-SBS)' },
  { id: 'anaglyph', label: 'Red/Cyan', title: 'Анаглиф 3D (Red / Cyan очила)' },
];

export function StereoToggle({ mode, onChange }: StereoToggleProps) {
  return (
    <div
      data-testid="stereo-mode-switcher"
      role="group"
      aria-label="3D Режим"
      className="flex h-11 items-center gap-1 rounded-xl border border-cyan-400/35 px-1.5 shadow-lg backdrop-blur-md"
      style={{ backgroundColor: 'rgba(5, 16, 30, 0.9)' }}
    >
      <div className="flex items-center gap-1 pl-1 pr-1 text-cyan-300" title="3D Режим за очила">
        <Glasses className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span className="hidden text-[11px] font-bold tracking-wider uppercase xl:inline">
          3D Режим
        </span>
      </div>
      {OPTIONS.map((opt) => {
        const active = mode === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            tabIndex={-1}
            data-testid={`stereo-btn-${opt.id}`}
            title={opt.title}
            aria-pressed={active}
            onClick={(e) => {
              e.currentTarget.blur();
              onChange(opt.id);
            }}
            className={`cursor-pointer whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-extrabold transition-colors ${
              active
                ? opt.id === 'sbs'
                  ? 'bg-cyan-400 text-slate-950 shadow-sm'
                  : opt.id === 'anaglyph'
                  ? 'bg-rose-400 text-slate-950 shadow-sm'
                  : 'bg-slate-100 text-slate-950 shadow-sm'
                : 'text-slate-200 hover:bg-white/10 hover:text-white'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
