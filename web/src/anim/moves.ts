// Our own exercise animations. A move is a few poses; hands and feet are targets and the elbows and
// knees are solved, so what is planted stays planted. Units: a 200 × 200 box, ground at y = 180.
export type P = [number, number]
export type Pose = {
  /** hip */ h: P, /** torso lean in degrees: 0 upright, + to the right, -90 lying with the head left */ t: number,
  /** near hand, far hand */ a: P, b?: P, /** near ankle, far ankle */ f: P, g?: P,
  /** elbow and knee side */ e?: 1 | -1, e2?: 1 | -1, n?: 1 | -1, n2?: 1 | -1, /** head tilt */ hd?: number, /** foot angle, 0 flat */ fa?: number, fa2?: number,
}
export type Prop =
  | { k: 'bar' | 'db' | 'kb' | 'plate' | 'wheel', at?: 'hands' | 'back' | 'hips' | 'shoulder', r?: number }
  | { k: 'bench', x: number, y: number, w: number, a?: number } | { k: 'box', x: number, y: number, w: number, h: number }
  | { k: 'rail', x: number, y: number } | { k: 'cable' | 'band', x: number, y: number, to?: 'hands' | 'foot' } | { k: 'pad', on: 'shin' | 'thigh' | 'back' | 'calf' | 'foot' }
  | { k: 'wall', x: number } | { k: 'line', pts: P[] } | { k: 'wheelBig', x: number, y: number, r: number }
export type Move = { v?: 'side' | 'front', p?: Prop[], k: Pose[], /** seconds per step */ s?: number, /** play forward only */ loop?: boolean }

const F = 176, stand = (o: Partial<Pose> = {}): Pose => ({ h: [96, 91], t: 0, a: [100, 91], f: [96, F], ...o })
const legs = { f: [92, F] as P, g: [100, F] as P }
/** Lying on a bench, head to the left, feet on the floor. */
const lie = (a: P, o: Partial<Pose> = {}): Pose => ({ h: [108, 122], t: -90, a, f: [150, F], g: [144, F], e: 1, ...o })
const flatBench: Prop = { k: 'bench', x: 78, y: 130, w: 92 }
const inc = (a: P, o: Partial<Pose> = {}): Pose => ({ h: [108, 128], t: -48, a, f: [146, F], g: [140, F], e: 1, ...o })
const incBench: Prop[] = [{ k: 'bench', x: 84, y: 118, w: 70, a: 42 }, { k: 'bench', x: 118, y: 138, w: 30 }]
const sit = (a: P, o: Partial<Pose> = {}): Pose => ({ h: [84, 132], t: 0, a, f: [124, F], g: [120, F], ...o })
const seat: Prop = { k: 'bench', x: 82, y: 140, w: 34 }
const front = (a: P, o: Partial<Pose> = {}): Pose => ({ h: [100, 91], t: 0, a, f: [112, F], e: -1, ...o })
const hinge = (a: P, o: Partial<Pose> = {}): Pose => ({ h: [78, 104], t: 68, a, f: [94, F], g: [98, F], ...o })
const push = (h: P, t: number, hand: P, o: Partial<Pose> = {}): Pose => ({ h, t, a: hand, f: [19, 172], g: [19, 172], fa: 75, fa2: 75, e: 1, hd: -8, ...o })
const PU = push([99, 142], 70, [150, 174]), PD = push([104, 163], 84, [150, 174])
/** On hands and knees. */
const four = (o: Partial<Pose> = {}): Pose => ({ h: [82, 129], t: 80, a: [132, 174], f: [39, 172], g: [39, 172], fa: 85, fa2: 85, e: 1, ...o })
const floor = (o: Partial<Pose> = {}): Pose => ({ h: [104, 170], t: -90, a: [58, 172], f: [146, F], g: [146, F], ...o })
const hang = (h: P, o: Partial<Pose> = {}): Pose => ({ h, t: 0, a: [98, -2], f: [h[0] - 10, h[1] + 76], g: [h[0] - 16, h[1] + 72], fa: 40, fa2: 40, e: -1, ...o })
const rail: Prop = { k: 'rail', x: 98, y: -2 }

const squat = (a: [P, P], prop: Prop[], depth = 0): Move => ({ p: prop, k: [stand({ ...legs, a: a[0] }), { h: [70, 138 - depth], t: 32, a: a[1], ...legs }] })
const row = (p: Prop[], up: P, o: Partial<Pose> = {}): Move => ({ p, k: [hinge([122, 134], o), hinge(up, o)] })
const splitDown: Pose = { h: [92, 132], t: 4, a: [96, 132], f: [126, F], g: [58, 170], fa2: 55 }
const splitUp: Pose = { h: [92, 98], t: 2, a: [96, 98], f: [126, F], g: [58, 170], fa2: 40 }

export const MOVES: Record<string, Move> = {
  benchPress: { p: [flatBench, { k: 'bar' }], k: [lie([58, 68]), lie([64, 106])] },
  dbBench: { p: [flatBench, { k: 'db' }], k: [lie([58, 68]), lie([68, 108])] },
  inclinePress: { p: [...incBench, { k: 'bar' }], k: [inc([82, 42]), inc([88, 80])] },
  dbIncline: { p: [...incBench, { k: 'db' }], k: [inc([82, 42]), inc([92, 84])] },
  floorPress: { p: [{ k: 'db' }], k: [floor({ h: [104, 168], a: [54, 114] }), floor({ h: [104, 168], a: [66, 146] })].map(p => ({ ...p, e: 1 as const })) },
  machinePress: { p: [seat, { k: 'line', pts: [[66, 76], [66, 138]] }, { k: 'bar', r: 4 }], k: [sit([110, 94], { e: 1 }), sit([136, 88], { e: 1 })] },
  fly: { v: 'front', p: [{ k: 'db' }], k: [front([106, 8], { e: 1 }), front([150, 34], { e: 1 })] },
  cableFly: { v: 'front', p: [{ k: 'cable', x: 184, y: 20 }], k: [front([170, 36], { e: 1 }), front([104, 74], { e: 1 })] },
  pecDeck: { v: 'front', p: [{ k: 'bar', r: 4 }], k: [front([148, 40], { e: 1 }), front([108, 44], { e: 1 })] },
  pecDeckReverse: { v: 'front', p: [{ k: 'bar', r: 4 }], k: [front([108, 44], { e: 1 }), front([150, 42], { e: 1 })] },
  pushup: { k: [PU, PD] },
  kneePushup: { k: [push([102, 150], 62, [150, 174], { f: [24, 156], g: [24, 156] }), push([106, 164], 83, [150, 174], { f: [24, 156], g: [24, 156] })] },
  inclinePushup: { p: [{ k: 'box', x: 128, y: 128, w: 50, h: 52 }], k: [push([100, 110], 44, [142, 126], { f: [41, 172], g: [41, 172], fa: 60, fa2: 60 }), push([113, 125], 57, [142, 126], { f: [41, 172], g: [41, 172], fa: 60, fa2: 60 })] },
  declinePushup: { p: [{ k: 'box', x: -4, y: 138, w: 34, h: 42 }], k: [push([98, 126], 86, [152, 174], { f: [13, 132], g: [13, 132] }), push([97, 147], 100, [150, 174], { f: [13, 132], g: [13, 132] })] },
  pikePushup: { k: [push([86, 100], 138, [142, 174], { f: [48, 172], g: [48, 172] }), push([84, 106], 142, [136, 174], { f: [48, 172], g: [48, 172] })] },
  dip: { p: [{ k: 'line', pts: [[102, 100], [102, 180]] }, { k: 'line', pts: [[90, 100], [114, 100]] }], k: [{ h: [96, 98], t: 8, a: [102, 98], f: [78, 160], e: 1, fa: 40 }, { h: [88, 126], t: 26, a: [102, 98], f: [66, 172], e: 1, fa: 40 }] },
  benchDip: { p: [{ k: 'box', x: 58, y: 130, w: 40, h: 50 }], k: [{ h: [110, 122], t: -4, a: [94, 126], f: [168, F], e: 1, fa: -30 }, { h: [112, 154], t: -4, a: [94, 126], f: [168, F], e: 1, fa: -30 }] },
  ohp: { p: [{ k: 'bar' }], k: [stand({ a: [108, 40], e: 1 }), stand({ a: [98, -15], e: 1 })] },
  pushPress: { p: [{ k: 'bar' }], k: [stand({ a: [108, 40], e: 1 }), stand({ h: [92, 104], t: 4, a: [108, 50], e: 1 }), stand({ a: [98, -15], e: 1 })], s: 0.6 },
  dbShoulder: { v: 'front', p: [{ k: 'db' }], k: [front([134, 30]), front([112, -10])] },
  landmine: { p: [{ k: 'band', x: 194, y: 178 }, { k: 'bar', r: 6 }], k: [stand({ t: 8, a: [116, 52], b: [100, 96], e: 1, f: [82, F], g: [108, F] }), stand({ t: 12, a: [146, 20], b: [104, 96], e: 1, f: [82, F], g: [108, F] })] },
  lateralRaise: { v: 'front', p: [{ k: 'db' }], k: [front([122, 95]), front([172, 38])] },
  frontRaise: { p: [{ k: 'db' }], k: [stand(), stand({ a: [151, 40] })] },
  rearFly: { p: [{ k: 'db' }], k: [hinge([124, 136]), hinge([104, 58], { b: [150, 100], e: -1, e2: 1 })] },
  pullApart: { v: 'front', p: [{ k: 'band', x: 100, y: 44 }], k: [front([122, 86], { e: 1 }), front([172, 42], { e: 1 })] },
  facePull: { p: [{ k: 'cable', x: 194, y: 40 }], k: [stand({ a: [151, 40], f: [84, F], g: [106, F], e: -1 }), stand({ t: -4, a: [112, 30], f: [84, F], g: [106, F], e: -1 })] },
  uprightRow: { v: 'front', p: [{ k: 'bar' }], k: [front([108, 96]), front([108, 48])] },
  shrug: { v: 'front', p: [{ k: 'db' }], k: [front([122, 96]), { ...front([122, 88]), h: [100, 90], hd: 1 }] },
  externalRotation: { v: 'front', p: [{ k: 'cable', x: 14, y: 68 }], k: [front([104, 70]), front([142, 66])] },
  pullup: { p: [rail], k: [hang([92, 102]), hang([84, 64], { t: -8 })] },
  chinup: { p: [rail], k: [hang([94, 102]), hang([90, 60], { t: -4, e: 1 })].map(p => ({ ...p, e: 1 as const })) },
  scapPull: { p: [rail], k: [hang([92, 104]), hang([90, 95], { t: -5 })] },
  hang: { p: [rail], k: [hang([92, 103]), hang([95, 103])], s: 2 },
  invertedRow: { p: [{ k: 'rail', x: 70, y: 84 }], k: [{ h: [108, 148], t: -76, a: [70, 84], f: [180, 170], e: 1, fa: -60 }, { h: [104, 128], t: -62, a: [70, 84], f: [180, 170], e: 1, fa: -60 }] },
  pulldown: { p: [seat, { k: 'cable', x: 104, y: -16 }, { k: 'bar', r: 4 }], k: [sit([100, 30], { e: 1 }), sit([102, 74], { t: -10, e: 1 })] },
  pulldownClose: { p: [seat, { k: 'cable', x: 108, y: -16 }], k: [sit([104, 32], { e: 1 }), sit([102, 88], { t: -12, e: 1 })] },
  straightArm: { p: [{ k: 'cable', x: 184, y: 0 }], k: [stand({ h: [84, 95], t: 18, a: [140, 18], ...legs }), stand({ h: [84, 95], t: 14, a: [102, 98], ...legs })] },
  barbellRow: row([{ k: 'bar', r: 13 }], [108, 104]),
  dbRow: { p: [{ k: 'bench', x: 128, y: 128, w: 84 }, { k: 'db' }], k: [hinge([116, 142], { t: 74, b: [142, 124], g: [104, 128], n2: -1 }), hinge([100, 98], { t: 74, b: [142, 124], g: [104, 128] })].map(p => ({ ...p, h: [80, 100] as P, f: [72, F] as P, g: [112, 122] as P, n2: -1 as const })) },
  supportedRow: { p: [{ k: 'bench', x: 108, y: 112, w: 84, a: -42 }, { k: 'db' }], k: [{ h: [78, 118], t: 50, a: [122, 134], f: [52, F], fa: 40 }, { h: [78, 118], t: 50, a: [104, 104], f: [52, F], fa: 40 }] },
  seatedRow: { p: [{ k: 'bench', x: 78, y: 150, w: 44 }, { k: 'cable', x: 196, y: 112 }], k: [{ h: [80, 142], t: 14, a: [138, 108], f: [150, 160], fa: -50 }, { h: [80, 142], t: -6, a: [96, 116], f: [150, 160], fa: -50 }] },
  pullover: { p: [flatBench, { k: 'db' }], k: [lie([56, 70], { e: -1 }), lie([6, 104], { e: -1 })] },
  curl: { p: [{ k: 'db' }], k: [stand(), stand({ a: [112, 46] })] },
  hammerCurl: { p: [{ k: 'db', r: 5 }], k: [stand(), stand({ a: [114, 48] })] },
  inclineCurl: { p: [{ k: 'bench', x: 74, y: 104, w: 66, a: 60 }, { k: 'bench', x: 104, y: 142, w: 34 }, { k: 'db' }], k: [{ h: [98, 134], t: -30, a: [74, 142], f: [140, F], e: 1 }, { h: [98, 134], t: -30, a: [94, 92], f: [140, F], e: 1 }] },
  preacherCurl: { p: [seat, { k: 'bench', x: 116, y: 104, w: 38, a: 45 }, { k: 'bar', r: 6 }], k: [sit([130, 118], { t: 14 }), sit([116, 66], { t: 14 })] },
  concentrationCurl: { p: [seat, { k: 'db' }], k: [sit([116, 148], { t: 34, b: [124, 126] }), sit([124, 100], { t: 34, b: [124, 126] })] },
  wristCurl: { p: [seat, { k: 'db' }], k: [sit([130, 128], { t: 28 }), sit([128, 118], { t: 28 })], s: 0.8 },
  pushdown: { p: [{ k: 'cable', x: 116, y: -14 }], k: [stand({ h: [90, 94], t: 8, a: [118, 58], ...legs }), stand({ h: [90, 94], t: 8, a: [106, 97], ...legs })] },
  overheadTriceps: { p: [{ k: 'db' }], k: [stand({ a: [76, 22], e: -1 }), stand({ a: [96, -15], e: -1 })] },
  skullCrusher: { p: [flatBench, { k: 'bar', r: 6 }], k: [lie([54, 68], { e: 1 }), lie([32, 98], { e: 1 })] },
  kickback: { p: [{ k: 'db' }], k: [hinge([112, 116], { t: 66 }), hinge([72, 82], { t: 66 })] },
  backSquat: { p: [{ k: 'bar', at: 'back', r: 15 }], k: [stand({ ...legs, a: [102, 42], e: 1 }), { h: [68, 138], t: 34, a: [106, 96], e: 1, ...legs }] },
  frontSquat: { p: [{ k: 'bar', at: 'hands', r: 15 }], k: [stand({ ...legs, a: [108, 42], e: -1 }), { h: [74, 140], t: 18, a: [104, 90], e: -1, ...legs }] },
  gobletSquat: squat([[110, 54], [112, 100]], [{ k: 'kb' }], -2),
  airSquat: squat([[100, 92], [146, 92]], []),
  jumpSquat: { k: [{ h: [72, 134], t: 34, a: [66, 116], ...legs }, { h: [96, 74], t: 0, a: [104, -2], f: [96, 156], fa: 40 }], s: 0.55 },
  hackSquat: { p: [{ k: 'line', pts: [[36, 40], [78, 176]] }, { k: 'pad', on: 'back' }], k: [{ h: [82, 98], t: -16, a: [78, 60], f: [118, F] }, { h: [90, 138], t: -16, a: [86, 100], f: [118, F] }] },
  legPress: { p: [{ k: 'bench', x: 56, y: 132, w: 64, a: 48 }, { k: 'pad', on: 'foot' }], k: [{ h: [82, 152], t: -44, a: [84, 158], f: [140, 92], fa: -62 }, { h: [82, 152], t: -44, a: [84, 158], f: [116, 112], fa: -62 }] },
  legExtension: { p: [seat, { k: 'pad', on: 'shin' }], k: [sit([82, 130], { t: -8, f: [118, 174], fa: 10 }), sit([82, 130], { t: -8, f: [164, 124], fa: -80 })] },
  legCurl: { p: [{ k: 'bench', x: 86, y: 128, w: 110 }, { k: 'pad', on: 'calf' }], k: [{ h: [86, 120], t: -88, a: [36, 140], f: [168, 122], n: 1, fa: 80, hd: 6 }, { h: [86, 120], t: -88, a: [36, 140], f: [132, 80], n: 1, fa: 180, hd: 6 }] },
  seatedLegCurl: { p: [seat, { k: 'pad', on: 'calf' }], k: [sit([90, 130], { t: -8, f: [164, 130], fa: -70 }), sit([90, 130], { t: -8, f: [104, 170], fa: 30 })] },
  nordic: { k: [four({ t: 0, a: [106, 104], e: 1 }), four({ h: [114, 142], t: 50, a: [160, 138] })] },
  lunge: { p: [{ k: 'db' }], k: [stand({ h: [82, 93], a: [86, 92], f: [82, F], g: [80, F] }), { h: [90, 130], t: 4, a: [94, 130], f: [126, F], g: [54, 170], fa2: 55 }] },
  sideLunge: { v: 'front', k: [front([110, 70], { e: 1 }), { ...front([104, 92], { e: 1 }), h: [126, 122], f: [146, F], g: [44, F], t: 8 }] },
  splitSquat: { k: [splitUp, splitDown] },
  bulgarian: { p: [{ k: 'bench', x: 40, y: 140, w: 40 }, { k: 'db' }], k: [{ ...splitUp, g: [46, 132], fa2: 80 }, { ...splitDown, h: [90, 134], t: 12, a: [102, 132], g: [46, 132], fa2: 80 }] },
  stepUp: { p: [{ k: 'box', x: 104, y: 144, w: 56, h: 36 }], k: [{ h: [84, 98], t: 10, a: [94, 96], f: [122, 140], g: [78, F] }, { h: [120, 58], t: 2, a: [124, 58], f: [122, 140], g: [116, 140] }] },
  wallSit: { p: [{ k: 'wall', x: 64 }], k: [{ h: [76, 134], t: 0, a: [100, 130], f: [118, F] }, { h: [76, 135], t: 0, a: [100, 131], f: [118, F] }], s: 2 },
  deadlift: { p: [{ k: 'bar', r: 20 }], k: [{ h: [70, 126], t: 50, a: [112, 154], f: [98, F], g: [104, F] }, stand({ h: [96, 93], a: [104, 94], f: [98, F], g: [104, F] })] },
  dbDeadlift: { p: [{ k: 'db' }], k: [{ h: [70, 126], t: 46, a: [106, 152], ...legs }, stand({ ...legs })] },
  rdl: { p: [{ k: 'bar', r: 14 }], k: [stand({ ...legs, a: [104, 94] }), hinge([112, 142], { h: [70, 98], t: 72, ...legs })] },
  dbRdl: { p: [{ k: 'db' }], k: [stand({ ...legs }), hinge([110, 142], { h: [70, 98], t: 72, ...legs })] },
  singleRdl: { p: [{ k: 'db' }], k: [stand({ g: [92, F] }), { h: [88, 97], t: 80, a: [134, 142], f: [96, F], g: [10, 82], fa2: 90 }] },
  goodMorning: { p: [{ k: 'bar', at: 'back', r: 13 }], k: [stand({ ...legs, a: [104, 42], e: 1 }), hinge([128, 88], { h: [70, 98], t: 72, e: 1, ...legs })] },
  swing: { p: [{ k: 'kb' }], k: [hinge([80, 128], { h: [72, 106], t: 62, ...legs }), stand({ ...legs, a: [150, 46] })], s: 0.75 },
  hipThrust: { p: [{ k: 'bench', x: 40, y: 128, w: 44 }, { k: 'bar', at: 'hips', r: 15 }], k: [{ h: [100, 156], t: -52, a: [98, 140], f: [140, F] }, { h: [104, 122], t: -86, a: [100, 110], f: [140, F] }] },
  gluteBridge: { k: [floor({ a: [106, 174], f: [138, F] }), floor({ h: [98, 146], t: -114, a: [104, 174], f: [138, F] })] },
  gluteKick: { k: [four(), four({ f: [8, 92], fa: 100 })] },
  hipAbduction: { v: 'front', k: [{ ...front([112, 100]), h: [100, 118], f: [108, F] }, { ...front([112, 100]), h: [100, 118], f: [150, 166] }] },
  hipAdduction: { v: 'front', k: [{ ...front([112, 100]), h: [100, 118], f: [150, 166] }, { ...front([112, 100]), h: [100, 118], f: [108, F] }] },
  sideWalk: { v: 'front', k: [{ ...front([108, 74]), h: [96, 104], f: [106, F], g: [84, F] }, { ...front([108, 74]), h: [104, 104], f: [132, F], g: [84, F] }, { ...front([108, 74]), h: [118, 104], f: [132, F], g: [110, F] }], s: 0.6 },
  sideLegRaise: { k: [{ h: [106, 166], t: -84, a: [106, 170], f: [188, 170], g: [188, 174], fa: 20 }, { h: [106, 166], t: -84, a: [106, 170], f: [170, 114], g: [188, 174], fa: -10 }] },
  calfRaise: { k: [stand(), stand({ h: [98, 83], a: [102, 82], f: [96, 166], g: [96, 166], fa: 42, fa2: 42 })], s: 0.8 },
  seatedCalf: { p: [seat, { k: 'pad', on: 'thigh' }], k: [sit([112, 124]), sit([112, 116], { f: [124, 166], g: [120, 166], fa: 40, fa2: 40 })], s: 0.8 },
  backExtension: { p: [{ k: 'bench', x: 82, y: 118, w: 40, a: -40 }, { k: 'line', pts: [[40, 172], [92, 176]] }], k: [{ h: [92, 104], t: 140, a: [116, 124], f: [38, 164], fa: 50 }, { h: [92, 104], t: 48, a: [116, 82], f: [38, 164], fa: 50 }] },
  superman: { k: [{ h: [92, 170], t: 90, a: [194, 174], f: [10, 172], n: 1, fa: 90, e: 1 }, { h: [92, 170], t: 72, a: [186, 134], f: [14, 146], n: 1, fa: 100, e: 1 }] },
  birdDog: { k: [four({ b: [132, 174] }), four({ b: [188, 108], f: [0, 118], fa: 95 })] },
  plank: { k: [push([93, 156], 79, [171, 174], { f: [8, 172], g: [8, 172] }), push([93, 155], 79, [171, 174], { f: [8, 172], g: [8, 172] })], s: 2 },
  highPlank: { k: [PU, { ...PU, h: [99, 141] }], s: 2 },
  sidePlank: { k: [{ h: [92, 150], t: 72, a: [156, 174], b: [138, 82], f: [12, 172], e: 1, e2: -1 }, { h: [92, 147], t: 72, a: [156, 174], b: [138, 80], f: [12, 172], e: 1, e2: -1 }], s: 2 },
  hollow: { k: [{ h: [100, 168], t: -72, a: [0, 130], f: [182, 146], fa: 60 }, { h: [100, 168], t: -70, a: [0, 126], f: [182, 143], fa: 60 }], s: 2 },
  crunch: { k: [floor({ a: [42, 156], f: [138, F], e: -1 }), floor({ t: -62, a: [54, 134], f: [138, F], e: -1, hd: 14 })] },
  cableCrunch: { p: [{ k: 'cable', x: 150, y: -10 }], k: [four({ t: 10, a: [108, 62] }), four({ t: 84, a: [138, 116], hd: 20 })] },
  situp: { k: [floor({ a: [42, 158], f: [138, F], e: -1 }), floor({ t: -6, a: [128, 116], f: [138, F], e: -1 })] },
  bicycle: { k: [{ h: [100, 168], t: -58, a: [58, 116], f: [128, 124], g: [180, 154], e: -1, fa: 40 }, { h: [100, 168], t: -58, a: [58, 116], f: [180, 154], g: [128, 124], e: -1, fa2: 40 }], s: 0.8 },
  legRaise: { k: [floor({ a: [106, 174], f: [187, 168], g: [187, 168], fa: 50, fa2: 50 }), floor({ a: [106, 174], f: [112, 87], g: [112, 87], fa: -10, fa2: -10 })] },
  hangingLegRaise: { p: [rail], k: [hang([94, 103], { f: [94, 188], g: [94, 188] }), hang([92, 103], { t: -8, f: [174, 92], g: [174, 92], fa: -40, fa2: -40 })] },
  hangingKneeRaise: { p: [rail], k: [hang([94, 103], { f: [94, 188], g: [94, 188] }), hang([92, 103], { t: -8, f: [128, 122], g: [128, 122], fa: 20, fa2: 20 })] },
  reverseCrunch: { k: [floor({ a: [106, 174], f: [142, 130], g: [142, 130] }), floor({ h: [100, 158], t: -100, a: [102, 174], f: [82, 98], g: [82, 98], fa: -40, fa2: -40 })] },
  russianTwist: { v: 'front', p: [{ k: 'plate', r: 9 }], k: [{ ...front([60, 128]), b: [60, 128], h: [100, 150], f: [116, 168] }, { ...front([140, 128]), b: [140, 128], h: [100, 150], f: [116, 168] }], s: 0.8 },
  deadBug: { k: [floor({ h: [104, 168], a: [54, 114], b: [54, 114], f: [142, 128], g: [142, 128], e: 1, e2: 1 }), floor({ h: [104, 168], a: [2, 160], b: [54, 114], f: [142, 128], g: [186, 162], e: 1, e2: 1 })] },
  mountainClimber: { k: [{ ...PU, f: [118, 164] }, { ...PU, g: [118, 164] }], s: 0.45 },
  abWheel: { p: [{ k: 'wheel' }], k: [four({ t: 66, a: [130, 164] }), four({ h: [112, 143], t: 76, a: [198, 168] })] },
  pallof: { v: 'front', p: [{ k: 'cable', x: 10, y: 60 }], k: [front([104, 62], { b: [104, 62] }), front([106, 52], { b: [106, 52] })] },
  woodchop: { v: 'front', p: [{ k: 'cable', x: 190, y: 0 }], k: [front([148, 18], { b: [146, 20], e: 1 }), front([62, 104], { b: [60, 104], t: -8 })] },
  sideBend: { v: 'front', p: [{ k: 'db' }], k: [front([120, 94], { b: [74, 24] }), front([140, 100], { b: [94, 14], t: 20 })] },
  farmer: { p: [{ k: 'db' }], loop: true, s: 0.5, k: [stand({ f: [114, 174], g: [74, 170], fa: -15, fa2: 30 }), stand({ f: [94, F], g: [92, 162], fa2: 30 }), stand({ f: [74, 170], g: [114, 174], fa: 30, fa2: -15 }), stand({ f: [92, 162], g: [94, F], fa: 30 })] },
  thruster: { p: [{ k: 'bar' }], k: [{ h: [74, 140], t: 18, a: [104, 90], e: 1, ...legs }, stand({ ...legs, a: [106, 42], e: 1 }), stand({ ...legs, a: [98, -15], e: 1 })], s: 0.65 },
  clean: { p: [{ k: 'bar', r: 18 }], k: [{ h: [70, 126], t: 50, a: [110, 154], ...legs }, stand({ h: [96, 86], a: [106, 80], ...legs, fa: 30, fa2: 30 }), stand({ h: [90, 108], t: 6, a: [108, 56], e: -1, ...legs })], s: 0.55 },
  burpee: { loop: true, s: 0.5, k: [stand({ a: [100, -12], e: 1 }), { h: [72, 142], t: 64, a: [118, 172], f: [92, F] }, { h: [82, 140], t: 66, a: [130, 174], f: [34, 172], fa: 70 }, { h: [78, 160], t: 82, a: [130, 174], f: [34, 172], fa: 70, e: 1 }, { h: [82, 140], t: 66, a: [130, 174], f: [34, 172], fa: 70 }, { h: [72, 142], t: 64, a: [118, 172], f: [92, F] }] },
  jumpingJack: { v: 'front', k: [front([118, 94]), { ...front([118, -8], { e: 1 }), h: [100, 96], f: [140, F] }], s: 0.45 },
  jumpRope: { k: [stand({ a: [112, 84], f: [96, F], fa: 10 }), stand({ h: [96, 84], a: [112, 76], f: [94, 166], fa: 30 })], s: 0.3 },
  battleRope: { p: [{ k: 'band', x: 200, y: 168 }], k: [{ h: [78, 112], t: 26, a: [140, 70], b: [132, 116], ...legs }, { h: [78, 112], t: 26, a: [132, 116], b: [140, 70], ...legs }], s: 0.3 },
  run: { loop: true, s: 0.2, k: [{ h: [94, 90], t: 10, a: [82, 62], b: [126, 60], f: [122, 168], g: [48, 130], fa: -15, fa2: 80 }, { h: [94, 93], t: 10, a: [96, 78], b: [108, 78], f: [94, F], g: [74, 136], fa2: 60 }, { h: [94, 90], t: 10, a: [126, 60], b: [82, 62], f: [48, 130], g: [122, 168], fa: 80, fa2: -15 }, { h: [94, 93], t: 10, a: [108, 78], b: [96, 78], f: [74, 136], g: [94, F], fa: 60 }] },
  walk: { loop: true, s: 0.42, k: [stand({ a: [82, 90], b: [114, 86], f: [114, 174], g: [74, 170], fa: -15, fa2: 30 }), stand({ f: [94, F], g: [92, 162], fa2: 30 }), stand({ a: [114, 86], b: [82, 90], f: [74, 170], g: [114, 174], fa: 30, fa2: -15 }), stand({ f: [92, 162], g: [94, F], fa: 30 })] },
  stairs: { p: [{ k: 'box', x: 100, y: 150, w: 30, h: 30 }, { k: 'box', x: 130, y: 124, w: 40, h: 56 }], k: [{ h: [92, 82], t: 10, a: [116, 72], b: [92, 86], f: [114, 146], g: [84, F] }, { h: [110, 64], t: 10, a: [104, 70], b: [132, 54], f: [114, 146], g: [142, 120] }], s: 0.6 },
  bike: { loop: true, s: 0.22, p: [{ k: 'wheelBig', x: 48, y: 150, r: 28 }, { k: 'wheelBig', x: 152, y: 150, r: 28 }, { k: 'line', pts: [[48, 150], [78, 104], [136, 98], [152, 150]] }, { k: 'line', pts: [[78, 104], [98, 150], [136, 98]] }, { k: 'line', pts: [[70, 100], [88, 100]] }], k: [0, 1, 2, 3].map(i => { const c = Math.cos(i * Math.PI / 2) * 14, s = Math.sin(i * Math.PI / 2) * 14; return { h: [80, 92] as P, t: 42, a: [138, 88] as P, f: [98 + c, 150 + s] as P, g: [98 - c, 150 - s] as P } }) },
  rower: { p: [{ k: 'line', pts: [[20, 168], [180, 168]] }, { k: 'cable', x: 184, y: 130 }], k: [{ h: [120, 154], t: 26, a: [172, 128], f: [158, 156], fa: -40 }, { h: [80, 154], t: -16, a: [94, 124], f: [158, 156], fa: -40 }], s: 1 },
  swim: { loop: true, s: 0.45, p: [{ k: 'line', pts: [[0, 96], [200, 96]] }], k: [{ h: [92, 102], t: 88, a: [196, 100], b: [110, 132], f: [10, 96], g: [12, 112], n: 1, n2: 1, fa: 100, fa2: 100, e: 1 }, { h: [92, 102], t: 88, a: [150, 150], b: [130, 72], f: [12, 112], g: [10, 96], n: 1, n2: 1, fa: 100, fa2: 100, e: 1, e2: -1 }, { h: [92, 102], t: 88, a: [110, 132], b: [196, 100], f: [10, 96], g: [12, 112], n: 1, n2: 1, fa: 100, fa2: 100, e: 1 }, { h: [92, 102], t: 88, a: [130, 72], b: [150, 150], f: [12, 112], g: [10, 96], n: 1, n2: 1, fa: 100, fa2: 100, e: -1 }] },
  stretchHam: { p: [{ k: 'box', x: 136, y: 128, w: 44, h: 52 }], k: [{ h: [82, 95], t: 14, a: [118, 100], f: [80, F], g: [156, 124], fa2: -60 }, { h: [80, 95], t: 42, a: [148, 114], f: [80, F], g: [156, 124], fa2: -60 }], s: 1.6 },
  stretchChest: { v: 'front', p: [{ k: 'line', pts: [[160, 0], [160, 180]] }], k: [front([152, 18], { b: [76, 92] }), { ...front([152, 18], { b: [70, 92] }), h: [94, 93] }], s: 1.6 },
  childPose: { k: [{ h: [66, 150], t: 98, a: [168, 174], f: [52, 172], n: -1, fa: 80, hd: 10 }, { h: [62, 152], t: 100, a: [166, 174], f: [52, 172], n: -1, fa: 80, hd: 10 }], s: 2 },
  catCow: { k: [four({ t: 76, hd: -24 }), four({ h: [82, 130], t: 90, hd: 40 })], s: 1.4 },
}
