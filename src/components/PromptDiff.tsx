import { ArrowRight, Check, Copy, GitCompareArrows } from 'lucide-react';
import { useState } from 'react';
import { promptPartColors, type StudyPromptDiff } from '@/lib/prompt';

type PromptDiffProps = {
  leftLabel: string;
  rightLabel: string;
  leftPrompt: string;
  rightPrompt: string;
  diffs: StudyPromptDiff[];
};

export function PromptDiff({ leftLabel, rightLabel, leftPrompt, rightPrompt, diffs }: PromptDiffProps) {
  const [copied, setCopied] = useState<'left' | 'right' | null>(null);

  async function copyPrompt(side: 'left' | 'right', prompt: string) {
    await navigator.clipboard.writeText(prompt);
    setCopied(side);
    window.setTimeout(() => setCopied(null), 1600);
  }

  if (diffs.length === 0) {
    return (
      <div className="mt-4 rounded-xl border border-line bg-panel px-4 py-3 text-xs text-muted">
        These frames use the same prompt text. Any visible difference comes from generation settings or model variance.
      </div>
    );
  }

  return (
    <section className="mt-4 overflow-hidden rounded-xl border border-line bg-panel" aria-labelledby="prompt-diff-heading">
      <div className="flex items-start gap-3 border-b border-line px-4 py-3 sm:px-5">
        <GitCompareArrows size={16} className="mt-0.5 shrink-0 text-accent" />
        <div>
          <h3 id="prompt-diff-heading" className="text-[10px] font-semibold uppercase tracking-[.18em] text-bone">
            Prompt difference
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-muted">
            Only the phrases that changed between Frame A and Frame B. Shared language stays in Held constant above.
          </p>
        </div>
      </div>

      <ul className="divide-y divide-line">
        {diffs.map((diff) => (
          <li key={`${diff.kind}-${diff.label}`} className="px-4 py-4 sm:px-5">
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <span
                className={
                  diff.kind === 'part'
                    ? `rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider ${promptPartColors[diff.label] ?? 'border-line text-muted'}`
                    : 'rounded-full border border-acid/30 bg-acid/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-acid'
                }
              >
                {diff.label}
              </span>
              {diff.kind === 'setting' && (
                <span className="text-[10px] uppercase tracking-[.14em] text-muted">Generation setting</span>
              )}
            </div>
            <div className="grid gap-2 sm:grid-cols-[1fr_auto_1fr] sm:items-start">
              <p className="rounded-lg border border-line bg-ink/40 px-3 py-2 text-xs leading-relaxed text-bone">
                <span className="mb-1 block text-[10px] font-semibold uppercase tracking-[.14em] text-muted">A · {leftLabel}</span>
                {diff.left}
              </p>
              <ArrowRight size={14} className="mx-auto hidden text-muted sm:mt-6 sm:block" aria-hidden />
              <p className="rounded-lg border border-accent/30 bg-accent/5 px-3 py-2 text-xs leading-relaxed text-bone">
                <span className="mb-1 block text-[10px] font-semibold uppercase tracking-[.14em] text-accent">B · {rightLabel}</span>
                {diff.right}
              </p>
            </div>
          </li>
        ))}
      </ul>

      <details className="border-t border-line">
        <summary className="cursor-pointer px-4 py-3 text-xs font-medium text-muted transition hover:text-bone sm:px-5">
          Show full prompts
        </summary>
        <div className="grid gap-3 px-4 pb-4 sm:grid-cols-2 sm:px-5">
          {(
            [
              ['left', 'A', leftLabel, leftPrompt],
              ['right', 'B', rightLabel, rightPrompt],
            ] as const
          ).map(([side, frame, label, prompt]) => (
            <div key={side} className="rounded-lg border border-line bg-ink/40 p-3">
              <div className="mb-2 flex items-center justify-between gap-2">
                <p className="text-[10px] font-semibold uppercase tracking-[.14em] text-muted">
                  {frame} · {label}
                </p>
                <button
                  type="button"
                  onClick={() => copyPrompt(side, prompt)}
                  className="flex items-center gap-1.5 text-[11px] text-muted hover:text-bone"
                >
                  {copied === side ? <Check size={13} /> : <Copy size={13} />}
                  {copied === side ? 'Copied' : 'Copy'}
                </button>
              </div>
              <p className="break-words text-xs leading-relaxed text-bone/90">{prompt}</p>
            </div>
          ))}
        </div>
      </details>
    </section>
  );
}
