import { F, MOVES, floor, front, hang, hinge, incBench, inc, lie, flatBench, push, rail, seat, sit, splitDown, stand, four } from './moves.ts'
import { above, benchTop, seatF, sitF } from './moves-push.ts'
import type { Move, P, Pose, Prop } from './types.ts'

const M = MOVES as Record<string, Move>
const bar: Prop = { k: 'line', pts: [[24, 0], [176, 0]] }, frontHang = (a: P, h: P, o: Partial<Pose> = {}): Pose => ({ h, t: 0, a, f: [h[0] + 8, h[1] + 74], g: [h[0] - 8, h[1] + 74], b: [200 - a[0], a[1]], e: -1, ...o })
const rail2: Prop = { k: 'rail', x: 78, y: -2 }, lev = (f: P, o: Partial<Pose> = {}): Pose => ({ h: [102, 47], t: -90, a: [78, -2], f, g: f, fa: 60, fa2: 60, n: -1, ...o })
const backRest: Prop = { k: 'line', pts: [[66, 76], [66, 138]] }, handles: Prop = { k: 'bar', r: 4 }, LEV: Prop = { k: 'lever', x: 190, y: 178 }
const half = (a: P, o: Partial<Pose> = {}): Pose => ({ ...splitDown, a, b: [100, 126], e2: 1, ...o })
const leanB = (deg: number, a: P, o: Partial<Pose> = {}): Pose => { const r = deg * Math.PI / 180; return { h: [132 - 85 * Math.sin(r), F - 85 * Math.cos(r)], t: -deg, a, f: [132, F], fa: -deg / 2, ...o } }
const still = (p: Pose, dy = 1): Pose[] => [p, { ...p, h: [p.h[0], p.h[1] + dy] }]
const low = (o: Partial<Pose>): Pose => ({ h: [92, 148], t: 0, a: [98, 46], f: [108, 174], g: [104, 172], fa: 20, fa2: 20, e: -1, ...o })
const decl = (a: P): Pose => ({ h: [112, 112], t: -104, a, f: [152, 136], g: [148, 136], e: 1 })
const flat = (a: P, o: Partial<Pose> = {}): Pose => ({ h: [84, 168], t: 0, a, f: [166, 172], fa: -70, ...o })

export const PULL: Record<string, Move> = {
  pullupWide: { v: 'front', p: [bar], k: [frontHang([146, 0], [100, 100]), frontHang([146, 0], [100, 62])] },
  pullupNegative: { p: [rail], s: 2, k: [hang([84, 64], { t: -8 }), hang([92, 102])] },
  pullupHigh: { p: [rail], s: 0.8, k: [hang([92, 102]), hang([80, 50], { t: -16 })] },
  pullupKip: { p: [rail], s: 0.6, k: [hang([88, 102], { t: -6, f: [122, 176], g: [122, 176] }), hang([104, 102], { t: 8, f: [62, 168], g: [62, 168] }), hang([84, 62], { t: -8 })] },
  pullupJump: { p: [rail], s: 0.7, k: [{ ...hang([90, 104]), f: [92, F], g: [92, F], fa: 0, fa2: 0 }, hang([84, 64], { t: -8 })] },
  pullupL: { p: [rail], k: [hang([92, 102], { f: [176, 100], g: [176, 100], fa: -60, fa2: -60 }), hang([84, 64], { t: -8, f: [168, 66], g: [168, 66], fa: -60, fa2: -60 })] },
  pullupArcher: { v: 'front', p: [bar], s: 1.2, k: [frontHang([148, 0], [78, 62], { b: [52, 0] }), frontHang([148, 0], [122, 62], { b: [52, 0] })] },
  pullupOne: { p: [rail], k: [hang([94, 103], { b: [98, 92], e2: 1 }), hang([88, 62], { t: -4, b: [94, 52], e2: 1, e: 1 })] },
  pullupAssisted: { p: [rail, { k: 'pad', on: 'shin', r: 8 }], k: M.pullup!.k.map(p => ({ ...p, f: [p.h[0] - 40, p.h[1] + 46] as P, g: [p.h[0] - 40, p.h[1] + 46] as P, fa: 80, fa2: 80 })) },
  ropeClimb: { p: [{ k: 'line', pts: [[100, -34], [100, 180]] }], s: 0.9, k: [{ h: [82, 116], t: 0, a: [100, 14], b: [100, 44], f: [100, 168], g: [100, 172], e: 1 }, { h: [84, 88], t: 0, a: [100, 14], b: [100, -8], f: [100, 148], g: [100, 152], e: 1 }, { h: [82, 74], t: 0, a: [100, -4], b: [100, -14], f: [100, 146], g: [100, 150], e: 1 }] },
  muscleup: { p: [{ k: 'rail', x: 98, y: 46 }], s: 0.8, k: [low({}), low({ h: [76, 100], t: 4, f: [84, 174], g: [80, 172] }), low({ h: [80, 70], t: 34, e: 1, f: [70, 152], g: [66, 150] }), low({ h: [92, 46], t: 6, e: 1, f: [80, 128], fa: 40, fa2: 40, g: [78, 126] })] },
  muscleupRing: { p: [{ k: 'cable', x: 98, y: -30 }, { k: 'plate', r: 5 }], s: 0.8, k: [low({}), low({ h: [76, 100], t: 4, f: [84, 174], g: [80, 172] }), low({ h: [80, 70], t: 34, e: 1, f: [70, 152], g: [66, 150] }), low({ h: [92, 46], t: 6, e: 1, f: [80, 128], fa: 40, fa2: 40, g: [78, 126] })] },
  activeHang: { p: [rail], s: 1.4, k: [hang([92, 104]), hang([90, 95], { t: -5 })] },
  flexHang: { p: [rail], s: 2, k: still(hang([86, 64], { t: -6, e: 1 })) },
  frontLeverTuck: { p: [rail2], s: 2, k: still(lev([112, 62])) }, frontLeverAdv: { p: [rail2], s: 2, k: still(lev([142, 14], { fa: 0, fa2: 0 })) },
  frontLeverOne: { p: [rail2], s: 2, k: still(lev([186, 46], { g: [112, 62] })) }, frontLever: { p: [rail2], s: 2, k: still(lev([186, 46])) },
  frontLeverRaise: { p: [rail2], s: 1.3, k: [{ h: [72, 104], t: 0, a: [78, -2], f: [66, 186], g: [66, 186], fa: 50, fa2: 50, e: -1 }, lev([186, 46], { e: -1 })] },
  frontLeverRow: { p: [rail2], k: [lev([112, 62], { e: 1 }), lev([116, 40], { h: [104, 24], e: 1 })] },
  backLeverTuck: { p: [{ k: 'rail', x: 118, y: -2 }], s: 2, k: still({ h: [94, 47], t: 90, a: [118, -2], f: [98, 74], g: [98, 74], n: -1, fa: 60, fa2: 60 }) },
  backLever: { p: [{ k: 'rail', x: 118, y: -2 }], s: 2, k: still({ h: [94, 47], t: 90, a: [118, -2], f: [10, 46], g: [10, 46], fa: 160, fa2: 160 }) },
  skinCat: { p: [rail], s: 1.4, k: [hang([92, 103]), { h: [106, 4], t: -171, a: [98, -2], f: [98, 42], g: [98, 42], n: -1, e: -1 }, { h: [58, 74], t: -304, a: [98, -2], f: [50, 122], g: [50, 122], n: -1, e: 1 }] },
  humanFlag: { v: 'front', p: [{ k: 'line', pts: [[36, -30], [36, 180]] }], s: 2, k: still({ h: [112, 90], t: -90, a: [36, 32], b: [36, 146], f: [206, 82], g: [188, 100], e: 1, e2: 1 }) },
  humanFlagTuck: { v: 'front', p: [{ k: 'line', pts: [[36, -30], [36, 180]] }], s: 2, k: still({ h: [122, 90], t: -90, a: [40, 32], b: [40, 148], f: [136, 116], g: [138, 126], e: 1, e2: 1 }) },
  invertedRowBent: { p: [{ k: 'rail', x: 70, y: 84 }], k: [{ h: [110, 146], t: -76, a: [70, 84], f: [150, F], e: 1 }, { h: [106, 124], t: -66, a: [70, 84], f: [150, F], e: 1 }] },
  invertedRowFeet: { p: [{ k: 'rail', x: 70, y: 84 }, { k: 'box', x: 164, y: 142, w: 38, h: 38 }], k: [{ h: [106, 142], t: -88, a: [70, 84], f: [184, 136], e: 1, fa: -60 }, { h: [104, 118], t: -78, a: [70, 84], f: [184, 136], e: 1, fa: -60 }] },
  ringRow: { p: [{ k: 'cable', x: 104, y: -28 }, { k: 'plate', r: 5 }], k: [leanB(48, [86, 72], { e: 1 }), leanB(34, [92, 72], { e: 1 })] },
  // Pulldowns
  pulldownHalf: { p: [{ k: 'cable', x: 122, y: -20 }], k: [half([106, 26], { e: 1 }), half([108, 80], { e: 1, t: -2 })] },
  pulldownBehind: { p: [seat, { k: 'cable', x: 92, y: -20 }, handles], k: [sit([92, 26], { e: 1, t: 4 }), sit([78, 62], { e: 1, t: 10 })] },
  pulldownCross: { v: 'front', p: [seatF, { k: 'cable', x: 180, y: -24 }], k: [sitF([148, 22]), sitF([134, 82])] },
  pulldownKneelBand: { p: [{ k: 'band', x: 110, y: -26 }], k: [four({ t: 0, a: [96, 24], e: 1 }), four({ t: -6, a: [92, 74], e: 1 })] },
  pulloverMachine: { p: [seat, backRest, handles], k: [sit([72, 28], { e: 1 }), sit([122, 108], { e: 1 })] },
  // Rows
  pendlay: { p: [{ k: 'bar', r: 20 }], k: [{ h: [70, 102], t: 84, a: [122, 156], f: [94, F], g: [98, F] }, { h: [70, 102], t: 84, a: [108, 112], f: [94, F], g: [98, F] }] },
  tbarRow: { p: [{ k: 'lever', x: 8, y: 178 }, { k: 'bar', r: 13 }], k: [hinge([120, 138], { t: 58 }), hinge([106, 108], { t: 58 })] },
  landmineRow: { p: [{ k: 'lever', x: 196, y: 178 }, { k: 'bar', r: 12 }], k: [hinge([120, 142], { f: [68, F], g: [120, F], b: [114, 126], e2: 1 }), hinge([104, 104], { f: [68, F], g: [120, F], b: [114, 126], e2: 1 })] },
  splitRow: { p: [{ k: 'db' }], k: [hinge([120, 142], { f: [68, F], g: [120, F], b: [114, 126], e2: 1 }), hinge([104, 104], { f: [68, F], g: [120, F], b: [114, 126], e2: 1 })] },
  gorillaRow: { p: [{ k: 'kb' }, { k: 'box', x: 122, y: 164, w: 14, h: 14 }], loop: true, k: [hinge([120, 158], { t: 78, h: [72, 112] }), hinge([104, 112], { t: 78, h: [72, 112], b: [126, 158] }), hinge([120, 158], { t: 78, h: [72, 112], b: [126, 158] }), hinge([120, 158], { t: 78, h: [72, 112], b: [104, 112] })] },
  renegade: { p: [{ k: 'db' }], k: [push([99, 137], 68, [150, 168], { b: [150, 168] }), push([99, 137], 68, [122, 132], { b: [150, 168], e: 1 })] },
  sealRow: { p: [{ k: 'bench', x: 100, y: 122, w: 120 }, { k: 'db' }], k: [{ h: [84, 108], t: 90, a: [136, 163], f: [4, 110], g: [4, 110], fa: 120, fa2: 120, hd: -6 }, { h: [84, 108], t: 90, a: [118, 118], f: [4, 110], g: [4, 110], fa: 120, fa2: 120, hd: -6 }] },
  standRow: { p: [{ k: 'cable', x: 196, y: 80 }], k: [stand({ h: [90, 95], t: 4, a: [146, 66], f: [82, F], g: [110, F] }), stand({ h: [88, 95], t: -4, a: [104, 82], f: [82, F], g: [110, F] })] },
  halfRow: { p: [{ k: 'cable', x: 196, y: 104 }], k: [half([148, 98]), half([106, 108], { t: 0 })] },
  highRow: { p: [seat, { k: 'cable', x: 188, y: -14 }, handles], k: [sit([130, 50], { t: 4 }), sit([98, 90], { t: -10 })] },
  machineRow: { p: [seat, { k: 'line', pts: [[106, 84], [106, 130]] }, handles], k: [sit([138, 92], { t: 4 }), sit([98, 102], { t: 2 })] },
  machineHighRow: { p: [seat, { k: 'line', pts: [[106, 84], [106, 130]] }, handles], k: [sit([124, 40], { t: 4 }), sit([98, 88], { t: 0 })] },
  bandRow: { p: [{ k: 'band', x: 172, y: 168 }], k: [flat([134, 138], { t: 6 }), flat([94, 144], { t: -6 })] },
  // Curls
  curlWall: { p: [{ k: 'wall', x: 82 }, { k: 'bar' }], k: M.curl!.k },
  curlDrag: { p: [{ k: 'bar' }], k: [stand({ a: [106, 93], e: 1 }), stand({ a: [110, 60], e: 1 })] },
  curlLying: { p: [{ k: 'cable', x: 194, y: 168 }], k: [floor({ a: [106, 158], f: [146, F], el: [80, 164] }), floor({ a: [66, 142], f: [146, F], el: [80, 164] })] },
  curlHigh: { v: 'front', p: [{ k: 'cable', x: 192, y: 34 }], k: [front([172, 40], { el: [145, 40] }), front([128, 22], { el: [145, 40] })] },
  curlBayesian: { p: [{ k: 'cable', x: 6, y: 172 }], k: [stand({ a: [76, 90], b: [104, 85], f: [108, F], g: [84, F] }), stand({ a: [106, 48], b: [104, 85], f: [108, F], g: [84, F] })] },
  ringCurl: { p: [{ k: 'cable', x: 104, y: -28 }, { k: 'plate', r: 5 }], k: [leanB(46, [90, 74]), leanB(34, [94, 50], { e: 1 })] },
  spiderCurl: { p: [M.supportedRow!.p![0]!, { k: 'db' }], k: [{ h: [78, 118], t: 50, a: [120, 141], el: [118, 114], f: [52, F], fa: 40 }, { h: [78, 118], t: 50, a: [138, 96], el: [118, 114], f: [52, F], fa: 40 }] },
  wristBehind: { p: [{ k: 'bar', r: 11 }], s: 0.8, k: [stand({ a: [84, 95] }), stand({ a: [80, 90] })] },
  wristStand: { p: [{ k: 'db' }], s: 0.8, k: [stand({ a: [98, 96], b: [92, 94] }), stand({ a: [104, 92], b: [92, 94] })] },
  wristRoller: { p: [{ k: 'band', x: 150, y: 128 }, { k: 'box', x: 142, y: 128, w: 16, h: 12 }, handles], s: 0.7, k: [stand({ a: [150, 42] }), stand({ a: [150, 47] })] },
  gripHold: { p: [{ k: 'db' }], s: 2, k: still(stand({ a: [100, 95] })) },
  gripper: { s: 0.6, k: [stand({ a: [120, 62], b: [92, 93] }), stand({ a: [118, 60], b: [92, 93] })] },
  // Triceps
  tricepsCross: { v: 'front', p: [{ k: 'cable', x: 24, y: -20, both: true }], k: [front([92, 58], { e: -1 }), front([134, 94], { e: -1 })] },
  machineTriceps: { p: [seat, { k: 'line', pts: [[106, 104], [134, 104]] }, handles], k: [sit([112, 66], { t: 4, el: [114, 96] }), sit([140, 104], { t: 4, el: [114, 96] })] },
  overheadCable: { p: [{ k: 'cable', x: 6, y: 34 }], k: [stand({ h: [86, 94], t: 22, a: [94, 24], el: [122, 26], f: [70, F], g: [112, F] }), stand({ h: [86, 94], t: 22, a: [148, 18], el: [122, 26], f: [70, F], g: [112, F] })] },
  skullIncline: { p: [...incBench, { k: 'bar', r: 6 }], k: [inc([76, 38]), inc([42, 62])] },
  skullDecline: { p: [{ k: 'bench', x: 84, y: 128, w: 84, a: -14 }, { k: 'bar', r: 6 }], k: [decl([62, 70]), decl([32, 106])] },
  skullFloor: { p: [{ k: 'bar', r: 6 }], k: [floor({ h: [104, 168], a: [52, 114], e: 1 }), floor({ h: [104, 168], a: [26, 146], e: 1 })] },
  tatePress: { v: 'front', top: true, p: [benchTop, { k: 'db' }], k: [above([128, 44], { el: [136, 46] }), above([110, 54], { el: [146, 48] })] },
  jmPress: { p: [flatBench, { k: 'bar' }], k: [lie([58, 68]), lie([44, 96])] },
  bodySkull: { p: [{ k: 'rail', x: 152, y: 124 }], k: [push([88, 116], 48, [152, 124], { f: [26, 172], g: [26, 172], fa: 60, fa2: 60, e: -1 }), push([98, 128], 62, [152, 124], { f: [26, 172], g: [26, 172], fa: 60, fa2: 60, e: -1 })] },
  ringSkull: { p: [{ k: 'cable', x: 152, y: -26 }, { k: 'plate', r: 5 }], k: [push([88, 116], 48, [152, 124], { f: [26, 172], g: [26, 172], fa: 60, fa2: 60, e: -1 }), push([98, 128], 62, [152, 124], { f: [26, 172], g: [26, 172], fa: 60, fa2: 60, e: -1 })] },
  // Neck
  neckFlex: { s: 1, k: [floor({ a: [104, 172], hd: -4 }), floor({ a: [104, 172], hd: 44 })] },
  neckExt: { s: 1, k: [{ h: [92, 168], t: 88, a: [132, 174], f: [10, 172], fa: 90, e: 1, hd: 28 }, { h: [92, 168], t: 88, a: [132, 174], f: [10, 172], fa: 90, e: 1, hd: -24 }] },
  neckHarness: { p: [seat, { k: 'plate', at: 'chest', r: 8 }], s: 1, k: [sit([112, 128], { t: 30, hd: 46 }), sit([112, 128], { t: 30, hd: -16 })] },
  neckSide: { s: 1, k: [{ h: [106, 166], t: -84, e: -1, a: [106, 170], f: [188, 170], g: [188, 174], hd: -18 }, { h: [106, 166], t: -84, e: -1, a: [106, 170], f: [188, 170], g: [188, 174], hd: 26 }] },
  neckIso: { s: 1.6, k: [stand({ a: [110, 16] }), stand({ a: [111, 17], hd: 5 })] },
}
