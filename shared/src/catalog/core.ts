// Abs, trunk, skills on the hands, carries. See build.ts for how to read the table.
export default `
@plank|hold|abs|obliques,lowerBack|bodyweight|t|plank
plank|Gainage planche|Plank|. w
plank-high|Gainage bras tendus|High plank||s=obliques,frontDelts a=highPlank
plank-knees|Gainage planche sur les genoux|Knee plank||s=obliques a=kneePlank
plank-long|Gainage planche, coudes loin devant|Long-lever plank||a=longPlank
plank-hard|Gainage planche en contraction maximale|Hardstyle plank||s=obliques,glutes,quads
plank-one-leg|Gainage planche une jambe levée|Single-leg plank||side s=obliques,glutes a=plankLeg
plank-one-arm|Gainage bras tendu sur une main|One-arm plank||side p=abs,obliques s=frontDelts,glutes a=plankArm
plank-feet|Gainage planche pieds surélevés|Feet-elevated plank||s=obliques,frontDelts e=bodyweight,bench a=plankFeet
plank-ball|Gainage avant-bras sur swiss ball|Stability-ball plank||e=bodyweight,ball a=plankBall
plank-trx|Gainage pieds dans les sangles|Suspension plank||e=straps,bodyweight a=plankStraps
bear-hold|Position de l’ours tenue|Bear plank hold||s=quads,frontDelts a=bearHold
reverse-plank|Gainage dos au sol, bras tendus|Reverse plank||h=reversePlank p=lowerBack,glutes s=hamstrings,triceps,abs a=reversePlank
hollow-hold|Hollow hold|Hollow hold||h=hollow s=hipFlexors a=hollow
hollow-hold-tuck|Hollow hold genoux pliés|Tuck hollow hold||h=hollow s=hipFlexors a=hollowTuck
hollow-rock|Bascules en hollow|Hollow rock||h=hollow t=compound m=r s=hipFlexors a=hollowRock
arch-hold|Maintien en arche sur le ventre|Arch hold||h=superman p=lowerBack,glutes s=upperBack a=supermanHold
arch-rock|Bascules en arche|Arch rock||h=superman t=compound m=r p=lowerBack,glutes s=upperBack a=archRock
@plankMove|compound|abs|obliques,frontDelts|bodyweight|r|plankTap
plank-shoulder-tap|Gainage bras tendus avec touches d’épaule|Plank shoulder tap||p=abs,obliques s=frontDelts
plank-up-down|Gainage, passer des coudes aux mains|Plank up-down||s=triceps,frontDelts,obliques a=plankUpDown
plank-jack|Gainage avec écarts de jambes sautés|Plank jack||t=cardio m=t p=abs,cardio s=abductors,frontDelts a=plankJack
plank-reach|Gainage avec bras tendu devant|Plank reach||p=abs,obliques s=frontDelts,upperBack a=plankReach
plank-hip-dip|Gainage avec rotations du bassin|Plank hip dip||p=obliques,abs s=lowerBack a=plankHipDip
plank-toe-tap|Gainage, main vers le pied opposé|Plank toe touch||s=obliques,frontDelts,hamstrings a=plankPike
plank-saw|Gainage en va-et-vient|Plank saw|. slider=body-saw|s=obliques,lats a=plankSaw
plank-knee-elbow|Gainage, genou vers le coude|Plank knee to elbow||p=abs,obliques s=hipFlexors a=spidermanPlank
stir-the-pot|Cercles des avant-bras sur swiss ball|Stir the pot||p=abs,obliques s=lowerBack,frontDelts e=ball a=plankBallMove
bear-crawl|Marche de l’ours|Bear crawl||h=crawl m=t s=quads,frontDelts,triceps a=bearCrawl
crab-walk|Marche du crabe|Crab walk||h=crawl m=t p=triceps,glutes s=abs,hamstrings a=crabWalk
inchworm|Marche des mains jusqu’en planche|Inchworm||h=inchworm t=mobility p=abs,hamstrings s=frontDelts,chest a=inchworm
@sidePlank|hold|obliques|abs,abductors|bodyweight|t|sidePlank|s
side-plank|Gainage latéral|Side plank|. w
side-plank-knees|Gainage latéral sur les genoux|Knee side plank||a=sidePlankKnee
side-plank-high|Gainage latéral bras tendu|High side plank||s=abs,abductors,frontDelts a=sidePlankHigh
side-plank-star|Gainage latéral en étoile|Star side plank||p=obliques,abductors s=abs a=sidePlankStar
side-plank-dip|Gainage latéral avec descentes de bassin|Side plank hip dip||t=isolation m=r a=sidePlankDip
side-plank-twist|Gainage latéral avec rotation|Side plank rotation||t=compound m=r p=obliques,abs s=abductors,frontDelts a=sidePlankTwist
side-plank-row|Gainage latéral avec tirage|Side plank row||t=compound m=r p=obliques,upperBack s=abductors,lats,biceps e=band/cable a=sidePlankRow
side-plank-leg|Gainage latéral avec levées de jambe|Side plank leg raise||t=compound m=r p=obliques,abductors s=abs,glutes a=sidePlankStar
@crunch|isolation|abs||bodyweight|r|crunch
crunch|Crunch|Crunch|. w
crunch-machine|Crunch à la machine|Machine crunch||e=machine m=w a=crunchMachine
crunch-ball|Crunch sur swiss ball|Stability-ball crunch|. w|s=obliques e=ball a=crunchBall
crunch-decline|Crunch décliné|Decline crunch|. w|s=hipFlexors e=bodyweight,bench a=crunchDecline
crunch-long-arm|Crunch bras tendus derrière la tête|Long-arm crunch||a=crunchLong
crunch-legs-up|Crunch jambes à la verticale|Vertical-leg crunch||a=crunchLegsUp
crunch-toe-touch|Crunch mains vers les pieds|Toe-touch crunch||s=hipFlexors a=crunchToes
crunch-frog|Crunch genoux ouverts|Frog crunch||
crunch-oblique|Crunch oblique|Oblique crunch||side p=obliques s=abs a=crunchTwist
crunch-side|Crunch latéral allongé|Side-lying crunch||side p=obliques s=abs a=crunchSide
heel-tap|Touches de talons allongé|Lying heel tap||p=obliques s=abs a=heelTap
crunch-double|Crunch complet, buste et genoux|Double crunch||s=hipFlexors a=tuckUp
bicycle-crunch|Crunch vélo|Bicycle crunch||p=abs,obliques s=hipFlexors a=bicycle
reverse-crunch|Crunch inversé|Reverse crunch||s=hipFlexors h=reverseCrunch a=reverseCrunch
reverse-crunch-incline|Crunch inversé sur banc incliné|Incline reverse crunch||s=hipFlexors h=reverseCrunch e=bodyweight,bench a=reverseCrunchIncline
@cableCrunch|isolation|abs|obliques|cable|w|cableCrunch
crunch-cable|Crunch à la poulie|Cable crunch|
crunch-cable-standing|Crunch debout à la poulie|Standing cable crunch||a=cableCrunchStand
crunch-cable-oblique|Crunch oblique à la poulie|Kneeling cable oblique crunch||side p=obliques s=abs
crunch-band|Crunch à genoux à l’élastique|Kneeling band crunch||e=band m=r a=cableCrunch+highBand
@situp|compound|abs|hipFlexors|bodyweight|r|situp
sit-up|Relevé de buste|Sit-up|. w
sit-up-decline|Relevé de buste sur banc décliné|Decline sit-up|. w|e=bodyweight,bench a=situpDecline
sit-up-butterfly|Relevé de buste genoux ouverts|Butterfly sit-up||a=situpButterfly
sit-up-ghd|Relevé de buste au GHD|GHD sit-up||s=hipFlexors,quads e=machine a=ghdSitup
sit-up-twist|Relevé de buste avec rotation|Twisting sit-up||p=abs,obliques
sit-up-press|Relevé de buste avec développé|Sit-up to press||s=hipFlexors,frontDelts,triceps e=plate/dumbbell/kettlebell m=w a=situpPress
v-up|Relevé en V|V-up||a=vup h=vup
v-up-single|Relevé en V une jambe après l’autre|Single-leg V-up||a=vupOne h=vup
tuck-up|Relevé en V genoux pliés|Tuck-up||a=tuckUp h=vup
seated-knee-tuck|Ramené de genoux assis au bord d’un banc|Seated knee tuck||h=vup e=bodyweight,bench a=kneeTuckBench
flutter-kick|Battements de jambes|Flutter kicks||h=flutter t=hold m=t p=abs,hipFlexors s=- a=flutter
scissor-kick|Ciseaux de jambes|Scissor kicks||h=flutter t=hold m=t p=abs,hipFlexors s=adductors a=flutter
@legRaise|compound|abs,hipFlexors||bodyweight|r|legRaise
leg-raise-lying|Relevé de jambes allongé|Lying leg raise|
leg-raise-lying-one|Relevé d’une jambe allongé|Single-leg lying raise||side a=legRaiseOne
leg-raise-bench|Relevé de jambes allongé sur banc|Bench leg raise||e=bodyweight,bench a=legRaiseBench
leg-raise-hip-lift|Relevé de jambes avec levée de bassin|Leg raise with hip lift||a=legRaiseHip
dragon-flag|Drapeau du dragon|Dragon flag|. neg|h=dragonFlag p=abs s=lats,hipFlexors,lowerBack e=bodyweight,bench a=dragonFlag
dragon-flag-tuck|Drapeau du dragon genoux pliés|Tuck dragon flag||h=dragonFlag p=abs s=lats,hipFlexors e=bodyweight,bench a=dragonFlagTuck
@hangingRaise|compound|abs,hipFlexors|forearms|pullupBar|r|hangingLegRaise
leg-raise-hanging|Relevé de jambes suspendu|Hanging leg raise|. w
knee-raise-hanging|Relevé de genoux suspendu|Hanging knee raise|. w|a=hangingKneeRaise
knee-raise-hanging-oblique|Relevé de genoux suspendu en oblique|Hanging oblique knee raise||p=obliques,abs s=hipFlexors,forearms a=hangingKneeRaise
toes-to-bar|Pointes de pieds à la barre|Toes to bar||s=lats,forearms a=toesToBar
windshield-wiper-hanging|Essuie-glaces suspendu|Hanging windshield wiper||p=obliques,abs s=lats,hipFlexors,forearms a=wiperHang
leg-raise-captain|Relevé de jambes à la chaise romaine|Captain’s chair leg raise||s=- e=machine/dipBars a=captainLeg
knee-raise-captain|Relevé de genoux à la chaise romaine|Captain’s chair knee raise||s=- e=machine/dipBars a=captainKnee
@lsit|hold|abs,hipFlexors|triceps,quads|bodyweight|t|lsit
l-sit-tuck|Équerre genoux pliés|Tuck L-sit||a=lsitTuck
l-sit-one-leg|Équerre une jambe tendue|One-leg L-sit||side a=lsitOne
l-sit|Équerre au sol|Floor L-sit|
l-sit-bars|Équerre aux barres|Parallel-bar L-sit||e=dipBars,bodyweight a=lsitBars
l-sit-rings|Équerre aux anneaux|Ring L-sit||e=rings,bodyweight a=lsitRings
l-sit-hanging|Équerre suspendue|Hanging L-sit||s=forearms,lats e=pullupBar,bodyweight a=lsitHang
v-sit|V-sit|V-sit||a=vsit
@twist|compound|obliques|abs|bodyweight|r|russianTwist
russian-twist|Russian twist|Russian twist|
russian-twist-weighted|Russian twist lesté|Weighted Russian twist||e=plate/dumbbell/ball m=w a=russianTwist+plate
landmine-rotation|Rotation du buste à la landmine|Landmine rotation||h=landmineRot s=abs,frontDelts e=landmine,barbell m=w a=landmineRot
torso-rotation-machine|Rotation du buste à la machine|Torso rotation machine||h=machineRot side e=machine m=w a=torsoMachine
windshield-wiper|Essuie-glaces allongé|Lying windshield wiper||h=wiper s=abs,hipFlexors a=wiperFloor
@deadBug|compound|abs|hipFlexors|bodyweight|r|deadBug|s
dead-bug|Dead bug|Dead bug|
dead-bug-weighted|Dead bug avec charge|Weighted dead bug||e=dumbbell/kettlebell m=w a=deadBug+db
dead-bug-band|Dead bug avec élastique|Band dead bug||s=hipFlexors,lats e=band a=deadBug+lowRearBand
dead-bug-ball|Dead bug avec swiss ball|Stability-ball dead bug||e=ball a=deadBugBall
toe-tap|Touches de pied allongé, genoux à 90 degrés|Lying toe tap||both a=toeTap
bird-dog|Bird dog|Bird dog|. pause|h=birdDog p=lowerBack,abs s=glutes a=birdDog
bird-dog-row|Bird dog avec rowing à l’haltère|Bird-dog row||h=birdDog p=upperBack,abs s=lats,lowerBack,glutes,biceps e=dumbbell,bench m=w a=birdDogRow
@climber|cardio|abs|hipFlexors,frontDelts|bodyweight|t|mountainClimber
mountain-climber|Mountain climbers|Mountain climber|
mountain-climber-cross|Mountain climbers croisés|Cross-body mountain climber||p=abs,obliques
mountain-climber-slow|Mountain climbers lents|Slow mountain climber||t=compound m=r a=mountainClimberSlow
mountain-climber-slider|Mountain climbers sur patins|Slider mountain climber||e=other,bodyweight a=mountainClimberSlow
@kneeTuck|compound|abs|hipFlexors,frontDelts|bodyweight|r|ballTuck
knee-tuck-ball|Ramené de genoux sur swiss ball|Stability-ball knee tuck||e=ball
pike-ball|Montée de bassin sur swiss ball|Stability-ball pike||e=ball a=ballPike
knee-tuck|Ramené de genoux en position de pompe|Knee tuck|trx slider=knee-tuck-slider|e= a=strapTuck
pike|Montée de bassin en position de pompe|Pike|trx slider=pike-slider|e= a=strapPike
@rollout|compound|abs|lats,lowerBack|other|r|abWheel
ab-wheel|Roulette abdominale|Ab wheel rollout|
ab-wheel-wall|Roulette abdominale face à un mur|Wall-stopped ab wheel rollout|
ab-wheel-band|Roulette abdominale avec élastique|Band-assisted ab wheel rollout||e=other,band a=abWheel+hipBandRear
ab-wheel-standing|Roulette abdominale debout|Standing ab wheel rollout||s=lats,lowerBack,triceps a=abWheelStand
rollout-barbell|Déroulé à genoux à la barre|Barbell rollout||e=barbell a=abWheel+bar
rollout-ball|Déroulé à genoux sur swiss ball|Stability-ball rollout||e=ball a=ballRollout
fallout|Déroulé bras tendus|Fallout|ring trx|s=lats,frontDelts e= a=fallout
@pallof|hold|obliques,abs||cable/band|w|pallof|s
pallof-press|Pallof press|Pallof press|. half
pallof-press-kneeling|Pallof press à genoux|Tall-kneeling Pallof press||
pallof-press-overhead|Pallof press bras levés|Overhead Pallof press||s=frontDelts a=pallofOver
pallof-hold|Maintien anti-rotation bras tendus|Pallof hold||m=t a=pallofHold
@woodchop|compound|obliques|abs|cable|w|woodchop|s
woodchopper|Bûcheron à la poulie|Cable woodchopper|. half
woodchopper-low|Bûcheron de bas en haut à la poulie|Low-to-high cable woodchopper||s=abs,frontDelts a=woodchopLow
woodchopper-horizontal|Rotation du buste à la poulie|Horizontal cable rotation||a=woodchopMid
woodchopper-band|Bûcheron à l’élastique|Band woodchopper||e=band m=r a=woodchop+highSideBand1
woodchopper-db|Bûcheron à l’haltère|Dumbbell woodchopper||e=dumbbell a=woodchopLow+db
woodchopper-mb|Bûcheron au médecine-ball|Medicine-ball woodchopper||e=ball a=woodchopLow+ball
@sideBend|isolation|obliques||dumbbell|w|sideBend|s
side-bend|Flexion latérale|Side bend|
side-bend|Flexion latérale|Side bend|kb cable band|e=
side-bend-bench|Flexion latérale au banc à 45 degrés|45-degree side bend|. w|e=bench,bodyweight m=r a=sideBend45
side-bend-overhead|Flexion latérale, charge au-dessus de la tête|Overhead side bend||s=frontDelts e=dumbbell/kettlebell/plate a=sideBendOver
kb-windmill|Moulin au kettlebell|Kettlebell windmill||h=windmill p=obliques,frontDelts s=hamstrings,glutes,abs e=kettlebell a=windmill
stomach-vacuum|Vacuum abdominal|Stomach vacuum||h=vacuum t=hold both p=abs s=- e=bodyweight m=t a=vacuum

@handstand|hold|frontDelts|triceps,traps,abs|bodyweight|t|handstandWall
wall-walk|Montées au mur en marchant|Wall walk||t=compound m=r s=triceps,abs,upperBack a=wallWalk
handstand-hold-wall|Équilibre sur les mains, dos au mur|Back-to-wall handstand|
handstand-hold-chest|Équilibre sur les mains, ventre au mur|Chest-to-wall handstand||a=handstandWallIn
handstand-pike-hold|Maintien piqué, pieds sur un banc|Elevated pike hold||e=bodyweight,bench a=pikeHold
handstand-shoulder-tap|Touches d’épaule en équilibre au mur|Wall handstand shoulder tap||t=compound m=r s=triceps,traps,abs,obliques a=handstandTap
handstand-kick-up|Montées en équilibre avec élan|Handstand kick-up||t=power m=r s=abs,triceps,hamstrings a=handstandKick
handstand-free|Équilibre libre sur les mains|Freestanding handstand||a=handstand
handstand-walk|Marche sur les mains|Handstand walk||a=handstandWalk
headstand|Équilibre sur la tête|Headstand||s=abs,traps,neck a=headstand
crow-pose|Équilibre du corbeau|Crow pose||s=triceps,abs,forearms a=crow
handstand-push-up-negative|Descentes en équilibre contre le mur|Negative wall handstand push-up||h=hspu t=compound m=r p=frontDelts s=triceps,traps a=hspu
handstand-push-up|Pompes en équilibre contre le mur|Wall handstand push-up|. def|h=hspu t=compound m=r s=triceps,traps a=hspu
handstand-push-up-kipping|Pompes en équilibre avec élan des jambes|Kipping handstand push-up||h=hspu t=power m=r s=triceps,quads,abs a=hspuKip
handstand-push-up-free|Pompes en équilibre libre|Freestanding handstand push-up||h=hspu t=compound m=r s=triceps,traps,abs a=hspuFree
@planche|hold|frontDelts,chest|triceps,abs|bodyweight|t|planche
planche-lean|Appui penché vers l’avant, bras tendus|Planche lean||a=plancheLean
planche-tuck|Planche libre groupée|Tuck planche||a=plancheTuck
planche-advanced-tuck|Planche libre groupée dos plat|Advanced tuck planche||a=plancheAdv
planche-straddle|Planche libre jambes écartées|Straddle planche|
planche-full|Planche libre jambes serrées|Full planche|

@carry|compound|forearms,traps|abs,glutes|dumbbell/kettlebell|w|farmer
farmer-walk|Marche du fermier|Farmer’s walk|
farmer-walk|Marche du fermier|Farmer’s walk|trap|e=
farmer-walk-handles|Marche du fermier avec poignées lourdes|Farmer’s walk with handles||e=other a=farmer+bar
suitcase-carry|Marche valise|Suitcase carry|. bb|side p=obliques,forearms s=traps,abductors,abs a=farmer+one
rack-carry|Marche en rack|Front-rack carry|db kb2 bb|p=abs,upperBack s=frontDelts,glutes,quads e= a=rackCarry
overhead-carry|Marche bras tendus en l’air|Overhead carry|db bb kb2 plate|p=frontDelts,abs s=traps,triceps,glutes e= a=overheadCarry
waiter-carry|Marche du serveur|Waiter carry|db1 kb|side p=frontDelts,obliques s=abs,traps e= a=overheadCarry
zercher-carry|Marche Zercher|Zercher carry||p=abs,upperBack s=biceps,glutes,quads e=barbell a=zercherCarry
sandbag-carry|Marche, sandbag contre la poitrine|Sandbag bear-hug carry||p=abs,upperBack s=biceps,glutes,quads,forearms e=sandbag a=bearCarry
sandbag-shoulder-carry|Marche, sandbag sur l’épaule|Shouldered sandbag carry||side p=abs,obliques s=traps,glutes,quads e=sandbag a=shoulderCarry
yoke-walk|Marche avec joug|Yoke walk||p=quads,glutes,abs s=upperBack,lowerBack,calves e=other a=yokeWalk
march-in-place|Montées de genou lentes avec charges|Loaded marching||side p=abs,hipFlexors s=forearms,glutes a=loadedMarch h=march
`
