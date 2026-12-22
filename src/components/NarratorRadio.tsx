import { Radio } from 'lucide-react';

interface NarratorRadioProps {
  message: string;
  accentColor?: string;
}

export function NarratorRadio({ message, accentColor = '#38bdf8' }: NarratorRadioProps) {
  return (
    <div
      className="pointer-events-auto flex w-full max-w-2xl items-center gap-3 rounded-xl border border-white/15 px-4 py-2.5 shadow-[0_8px_28px_rgba(2,10,22,0.65)]"
      style={{ backgroundColor: 'rgba(6, 18, 32, 0.9)' }}
      aria-live="polite"
    >
      <div
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border"
        style={{
          borderColor: `${accentColor}66`,
          backgroundColor: `${accentColor}22`,
          color: accentColor,
        }}
      >
        <Radio className="h-4 w-4" aria-hidden="true" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span
            className="font-display text-xs font-bold tracking-wide"
            style={{ color: accentColor }}
          >
            НАУЧЕН ВОДАЧ
          </span>
          <span className="flex items-end gap-0.5" aria-hidden="true">
            <span className="h-1.5 w-0.5 animate-pulse rounded-full bg-sky-300" />
            <span className="h-2.5 w-0.5 animate-pulse rounded-full bg-sky-300" style={{ animationDelay: '150ms' }} />
            <span className="h-2 w-0.5 animate-pulse rounded-full bg-sky-300" style={{ animationDelay: '300ms' }} />
          </span>
        </div>
        <p className="mt-0.5 text-sm font-medium leading-snug text-slate-50 md:text-[15px]">
          {message}
        </p>
      </div>
    </div>
  );
}
