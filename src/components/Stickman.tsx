import React, {useMemo} from 'react';
import * as THREE from 'three';
import {useCurrentFrame, useVideoConfig} from 'remotion';

/**
 * 2D stickman built from flat Three.js shapes (circle/ring/tube/extrude) so it
 * lives inside the 3D world like the refs: huge white head, thick black
 * outline, tiny costumed torso, pipe limbs with knob hands.
 * NOTE: R3F has no SVG tags — every shape below is real THREE geometry.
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
  talkPulse?: number;
  seed?: number;
}

const LIMB = '#151515';
const OUTLINE = '#111111';
const INK = '#151515';

// ellipse disc via scaled circle geometry (group scale, cheap)
const EllipseDisc: React.FC<{x: number; y: number; z: number; rx: number; ry: number; color: string}> = ({x, y, z, rx, ry, color}) => (
  <mesh position={[x, y, z]} scale={[rx, ry, 1]}>
    <circleGeometry args={[1, 28]} />
    <meshBasicMaterial color={color} toneMapped={false} />
  </mesh>
);

const Ring: React.FC<{x: number; y: number; z: number; r: number; t: number; color: string}> = ({x, y, z, r, t, color}) => (
  <mesh position={[x, y, z]}>
    <ringGeometry args={[r - t / 2, r + t / 2, 32]} />
    <meshBasicMaterial color={color} toneMapped={false} side={THREE.DoubleSide} />
  </mesh>
);

// thick line segment as a stretched capsule-ish cylinder in XY plane
const Bar: React.FC<{x1: number; y1: number; x2: number; y2: number; w: number; color: string; z?: number}> = ({x1, y1, x2, y2, w, color, z = 0}) => {
  const dx = x2 - x1, dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  const ang = Math.atan2(dy, dx);
  return (
    <group position={[(x1 + x2) / 2, (y1 + y2) / 2, z]} rotation={[0, 0, ang]}>
      <mesh>
        <capsuleGeometry args={[w / 2, Math.max(0.001, len - w), 4, 10]} />
        <meshBasicMaterial color={color} toneMapped={false} />
      </mesh>
    </group>
  );
};

// flat shape from THREE.Shape points (for hair caps / torso / sweat drop)
const FlatShape: React.FC<{points: [number, number][]; color: string; z?: number}> = ({points, color, z = 0}) => {
  const geo = useMemo(() => {
    const shape = new THREE.Shape();
    points.forEach(([x, y], i) => (i === 0 ? shape.moveTo(x, y) : shape.lineTo(x, y)));
    shape.closePath();
    return new THREE.ShapeGeometry(shape, 4);
  }, [points]);
  return (
    <mesh geometry={geo} position={[0, 0, z]}>
      <meshBasicMaterial color={color} toneMapped={false} side={THREE.DoubleSide} />
    </mesh>
  );
};

function Face({pose, talkPulse}: {pose: Pose; talkPulse: number}) {
  const angry = pose === 'angry';
  const smug = pose === 'smug';
  const shock = pose === 'shock';
  const calm = pose === 'calm';
  const browY = angry ? -0.10 : shock ? -0.17 : -0.06;
  const mouthOpen = pose === 'talk' ? 0.25 + talkPulse * 0.75 : pose === 'shock' ? 0.9 : 0;
  const arc = (x0: number, x1: number, y: number, bulge: number, z: number) => {
    const pts: [number, number][] = [];
    for (let i = 0; i <= 8; i++) {
      const t = i / 8;
      pts.push([x0 + (x1 - x0) * t, y - Math.sin(t * Math.PI) * bulge]);
    }
    return pts;
  };
  return (
    <group>
      {calm ? (
        <>
          <FlatShape points={arc(-0.22, -0.06, 0.02, 0.06, 0.06)} color={INK} z={0.06} />
          <FlatShape points={arc(0.06, 0.22, 0.02, 0.06, 0.06)} color={INK} z={0.06} />
        </>
      ) : shock ? (
        <>
          <Ring x={-0.14} y={0} z={0.06} r={0.075} t={0.035} color={INK} />
          <Ring x={0.14} y={0} z={0.06} r={0.075} t={0.035} color={INK} />
          <EllipseDisc x={-0.14} y={0} z={0.065} rx={0.03} ry={0.03} color={INK} />
          <EllipseDisc x={0.14} y={0} z={0.065} rx={0.03} ry={0.03} color={INK} />
        </>
      ) : (
        <>
          <EllipseDisc x={-0.14} y={0} z={0.06} rx={0.045} ry={smug ? 0.02 : 0.06} color={INK} />
          <EllipseDisc x={0.14} y={0} z={0.06} rx={0.045} ry={smug ? 0.02 : 0.06} color={INK} />
        </>
      )}
      {/* brows */}
      {angry ? (
        <>
          <Bar x1={-0.24} y1={browY - 0.05} x2={-0.05} y2={browY + 0.02} w={0.045} color={INK} z={0.06} />
          <Bar x1={0.05} y1={browY + 0.02} x2={0.24} y2={browY - 0.05} w={0.045} color={INK} z={0.06} />
        </>
      ) : (
        <>
          <Bar x1={-0.24} y1={browY} x2={-0.05} y2={browY} w={0.04} color={INK} z={0.06} />
          <Bar x1={0.05} y1={browY} x2={0.24} y2={browY} w={0.04} color={INK} z={0.06} />
        </>
      )}
      {/* mouth */}
      {pose === 'angry' ? (
        <FlatShape points={arc(-0.13, 0.13, 0.20, -0.05, 0.06)} color={INK} z={0.06} />
      ) : mouthOpen > 0.05 ? (
        <EllipseDisc x={0} y={0.18} z={0.06} rx={0.07 + mouthOpen * 0.05} ry={0.03 + mouthOpen * 0.075} color={INK} />
      ) : (
        <FlatShape points={arc(-0.10, 0.10, 0.17, 0.05, 0.06)} color={INK} z={0.06} />
      )}
    </group>
  );
}

function Hair({style, color}: {style?: string; color?: string}) {
  if (!style || style === 'none' || !color) return null;
  if (style === 'bun') {
    return (
      <group>
        <FlatShape points={[[-0.52, -0.05], [-0.40, -0.34], [-0.15, -0.48], [0.15, -0.48], [0.40, -0.34], [0.52, -0.05], [0.38, 0.08], [0, -0.04], [-0.38, 0.08]]} color={color} z={0.05} />
        <Ring x={0} y={-0.52} z={0.05} r={0.15} t={0.16} color={color} />
      </group>
    );
  }
  if (style === 'spiky') {
    return <FlatShape points={[[-0.52, 0.05], [-0.30, -0.38], [-0.12, -0.18], [0.02, -0.44], [0.16, -0.20], [0.32, -0.40], [0.52, 0.05], [0.30, -0.08], [0, -0.14], [-0.30, -0.08]]} color={color} z={0.05} />;
  }
  return <FlatShape points={[[-0.52, -0.02], [-0.42, -0.34], [-0.15, -0.48], [0.15, -0.48], [0.42, -0.34], [0.52, -0.02], [0.38, 0.10], [0, -0.06], [-0.38, 0.10]]} color={color} z={0.05} />;
}

function Costume({style, color, trim}: {style?: string; color?: string; trim?: string}) {
  const c = color ?? '#3d6fb4';
  const t = trim ?? '#ffffff';
  return (
    <group>
      {/* torso: rounded pill approximated by capsule (flat-ish, thin z) */}
      <mesh position={[0, -0.39, 0]} scale={[1, 1, 0.12]}>
        <capsuleGeometry args={[0.30, 0.34, 6, 18]} />
        <meshBasicMaterial color={c} toneMapped={false} side={THREE.DoubleSide} />
      </mesh>
      <Ring x={0} y={-0.39} z={0.045} r={0.30} t={0.05} color={OUTLINE} />
      {style === 'vest' && (
        <mesh position={[0, -0.26, 0.05]}>
          <planeGeometry args={[0.58, 0.16]} />
          <meshBasicMaterial color={t} toneMapped={false} transparent opacity={0.85} />
        </mesh>
      )}
      {style === 'suit' && (
        <>
          <FlatShape points={[[-0.08, -0.08], [0, -0.42], [0.08, -0.08]]} color={t} z={0.05} />
          <EllipseDisc x={0} y={-0.28} z={0.055} rx={0.035} ry={0.035} color={INK} />
          <EllipseDisc x={0} y={-0.42} z={0.055} rx={0.035} ry={0.035} color={INK} />
          <EllipseDisc x={0} y={-0.56} z={0.055} rx={0.035} ry={0.035} color={INK} />
        </>
      )}
      {style === 'kimono' && (
        <>
          <FlatShape points={[[-0.30, -0.06], [0.16, -0.62], [0.30, -0.50], [-0.16, 0]]} color={t} z={0.05} />
          <FlatShape points={[[0.30, -0.06], [-0.16, -0.62], [-0.30, -0.50], [0.16, 0]]} color={t} z={0.05} />
          <mesh position={[0, -0.29, 0.055]}>
            <planeGeometry args={[0.64, 0.10]} />
            <meshBasicMaterial color={INK} toneMapped={false} />
          </mesh>
        </>
      )}
      {style === 'flightsuit' && (
        <>
          <mesh position={[0, -0.44, 0.05]}>
            <planeGeometry args={[0.58, 0.12]} />
            <meshBasicMaterial color={t} toneMapped={false} />
          </mesh>
          <EllipseDisc x={-0.16} y={-0.52} z={0.055} rx={0.07} ry={0.07} color="#b31942" />
          <mesh position={[0.14, -0.52, 0.055]}>
            <planeGeometry args={[0.24, 0.12]} />
            <meshBasicMaterial color={t} toneMapped={false} />
          </mesh>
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
    <group position={[0, bob, 0]} rotation={[0, 0, sway]} scale={[1, -1, 1]}>
      {/* legs */}
      <Bar x1={-0.12} y1={0} x2={-0.16} y2={0.62} w={0.09} color={LIMB} z={-0.01} />
      <Bar x1={0.12} y1={0} x2={0.16} y2={0.62} w={0.09} color={LIMB} z={-0.01} />
      <EllipseDisc x={-0.16} y={0.64} z={0} rx={0.07} ry={0.07} color={LIMB} />
      <EllipseDisc x={0.16} y={0.64} z={0} rx={0.07} ry={0.07} color={LIMB} />
      {/* arms */}
      <group position={[-0.30, -0.18, -0.01]} rotation={[0, 0, armAngles.left]}>
        <Bar x1={0} y1={0} x2={0} y2={0.52} w={0.08} color={LIMB} />
        <EllipseDisc x={0} y={0.55} z={0} rx={0.07} ry={0.07} color={OUTLINE} />
      </group>
      <group position={[0.30, -0.18, -0.01]} rotation={[0, 0, armAngles.right]}>
        <Bar x1={0} y1={0} x2={0} y2={0.52} w={0.08} color={LIMB} />
        <EllipseDisc x={0} y={0.55} z={0} rx={0.07} ry={0.07} color={OUTLINE} />
      </group>
      <Costume style={props.outfitStyle} color={props.outfit} trim={props.trim} />
      <Bar x1={0} y1={-0.72} x2={0} y2={-0.84} w={0.08} color={LIMB} />
      {/* head */}
      <group position={[0, -1.38, 0.02]} rotation={[0, 0, headTilt]}>
        <Ring x={0} y={0} z={0.0} r={0.54} t={0.07} color={OUTLINE} />
        <EllipseDisc x={0} y={0} z={0.01} rx={0.54} ry={0.54} color="#fdfdf8" />
        <group position={[0, -0.03, 0.02]}>
          <Face pose={pose} talkPulse={props.talkPulse ?? 0} />
        </group>
        <Hair style={props.hairStyle} color={props.hair} />
        {props.sweat && (
          <FlatShape points={[[0.40, -0.28], [0.52, -0.08], [0.44, 0.06], [0.38, 0.14], [0.33, 0.05], [0.27, -0.08]]} color="#8fd0ff" z={0.07} />
        )}
      </group>
    </group>
  );
};
