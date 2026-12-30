// Chest, dips and shoulders. See build.ts for how to read the table.
export default `
@bench|compound|chest|triceps,frontDelts|barbell,bench|w|benchPress
bench-press|Développé couché à la barre|Barbell bench press|. pause wide bands chains tempo half1 speed neg wide+pause|
bench-press-reverse|Développé couché à la barre prise inversée|Reverse-grip barbell bench press|. pause|s=triceps,frontDelts,biceps
bench-press-close|Développé couché prise serrée|Close-grip bench press|. pause tempo bands chains|p=triceps s=chest,frontDelts
bench-press-close-ez|Développé couché prise serrée à la barre EZ|Close-grip EZ-bar bench press||p=triceps s=chest,frontDelts e=ezBar,bench a=benchPress+ez
bench-press-incline|Développé incliné à la barre|Incline barbell bench press|. pause close tempo half1 wide bands|p=chest,frontDelts s=triceps a=inclinePress
bench-press-incline-reverse|Développé incliné à la barre prise inversée|Reverse-grip incline barbell bench press||p=chest,frontDelts s=triceps,biceps a=inclinePress
bench-press-decline|Développé décliné à la barre|Decline barbell bench press|. pause close tempo wide|a=declinePress
bench-press-larsen|Développé couché Larsen, jambes tendues|Larsen press|. pause close|s=triceps,frontDelts,abs a=larsenPress
bench-press-spoto|Développé couché Spoto, arrêt au-dessus de la poitrine|Spoto press||a=benchPress+pause
bench-press-pin|Développé couché départ sur sécurités|Pin bench press||s=triceps,frontDelts a=benchPress+pause
bench-press-board|Développé couché sur planche|Board press||p=triceps,chest s=frontDelts e=barbell,bench,other
swiss-bar-bench|Développé couché à la barre suisse|Swiss bar bench press|. pause close|p=chest,triceps s=frontDelts
swiss-bar-incline|Développé incliné à la barre suisse|Swiss bar incline press|. pause close|p=chest,frontDelts s=triceps a=inclinePress
smith-bench|Développé couché à la Smith|Smith machine bench press|. pause wide tempo|e=smith,bench a=benchPress+smith
smith-bench-close|Développé couché prise serrée à la Smith|Smith machine close-grip bench press|. pause|p=triceps s=chest,frontDelts e=smith,bench a=benchPress+smith
smith-incline|Développé incliné à la Smith|Smith machine incline press|. pause close wide tempo|p=chest,frontDelts s=triceps e=smith,bench a=inclinePress+smith
smith-decline|Développé décliné à la Smith|Smith machine decline press|. pause close|e=smith,bench a=declinePress+smith

@benchDb|compound|chest|triceps,frontDelts|dumbbell,bench|w|dbBench
db-bench-press|Développé couché aux haltères|Dumbbell bench press|. one alt neutral pause tempo half1 neutral+one|
db-incline-press|Développé incliné aux haltères|Incline dumbbell press|. one alt neutral pause tempo half1 neutral+one|p=chest,frontDelts s=triceps a=dbIncline
db-low-incline-press|Développé aux haltères faiblement incliné|Low-incline dumbbell press|. one alt neutral pause|p=chest s=frontDelts,triceps a=dbIncline
db-high-incline-press|Développé aux haltères fortement incliné|High-incline dumbbell press|. one alt neutral|p=frontDelts,chest s=triceps a=dbHighIncline
db-decline-press|Développé décliné aux haltères|Decline dumbbell press|. neutral one alt pause|a=declinePress+db
db-squeeze-press|Développé haltères collés|Dumbbell squeeze press||a=dbBench+pause
db-squeeze-press-incline|Développé incliné haltères collés|Incline dumbbell squeeze press||p=chest,frontDelts s=triceps a=dbIncline+pause
kb-bench-press|Développé couché aux kettlebells|Kettlebell bench press|. one alt neutral pause|e=kettlebell,bench a=dbBench+kb
kb-incline-press|Développé incliné aux kettlebells|Incline kettlebell press|. one alt pause|p=chest,frontDelts s=triceps e=kettlebell,bench a=dbIncline+kb
ball-db-press|Développé aux haltères sur swiss ball|Stability-ball dumbbell press|. one alt neutral|s=triceps,frontDelts,abs e=dumbbell,ball a=ballPress

@floorPress|compound|chest,triceps|frontDelts||w|floorPress
floor-press|Développé au sol|Floor press|bb bb+close bb+pause db=db-floor-press db+one db+alt kb kb+one smith bb+wide bb+tempo bb+chains bb+bands db+neutral db+pause db+tempo kb+alt kb+pause smith+close|
bridge-floor-press|Développé au sol en pont fessier|Glute-bridge floor press|bb db kb kb+one db+one db+alt|s=frontDelts,glutes a=bridgePress

@chestMachine|compound|chest|triceps,frontDelts|machine|w|machinePress
machine-chest-press|Développé assis à la machine|Machine chest press|. one neutral alt pause tempo half1 wide close|
machine-incline-press|Développé incliné à la machine|Machine incline press|. one neutral pause tempo alt|p=chest,frontDelts s=triceps a=machineIncline
machine-decline-press|Développé décliné à la machine|Machine decline press|. one neutral pause|a=machineDecline
plate-loaded-chest-press|Développé convergent à disques|Plate-loaded chest press|. one alt pause tempo neutral|
plate-loaded-incline-press|Développé incliné convergent à disques|Plate-loaded incline press|. one alt pause tempo neutral|p=chest,frontDelts s=triceps a=machineIncline
machine-lying-press|Développé couché à la machine|Lying machine chest press||a=benchPress+smith

@chestCable|compound|chest|triceps,frontDelts|cable|w|cablePress
cable-press|Développé debout à la poulie|Standing cable chest press|. one alt split one+split pause|s=triceps,frontDelts,abs
cable-press-seated|Développé assis à la poulie|Seated cable chest press|. one alt pause|e=cable,bench a=machinePress+rear
cable-press-kneeling|Développé à la poulie en chevalier servant|Half-kneeling cable chest press|one tall|s=triceps,frontDelts,abs a=cablePressHalf
cable-bench-press|Développé couché à la poulie|Cable bench press|. one pause alt|e=cable,bench a=dbBench+lowRear
cable-incline-press|Développé incliné à la poulie|Incline cable press|. one pause alt|p=chest,frontDelts s=triceps e=cable,bench a=dbIncline+lowRear
band-press|Développé debout à l’élastique|Standing band chest press|. one alt split one+split one+half tall|e=band m=r a=cablePress+bandRear
band-bench-press|Développé couché à l’élastique|Band bench press|. one alt pause|e=band,bench m=r a=dbBench+lowBand

@fly|isolation|chest|frontDelts|dumbbell,bench|w|fly
db-fly|Écarté couché aux haltères|Dumbbell fly|. one alt pause tempo|
db-incline-fly|Écarté incliné aux haltères|Incline dumbbell fly|. one pause tempo|s=frontDelts
db-decline-fly|Écarté décliné aux haltères|Decline dumbbell fly|. pause|
db-floor-fly|Écarté au sol aux haltères|Dumbbell floor fly|. one|e=dumbbell a=floorFly
kb-floor-fly|Écarté au sol aux kettlebells|Kettlebell floor fly|. one|e=kettlebell a=floorFly+kb
ball-db-fly|Écarté aux haltères sur swiss ball|Stability-ball dumbbell fly||s=frontDelts,abs e=dumbbell,ball
db-press-fly|Écarté-développé aux haltères|Dumbbell press-fly||s=frontDelts,triceps
cable-bench-fly|Écarté couché à la poulie|Cable bench fly|. one pause|e=cable,bench a=flyCable
cable-incline-fly|Écarté incliné à la poulie|Incline cable fly|. one pause|s=frontDelts e=cable,bench a=flyCable
@cableFly|isolation|chest|frontDelts|cable|w|cableFly
cable-fly|Écarté à la poulie|Cable fly|. one pause half1 split alt half tall|
cable-fly-low|Écarté poulie basse|Low-to-high cable fly|. one pause split half|p=chest,frontDelts s=- a=cableFlyLow
cable-fly-high|Écarté poulie haute|High-to-low cable fly|. one pause split tall|a=cableFlyHigh
cable-fly-seated|Écarté assis à la poulie|Seated cable fly|. one|e=cable,bench a=cableFlySeated
band-fly|Écarté à l’élastique|Band fly|. one pause split tall|e=band m=r a=cableFly+sideBand
svend-press|Svend press au disque|Plate Svend press||e=plate h=svend a=svend
@pecDeck|isolation|chest|frontDelts|machine|w|pecDeck
pec-deck|Butterfly à la machine|Pec deck|. one pause half1 tempo alt|
@ringFly|compound|chest|frontDelts,abs|rings|r|ringFly
ring-fly|Écarté aux anneaux|Ring fly||
trx-fly|Écarté aux sangles|Suspension fly||e=straps
slider-fly|Écarté en position de pompe sur patins|Slider fly||e=other a=sliderFly

@pushup|compound|chest|triceps,frontDelts,abs|bodyweight|r|pushup
push-up|Pompes|Push-up|. pause def neg tempo half1 top bot pulse chains|
push-up-weighted|Pompes lestées|Weighted push-up|. pause tempo def|e=bodyweight,plate m=w
push-up-band|Pompes avec élastique|Banded push-up|. pause close wide|e=bodyweight,band a=pushup+backBand
push-up-knees|Pompes sur les genoux|Knee push-up|. neg pause wide close tempo|s=triceps,frontDelts a=kneePushup
push-up-knees-diamond|Pompes diamant sur les genoux|Knee diamond push-up||p=triceps s=chest,frontDelts a=kneePushup
push-up-wall|Pompes contre un mur|Wall push-up|. one pause close wide|s=triceps,frontDelts a=wallPushup
push-up-incline|Pompes mains surélevées|Incline push-up|. pause neg tempo wide|s=triceps,frontDelts e=bodyweight,bench a=inclinePushup
push-up-incline-close|Pompes serrées mains surélevées|Incline close-grip push-up||p=triceps s=chest,frontDelts e=bodyweight,bench a=inclinePushup
push-up-decline|Pompes pieds surélevés|Decline push-up|. w pause wide close tempo|p=chest,frontDelts s=triceps,abs e=bodyweight,bench a=declinePushup
push-up-diamond|Pompes diamant|Diamond push-up|. w pause tempo neg|p=triceps s=chest,frontDelts
push-up-diamond-decline|Pompes diamant pieds surélevés|Decline diamond push-up||p=triceps s=chest,frontDelts,abs e=bodyweight,bench a=declinePushup
push-up-close|Pompes mains serrées|Close-grip push-up|. w pause tempo|p=triceps,chest s=frontDelts,abs
push-up-wide|Pompes larges|Wide push-up|. pause w tempo|s=triceps,frontDelts
push-up-staggered|Pompes mains décalées|Staggered push-up||side
push-up-archer|Pompes archer|Archer push-up|. neg pause|side a=archerPushup
push-up-typewriter|Pompes machine à écrire|Typewriter push-up||a=archerPushup
push-up-one-arm|Pompes à un bras|One-arm push-up|. neg|side a=oneArmPushup s=triceps,frontDelts,abs,obliques
push-up-one-arm-incline|Pompes à un bras, main surélevée|Incline one-arm push-up||side a=oneArmInclinePushup e=bodyweight,bench s=triceps,frontDelts,abs,obliques
push-up-one-leg|Pompes sur une jambe|Single-leg push-up||side a=oneLegPushup s=triceps,frontDelts,abs,glutes
push-up-explosive|Pompes explosives|Explosive push-up||t=power a=clapPushup
push-up-clap|Pompes claquées|Clap push-up||t=power a=clapPushup
push-up-spiderman|Pompes Spiderman|Spiderman push-up|. w|s=triceps,frontDelts,abs,obliques a=spidermanPushup
push-up-hindu|Pompes hindoues|Hindu push-up||p=chest,frontDelts s=triceps,abs a=hinduPushup
push-up-dive-bomber|Pompes en piqué aller-retour|Dive-bomber push-up||p=chest,frontDelts s=triceps,abs a=hinduPushup
push-up-pseudo-planche|Pompes pseudo-planche|Pseudo planche push-up|. pause w|p=frontDelts,chest s=triceps,abs a=pseudoPushup
push-up-t|Pompes avec rotation en T|T push-up||s=triceps,frontDelts,obliques a=tPushup
push-up-shoulder-tap|Pompes avec touche d’épaule|Shoulder-tap push-up||s=triceps,frontDelts,abs,obliques a=tapPushup
push-up-knuckle|Pompes sur les poings|Knuckle push-up|. close|s=triceps,frontDelts,forearms
push-up-fingertip|Pompes sur les doigts|Fingertip push-up||s=triceps,frontDelts,forearms
push-up-hand-release|Pompes mains décollées en bas|Hand-release push-up|. w wide|a=handReleasePushup
push-up-ring|Pompes aux anneaux|Ring push-up|. w pause neg tempo|e=bodyweight,rings a=ringPushup
push-up-ring-archer|Pompes archer aux anneaux|Ring archer push-up||side e=bodyweight,rings a=ringPushup
push-up-trx|Pompes aux sangles|Suspension push-up|. pause neutral|e=bodyweight,straps a=ringPushup
push-up-trx-feet|Pompes pieds dans les sangles|Feet-suspended push-up|. pause close w|e=bodyweight,straps a=declinePushupStraps
push-up-medball|Pompes une main sur médecine-ball|Medicine-ball push-up||side e=bodyweight,ball a=ballPushup
push-up-ball-feet|Pompes pieds sur swiss ball|Stability-ball decline push-up|. pause close|e=bodyweight,ball a=ballFeetPushup
push-up-sphinx|Pompes sphinx|Sphinx push-up||p=triceps s=chest,frontDelts,abs a=sphinxPushup
push-up-tiger|Pompes tigre|Tiger-bend push-up||p=triceps s=frontDelts,chest,abs a=sphinxPushup
push-up-scapular|Pompes scapulaires|Scapular push-up|. w pause|t=isolation p=upperBack s=chest,frontDelts a=scapPushup
push-up-planche|Pompes en planche groupée|Tuck planche push-up||p=frontDelts,chest s=triceps,abs a=planchePushup e=bodyweight
@pikePush|compound|frontDelts|triceps,traps|bodyweight|r|pikePushup
push-up-pike|Pompes piquées|Pike push-up|. pause tempo neg w|
push-up-pike-elevated|Pompes piquées pieds surélevés|Elevated pike push-up|. def pause w neg tempo|e=bodyweight,bench a=pikeElevated

@dip|compound|chest,triceps|frontDelts|dipBars,bodyweight|r|dip
dip|Dips|Dip|. pause neg tempo half1 bot top wide|
dip-weighted|Dips lestés|Weighted dip|. pause tempo neg chains|e=dipBars,plate m=w
dip-assisted|Dips assistés|Assisted dip|. pause neg|e=machine/band/dipBars m=w a=dipAssisted
dip-upright|Dips buste droit|Upright dip||p=triceps s=chest,frontDelts a=dipUpright
dip-ring|Dips aux anneaux|Ring dip|. w neg pause tempo|s=frontDelts,abs e=rings,bodyweight a=ringDip
dip-straight-bar|Dips sur barre fixe|Straight-bar dip||e=pullupBar,bodyweight a=barDip
dip-russian|Dips russes|Russian dip||p=triceps,chest s=frontDelts,abs a=dipUpright
dip-korean|Dips coréens|Korean dip||p=frontDelts,chest s=triceps e=pullupBar,bodyweight a=koreanDip
dip-machine|Dips assis à la machine|Seated dip machine|. pause close wide|p=triceps,chest e=machine m=w a=dipMachine
@supportHold|hold|triceps,chest|frontDelts,abs|dipBars,bodyweight|t|dipHold
dip-support-hold|Maintien bras tendus aux barres|Dip support hold|
ring-support-hold|Maintien bras tendus aux anneaux|Ring support hold||s=frontDelts,abs,upperBack e=rings,bodyweight a=ringHold
@benchDip|compound|triceps|frontDelts,chest|bench,bodyweight|r|benchDip
dip-bench|Dips sur banc|Bench dip|. w pause tempo neg|
dip-bench-feet|Dips entre deux bancs|Feet-elevated bench dip|. w|a=benchDipFeet

@ohp|compound|frontDelts|triceps,sideDelts,traps,abs|barbell|w|ohp
ohp|Développé militaire à la barre|Overhead press|. pause tempo half1 close wide bands chains neg|
ohp-seated|Développé militaire assis à la barre|Seated barbell overhead press|. pause tempo|s=triceps,sideDelts,traps e=barbell,bench a=seatedOhp
ohp-pin|Développé militaire départ sur sécurités|Pin overhead press||a=ohp+pause
ohp-behind-neck|Développé nuque à la barre|Behind-the-neck press||p=frontDelts,sideDelts s=triceps,traps a=ohpBehind
bradford-press|Développé Bradford|Bradford press||p=frontDelts,sideDelts s=triceps,traps a=ohpBehind
sots-press|Développé Sots en bas de squat|Sots press||s=triceps,upperBack,quads,abs a=sotsPress
log-press|Développé militaire au log|Log press|. seat|e=other a=ohp
sandbag-press|Développé militaire au sandbag|Sandbag overhead press|. pause half tall|e=sandbag a=ohp+sand
smith-shoulder-press|Développé épaules à la Smith|Smith shoulder press|. pause tempo half1|s=triceps,sideDelts e=smith,bench a=seatedOhp+smith
plate-press|Développé militaire au disque|Plate overhead press|. seat tall half|s=triceps,sideDelts e=plate a=ohp+plate
viking-press|Viking press à la landmine|Landmine Viking press||e=landmine a=vikingPress
javelin-press|Développé javelot à la barre|Barbell javelin press||side s=triceps,sideDelts,forearms,abs a=ohp+one
z-press|Z-press|Z-press|bb db db+one kb+one bb+pause kb2 db+alt swiss|s=triceps,sideDelts,abs a=zPress
@pushPress|power|frontDelts|triceps,quads,glutes|barbell|w|pushPress
push-press|Développé avec élan des jambes|Push press|. bands|
push-press|Développé avec élan|Push press|db db+one kb+one kb2 kb2+alt axle sand|e=
@shoulderDb|compound|frontDelts|triceps,sideDelts|dumbbell,bench|w|dbShoulder
db-shoulder-press|Développé épaules aux haltères|Dumbbell shoulder press|. one alt neutral pause tempo half1 neutral+one|a=dbShoulderSeated
db-shoulder-press-standing|Développé épaules debout aux haltères|Standing dumbbell press|. one alt neutral pause tempo neutral+one split|s=triceps,sideDelts,abs e=dumbbell
half-kneeling-press-db|Développé haltère en chevalier servant|Half-kneeling dumbbell press|. neutral pause|side s=triceps,sideDelts,abs e=dumbbell a=halfPress
half-kneeling-press-kb|Développé kettlebell en chevalier servant|Half-kneeling kettlebell press|. pause|side s=triceps,sideDelts,abs e=kettlebell a=halfPress+kb
tall-kneeling-press-db|Développé épaules à genoux aux haltères|Tall-kneeling dumbbell press|. one alt neutral|s=triceps,sideDelts,abs e=dumbbell a=kneelPress
tall-kneeling-press-kb|Développé épaules à genoux aux kettlebells|Tall-kneeling kettlebell press|. one alt|s=triceps,sideDelts,abs e=kettlebell a=kneelPress+kb
arnold-press|Développé Arnold|Arnold press|. stand one alt pause tempo alt+stand one+stand tall half|p=frontDelts,sideDelts s=triceps a=arnold
cuban-press|Développé cubain|Cuban press|bb db|p=sideDelts,rearDelts s=frontDelts,triceps e= a=cubanPress
ball-shoulder-press|Développé épaules aux haltères sur swiss ball|Stability-ball shoulder press||s=triceps,sideDelts,abs e=dumbbell,ball a=dbShoulderSeated
@shoulderKb|compound|frontDelts|triceps,sideDelts,abs|kettlebell|w|kbPress|s
kb-press|Développé épaules au kettlebell|Kettlebell overhead press|. seat pause tempo split tall sl|
kb-press-bottoms-up|Développé kettlebell à l’envers|Bottoms-up kettlebell press|. half tall seat|s=triceps,sideDelts,abs,forearms a=kbBottomsUp
kb-press-double|Développé épaules à deux kettlebells|Double-kettlebell overhead press|. alt seat pause tempo tall|both a=dbShoulder+kb
@shoulderMachine|compound|frontDelts|triceps,sideDelts|machine|w|dbShoulderSeated+none
machine-shoulder-press|Développé épaules à la machine|Machine shoulder press|. one neutral pause tempo alt wide half1|a=machineShoulder
plate-loaded-shoulder-press|Développé épaules convergent à disques|Plate-loaded shoulder press|. one pause tempo alt neutral|a=machineShoulder
@shoulderCable|compound|frontDelts|triceps,sideDelts,abs|cable|w|dbShoulder+low
cable-shoulder-press|Développé épaules à la poulie|Cable shoulder press|. one half tall seat alt one+half one+seat|
band-shoulder-press|Développé épaules à l’élastique|Band shoulder press|. one half tall seat alt one+half|e=band m=r a=dbShoulder+underBand
@landminePress|compound|frontDelts,chest|triceps,abs|barbell,landmine|w|landmine|s
landmine-press|Développé landmine|Landmine press|. pause split tempo|
landmine-press-two|Développé landmine à deux mains|Two-hand landmine press|. pause split tempo|both a=landmineTwo
landmine-press-kneeling|Développé landmine en chevalier servant|Half-kneeling landmine press|. pause|a=landmineHalf
landmine-press-tall|Développé landmine à genoux, à deux mains|Tall-kneeling landmine press||both a=landmineTall
landmine-push-press|Développé landmine avec élan des jambes|Landmine push press||t=power s=triceps,quads,glutes a=landminePush

@lateral|isolation|sideDelts|traps|dumbbell|w|lateralRaise
lateral-raise|Élévations latérales|Lateral raise|. one alt seat pause tempo half1 one+seat alt+seat bot top tall half|
lateral-raise-bent|Élévations latérales bras fléchis|Bent-arm lateral raise|. seat one|a=lateralBent
lateral-raise-lu|Élévations latérales jusqu’au-dessus de la tête|Lu raise||s=traps,frontDelts,upperBack a=lateralOverhead
lateral-raise-lean|Élévation latérale penché à un bras|Leaning lateral raise|. pause|side a=lateralLean
lateral-raise-lean-cable|Élévation latérale penché à la poulie|Leaning cable lateral raise|. pause|side e=cable a=lateralLean+lowFar
lateral-raise-incline|Élévation latérale allongé sur banc incliné|Lying incline lateral raise||side e=dumbbell,bench a=lateralSideLying
lateral-raise-lying|Élévation latérale allongé sur le côté|Side-lying lateral raise||side a=lateralSideLying
lateral-raise-supported|Élévations latérales face à un banc incliné|Chest-supported lateral raise||e=dumbbell,bench a=lateralRaise
lateral-raise-kb|Élévations latérales aux kettlebells|Kettlebell lateral raise|. one|e=kettlebell a=lateralRaise+kb
lateral-raise-plate|Élévations latérales aux disques|Plate lateral raise||e=plate a=lateralRaise+plate
cable-lateral-raise|Élévations latérales à la poulie|Cable lateral raise|. pause half1 tall half seat|side e=cable a=lateralRaise+one+low
cable-lateral-raise-behind|Élévation latérale, poulie derrière le dos|Behind-the-back cable lateral raise|. pause|side e=cable a=lateralRaise+one+low
cable-lateral-raise-cross|Élévations latérales aux poulies croisées|Crossed-cable lateral raise||e=cable a=lateralCross
machine-lateral-raise|Élévations latérales à la machine|Machine lateral raise|. one pause tempo half1|s=- e=machine a=lateralMachine
band-lateral-raise|Élévations latérales à l’élastique|Band lateral raise|. one pause pulse seat alt|e=band m=r a=lateralRaise+underBand
y-raise|Élévations en Y|Y-raise|cable cable+one band|p=sideDelts,upperBack s=traps,frontDelts e= a=yRaise
y-raise|Élévations en Y|Y-raise|trx|p=sideDelts,upperBack s=traps,frontDelts e= m=r a=yRaise+none+strapsTop
y-raise-incline|Élévations en Y sur banc incliné aux haltères|Incline dumbbell Y-raise||p=upperBack,sideDelts s=traps,rearDelts e=dumbbell,bench a=proneY+db
scaption|Élévations en V aux haltères, pouces vers le haut|Dumbbell scaption raise||p=sideDelts,frontDelts a=scaption
lateral-raise-wall|Élévation latérale isométrique contre un mur|Isometric wall lateral raise||side t=hold e=bodyweight m=t a=lateralWall h=isoPush
@frontRaise|isolation|frontDelts|sideDelts|dumbbell|w|frontRaise
front-raise|Élévations frontales|Front raise|. one alt neutral seat incl pause tempo tall one+seat alt+seat|
front-raise|Élévations frontales|Front raise|bb ez cable cable+one band kb bb+wide bb+seat bb+close cable+seat band+one kb+one kb+alt cable+tall|e=
plate-front-raise|Élévations frontales au disque|Plate front raise|. pause seat|e=plate a=frontRaise+plate
rope-front-raise|Élévations frontales à la corde|Rope front raise||e=cable a=frontRaise+low
plate-bus-driver|Volant au disque|Plate bus driver||s=sideDelts,forearms e=plate m=t a=busDriver h=steering
around-the-world|Tour du monde aux haltères|Dumbbell around the world||p=frontDelts,sideDelts s=chest,traps a=aroundWorld h=aroundWorld
halo|Halo autour de la tête|Halo|kb plate|p=frontDelts,sideDelts s=upperBack,abs e= a=halo h=halo
@rearFly|isolation|rearDelts|upperBack|dumbbell|w|rearFly
rear-delt-fly|Oiseau aux haltères|Rear delt fly|. one pause tempo half1 alt|
rear-delt-fly-seated|Oiseau assis aux haltères|Seated rear delt fly|. one alt pause|e=dumbbell,bench a=rearFlySeated
rear-delt-fly-supported|Oiseau buste appuyé aux haltères|Chest-supported rear delt fly|. one pause tempo|e=dumbbell,bench a=rearFlySupported
rear-delt-fly-lying|Oiseau allongé sur le côté|Side-lying rear delt fly||side a=lateralSideLying
cable-rear-delt|Oiseau à la poulie|Cable rear delt fly|. one pause tall seat half1|e=cable a=rearCable
cable-rear-delt-bent|Oiseau buste penché à la poulie basse|Bent-over cable rear delt fly|. one pause|e=cable a=rearFly+low
reverse-pec-deck|Oiseau à la machine|Reverse pec deck|. one pause tempo half1 neutral|e=machine a=pecDeckReverse
reverse-fly|Oiseau|Reverse fly|ring trx|e= m=r s=upperBack,abs a=ringRearFly
@rearRow|compound|rearDelts|upperBack,biceps|dumbbell|w|rearRow
rear-delt-row|Rowing coudes écartés|Rear delt row|bb db db+one cable cable+one smith kb band ez|e=
rear-delt-row-supported|Rowing coudes écartés buste appuyé aux haltères|Chest-supported rear delt row||e=dumbbell,bench a=supportedRow
@facePull|isolation|rearDelts|upperBack,traps|cable|w|facePull
face-pull|Tirage visage|Face pull|. one pause half split sup one+half tempo|
face-pull-kneeling|Tirage visage à genoux|Kneeling face pull||a=facePullKneel
face-pull-seated|Tirage visage assis|Seated face pull||e=cable,bench a=facePullSeated
face-pull-lying|Tirage visage allongé au sol|Lying face pull||a=facePullLying
face-pull-band|Tirage visage à l’élastique|Band face pull|. pause tall half one|e=band m=r a=facePull+faceBand
face-pull-press|Tirage visage suivi d’un développé|Face pull to press||p=rearDelts,frontDelts s=upperBack,traps,triceps a=facePullPress
face-pull-press-band|Tirage visage suivi d’un développé à l’élastique|Band face pull to press||p=rearDelts,frontDelts s=upperBack,traps,triceps e=band m=r a=facePullPress+faceBand
face-pull|Tirage visage|Face pull|ring trx|e= m=r s=upperBack,biceps a=ringFacePull
@pullApart|isolation|rearDelts,upperBack||band|r|pullApart
band-pull-apart|Écarté arrière à l’élastique|Band pull-apart|. pause seat tall one|
band-pull-apart-reverse|Écarté arrière à l’élastique, paumes vers le haut|Underhand band pull-apart|
band-pull-apart-overhead|Écarté arrière à l’élastique au-dessus de la tête|Overhead band pull-apart||s=sideDelts,lats a=pullApartOverhead
@uprightRow|compound|sideDelts,traps|biceps|barbell/ezBar|w|uprightRow
upright-row|Tirage menton|Upright row|. wide pause close|
upright-row|Tirage menton|Upright row|db db+one cable kb smith band cable+rope cable+one kb+one plate sand|e=
@shrug|isolation|traps|forearms|dumbbell|w|shrug
db-shrug|Haussements d’épaules aux haltères|Dumbbell shrug|. one seat pause alt neutral tempo|
barbell-shrug|Haussements d’épaules à la barre|Barbell shrug|. snatch pause wide close tempo|e=barbell a=shrug+bar
barbell-shrug-behind|Haussements d’épaules barre dans le dos|Behind-the-back barbell shrug||e=barbell a=shrug+bar
shrug|Haussements d’épaules|Shrug|smith cable trap kb2 mach smith+pause cable+one trap+pause band sand plate mach+one|e=
shrug-incline|Haussements d’épaules buste appuyé aux haltères|Chest-supported dumbbell shrug|. pause one|p=traps,upperBack e=dumbbell,bench a=shrugIncline
shrug-overhead|Haussements d’épaules bras levés à la barre|Overhead barbell shrug||s=frontDelts,upperBack e=barbell a=shrugOverhead
kelso-shrug|Resserrement d’omoplates buste penché à la barre|Barbell Kelso shrug||p=upperBack,traps e=barbell a=kelso h=kelso
@rotation|isolation|rearDelts||cable/band|w|externalRotation|s
external-rotation|Rotation externe de l’épaule|External rotation|. half|
external-rotation-lying|Rotation externe allongé sur le côté à l’haltère|Side-lying dumbbell external rotation||e=dumbbell a=rotationLying
external-rotation-knee|Rotation externe assis, coude sur le genou|Elbow-on-knee external rotation||e=dumbbell,bench a=rotationKnee
external-rotation-90|Rotation externe bras à l’horizontale|90-degree external rotation|cable band db|e= a=rotation90
internal-rotation|Rotation interne de l’épaule|Internal rotation||p=frontDelts s=chest a=internalRotation
internal-rotation-90|Rotation interne bras à l’horizontale|90-degree internal rotation|cable band|p=frontDelts s=chest e= a=rotation90in
@proneRaise|isolation|upperBack,rearDelts|traps|bodyweight|r|proneY
prone-y-raise|Élévations en Y allongé sur le ventre|Prone Y-raise|. w pause|
prone-t-raise|Élévations en T allongé sur le ventre|Prone T-raise|. w pause|p=rearDelts,upperBack a=proneT
prone-w-raise|Élévations en W allongé sur le ventre|Prone W-raise||p=rearDelts,upperBack a=proneW
wall-slide|Glissés des bras contre un mur|Wall slide|. mini band|t=mobility h=wallSlide s=frontDelts,traps a=wallSlide
serratus-punch|Poussée d’omoplates allongé|Serratus punch|db1 kb cable|e= h=serratus p=chest s=frontDelts a=serratus
`
