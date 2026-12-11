import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate} from 'remotion';
import type {WordTiming} from '../lib/words';

/**
 * Word-by-word karaoke caption, matched to refs:
 * white bold lowercase, heavy black outline, bottom-center (~y 76%),
 * current word pops slightly larger. Grouped 1-3 words like the refs.
 */
export const Caption: React.FC<{words: WordTiming[]; offsetSec?: number}> = ({words, offsetSec = 0}) => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = frame / fps - offsetSec;

  const idx = words.findIndex((w) => t >= w.start && t < w.end);
  if (idx < 0) return null;
  const cur = words[idx];

  // show current word, plus next word if it starts within 0.35s (refs pair words)
  const next = words[idx + 1];
  const showNext = next && next.start - t < 0.35 && cur.text.length < 9;
  const label = showNext ? `${cur.text} ${next.text}` : cur.text;
  const pop = 1 + 0.06 * Math.max(0, 1 - (t - cur.start) / 0.12);

  // fade in/out at word edges
  const fade = interpolate(t - cur.start, [0, 0.03], [0.4, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: height * 0.72,
          textAlign: 'center',
          fontFamily: 'Arial Black, Arial, sans-serif',
          fontWeight: 900,
          fontSize: width * 0.088,
          lineHeight: 1.05,
          color: '#ffffff',
          textTransform: 'lowercase',
          letterSpacing: '-0.01em',
          transform: `scale(${pop})`,
          opacity: fade,
          textShadow: [
            `${width * 0.008}px ${width * 0.008}px 0 #000`,
            `-${width * 0.008}px ${width * 0.008}px 0 #000`,
            `${width * 0.008}px -${width * 0.008}px 0 #000`,
            `-${width * 0.008}px -${width * 0.008}px 0 #000`,
            `0 ${width * 0.012}px ${width * 0.02}px rgba(0,0,0,0.55)`,
          ].join(','),
        }}
      >
        {label}
      </div>
    </AbsoluteFill>
  );
};
