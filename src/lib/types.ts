export type Pose = 'idle' | 'talk' | 'angry' | 'smug' | 'shock' | 'calm' | 'point';
export type Gesture = 'none' | 'point' | 'raise' | 'shrug' | 'wave' | 'hold' | 'swing';
export type CamKind = 'wide' | 'medium' | 'close' | 'insert' | 'pushin';

export interface ActorSpec {
  id: string;
  pos: [number, number, number];
  scale?: number;
  hair?: string;          // hex color, or 'bald'
  hairStyle?: 'cap' | 'bun' | 'spiky' | 'none';
  outfit?: string;        // hex costume color
  outfitStyle?: 'tunic' | 'vest' | 'suit' | 'kimono' | 'flightsuit';
  trim?: string;          // accent trim color
  pose?: Pose;
  gesture?: Gesture;
  sweat?: boolean;
  lookAt?: number;        // degrees yaw toward another actor
}

export interface Beat {
  at: number;             // seconds from VO start
  dur: number;            // seconds this shot lasts
  set: string;            // set id (space-station, night-camp, city-street, car-interior, custom...)
  cam: CamKind;
  say?: string;           // VO words for this beat
  actors?: ActorSpec[];
  insert?: string;        // named insert object id in the set, e.g. 'spool','snowflake','sign-stop'
  note?: string;
}

export interface Plan {
  title: string;
  voice?: string;         // Kokoro voice, default am_adam
  audioSrc?: string;      // staticFile path, e.g. voices/topic.wav
  wordsSrc?: string;      // staticFile path to words.json
  beats: Beat[];
}
