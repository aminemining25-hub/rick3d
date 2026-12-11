export interface WordTiming {
  text: string;   // lowercase, includes punctuation as spoken
  start: number;  // seconds
  end: number;    // seconds
}

/** Split a script into words and distribute evenly (used when only audio duration is known). */
export function evenlyTimed(text: string, durationSec: number): WordTiming[] {
  const raw = text.trim().split(/\s+/).filter(Boolean);
  if (raw.length === 0) return [];
  const per = durationSec / raw.length;
  return raw.map((w, i) => ({
    text: w.toLowerCase(),
    start: i * per,
    end: (i + 1) * per,
  }));
}

/** Estimate speaking time: ~2.6 words/sec for emphatic narration. */
export function estimateSeconds(text: string): number {
  const n = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(2, n / 2.6);
}
