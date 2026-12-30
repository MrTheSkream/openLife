// Olympic lifts, kettlebell flows, strongman, jumps and throws. See build.ts for how to read the table.
export default `
@clean|power|glutes,hamstrings,traps|quads,frontDelts|barbell|w|clean
power-clean|Épaulé|Power clean|
hang-power-clean|Épaulé en suspension|Hang power clean||a=hangClean
squat-clean|Épaulé complet, réception en squat|Squat clean||p=glutes,quads,hamstrings s=traps,frontDelts,abs a=squatClean
hang-squat-clean|Épaulé complet en suspension|Hang squat clean||p=glutes,quads,hamstrings s=traps,frontDelts,abs a=hangSquatClean
muscle-clean|Épaulé sans flexion des jambes|Muscle clean||s=frontDelts,biceps a=muscleClean
clean-pull|Tirage d’épaulé|Clean pull||s=quads,upperBack,forearms a=cleanPull
clean-high-pull|Tirage haut d’épaulé|Clean high pull||s=quads,sideDelts,upperBack a=highPull
clean-and-jerk|Épaulé-jeté|Clean and jerk||p=glutes,quads,frontDelts s=hamstrings,traps,triceps,abs a=cleanJerk
clean-and-press|Épaulé suivi d’un développé|Clean and press|bb db db+one kb+one kb2|p=glutes,frontDelts s=hamstrings,traps,triceps,quads e= a=cleanPress
clean|Épaulé|Clean|db kb kb2 sand|p=glutes,hamstrings s=traps,quads,frontDelts,biceps e= a=cleanDb
hang-clean|Épaulé en suspension|Hang clean|db db+one kb2|p=glutes,hamstrings s=traps,quads,frontDelts,biceps e= a=hangCleanDb
@snatch|power|glutes,hamstrings,frontDelts|traps,quads,upperBack|barbell|w|snatch
snatch|Arraché complet, réception en squat|Squat snatch||p=glutes,quads,frontDelts s=hamstrings,traps,upperBack,abs a=squatSnatch
power-snatch|Arraché debout|Power snatch|
hang-power-snatch|Arraché debout en suspension|Hang power snatch||a=hangSnatch
hang-snatch|Arraché complet en suspension|Hang squat snatch||p=glutes,quads,frontDelts s=hamstrings,traps,upperBack,abs a=hangSquatSnatch
muscle-snatch|Arraché sans flexion des jambes|Muscle snatch||s=traps,sideDelts,triceps
snatch-pull|Tirage d’arraché|Snatch pull||p=glutes,hamstrings,traps s=quads,upperBack,forearms a=cleanPull
snatch-high-pull|Tirage haut d’arraché|Snatch high pull||p=glutes,traps,upperBack s=hamstrings,sideDelts a=highPull
snatch-balance|Chute d’arraché|Snatch balance||p=quads,frontDelts s=glutes,triceps,abs a=snatchBalance
kb-snatch|Arraché au kettlebell|Kettlebell snatch|. dead|side p=glutes,frontDelts s=hamstrings,traps e=kettlebell a=snatchOne+kb
db-snatch|Arraché à l’haltère|Dumbbell snatch||side p=glutes,frontDelts s=hamstrings,traps,quads e=dumbbell a=snatchOne
db-snatch-alt|Arraché à l’haltère en changeant de bras|Alternating dumbbell snatch||p=glutes,frontDelts s=hamstrings,traps,quads e=dumbbell a=snatchOne
@jerk|power|frontDelts,triceps|quads,glutes,abs|barbell|w|pushJerk
push-jerk|Jeté en flexion|Push jerk|
split-jerk|Jeté en fente|Split jerk||a=splitJerk
squat-jerk|Jeté en squat|Squat jerk||s=quads,glutes,upperBack,abs a=squatJerk
kb-jerk|Jeté au kettlebell|Kettlebell jerk||side e=kettlebell a=pushJerk+kb
kb-jerk-double|Jeté à deux kettlebells|Double-kettlebell jerk||e=kettlebell a=pushJerk+kb
kb-long-cycle|Épaulé-jeté à deux kettlebells|Double-kettlebell long cycle||p=glutes,frontDelts,triceps s=hamstrings,quads,traps,abs e=kettlebell a=cleanJerk+kb
@thruster|power|quads,frontDelts|glutes,triceps|barbell/dumbbell|w|thruster
thruster|Thruster|Thruster|
thruster|Thruster|Thruster|kb2 db+one kb sand band|e=
cluster|Épaulé complet puis thruster|Cluster|bb db|p=quads,glutes,frontDelts s=hamstrings,traps,triceps e= a=cluster
wall-ball|Lancer de médecine-ball au mur|Wall ball||s=glutes,triceps,cardio e=ball a=wallBall
landmine-thruster|Thruster à la landmine|Landmine thruster||s=glutes,triceps,abs e=landmine,barbell a=landmineThruster
devil-press|Burpee puis arraché aux haltères|Devil press||h=devil p=glutes,frontDelts,cardio s=chest,hamstrings,triceps,abs e=dumbbell a=devilPress
man-maker|Pompe, rowing et thruster aux haltères|Man maker||h=devil p=quads,frontDelts,chest s=upperBack,triceps,glutes,abs e=dumbbell a=devilPress
bear-complex|Complexe de l’ours à la barre|Barbell bear complex||h=complex p=quads,glutes,frontDelts s=hamstrings,traps,triceps,abs e=barbell a=cluster
kb-high-pull|Tirage haut au kettlebell|Kettlebell high pull|. one|h=swing p=glutes,upperBack s=hamstrings,traps,sideDelts e=kettlebell a=kbHighPull
kb-around|Passage du kettlebell autour de la taille|Kettlebell around the body||h=kbAround t=compound p=abs,forearms s=obliques,frontDelts e=kettlebell a=kbAround
kb-figure-eight|Huit au kettlebell entre les jambes|Kettlebell figure eight||h=kbAround t=compound p=abs,glutes s=forearms,hamstrings,obliques e=kettlebell a=kbFigure8
@getup|compound|abs,frontDelts|glutes,obliques|kettlebell/dumbbell|w|getup|s
turkish-get-up|Relevé turc|Turkish get-up|
turkish-get-up-half|Demi-relevé turc|Half Turkish get-up||p=abs,obliques s=frontDelts a=getupHalf
arm-bar|Rotation allongé bras tendu au kettlebell|Kettlebell arm bar||h=armBar t=mobility p=frontDelts,upperBack s=chest,obliques e=kettlebell a=armBar
@strong|power|glutes,quads,lowerBack|hamstrings,upperBack,biceps,abs|sandbag|w|sandShoulder
sandbag-shoulder|Sandbag du sol à l’épaule|Sandbag to shoulder||side
sandbag-over|Sandbag par-dessus l’épaule|Sandbag over shoulder|
sandbag-lap|Sandbag du sol aux genoux|Sandbag lap||a=sandLap
stone-load|Levée de pierre sur plateforme|Stone load||e=other a=stoneLoad
tire-flip|Retournement de pneu|Tire flip||s=hamstrings,chest,triceps,upperBack e=other a=tireFlip
sledgehammer|Coups de masse sur pneu|Sledgehammer tire slam||side p=abs,obliques,lats s=frontDelts,triceps,glutes e=other m=r a=sledge
@sled|compound|quads,glutes|calves,hamstrings,abs|sled|w|sledPush
sled-push|Poussée de traîneau|Sled push|
sled-push-low|Poussée de traîneau bras bas|Low-handle sled push||s=calves,hamstrings,frontDelts,abs a=sledPushLow
sled-drag|Traction de traîneau en marchant|Forward sled drag||p=glutes,hamstrings s=calves,quads,forearms a=sledDrag
sled-drag-backward|Traction de traîneau en reculant|Backward sled drag||p=quads s=calves,upperBack,forearms a=sledBack
sled-row|Tirage du traîneau à la corde|Sled rope pull||p=lats,upperBack s=biceps,forearms,glutes a=sledRow
@burpee|cardio|cardio|chest,quads,abs|bodyweight|r|burpee
burpee|Burpees|Burpee|
burpee-no-jump|Burpees sans saut|Step-back burpee||a=burpeeStep
burpee-no-push|Burpees sans pompe|Squat thrust||s=quads,abs,frontDelts a=squatThrust
burpee-pull-up|Burpees avec traction|Burpee pull-up||s=lats,biceps,chest,quads e=pullupBar,bodyweight a=burpeePull
burpee-box|Burpees avec saut sur boîte|Burpee box jump||s=chest,quads,glutes,calves e=bodyweight,bench a=burpeeBox
burpee-broad|Burpees avec saut en longueur|Burpee broad jump||s=chest,quads,glutes,hamstrings
burpee-lateral|Burpees avec saut latéral|Lateral burpee||s=chest,quads,abs,abductors
burpee|Burpees|Burpee|db|s=chest,quads,glutes,frontDelts e= m=w a=burpee
@jump|power|quads,glutes|calves|bodyweight|r|jumpVertical
box-jump|Saut sur boîte|Box jump||e=bodyweight,bench a=boxJump
box-jump-seated|Saut sur boîte départ assis|Seated box jump||e=bodyweight,bench a=boxJumpSeat
box-jump-single|Saut sur boîte d’une jambe|Single-leg box jump||side e=bodyweight,bench a=boxJump
box-jump-lateral|Saut latéral sur boîte|Lateral box jump||s=calves,abductors e=bodyweight,bench a=boxJumpFront
box-jump-over|Saut par-dessus boîte|Box jump over||s=calves,cardio e=bodyweight,bench a=boxJump
depth-jump|Saut en contrebas suivi d’un rebond|Depth jump||p=quads,calves s=glutes,hamstrings e=bodyweight,bench a=depthJump
depth-drop|Saut en contrebas avec réception tenue|Depth drop||e=bodyweight,bench a=depthDrop h=drop
vertical-jump|Saut vertical|Vertical jump|
broad-jump|Saut en longueur|Broad jump|. leg|p=glutes,quads s=hamstrings,calves a=broadJump
tuck-jump|Saut genoux à la poitrine|Tuck jump||s=calves,abs,hipFlexors a=tuckJump
star-jump|Saut en étoile|Star jump||s=calves,sideDelts,cardio a=starJump
skater-jump|Sauts latéraux de patineur|Skater jump||p=glutes,abductors s=quads,adductors,calves a=skaterJump
lateral-hop|Sauts latéraux pieds joints|Lateral hop||p=calves,quads s=abductors,adductors,cardio a=lateralHop
hurdle-hop|Sauts de haies|Hurdle hop||p=quads,calves s=glutes,hamstrings e=other a=hurdleHop
single-leg-hop|Sauts sur une jambe|Single-leg hop||side p=calves,quads s=glutes,abductors a=hopOne
bounding|Foulées bondissantes|Bounding||p=glutes,hamstrings s=quads,calves a=bounding
pogo-jump|Rebonds sur les chevilles|Pogo jump||p=calves s=quads a=pogo
band-resisted-jump|Saut vertical freiné à l’élastique|Band-resisted jump||e=band a=jumpVertical+underBand
@throw|power|abs,lats|frontDelts,triceps,glutes|ball|r|slam
medball-slam|Lancer de médecine-ball au sol|Medicine-ball slam|
medball-slam-side|Lancer de médecine-ball au sol sur le côté|Side medicine-ball slam||side p=obliques,abs s=lats,frontDelts a=slam
medball-chest-pass|Passe de poitrine au médecine-ball|Medicine-ball chest pass||p=chest s=triceps,frontDelts a=chestPass
medball-chest-lying|Lancer vertical allongé au médecine-ball|Lying medicine-ball chest throw||p=chest s=triceps,frontDelts a=lyingThrow
medball-rotation|Lancer en rotation contre un mur au médecine-ball|Rotational medicine-ball throw||side p=obliques s=abs,glutes,frontDelts a=rotThrow
medball-scoop|Lancer arrière par-dessus la tête au médecine-ball|Overhead backward medicine-ball throw||p=glutes,hamstrings s=lowerBack,frontDelts,traps a=scoopThrow
medball-overhead|Lancer au-dessus de la tête au médecine-ball|Overhead medicine-ball throw||p=lats,abs s=triceps,chest a=overheadThrow
`
