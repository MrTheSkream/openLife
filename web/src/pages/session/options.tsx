import { CheckCheck, Volume2, Zap } from 'lucide-react'
import { WARM_REST } from '@openlife/shared/live.ts'
import type { Profile } from '@openlife/shared/schema.ts'
import { MOMENTS, VOICES, canSpeak, cue, momentName, speak, voiceName, wakeSound } from '../../lib/cues.ts'
import { setProfile, useProfile } from '../../lib/derive.ts'
import { flash } from '../../lib/flash.ts'
import { L } from '../../lib/i18n.ts'
import { U } from '../../lib/units.ts'
import { useList } from '../../lib/store.ts'
import { Btn, Chip, Field, Seg, Sheet, Stepper, Switch } from '../../ui/kit.tsx'
import { Group } from './sets.tsx'

export const STILL = 20, AUTO_END = 60
/** How a session looks and sounds. The same sheet opens during a session and from the training page. */
export function SessionOptions({ gymId, onGym, onAll, timed, onClose }: { gymId?: string, onGym?: (id: string) => void, onAll?: () => void, timed?: boolean, onClose: () => void }) {
  const p = useProfile(), t = p.training ?? {}, gyms = useList('gym'), set = (c: Partial<NonNullable<Profile['training']>>) => setProfile({ training: { ...t, ...c } }), voice = t.voice ?? 'off', still = t.stillMin ?? STILL, end = t.autoEndMin ?? AUTO_END, mute = t.mute ?? []
  return <Sheet title={L('Réglages de la séance', 'Workout settings')} onClose={onClose}>
    {!timed && <Group label={L('Affichage', 'View')}><Seg label={L('Affichage', 'View')} value={t.view ?? 'list'} onValue={v => set({ view: v })} options={[['list', L('Liste', 'List')], ['page', L('Un exercice par page', 'One per page')]]} /></Group>}
    {onGym && gyms.length > 0 && <div className="field"><span>{L('Où tu t’entraînes', 'Where you train')}</span><div className="chips">{gyms.map(g => <Chip key={g.id} on={g.id === gymId} onClick={() => onGym(g.id)}>{g.data.name}</Chip>)}</div></div>}
    {onAll && <Btn onClick={onAll}><CheckCheck size={18} />{L('Cocher toute la séance', 'Tick the whole workout')}</Btn>}
    {!timed && <><Group label={L('Repos après un échauffement', 'Rest after a warm-up set')} hint={t.warmRestSec === 0 ? L('Le même que pour l’exercice.', 'The same as the exercise.') : undefined}><Stepper label={L('Repos après un échauffement', 'Rest after a warm-up set')} unit="s" value={t.warmRestSec ?? WARM_REST} step={15} max={600} onValue={v => set({ warmRestSec: v })} /></Group>
      <Group label={L('Repos avant de changer d’exercice', 'Rest before the next exercise')} hint={!t.nextRestSec ? L('0 : le même que pour l’exercice. Mets plus si tu dois changer de machine ou de disques.', '0: the same as the exercise. Set more if you change machines or plates.') : undefined}><Stepper label={L('Repos avant de changer d’exercice', 'Rest before the next exercise')} unit="s" value={t.nextRestSec ?? 0} step={15} max={900} onValue={v => set({ nextRestSec: v || undefined })} /></Group></>}
    <label className="row between">{L('Sons', 'Sounds')}<Switch label={L('Sons', 'Sounds')} on={t.sound !== false} onChange={v => { set({ sound: v }); if (v) { wakeSound(); setTimeout(() => cue('next'), 60) } }} /></label>
    <label className="row between"><span className="grow">{L('Flash à l’écran', 'Screen flash')}<small className="soft" style={{ display: 'block' }}>{L('À la fin du repos et quand un exercice au chrono change. Utile sans le son. Trois éclats lents au plus.', 'When the rest ends and when a timed exercise changes. Handy without sound. Three slow flashes at most.')}</small></span><Switch label={L('Flash à l’écran', 'Screen flash')} on={!!t.flash} onChange={v => set({ flash: v || undefined })} /></label>
    {t.flash && <Btn sm onClick={() => flash(true)}><Zap size={17} />{L('Essayer le flash', 'Try the flash')}</Btn>}
    <div className="field"><span>{L('Voix', 'Voice')}</span>{canSpeak() ? <><div className="chips">{VOICES.map(v => <Chip key={v} on={voice === v} onClick={() => { set({ voice: v }); wakeSound(); speak(v === 'coach' ? L('Je serai ton coach. On y va !', 'I will be your coach. Let’s go!') : v === 'calm' ? L('Je te guiderai tout en douceur.', 'I will guide you gently.') : 'OK', v) }}>{voiceName(v)}</Chip>)}</div>{voice !== 'off' && <Btn sm onClick={() => { wakeSound(); cue('ready', U.imperial('kg') ? L('Développé couché, 8 répétitions à 135 livres', 'Bench press, 8 reps at 135 pounds') : L('Développé couché, 8 répétitions à 60 kilos', 'Bench press, 8 reps at 60 kilos')) }}><Volume2 size={17} />{L('Écouter', 'Listen')}</Btn>}</> : <p className="small soft">{L('Cet appareil n’a pas de synthèse vocale ici. Les sons et vibrations restent actifs.', 'This device has no speech here. Sounds and vibration still work.')}</p>}</div>
    <Group label={L('Me préparer avant la fin du repos', 'Get me ready before the rest ends')}><Stepper label={L('Préparation', 'Get ready')} unit="s" value={t.prepSec ?? 10} step={5} max={60} onValue={v => set({ prepSec: v })} /></Group>
    <div className="field"><span>{L('Moments annoncés', 'Moments announced')}</span><div className="chips">{MOMENTS.map(m => <Chip key={m} on={!mute.includes(m)} onClick={() => set({ mute: mute.includes(m) ? mute.filter(x => x !== m) : [...mute, m] })}>{momentName(m)}</Chip>)}</div></div>
    <label className="row between"><span className="grow">{L('Vérifier que je m’entraîne encore', 'Check that I am still training')}<small className="soft" style={{ display: 'block' }}>{L('Puis terminer seul, à l’heure de ta dernière série. Rien n’est perdu, tu peux reprendre.', 'Then finish by itself, at the time of your last set. Nothing is lost, you can resume.')}</small></span><Switch label={L('Vérifier que je m’entraîne encore', 'Check that I am still training')} on={still > 0} onChange={v => set({ stillMin: v ? STILL : 0 })} /></label>
    {still > 0 && <><Group label={L('Demander après', 'Ask after')}><Stepper label={L('Demander après', 'Ask after')} unit="min" value={still} step={5} min={5} max={240} onValue={v => set({ stillMin: v, ...(end && end <= v ? { autoEndMin: v + 15 } : {}) })} /></Group><Group label={L('Terminer seul après', 'Finish by itself after')}><Stepper label={L('Terminer seul après', 'Finish by itself after')} unit="min" value={end} step={15} min={still + 5} max={600} onValue={v => set({ autoEndMin: v })} /></Group></>}
    <Btn k="p" wide onClick={onClose}>OK</Btn></Sheet>
}
