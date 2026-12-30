// What the character holds, sits on or pulls. Classes: g solid (see: lets the muscles behind a plate show), gl light line on it, gt tube, gd dark line, gp padding, gc cable, gb band.
import { add, axes2, blob, circle, line, mid, poly, R, type Seg } from './shape.ts'
import type { P, Prop } from './types.ts'

type Joints = { hand: P, hand2: P, sh: P, hip: P, kn: P, an: P, an2: P, el: P, el2: P, kn2?: P, ux: number, uy: number, front?: boolean, apart?: boolean }
const rect = (c: P, w: number, h: number, deg = 0) => poly(axes2(c, deg), [-w, -h, w, -h, w, h, -w, h])
/** `held` goes under the fingers, `over` in front of everything. */
export function gear(list: readonly Prop[], back: Seg[], held: Seg[], over: Seg[], j: Joints) {
  const put = (l: Seg[], c: string, d: string, w?: number) => l.push(w ? { d, c, w } : { d, c }), tube = (l: Seg[], d: string, w = 3.6) => { put(l, 'gt', d, w); put(l, 'gl', d, 0.8) }
  const disc = (l: Seg[], c: P, r: number) => { put(l, r > 10 ? 'g see' : 'g', circle(c, r)); put(l, 'gl', r > 8 ? circle(c, r * 0.72) + circle(c, 3.4) : circle(c, r * 0.5)) }
  const middle = mid(j.hand, j.hand2, 0.5), off = (c: P, n: number, along = 0): P => [c[0] - j.uy * n + j.ux * along, c[1] + j.ux * n + j.uy * along]
  for (const p of list) switch (p.k) {
    case 'bar': {
      const at = p.at === 'elbow' ? add(j.el, 4, -4) : p.at === 'foot' ? j.an : p.at === 'knee' ? add(j.kn, 0, -13) : p.at === 'front' ? off(j.sh, 14, -2) : p.at === 'back' ? off(j.sh, -9, 2) : p.at === 'hips' ? off(j.hip, 14) : j.hand
      if (j.front) {
        const a = j.hand, b = j.hand2, g = Math.atan2(a[1] - b[1], a[0] - b[0]) / R, A = axes2(a, g), B = axes2(b, g), x = (f: (x: number, y: number) => P, s: number, i: number, h: number) => poly(f, [s * i, -h, s * (i + 3.4), -h, s * (i + 3.4), h, s * i, h])
        put(held, 'gt', line(A(p.r ? 26 : 38, 0), B(p.r ? -26 : -38, 0)), 2.8); put(held, 'gl', line(A(24, 0), B(-24, 0)), 0.7)
        if (!p.r) put(held, 'g', x(A, 1, 26, 13) + x(A, 1, 30.2, 11) + x(A, 1, 34.4, 5) + x(B, -1, 26, 13) + x(B, -1, 30.2, 11) + x(B, -1, 34.4, 5))
      } else disc(p.at === 'back' ? back : over, at, p.r ?? 13)
      break
    }
    case 'db': for (const h of p.at === 'mid' ? [middle] : p.at === 'foot' ? [add(j.an, 4, -6)] : p.at === 'hips' ? [off(j.hip, 13)] : p.far ? [j.hand2] : (j.front || p.pair) && !p.one ? [j.hand, j.hand2] : [j.hand]) {
      put(held, 'gt', line(add(h, -7, 0), add(h, 7, 0)), 2.8)
      put(held, 'g', [-1, 1].map(s => poly((x, y) => add(h, x * s, y), [5.6, -4.8, 7, -6, 9.6, -6, 9.6, 6, 7, 6, 5.6, 4.8]) + poly((x, y) => add(h, x * s, y), [10.2, -4.4, 12.4, -4.4, 12.4, 4.4, 10.2, 4.4])).join(''))
    } break
    case 'kb': for (const h of p.at === 'mid' ? [middle] : p.at === 'foot' ? [add(j.an, 8, 2)] : p.at === 'hips' ? [off(j.hip, 13, 9)] : (j.front && p.both || p.pair) && !p.one ? [j.hand, j.hand2] : [j.hand]) {
      const s = p.up ? -1 : 1, c = add(h, 0, 11 * s)
      put(held, 'gt', line(add(h, -4.6, 5 * s), add(h, -4, -0.4 * s), add(h, 4, -0.4 * s), add(h, 4.6, 5 * s)), 3); put(held, 'g', circle(c, 8.2)); put(held, 'gl', circle(add(c, 0, 1), 3.8))
    } break
    case 'plate': for (const h of p.at === 'shoulder' ? [add(j.sh, 0, -8)] : p.at === 'hips' ? [off(j.hip, 15)] : p.at === 'chest' ? [off(mid(j.sh, j.hip, 0.25), 16)] : p.at === 'mid' ? [middle] : j.front && p.both && !p.one ? [j.hand, j.hand2] : [j.hand]) disc(over, h, p.r ?? 9); break
    case 'ball': { const r = p.r ?? 18, c = p.at === 'foot' ? add(j.an, 0, r) : p.at === 'knee' ? j.kn : p.at === 'back' ? add(mid(j.sh, j.hip, 0.7), -r - 9, 0) : p.at === 'mid' ? middle : j.hand; ball(put, back, c, r); break }
    case 'ring': put(over, 'gb', j.front ? line(j.kn2 ?? j.kn, j.kn) : circle(j.kn, 8.4), 3.4); break
    case 'lever': tube(back, line([p.x, p.y], j.hand), p.r ?? 5); put(back, 'g', circle([p.x, p.y], 4.4)); break
    case 'pole': tube(held, line(add(j.hand, p.x, -10), [j.hand[0] - p.x * 1.4, p.y]), 3); break
    case 'club': case 'mace': case 'stick': if (p.at === 'back') { tube(over, line(off(j.hip, -13, -14), off(j.hip, -13, 86)), 3.4); break } for (const [h, e] of (j.front || p.pair) && !p.one ? [[j.hand, j.el], [j.hand2, j.el2]] as const : [[j.hand, j.el]] as const) {
      const g = Math.atan2(h[1] - e[1], h[0] - e[0]) + (p.deg ?? 0) * R, n = p.r ?? (p.k === 'club' ? 34 : 48), x = Math.cos(g), y = Math.sin(g), f = (a: number, b: number): P => add(h, x * a - y * b, y * a + x * b)
      tube(held, line(f(-8, 0), f(n, 0)), 3.2); if (p.k === 'club') put(held, 'g', poly(f, [n * 0.4, -2, n * 0.7, -4.8, n - 1, -4.8, n + 2, -3, n + 2, 3, n - 1, 4.8, n * 0.7, 4.8, n * 0.4, 2])); if (p.k === 'mace') disc(held, f(n, 0), 9)
    } break
    case 'bag': { const c = p.at === 'shoulder' ? add(j.sh, -4, -12) : p.at === 'mid' ? middle : j.hand, w = p.w ?? 11; put(over, 'gp', blob(axes2(c, 0), [-w - 8, -4, -w - 2, -9.6, w + 2, -9.6, w + 8, -4, w + 8, 4, w + 2, 9.6, -w - 2, 9.6, -w - 8, 4])); put(over, 'gl', line(add(c, -w, -8), add(c, -w, 8)) + line(add(c, w, -8), add(c, w, 8)) + line(add(c, -w * 0.4, -2), add(c, w * 0.4, -2)), 1.2); break }
    case 'dome': put(back, 'gp', p.up ? `M${p.x - 22} ${p.y - 12}h44a22 12 0 0 1 -44 0Z` : `M${p.x - 22} ${p.y}a22 14 0 0 1 44 0Z`); put(back, 'gt', line([p.x - 24, p.up ? p.y - 12 : p.y], [p.x + 24, p.up ? p.y - 12 : p.y]), 3); break
    case 'tray': for (const c of p.on === 'both' ? [j.an, j.an2] : [p.on === 'hip' ? j.hip : p.on === 'knee' ? j.kn : p.on === 'far' ? j.an2 : p.on === 'hands' ? j.hand : j.an]) { const w = (p.w ?? 20) / 2, x = c[0] + (p.dx ?? 0), y = p.y ?? c[1] + 6; tube(over, line([x - w, y], [x + w, y]), 4.6) } break
    case 'skip': { const x = j.hip[0], w = j.front ? 62 : 30; put(over, 'gc', `M${x - w} 84a${w} 98 0 1 0 ${2 * w} 0a${w} 98 0 1 0 ${-2 * w} 0`, 2); break }
    case 'wheel': disc(over, j.hand, 10); break
    case 'bench': {
      const g = (p.a ?? 0), f = axes2([p.x, p.y], g), w = p.w / 2
      if (!g) { const l = p.w * 0.32, y = Math.min(p.y + 40, 178); put(back, 'gt', line([p.x - l, p.y], [p.x - l, Math.max(y, 178)]) + line([p.x + l, p.y], [p.x + l, 178]) + line([p.x - l - 7, 178.6], [p.x - l + 7, 178.6]) + line([p.x + l - 7, 178.6], [p.x + l + 7, 178.6]), 3.4) }
      else if (p.y < 160) put(back, 'gt', line([p.x, p.y], [p.x, 178.6]) + line([p.x - 10, 178.6], [p.x + 10, 178.6]), 3.4)
      put(back, 'gp', poly(f, [-w, -1.6, 2 - w, -3, w - 2, -3, w, -1.6, w, 3, w - 2, 4, 2 - w, 4, -w, 3])); put(back, 'g', poly(f, [3 - w, 4, w - 3, 4, w - 3, 6, 3 - w, 6])); break
    }
    case 'box': put(back, 'g', `M${p.x + 1.5} ${p.y}h${p.w - 3}q1.5 0 1.5 1.5v${p.h - 1.5}h${-p.w}v${1.5 - p.h}q0 -1.5 1.5 -1.5Z`); put(back, 'gl', p.h > 14 && p.w > 14 ? `M${p.x + 4} ${p.y + 5}h${p.w - 8}M${p.x + p.w / 2 - 5} ${p.y + 11}h10` : `M${p.x + 3} ${p.y + 2.6}h${p.w - 6}`, 1.4); break
    case 'rail': tube(back, line([p.x - 34, p.y], [p.x + 34, p.y]), 3.4); disc(over, [p.x, p.y], 3.4); break
    case 'cable': case 'band': {
      const c = p.k === 'band' ? 'gb' : 'gc', w = p.k === 'band' ? 3 : 1.6
      if (j.front && p.k === 'band' && p.x === 100) { put(over, c, line(j.hand2, add(middle, 0, 5), j.hand), w); break }
      const e = p.to === 'foot' ? j.an : p.to === 'far' ? j.an2 : p.to === 'hand2' ? j.hand2 : p.to === 'shoulder' ? j.sh : p.to === 'hips' ? j.hip : p.to === 'knee' ? j.kn : j.hand, two = j.front && !p.one && !p.to && (p.both || p.x > 150 && !j.apart)
      put(back, c, line([p.x, p.y], e) + (two ? line([200 - p.x, p.y], j.hand2) : ''), w)
      if (p.k === 'cable') { put(back, 'g', circle([p.x, p.y], 5) + (two ? circle([200 - p.x, p.y], 5) : '')); put(back, 'gl', circle([p.x, p.y], 2.2) + (two ? circle([200 - p.x, p.y], 2.2) : '')) }
      break
    }
    case 'pad': {
      if (p.on === 'foot') { tube(over, line(add(j.an, -8, -26), add(j.an, 16, 18)), 5.4); break }
      const at = p.on === 'shin' ? add(mid(j.kn, j.an, 0.85), 6, -6) : p.on === 'calf' ? add(mid(j.kn, j.an, 0.85), -7, 6) : p.on === 'thigh' ? add(mid(j.hip, j.kn, 0.85), 0, -13) : p.on === 'shoulder' ? add(j.sh, -2, -13) : add(mid(j.sh, j.hip, 0.3), -14, 2), r = p.r ?? 6
      put(p.on === 'back' ? back : over, 'gp', circle(at, r)); put(p.on === 'back' ? back : over, 'g', circle(at, 1.8)); break
    }
    case 'wall': put(back, 'gt', line([p.x, 20], [p.x, 180]), 4); put(back, 'gd', [0, 1, 2, 3, 4, 5, 6, 7].map(i => line([p.x, 28 + i * 20], [p.x + (p.x < 100 ? -6 : 6), 36 + i * 20])).join(''), 1); break
    case 'line': tube(back, line(...p.pts), 3.8); break
    case 'wheelBig': ball(put, back, [p.x, p.y], p.r); break
  }
}
function ball(put: (l: Seg[], c: string, d: string, w?: number) => void, l: Seg[], c: P, r: number) { put(l, 'gs', circle(c, r)); if (r > 9) put(l, 'gd', `M${c[0] - r * 0.62} ${c[1] - r * 0.3}a${r * 0.7} ${r * 0.7} 0 0 1 ${r * 0.5} ${-r * 0.4}`, 1.4) }
