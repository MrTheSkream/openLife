import type { Phase, Reason } from './training.ts'
import { toShown, unitName, unitsOf, type Units } from './units.ts'

type Lang = 'fr' | 'en'
/** Why a target is what it is, in plain words. The app shows it, the MCP answers it. */
export function reasonText(r: Reason, lang: Lang = 'fr', u: Units = unitsOf(undefined)): string {
  const L = (fr: string, en: string) => lang === 'fr' ? fr : en, k = (n = 0) => `${toShown(u, 'kg', n).toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-GB', { maximumFractionDigits: 2 })} ${unitName(u, 'kg')}`
  const phase = r.phase ? ({
    5: L('séries de 5, la dernière à fond', 'sets of 5, the last to the limit'), 3: L('séries de 3, la dernière à fond', 'sets of 3, the last to the limit'), 1: L('5, 3 puis 1, la dernière à fond', '5, 3 then 1, the last to the limit'),
    acc: L('accumulation : du volume, poids modérés', 'accumulation: volume, moderate loads'), int: L('intensification : moins de reps, plus lourd', 'intensification: fewer reps, heavier'), light: L('semaine légère', 'lighter week'),
  } as Record<Phase, string>)[r.phase] : '', at = r.week ? L(`Semaine ${r.week} sur ${r.of}, ${phase}.`, `Week ${r.week} of ${r.of}, ${phase}.`) : ''
  switch (r.code) {
    case 'first': return L('Première fois : note ce que tu fais, la suite en découle', 'First time: log what you do, the next target follows from it')
    case 'firstAlone': return L('Première fois sans aide : trouve ton niveau', 'First time without help: find your level')
    case 'firstHelp': return L('Première fois avec aide : trouve la bonne aide', 'First time with help: find the right amount')
    case 'same': return L('Comme la dernière fois', 'Same as last time')
    case 'repeat': return L('Objectif manqué la dernière fois : on refait', 'Missed last time: repeat')
    case 'addLoad': return L(`Réussi la dernière fois : +${k(r.kg)}`, `Done last time: +${k(r.kg)}`)
    case 'lessHelp': return L(`Réussi : ${k(r.kg)} d’aide en moins`, `Done: ${k(r.kg)} less help`)
    case 'moreHelp': return L(`Bloqué depuis plusieurs séances : ${r.n} % d’aide en plus`, `Stuck for several sessions: ${r.n}% more help`)
    case 'tryAlone': return L('Plus besoin d’aide : essaie sans', 'No more help needed: try without')
    case 'lighterBand': return L('Haut de la fourchette atteint : prends moins d’aide, ou un élastique plus léger', 'Top of the range reached: take less help, or a lighter band')
    case 'heavierBand': return L('Haut de la fourchette atteint : prends un élastique plus fort', 'Top of the range reached: take a stronger band')
    case 'addRep': return L('Une répétition de plus que la dernière fois', 'One more rep than last time')
    case 'steadyUp': return L(`Toutes tes séries à ${r.n} : on vise ${r.reps} partout`, `Every set at ${r.n}: aim for ${r.reps} on all`)
    case 'steadyHold': return L(`Ta série la plus faible a fait ${r.n} : on vise ${r.reps} partout`, `Your weakest set did ${r.n}: aim for ${r.reps} on all`)
    case 'addSet': return L(`Haut de la fourchette : une série de plus (${r.n})`, `Top of the range: one more set (${r.n})`)
    case 'addTime': return L(`Réussi : +${r.sec} s`, `Done: +${r.sec} s`)
    case 'holdTime': return L(`Pas plus long que la fois d’avant : on vise encore ${r.sec} s`, `No longer than the time before: still aiming for ${r.sec} s`)
    case 'deload': return L(`Bloqué : on allège de ${r.n} % pour repartir`, `Stuck: ${r.n}% lighter to build up again`)
    case 'plannedDeload': return L('Semaine allégée : plus léger, puis tu reprends où tu en étais', 'Lighter week: easier now, then you carry on where you were')
    case 'needMax': return L('Fais une série lourde de 5 : elle donnera ton max d’entraînement', 'Do one heavy set of 5: it will set your training max')
    case 'cycleStart': return `${at} ${L(`Max d’entraînement : ${k(r.kg)}`, `Training max: ${k(r.kg)}`)}`
    case 'cycle': return `${at} ${L(`Max d’entraînement : ${k(r.kg)}`, `Training max: ${k(r.kg)}`)}`
    case 'tmSet': return `${at} ${L(`Nouveau max d’entraînement : ${k(r.kg)}`, `New training max: ${k(r.kg)}`)}`
    case 'tmUp': return `${L(`Cycle réussi : max d’entraînement +${k(r.n)}, à ${k(r.kg)}.`, `Cycle done: training max +${k(r.n)}, now ${k(r.kg)}.`)} ${at}`
    case 'tmDown': return `${L(`Reps manquées la dernière fois : max d’entraînement −${r.n} %, à ${k(r.kg)}.`, `Reps missed last time: training max −${r.n}%, now ${k(r.kg)}.`)} ${at}`
    default: return ''
  }
}
