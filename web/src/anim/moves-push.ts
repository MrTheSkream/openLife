import { F, MOVES, PD, PU, flatBench, floor, four, front, hinge, legs, lie, push, seat, sit, splitDown, stand } from './moves.ts'
import type { Move, P, Pose, Prop } from './types.ts'

const M = MOVES as Record<string, Move>
/** Seated, seen from the front. */
export const sitF = (a: P, o: Partial<Pose> = {}): Pose => ({ h: [100, 118], t: 0, a, f: [116, F], e: -1, ...o })
export const seatF: Prop = { k: 'box', x: 80, y: 126, w: 40, h: 8 }
/** Lying on the back, seen from above. */
export const above = (a: P, o: Partial<Pose> = {}): Pose => ({ h: [100, 98], t: 0, a, f: [116, 158], e: 1, ...o })
export const benchTop: Prop = { k: 'box', x: 84, y: 24, w: 32, h: 88 }
const backRest: Prop = { k: 'line', pts: [[66, 76], [66, 138]] }, handles: Prop = { k: 'bar', r: 4 }
const kneel = (a: P, o: Partial<Pose> = {}) => four({ t: 0, a, ...o })
const half = (a: P, o: Partial<Pose> = {}): Pose => ({ ...splitDown, a, b: [100, 126], e2: 1, ...o })
const decl = (a: P): Pose => ({ h: [112, 112], t: -104, a, f: [152, 136], g: [148, 136], e: 1 }), declBench: Prop[] = [{ k: 'bench', x: 84, y: 128, w: 84, a: -14 }, { k: 'line', pts: [[122, 134], [132, 180]] }, { k: 'line', pts: [[48, 142], [48, 180]] }]
const hinc = (a: P): Pose => ({ h: [108, 128], t: -28, a, f: [146, F], g: [140, F], e: 1 })
const lean = (deg: number, foot: P, a: P, o: Partial<Pose> = {}): Pose => { const r = deg * Math.PI / 180; return { h: [foot[0] + 85 * Math.sin(r), foot[1] - 85 * Math.cos(r)], t: deg, a, f: foot, ...o } }
const RINGS: Prop[] = [{ k: 'cable', x: 104, y: -26 }, { k: 'plate', r: 5 }]
const prone = (a: P, o: Partial<Pose> = {}): Pose => ({ h: [100, 98], t: 0, a, f: [106, 176], e: -1, ...o })
const LEV: Prop = { k: 'lever', x: 194, y: 178 }
const land = (a: P, o: Partial<Pose> = {}): Pose => stand({ a, b: [100, 96], e: 1, f: [82, F], g: [108, F], ...o })
const upSit: Prop[] = [seat, backRest]
const side = (a: P, o: Partial<Pose> = {}): Pose => ({ h: [106, 166], t: -84, a, f: [188, 170], g: [188, 174], ...o })
const elbow: P = [146, 42]

export const PUSH: Record<string, Move> = {
  // Chest
  declinePress: { p: [...declBench, { k: 'bar' }], k: [decl([64, 70]), decl([66, 110])] },
  larsenPress: { p: [flatBench, { k: 'bar' }], k: [lie([58, 68], { f: [192, 116], g: [192, 116], fa: -60, fa2: -60 }), lie([64, 106], { f: [192, 116], g: [192, 116], fa: -60, fa2: -60 })] },
  dbHighIncline: { p: [{ k: 'bench', x: 84, y: 110, w: 70, a: 62 }, { k: 'bench', x: 112, y: 138, w: 34 }, { k: 'db' }], k: [hinc([92, 26]), hinc([102, 68])] },
  ballPress: { p: [{ k: 'wheelBig', x: 72, y: 153, r: 25 }, { k: 'db' }], k: [lie([58, 68], { h: [108, 120], t: -92 }), lie([68, 108], { h: [108, 120], t: -92 })] },
  bridgePress: { p: [{ k: 'db' }], k: [floor({ h: [98, 146], t: -114, a: [52, 111], f: [138, F] }), floor({ h: [98, 146], t: -114, a: [64, 146], f: [138, F] })].map(p => ({ ...p, e: 1 as const })) },
  machineIncline: { p: [...upSit, handles], k: [sit([106, 80], { e: 1 }), sit([128, 46], { e: 1 })] },
  machineDecline: { p: [...upSit, handles], k: [sit([110, 98], { e: 1 }), sit([130, 112], { e: 1 })] },
  cablePress: { p: [{ k: 'cable', x: 6, y: 52 }], k: [stand({ t: 8, f: [112, F], g: [76, F], a: [118, 56], e: 1 }), stand({ t: 8, f: [112, F], g: [76, F], a: [158, 52], e: 1 })] },
  cablePressHalf: { p: [{ k: 'cable', x: 6, y: 92 }], k: [half([112, 96], { e: 1 }), half([150, 90], { e: 1 })] },
  fly: { v: 'front', top: true, p: [benchTop, { k: 'db' }], k: [above([112, 50], { el: [140, 56] }), above([170, 48], { el: [145, 48] })] },
  floorFly: { v: 'front', top: true, p: [{ k: 'db' }], k: [above([112, 50], { el: [140, 56] }), above([170, 48], { el: [145, 48] })] },
  flyCable: { v: 'front', top: true, p: [benchTop, { k: 'cable', x: 196, y: 50 }], k: [above([170, 48], { el: [145, 48] }), above([112, 50], { el: [140, 56] })] },
  cableFlyLow: { v: 'front', p: [{ k: 'cable', x: 186, y: 172 }], k: [front([146, 88], { el: [134, 66] }), front([106, 40], { el: [132, 52] })] },
  cableFlyHigh: { v: 'front', p: [{ k: 'cable', x: 184, y: -16 }], k: [front([162, 22], { e: 1 }), front([106, 90], { e: 1 })] },
  cableFlySeated: { v: 'front', p: [seatF, { k: 'cable', x: 190, y: 66 }], k: [sitF([168, 64], { e: 1 }), sitF([106, 90], { e: 1 })] },
  svend: { p: [{ k: 'plate', r: 10 }], k: [stand({ a: [112, 56], el: [86, 62] }), stand({ a: [151, 40] })] },
  ringFly: { v: 'front', top: true, p: [{ k: 'plate', r: 5, both: true }], k: [prone([126, 50], { el: [144, 58] }), prone([170, 44], { el: [145, 46] })] },
  sliderFly: { v: 'front', top: true, p: [{ k: 'plate', r: 7, both: true }], k: [prone([126, 50], { el: [144, 58] }), prone([170, 44], { el: [145, 46] })] },
  wallPushup: { p: [{ k: 'wall', x: 152 }], k: [lean(14, [62, F], [149, 54], { e: 1 }), lean(25, [62, F], [149, 54], { e: 1, fa: 12 })] },
  archerPushup: { v: 'front', top: true, k: [prone([150, 48], { h: [80, 98], b: [50, 48], el: [123, 48], el2: [44, 70], f: [104, 176], g: [92, 176] }), prone([150, 48], { h: [120, 98], b: [50, 48], el: [156, 70], el2: [77, 48], f: [104, 176], g: [92, 176] })], s: 1.3 },
  oneArmPushup: { k: [{ ...PU, b: [104, 126], e2: -1 }, { ...PD, b: [108, 146], e2: -1 }] },
  oneArmInclinePushup: { ...M.inclinePushup!, k: M.inclinePushup!.k.map(p => ({ ...p, b: [p.h[0] + 4, p.h[1] - 14] as P, e2: -1 as const })) },
  oneLegPushup: { k: [{ ...PU, g: [18, 144] }, { ...PD, g: [18, 148] }] },
  clapPushup: { k: [PD, PU, push([98, 124], 72, [148, 146], { f: [18, 170], g: [18, 170] })], s: 0.5 },
  spidermanPushup: { k: [PU, { ...PD, g: [105, 172], fa2: 60, n2: -1 }] },
  hinduPushup: { k: [push([64, 98], 126, [142, 174], { f: [20, 172], g: [20, 172] }), push([102, 160], 88, [142, 174], { f: [20, 172], g: [20, 172] }), push([104, 161], 34, [142, 174], { f: [20, 172], g: [20, 172], hd: -20 })], s: 0.9 },
  pseudoPushup: { k: [push([99, 142], 70, [126, 174]), push([104, 163], 84, [126, 174])] },
  tPushup: { k: [PD, { ...PU, b: [150, 174] }, { ...PU, b: [150, 68], e2: 1 }], s: 0.9 },
  tapPushup: { loop: true, s: 0.6, k: [{ ...PU, b: PU.a }, { ...PU, b: [140, 130] }, { ...PU, b: PU.a }, { ...PU, a: [140, 130], b: PU.a }] },
  plankTap: { loop: true, s: 0.7, k: [{ ...PU, b: PU.a }, { ...PU, b: [140, 130] }, { ...PU, b: PU.a }, { ...PU, a: [140, 130], b: PU.a }] },
  handReleasePushup: { k: [PU, push([104, 169], 88, [150, 174]), push([104, 169], 88, [146, 158])], s: 0.8 },
  ringPushup: { p: [{ k: 'cable', x: 146, y: -26 }, { k: 'plate', r: 5 }], k: [push([97, 135], 64, [146, 160]), push([102, 154], 80, [146, 160])] },
  declinePushupStraps: { p: [{ k: 'cable', x: 13, y: -26, to: 'foot' }], k: M.declinePushup!.k },
  ballPushup: { p: [{ k: 'ball', r: 11 }], k: [push([98, 137], 66, [150, 157], { b: [150, 174] }), push([103, 158], 80, [150, 157], { b: [150, 174] })] },
  ballFeetPushup: { p: [{ k: 'wheelBig', x: 16, y: 156, r: 22 }], k: M.declinePushup!.k },
  sphinxPushup: { k: [push([93, 157], 78, [172, 174]), push([98, 140], 67, [166, 174])] },
  scapPushup: { k: [push([99, 144], 73, [150, 174]), push([99, 139], 66, [150, 174])], s: 0.9 },
  planchePushup: { k: [push([96, 120], 82, [138, 174], { f: [106, 150], g: [106, 150], n: -1, fa: 60, fa2: 60 }), push([100, 142], 88, [138, 174], { f: [108, 166], g: [108, 166], n: -1, fa: 60, fa2: 60 })] },
  pikeElevated: { p: [{ k: 'box', x: -4, y: 138, w: 34, h: 42 }], k: [push([84, 84], 150, [128, 174], { f: [22, 132], g: [22, 132] }), push([88, 100], 154, [128, 174], { f: [22, 132], g: [22, 132] })] },
  // Dips
  dipAssisted: { p: [...M.dip!.p!, { k: 'pad', on: 'shin', r: 8 }], k: M.dip!.k },
  dipUpright: { ...M.dip!, k: [{ h: [98, 98], t: 2, a: [102, 98], f: [82, 160], e: 1, fa: 40 }, { h: [95, 124], t: 6, a: [102, 98], f: [76, 172], e: 1, fa: 40 }] },
  ringDip: { p: RINGS, k: M.dip!.k },
  barDip: { p: [{ k: 'rail', x: 112, y: 98 }], k: [{ h: [92, 98], t: 12, a: [112, 98], f: [82, 170], e: 1, fa: 40 }, { h: [82, 118], t: 38, a: [112, 98], f: [70, 176], e: 1, fa: 40 }] },
  koreanDip: { p: [{ k: 'rail', x: 82, y: 96 }], k: [{ h: [100, 96], t: 2, a: [82, 96], f: [104, 172], e: 1, fa: 40 }, { h: [106, 122], t: 12, a: [82, 96], f: [100, 176], e: 1, fa: 40 }] },
  dipMachine: { p: [...upSit, handles], k: [sit([104, 96], { e: 1 }), sit([100, 128], { e: 1 })] },
  dipHold: { ...M.dip!, s: 2, k: [M.dip!.k[0]!, { ...M.dip!.k[0]!, h: [96, 99] }] },
  ringHold: { p: RINGS, s: 2, k: [M.dip!.k[0]!, { ...M.dip!.k[0]!, h: [97, 99] }] },
  benchDipFeet: { p: [...M.benchDip!.p!, { k: 'box', x: 152, y: 132, w: 44, h: 48 }], k: M.benchDip!.k.map(p => ({ ...p, f: [172, 126] as P, fa: -70 })) },
  // Presses overhead
  ohp: { ...M.ohp!, low: true },
  seatedOhp: { p: [...upSit, { k: 'bar' }], k: [sit([98, 80], { e: 1 }), sit([88, 25], { e: 1 })], low: true },
  ohpBehind: { p: [{ k: 'bar' }], k: [stand({ a: [82, 36], e: 1, t: 4 }), stand({ a: [94, -15], e: 1 })] },
  sotsPress: { p: [{ k: 'bar', r: 15 }], k: [{ h: [74, 140], t: 16, a: [102, 88], e: 1, ...legs }, { h: [74, 140], t: 16, a: [92, 36], e: 1, ...legs }] },
  vikingPress: { p: [LEV, { k: 'bar', r: 5 }], k: [stand({ t: 6, a: [114, 48], e: 1, ...legs }), stand({ t: 8, a: [130, -4], e: 1, ...legs })] },
  zPress: { p: [{ k: 'bar' }], k: [{ h: [84, 168], t: 0, a: [98, 116], e: 1, f: [168, 174], fa: -70 }, { h: [84, 168], t: 0, a: [88, 61], e: 1, f: [168, 174], fa: -70 }] },
  dbShoulderSeated: { v: 'front', p: [seatF, { k: 'db' }], k: [sitF([136, 58]), sitF([112, 14])] },
  halfPress: { p: [{ k: 'db' }], k: [half([108, 80], { e: 1 }), half([98, 25], { e: 1 })] },
  kneelPress: { p: [{ k: 'db' }], k: [kneel([96, 76]), kneel([84, 21])] },
  arnold: { v: 'front', p: [{ k: 'db' }], k: [front([112, 34]), front([140, 26]), front([112, -10])], s: 0.8 },
  cubanPress: { v: 'front', p: [{ k: 'db' }], k: [front([124, 95]), front([146, 68], { el: elbow }), front([146, 16], { el: elbow }), front([114, -10])].map((p, i) => i === 0 ? { ...p, el: [123, 69] as P } : i === 3 ? { ...p, el: [128, 16] as P } : p), s: 0.7 },
  kbPress: { p: [{ k: 'kb' }], k: [stand({ a: [106, 46], b: [104, 85], e: 1 }), stand({ a: [98, -15], b: [104, 85], e: 1 })] },
  kbBottomsUp: { p: [{ k: 'kb', up: true }], k: [stand({ a: [110, 34], b: [104, 85], e: 1 }), stand({ a: [98, -15], b: [104, 85], e: 1 })] },
  machineShoulder: { p: [...upSit, handles, { k: 'line', pts: [[66, 76], [66, 10]] }], k: [sit([102, 74], { e: 1 }), sit([92, 25], { e: 1 })] },
  landmine: { p: [LEV, { k: 'bar', r: 6 }], k: [land([114, 50], { t: 8 }), land([146, 16], { t: 12 })] },
  landmineTwo: { p: [LEV, { k: 'bar', r: 6 }], k: [stand({ t: 8, a: [118, 56], e: 1, f: [82, F], g: [108, F] }), stand({ t: 12, a: [146, 16], e: 1, f: [82, F], g: [108, F] })] },
  landmineHalf: { p: [LEV, { k: 'bar', r: 6 }], k: [half([112, 88], { e: 1 }), half([140, 48], { e: 1 })] },
  landmineTall: { p: [LEV, { k: 'bar', r: 6 }], k: [kneel([102, 88], { t: 4 }), kneel([130, 48], { t: 8 })] },
  landminePush: { p: [LEV, { k: 'bar', r: 6 }], k: [land([114, 50], { t: 8 }), land([112, 66], { t: 10, h: [90, 106] }), land([146, 16], { t: 12 })], s: 0.6 },
  // Shoulder raises
  lateralBent: { v: 'front', p: [{ k: 'db' }], k: [front([132, 80], { el: [122, 70] }), front([152, 66], { el: elbow })] },
  lateralMachine: { v: 'front', p: [seatF, { k: 'plate', r: 5, both: true }], k: [sitF([128, 106], { el: [122, 97] }), sitF([150, 90], { el: [146, 68] })] },
  lateralOverhead: { v: 'front', p: [{ k: 'db' }], k: [front([122, 95]), front([172, 38]), front([118, -13])], s: 0.8 },
  aroundWorld: { v: 'front', p: [{ k: 'db' }], k: [front([122, 95]), front([172, 38]), front([112, -13])], s: 0.8 },
  lateralLean: { v: 'front', p: [{ k: 'db', one: true }, { k: 'line', pts: [[46, 10], [46, 180]] }], k: [front([128, 102], { h: [88, 92], t: 14, b: [48, 58], f: [74, F], g: [54, F], e2: 1 }), front([172, 46], { h: [88, 92], t: 14, b: [48, 58], f: [74, F], g: [54, F], e2: 1 })] },
  lateralSideLying: { p: [{ k: 'db' }], k: [side([106, 152], { b: [84, 176] }), side([64, 107], { b: [84, 176] })] },
  lateralCross: { v: 'front', p: [{ k: 'cable', x: 24, y: 172, both: true }], k: [front([116, 94]), front([172, 40])] },
  yRaise: { v: 'front', c: [100, 172], p: [{ k: 'db' }], k: [front([112, 94]), front([144, -6])] },
  scaption: { v: 'front', p: [{ k: 'db' }], k: [front([122, 95]), front([164, 22])] },
  lateralWall: { v: 'front', p: [{ k: 'line', pts: [[142, -10], [142, 180]] }], s: 1.6, k: [front([136, 88], { b: [76, 90] }), front([137, 86], { b: [76, 90] })] },
  busDriver: { v: 'front', p: [{ k: 'plate', r: 15, at: 'mid' }], s: 0.8, k: [front([114, 46], { b: [86, 62], e: 1 }), front([114, 62], { b: [86, 46], e: 1 })] },
  halo: { v: 'front', loop: true, s: 0.45, p: [{ k: 'kb' }], k: [front([106, 44], { b: [94, 44] }), front([134, 16], { b: [124, 18] }), front([104, -4], { b: [96, -4] }), front([76, 18], { b: [66, 16] })] },
  rearFlySeated: { p: [seat, { k: 'db' }], k: [sit([132, 166], { t: 72 }), sit([112, 74], { t: 72, b: [156, 110], e: -1, e2: 1 })] },
  rearFlySupported: { p: [M.supportedRow!.p![0]!, { k: 'db' }], k: [{ h: [78, 118], t: 50, a: [122, 138], f: [52, F], fa: 40 }, { h: [78, 118], t: 50, a: [98, 40], b: [150, 84], f: [52, F], fa: 40, e: -1, e2: 1 }] },
  rearFly: { p: [{ k: 'db' }], c: [30, 172], k: M.rearFly!.k },
  rearCable: { v: 'front', p: [{ k: 'cable', x: 24, y: 34, both: true }], k: [front([92, 44], { e: 1 }), front([172, 42], { e: 1 })] },
  ringRearFly: { p: [{ k: 'cable', x: 130, y: -26 }], k: [lean(-26, [128, F], [122, 44], { fa: -10 }), lean(-13, [128, F], [116, 6], { b: [128, 52], fa: -4 })] },
  ringFacePull: { p: [{ k: 'cable', x: 130, y: -26 }], k: [lean(-26, [128, F], [122, 44], { fa: -10 }), lean(-15, [128, F], [102, 22], { e: -1, fa: -4 })] },
  rearRow: { p: [{ k: 'db' }], k: [hinge([124, 138]), hinge([124, 106], { e: 1 })] },
  facePullKneel: { p: [{ k: 'cable', x: 194, y: 40 }], k: [kneel([134, 66], { e: -1 }), kneel([98, 62], { e: -1 })] },
  facePullSeated: { p: [seat, { k: 'cable', x: 194, y: 70 }], k: [sit([138, 74], { e: -1 }), sit([102, 66], { e: -1 })] },
  facePullLying: { p: [{ k: 'cable', x: 190, y: 60 }], k: [floor({ a: [98, 140], e: -1 }), floor({ a: [56, 140], e: -1 })] },
  facePullPress: { p: [{ k: 'cable', x: 194, y: 20 }], k: [stand({ a: [151, 34], f: [84, F], g: [106, F], e: -1 }), stand({ t: -4, a: [112, 24], f: [84, F], g: [106, F], e: -1 }), stand({ t: -2, a: [98, -14], f: [84, F], g: [106, F], e: -1 })], s: 0.9 },
  pullApartOverhead: { v: 'front', p: [{ k: 'band', x: 100, y: 0 }], k: [front([122, -12], { e: 1 }), front([166, 16], { e: 1 })] },
  // Shrugs and rotations
  shrugIncline: { p: [M.supportedRow!.p![0]!, { k: 'db' }], s: 0.9, k: [{ h: [78, 118], t: 50, a: [120, 141], f: [52, F], fa: 40 }, { h: [78, 118], t: 42, a: [112, 134], f: [52, F], fa: 40 }] },
  shrugOverhead: { v: 'front', p: [{ k: 'bar' }], s: 0.9, k: [front([126, -10]), { ...front([126, -18]), hd: 1, h: [100, 89] }] },
  kelso: { p: [{ k: 'bar', r: 13 }], s: 0.9, k: [hinge([122, 141]), hinge([116, 130], { t: 62 })] },
  rotationLying: { p: [{ k: 'db' }], k: [side([84, 176], { el: [82, 154], b: [40, 174] }), side([82, 128], { el: [82, 154], b: [40, 174] })] },
  rotationKnee: { p: [seat, { k: 'db' }], k: [sit([136, 124], { t: 10, el: [116, 112], b: [96, 126] }), sit([124, 86], { t: 10, el: [116, 112], b: [96, 126] })] },
  rotation90: { v: 'front', c: [146, 172], p: [{ k: 'db', one: true }], k: [front([147, 70], { el: elbow, b: [76, 90] }), front([147, 14], { el: elbow, b: [76, 90] })] },
  rotation90in: { v: 'front', c: [150, -20], p: [{ k: 'cable', x: 150, y: -20, one: true }], k: [front([147, 14], { el: elbow, b: [76, 90] }), front([147, 70], { el: elbow, b: [76, 90] })] },
  externalRotation: { v: 'front', p: [{ k: 'cable', x: 14, y: 70, one: true }], k: [front([98, 70], { el: [122, 70], b: [76, 90] }), front([148, 70], { el: [122, 70], b: [76, 90] })] },
  internalRotation: { v: 'front', p: [{ k: 'cable', x: 190, y: 70, one: true }], k: [front([148, 70], { el: [122, 70], b: [76, 90] }), front([98, 70], { el: [122, 70], b: [76, 90] })] },
  proneY: { v: 'front', top: true, k: [prone([122, 92]), prone([144, -4])] }, proneT: { v: 'front', top: true, k: [prone([122, 92]), prone([172, 42])] },
  proneW: { v: 'front', top: true, k: [prone([128, -6], { el: [130, 18] }), prone([146, 34], { el: [130, 58] })] },
  wallSlide: { v: 'front', p: [{ k: 'line', pts: [[30, -28], [30, 178]] }, { k: 'line', pts: [[170, -28], [170, 178]] }], k: [front([146, 18], { el: [142, 46] }), front([128, -14], { el: [130, 15] })] },
  serratus: { p: [{ k: 'db' }], s: 0.9, k: [floor({ a: [54, 114], h: [104, 170] }), floor({ a: [56, 106], t: -84, h: [104, 170] })] },
}
