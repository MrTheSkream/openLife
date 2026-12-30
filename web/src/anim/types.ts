// Shapes shared by the moves, the resolver and the drawing.
export type P = [number, number]
export type Pose = {
  /** hip */ h: P, /** torso lean in degrees: 0 upright, + to the right, -90 lying with the head left */ t: number,
  /** near hand, far hand */ a: P, b?: P, /** near ankle, far ankle */ f: P, g?: P, /** elbows, when the side rule cannot tell */ el?: P, el2?: P,
  /** elbow and knee side */ e?: 1 | -1, e2?: 1 | -1, n?: 1 | -1, n2?: 1 | -1, /** head tilt */ hd?: number, /** foot angle, 0 flat */ fa?: number, fa2?: number, /** seen from the front: 2 on both knees, 1 on the far one */ kl?: 1 | 2,
}
type Spot = 'hands' | 'back' | 'front' | 'hips' | 'shoulder' | 'elbow' | 'foot' | 'knee' | 'mid' | 'chest'
export type Prop =
  | { k: 'bar' | 'db' | 'kb' | 'plate' | 'wheel' | 'ball', at?: Spot, r?: number, /** near hand only */ one?: boolean, /** far hand only */ far?: boolean, both?: boolean, /** drawn in the far hand too, seen from the side */ pair?: boolean, /** held upside down */ up?: boolean }
  | { k: 'bench', x: number, y: number, w: number, a?: number } | { k: 'box', x: number, y: number, w: number, h: number }
  | { k: 'rail', x: number, y: number } | { k: 'cable' | 'band', x: number, y: number, to?: 'hands' | 'foot' | 'far' | 'hand2' | 'shoulder' | 'hips' | 'knee', one?: boolean, both?: boolean }
  | { k: 'pad', on: 'shin' | 'thigh' | 'back' | 'calf' | 'foot' | 'shoulder', r?: number } | { k: 'ring' }
  | { k: 'lever', x: number, y: number, r?: number } | { k: 'pole', x: number, y: number }
  /** club, mace (a ball at the end) or stick, in line with the forearm unless `deg` turns it */ | { k: 'club' | 'mace' | 'stick', /** along the back */ at?: 'hands' | 'back', r?: number, deg?: number, one?: boolean, pair?: boolean, both?: boolean }
  /** sandbag, held or on the shoulder */ | { k: 'bag', at?: 'hands' | 'shoulder' | 'mid', w?: number } | { k: 'dome', x: number, y: number, /** flat side up */ up?: boolean }
  /** a board that slides under a part of the body */ | { k: 'tray', on: 'hip' | 'foot' | 'far' | 'hand2' | 'knee' | 'hands' | 'both', y?: number, w?: number, dx?: number }
  /** a skipping rope, all around the figure */ | { k: 'skip' }
  | { k: 'wall', x: number } | { k: 'line', pts: P[] } | { k: 'wheelBig', x: number, y: number, r: number }
export type Move = {
  v?: 'side' | 'front', p?: Prop[], k: Pose[], /** seconds per step */ s?: number, /** play forward only */ loop?: boolean,
  /** seen from above: no ground */ top?: boolean, /** a barbell goes on the back, not in the hands */ onBack?: boolean, /** loads rest on the hips */ onHips?: boolean, /** a pause belongs to the first pose, not the last */ low?: boolean, /** where a cable comes from */ c?: P, /** where a pause is marked, when it is neither end */ stop?: Pose,
}
