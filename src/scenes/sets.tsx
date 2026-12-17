import React, {useMemo} from 'react';
import * as THREE from 'three';

/* Procedural canvas textures — the refs' sets are fully textured (tiles, earth, road, leather). */
function canvasTex(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d')!;
  draw(g);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

function makeTex(draw:(g:CanvasRenderingContext2D,w:number,h:number)=>void,w=256,h=256,rep?:[number,number]){ const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d'); if(g) draw(g,w,h); const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.wrapS=t.wrapT=THREE.RepeatWrapping; if(rep) t.repeat.set(rep[0],rep[1]); return t; }
function rr(g:CanvasRenderingContext2D,x:number,y:number,w:number,h:number,r:number){ g.beginPath(); g.moveTo(x+r,y); g.arcTo(x+w,y,x+w,y+h,r); g.arcTo(x+w,y+h,x,y+h,r); g.arcTo(x,y+h,x,y,r); g.arcTo(x,y,x+w,y,r); g.closePath(); }
export const textures = {
  checker: () => canvasTex(256, 256, (g) => {
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
      g.fillStyle = (x + y) % 2 ? '#14161c' : '#e8e9ee';
      g.fillRect(x * 64, y * 64, 64, 64);
      g.fillStyle = 'rgba(0,0,0,0.12)';
      g.fillRect(x * 64, y * 64, 64, 3);
    }
  }),
  wallTile: (dark = '#1b2130') => canvasTex(256, 256, (g) => {
    g.fillStyle = dark; g.fillRect(0, 0, 256, 256);
    g.strokeStyle = 'rgba(120,150,200,0.25)'; g.lineWidth = 2;
    for (let i = 0; i <= 4; i++) {
      g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, 256); g.stroke();
      g.beginPath(); g.moveTo(0, i * 64); g.lineTo(256, i * 64); g.stroke();
    }
    g.fillStyle = 'rgba(255,255,255,0.05)';
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) g.fillRect(x * 64 + 4, y * 64 + 4, 56, 10);
  }),
  earth: () => canvasTex(1024, 512, (g) => {
    let _seed=42; const rnd=()=>{_seed=(_seed*1664525+1013904223)>>>0; return _seed/4294967296;}; const grad = g.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0, '#2a7fd4'); grad.addColorStop(0.55, '#3d9be9'); grad.addColorStop(1, '#1d5fa8');
    g.fillStyle = grad; g.fillRect(0, 0, 1024, 512);
    // continents blobs (green/tan)
    const blob = (x: number, y: number, r: number, col: string) => {
      g.fillStyle = col;
      for (let i = 0; i < 9; i++) {
        g.beginPath();
        g.ellipse(x + (Math.sin(i * 7.3) * r * 0.7), y + (Math.cos(i * 5.1) * r * 0.5), r * (0.5 + (i % 3) * 0.22), r * 0.42, i, 0, Math.PI * 2);
        g.fill();
      }
    };
    blob(230, 170, 120, '#7fae56'); blob(300, 330, 80, '#8fae4e'); for(let i=0;i<70;i++){ g.fillStyle='rgba(255,220,150,'+(0.25+rnd()*0.6)+')'; g.beginPath(); g.arc(rnd()*1024,140+rnd()*260,1+rnd()*1.6,0,7); g.fill(); } for(let i=0;i<60;i++){ g.fillStyle='rgba(255,255,255,'+(0.3+rnd()*0.6)+')'; const x=rnd()*1024,y=rnd()*512; g.beginPath(); g.arc(x,y,0.8+rnd()*1.4,0,7); g.fill(); }
    blob(620, 150, 110, '#6f9e4a'); blob(760, 320, 90, '#a5985e'); blob(880, 200, 70, '#7fae56');
    // clouds
    g.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 46; i++) {
      const x = (i * 173) % 1024, y = (i * 97) % 512;
      g.beginPath(); g.ellipse(x, y, 40 + (i % 5) * 18, 13 + (i % 3) * 6, 0.2, 0, Math.PI * 2); g.fill();
    }
  }),
  road: () => canvasTex(256, 512, (g) => {
    g.fillStyle = '#4a4d52'; g.fillRect(0, 0, 256, 512);
    g.fillStyle = 'rgba(0,0,0,0.15)';
    for (let i = 0; i < 300; i++) g.fillRect((i * 37) % 256, (i * 91) % 512, 3, 3);
  }),
  carpet: (base: string, accent: string) => canvasTex(512, 512, (g) => {
    g.fillStyle = base; g.fillRect(0, 0, 512, 512);
    g.strokeStyle = accent; g.lineWidth = 10;
    g.strokeRect(26, 26, 460, 460); g.strokeRect(58, 58, 396, 396);
    g.fillStyle = accent;
    for (const [x, y] of [[128, 128], [384, 128], [128, 384], [384, 384], [256, 256]]) {
      g.beginPath();
      g.moveTo(x, y - 34); g.lineTo(x + 34, y); g.lineTo(x, y + 34); g.lineTo(x - 34, y);
      g.closePath(); g.fill();
    }
  }),
  starfield: () => canvasTex(1024, 512, (g) => {
    g.fillStyle = '#04060f'; g.fillRect(0, 0, 1024, 512);
    for (let i = 0; i < 900; i++) {
      const a = 0.3 + ((i * 7) % 10) / 14;
      g.fillStyle = `rgba(255,255,255,${a})`;
      const r = (i % 13 === 0) ? 2 : 1;
      g.beginPath(); g.arc((i * 131) % 1024, (i * 89) % 512, r, 0, Math.PI * 2); g.fill();
    }
  }),
};

function Box({pos, size, color, roughness = 0.85, metalness = 0.05, tex, emissive, emissiveIntensity=0}: {
  pos: [number, number, number]; size: [number, number, number];
  color?: string; roughness?: number; metalness?: number; tex?: THREE.Texture; emissive?: string; emissiveIntensity?: number;
}) {
  return (
    <mesh position={pos} castShadow receiveShadow>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color ?? '#ffffff'} map={tex} roughness={roughness} metalness={metalness} emissive={emissive ?? '#000000'} emissiveIntensity={emissiveIntensity} />
    </mesh>
  );
}

function Label({pos, text, w = 2.4, h = 0.8, bg = '#0b1020', fg = '#ffd23f', sub}: {
  pos: [number, number, number]; text: string; w?: number; h?: number; bg?: string; fg?: string; sub?: string;
}) {
  const tex = useMemo(() => canvasTex(512, Math.round(512 * h / w), (g) => {
    const H = 512 * h / w;
    g.fillStyle = bg; g.fillRect(0, 0, 512, H);
    g.fillStyle = fg;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    let fs = Math.round(H * (sub ? 0.52 : 0.62));
    g.font = `900 ${fs}px Arial`;
    while (g.measureText(text).width > 472 && fs > 12) { fs -= 4; g.font = `900 ${fs}px Arial`; }
    g.fillText(text, 256, H / 2 - (sub ? H * 0.13 : 0));
    if (sub) {
      let sf = Math.round(H * 0.20);
      g.font = `700 ${sf}px Arial`;
      while (g.measureText(sub).width > 472 && sf > 10) { sf -= 3; g.font = `700 ${sf}px Arial`; }
      g.fillText(sub, 256, H / 2 + H * 0.28);
    }
  }), [text, w, h, bg, fg, sub]);
  return (
    <mesh position={pos}>
      <planeGeometry args={[w, h]} />
      <meshBasicMaterial map={tex} />
    </mesh>
  );
}

/* ---------------------------------- sets ---------------------------------- */

export const EarthOrbit: React.FC = () => {
  const earth = useMemo(() => textures.earth(), []);
  const stars = useMemo(() => textures.starfield(), []);
  const pts = useMemo(() => {
    const arr = new Float32Array(600 * 3);
    for (let i = 0; i < 600; i++) {
      arr[i * 3] = (Math.sin(i * 12.9898) * 43758.5453 % 1) * 60;
      arr[i * 3 + 1] = (Math.sin(i * 78.233) * 12543.21 % 1) * 30;
      arr[i * 3 + 2] = -18 - (i % 17);
    }
    return arr;
  }, []);
  return (
    <group>
      <mesh position={[0, 0, -26]}><planeGeometry args={[90, 45]} /><meshBasicMaterial map={stars} /></mesh>
      <points geometry={new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(pts, 3))}>
        <pointsMaterial size={0.09} color="#ffffff" sizeAttenuation />
      </points>
      {/* Earth limb */}
      <mesh position={[1.5, -9.5, -14]} rotation={[0.4, 0.6, 0]}>
        <sphereGeometry args={[10, 48, 32]} />
        <meshStandardMaterial map={earth} roughness={0.6} emissive="#ffffff" emissiveMap={earth} emissiveIntensity={0.5} />
      </mesh>
      {/* stylized station shuttle */}
      <group position={[-1.9, 1.5, -3.4]} rotation={[0, -0.45, 0.06]}>
        <Box pos={[0, 0, 0]} size={[3.4, 0.7, 0.9]} color="#23262e" metalness={0.6} roughness={0.4} />
        <Box pos={[-0.9, 0.05, 0.5]} size={[1.6, 0.34, 0.06]} color="#ffd23f" />
        <Box pos={[1.5, 0.1, -0.3]} size={[1.3, 1.1, 0.5]} color="#1a1c22" metalness={0.5} roughness={0.5} />
        <Box pos={[2.35, 0.1, -0.3]} size={[0.5, 0.8, 0.4]} color="#ffd23f" />
        <mesh position={[2.9, 0.1, -0.3]} rotation={[0, 0, Math.PI / 2]}>
          <coneGeometry args={[0.22, 1.4, 16]} />
          <meshBasicMaterial color="#9fd8ff" transparent opacity={0.8} />
        </mesh>
      </group>
      <Label pos={[0.2, 2.9, -6]} text="NEVER MAKE IT BACK" w={6} h={1} bg="#10131a" fg="#ffffff" sub="EARTH • 0% FUEL LEFT" />
    </group>
  );
};

export const StationInterior: React.FC<{variant?: 'control' | 'bathroom' | 'corridor'}> = ({variant = 'control'}) => {
  const wall = useMemo(() => textures.wallTile(variant === 'bathroom' ? '#33567e' : '#232c42'), [variant]);
  const floor = useMemo(() => variant === 'bathroom' ? textures.checker() : textures.wallTile('#232a3d'), [variant]);
  const fc = floor.clone(); fc.repeat.set(4, 4);
  const wc = wall.clone(); wc.repeat.set(3, 2);
  if (variant === 'control') {
    return (
      <group>
        <Box pos={[0, 1.6, -3]} size={[11, 6.5, 0.3]} tex={wc} color="#8fa3c8" roughness={0.5} metalness={0.4} />
        <Box pos={[0, -1.4, 1.6]} size={[11, 0.2, 8]} tex={fc} color="#5a6c8f" />
        <Label pos={[0, 2.2, -2.8]} text="OFF COURSE" w={4.6} h={0.9} bg="#5e0f14" fg="#ffffff" sub="TRAJ DEVIATION • 3.9 DEG" />
        <Label pos={[0, 3.3, -2.8]} text="12:04:17" w={2.2} h={0.5} bg="#0a0c12" fg="#ffd23f" />
        <Box pos={[-2.6, -0.5, -1.6]} size={[2.2, 1.4, 0.9]} color="#2c3242" metalness={0.5} roughness={0.45} />
        <Box pos={[2.6, -0.5, -1.6]} size={[2.2, 1.4, 0.9]} color="#2c3242" metalness={0.5} roughness={0.45} />
        <Box pos={[2.6, 0.55, -1.6]} size={[0.7, 0.5, 0.3]} color="#ffd23f" emissive="#ffd23f" emissiveIntensity={0.3} />
        <mesh position={[0, 4.6, -1]} rotation={[Math.PI / 2.4, 0, 0]}><planeGeometry args={[11, 3]} /><meshStandardMaterial color="#10182e" roughness={0.3} metalness={0.6} /></mesh>
      </group>
    );
  }
  if (variant === 'bathroom') {
    return (
      <group>
        <Box pos={[0, 1.6, -2.6]} size={[10, 6.5, 0.3]} tex={wc} color="#e6eef8" roughness={0.45} />
        <Box pos={[0, -1.5, 1.4]} size={[10, 0.2, 7]} tex={fc} color="#ffffff" />
        <Box pos={[-2.05, 2.15, -2.45]} size={[1.8, 1.5, 0.12]} color="#9fb4c8" metalness={0.7} roughness={0.35} />
        <mesh position={[-2.05, 2.15, -2.38]}><planeGeometry args={[1.5, 1.2]} /><meshBasicMaterial map={textures.starfield()} /></mesh>
        {/* toilet */}
        <group position={[1.8, -1.5, -1.7]}>
          <mesh position={[0, 0.28, 0]} castShadow><cylinderGeometry args={[0.40, 0.30, 0.56, 20]} /><meshStandardMaterial color="#eef1f6" roughness={0.25} /></mesh>
          <mesh position={[0, 0.58, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.40, 0.08, 12, 24]} /><meshStandardMaterial color="#ffffff" roughness={0.2} /></mesh>
          <Box pos={[0, 0.85, -0.38]} size={[0.72, 0.85, 0.30]} color="#dfe6ef" roughness={0.35} />
          <mesh position={[0, 0.95, -0.30]} rotation={[-0.18, 0, 0]}><cylinderGeometry args={[0.38, 0.38, 0.07, 20]} /><meshStandardMaterial color="#eef1f6" roughness={0.25} /></mesh>
        </group>
      </group>
    );
  }
  return (
    <group>
      <Box pos={[0, 1.6, -3]} size={[12, 6.5, 0.3]} tex={wc} color="#8fa3c8" roughness={0.5} metalness={0.4} />
      <Box pos={[0, -1.5, 1.4]} size={[12, 0.2, 8]} tex={fc} color="#ffffff" />
      <Box pos={[2.2, 0.4, -2.8]} size={[1.8, 3.6, 0.25]} color="#2a5fa8" metalness={0.5} roughness={0.4} />
      <Label pos={[-1.8, 1.4, -2.8]} text="NO FLUSH" w={1.7} h={1} bg="#e8ecf4" fg="#b31942" sub="TONIGHT ONLY" />
    </group>
  );
};

export const NightCamp: React.FC = () => {
  const ground = useMemo(() => canvasTex(512, 512, (g) => {
    g.fillStyle = '#3a2f26'; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 1600; i++) {
      g.fillStyle = `rgba(${20 + (i % 5) * 14},${26 + (i % 4) * 10},18,0.5)`;
      g.fillRect((i * 53) % 512, (i * 97) % 512, 5, 8);
    }
  }), []);
  const gt = ground.clone(); gt.repeat.set(5, 5);
  return (
    <group>
      <Box pos={[0, -1.6, -1]} size={[22, 0.3, 16]} tex={gt} color="#6b5a48" roughness={1} />
      {/* sky + moon */}
      <mesh position={[0, 4, -14]}><planeGeometry args={[30, 12]} /><meshBasicMaterial color="#141c33" /></mesh>
      <mesh position={[2.6, 3.2, -13]}><circleGeometry args={[0.85, 32]} /><meshBasicMaterial color="#f4f6ff" /></mesh>
      <mesh position={[-3.5, 2.2, -8]}><coneGeometry args={[2.6, 2.4, 6]} /><meshStandardMaterial color="#2c2620" roughness={1} /></mesh>
      {/* tents / huts */}
      <Box pos={[-3.4, -0.4, -5]} size={[3, 1.8, 2]} color="#4d4133" roughness={1} />
      <Box pos={[3.6, -0.4, -5.4]} size={[2.6, 1.6, 2]} color="#554739" roughness={1} />
      {/* campfire */}
      <group position={[1.4, -1.45, -2.4]}>
        <mesh position={[0, 0.35, 0]}><coneGeometry args={[0.35, 0.8, 10]} /><meshBasicMaterial color="#ffb03a" /></mesh>
        <mesh position={[0.12, 0.3, 0.05]}><coneGeometry args={[0.2, 0.55, 10]} /><meshBasicMaterial color="#ff7a1a" /></mesh>
        {Array.from({length: 7}).map((_, i) => (
          <mesh key={i} position={[Math.cos(i * 2.4) * 0.62, 0.02, Math.sin(i * 2.4) * 0.62]}><sphereGeometry args={[0.14, 8, 6]} /><meshStandardMaterial color="#5a5348" roughness={1} /></mesh>
        ))}
        <pointLight position={[0, 0.8, 0.4]} intensity={26} distance={11} color="#ff9a3c" />
      </group>
      {/* spool insert prop */}
      <group position={[-1.9, -0.9, -2.2]}>
        <mesh castShadow><cylinderGeometry args={[0.34, 0.34, 0.85, 18]} /><meshStandardMaterial color="#c98d4b" roughness={0.7} /></mesh>
        {Array.from({length: 6}).map((_, i) => (
          <mesh key={i} position={[0, -0.3 + i * 0.12, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.30, 0.045, 8, 20]} /><meshStandardMaterial color="#7a4a22" roughness={0.8} />
          </mesh>
        ))}
      </group>
      <Label pos={[-1.9, 1.3, -4]} text="FLYING THUNDER" w={3} h={0.7} bg="#1c1410" fg="#ffd23f" sub="DO NOT SHAKE" />
    </group>
  );
};

export const CityStreet: React.FC = () => {
  const road = useMemo(() => textures.road(), []);
  const rt = road.clone(); rt.repeat.set(1, 3);
  return (
    <group>
      <Box pos={[0, -1.6, -1]} size={[16, 0.25, 14]} tex={rt} color="#777a80" roughness={0.95} />
      <Box pos={[0, -1.42, -1.2]} size={[16, 0.06, 0.18]} color="#e8c832" />
      <Box pos={[0, -1.42, 1.6]} size={[16, 0.06, 0.18]} color="#d8d8dc" />
      {/* buildings + sky */}
      <mesh position={[0, 4.5, -15]}><planeGeometry args={[34, 13]} /><meshBasicMaterial color="#7fb2e8" /></mesh>
      {[[-5.5, 2.8, '#5d6b82'], [-2.5, 3.8, '#7e8aa0'], [0.5, 3.0, '#66738c'], [3.5, 4.2, '#54637c'], [6, 3.2, '#74809a']].map(([x, h, c], i) => (
        <Box key={i} pos={[x as number, -1.5 + (h as number) / 2, -8 - (i % 3)]} size={[2.3, h as number, 2]} color={c as string} roughness={0.7} metalness={0.25} />
      ))}
      <Box pos={[-4.6, -0.6, -4]} size={[3.2, 1.8, 2.4]} color="#2f9e77" roughness={0.8} />
      {/* taxicab */}
      <group position={[-2.8, -1.15, -0.6]} rotation={[0, 0.08, 0]}>
        <Box pos={[0, 0.3, 0]} size={[2.9, 0.62, 1.15]} color="#f2c418" metalness={0.35} roughness={0.35} />
        <Box pos={[-0.2, 0.85, 0]} size={[1.6, 0.55, 1.05]} color="#f2c418" metalness={0.35} roughness={0.35} />
        <Box pos={[-0.2, 0.88, 0]} size={[1.4, 0.4, 1.1]} color="#16202e" roughness={0.15} metalness={0.7} />
        <Label pos={[-0.2, 1.2, 0]} text="SPIKE AHEAD" w={1.1} h={0.28} bg="#111111" fg="#ffffff" />
      </group>
      {/* stop signs */}
      {[1.9, 3.1].map((y, i) => (
        <group key={i} position={[2.4, y - 1.5, -2.6]}>
          <mesh><cylinderGeometry args={[0.85, 0.85, 0.08, 8]} /><meshStandardMaterial color="#c02030" roughness={0.45} />
            <mesh rotation={[Math.PI / 2, 0, Math.PI / 8]} position={[0, 0, 0.05]}><cylinderGeometry args={[0.62, 0.62, 0.02, 8]} /><meshBasicMaterial color="#c02030" /></mesh>
          </mesh>
          <Label pos={[0, 0, 0.12]} text="STOP" w={1.15} h={0.55} bg="#c02030" fg="#ffffff" sub={i === 0 ? 'PLEASE' : ''} />
        </group>
      ))}
      <mesh position={[2.4, -0.4, -2.6]}><cylinderGeometry args={[0.05, 0.05, 4.4, 8]} /><meshStandardMaterial color="#9aa0a8" metalness={0.8} roughness={0.35} /></mesh>
      <Label pos={[0, 3.1, -6]} text="DAYS SINCE LAST CRASH" w={4.4} h={1} bg="#101418" fg="#ffd23f" sub="0" />
    </group>
  );
};

export const CarInterior: React.FC = () => {
  const leather = useMemo(() => canvasTex(256, 256, (g) => {
    g.fillStyle = '#23262c'; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 900; i++) { g.fillStyle = 'rgba(255,255,255,0.05)'; g.fillRect((i * 37) % 256, (i * 61) % 256, 3, 3); }
    g.strokeStyle = 'rgba(0,0,0,0.4)'; g.lineWidth = 3;
    g.strokeRect(30, 30, 196, 196);
  }), []);
  const lt = leather.clone(); lt.repeat.set(2, 2);
  return (
    <group>
      <Box pos={[0, -1, 0.5]} size={[8, 3.4, 0.4]} tex={lt} color="#3a3f48" roughness={0.85} />
      <Box pos={[-1.9, -1.3, -0.6]} size={[2.2, 0.7, 1.4]} tex={lt} color="#2c3038" roughness={0.9} />
      <Box pos={[1.9, -1.3, -0.6]} size={[2.2, 0.7, 1.4]} tex={lt} color="#2c3038" roughness={0.9} />
      {/* steering wheel */}
      <group position={[-1.55, -0.35, -0.75]} rotation={[0.5, 0, 0]}>
        <mesh><torusGeometry args={[0.52, 0.055, 12, 32]} /><meshStandardMaterial color="#14161a" roughness={0.45} /></mesh>
        <mesh position={[0, 0, -0.02]}><torusGeometry args={[0.40, 0.03, 10, 32]} /><meshStandardMaterial color="#8a8f98" metalness={0.8} roughness={0.3} /></mesh>
        <mesh position={[0, 0, 0.3]} rotation={[0, 0, Math.PI / 2]}><coneGeometry args={[0.07, 0.75, 12]} /><meshStandardMaterial color="#c8ccd4" metalness={0.9} roughness={0.25} /></mesh>
      </group>
      <Label pos={[-1.55, 0.75, -1.2]} text="SPIKE" w={1.3} h={0.4} bg="#c02030" fg="#ffffff" sub="POINTED AT CHEST" />
    </group>
  );
};

/** Storybook canyon set for the illustrative jointed-rail sequence. */
export const RailwayCanyon: React.FC<{time?: number}> = ({time = 0}) => {
  const summer = THREE.MathUtils.smoothstep(time, 30, 52);
  const rock = useMemo(() => makeTex((g, w, h) => {
    g.fillStyle = '#756b63'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 150; i++) {
      const x = (i * 73) % w, y = (i * 137) % h;
      g.fillStyle = i % 3 ? 'rgba(35,31,30,0.22)' : 'rgba(226,190,133,0.22)';
      g.beginPath(); g.ellipse(x, y, 8 + (i % 13), 2 + (i % 5), (i % 9) / 5, 0, Math.PI * 2); g.fill();
    }
    g.strokeStyle = 'rgba(27,29,34,0.32)'; g.lineWidth = 4;
    for (let y = 22; y < h; y += 39) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y - 9); g.stroke(); }
  }, 512, 512), []);
  const rt = useMemo(() => { const t = rock.clone(); t.repeat.set(2, 5); return t; }, [rock]);
  return (
    <group>
      {/* Layered canyon walls leave a strong vertical drop behind the track. */}
      <mesh position={[0, 3.4, -15]}><planeGeometry args={[38, 22]} /><meshBasicMaterial color="#8db6d4" /></mesh>
      <Box pos={[-5.7, -0.5, -4]} size={[3.3, 15, 22]} tex={rt} color="#b9a18a" roughness={1} />
      <Box pos={[5.7, -0.5, -4]} size={[3.3, 15, 22]} tex={rt} color="#837568" roughness={1} />
      <Box pos={[0, -10, -4]} size={[12, 0.35, 22]} color="#252b31" roughness={1} />
      {/* Two competing lines: the left joints close in the heat; the rival's
          vulnerable curve moves later in the story. All dimensions are schematic. */}
      {[-1.45, 1.45].map((center, track) => <React.Fragment key={center}>
        {Array.from({length: 18}, (_, i) => {
          const z = 3 - i * 0.86;
          const buckle = track === 1 ? THREE.MathUtils.smoothstep(time, 49, 57) * Math.exp(-Math.pow((z + 4.3) / 2.5, 2)) : 0;
          return <Box key={`tie-${track}-${i}`} pos={[center + (track === 1 ? buckle * 0.48 : 0), -1.22, z]} size={[1.85, 0.13, 0.22]} color={i % 2 ? '#76533b' : '#8a6548'} roughness={0.95} />;
        })}
        {[-0.43, 0.43].map((offset) => {
          const x = center + offset;
          return track === 0
            ? Array.from({length: 8}, (_, i) => <Box key={`jointed-${offset}-${i}`} pos={[x, -1.05, 2.0 - i * 2.0]} size={[0.16, 0.28, 1.94 + 0.06 * summer]} color="#b9c1c8" roughness={0.3} metalness={0.78} />)
            : Array.from({length: 16}, (_, i) => {
                const z = 3 - i * 1.0;
                const buckle = THREE.MathUtils.smoothstep(time, 49, 57) * Math.exp(-Math.pow((z + 4.3) / 2.5, 2));
                return <Box key={`welded-${offset}-${i}`} pos={[x + buckle * (offset < 0 ? -0.7 : 0.7), -1.05 + buckle * 0.12, z]} size={[0.16, 0.28, 1.02]} color="#aab3bc" roughness={0.3} metalness={0.78} />;
              });
        })}
      </React.Fragment>)}
      {/* One locomotive makes both narrated passes; time is derived from the
          composition clock, so seeking any frame gives the same position. */}
      {(() => {
        const firstPass = time >= 21 && time <= 28;
        const finalPass = time >= 56 && time <= 63.25;
        const z = firstPass
          ? THREE.MathUtils.lerp(5, -12, THREE.MathUtils.smoothstep(time, 21, 28))
          : THREE.MathUtils.lerp(-12, -2.8, THREE.MathUtils.smoothstep(time, 56, 63.25));
        return (firstPass || finalPass) ? (
          <group position={[1.45, -0.56, z]}>
            <Box pos={[0, 0, 0]} size={[0.94, 0.42, 2.15]} color="#9f3b2e" roughness={0.5} metalness={0.22} />
            <Box pos={[0, 0.30, -0.30]} size={[0.78, 0.50, 0.90]} color="#bd5a3d" roughness={0.48} metalness={0.16} />
            <Box pos={[0, 0.34, 0.18]} size={[0.62, 0.28, 0.04]} color="#9ac6d6" roughness={0.24} metalness={0.4} />
            <Box pos={[0, -0.12, 1.05]} size={[0.34, 0.14, 0.08]} color="#f2c419" emissive="#f2c419" emissiveIntensity={0.65} />
            {[-0.38, 0.38].flatMap((x) => [-0.66, 0.66].map((wheelZ) => (
              <mesh key={`${x}-${wheelZ}`} position={[x, -0.29, wheelZ]} rotation={[0, Math.PI / 2, 0]} castShadow>
                <cylinderGeometry args={[0.20, 0.20, 0.11, 16]} />
                <meshStandardMaterial color="#25282c" metalness={0.55} roughness={0.55} />
              </mesh>
            )))}
          </group>
        ) : null;
      })()}
      <Label pos={[-4.45, 0.9, -7.8]} text="JOINTED LINE" w={1.5} h={0.34} bg="#18202a" fg="#f2c419" />
      <Label pos={[4.45, 0.9, -7.8]} text="WELDED LINE" w={1.5} h={0.34} bg="#26313b" fg="#ffffff" />
    </group>
  );
};

export type SetId = 'earth-orbit' | 'station-control' | 'station-bathroom' | 'station-corridor' | 'night-camp' | 'city-street' | 'car-interior' | 'railway-canyon' | string;

export const SetWorld: React.FC<{set: SetId; time?: number}> = ({set, time = 0}) => {
  switch (set) {
    case 'earth-orbit': return <EarthOrbit />;
    case 'station-control': return <StationInterior variant="control" />;
    case 'station-bathroom': return <StationInterior variant="bathroom" />;
    case 'station-corridor': return <StationInterior variant="corridor" />;
    case 'night-camp': return <NightCamp />;
    case 'city-street': return <CityStreet />;
    case 'car-interior': return <CarInterior />;
    case 'railway-canyon': return <RailwayCanyon time={time} />;
    default: return <StationInterior variant="control" />;
  }
};

/** Lighting presets matching the refs: bright day key vs moody night practicals. */
export const SetLighting: React.FC<{set: SetId}> = ({set}) => {
  const night = set === 'night-camp' || set === 'earth-orbit';
  const interior = set.startsWith('station') || set === 'car-interior';
  return (
    <>
      <ambientLight intensity={night ? 0.5 : interior ? 1.0 : 0.95} color={night ? '#8aa4d8' : '#ffffff'} />
      <directionalLight
        position={night ? [-4, 6, 4] : [5, 8, 6]}
        intensity={night ? 0.9 : 2.8}
        color={night ? '#bcd0ff' : '#fff2dd'}
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      {interior && <pointLight position={[0, 3.4, 2.5]} intensity={30} distance={16} color="#cfe4ff" />}
      {set === 'city-street' && <pointLight position={[0, 4, 3]} intensity={10} distance={16} color="#ffe9c4" />}
    </>
  );
};
