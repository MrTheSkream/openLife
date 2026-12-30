import { F, MOVES, floor, four, front, hinge, legs, seat, sit, splitDown, splitUp, stand } from './moves.ts'
import { seatF, sitF } from './moves-push.ts'
import type { Move, P, Pose, Prop } from './types.ts'

const M = MOVES as Record<string, Move>, r = Math.PI / 180
const sh = (p: Pose): P => [p.h[0] + 52 * Math.sin(p.t * r), p.h[1] - 52 * Math.cos(p.t * r)]
/** The same legs, with the hands somewhere else. */
type Hold = 'front' | 'chest' | 'over' | 'side' | 'head' | 'crook' | 'out' | 'back'
export const hold = (k: Pose[], how: Hold): Pose[] => k.map(p => {
  const [x, y] = sh(p), at: Record<Hold, P> = { front: [x + 7, y - 1], chest: [x + 15, y + 17], over: [x + 2, y - 54], side: [x + 3, y + 55], head: [x - 8, y - 18], crook: [x + 16, y + 18], out: [x + 52, y + 4], back: [x + 7, y + 4] }
  return { ...p, a: at[how], e: 1, ...(how === 'front' ? { el: [x + 25, y + 9] as P } : how === 'crook' ? { el: [x + 6, y + 28] as P } : {}) }
})
const box = (x: number, y: number, w = 38): Prop => ({ k: 'box', x, y, w, h: 180 - y })
const SQ: Pose[] = [stand({ ...legs }), { h: [70, 138], t: 32, a: [146, 92], ...legs }], UPR: Pose[] = [stand({ ...legs }), { h: [74, 140], t: 18, a: [0, 0], ...legs }], SIT: Pose[] = [stand({ ...legs }), { h: [62, 134], t: 34, a: [0, 0], ...legs }]
const LUNGE = M.lunge!.k, REV: Pose[] = [stand({ h: [108, 92], f: [112, F], g: [106, F] }), { h: [80, 131], t: 8, a: [0, 0], f: [112, F], g: [44, 170], fa2: 55 }], SPLIT = [splitUp, splitDown], BULG = M.bulgarian!.k
const WALK: Pose[] = [stand({ h: [96, 92], f: [96, F], g: [92, F] }), { h: [96, 130], t: 4, a: [0, 0], f: [132, F], g: [60, 170], fa2: 55 }, stand({ h: [96, 92], f: [92, F], g: [96, F] }), { h: [96, 130], t: 4, a: [0, 0], f: [60, 170], g: [132, F], fa: 55, fa2: 0 }]
const wide = (y: number, a: P, o: Partial<Pose> = {}): Pose => ({ h: [100, y], t: 0, a, f: [142, F], e: -1, ...o })
const still = (p: Pose, dy = 1): Pose[] => [p, { ...p, h: [p.h[0], p.h[1] + dy] }]
const lyingSide = (o: Partial<Pose>): Pose => ({ h: [106, 166], t: -84, e: -1, a: [106, 170], f: [188, 170], g: [188, 174], fa: 20, ...o })
const kb: Prop = { k: 'kb' }, bar15: Prop = { k: 'bar', r: 15 }, kneeBar = (p: Pose[]): Move => ({ p: [{ k: 'bar', at: 'elbow', r: 14 }], k: hold(p, 'crook') })

export const LEGS: Record<string, Move> = {
  // Squats
  lowBarSquat: { p: [{ k: 'bar', at: 'back', r: 15 }], k: hold([stand({ ...legs, t: 6 }), { h: [60, 134], t: 46, a: [0, 0], ...legs }], 'back') },
  jumpSquatBar: { p: [{ k: 'bar', at: 'back', r: 14 }], s: 0.55, k: hold([{ h: [74, 126], t: 28, a: [0, 0], ...legs }, { h: [96, 76], t: 0, a: [0, 0], f: [96, 158], fa: 40 }], 'back') },
  boxSquat: { p: [box(34, 148), { k: 'bar', at: 'back', r: 15 }], k: hold(SIT, 'back') }, frontBoxSquat: { p: [box(38, 150), bar15], k: hold([SIT[0]!, { h: [64, 136], t: 20, a: [0, 0], ...legs }], 'front') },
  gobletBoxSquat: { p: [box(36, 148), kb], k: hold([SIT[0]!, { h: [64, 134], t: 24, a: [0, 0], ...legs }], 'chest') }, boxAirSquat: { p: [box(34, 148)], k: hold(SIT, 'out') },
  zercherSquat: kneeBar(UPR), overheadSquat: { p: [bar15], k: hold([SQ[0]!, { h: [72, 140], t: 22, a: [0, 0], ...legs }], 'over') },
  hackSquatBar: { p: [{ k: 'bar', r: 14 }], k: [{ h: [76, 134], t: 24, a: [78, 140], ...legs, e: 1 }, stand({ ...legs, a: [84, 95], e: 1 })] },
  landmineSquat: { p: [{ k: 'lever', x: 194, y: 178 }, { k: 'bar', r: 9 }], k: hold(UPR, 'chest') },
  sumoSquat: { v: 'front', p: [kb], k: [wide(98, [103, 104], { b: [97, 104] }), wide(134, [103, 140], { b: [97, 140] })] },
  suitcaseSquat: { p: [{ k: 'db' }], k: hold([SQ[0]!, { h: [70, 138], t: 28, a: [0, 0], ...legs }], 'side') }, rackSquat: { p: [{ k: 'db' }], k: hold(UPR, 'front') },
  bearSquat: { p: [{ k: 'plate', r: 17 }], k: hold(UPR, 'chest') }, plateSquat: { p: [{ k: 'plate', r: 12 }], k: hold(UPR, 'out') },
  beltSquat: { p: [{ k: 'band', x: 98, y: 178, to: 'hips' }, { k: 'line', pts: [[140, 86], [140, 180]] }], k: [stand({ ...legs, a: [138, 88] }), { h: [72, 136], t: 16, a: [138, 96], ...legs }] },
  jumpSquatDb: { p: [{ k: 'db' }], s: 0.55, k: hold([{ h: [74, 126], t: 28, a: [0, 0], ...legs }, { h: [96, 76], t: 0, a: [0, 0], f: [96, 158], fa: 40 }], 'side') },
  prisonerSquat: { k: hold(SQ, 'head') }, wallBallSquat: { p: [{ k: 'wall', x: 34 }, { k: 'ball', at: 'back', r: 17 }], k: [stand({ h: [88, 94], f: [112, F], g: [108, F] }), { h: [88, 134], t: 0, a: [92, 136], f: [112, F], g: [108, F] } as Pose].map(p => ({ ...p, a: [p.h[0] + 8, p.h[1] - 2] as P })) },
  trxSquat: { p: [{ k: 'cable', x: 176, y: -24 }], k: [stand({ ...legs, a: [144, 52] }), { h: [66, 142], t: 20, a: [132, 72], ...legs }] },
  bandSquat: { p: [{ k: 'band', x: 96, y: 176 }], k: hold(SQ, 'back') }, bandFrontSquat: { p: [{ k: 'band', x: 100, y: 176 }], k: hold(UPR, 'front') },
  frontSquat: M.frontSquat!, airSquat: M.airSquat!, jumpSquat: { ...M.jumpSquat!, low: true },
  pistol: { k: [stand({ f: [92, F], g: [126, 160], a: [140, 60], fa2: -30 }), { h: [68, 142], t: 38, a: [150, 110], f: [92, F], g: [152, 152], fa2: -50 }] },
  pistolAssist: { p: [{ k: 'cable', x: 176, y: -24 }], k: [stand({ f: [92, F], g: [126, 160], a: [144, 52], fa2: -30 }), { h: [64, 142], t: 22, a: [130, 74], f: [92, F], g: [148, 152], fa2: -50 }] },
  pistolBox: { p: [box(32, 148)], k: [stand({ f: [92, F], g: [126, 160], a: [140, 60], fa2: -30 }), { h: [62, 134], t: 34, a: [140, 104], f: [92, F], g: [146, 152], fa2: -50 }] },
  pistolStep: { p: [box(62, 146, 46)], k: [stand({ h: [92, 58], f: [88, 142], g: [116, 136], a: [140, 30], fa2: -20 }), { h: [64, 106], t: 36, a: [146, 76], f: [88, 142], g: [118, 166], fa2: 10 }] },
  shrimp: { k: [stand({ f: [96, F], g: [62, 140], fa2: 120, a: [140, 60] }), { h: [72, 134], t: 40, a: [150, 100], f: [98, F], g: [36, 166], fa2: 100 }] },
  dragonSquat: { k: [stand({ f: [92, F], g: [70, 160], a: [140, 60], fa2: 60 }), { h: [66, 144], t: 40, a: [150, 108], f: [92, F], g: [138, 170], fa2: 0 }] },
  cossack: { v: 'front', k: [{ h: [100, 104], t: 0, a: [108, 74], f: [152, F], g: [48, F], e: -1 }, { h: [138, 138], t: 6, a: [150, 104], b: [130, 104], f: [152, F], g: [48, F], e: -1 }] },
  sissy: { k: [stand({ h: [92, 86], f: [88, 170], fa: 40, a: [96, 86] }), { h: [84, 116], t: -34, a: [70, 118], f: [84, 166], fa: 55 }] },
  sissyHold: { p: [{ k: 'line', pts: [[36, 20], [36, 180]] }], k: [stand({ h: [92, 86], f: [88, 170], fa: 40, a: [92, 90], b: [40, 60], e2: 1 }), { h: [84, 116], t: -34, a: [70, 118], b: [38, 64], f: [84, 166], fa: 55 }] },
  reverseNordic: { k: [four({ t: 0, a: [86, 84] }), four({ h: [56, 140], t: -34, a: [44, 126], e: 1 })] },
  spanishSquat: { p: [{ k: 'band', x: 190, y: 138, to: 'knee' }, { k: 'line', pts: [[190, 90], [190, 180]] }], k: [stand({ h: [100, 92], f: [108, F], g: [104, F], a: [148, 50] }), { h: [66, 134], t: 6, a: [122, 88], f: [106, F], g: [102, F] }] },
  squatHold: { s: 2, k: still({ h: [66, 134], t: 30, a: [144, 92], ...legs }) }, horseStance: { v: 'front', s: 2, k: still({ h: [100, 134], t: 0, a: [110, 100], f: [150, F], e: -1 }) },
  hackSquatRev: { p: [{ k: 'line', pts: [[150, 30], [116, 176]] }], k: [{ h: [94, 92], t: 14, a: [124, 58], f: [84, F] }, { h: [66, 134], t: 24, a: [112, 100], f: [84, F] }] },
  legPressH: { p: [{ k: 'line', pts: [[50, 80], [64, 142], [96, 142]] }, { k: 'pad', on: 'foot' }], k: [{ h: [74, 132], t: -14, a: [80, 132], f: [156, 122], fa: -80 }, { h: [74, 132], t: -14, a: [80, 132], f: [118, 126], fa: -80 }] },
  legPressV: { p: [{ k: 'bench', x: 78, y: 176, w: 100 }], k: [floor({ h: [104, 164], a: [104, 160], f: [108, 80], g: [108, 80], fa: 0, fa2: 0 }), floor({ h: [104, 164], a: [104, 160], f: [112, 110], g: [112, 110], fa: 0, fa2: 0 })] },
  legExtStand: { p: [{ k: 'cable', x: 6, y: 172, to: 'foot' }], k: [stand({ f: [106, 150], g: [92, F], a: [92, 90], fa: 40 }), stand({ f: [164, 116], g: [92, F], a: [92, 90], fa: -30 })] },
  standingLegCurl: { p: [{ k: 'pad', on: 'calf' }, { k: 'line', pts: [[132, 70], [132, 180]] }], k: [stand({ t: 10, f: [98, 174], g: [96, F], a: [130, 78] }), stand({ t: 10, f: [54, 134], g: [96, F], a: [130, 78], fa: 110 })] },
  // Hamstrings on the floor
  ballLegCurl: { p: [{ k: 'ball', at: 'foot', r: 18 }], k: [floor({ h: [100, 150], t: -112, a: [104, 174], f: [182, 142], g: [182, 142], fa: -60, fa2: -60 }), floor({ h: [100, 142], t: -120, a: [104, 174], f: [140, 142], g: [140, 142] })] },
  sliderLegCurl: { p: [{ k: 'line', pts: [[122, 179], [194, 179]] }], k: [floor({ h: [100, 158], t: -104, a: [104, 174], f: [182, 172], g: [182, 172], fa: -60, fa2: -60 }), floor({ h: [98, 146], t: -114, a: [104, 174], f: [136, 174], g: [136, 174] })] },
  hamWalkout: { s: 0.9, k: [floor({ h: [98, 146], t: -114, a: [104, 174], f: [136, 174], g: [136, 174] }), floor({ h: [99, 150], t: -110, a: [104, 174], f: [160, 174], g: [138, 174] }), floor({ h: [100, 157], t: -104, a: [104, 174], f: [178, 174], g: [176, 174], fa: -40, fa2: -40 })] },
  razorCurl: { k: [four({ h: [62, 134], t: 40, a: [118, 116], e: 1 }), four({ h: [114, 142], t: 68, a: [168, 140] })] },
  ghr: { p: [{ k: 'pad', on: 'thigh' }, { k: 'line', pts: [[92, 116], [92, 180]] }, { k: 'line', pts: [[42, 74], [42, 180]] }], k: [{ h: [126, 100], t: 88, a: [158, 116], f: [42, 92], n: 1, fa: 90 }, { h: [90, 60], t: 12, a: [116, 40], f: [42, 92], n: 1, fa: 90 }] },
  // Lunges
  lunge: { ...M.lunge!, onBack: true }, lungeFront: { p: [bar15], k: hold(LUNGE, 'front') }, lungeGoblet: { p: [kb], k: hold(LUNGE, 'chest') }, lungeOverhead: { p: [{ k: 'db' }], k: hold(LUNGE, 'over') }, lungeZercher: kneeBar(LUNGE),
  lungeReverse: { p: [{ k: 'db' }], onBack: true, k: hold(REV, 'side') }, lungeReverseFront: { p: [bar15], k: hold(REV, 'front') },
  lungeKnee: { p: [{ k: 'db' }], k: [hold(REV, 'side')[1]!, { ...stand({ h: [108, 92], f: [112, F], g: [138, 136] }), a: [112, 91] }] },
  lungeWalk: { p: [{ k: 'db' }], onBack: true, loop: true, s: 0.8, k: hold(WALK, 'side') }, lungeWalkOver: { p: [{ k: 'plate', r: 11 }], loop: true, s: 0.8, k: hold(WALK, 'over') },
  curtsy: { v: 'front', p: [{ k: 'db', one: true }], k: [front([122, 95], { g: [88, F] }), { h: [98, 124], t: 4, a: [124, 128], b: [82, 126], f: [116, F], g: [146, 170], e: -1 }] },
  lungePendulum: { p: [{ k: 'db' }], s: 0.9, k: hold([{ h: [104, 131], t: 4, a: [0, 0], f: [138, F], g: [72, 170], fa2: 55 }, stand({ h: [92, 91], f: [98, 158], g: [90, F] }), { h: [58, 131], t: 8, a: [0, 0], f: [24, 170], g: [90, F], fa: 55 }], 'side') },
  lungeJump: { s: 0.5, k: [splitDown, { h: [92, 80], t: 2, a: [104, 60], b: [84, 70], f: [112, 160], g: [72, 158], fa: 20, fa2: 40 }, { h: [92, 132], t: 4, a: [96, 132], f: [58, 170], g: [126, F], fa: 55 }] },
  splitSquat: { p: [{ k: 'db' }], onBack: true, k: hold(SPLIT, 'side') }, splitGoblet: { p: [kb], k: hold(SPLIT, 'chest') }, splitHold: { s: 2, k: still(splitDown) },
  splitFrontUp: { p: [{ k: 'box', x: 112, y: 164, w: 36, h: 16 }, { k: 'db' }], k: hold([{ ...splitUp, h: [92, 92], f: [126, 160] }, { ...splitDown, h: [90, 128], f: [126, 160] }], 'side') },
  splitAtg: { p: [{ k: 'db' }], k: hold([splitUp, { ...splitDown, h: [104, 142], f: [114, F], g: [44, 172] }], 'side') },
  bulgarian: { ...M.bulgarian!, onBack: true }, bulgarianGoblet: { p: [M.bulgarian!.p![0]!, kb], k: hold(BULG, 'chest') },
  sideLunge: { ...M.sideLunge!, onBack: true },
  // Steps
  stepUp: { ...M.stepUp!, onBack: true, p: [...M.stepUp!.p!, { k: 'db' }], k: hold(M.stepUp!.k, 'side') },
  stepUpHigh: { p: [box(104, 132, 56), { k: 'db' }], k: hold([{ h: [80, 98], t: 14, a: [0, 0], f: [124, 128], g: [74, F] }, { h: [120, 46], t: 2, a: [0, 0], f: [124, 128], g: [114, 128] }], 'side') },
  stepUpLateral: { v: 'front', p: [box(108, 148, 60), { k: 'db' }], k: [{ h: [100, 96], t: 6, a: [130, 100], b: [82, 98], f: [128, 143], g: [82, F], e: -1 }, { h: [126, 62], t: 0, a: [148, 66], b: [104, 66], f: [132, 143], g: [118, 143], e: -1 }] },
  stepUpKnee: { p: M.stepUp!.p!, k: [M.stepUp!.k[0]!, { h: [120, 58], t: 2, a: [140, 30], b: [104, 48], f: [122, 140], g: [150, 104] }] },
  stepDown: { p: [box(62, 150, 44)], k: [{ h: [92, 62], t: 4, a: [96, 62], f: [88, 145], g: [112, 146], fa2: -10 }, { h: [78, 90], t: 24, a: [126, 78], f: [88, 145], g: [116, 172], fa2: -20 }] },
  // Deadlifts
  deadlift: { p: [{ k: 'bar', r: 20 }], k: M.deadlift!.k, stop: { h: [78, 108], t: 46, a: [106, 128], f: [98, F], g: [104, F] } },
  rackPull: { p: [{ k: 'bar', r: 20 }, { k: 'line', pts: [[108, 134], [150, 134]] }, { k: 'line', pts: [[150, 40], [150, 180]] }], k: [{ h: [72, 106], t: 46, a: [108, 126], f: [98, F], g: [104, F] }, M.deadlift!.k[1]!] },
  blockPull: { p: [{ k: 'box', x: 100, y: 164, w: 30, h: 16 }, { k: 'bar', r: 20 }], k: [{ h: [70, 116], t: 50, a: [110, 142], f: [92, F], g: [96, F] }, M.deadlift!.k[1]!] },
  stiffLeg: { p: [{ k: 'bar', r: 20 }], k: [{ h: [68, 98], t: 86, a: [116, 154], ...legs }, stand({ ...legs, a: [104, 94] })] },
  sumoDeadlift: { v: 'front', p: [{ k: 'bar' }], c: [100, 176], k: [wide(134, [110, 141]), wide(100, [110, 104])] },
  dbDeadlift: { ...M.dbDeadlift!, c: [186, 176] }, trapDeadlift: { p: [{ k: 'bar', r: 19 }], k: [{ h: [72, 128], t: 40, a: [104, 152], ...legs }, stand({ ...legs, a: [98, 95] })] },
  zercherDeadlift: { p: [{ k: 'bar', at: 'elbow', r: 19 }], k: [{ h: [64, 136], t: 62, a: [122, 132], el: [108, 140], ...legs }, { ...stand({ ...legs }), a: [112, 58], el: [102, 68] }] },
  dbRdl: { ...M.dbRdl!, c: [186, 176] }, singleRdl: { ...M.singleRdl!, c: [188, 176] }, stagRdl: { p: [{ k: 'db' }], k: [stand({ g: [74, 172], fa2: 45 }), hinge([110, 142], { h: [72, 99], t: 70, f: [96, F], g: [62, 172], fa2: 50 })] },
  jeffersonCurl: { p: [box(76, 146, 50), { k: 'bar', r: 9 }], s: 1.8, k: [stand({ h: [94, 57], f: [92, 141], g: [96, 141], a: [102, 60] }), stand({ h: [84, 58], t: 100, hd: 30, f: [92, 141], g: [96, 141], a: [122, 118] }), stand({ h: [82, 58], t: 146, hd: 16, f: [92, 141], g: [96, 141], a: [108, 154] })] },
  goodMorningSeated: { p: [seat, { k: 'bar', at: 'back', r: 13 }], k: hold([sit([0, 0], { t: 4 }), sit([0, 0], { t: 62 })], 'back') }, goodMorningZ: kneeBar([stand({ ...legs }), hinge([0, 0], { h: [70, 98], t: 64, ...legs })]), goodMorningBw: { k: hold(M.goodMorning!.k, 'head') },
  swingHigh: { p: [kb], s: 0.8, k: [M.swing!.k[0]!, stand({ ...legs, a: [150, 46] }), stand({ ...legs, a: [102, -14] })] },
  pullThrough: { p: [{ k: 'cable', x: 6, y: 168 }], k: [hinge([66, 128], { h: [76, 104], t: 70, f: [104, F], g: [108, F], el: [94, 108] }), stand({ h: [100, 91], f: [104, F], g: [108, F], a: [106, 94], el: [100, 68] })] },
  // Glutes
  hipThrustFeet: { p: [{ k: 'bench', x: 40, y: 128, w: 44 }, { k: 'bench', x: 164, y: 132, w: 44 }], k: [{ h: [102, 160], t: -48, a: [98, 150], f: [152, 126] }, { h: [106, 122], t: -86, a: [100, 126], f: [152, 126] }] },
  gluteBridge: { ...M.gluteBridge!, onHips: true },
  gluteBridgeOne: { k: [floor({ a: [106, 174], f: [138, F], g: [180, 134], fa2: -40 }), floor({ h: [98, 146], t: -114, a: [104, 174], f: [138, F], g: [176, 108], fa2: -40 })] },
  gluteBridgeFeet: { p: [box(132, 144, 50)], k: [floor({ a: [106, 174], f: [146, 139], g: [146, 139] }), floor({ h: [96, 138], t: -122, a: [104, 174], f: [146, 139], g: [146, 139] })] },
  gluteBridgeMarch: { loop: true, s: 0.8, k: [floor({ h: [98, 146], t: -114, a: [104, 174], f: [138, F], g: [138, F] }), floor({ h: [98, 146], t: -114, a: [104, 174], f: [128, 112], g: [138, F] }), floor({ h: [98, 146], t: -114, a: [104, 174], f: [138, F], g: [138, F] }), floor({ h: [98, 146], t: -114, a: [104, 174], f: [138, F], g: [128, 112] })] },
  gluteBridgeHold: { s: 2, k: still(floor({ h: [98, 146], t: -114, a: [104, 174], f: [138, F], g: [138, F] })) },
  kickStand: { p: [{ k: 'cable', x: 194, y: 172, to: 'foot' }, { k: 'line', pts: [[144, 70], [144, 180]] }], k: [stand({ t: 18, f: [100, 172], g: [92, F], a: [142, 78] }), stand({ t: 26, f: [34, 144], g: [92, F], a: [142, 80], fa: 60 })] },
  gluteKickStraight: { k: [four({ f: [2, 172] }), four({ f: [0, 106], fa: 100 })] }, fireHydrant: { k: [four(), four({ f: [52, 138], fa: 60, n: -1 })] },
  hipAbductionSeat: { v: 'front', p: [seatF], k: [sitF([112, 100], { f: [108, F] }), sitF([116, 100], { f: [142, F] })] },
  hipAbdStand: { v: 'front', k: [front([124, 90], { f: [108, 172], g: [90, F], b: [76, 90] }), front([124, 90], { f: [158, 154], g: [90, F], b: [76, 90] })] },
  hipAddStand: { v: 'front', k: [front([124, 90], { f: [152, 158], g: [92, F], b: [76, 90] }), front([124, 90], { f: [84, 166], g: [92, F], b: [76, 90] })] },
  ballSqueeze: { p: [{ k: 'ball', at: 'knee', r: 13 }], s: 1.4, k: still(floor({ f: [138, F], a: [106, 174] })) },
  monsterWalk: { p: [{ k: 'ring' }], loop: true, s: 0.6, k: [stand({ h: [90, 104], t: 14, a: [116, 80], f: [114, F], g: [70, 172], fa2: 20 }), stand({ h: [90, 102], t: 14, a: [116, 80], f: [92, F], g: [92, 164] }), stand({ h: [90, 104], t: 14, a: [116, 80], f: [70, 172], g: [114, F], fa: 20 }), stand({ h: [90, 102], t: 14, a: [116, 80], f: [92, 164], g: [92, F] })] },
  sideAdduction: { k: [lyingSide({ g: [134, 174], fa2: 0, n2: -1 }), lyingSide({ g: [134, 174], fa2: 0, n2: -1, f: [186, 146] })] },
  clamshell: { k: [lyingSide({ f: [166, 172], g: [166, 174], n: -1, n2: -1, fa: 0 }), lyingSide({ f: [146, 166], g: [166, 174], n: -1, n2: -1, fa: 0 })] },
  clamshellRev: { k: [lyingSide({ f: [140, 174], g: [140, 174], n: -1, n2: -1 }), lyingSide({ f: [158, 144], g: [140, 174], n: -1, n2: -1, fa: -20 })] },
  hipHike: { v: 'front', p: [box(100, 156, 40)], k: [{ h: [100, 72], t: 4, a: [136, 70], b: [74, 72], f: [112, 150], g: [88, 164], e: -1 }, { h: [100, 70], t: -3, a: [136, 70], b: [74, 72], f: [112, 150], g: [88, 146], e: -1 }] },
  hipAirplane: { s: 1.4, k: [{ h: [88, 97], t: 80, a: [134, 142], f: [96, F], g: [10, 82], fa2: 90, b: [144, 140] }, { h: [88, 97], t: 74, a: [122, 134], b: [140, 30], f: [96, F], g: [12, 78], fa2: 90, e2: 1 }] },
  copenhagen: { p: [{ k: 'box', x: -8, y: 136, w: 38, h: 44 }], s: 2, k: still({ h: [92, 146], t: 86, a: [168, 174], f: [14, 131], g: [22, 172], b: [96, 136], e: 1, e2: -1 }) },
  copenhagenShort: { p: [{ k: 'box', x: 18, y: 140, w: 38, h: 40 }], s: 2, k: still({ h: [92, 146], t: 86, a: [168, 174], f: [18, 134], g: [40, 172], b: [96, 136], e: 1, e2: -1 }) },
  hipFlexStand: { k: [stand({ f: [98, 172], g: [92, F], a: [92, 90] }), stand({ f: [130, 138], g: [92, F], a: [92, 90] })] },
  seatedLegLift: { k: [{ h: [80, 168], t: -6, a: [62, 172], f: [164, 172], g: [164, 174], fa: -70, fa2: -70, e: 1 }, { h: [80, 168], t: -6, a: [62, 172], f: [160, 138], g: [164, 174], fa: -80, fa2: -70, e: 1 }] },
  psoasMarch: { p: [{ k: 'band', x: 138, y: 126, to: 'foot' }], loop: true, s: 0.8, k: [floor({ a: [106, 174], f: [138, 126], g: [138, 126] }), floor({ a: [106, 174], f: [182, 148], g: [138, 126], fa: -40 }), floor({ a: [106, 174], f: [138, 126], g: [138, 126] }), floor({ a: [106, 174], f: [138, 126], g: [182, 148] })] },
  // Calves and shins
  calfRaise: { p: [], onBack: true, ...M.calfRaise!, k: M.calfRaise!.k }, calfStep: { p: [{ k: 'box', x: 98, y: 162, w: 32, h: 18 }], s: 0.9, k: [stand({ h: [94, 82], a: [98, 84], f: [92, 166], g: [92, 166], fa: -16, fa2: -16 }), stand({ h: [96, 66], a: [100, 66], f: [94, 149], g: [94, 149], fa: 42, fa2: 42 })] },
  calfMachine: { p: [{ k: 'pad', on: 'shoulder' }, { k: 'box', x: 98, y: 162, w: 32, h: 18 }], s: 0.9, k: [stand({ h: [94, 82], a: [106, 42], f: [92, 166], g: [92, 166], fa: -16, fa2: -16 }), stand({ h: [96, 66], a: [108, 26], f: [94, 149], g: [94, 149], fa: 42, fa2: 42 })] },
  calfOne: { s: 0.8, k: [stand({ g: [66, 148], fa2: 70 }), stand({ h: [98, 83], a: [102, 82], f: [96, 166], g: [68, 140], fa: 42, fa2: 70 })] },
  calfOneStep: { p: [{ k: 'box', x: 98, y: 162, w: 32, h: 18 }], s: 0.9, k: [stand({ h: [94, 82], a: [98, 84], f: [92, 166], g: [64, 140], fa: -16, fa2: 70 }), stand({ h: [96, 66], a: [100, 66], f: [94, 149], g: [66, 124], fa: 42, fa2: 70 })] },
  calfDonkey: { p: [{ k: 'line', pts: [[142, 110], [142, 180]] }, { k: 'line', pts: [[128, 110], [156, 110]] }], s: 0.8, k: [stand({ h: [90, 92], t: 82, a: [142, 108], f: [92, F] }), stand({ h: [92, 84], t: 78, a: [142, 108], f: [92, 166], fa: 42 })] },
  calfBent: { s: 0.8, k: [stand({ h: [82, 104], t: 8, ...legs, a: [92, 104] }), stand({ h: [84, 95], t: 8, a: [94, 95], f: [92, 166], g: [100, 166], fa: 42, fa2: 42 })] },
  calfHold: { s: 2, k: still(stand({ h: [98, 83], a: [102, 82], f: [96, 166], fa: 42 })) },
  calfPress: { p: [M.legPress!.p![0]!, { k: 'pad', on: 'foot' }], s: 0.8, k: [{ h: [82, 152], t: -44, a: [84, 158], f: [142, 94], fa: -80 }, { h: [82, 152], t: -44, a: [84, 158], f: [146, 88], fa: -40 }] },
  tibialis: { p: [{ k: 'wall', x: 62 }], s: 0.8, k: [stand({ h: [80, 96], t: -2, a: [84, 96], f: [108, F] }), stand({ h: [80, 96], t: -2, a: [84, 96], f: [108, F], fa: -34 })] },
  tibialisSeat: { p: [seat, { k: 'db', at: 'foot' }], s: 0.8, k: [sit([104, 124]), sit([104, 124], { fa: -32, fa2: -32 })] },
  tibialisBand: { p: [{ k: 'band', x: 196, y: 150, to: 'foot' }], s: 0.8, k: [{ h: [70, 168], t: -4, a: [54, 172], f: [152, 166], g: [152, 172], fa: -50, fa2: -70, e: 1 }, { h: [70, 168], t: -4, a: [54, 172], f: [152, 166], g: [152, 172], fa: -100, fa2: -70, e: 1 }] },
  // Lower back
  backExtHold: { p: M.backExtension!.p!, s: 2, k: still(M.backExtension!.k[1]!) },
  ghdExt: { p: [{ k: 'box', x: 84, y: 110, w: 26, h: 10 }, { k: 'line', pts: [[96, 118], [96, 180]] }, { k: 'line', pts: [[14, 80], [14, 180]] }], k: [{ h: [98, 98], t: 164, a: [120, 126], f: [14, 98], fa: 90, e: 1 }, { h: [98, 98], t: 88, a: [136, 114], f: [14, 98], fa: 90, e: 1 }] },
  backExtMachine: { p: [seat, { k: 'pad', on: 'back' }], k: [sit([116, 100], { t: 44 }), sit([84, 104], { t: -18 })] },
  ballBackExt: { p: [{ k: 'wheelBig', x: 94, y: 154, r: 24 }], k: [{ h: [84, 122], t: 118, a: [140, 130], f: [12, 172], fa: 80, e: 1 }, { h: [84, 122], t: 70, a: [138, 86], f: [12, 172], fa: 80, e: 1 }] },
  reverseHyper: { p: [{ k: 'bench', x: 128, y: 114, w: 76 }], k: [{ h: [92, 100], t: 90, a: [150, 126], f: [100, 176], fa: 60, e: 1 }, { h: [92, 100], t: 90, a: [150, 126], f: [8, 98], fa: 110, e: 1 }] },
  supermanAlt: { loop: true, k: [{ h: [92, 170], t: 86, a: [199, 172], b: [199, 172], f: [10, 172], g: [10, 172], n: 1, fa: 90, e: -1 }, { h: [92, 170], t: 80, a: [186, 138], b: [199, 172], f: [10, 172], g: [14, 144], n: 1, fa: 90, e: -1 }, { h: [92, 170], t: 86, a: [199, 172], b: [199, 172], f: [10, 172], g: [10, 172], n: 1, fa: 90, e: -1 }, { h: [92, 170], t: 80, a: [199, 172], b: [186, 138], f: [14, 144], g: [10, 172], n: 1, fa: 90, e: -1 }] },
  supermanHold: { s: 2, k: still(M.superman!.k[1]!) },
  proneSwimmer: { v: 'front', top: true, s: 0.9, k: [{ h: [100, 98], t: 0, a: [116, -12], f: [106, 176], e: -1 }, { h: [100, 98], t: 0, a: [172, 42], f: [106, 176], e: -1 }, { h: [100, 98], t: 0, a: [122, 96], f: [106, 176], e: -1 }] },
  proneBackExt: { k: [{ h: [92, 170], t: 90, a: [156, 158], f: [10, 172], n: 1, fa: 90, e: 1 }, { h: [92, 170], t: 68, a: [152, 134], f: [10, 172], n: 1, fa: 90, e: 1 }] },
}
