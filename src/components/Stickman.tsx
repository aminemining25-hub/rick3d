import React, {useMemo} from 'react';
import {useCurrentFrame, useVideoConfig, interpolate, Easing} from 'remotion';

/**
 * 2D stickman rendered as flat vector shapes inside the 3D world — a camera-
 * facing group (billboard in practice via always facing +Z; the camera stays
 * on +Z axis looking at -Z, so flat XY shapes read correctly).
 *
 * Proportions from refs: huge round head (~38% of height), tiny torso,
 * thin pipe limbs with round knob hands/feet.
 */
export type Pose = 'idle' | 'talk' | 'angry' | 'smug' | 'shock' | 'calm' | 'point';
export type Gesture = 'none' | 'point' | 'raise' | 'shrug' | 'wave' | 'hold' | 'swing';

export interface StickmanProps {
  hair?: string;
  hairStyle?: 'cap' | 'bun' | 'spiky' | 'none';
  outfit?: string;
  trim?: string;
  outfitStyle?: 'tunic' | 'vest' | 'suit' | 'kimono' | 'flightsuit';
  pose?: Pose;
  gesture?: Gesture;
  sweat?: boolean;
  talkPulse?: number; // 0..1 mouth open amount driven by VO amplitude
  seed?: number;
}

const LIMB = '#151515';
const OUTLINE = '#111111';

function Face({pose, talkPulse}: {pose: Pose; talkPulse: number}) {
  const angry = pose === 'angry';
  const smug = pose === 'smug';
  const shock = pose === 'shock';
  const calm = pose === 'calm';
  const browY = angry ? -0.10 : shock ? -0.16 : -0.06;
  const browRot = angry ? 0.5 : 0;
  const mouthOpen = pose === 'talk' ? 0.25 + talkPulse * 0.75 : pose === 'shock' ? 0.9 : 0;
  return (
    <group>
      {/* eyes */}
      {calm ? (
        <>
          <path d="M -0.22 0.02 Q -0.14 -0.06 -0.06 0.02" stroke={OUTLINE} strokeWidth={0.045} fill="none" strokeLinecap="round" />
          <path d="M 0.06 0.02 Q 0.14 -0.06 0.22 0.02" stroke={OUTLINE} strokeWidth={0.045} fill="none" strokeLinecap="round" />
        </>
      ) : shock ? (
        <>
          <circle cx={-0.14} cy={0} r={0.075} fill="white" stroke={OUTLINE} strokeWidth={0.035} />
          <circle cx={0.14} cy={0} r={0.075} fill="white" stroke={OUTLINE} strokeWidth={0.035} />
          <circle cx={-0.14} cy={0} r={0.03} fill={OUTLINE} />
          <circle cx={0.14} cy={0} r={0.03} fill={OUTLINE} />
        </>
      ) : (
        <>
          <ellipse cx={-0.14} cy={0} rx={0.045} ry={smug ? 0.02 : 0.06} fill={OUTLINE} />
          <ellipse cx={0.14} cy={0} rx={0.045} ry={smug ? 0.02 : 0.06} fill={OUTLINE} />
        </>
      )}
      {/* brows */}
      <line x1={-0.24} y1={browY} x2={-0.05} y2={browY - browRot * 0.12} stroke={OUTLINE} strokeWidth={0.04} strokeLinecap="round" />
      <line x1={0.05} y1={browY - browRot * 0.12} x2={0.24} y2={browY} stroke={OUTLINE} strokeWidth={0.04} strokeLinecap="round" />
      {/* mouth */}
      {pose === 'angry' ? (
        <path d="M -0.13 0.20 Q 0 0.13 0.13 0.20" stroke={OUTLINE} strokeWidth={0.045} fill="none" strokeLinecap="round" />
      ) : mouthOpen > 0.05 ? (
        <ellipse cx={0} cy={0.18} rx={0.07 + mouthOpen * 0.05} ry={0.03 + mouthOpen * 0.075} fill={OUTLINE} />
      ) : (
        <path d="M -0.10 0.17 Q 0 0.23 0.10 0.17" stroke={OUTLINE} strokeWidth={0.04} fill="none" strokeLinecap="round" />
      )}
    </group>
  );
}

function Hair({style, color}: {style?: string; color?: string}) {
  if (!style || style === 'none' || !color) return null;
  if (style === 'bun') {
    return (
      <group>
        <path d="M -0.52 -0.05 A 0.54 0.44 0 0 1 0.52 -0.05 L 0.50 0.16 Q 0 -0.10 -0.50 0.16 Z" fill={color} stroke={OUTLINE} strokeWidth={0.05} />
        <circle cx={0} cy={-0.52} r={0.16} fill={color} stroke={OUTLINE} strokeWidth={0.05} />
      </group>
    );
  }
  if (style === 'spiky') {
    return <path d="M -0.52 0.05 L -0.30 -0.38 L -0.12 -0.18 L 0.02 -0.44 L 0.16 -0.20 L 0.32 -0.40 L 0.52 0.05 Q 0 -0.16 -0.52 0.05 Z" fill={color} stroke={OUTLINE} strokeWidth={0.05} strokeLinejoin="round" />;
  }
  return <path d="M -0.52 -0.02 A 0.54 0.46 0 0 1 0.52 -0.02 L 0.50 0.14 Q 0 -0.12 -0.50 0.14 Z" fill={color} stroke={OUTLINE} strokeWidth={0.05} />;
}

function Costume({style, color, trim}: {style?: string; color?: string; trim?: string}) {
  const c = color ?? '#3d6fb4';
  const t = trim ?? '#ffffff';
  return (
    <group>
      {/* torso: rounded pill tunic */}
      <path d="M -0.30 0 L -0.30 -0.62 Q -0.30 -0.78 0 -0.78 Q 0.30 -0.78 0.30 -0.62 L 0.30 0 Z" fill={c} stroke={OUTLINE} strokeWidth={0.06} />
      {style === 'vest' && <path d="M -0.30 -0.18 L 0.30 -0.18 L 0.30 -0.34 L -0.30 -0.34 Z" fill={t} opacity={0.85} />}
      {style === 'suit' && (
        <>
          <path d="M -0.08 -0.08 L 0 -0.42 L 0.08 -0.08 Z" fill={t} />
          <circle cx={0} cy={-0.28} r={0.035} fill={OUTLINE} />
          <circle cx={0} cy={-0.42} r={0.035} fill={OUTLINE} />
          <circle cx={0} cy={-0.56} r={0.035} fill={OUTLINE} />
        </>
      )}
      {style === 'kimono' && (
        <>
          <path d="M -0.30 -0.06 L 0.16 -0.62 L 0.30 -0.50 L -0.16 0 Z" fill={t} opacity={0.9} />
          <path d="M 0.30 -0.06 L -0.16 -0.62 L -0.30 -0.50 L 0.16 0 Z" fill={t} opacity={0.9} />
          <path d="M -0.32 -0.34 L 0.32 -0.34 L 0.32 -0.24 L -0.32 -0.24 Z" fill={OUTLINE} />
        </>
      )}
      {style === 'flightsuit' && (
        <>
          <path d="M -0.30 -0.50 L 0 -0.40 L 0.30 -0.50 L 0.30 -0.38 L -0.30 -0.38 Z" fill={t} />
          <circle cx={-0.16} cy={-0.52} r={0.07} fill="#b31942" stroke={OUTLINE} strokeWidth={0.03} />
          <rect x={0.02} y={-0.58} width={0.24} height={0.12} fill={t} stroke={OUTLINE} strokeWidth={0.03} />
        </>
      )}
    </group>
  );
}

export const Stickman: React.FC<StickmanProps> = (props) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const seed = props.seed ?? 0;
  const pose = props.pose ?? 'idle';
  const gesture = props.gesture ?? 'none';

  const bob = Math.sin((frame / fps) * 2.2 + seed * 1.7) * 0.02;
  const sway = Math.sin((frame / fps) * 1.1 + seed) * 0.015;
  const headTilt = Math.sin((frame / fps) * 0.9 + seed * 2.1) * 0.03;

  const armAngles = useMemo(() => {
    const base = {left: 0.35, right: -0.35};
    switch (gesture) {
      case 'point': return {left: 0.35, right: -1.25};
      case 'raise': return {left: 0.35, right: -2.4};
      case 'shrug': return {left: 1.15, right: -1.15};
      case 'wave': return {left: 0.35, right: -2.0 + Math.sin(frame / 4) * 0.35};
      case 'hold': return {left: 0.55, right: -0.55};
      case 'swing': return {left: 0.3, right: -2.8 + Math.sin(frame / 6) * 0.7};
      default: return base;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gesture, frame]);

  return (
    <group position={[0, bob, 0]} rotation={[0, 0, sway]}>
      {/* legs */}
      <line x1={-0.12} y1={0} x2={-0.16} y2={0.62} stroke={LIMB} strokeWidth={0.09} strokeLinecap="round" />
      <line x1={0.12} y1={0} x2={0.16} y2={0.62} stroke={LIMB} strokeWidth={0.09} strokeLinecap="round" />
      <circle cx={-0.16} cy={0.64} r={0.07} fill={LIMB} />
      <circle cx={0.16} cy={0.64} r={0.07} fill={LIMB} />
      {/* arms (behind torso edges) */}
      <group position={[-0.30, -0.18, -0.01]} rotation={[0, 0, armAngles.left]}>
        <line x1={0} y1={0} x2={0} y2={0.52} stroke={LIMB} strokeWidth={0.08} strokeLinecap="round" />
        <circle cx={0} cy={0.55} r={0.07} fill={OUTLINE} />
      </group>
      <group position={[0.30, -0.18, -0.01]} rotation={[0, 0, armAngles.right]}>
        <line x1={0} y1={0} x2={0} y2={0.52} stroke={LIMB} strokeWidth={0.08} strokeLinecap="round" />
        <circle cx={0} cy={0.55} r={0.07} fill={OUTLINE} />
      </group>
      {/* torso costume */}
      <Costume style={props.outfitStyle} color={props.outfit} trim={props.trim} />
      {/* neck */}
      <line x1={0} y1={-0.72} x2={0} y2={-0.84} stroke={LIMB} strokeWidth={0.08} />
      {/* head */}
      <group position={[0, -1.38, 0.02]} rotation={[0, 0, headTilt]}>
        <circle r={0.54} fill="#fdfdf8" stroke={OUTLINE} strokeWidth={0.07} />
        <group position={[0, -0.03, 0.01]}>
          <Face pose={pose} talkPulse={props.talkPulse ?? 0} />
        </group>
        <Hair style={props.hairStyle} color={props.hair} />
        {props.sweat && (
          <path d="M 0.40 -0.28 Q 0.52 -0.08 0.44 0.06 Q 0.38 0.14 0.33 0.05 Q 0.27 -0.08 0.40 -0.28 Z" fill="#8fd0ff" stroke="#3a7ca5" strokeWidth={0.02} />
        )}
      </group>
    </group>
  );
};
