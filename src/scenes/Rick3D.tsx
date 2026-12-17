import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, Easing, Audio, staticFile} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import type {Plan, Beat, ActorSpec} from '../lib/types';
import type {WordTiming} from '../lib/words';
import {SetWorld, SetLighting} from './sets';
import {Stickman} from '../components/Stickman';
import {Caption} from '../components/Caption';

function beatAt(plan: Plan, t: number): {beat: Beat; idx: number} {
  let idx = 0;
  for (let i = 0; i < plan.beats.length; i++) {
    if (t >= plan.beats[i].at) idx = i;
  }
  const beat = plan.beats[idx] ?? plan.beats[0];
  return {beat, idx};
}

/** Camera presets from refs: always a slow drift/push, never locked-off. */
const CameraRig: React.FC<{beat: Beat; localT: number}> = ({beat, localT}) => {
  const {camera} = useThree();
  const drift = Math.sin(localT * 0.55) * 0.12;
  const push = Math.min(1, localT / Math.max(0.001, beat.dur)) * 0.55;
  const railwayOffset = beat.set === 'railway-canyon' ? 2.8 : 0;
  const fromBase = beat.cam === 'close' ? [0.25, 0.9, 4.4] : beat.cam === 'insert' ? [0, 0.2, 3.0] : beat.cam === 'wide' ? [0, 0.8, 7.0] : beat.cam === 'pushin' ? [0, 0.7, 6.0] : [0, 0.55, 4.4];
  const from = [fromBase[0], fromBase[1], fromBase[2] + railwayOffset];
  const toBase = beat.cam === 'wide' ? [0, 0.9, 7.4] : [from[0] * 0.4, from[1] * 0.85, from[2] - 0.9];
  const to = [toBase[0], toBase[1], toBase[2] + railwayOffset];
  const k = Easing.inOut(Easing.ease)(Math.min(1, localT / Math.max(0.001, beat.dur)));
  camera.position.set(
    THREE.MathUtils.lerp(from[0], to[0], k) + drift,
    THREE.MathUtils.lerp(from[1], to[1], k) + Math.sin(localT * 0.8) * 0.03,
    THREE.MathUtils.lerp(from[2], to[2], k) - push * 0.25,
  );
  const lookY = beat.cam === 'close' ? 0.35 : beat.cam === 'insert' ? -0.4 : beat.cam === 'wide' ? 0.15 : 0.0;
  camera.lookAt(0, lookY, 0);
  return null;
};

const Actor: React.FC<{spec: ActorSpec; talking: boolean; pulse: number; index: number}> = ({spec, talking, pulse, index}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const env = interpolate(frame, [0, 8], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const scale = (spec.scale ?? 1) * env;
  const pose = talking && spec.pose !== 'angry' && spec.pose !== 'smug' && spec.pose !== 'shock' && spec.pose !== 'calm'
    ? 'talk'
    : (spec.pose ?? 'idle');
  return (
    <group position={spec.pos} scale={scale}>
      <Stickman
        hair={spec.hair}
        hairStyle={spec.hairStyle}
        outfit={spec.outfit}
        outfitStyle={spec.outfitStyle}
        trim={spec.trim}
        pose={pose as never}
        gesture={spec.gesture}
        sweat={spec.sweat}
        talkPulse={talking ? pulse : 0}
        seed={index * 1.7 + 1}
      />
    </group>
  );
};

export const Rick3D: React.FC<{plan: Plan; words: WordTiming[]; audioSrc?: string}> = ({plan, words, audioSrc}) => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const t = frame / fps;
  const {beat, idx} = beatAt(plan, t);
  const localT = t - beat.at;

  // mouth pulse: syllable-ish flap while this beat's VO is active
  const inBeat = words.some((w) => t >= w.start && t < w.end && w.text);
  const speaking = beat.say ? inBeat : false;
  const pulse = speaking ? 0.5 + 0.5 * Math.sin(frame / 3.2) : 0;

  // hard cut between beats (refs cut, no dissolves inside a shot)
  const cutFade = interpolate(localT, [0, 0.07], [0.25, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  return (
    <AbsoluteFill style={{backgroundColor: '#06080f'}}>
      <ThreeCanvas width={1080} height={1920} gl={{preserveDrawingBuffer: true}} shadows camera={{fov: 46, near: 0.1, far: 100, position: [0, 0.7, 6]}}>
        <SetWorld set={beat.set} time={t} />
        <SetLighting set={beat.set} />
        <CameraRig beat={beat} localT={localT} />
        <group key={`${idx}-${beat.set}`}>
          {(beat.actors ?? []).map((a, i) => (
            <Actor key={a.id} spec={a} talking={speaking && i === 0} pulse={pulse} index={i} />
          ))}
        </group>
      </ThreeCanvas>

      {/* vignette */}
      <AbsoluteFill
        style={{
          background: 'radial-gradient(circle at 50% 42%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.38) 100%)',
          opacity: cutFade,
          pointerEvents: 'none',
        }}
      />

      <Caption words={words} />

      {beat.set === 'railway-canyon' && t < 3 && (
        <div style={{
          position: 'absolute', top: 115, left: 48, right: 48,
          textAlign: 'center', color: '#ffffff', fontFamily: 'Arial Black, Arial, sans-serif',
          fontWeight: 900, fontSize: 68, lineHeight: 0.98, letterSpacing: '-0.035em',
          WebkitTextStroke: '5px #111820', paintOrder: 'stroke fill',
          textShadow: '0 7px 0 #111820', pointerEvents: 'none',
        }}>
          PERFECT RAILROADS<br />FAIL IN THE HEAT
        </div>
      )}

      {audioSrc && <Audio src={staticFile(audioSrc)} />}
      <span style={{display: 'none'}}>{durationInFrames}</span>
    </AbsoluteFill>
  );
};
