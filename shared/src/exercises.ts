import type { Exercise } from './schema.ts'
import { plain } from './foods.ts'

export type CatalogExercise = Exercise & { id: string, en: string }
// id | français | english | main muscles | helpers | equipment | w: load+reps, r: reps, t: time, d: distance+time | animation | s: each side
const TABLE = `
bench-press|Développé couché à la barre|Barbell bench press|chest|triceps,frontDelts|barbell,bench|w|benchPress
bench-press-close|Développé couché prise serrée|Close-grip bench press|triceps|chest,frontDelts|barbell,bench|w|benchPress
bench-press-incline|Développé incliné à la barre|Incline barbell bench press|chest,frontDelts|triceps|barbell,bench|w|inclinePress
bench-press-decline|Développé décliné à la barre|Decline barbell bench press|chest|triceps,frontDelts|barbell,bench|w|benchPress
db-bench-press|Développé couché aux haltères|Dumbbell bench press|chest|triceps,frontDelts|dumbbell,bench|w|dbBench
db-incline-press|Développé incliné aux haltères|Incline dumbbell press|chest,frontDelts|triceps|dumbbell,bench|w|dbIncline
db-floor-press|Développé au sol aux haltères|Dumbbell floor press|chest,triceps|frontDelts|dumbbell|w|floorPress
smith-bench|Développé couché à la Smith|Smith machine bench press|chest|triceps,frontDelts|smith,bench|w|benchPress
smith-incline|Développé incliné à la Smith|Smith machine incline press|chest,frontDelts|triceps|smith,bench|w|inclinePress
machine-chest-press|Développé assis à la machine|Machine chest press|chest|triceps,frontDelts|machine|w|machinePress
db-fly|Écarté couché aux haltères|Dumbbell fly|chest|frontDelts|dumbbell,bench|w|fly
db-incline-fly|Écarté incliné aux haltères|Incline dumbbell fly|chest|frontDelts|dumbbell,bench|w|fly
cable-fly|Écarté à la poulie|Cable fly|chest|frontDelts|cable|w|cableFly
cable-fly-low|Écarté poulie basse|Low-to-high cable fly|chest,frontDelts||cable|w|cableFly
pec-deck|Butterfly à la machine|Pec deck|chest|frontDelts|machine|w|pecDeck
push-up|Pompes|Push-up|chest|triceps,frontDelts,abs|bodyweight|r|pushup
push-up-knees|Pompes sur les genoux|Knee push-up|chest|triceps,frontDelts|bodyweight|r|kneePushup
push-up-incline|Pompes mains surélevées|Incline push-up|chest|triceps,frontDelts|bodyweight,bench|r|inclinePushup
push-up-decline|Pompes pieds surélevés|Decline push-up|chest,frontDelts|triceps,abs|bodyweight,bench|r|declinePushup
push-up-diamond|Pompes diamant|Diamond push-up|triceps|chest,frontDelts|bodyweight|r|pushup
push-up-wide|Pompes larges|Wide push-up|chest|triceps,frontDelts|bodyweight|r|pushup
push-up-pike|Pompes piquées|Pike push-up|frontDelts|triceps,traps|bodyweight|r|pikePushup
push-up-weighted|Pompes lestées|Weighted push-up|chest|triceps,frontDelts,abs|bodyweight,plate|w|pushup
push-up-band|Pompes avec élastique|Banded push-up|chest|triceps,frontDelts|bodyweight,band|r|pushup
dip|Dips|Dip|chest,triceps|frontDelts|dipBars,bodyweight|r|dip
dip-weighted|Dips lestés|Weighted dip|chest,triceps|frontDelts|dipBars,plate|w|dip
dip-assisted|Dips assistés|Assisted dip|chest,triceps|frontDelts|machine,band,dipBars|w|dip
dip-bench|Dips sur banc|Bench dip|triceps|frontDelts,chest|bench,bodyweight|r|benchDip
ohp|Développé militaire à la barre|Overhead press|frontDelts|triceps,sideDelts,traps,abs|barbell|w|ohp
push-press|Développé avec élan des jambes|Push press|frontDelts|triceps,quads,glutes|barbell|w|pushPress
db-shoulder-press|Développé épaules aux haltères|Dumbbell shoulder press|frontDelts|triceps,sideDelts|dumbbell,bench|w|dbShoulder
db-shoulder-press-standing|Développé épaules debout aux haltères|Standing dumbbell press|frontDelts|triceps,sideDelts,abs|dumbbell|w|dbShoulder
arnold-press|Développé Arnold|Arnold press|frontDelts,sideDelts|triceps|dumbbell,bench|w|dbShoulder
machine-shoulder-press|Développé épaules à la machine|Machine shoulder press|frontDelts|triceps,sideDelts|machine|w|dbShoulder
smith-shoulder-press|Développé épaules à la Smith|Smith shoulder press|frontDelts|triceps,sideDelts|smith,bench|w|ohp
landmine-press|Développé landmine|Landmine press|frontDelts,chest|triceps,abs|barbell|w|landmine|s
lateral-raise|Élévations latérales|Lateral raise|sideDelts|traps|dumbbell|w|lateralRaise
cable-lateral-raise|Élévations latérales à la poulie|Cable lateral raise|sideDelts|traps|cable|w|lateralRaise|s
machine-lateral-raise|Élévations latérales à la machine|Machine lateral raise|sideDelts||machine|w|lateralRaise
band-lateral-raise|Élévations latérales à l’élastique|Band lateral raise|sideDelts|traps|band|r|lateralRaise
front-raise|Élévations frontales|Front raise|frontDelts|sideDelts|dumbbell|w|frontRaise
plate-front-raise|Élévations frontales au disque|Plate front raise|frontDelts|sideDelts|plate|w|frontRaise
rear-delt-fly|Oiseau aux haltères|Rear delt fly|rearDelts|upperBack|dumbbell|w|rearFly
reverse-pec-deck|Oiseau à la machine|Reverse pec deck|rearDelts|upperBack|machine|w|pecDeckReverse
cable-rear-delt|Oiseau à la poulie|Cable rear delt fly|rearDelts|upperBack|cable|w|pullApart
face-pull|Tirage visage|Face pull|rearDelts|upperBack,traps|cable|w|facePull
face-pull-band|Tirage visage à l’élastique|Band face pull|rearDelts|upperBack,traps|band|r|facePull
band-pull-apart|Écarté arrière à l’élastique|Band pull-apart|rearDelts,upperBack||band|r|pullApart
upright-row|Tirage menton|Upright row|sideDelts,traps|biceps|barbell,ezBar|w|uprightRow
db-shrug|Haussements d’épaules aux haltères|Dumbbell shrug|traps|forearms|dumbbell|w|shrug
barbell-shrug|Haussements d’épaules à la barre|Barbell shrug|traps|forearms|barbell|w|shrug
external-rotation|Rotation externe de l’épaule|External rotation|rearDelts||cable,band|w|externalRotation|s
pull-up|Tractions pronation|Pull-up|lats|biceps,upperBack,forearms|pullupBar,bodyweight|r|pullup
pull-up-band|Tractions pronation avec élastique|Band-assisted pull-up|lats|biceps,upperBack|pullupBar,band|r|pullup
pull-up-weighted|Tractions lestées|Weighted pull-up|lats|biceps,upperBack,forearms|pullupBar,plate|w|pullup
pull-up-neutral|Tractions prise neutre|Neutral-grip pull-up|lats|biceps,upperBack|pullupBar,bodyweight|r|chinup
pull-up-negative|Tractions négatives|Negative pull-up|lats|biceps,upperBack|pullupBar,bodyweight|r|pullup
chin-up|Tractions supination|Chin-up|lats,biceps|upperBack,forearms|pullupBar,bodyweight|r|chinup
chin-up-band|Tractions supination avec élastique|Band-assisted chin-up|lats,biceps|upperBack|pullupBar,band|r|chinup
chin-up-weighted|Tractions supination lestées|Weighted chin-up|lats,biceps|upperBack,forearms|pullupBar,plate|w|chinup
assisted-pull-up|Tractions à la machine assistée|Machine-assisted pull-up|lats|biceps,upperBack|machine|w|pullup
scapular-pull-up|Tractions scapulaires|Scapular pull-up|upperBack,lats|traps|pullupBar,bodyweight|r|scapPull
dead-hang|Suspension à la barre|Dead hang|forearms|lats|pullupBar,bodyweight|t|hang
muscle-up|Muscle-up|Muscle-up|lats,triceps|chest,biceps|pullupBar,rings|r|pullup
inverted-row|Traction australienne|Inverted row|upperBack,lats|biceps,rearDelts|bodyweight,barbell,pullupBar|r|invertedRow
ring-row|Tirage aux anneaux|Ring row|upperBack,lats|biceps,rearDelts|rings|r|invertedRow
lat-pulldown|Tirage vertical|Lat pulldown|lats|biceps,upperBack|cable,machine|w|pulldown
lat-pulldown-close|Tirage vertical prise serrée|Close-grip pulldown|lats|biceps,upperBack|cable,machine|w|pulldownClose
lat-pulldown-band|Tirage vertical à l’élastique|Band pulldown|lats|biceps|band|r|pulldownClose
straight-arm-pulldown|Tirage bras tendus|Straight-arm pulldown|lats|abs,triceps|cable|w|straightArm
barbell-row|Rowing barre|Barbell row|upperBack,lats|biceps,rearDelts,lowerBack|barbell|w|barbellRow
pendlay-row|Rowing Pendlay|Pendlay row|upperBack,lats|biceps,lowerBack|barbell|w|barbellRow
db-row|Rowing haltère à un bras|One-arm dumbbell row|lats,upperBack|biceps,rearDelts|dumbbell,bench|w|dbRow|s
chest-supported-row|Rowing buste appuyé|Chest-supported row|upperBack|lats,biceps,rearDelts|dumbbell,bench|w|supportedRow
t-bar-row|Rowing T-bar|T-bar row|upperBack,lats|biceps,lowerBack|barbell,machine|w|barbellRow
seated-cable-row|Tirage horizontal assis|Seated cable row|upperBack,lats|biceps,rearDelts|cable|w|seatedRow
machine-row|Tirage horizontal à la machine|Machine row|upperBack,lats|biceps,rearDelts|machine|w|seatedRow
band-row|Tirage horizontal à l’élastique|Band row|upperBack,lats|biceps,rearDelts|band|r|seatedRow
db-pullover|Pull-over à l’haltère|Dumbbell pullover|lats,chest|triceps|dumbbell,bench|w|pullover
curl-db|Curl aux haltères|Dumbbell curl|biceps|forearms|dumbbell|w|curl
curl-barbell|Curl à la barre|Barbell curl|biceps|forearms|barbell|w|curl
curl-ez|Curl à la barre EZ|EZ-bar curl|biceps|forearms|ezBar|w|curl
curl-hammer|Curl marteau|Hammer curl|biceps,forearms||dumbbell|w|hammerCurl
curl-incline|Curl incliné aux haltères|Incline dumbbell curl|biceps|forearms|dumbbell,bench|w|inclineCurl
curl-preacher|Curl au pupitre|Preacher curl|biceps|forearms|ezBar,dumbbell,bench|w|preacherCurl
curl-concentration|Curl concentré|Concentration curl|biceps||dumbbell|w|concentrationCurl|s
curl-cable|Curl à la poulie|Cable curl|biceps|forearms|cable|w|curl
curl-machine|Curl à la machine|Machine curl|biceps||machine|w|preacherCurl
curl-band|Curl à l’élastique|Band curl|biceps|forearms|band|r|curl
curl-reverse|Curl inversé|Reverse curl|forearms|biceps|barbell,ezBar|w|curl
curl-spider|Curl araignée|Spider curl|biceps||dumbbell,bench|w|preacherCurl
wrist-curl|Flexion des poignets|Wrist curl|forearms||dumbbell,barbell|w|wristCurl
wrist-extension|Extension des poignets|Wrist extension|forearms||dumbbell,barbell|w|wristCurl
triceps-pushdown|Extension triceps à la poulie|Triceps pushdown|triceps||cable|w|pushdown
triceps-pushdown-rope|Extension triceps à la corde|Rope pushdown|triceps||cable|w|pushdown
triceps-pushdown-band|Extension triceps à l’élastique|Band pushdown|triceps||band|r|pushdown
overhead-triceps-db|Extension triceps au-dessus de la tête|Overhead triceps extension|triceps||dumbbell|w|overheadTriceps
overhead-triceps-cable|Extension triceps poulie au-dessus de la tête|Overhead cable extension|triceps||cable|w|overheadTriceps
skull-crusher|Barre au front|Skull crusher|triceps||ezBar,barbell,bench|w|skullCrusher
db-skull-crusher|Extension couchée aux haltères|Dumbbell skull crusher|triceps||dumbbell,bench|w|skullCrusher
triceps-kickback|Kickback triceps|Triceps kickback|triceps||dumbbell|w|kickback|s
squat|Squat à la barre|Back squat|quads,glutes|hamstrings,lowerBack,adductors|barbell|w|backSquat
front-squat|Squat avant|Front squat|quads|glutes,abs,upperBack|barbell|w|frontSquat
goblet-squat|Squat gobelet|Goblet squat|quads,glutes|abs,adductors|dumbbell,kettlebell|w|gobletSquat
bodyweight-squat|Squat au poids du corps|Bodyweight squat|quads,glutes|hamstrings|bodyweight|r|airSquat
band-squat|Squat à l’élastique|Band squat|quads,glutes|hamstrings|band|r|airSquat
smith-squat|Squat à la Smith|Smith squat|quads,glutes|hamstrings|smith|w|backSquat
box-squat|Squat sur boîte|Box squat|quads,glutes|hamstrings,lowerBack|barbell,bench|w|backSquat
sumo-squat|Squat sumo|Sumo squat|adductors,glutes,quads||dumbbell,kettlebell|w|gobletSquat
jump-squat|Squat sauté|Jump squat|quads,glutes|calves|bodyweight|r|jumpSquat
pistol-squat|Squat sur une jambe|Pistol squat|quads,glutes|abs|bodyweight|r|airSquat|s
hack-squat|Hack squat|Hack squat|quads|glutes|machine|w|hackSquat
leg-press|Presse à cuisses|Leg press|quads,glutes|hamstrings,adductors|machine|w|legPress
leg-extension|Extension des jambes|Leg extension|quads||machine|w|legExtension
leg-curl-lying|Leg curl allongé|Lying leg curl|hamstrings|calves|machine|w|legCurl
leg-curl-seated|Leg curl assis|Seated leg curl|hamstrings|calves|machine|w|seatedLegCurl
leg-curl-band|Leg curl à l’élastique|Band leg curl|hamstrings||band|r|legCurl
nordic-curl|Curl nordique|Nordic curl|hamstrings|glutes|bodyweight|r|nordic
lunge|Fentes avant|Forward lunge|quads,glutes|hamstrings,adductors|bodyweight,dumbbell|w|lunge|s
lunge-reverse|Fentes arrière|Reverse lunge|glutes,quads|hamstrings|bodyweight,dumbbell|w|lunge|s
lunge-walking|Fentes marchées|Walking lunge|quads,glutes|hamstrings,adductors|bodyweight,dumbbell|w|lunge|s
lunge-lateral|Fentes latérales|Lateral lunge|adductors,glutes|quads|bodyweight,dumbbell|w|sideLunge|s
split-squat|Squat fendu|Split squat|quads,glutes|hamstrings|bodyweight,dumbbell|w|splitSquat|s
bulgarian-split-squat|Squat bulgare|Bulgarian split squat|quads,glutes|hamstrings,adductors|dumbbell,bench|w|bulgarian|s
step-up|Montées sur banc|Step-up|quads,glutes|hamstrings|bench,dumbbell,bodyweight|w|stepUp|s
wall-sit|Chaise contre le mur|Wall sit|quads|glutes|bodyweight|t|wallSit
deadlift|Soulevé de terre|Deadlift|glutes,hamstrings,lowerBack|quads,traps,forearms,lats|barbell|w|deadlift
sumo-deadlift|Soulevé de terre sumo|Sumo deadlift|glutes,adductors|quads,hamstrings,lowerBack,traps|barbell|w|deadlift
trap-bar-deadlift|Soulevé de terre trap bar|Trap bar deadlift|glutes,quads|hamstrings,lowerBack,traps|trapBar|w|dbDeadlift
db-deadlift|Soulevé de terre aux haltères|Dumbbell deadlift|glutes,hamstrings|quads,lowerBack,forearms|dumbbell|w|dbDeadlift
rdl|Soulevé de terre roumain|Romanian deadlift|hamstrings,glutes|lowerBack,forearms|barbell|w|rdl
db-rdl|Soulevé de terre roumain aux haltères|Dumbbell Romanian deadlift|hamstrings,glutes|lowerBack,forearms|dumbbell|w|dbRdl
single-leg-rdl|Soulevé de terre sur une jambe|Single-leg Romanian deadlift|hamstrings,glutes|lowerBack,abs|dumbbell,kettlebell|w|singleRdl|s
band-rdl|Soulevé de terre roumain à l’élastique|Band Romanian deadlift|hamstrings,glutes|lowerBack|band|r|dbRdl
good-morning|Good morning|Good morning|hamstrings,lowerBack|glutes|barbell|w|goodMorning
kb-swing|Swing au kettlebell|Kettlebell swing|glutes,hamstrings|lowerBack,abs,frontDelts|kettlebell|w|swing
hip-thrust|Hip thrust|Hip thrust|glutes|hamstrings,quads|barbell,bench|w|hipThrust
db-hip-thrust|Hip thrust à l’haltère|Dumbbell hip thrust|glutes|hamstrings|dumbbell,bench|w|hipThrust
glute-bridge|Pont fessier|Glute bridge|glutes|hamstrings|bodyweight|r|gluteBridge
glute-bridge-single|Pont fessier sur une jambe|Single-leg glute bridge|glutes|hamstrings,abs|bodyweight|r|gluteBridge|s
glute-kickback|Kickback fessier|Glute kickback|glutes|hamstrings|cable,band,bodyweight|w|gluteKick|s
cable-pull-through|Tirage entre les jambes|Cable pull-through|glutes,hamstrings|lowerBack|cable|w|swing
hip-abduction|Abduction de hanche à la machine|Hip abduction|abductors|glutes|machine|w|hipAbduction
hip-adduction|Adduction de hanche à la machine|Hip adduction|adductors||machine|w|hipAdduction
band-side-walk|Pas latéraux à l’élastique|Band side walk|abductors|glutes|band|r|sideWalk|s
side-leg-raise|Élévation latérale de jambe|Side-lying leg raise|abductors|glutes|bodyweight|r|sideLegRaise|s
clamshell|Coquillage|Clamshell|abductors|glutes|bodyweight,band|r|sideLegRaise|s
calf-raise|Mollets debout|Standing calf raise|calves||bodyweight,dumbbell|w|calfRaise
calf-raise-machine|Mollets debout à la machine|Machine calf raise|calves||machine|w|calfRaise
calf-raise-single|Mollets sur une jambe|Single-leg calf raise|calves||bodyweight,dumbbell|w|calfRaise|s
calf-raise-seated|Mollets assis|Seated calf raise|calves||machine,dumbbell|w|seatedCalf
calf-press|Mollets à la presse|Leg press calf raise|calves||machine|w|legPress
back-extension|Extension lombaire au banc|Back extension|lowerBack|glutes,hamstrings|bench,bodyweight|w|backExtension
superman|Superman|Superman|lowerBack|glutes,upperBack|bodyweight|r|superman
bird-dog|Bird dog|Bird dog|lowerBack,abs|glutes|bodyweight|r|birdDog|s
plank|Gainage planche|Plank|abs|obliques,lowerBack|bodyweight|t|plank
plank-high|Gainage bras tendus|High plank|abs|obliques,frontDelts|bodyweight|t|highPlank
side-plank|Gainage latéral|Side plank|obliques|abs,abductors|bodyweight|t|sidePlank|s
hollow-hold|Hollow hold|Hollow hold|abs|hipFlexors|bodyweight|t|hollow
crunch|Crunch|Crunch|abs||bodyweight|r|crunch
crunch-cable|Crunch à la poulie|Cable crunch|abs|obliques|cable|w|cableCrunch
crunch-machine|Crunch à la machine|Machine crunch|abs||machine|w|crunch
sit-up|Relevé de buste|Sit-up|abs|hipFlexors|bodyweight|r|situp
bicycle-crunch|Crunch vélo|Bicycle crunch|abs,obliques|hipFlexors|bodyweight|r|bicycle
leg-raise-lying|Relevé de jambes allongé|Lying leg raise|abs,hipFlexors||bodyweight|r|legRaise
leg-raise-hanging|Relevé de jambes suspendu|Hanging leg raise|abs,hipFlexors|forearms|pullupBar|r|hangingLegRaise
knee-raise-hanging|Relevé de genoux suspendu|Hanging knee raise|abs,hipFlexors|forearms|pullupBar|r|hangingKneeRaise
reverse-crunch|Crunch inversé|Reverse crunch|abs|hipFlexors|bodyweight|r|reverseCrunch
russian-twist|Russian twist|Russian twist|obliques|abs|bodyweight|r|russianTwist
russian-twist-weighted|Russian twist lesté|Weighted Russian twist|obliques|abs|plate,dumbbell,ball|w|russianTwist
dead-bug|Dead bug|Dead bug|abs|hipFlexors|bodyweight|r|deadBug|s
mountain-climber|Mountain climbers|Mountain climber|abs|hipFlexors,frontDelts|bodyweight|t|mountainClimber
ab-wheel|Roulette abdominale|Ab wheel rollout|abs|lats,lowerBack|other|r|abWheel
pallof-press|Pallof press|Pallof press|obliques,abs||cable,band|w|pallof|s
woodchopper|Bûcheron à la poulie|Cable woodchopper|obliques|abs|cable|w|woodchop|s
side-bend|Flexion latérale|Side bend|obliques||dumbbell|w|sideBend|s
farmer-walk|Marche du fermier|Farmer’s walk|forearms,traps|abs,glutes|dumbbell,kettlebell|w|farmer
thruster|Thruster|Thruster|quads,frontDelts|glutes,triceps|barbell,dumbbell|w|thruster
power-clean|Épaulé|Power clean|glutes,hamstrings,traps|quads,frontDelts|barbell|w|clean
kb-snatch|Arraché au kettlebell|Kettlebell snatch|glutes,frontDelts|hamstrings,traps|kettlebell|w|clean|s
turkish-get-up|Relevé turc|Turkish get-up|abs,frontDelts|glutes,obliques|kettlebell,dumbbell|w|situp|s
burpee|Burpees|Burpee|cardio|chest,quads,abs|bodyweight|r|burpee
jumping-jack|Jumping jacks|Jumping jack|cardio|calves|bodyweight|t|jumpingJack
high-knees|Montées de genoux|High knees|cardio|hipFlexors,calves|bodyweight|t|run
jump-rope|Corde à sauter|Jump rope|cardio|calves|other|t|jumpRope
box-jump|Saut sur boîte|Box jump|quads,glutes|calves|bodyweight,bench|r|jumpSquat
battle-rope|Corde ondulatoire|Battle ropes|cardio|frontDelts,abs|other|t|battleRope
running|Course à pied|Running|cardio|quads,calves,hamstrings|cardio|d|run
treadmill|Tapis de course|Treadmill|cardio|quads,calves|cardio|d|run
walking|Marche|Walking|cardio|calves|cardio|d|walk
incline-walk|Marche inclinée|Incline walk|cardio|glutes,calves|cardio|d|walk
cycling|Vélo|Cycling|cardio|quads,glutes|cardio|d|bike
stationary-bike|Vélo d’appartement|Stationary bike|cardio|quads|cardio|d|bike
rowing-machine|Rameur|Rowing machine|cardio|upperBack,quads,lats|cardio|d|rower
elliptical|Vélo elliptique|Elliptical|cardio|quads,glutes|cardio|d|walk
stair-climber|Simulateur d’escalier|Stair climber|cardio|glutes,quads,calves|cardio|t|stairs
swimming|Natation|Swimming|cardio|lats,frontDelts|cardio|d|swim
stretch-hamstring|Étirement des ischio-jambiers|Hamstring stretch|hamstrings||bodyweight|t|stretchHam|s
stretch-hip-flexor|Étirement du psoas|Hip flexor stretch|hipFlexors|quads|bodyweight|t|splitSquat|s
stretch-chest|Étirement des pectoraux|Chest stretch|chest|frontDelts|bodyweight|t|stretchChest
child-pose|Posture de l’enfant|Child’s pose|lowerBack|lats|bodyweight|t|childPose
cat-cow|Chat-vache|Cat-cow|lowerBack|abs|bodyweight|r|catCow
`
const M = { w: 'weightReps', r: 'reps', t: 'time', d: 'distanceTime' } as const
const split = (s: string | undefined) => (s ? s.split(',') : []) as any[]
export const EXERCISES: CatalogExercise[] = TABLE.trim().split('\n').map(l => {
  const [id, name, en, p, s, eq, m, anim, flag] = l.split('|')
  return { id: id!, name: name!, en: en!, primary: split(p), secondary: split(s), equipment: split(eq), measure: M[m as 'w'], anim: anim!, ...(flag === 's' ? { perSide: true } : {}) }
})
export const exerciseById = new Map(EXERCISES.map(e => [e.id, e]))
/** Every word must be found, in either language; names that start with the search come first. */
export function findExercises<T extends { name: string, en?: string }>(list: T[], query: string): T[] {
  const q = plain(query).split(' ').filter(w => w.length > 1 || /\d/.test(w))
  if (!q.length) return list
  return list.flatMap(e => {
    const names = [plain(e.name), plain(e.en ?? '')]
    const s = Math.max(...names.map(n => q.every(w => n.includes(w)) ? (n === q.join(' ') ? 100 : 0) + (n.startsWith(q[0]!) ? 20 : 0) + 20 - Math.min(19, n.length / 4) : 0))
    return s > 0 ? [{ e, s }] : []
  }).sort((a, b) => b.s - a.s).map(x => x.e)
}
