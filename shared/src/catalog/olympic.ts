// Weightlifting: every lift from every usual starting height, jerks, pulls, combinations. See build.ts for how to read the table.
/** id, French and English name, how, main muscles, helpers, group, then the animations from each height. */
const LIFTS = [
  ['power-clean', 'Épaulé', 'Power clean', 'clean', 'glutes,hamstrings,traps', 'quads,frontDelts', 'power-clean', 'cleanBk hangClean cleanHip cleanBlock cleanPauseK'],
  ['squat-clean', 'Épaulé complet', 'Squat clean', 'clean', 'glutes,quads,hamstrings', 'traps,frontDelts,abs', 'squat-clean', 'sqCleanBk hangSquatClean sqCleanHip sqCleanBlock sqCleanPauseK'],
  ['power-snatch', 'Arraché debout', 'Power snatch', 'snatch', 'glutes,hamstrings,frontDelts', 'traps,quads,upperBack', 'power-snatch', 'snatchBk hangSnatch snatchHip snatchBlock snatchPauseK'],
  ['squat-snatch', 'Arraché complet', 'Squat snatch', 'snatch', 'glutes,quads,frontDelts', 'hamstrings,traps,upperBack,abs', 'snatch', 'sqSnatchBk hangSquatSnatch sqSnatchHip sqSnatchBlock sqSnatchPauseK'],
  ['clean-pull', 'Tirage d’épaulé', 'Clean pull', 'clean', 'glutes,hamstrings,traps', 'quads,upperBack,forearms', 'clean-pull', 'pullBk pullHang pullHip pullBlock pullPauseK'],
  ['snatch-pull', 'Tirage d’arraché', 'Snatch pull', 'snatch', 'glutes,hamstrings,traps', 'quads,upperBack,forearms', 'snatch-pull', 'pullBk pullHang pullHip pullBlock pullPauseK'],
  ['clean-high-pull', 'Tirage haut d’épaulé', 'Clean high pull', 'clean', 'glutes,hamstrings,traps', 'quads,sideDelts,upperBack', 'clean-high-pull', 'hiPullBk hiPullHang hiPullHip hiPullBlock hiPullPauseK'],
  ['snatch-high-pull', 'Tirage haut d’arraché', 'Snatch high pull', 'snatch', 'glutes,traps,upperBack', 'hamstrings,sideDelts', 'snatch-high-pull', 'hiPullBk hiPullHang hiPullHip hiPullBlock hiPullPauseK'],
] as const
const FROM = [['below-knee', ' depuis sous les genoux', (e: string) => `Below-the-knee hang ${e}`], ['hang', ' en suspension', (e: string) => `Hang ${e}`], ['high-hang', ' depuis les hanches', (e: string) => `High-hang ${e}`], ['blocks', ' sur blocs', (e: string) => `Block ${e}`], ['knee-pause', ', arrêt au genou', (e: string) => `${e.charAt(0).toUpperCase()}${e.slice(1)} with a pause at the knee`]] as const
const grid = LIFTS.flatMap(([id, fr, en, h, p, s, g, a]) => FROM.flatMap(([k, f, e], i) => k === 'hang' && !id.endsWith('pull') ? [] : [`${id}-${k}|${fr}${f}|${e(en.charAt(0).toLowerCase() + en.slice(1))}||h=${h} p=${p} s=${s} g=${g} a=${a.split(' ')[i]}${k === 'blocks' ? ' e=barbell,other' : ''}`])).join('\n')
export default `
@clean|power|glutes,hamstrings,traps|quads,frontDelts|barbell|w|clean
${grid}
split-clean|Épaulé en fente|Split clean||p=glutes,quads,hamstrings s=traps,frontDelts,abs a=splitClean
tall-clean|Épaulé départ debout, sans élan|Tall clean||p=traps,quads,frontDelts s=glutes,abs a=tallClean
muscle-clean-hang|Épaulé en suspension, sans flexion des jambes|Hang muscle clean||s=frontDelts,biceps a=hangClean g=muscle-clean
clean-deadlift|Soulevé de terre en position d’épaulé|Clean deadlift|. pause tempo|h=deadlift t=compound p=glutes,quads,lowerBack s=hamstrings,traps,forearms a=deadlift
snatch-deadlift|Soulevé de terre en position d’arraché|Snatch deadlift|. pause tempo|h=deadlift t=compound p=glutes,quads,upperBack s=hamstrings,lowerBack,traps,forearms a=deadlift
clean-pull-deficit|Tirage d’épaulé en déficit|Deficit clean pull||s=quads,upperBack,forearms a=cleanPull+def e=barbell,plate g=clean-pull
clean-pull-segment|Tirage d’épaulé en deux arrêts|Segment clean pull||s=quads,upperBack,forearms a=pullPauseK g=clean-pull
clean-shrug|Tirage d’épaulé court, hanches et trapèzes|Clean shrug||p=traps,glutes s=upperBack,forearms a=pullHip g=clean-pull
clean-front-squat|Épaulé puis squat avant|Clean and front squat||h=complex p=glutes,quads,hamstrings s=traps,frontDelts,abs a=cleanFront
clean-push-press|Épaulé puis développé avec élan|Clean and push press||h=complex p=glutes,frontDelts,quads s=hamstrings,traps,triceps a=cleanPress
clean-pull-clean|Tirage d’épaulé puis épaulé|Clean pull and clean||h=complex s=quads,frontDelts,forearms a=pullClean
hang-clean-jerk|Épaulé en suspension puis jeté|Hang clean and jerk||h=complex p=glutes,quads,frontDelts s=hamstrings,traps,triceps,abs a=hangCleanJerk
clean-two-jerks|Épaulé suivi de deux jetés|Clean and two jerks||h=complex p=frontDelts,triceps,glutes s=quads,traps,abs a=cleanJerk
front-squat-jerk|Squat avant puis jeté|Front squat and jerk||h=complex p=quads,glutes,frontDelts s=triceps,abs,upperBack a=thruster
one-arm-barbell-clean|Épaulé à un bras à la barre|One-arm barbell clean||side s=quads,forearms,obliques a=hangClean+one
@snatch|power|glutes,hamstrings,frontDelts|traps,quads,upperBack|barbell|w|snatch
split-snatch|Arraché en fente|Split snatch||p=glutes,quads,frontDelts s=hamstrings,traps,upperBack,abs a=splitSnatch
tall-snatch|Arraché départ debout, sans élan|Tall snatch||p=traps,quads,frontDelts s=glutes,upperBack,abs a=tallSnatch
drop-snatch|Chute sous la barre, sans élan|Drop snatch||p=quads,frontDelts s=glutes,triceps,abs a=dropSnatch g=snatch-balance
snatch-balance-heave|Chute d’arraché avec petite flexion|Heaving snatch balance||p=quads,frontDelts s=glutes,triceps,abs a=snatchBalance g=snatch-balance
snatch-balance-press|Chute d’arraché en poussant la barre|Pressing snatch balance||p=quads,frontDelts s=glutes,triceps,abs a=snatchBalance+tempo g=snatch-balance
snatch-press-behind|Développé nuque prise d’arraché|Snatch-grip behind-the-neck press|. pause seat|h=ohp t=compound p=frontDelts,sideDelts s=triceps,traps,upperBack a=ohpBehind
snatch-push-press|Développé nuque prise d’arraché avec élan|Snatch-grip push press||h=pushPress p=frontDelts,sideDelts s=triceps,quads,traps a=pushPressBehind
snatch-sots|Développé d’arraché en bas de squat|Snatch-grip Sots press||h=ohp t=compound p=frontDelts,upperBack s=triceps,quads,abs a=sotsPress g=sots-press
snatch-grip-close|Arraché debout prise serrée|Clean-grip power snatch||a=snatch g=power-snatch
snatch-pull-deficit|Tirage d’arraché en déficit|Deficit snatch pull||p=glutes,hamstrings,traps s=quads,upperBack,forearms a=cleanPull+def e=barbell,plate g=snatch-pull
snatch-pull-segment|Tirage d’arraché en deux arrêts|Segment snatch pull||p=glutes,hamstrings,traps s=quads,upperBack,forearms a=pullPauseK g=snatch-pull
snatch-panda-pull|Tirage d’arraché, corps qui descend sous la barre|Panda pull||p=glutes,traps,upperBack s=hamstrings,sideDelts,quads a=pandaPull g=snatch-pull
snatch-overhead-squat|Arraché debout puis squat bras tendus|Power snatch and overhead squat||h=complex p=glutes,quads,frontDelts s=hamstrings,traps,abs a=snatchOhs
snatch-pull-snatch|Tirage d’arraché puis arraché|Snatch pull and snatch||h=complex p=glutes,hamstrings,frontDelts s=traps,quads,upperBack a=squatSnatch
snatch-three-heights|Arraché en trois hauteurs|Three-position snatch||h=complex p=glutes,quads,frontDelts s=hamstrings,traps,upperBack a=hangSquatSnatch
clean-three-heights|Épaulé en trois hauteurs|Three-position clean||h=complex p=glutes,quads,hamstrings s=traps,frontDelts,abs a=hangSquatClean
one-arm-barbell-snatch|Arraché à un bras à la barre|One-arm barbell snatch||side s=traps,quads,obliques,forearms a=hangSnatch+one
@jerk|power|frontDelts,triceps|quads,glutes,abs|barbell|w|pushJerk
push-jerk-behind|Jeté en flexion, barre derrière la nuque|Behind-the-neck push jerk||a=jerkBehind
split-jerk-behind|Jeté en fente, barre derrière la nuque|Behind-the-neck split jerk||a=splitJerkBehind
split-jerk-pause|Jeté en fente, arrêt en bas de la flexion|Split jerk with a pause in the dip||a=splitJerk g=split-jerk
split-jerk-hold|Jeté en fente, réception tenue|Split jerk with a held catch||a=splitJerk+pause g=split-jerk
tall-jerk|Jeté départ debout, sans élan|Tall jerk||a=splitJerk
jerk-dip-squat|Flexion de jeté sans pousser la barre|Jerk dip squat||t=compound p=quads s=glutes,upperBack,abs a=jerkDip
jerk-drive|Poussée de jeté, barre au front|Jerk drive||p=quads,frontDelts s=glutes,abs a=jerkDrive
jerk-recovery|Relevé de fente, barre bras tendus|Jerk recovery||h=overheadHold t=compound p=frontDelts,quads s=triceps,glutes,abs e=barbell,other a=jerkRecovery
jerk-balance|Chute en fente, barre au-dessus|Jerk balance||a=jerkBalance
press-in-split|Développé en position de fente|Press in split||h=ohp t=compound p=frontDelts s=triceps,abs,quads a=pressSplit
overhead-hold|Maintien de barre bras tendus|Overhead barbell hold||h=overheadHold t=hold m=t p=frontDelts,traps s=triceps,abs,upperBack a=ohHold
front-rack-hold|Maintien de barre sur les clavicules|Front-rack hold||h=overheadHold t=hold m=t p=abs,upperBack s=quads,glutes,frontDelts a=rackHold
db-push-jerk|Jeté en flexion aux haltères|Dumbbell push jerk|. one|e=dumbbell a=pushJerk+db
db-split-jerk|Jeté en fente aux haltères|Dumbbell split jerk||e=dumbbell a=splitJerk+db
db-clean-jerk|Épaulé-jeté aux haltères|Dumbbell clean and jerk|. one|h=clean p=glutes,frontDelts,triceps s=hamstrings,quads,traps,abs e=dumbbell a=cleanJerk+db
db-hang-snatch|Arraché à l’haltère en suspension|Hang dumbbell snatch|. alt|h=snatch side p=glutes,frontDelts s=hamstrings,traps,quads e=dumbbell a=snatchHang1
db-hang-snatch-double|Arraché à deux haltères en suspension|Double-dumbbell hang snatch||h=snatch p=glutes,frontDelts s=hamstrings,traps,quads e=dumbbell a=hangSnatch+db
db-snatch-double|Arraché à deux haltères|Double-dumbbell snatch||h=snatch p=glutes,frontDelts s=hamstrings,traps,quads e=dumbbell a=snatch+db
db-high-pull|Tirage haut aux haltères|Dumbbell high pull|. one|h=clean p=glutes,traps,sideDelts s=hamstrings,upperBack e=dumbbell a=highPull+db
db-squat-clean|Épaulé complet aux haltères|Dumbbell squat clean||h=clean p=glutes,quads,hamstrings s=traps,frontDelts,biceps e=dumbbell a=squatClean+db
db-cluster-one|Épaulé puis thruster à un haltère|Single-arm dumbbell cluster||h=thruster side p=quads,glutes,frontDelts s=hamstrings,traps,triceps e=dumbbell a=cluster+db1
trap-bar-shrug-jump|Saut chargé à la trap bar depuis les hanches|Trap bar hang jump shrug||h=jumpSquat p=glutes,traps s=quads,calves e=trapBar a=jumpSquatDb+bar
bb-jump-shrug|Saut chargé avec haussement à la barre|Barbell jump shrug||h=jumpSquat p=glutes,traps s=quads,calves,hamstrings a=jumpShrug
`
