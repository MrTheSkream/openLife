// Chest, dips and shoulders. See build.ts for how to read the table.
export default `
@bench|compound|chest|triceps,frontDelts|barbell,bench|w|benchPress
bench-press|Développé couché à la barre|Barbell bench press|. pause wide bands chains
bench-press-reverse|Développé couché à la barre prise inversée|Reverse-grip barbell bench press||s=triceps,frontDelts,biceps
bench-press-close|Développé couché prise serrée|Close-grip bench press|. pause|p=triceps s=chest,frontDelts
bench-press-close-ez|Développé couché prise serrée à la barre EZ|Close-grip EZ-bar bench press||p=triceps s=chest,frontDelts e=ezBar,bench a=benchPress+ez
bench-press-incline|Développé incliné à la barre|Incline barbell bench press|. pause close|p=chest,frontDelts s=triceps a=inclinePress
bench-press-incline-reverse|Développé incliné à la barre prise inversée|Reverse-grip incline barbell bench press||p=chest,frontDelts s=triceps,biceps a=inclinePress
bench-press-decline|Développé décliné à la barre|Decline barbell bench press|. pause close|a=declinePress
bench-press-larsen|Développé couché Larsen, jambes tendues|Larsen press||s=triceps,frontDelts,abs a=larsenPress
bench-press-spoto|Développé couché Spoto, arrêt au-dessus de la poitrine|Spoto press||a=benchPress+pause
bench-press-pin|Développé couché départ sur sécurités|Pin bench press||s=triceps,frontDelts a=benchPress+pause
bench-press-board|Développé couché sur planche|Board press||p=triceps,chest s=frontDelts e=barbell,bench,other
swiss-bar-bench|Développé couché à la barre suisse|Swiss bar bench press||p=chest,triceps s=frontDelts
swiss-bar-incline|Développé incliné à la barre suisse|Swiss bar incline press||p=chest,frontDelts s=triceps a=inclinePress
smith-bench|Développé couché à la Smith|Smith machine bench press|. pause|e=smith,bench a=benchPress+smith
smith-bench-close|Développé couché prise serrée à la Smith|Smith machine close-grip bench press||p=triceps s=chest,frontDelts e=smith,bench a=benchPress+smith
smith-incline|Développé incliné à la Smith|Smith machine incline press||p=chest,frontDelts s=triceps e=smith,bench a=inclinePress+smith
smith-decline|Développé décliné à la Smith|Smith machine decline press||e=smith,bench a=declinePress+smith

@benchDb|compound|chest|triceps,frontDelts|dumbbell,bench|w|dbBench
db-bench-press|Développé couché aux haltères|Dumbbell bench press|. one alt neutral
db-incline-press|Développé incliné aux haltères|Incline dumbbell press|. one alt neutral|p=chest,frontDelts s=triceps a=dbIncline
db-low-incline-press|Développé aux haltères faiblement incliné|Low-incline dumbbell press||p=chest s=frontDelts,triceps a=dbIncline
db-high-incline-press|Développé aux haltères fortement incliné|High-incline dumbbell press||p=frontDelts,chest s=triceps a=dbHighIncline
db-decline-press|Développé décliné aux haltères|Decline dumbbell press|. neutral|a=declinePress+db
db-squeeze-press|Développé haltères collés|Dumbbell squeeze press||a=dbBench+pause
db-squeeze-press-incline|Développé incliné haltères collés|Incline dumbbell squeeze press||p=chest,frontDelts s=triceps a=dbIncline+pause
kb-bench-press|Développé couché aux kettlebells|Kettlebell bench press|. one|e=kettlebell,bench a=dbBench+kb
kb-incline-press|Développé incliné aux kettlebells|Incline kettlebell press|. one|p=chest,frontDelts s=triceps e=kettlebell,bench a=dbIncline+kb
ball-db-press|Développé aux haltères sur swiss ball|Stability-ball dumbbell press|. one|s=triceps,frontDelts,abs e=dumbbell,ball a=ballPress

@floorPress|compound|chest,triceps|frontDelts||w|floorPress
floor-press|Développé au sol|Floor press|bb bb+close bb+pause db=db-floor-press db+one db+alt kb kb+one smith
bridge-floor-press|Développé au sol en pont fessier|Glute-bridge floor press|bb db|s=frontDelts,glutes a=bridgePress

@chestMachine|compound|chest|triceps,frontDelts|machine|w|machinePress
machine-chest-press|Développé assis à la machine|Machine chest press|. one neutral
machine-incline-press|Développé incliné à la machine|Machine incline press|. one|p=chest,frontDelts s=triceps a=machineIncline
machine-decline-press|Développé décliné à la machine|Machine decline press|. one|a=machineDecline
plate-loaded-chest-press|Développé convergent à disques|Plate-loaded chest press|. one
plate-loaded-incline-press|Développé incliné convergent à disques|Plate-loaded incline press|. one|p=chest,frontDelts s=triceps a=machineIncline
machine-lying-press|Développé couché à la machine|Lying machine chest press||a=benchPress+smith

@chestCable|compound|chest|triceps,frontDelts|cable|w|cablePress
cable-press|Développé debout à la poulie|Standing cable chest press|. one|s=triceps,frontDelts,abs
cable-press-seated|Développé assis à la poulie|Seated cable chest press|. one|e=cable,bench a=machinePress+rear
cable-press-kneeling|Développé à la poulie en chevalier servant|Half-kneeling cable chest press|one|s=triceps,frontDelts,abs a=cablePressHalf
cable-bench-press|Développé couché à la poulie|Cable bench press|. one|e=cable,bench a=dbBench+lowRear
cable-incline-press|Développé incliné à la poulie|Incline cable press|. one|p=chest,frontDelts s=triceps e=cable,bench a=dbIncline+lowRear
band-press|Développé debout à l’élastique|Standing band chest press|. one|e=band m=r a=cablePress+bandRear
band-bench-press|Développé couché à l’élastique|Band bench press||e=band,bench m=r a=dbBench+lowBand

@fly|isolation|chest|frontDelts|dumbbell,bench|w|fly
db-fly|Écarté couché aux haltères|Dumbbell fly|. one
db-incline-fly|Écarté incliné aux haltères|Incline dumbbell fly||s=frontDelts
db-decline-fly|Écarté décliné aux haltères|Decline dumbbell fly|
db-floor-fly|Écarté au sol aux haltères|Dumbbell floor fly||e=dumbbell a=floorFly
kb-floor-fly|Écarté au sol aux kettlebells|Kettlebell floor fly||e=kettlebell a=floorFly+kb
ball-db-fly|Écarté aux haltères sur swiss ball|Stability-ball dumbbell fly||s=frontDelts,abs e=dumbbell,ball
db-press-fly|Écarté-développé aux haltères|Dumbbell press-fly||s=frontDelts,triceps
cable-bench-fly|Écarté couché à la poulie|Cable bench fly|. one|e=cable,bench a=flyCable
cable-incline-fly|Écarté incliné à la poulie|Incline cable fly||s=frontDelts e=cable,bench a=flyCable
@cableFly|isolation|chest|frontDelts|cable|w|cableFly
cable-fly|Écarté à la poulie|Cable fly|. one
cable-fly-low|Écarté poulie basse|Low-to-high cable fly|. one|p=chest,frontDelts s=- a=cableFlyLow
cable-fly-high|Écarté poulie haute|High-to-low cable fly|. one|a=cableFlyHigh
cable-fly-seated|Écarté assis à la poulie|Seated cable fly||e=cable,bench a=cableFlySeated
band-fly|Écarté à l’élastique|Band fly|. one|e=band m=r a=cableFly+sideBand
svend-press|Svend press au disque|Plate Svend press||h=svend a=svend|
@pecDeck|isolation|chest|frontDelts|machine|w|pecDeck
pec-deck|Butterfly à la machine|Pec deck|. one
@ringFly|compound|chest|frontDelts,abs|rings|r|ringFly
ring-fly|Écarté aux anneaux|Ring fly||
trx-fly|Écarté aux sangles|Suspension fly||e=straps
slider-fly|Écarté en position de pompe sur patins|Slider fly||e=other a=sliderFly

@pushup|compound|chest|triceps,frontDelts,abs|bodyweight|r|pushup
push-up|Pompes|Push-up|. pause def neg
push-up-weighted|Pompes lestées|Weighted push-up||e=bodyweight,plate m=w
push-up-band|Pompes avec élastique|Banded push-up||e=bodyweight,band
push-up-knees|Pompes sur les genoux|Knee push-up|. neg|s=triceps,frontDelts a=kneePushup
push-up-knees-diamond|Pompes diamant sur les genoux|Knee diamond push-up||p=triceps s=chest,frontDelts a=kneePushup
push-up-wall|Pompes contre un mur|Wall push-up||s=triceps,frontDelts a=wallPushup
push-up-incline|Pompes mains surélevées|Incline push-up||s=triceps,frontDelts e=bodyweight,bench a=inclinePushup
push-up-incline-close|Pompes serrées mains surélevées|Incline close-grip push-up||p=triceps s=chest,frontDelts e=bodyweight,bench a=inclinePushup
push-up-decline|Pompes pieds surélevés|Decline push-up|. w|p=chest,frontDelts s=triceps,abs e=bodyweight,bench a=declinePushup
push-up-diamond|Pompes diamant|Diamond push-up|. w|p=triceps s=chest,frontDelts
push-up-diamond-decline|Pompes diamant pieds surélevés|Decline diamond push-up||p=triceps s=chest,frontDelts,abs e=bodyweight,bench a=declinePushup
push-up-close|Pompes mains serrées|Close-grip push-up|. w|p=triceps,chest s=frontDelts,abs
push-up-wide|Pompes larges|Wide push-up||s=triceps,frontDelts
push-up-staggered|Pompes mains décalées|Staggered push-up||side
push-up-archer|Pompes archer|Archer push-up||side a=archerPushup
push-up-typewriter|Pompes machine à écrire|Typewriter push-up||a=archerPushup
push-up-one-arm|Pompes à un bras|One-arm push-up|. neg|side a=oneArmPushup s=triceps,frontDelts,abs,obliques
push-up-one-arm-incline|Pompes à un bras, main surélevée|Incline one-arm push-up||side a=oneArmInclinePushup e=bodyweight,bench s=triceps,frontDelts,abs,obliques
push-up-one-leg|Pompes sur une jambe|Single-leg push-up||side a=oneLegPushup s=triceps,frontDelts,abs,glutes
push-up-explosive|Pompes explosives|Explosive push-up||t=power a=clapPushup
push-up-clap|Pompes claquées|Clap push-up||t=power a=clapPushup
push-up-spiderman|Pompes Spiderman|Spiderman push-up||s=triceps,frontDelts,abs,obliques a=spidermanPushup
push-up-hindu|Pompes hindoues|Hindu push-up||p=chest,frontDelts s=triceps,abs a=hinduPushup
push-up-dive-bomber|Pompes en piqué aller-retour|Dive-bomber push-up||p=chest,frontDelts s=triceps,abs a=hinduPushup
push-up-pseudo-planche|Pompes pseudo-planche|Pseudo planche push-up||p=frontDelts,chest s=triceps,abs a=pseudoPushup
push-up-t|Pompes avec rotation en T|T push-up||s=triceps,frontDelts,obliques a=tPushup
push-up-shoulder-tap|Pompes avec touche d’épaule|Shoulder-tap push-up||s=triceps,frontDelts,abs,obliques a=tapPushup
push-up-knuckle|Pompes sur les poings|Knuckle push-up||s=triceps,frontDelts,forearms
push-up-fingertip|Pompes sur les doigts|Fingertip push-up||s=triceps,frontDelts,forearms
push-up-hand-release|Pompes mains décollées en bas|Hand-release push-up||a=handReleasePushup
push-up-ring|Pompes aux anneaux|Ring push-up|. w|e=bodyweight,rings a=ringPushup
push-up-ring-archer|Pompes archer aux anneaux|Ring archer push-up||side e=bodyweight,rings a=ringPushup
push-up-trx|Pompes aux sangles|Suspension push-up||e=bodyweight,straps a=ringPushup
push-up-trx-feet|Pompes pieds dans les sangles|Feet-suspended push-up||e=bodyweight,straps a=declinePushupStraps
push-up-medball|Pompes une main sur médecine-ball|Medicine-ball push-up||side e=bodyweight,ball a=ballPushup
push-up-ball-feet|Pompes pieds sur swiss ball|Stability-ball decline push-up||e=bodyweight,ball a=ballFeetPushup
push-up-sphinx|Pompes sphinx|Sphinx push-up||p=triceps s=chest,frontDelts,abs a=sphinxPushup
push-up-tiger|Pompes tigre|Tiger-bend push-up||p=triceps s=frontDelts,chest,abs a=sphinxPushup
push-up-scapular|Pompes scapulaires|Scapular push-up||t=isolation p=upperBack s=chest,frontDelts a=scapPushup
push-up-planche|Pompes en planche groupée|Tuck planche push-up||p=frontDelts,chest s=triceps,abs a=planchePushup e=bodyweight
@pikePush|compound|frontDelts|triceps,traps|bodyweight|r|pikePushup
push-up-pike|Pompes piquées|Pike push-up||
push-up-pike-elevated|Pompes piquées pieds surélevés|Elevated pike push-up|. def|e=bodyweight,bench a=pikeElevated

@dip|compound|chest,triceps|frontDelts|dipBars,bodyweight|r|dip
dip|Dips|Dip|. pause neg
dip-weighted|Dips lestés|Weighted dip||e=dipBars,plate m=w
dip-assisted|Dips assistés|Assisted dip||e=machine/band/dipBars m=w a=dipAssisted
dip-upright|Dips buste droit|Upright dip||p=triceps s=chest,frontDelts a=dipUpright
dip-ring|Dips aux anneaux|Ring dip|. w neg|s=frontDelts,abs e=rings,bodyweight a=ringDip
dip-straight-bar|Dips sur barre fixe|Straight-bar dip||e=pullupBar,bodyweight a=barDip
dip-russian|Dips russes|Russian dip||p=triceps,chest s=frontDelts,abs a=dipUpright
dip-korean|Dips coréens|Korean dip||p=frontDelts,chest s=triceps e=pullupBar,bodyweight a=koreanDip
dip-machine|Dips assis à la machine|Seated dip machine||p=triceps,chest e=machine m=w a=dipMachine
@supportHold|hold|triceps,chest|frontDelts,abs|dipBars,bodyweight|t|dipHold
dip-support-hold|Maintien bras tendus aux barres|Dip support hold|
ring-support-hold|Maintien bras tendus aux anneaux|Ring support hold||s=frontDelts,abs,upperBack e=rings,bodyweight a=ringHold
@benchDip|compound|triceps|frontDelts,chest|bench,bodyweight|r|benchDip
dip-bench|Dips sur banc|Bench dip|. w
dip-bench-feet|Dips entre deux bancs|Feet-elevated bench dip|. w|a=benchDipFeet

@ohp|compound|frontDelts|triceps,sideDelts,traps,abs|barbell|w|ohp
ohp|Développé militaire à la barre|Overhead press|. pause
ohp-seated|Développé militaire assis à la barre|Seated barbell overhead press||s=triceps,sideDelts,traps e=barbell,bench a=seatedOhp
ohp-pin|Développé militaire départ sur sécurités|Pin overhead press||a=ohp+pause
ohp-behind-neck|Développé nuque à la barre|Behind-the-neck press||p=frontDelts,sideDelts s=triceps,traps a=ohpBehind
bradford-press|Développé Bradford|Bradford press||p=frontDelts,sideDelts s=triceps,traps a=ohpBehind
sots-press|Développé Sots en bas de squat|Sots press||s=triceps,upperBack,quads,abs a=sotsPress
log-press|Développé militaire au log|Log press||e=other a=ohp
sandbag-press|Développé militaire au sandbag|Sandbag overhead press||e=sandbag a=ohp+sand
smith-shoulder-press|Développé épaules à la Smith|Smith shoulder press||s=triceps,sideDelts e=smith,bench a=seatedOhp+smith
plate-press|Développé militaire au disque|Plate overhead press||s=triceps,sideDelts e=plate a=ohp+plate
viking-press|Viking press à la landmine|Landmine Viking press||e=landmine a=vikingPress
javelin-press|Développé javelot à la barre|Barbell javelin press||side s=triceps,sideDelts,forearms,abs a=ohp+one
z-press|Z-press|Z-press|bb db db+one kb+one|s=triceps,sideDelts,abs a=zPress
@pushPress|power|frontDelts|triceps,quads,glutes|barbell|w|pushPress
push-press|Développé avec élan des jambes|Push press|
push-press|Développé avec élan|Push press|db db+one kb+one kb2|e=
@shoulderDb|compound|frontDelts|triceps,sideDelts|dumbbell,bench|w|dbShoulder
db-shoulder-press|Développé épaules aux haltères|Dumbbell shoulder press|. one alt neutral|a=dbShoulderSeated
db-shoulder-press-standing|Développé épaules debout aux haltères|Standing dumbbell press|. one alt neutral|s=triceps,sideDelts,abs e=dumbbell
half-kneeling-press-db|Développé haltère en chevalier servant|Half-kneeling dumbbell press||side s=triceps,sideDelts,abs e=dumbbell a=halfPress
half-kneeling-press-kb|Développé kettlebell en chevalier servant|Half-kneeling kettlebell press||side s=triceps,sideDelts,abs e=kettlebell a=halfPress+kb
tall-kneeling-press-db|Développé épaules à genoux aux haltères|Tall-kneeling dumbbell press||s=triceps,sideDelts,abs e=dumbbell a=kneelPress
tall-kneeling-press-kb|Développé épaules à genoux aux kettlebells|Tall-kneeling kettlebell press||s=triceps,sideDelts,abs e=kettlebell a=kneelPress+kb
arnold-press|Développé Arnold|Arnold press|. stand one alt|p=frontDelts,sideDelts s=triceps a=arnold
cuban-press|Développé cubain|Cuban press|bb db|p=sideDelts,rearDelts s=frontDelts,triceps e= a=cubanPress
ball-shoulder-press|Développé épaules aux haltères sur swiss ball|Stability-ball shoulder press||s=triceps,sideDelts,abs e=dumbbell,ball a=dbShoulderSeated
@shoulderKb|compound|frontDelts|triceps,sideDelts,abs|kettlebell|w|kbPress|s
kb-press|Développé épaules au kettlebell|Kettlebell overhead press|. seat
kb-press-bottoms-up|Développé kettlebell à l’envers|Bottoms-up kettlebell press|. half|s=triceps,sideDelts,abs,forearms a=kbBottomsUp
kb-press-double|Développé épaules à deux kettlebells|Double-kettlebell overhead press|. alt seat|both a=dbShoulder+kb
@shoulderMachine|compound|frontDelts|triceps,sideDelts|machine|w|dbShoulderSeated+none
machine-shoulder-press|Développé épaules à la machine|Machine shoulder press|. one neutral|a=machineShoulder
plate-loaded-shoulder-press|Développé épaules convergent à disques|Plate-loaded shoulder press|. one|a=machineShoulder
@shoulderCable|compound|frontDelts|triceps,sideDelts,abs|cable|w|dbShoulder+low
cable-shoulder-press|Développé épaules à la poulie|Cable shoulder press|. one
band-shoulder-press|Développé épaules à l’élastique|Band shoulder press|. one|e=band m=r a=dbShoulder+underBand
@landminePress|compound|frontDelts,chest|triceps,abs|barbell,landmine|w|landmine|s
landmine-press|Développé landmine|Landmine press|
landmine-press-two|Développé landmine à deux mains|Two-hand landmine press||both a=landmineTwo
landmine-press-kneeling|Développé landmine en chevalier servant|Half-kneeling landmine press||a=landmineHalf
landmine-press-tall|Développé landmine à genoux, à deux mains|Tall-kneeling landmine press||both a=landmineTall
landmine-push-press|Développé landmine avec élan des jambes|Landmine push press||t=power s=triceps,quads,glutes a=landminePush

@lateral|isolation|sideDelts|traps|dumbbell|w|lateralRaise
lateral-raise|Élévations latérales|Lateral raise|. one alt seat
lateral-raise-bent|Élévations latérales bras fléchis|Bent-arm lateral raise||a=lateralBent
lateral-raise-lu|Élévations latérales jusqu’au-dessus de la tête|Lu raise||s=traps,frontDelts,upperBack a=lateralOverhead
lateral-raise-lean|Élévation latérale penché à un bras|Leaning lateral raise||side a=lateralLean
lateral-raise-lean-cable|Élévation latérale penché à la poulie|Leaning cable lateral raise||side e=cable a=lateralLean+lowFar
lateral-raise-incline|Élévation latérale allongé sur banc incliné|Lying incline lateral raise||side e=dumbbell,bench a=lateralSideLying
lateral-raise-lying|Élévation latérale allongé sur le côté|Side-lying lateral raise||side a=lateralSideLying
lateral-raise-supported|Élévations latérales face à un banc incliné|Chest-supported lateral raise||e=dumbbell,bench a=lateralRaise
lateral-raise-kb|Élévations latérales aux kettlebells|Kettlebell lateral raise||e=kettlebell a=lateralRaise+kb
lateral-raise-plate|Élévations latérales aux disques|Plate lateral raise||e=plate a=lateralRaise+plate
cable-lateral-raise|Élévations latérales à la poulie|Cable lateral raise||side e=cable a=lateralRaise+one+low
cable-lateral-raise-behind|Élévation latérale, poulie derrière le dos|Behind-the-back cable lateral raise||side e=cable a=lateralRaise+one+low
cable-lateral-raise-cross|Élévations latérales aux poulies croisées|Crossed-cable lateral raise||e=cable a=lateralCross
machine-lateral-raise|Élévations latérales à la machine|Machine lateral raise|. one|s=- e=machine a=lateralMachine
band-lateral-raise|Élévations latérales à l’élastique|Band lateral raise|. one|e=band m=r a=lateralRaise+underBand
y-raise|Élévations en Y|Y-raise|cable cable+one band trx|p=sideDelts,upperBack s=traps,frontDelts e= a=yRaise
y-raise-incline|Élévations en Y sur banc incliné aux haltères|Incline dumbbell Y-raise||p=upperBack,sideDelts s=traps,rearDelts e=dumbbell,bench a=proneY
scaption|Élévations en V aux haltères, pouces vers le haut|Dumbbell scaption raise||p=sideDelts,frontDelts a=scaption
lateral-raise-wall|Élévation latérale isométrique contre un mur|Isometric wall lateral raise||side t=hold e=bodyweight m=t a=lateralWall h=isoPush
@frontRaise|isolation|frontDelts|sideDelts|dumbbell|w|frontRaise
front-raise|Élévations frontales|Front raise|. one alt neutral seat incl
front-raise|Élévations frontales|Front raise|bb ez cable cable+one band kb|e=
plate-front-raise|Élévations frontales au disque|Plate front raise||e=plate a=frontRaise+plate
rope-front-raise|Élévations frontales à la corde|Rope front raise||e=cable a=frontRaise+low
plate-bus-driver|Volant au disque|Plate bus driver||s=sideDelts,forearms e=plate m=t a=busDriver h=steering
around-the-world|Tour du monde aux haltères|Dumbbell around the world||p=frontDelts,sideDelts s=chest,traps a=aroundWorld h=aroundWorld
halo|Halo autour de la tête|Halo|kb plate|p=frontDelts,sideDelts s=upperBack,abs e= a=halo h=halo
@rearFly|isolation|rearDelts|upperBack|dumbbell|w|rearFly
rear-delt-fly|Oiseau aux haltères|Rear delt fly|. one
rear-delt-fly-seated|Oiseau assis aux haltères|Seated rear delt fly||e=dumbbell,bench a=rearFlySeated
rear-delt-fly-supported|Oiseau buste appuyé aux haltères|Chest-supported rear delt fly|. one|e=dumbbell,bench a=rearFlySupported
rear-delt-fly-lying|Oiseau allongé sur le côté|Side-lying rear delt fly||side a=lateralSideLying
cable-rear-delt|Oiseau à la poulie|Cable rear delt fly|. one|e=cable a=rearCable
cable-rear-delt-bent|Oiseau buste penché à la poulie basse|Bent-over cable rear delt fly|. one|e=cable a=rearFly+low
reverse-pec-deck|Oiseau à la machine|Reverse pec deck|. one|e=machine a=pecDeckReverse
reverse-fly|Oiseau|Reverse fly|ring trx|e= m=r s=upperBack,abs a=ringRearFly
@rearRow|compound|rearDelts|upperBack,biceps|dumbbell|w|rearRow
rear-delt-row|Rowing coudes écartés|Rear delt row|bb db db+one cable cable+one smith|e=
rear-delt-row-supported|Rowing coudes écartés buste appuyé aux haltères|Chest-supported rear delt row||e=dumbbell,bench a=supportedRow
@facePull|isolation|rearDelts|upperBack,traps|cable|w|facePull
face-pull|Tirage visage|Face pull|. one
face-pull-kneeling|Tirage visage à genoux|Kneeling face pull||a=facePullKneel
face-pull-seated|Tirage visage assis|Seated face pull||e=cable,bench a=facePullSeated
face-pull-lying|Tirage visage allongé au sol|Lying face pull||a=facePullLying
face-pull-band|Tirage visage à l’élastique|Band face pull||e=band m=r a=facePull+faceBand
face-pull-press|Tirage visage suivi d’un développé|Face pull to press||p=rearDelts,frontDelts s=upperBack,traps,triceps a=facePullPress
face-pull-press-band|Tirage visage suivi d’un développé à l’élastique|Band face pull to press||p=rearDelts,frontDelts s=upperBack,traps,triceps e=band m=r a=facePullPress+faceBand
face-pull|Tirage visage|Face pull|ring trx|e= m=r s=upperBack,biceps a=ringFacePull
@pullApart|isolation|rearDelts,upperBack||band|r|pullApart
band-pull-apart|Écarté arrière à l’élastique|Band pull-apart|
band-pull-apart-reverse|Écarté arrière à l’élastique, paumes vers le haut|Underhand band pull-apart|
band-pull-apart-overhead|Écarté arrière à l’élastique au-dessus de la tête|Overhead band pull-apart||s=sideDelts,lats a=pullApartOverhead
@uprightRow|compound|sideDelts,traps|biceps|barbell/ezBar|w|uprightRow
upright-row|Tirage menton|Upright row|. wide
upright-row|Tirage menton|Upright row|db db+one cable kb smith band|e=
@shrug|isolation|traps|forearms|dumbbell|w|shrug
db-shrug|Haussements d’épaules aux haltères|Dumbbell shrug|. one seat
barbell-shrug|Haussements d’épaules à la barre|Barbell shrug|. snatch|e=barbell a=shrug+bar
barbell-shrug-behind|Haussements d’épaules barre dans le dos|Behind-the-back barbell shrug||e=barbell a=shrug+bar
shrug|Haussements d’épaules|Shrug|smith cable trap kb2 mach|e=
shrug-incline|Haussements d’épaules buste appuyé aux haltères|Chest-supported dumbbell shrug||p=traps,upperBack e=dumbbell,bench a=shrugIncline
shrug-overhead|Haussements d’épaules bras levés à la barre|Overhead barbell shrug||s=frontDelts,upperBack e=barbell a=shrugOverhead
kelso-shrug|Resserrement d’omoplates buste penché à la barre|Barbell Kelso shrug||p=upperBack,traps e=barbell a=kelso h=kelso
@rotation|isolation|rearDelts||cable/band|w|externalRotation|s
external-rotation|Rotation externe de l’épaule|External rotation|
external-rotation-lying|Rotation externe allongé sur le côté à l’haltère|Side-lying dumbbell external rotation||e=dumbbell a=rotationLying
external-rotation-knee|Rotation externe assis, coude sur le genou|Elbow-on-knee external rotation||e=dumbbell,bench a=rotationKnee
external-rotation-90|Rotation externe bras à l’horizontale|90-degree external rotation|cable band db|e= a=rotation90
internal-rotation|Rotation interne de l’épaule|Internal rotation||p=frontDelts s=chest a=internalRotation
internal-rotation-90|Rotation interne bras à l’horizontale|90-degree internal rotation|cable band|p=frontDelts s=chest e= a=rotation90in
@proneRaise|isolation|upperBack,rearDelts|traps|bodyweight|r|proneY
prone-y-raise|Élévations en Y allongé sur le ventre|Prone Y-raise|. w
prone-t-raise|Élévations en T allongé sur le ventre|Prone T-raise|. w|p=rearDelts,upperBack a=proneT
prone-w-raise|Élévations en W allongé sur le ventre|Prone W-raise||p=rearDelts,upperBack a=proneW
wall-slide|Glissés des bras contre un mur|Wall slide|. mini|t=mobility h=wallSlide s=frontDelts,traps a=wallSlide
serratus-punch|Poussée d’omoplates allongé|Serratus punch|db1 kb cable|e= h=serratus p=chest s=frontDelts a=serratus
`
