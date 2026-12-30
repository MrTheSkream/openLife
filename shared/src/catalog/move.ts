// Cardio, mobility, stretching and self-massage. See build.ts for how to read the table.
export default `
@run|cardio|cardio|quads,calves,hamstrings|cardio|d|run
running|Course à pied|Running|
trail-running|Course en sentier|Trail running||s=quads,calves,glutes,hamstrings
treadmill|Tapis de course|Treadmill||s=quads,calves a=runTreadmill
sprint|Sprint|Sprint||s=hamstrings,glutes,quads,calves a=sprint
hill-sprint|Sprint en côte|Hill sprint||s=glutes,quads,calves,hamstrings a=sprint
shuttle-run|Course navette|Shuttle run||s=quads,glutes,adductors
treadmill-sprint|Sprint sur tapis|Treadmill sprint||s=hamstrings,glutes,quads,calves a=runTreadmill
running-backward|Course à reculons|Backward running||s=quads,calves
water-running|Course dans l’eau|Deep-water running||s=quads,hipFlexors,hamstrings m=t a=waterRun
@walk|cardio|cardio|calves|cardio|d|walk
walking|Marche|Walking|
incline-walk|Marche inclinée|Incline walk||s=glutes,calves a=walkIncline
nordic-walking|Marche nordique|Nordic walking||s=triceps,lats,calves,glutes a=nordicWalk
hiking|Randonnée|Hiking||s=quads,glutes,calves a=walkIncline
rucking|Marche avec sac lesté|Rucking||s=glutes,quads,traps,calves a=ruck
stair-walking|Montée d’escaliers|Stair walking||s=glutes,quads,calves m=t a=stairs
stair-climber|Simulateur d’escalier|Stair climber||s=glutes,quads,calves m=t a=stairs
snowshoeing|Raquettes à neige|Snowshoeing||s=quads,glutes,hipFlexors a=nordicWalk
@bike|cardio|cardio|quads,glutes|cardio|d|bike
cycling|Vélo|Cycling|
mountain-biking|VTT|Mountain biking||s=quads,glutes,forearms
stationary-bike|Vélo d’appartement|Stationary bike||s=quads a=bikeStation
spinning|Vélo en salle, debout et assis|Indoor cycling||a=bikeStation
recumbent-bike|Vélo semi-allongé|Recumbent bike||s=quads,hamstrings a=bikeRecumbent
air-bike|Vélo à air avec bras mobiles|Air bike||s=quads,glutes,chest,upperBack a=airBike
arm-bike|Pédalier à bras|Arm ergometer||s=frontDelts,biceps,triceps a=armBike
@erg|cardio|cardio|upperBack,quads,lats|cardio|d|rower
rowing-machine|Rameur|Rowing machine|
ski-erg|Simulateur de ski de fond|Ski erg||h=skiErg s=lats,triceps,abs a=skiErg
elliptical|Vélo elliptique|Elliptical||h=elliptical s=quads,glutes a=elliptical
rowing-boat|Aviron|Rowing||s=upperBack,quads,lats,biceps
kayak|Kayak|Kayaking||h=paddle s=lats,obliques,upperBack a=kayak
paddle-board|Stand-up paddle|Stand-up paddleboarding||h=paddle s=obliques,lats,frontDelts a=supPaddle
cross-country-ski|Ski de fond|Cross-country skiing||h=glide s=triceps,lats,glutes,quads a=nordicWalk
roller-skating|Roller|Inline skating||h=glide s=glutes,abductors,quads a=skate
ice-skating|Patin à glace|Ice skating||h=glide s=glutes,abductors,quads a=skate
@swim|cardio|cardio|lats,frontDelts|cardio|d|swim
swimming|Natation|Swimming|
swim-crawl|Crawl|Front crawl||s=lats,frontDelts,triceps
swim-breaststroke|Brasse|Breaststroke||s=chest,adductors,frontDelts a=swimBreast
swim-backstroke|Dos crawlé|Backstroke||s=lats,rearDelts,upperBack a=swimBack
swim-butterfly|Papillon|Butterfly stroke||s=lats,frontDelts,abs a=swimFly
swim-kick|Battements avec planche|Kickboard swim||s=quads,hipFlexors,glutes a=swimKick
@rope|cardio|cardio|calves|other|t|jumpRope
jump-rope|Corde à sauter|Jump rope|
jump-rope-double|Corde à sauter, doubles tours|Double unders||s=calves,forearms
jump-rope-alternate|Corde à sauter en alternant les pieds|Alternate-foot jump rope||a=jumpRopeRun
jump-rope-single|Corde à sauter sur un pied|Single-leg jump rope||side a=jumpRopeOne
@battle|cardio|cardio|frontDelts,abs|other|t|battleRope
battle-rope|Corde ondulatoire|Battle ropes|
battle-rope-double|Corde ondulatoire, deux bras ensemble|Double-arm battle rope waves||a=battleRopeTwo
battle-rope-slam|Corde ondulatoire frappée au sol|Battle rope slams||s=lats,abs,frontDelts a=battleRopeSlam
@floorCardio|cardio|cardio|hipFlexors,calves|bodyweight|t|highKnees
jumping-jack|Jumping jacks|Jumping jack||s=calves a=jumpingJack
seal-jack|Jumping jacks bras à l’horizontale|Seal jack||s=calves,chest,rearDelts a=sealJack
step-jack|Jumping jacks sans saut|Step jack||s=calves,sideDelts a=jumpingJack
high-knees|Montées de genoux|High knees|
butt-kicks|Talons-fesses|Butt kicks||s=hamstrings,calves a=buttKicks
skipping|Pas chassés en montant le genou|Power skipping||s=calves,glutes,hipFlexors a=skipping
side-shuffle|Pas chassés latéraux|Side shuffle||s=abductors,adductors,quads a=sideShuffle
carioca|Pas croisés|Carioca||s=abductors,adductors,obliques a=carioca
fast-feet|Petits pas rapides sur place|Fast feet||s=calves,quads a=fastFeet
agility-ladder|Échelle de rythme|Agility ladder||s=calves,quads,abductors e=other a=fastFeet
shadow-boxing|Boxe dans le vide|Shadow boxing||h=boxing s=frontDelts,triceps,obliques a=boxing
heavy-bag|Sac de frappe|Heavy bag||h=boxing s=frontDelts,triceps,obliques,chest e=other a=heavyBag
speed-bag|Poire de vitesse|Speed bag||h=boxing s=frontDelts,sideDelts,forearms e=other a=speedBag
kickboxing-knees|Coups de genou alternés|Alternating knee strikes||h=boxing s=hipFlexors,abs,obliques a=kneeStrike
step-aerobics|Montées de step rythmées|Step aerobics||s=quads,glutes,calves e=other a=stepCardio
toe-taps|Touches de pied rapides sur step|Step toe taps||s=calves,hipFlexors e=other a=stepCardio
climbing|Escalade|Rock climbing||h=climbing s=lats,forearms,biceps,abs e=other a=climb

@stretchLeg|mobility|hamstrings||bodyweight|t|stretchHam|s
stretch-hamstring|Étirement des ischio-jambiers|Hamstring stretch|
stretch-hamstring-lying|Étirement des ischios allongé, jambe au plafond|Lying hamstring stretch||e=bodyweight/band/other a=stretchHamLying
stretch-forward-fold|Flexion avant debout|Standing forward fold||both s=calves,lowerBack a=forwardFold
stretch-seated-fold|Flexion avant assis, jambes tendues|Seated forward fold||both s=lowerBack,calves a=seatedFold
stretch-seated-fold-one|Flexion avant assis, une jambe pliée|Head-to-knee stretch||s=lowerBack,adductors a=seatedFoldOne
stretch-pancake|Flexion avant assis, jambes écartées|Seated straddle stretch||both p=hamstrings,adductors a=pancake
stretch-half-split|Demi-grand écart|Half split stretch||s=calves a=halfSplit
stretch-split|Grand écart facial, descente progressive|Middle split stretch||both p=adductors s=hamstrings a=middleSplit
stretch-front-split|Grand écart antérieur, descente progressive|Front split stretch||p=hamstrings,hipFlexors s=quads a=frontSplit
stretch-quad-standing|Étirement des quadriceps debout|Standing quad stretch||p=quads s=hipFlexors a=quadStand
stretch-quad-lying|Étirement des quadriceps allongé sur le côté|Side-lying quad stretch||p=quads s=hipFlexors a=quadLying
stretch-couch|Étirement des quadriceps, pied au mur|Couch stretch||p=quads,hipFlexors e=bodyweight a=couchStretch
stretch-hip-flexor|Étirement du psoas|Hip flexor stretch||p=hipFlexors s=quads a=hipFlexorStretch
stretch-hip-flexor-side|Étirement du psoas avec inclinaison du buste|Hip flexor stretch with side reach||p=hipFlexors s=obliques,quads a=hipFlexorReach
stretch-lizard|Fente basse coudes au sol|Lizard stretch||p=hipFlexors,adductors s=hamstrings a=lizard
stretch-pigeon|Posture du pigeon|Pigeon stretch||p=glutes s=hipFlexors a=pigeon
stretch-pigeon-bench|Pigeon, jambe posée sur un banc|Elevated pigeon stretch||p=glutes e=bodyweight,bench a=pigeonBench
stretch-figure-four|Étirement des fessiers allongé, cheville sur le genou|Lying figure-four stretch||p=glutes a=figureFour
stretch-figure-four-seated|Étirement des fessiers assis, cheville sur le genou|Seated figure-four stretch||p=glutes e=bodyweight,bench a=figureFourSeat
stretch-knee-to-chest|Genou vers la poitrine allongé|Knee-to-chest stretch||p=glutes s=lowerBack a=kneeToChest
stretch-knees-to-chest|Deux genoux vers la poitrine allongé|Double knee-to-chest stretch||both p=lowerBack s=glutes a=kneesToChest
stretch-90-90|Assis jambes en 90/90|90/90 hip stretch||p=glutes s=abductors,adductors a=ninety
stretch-butterfly|Papillon assis, plantes de pieds jointes|Butterfly stretch||both p=adductors a=butterfly
stretch-frog|Posture de la grenouille|Frog stretch||both p=adductors a=frogStretch
stretch-adductor-kneeling|Étirement des adducteurs à genoux, jambe tendue sur le côté|Kneeling adductor stretch||p=adductors a=adductorKneel
stretch-side-lunge|Étirement des adducteurs en fente latérale|Side lunge stretch||p=adductors s=hamstrings a=sideLungeHold
stretch-it-band|Étirement du côté de la cuisse, jambes croisées|Standing IT band stretch||p=abductors s=glutes,obliques a=itBand
stretch-happy-baby|Allongé, genoux vers les aisselles|Happy baby pose||both p=adductors,glutes s=lowerBack a=happyBaby
@stretchCalf|mobility|calves||bodyweight|t|calfStretch|s
stretch-calf-wall|Étirement du mollet contre un mur, jambe tendue|Straight-leg calf stretch|
stretch-calf-soleus|Étirement du mollet contre un mur, genou plié|Bent-knee calf stretch||a=soleusStretch
stretch-calf-step|Étirement du mollet, talon dans le vide|Step calf stretch||e=bodyweight,bench a=calfDrop
stretch-shin|Étirement du devant du tibia à genoux|Kneeling shin stretch||both a=shinStretch
stretch-plantar|Étirement de la plante du pied, orteils repliés|Plantar fascia stretch||both a=toeSit
@stretchUpper|mobility|chest|frontDelts|bodyweight|t|stretchChest|s
stretch-chest|Étirement des pectoraux|Chest stretch||both
stretch-chest-corner|Étirement des pectoraux dans un encadrement de porte|Doorway chest stretch||both a=doorway
stretch-chest-floor|Étirement des pectoraux au sol|Prone chest stretch||a=proneChest
stretch-chest-behind|Mains jointes derrière le dos|Hands-behind-back chest stretch||both a=handsBehind
stretch-biceps-wall|Étirement du biceps contre un mur|Wall biceps stretch||p=biceps s=chest,frontDelts
stretch-shoulder-cross|Bras tendu devant la poitrine|Cross-body shoulder stretch||p=rearDelts s=upperBack a=crossBody
stretch-triceps|Étirement du triceps, coude vers le ciel|Overhead triceps stretch||p=triceps s=lats a=tricepsStretch
stretch-sleeper|Rotation interne allongé sur le côté|Sleeper stretch||p=rearDelts s=- a=sleeper
stretch-lat-bar|Étirement du grand dorsal en se tenant|Standing lat stretch||p=lats s=obliques e=bodyweight,other a=latStretch
stretch-lat-bench|Étirement du grand dorsal, coudes sur un banc|Bench lat stretch||both p=lats s=triceps,upperBack e=bodyweight,bench a=latBench
stretch-puppy|Posture du chiot|Puppy pose||both p=lats,upperBack s=chest,frontDelts a=puppy
stretch-upper-back|Bras tendus devant, dos arrondi|Rounded upper-back stretch||both p=upperBack s=rearDelts a=upperBackStretch
stretch-side-bend|Étirement du flanc debout, bras levé|Standing side stretch||p=obliques s=lats a=sideStretch
stretch-wrist-flexor|Étirement des avant-bras, paume vers l’avant|Wrist flexor stretch||p=forearms s=- a=wristStretch
stretch-wrist-extensor|Étirement des avant-bras, dos de la main vers l’avant|Wrist extensor stretch||p=forearms s=- a=wristStretch
stretch-wrist-floor|Étirement des poignets à quatre pattes|Kneeling wrist stretch||both p=forearms s=- a=wristFloor
stretch-neck-side|Inclinaison de la tête sur le côté|Neck side stretch||p=neck s=traps a=neckSideStretch
stretch-neck-front|Tête penchée en avant, mains derrière|Neck flexion stretch||both p=neck s=traps a=neckFlexStretch
stretch-levator|Nez vers l’aisselle|Levator scapulae stretch||p=neck,traps s=- a=neckSideStretch
@stretchBack|mobility|lowerBack|lats|bodyweight|t|childPose
child-pose|Posture de l’enfant|Child’s pose|
child-pose-side|Posture de l’enfant, mains décalées sur le côté|Side-reaching child’s pose||side p=lats s=obliques,lowerBack
stretch-cobra|Posture du cobra|Cobra stretch||p=abs s=hipFlexors a=cobra
stretch-sphinx|Posture du sphinx|Sphinx pose||p=abs s=hipFlexors a=sphinxPose
stretch-upward-dog|Chien tête en haut|Upward-facing dog||p=abs,hipFlexors s=chest a=upDog
stretch-downward-dog|Chien tête en bas|Downward-facing dog||p=hamstrings,calves s=lats,frontDelts a=downDog
stretch-spinal-twist|Torsion allongé, genou de l’autre côté|Supine spinal twist||side p=lowerBack,obliques s=glutes a=supineTwist
stretch-seated-twist|Torsion assis|Seated spinal twist||side p=obliques s=lowerBack,glutes a=seatedTwist
stretch-bridge|Pont complet sur les mains|Wheel pose||p=chest,frontDelts s=hipFlexors,abs a=wheelPose
stretch-camel|Posture du chameau|Camel pose||p=hipFlexors,abs s=chest,quads a=camel
stretch-hang|Étirement du dos suspendu|Decompression hang||p=lats s=lowerBack,forearms e=pullupBar,bodyweight a=hang
@mobility|mobility|upperBack|obliques|bodyweight|r|openBook
cat-cow|Chat-vache|Cat-cow||p=lowerBack s=abs a=catCow
open-book|Ouverture de buste allongé sur le côté|Open book rotation||side s=chest,obliques
thread-the-needle|Bras passé sous le buste à quatre pattes|Thread the needle||side s=rearDelts,obliques a=threadNeedle
quadruped-rotation|Rotation du buste à quatre pattes, main à la tête|Quadruped thoracic rotation||side a=quadRotation
thoracic-extension-roller|Extension du haut du dos sur rouleau|Foam-roller thoracic extension||s=chest e=roller a=rollerExt
pelvic-tilt|Bascule du bassin allongé|Lying pelvic tilt||p=abs s=lowerBack,glutes a=pelvicTilt
leg-swing-front|Balancés de jambe d’avant en arrière|Front-to-back leg swing||side h=dynamic p=hamstrings,hipFlexors s=glutes a=legSwing
leg-swing-side|Balancés de jambe sur le côté|Lateral leg swing||side h=dynamic p=adductors,abductors s=- a=legSwingSide
hip-circle|Cercles de hanche debout|Standing hip circle||side h=dynamic p=hipFlexors,abductors s=glutes a=hipCircle
hip-car|Rotations contrôlées de hanche à quatre pattes|Quadruped hip CARs||side h=dynamic p=hipFlexors,abductors s=glutes a=fireHydrant
shoulder-car|Rotations contrôlées d’épaule|Shoulder CARs||side h=dynamic p=frontDelts,sideDelts s=rearDelts,upperBack a=armCircle+one
arm-circle|Cercles de bras|Arm circles||h=dynamic p=frontDelts,sideDelts s=- a=armCircle
wrist-circle|Cercles de poignets|Wrist circles||h=dynamic p=forearms s=- a=wristStretch
ankle-circle|Cercles de cheville|Ankle circles||side h=dynamic p=calves s=- a=ankleCircle
neck-half-circle|Demi-cercles de la tête|Neck half circles||h=dynamic p=neck s=traps a=neckSideStretch
torso-twist-standing|Rotations du buste debout|Standing torso twist||h=dynamic p=obliques s=lowerBack a=torsoTwist
ankle-knee-wall|Genou vers le mur, talon au sol|Knee-to-wall ankle mobilisation||side h=ankle p=calves s=- a=kneeWall
ankle-band|Mobilisation de cheville à l’élastique|Band ankle mobilisation||side h=ankle p=calves s=- e=band a=kneeWall+footBandLow
shoulder-pass-through|Passage de bras au-dessus de la tête|Shoulder pass-through|band stick=shoulder-pass-through-stick|h=passThrough p=frontDelts,chest s=upperBack e= a=passThrough
world-greatest-stretch|Fente avec rotation du buste, main au sol|World’s greatest stretch||side p=hipFlexors,upperBack s=hamstrings,glutes,adductors a=worldGreatest
walking-knee-hug|Marche en serrant le genou|Walking knee hug||h=dynamic p=glutes s=hamstrings,calves a=kneeHug
walking-toy-soldier|Marche jambe tendue vers la main|Walking toy soldier||h=dynamic p=hamstrings s=hipFlexors,abs a=toySoldier
scorpion|Scorpion allongé sur le ventre|Prone scorpion||h=dynamic p=hipFlexors,chest s=obliques,quads a=scorpion
hip-90-switch|Changements de côté assis en 90/90|90/90 hip switch||p=glutes,adductors s=abductors a=ninety
deep-squat-hold|Squat profond tenu|Deep squat hold||m=t h=deepSquat p=adductors,glutes s=calves,quads a=deepSquat
deep-squat-rotation|Squat profond avec rotation du buste|Deep squat with rotation||side h=deepSquat p=upperBack,adductors s=glutes,obliques a=deepSquatRot
squat-to-stand|Du squat profond à jambes tendues, mains aux pieds|Squat to stand||h=deepSquat p=hamstrings,adductors s=glutes,upperBack a=squatStand
dead-hang-swing|Balancements suspendu|Hanging swing||p=lats s=abs,forearms h=dynamic e=pullupBar,bodyweight a=hangSwing
@roll|mobility|quads||roller|t|rollQuad
roll-quad|Automassage des quadriceps au rouleau|Foam-roll quads|
roll-hamstring|Automassage des ischio-jambiers au rouleau|Foam-roll hamstrings||p=hamstrings a=rollHam
roll-calf|Automassage des mollets au rouleau|Foam-roll calves||p=calves a=rollCalf
roll-glute|Automassage des fessiers au rouleau|Foam-roll glutes||side p=glutes a=rollGlute
roll-it-band|Automassage du côté de la cuisse au rouleau|Foam-roll outer thigh||side p=abductors s=quads a=rollSide
roll-adductor|Automassage des adducteurs au rouleau|Foam-roll inner thigh||side p=adductors a=rollQuad
roll-upper-back|Automassage du haut du dos au rouleau|Foam-roll upper back||p=upperBack s=lats a=rollerExt
roll-lat|Automassage du grand dorsal au rouleau|Foam-roll lats||side p=lats a=rollLat
ball-foot|Automassage de la plante du pied à la balle|Foot massage ball||side p=calves e=other a=footBall
ball-chest|Automassage des pectoraux à la balle contre un mur|Chest massage ball||side p=chest s=frontDelts e=other a=wallMassage
ball-upper-back|Automassage entre les omoplates à la balle contre un mur|Upper-back massage ball||side p=upperBack s=traps e=other a=wallMassageBack
`
