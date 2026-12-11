import React from 'react';
import {Composition, continueRender, delayRender, staticFile} from 'remotion';
import type {Plan} from './lib/types';
import {evenlyTimed, estimateSeconds, type WordTiming} from './lib/words';
import {Rick3D} from './scenes/Rick3D';

const FPS = 30;
const WIDTH = 1080;
const HEIGHT = 1920;

async function loadWords(plan: Plan): Promise<WordTiming[]> {
  if (plan.wordsSrc) {
    try {
      try { const res = await fetch(staticFile(plan.wordsSrc)); if (res.ok) return (await res.json()) as WordTiming[]; } catch {}
      try { const res = await fetch(plan.wordsSrc);
      if (res.ok) return (await res.json()) as WordTiming[];
    } catch {
      /* fall through to evenly-timed estimate */
    }
  }
  const text = plan.beats.map((b) => b.say ?? '').join(' ');
  const total = plan.beats.reduce((s, b) => s + b.dur, 0) || estimateSeconds(text);
  return evenlyTimed(text, total);
}

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="Rick3D"
      component={Rick3D as never}
      width={WIDTH}
      height={HEIGHT}
      fps={FPS}
      durationInFrames={FPS * 60}
      defaultProps={{plan: {title: 'demo', beats: []} as Plan, words: [] as WordTiming[], audioSrc: undefined as string|undefined}}
      calculateMetadata={async ({props}) => {
        const plan = props.plan as Plan;
        const handle = delayRender('loading word timings');
        const words = await loadWords(plan).catch(() => []);
        continueRender(handle);
        const lastBeatEnd = plan.beats.length
          ? Math.max(...plan.beats.map((b) => b.at + b.dur))
          : 60;
        const est = plan.beats.map((b) => b.say ?? '').join(' ');
        const durSec = Math.max(lastBeatEnd, estimateSeconds(est));
        const forced = Number((props as any).durationInFrames) || 0;
        return {
          durationInFrames: Math.max(1, Math.round((forced > 0 ? forced : durSec * FPS))),
          props: {...props, words, audioSrc: plan.audioSrc},
        };
      }}
    />
  );
};
