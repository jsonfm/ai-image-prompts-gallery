import type { ComposerDraft, PromptPart } from '@/types/gallery';

export function assemblePrompt(parts: PromptPart[]): string {
  return parts.filter((part) => part.text.trim()).map((part) => part.text.trim()).join(', ');
}

export function getPromptGuidance(draft: ComposerDraft): string[] {
  const types = new Set(draft.parts.filter((part) => part.text.trim()).map((part) => part.type));
  const messages: string[] = [];
  if (!types.has('subject')) messages.push('Add a clear subject so the scene has a visual anchor.');
  if (!types.has('composition')) messages.push('Consider adding framing or composition to organize the image.');
  if (!types.has('lighting')) messages.push('Lighting direction or softness can make the scene more intentional.');
  const all = assemblePrompt(draft.parts).toLowerCase();
  if (all.includes('hard light') && all.includes('soft light')) messages.push('Hard and soft light may conflict unless you assign them to different sources.');
  if (draft.parts.filter((part) => part.text.trim()).length > 9) messages.push('This is detailed. Check that every phrase has a distinct job; longer is not automatically better.');
  if (messages.length === 0) messages.push('Clear hierarchy: subject, visual structure, and light are all defined.');
  return messages;
}

export const promptPartColors: Record<string, string> = {
  subject: 'bg-red-50 text-red-700 border-red-200 dark:bg-red-400/10 dark:text-red-200 dark:border-red-400/20',
  action: 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-400/10 dark:text-amber-200 dark:border-amber-400/20',
  environment: 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-400/10 dark:text-emerald-200 dark:border-emerald-400/20',
  composition: 'bg-cyan-50 text-cyan-800 border-cyan-200 dark:bg-cyan-400/10 dark:text-cyan-200 dark:border-cyan-400/20',
  camera: 'bg-blue-50 text-blue-800 border-blue-200 dark:bg-blue-400/10 dark:text-blue-200 dark:border-blue-400/20',
  lighting: 'bg-yellow-50 text-yellow-800 border-yellow-200 dark:bg-yellow-400/10 dark:text-yellow-200 dark:border-yellow-400/20',
  color: 'bg-purple-50 text-purple-800 border-purple-200 dark:bg-purple-400/10 dark:text-purple-200 dark:border-purple-400/20',
  style: 'bg-pink-50 text-pink-800 border-pink-200 dark:bg-pink-400/10 dark:text-pink-200 dark:border-pink-400/20',
  mood: 'bg-orange-50 text-orange-800 border-orange-200 dark:bg-orange-400/10 dark:text-orange-200 dark:border-orange-400/20',
  quality: 'bg-slate-50 text-slate-700 border-slate-200 dark:bg-slate-400/10 dark:text-slate-200 dark:border-slate-400/20',
  constraint: 'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-400/10 dark:text-rose-200 dark:border-rose-400/20',
};

export type StudyPromptDiff = {
  kind: 'part' | 'setting';
  label: string;
  left: string;
  right: string;
};

type DiffableStudy = {
  promptParts: PromptPart[];
  generation: { guidance: number };
  photography: { shutterSpeed: string };
};

export function diffStudyPrompts(left: DiffableStudy, right: DiffableStudy): StudyPromptDiff[] {
  const diffs: StudyPromptDiff[] = [];
  const rightByType = new Map(right.promptParts.map((part) => [part.type, part.text]));
  const leftTypes = new Set(left.promptParts.map((part) => part.type));

  for (const part of left.promptParts) {
    const rightText = rightByType.get(part.type);
    if (rightText !== undefined && rightText !== part.text) {
      diffs.push({ kind: 'part', label: part.type, left: part.text, right: rightText });
    }
  }

  for (const part of right.promptParts) {
    if (!leftTypes.has(part.type)) {
      diffs.push({ kind: 'part', label: part.type, left: '—', right: part.text });
    }
  }

  if (left.generation.guidance !== right.generation.guidance) {
    diffs.push({
      kind: 'setting',
      label: 'guidance',
      left: String(left.generation.guidance),
      right: String(right.generation.guidance),
    });
  }

  if (left.photography.shutterSpeed !== right.photography.shutterSpeed) {
    diffs.push({
      kind: 'setting',
      label: 'shutter cue',
      left: left.photography.shutterSpeed,
      right: right.photography.shutterSpeed,
    });
  }

  return diffs;
}
