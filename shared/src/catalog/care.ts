// Pilates, barre, rehabilitation, balance, chair and prenatal work, neck, hands and feet. See build.ts for how to read the table.
export default `
@pilates|compound|abs|hipFlexors,obliques|bodyweight|r|pilHundred|
pilates-hundred|Le cent|Pilates hundred||t=hold m=t a=pilHundred
pilates-hundred-knees|Le cent, genoux pliés|Bent-knee hundred||t=hold m=t a=pilHundredBent g=pilates-hundred
pilates-roll-up|Enroulement complet du dos|Pilates roll-up||a=pilRollUp
pilates-roll-down|Demi-enroulement vers l’arrière|Half roll-back||a=pilRollBack
pilates-roll-over|Jambes passées par-dessus la tête|Pilates roll-over||p=abs,lowerBack s=hipFlexors,hamstrings a=pilRollOver
pilates-one-leg-circle|Cercles d’une jambe, allongé|Single-leg circle||side p=hipFlexors,abs s=adductors,abductors a=legCirclesOne
pilates-rolling-ball|Rouler comme une balle|Rolling like a ball||s=lowerBack a=pilRolling
pilates-single-stretch|Étirement d’une jambe, puis l’autre|Single-leg stretch||a=pilSingle
pilates-double-stretch|Étirement des deux jambes|Double-leg stretch||a=pilDouble
pilates-scissors|Ciseaux jambes tendues|Pilates scissors||s=hipFlexors,hamstrings a=pilScissors
pilates-lower-lift|Descente et montée des jambes, tête levée|Double straight-leg lower||a=pilLower
pilates-criss-cross|Criss-cross, coude vers le genou|Pilates criss-cross||p=abs,obliques s=hipFlexors a=bicycle+tempo
pilates-spine-stretch|Étirement de la colonne vers l’avant|Spine stretch forward||t=mobility p=lowerBack,hamstrings s=abs a=pilSpine
pilates-open-leg-rocker|Bascule jambes ouvertes|Open-leg rocker||s=hamstrings,adductors a=pilRocker
pilates-corkscrew|Tire-bouchon|Pilates corkscrew||p=abs,obliques s=hipFlexors a=pilCork
pilates-saw|La scie|Pilates saw||t=mobility p=obliques,hamstrings s=lowerBack a=pilSaw
pilates-swan|Le cygne|Pilates swan||h=superman p=lowerBack s=glutes,upperBack a=pilSwan
pilates-swan-dive|Plongeon du cygne|Swan dive||h=superman p=lowerBack,glutes s=upperBack a=pilSwanDive g=pilates-swan
pilates-single-kick|Talon-fesse, appui sur les avant-bras|Single-leg kick||h=superman p=hamstrings,glutes s=lowerBack a=pilKick1
pilates-double-kick|Double talon-fesse, mains dans le dos|Double-leg kick||h=superman p=hamstrings,lowerBack s=glutes,upperBack a=pilKick2 g=pilates-single-kick
pilates-neck-pull|Enroulement mains derrière la tête|Pilates neck pull||a=pilNeckPull
pilates-shoulder-bridge|Pont sur les épaules, jambe levée|Pilates shoulder bridge||h=gluteBridge side p=glutes,hamstrings s=abs a=pilBridge
pilates-spine-twist|Rotation de la colonne assis|Pilates spine twist||t=mobility p=obliques s=lowerBack a=pilTwist
pilates-jackknife|Le couteau pliant|Pilates jackknife||p=abs,lowerBack s=hipFlexors a=pilJack
pilates-side-kick|Battement avant-arrière sur le côté|Side kick front and back||h=sideLeg t=isolation side p=abductors,hipFlexors s=glutes a=sideKickLying
pilates-side-up-down|Montées de jambe sur le côté, pointe et flexion|Side kick up and down||h=sideLeg t=isolation side p=abductors s=glutes a=sideLegRaise
pilates-side-circle|Petits cercles de jambe sur le côté|Side kick small circles||h=sideLeg t=isolation side p=abductors,glutes s=- a=sideCircle
pilates-side-bicycle|Pédalage d’une jambe sur le côté|Side kick bicycle||h=sideLeg t=isolation side p=glutes,hipFlexors s=abductors,hamstrings a=sideBike
pilates-side-double|Deux jambes levées sur le côté|Side-lying double leg lift||h=sideLeg t=isolation side p=obliques,abductors s=adductors a=sideDouble
pilates-side-beats|Battements des talons sur le ventre|Prone heel beats||h=superman t=isolation p=glutes,adductors s=hamstrings a=proneFlutter
pilates-teaser|Le teaser|Pilates teaser|. |h=vup a=teaser
pilates-teaser-one|Teaser une jambe|Single-leg teaser||h=vup side a=teaserOne g=pilates-teaser
pilates-teaser-bent|Teaser genoux pliés|Bent-knee teaser||h=vup a=teaserBent g=pilates-teaser
pilates-hip-circles|Cercles de jambes, appui sur les mains|Hip circles prep||p=abs,obliques s=hipFlexors a=pilHipCircle
pilates-swimming|La nage|Pilates swimming||h=superman t=hold m=t p=lowerBack,glutes s=upperBack a=supermanAlt+fast
pilates-leg-pull-front|Planche avec levée de jambe|Leg pull front||h=plankMove p=abs,glutes s=frontDelts,obliques a=plankLegMove2
pilates-leg-pull-back|Planche inversée avec levée de jambe|Leg pull back||h=reversePlank p=glutes,lowerBack s=triceps,hipFlexors a=legPullBack
pilates-kneeling-side-kick|Coup de pied latéral à genoux|Kneeling side kick||h=sideLeg side p=abductors,obliques s=glutes a=kneelSideKick
pilates-side-bend|Planche latérale en arc|Pilates side bend||h=sidePlank side p=obliques s=frontDelts,abductors a=pilSideBend
pilates-boomerang|Le boomerang|Pilates boomerang||s=hipFlexors,triceps a=pilBoomerang
pilates-seal|Le phoque|Pilates seal||s=lowerBack a=pilRolling g=pilates-rolling-ball
pilates-push-up|Pompe avec enroulé debout|Pilates push-up||h=inchworm p=triceps,abs s=chest,hamstrings a=walkoutPushup
pilates-mermaid|La sirène|Mermaid stretch||t=mobility side p=obliques,lats s=abductors a=mermaid
pilates-toe-taps|Pointes de pied au sol, jambes en table|Pilates toe taps||a=toeTap g=toe-tap
pilates-tabletop-hold|Jambes en table tenues|Tabletop leg hold||t=hold m=t a=deadBugHold
pilates-femur-arcs|Descente d’un genou plié|Femur arcs||a=toeTap g=toe-tap
pilates-chest-lift|Levée de tête et d’épaules|Pilates chest lift||s=- a=crunch+tempo g=crunch
pilates-chest-lift-twist|Levée du buste avec rotation|Chest lift with rotation||p=abs,obliques s=- a=crunchTwist g=crunch-oblique
pilates-knee-folds|Ouverture d’un genou, bassin immobile|Bent-knee fallout||side p=abs s=adductors,abductors a=kneeFall
pilates-arm-arcs|Arcs de bras allongé|Supine arm arcs||t=mobility p=lats,abs s=frontDelts a=armArcs
pilates-dart|La flèche, buste levé à plat ventre|Pilates dart||h=superman t=hold m=t p=upperBack,lowerBack s=glutes a=dart
pilates-control-balance|Équilibre jambe après jambe, bassin en haut|Control balance||p=abs,hamstrings s=glutes,lowerBack a=shoulderStandOne
pilates-bicycle-air|Vélo en chandelle|Shoulder-stand bicycle||p=abs,hipFlexors s=hamstrings,lowerBack a=candleBike
pilates-star|L’étoile latérale|Pilates star||h=sidePlank side p=obliques,abductors s=frontDelts a=sidePlankStar g=side-plank-star
pilates-ring-thigh|Cercle serré entre les genoux|Pilates ring thigh squeeze||h=ballSqueeze2 t=isolation p=adductors s=abs e=other a=ringKnees
pilates-ring-bridge|Pont fessier, cercle entre les genoux|Pilates ring bridge||h=gluteBridge t=isolation p=glutes,adductors s=hamstrings e=other a=bridgeSqueeze
pilates-ring-arms|Cercle pressé devant la poitrine|Pilates ring chest press||h=svend t=isolation p=chest s=triceps,frontDelts e=other a=ringArms
pilates-ring-hundred|Le cent avec cercle|Ring hundred||t=hold m=t s=adductors,hipFlexors e=other a=pilHundred g=pilates-hundred
pilates-ring-overhead|Cercle pressé au-dessus de la tête|Overhead Pilates ring press||h=svend t=isolation p=chest,frontDelts s=triceps e=other a=ringArmsUp g=pilates-ring-arms
pilates-ring-roll-up|Enroulement avec cercle|Ring roll-up||s=hipFlexors,chest e=other a=pilRollUp g=pilates-roll-up
pilates-band-roll-down|Enroulement arrière avec élastique|Band roll-down||s=hipFlexors,biceps e=band a=pilRollBack g=pilates-roll-down
pilates-ball-hundred|Le cent, ballon entre les chevilles|Ball hundred||t=hold m=t s=adductors,hipFlexors e=ball a=pilHundred g=pilates-hundred
@reformer|compound|quads,glutes|hamstrings,calves,abs|reformer|r|refFoot|
reformer-footwork-toes|Reformer, poussées sur les orteils|Reformer footwork on toes||
reformer-footwork-heels|Reformer, poussées sur les talons|Reformer footwork on heels||p=quads,glutes,hamstrings s=abs g=reformer-footwork-toes
reformer-footwork-arches|Reformer, poussées sur la voûte des pieds|Reformer footwork on arches||g=reformer-footwork-toes
reformer-footwork-wide|Reformer, poussées pieds écartés|Reformer wide footwork||p=quads,adductors,glutes s=calves g=reformer-footwork-toes
reformer-footwork-v|Reformer, poussées en V|Reformer V footwork||p=quads,adductors,glutes s=calves g=reformer-footwork-toes
reformer-footwork-single|Reformer, poussées sur une jambe|Reformer single-leg footwork||side a=refFoot+leg g=reformer-footwork-toes
reformer-calf|Reformer, montées de mollets|Reformer calf raises||t=isolation p=calves s=quads a=refCalf
reformer-running|Reformer, course sur la barre|Reformer running||p=calves,quads s=hamstrings a=refRun
reformer-jump|Reformer, sauts sur la planche|Reformer jumpboard||h=jump t=power p=quads,calves s=glutes a=refJump
reformer-hundred|Reformer, le cent|Reformer hundred||h=pilates t=hold m=t p=abs s=lats,hipFlexors a=refHundred
reformer-coordination|Reformer, coordination|Reformer coordination||h=pilates p=abs s=lats,triceps,hipFlexors a=refHundred
reformer-bridge|Reformer, pont fessier|Reformer bridge||h=gluteBridge p=glutes,hamstrings s=abs a=refBridge
reformer-feet-straps-circles|Reformer, cercles de jambes dans les sangles|Reformer leg circles in straps||p=adductors,hamstrings s=glutes,abs a=refLegs
reformer-feet-straps-frogs|Reformer, grenouille dans les sangles|Reformer frogs||p=adductors,glutes s=quads,abs a=refFrog
reformer-feet-straps-lower|Reformer, descentes de jambes dans les sangles|Reformer leg lowers in straps||p=hamstrings,abs s=glutes a=refLegs g=reformer-feet-straps-circles
reformer-feet-straps-open|Reformer, ouvertures de jambes dans les sangles|Reformer leg openings in straps||p=adductors s=abductors,hamstrings a=refLegsOpen g=reformer-feet-straps-circles
reformer-short-spine|Reformer, enroulé court de la colonne|Reformer short spine massage||h=pilates p=abs,hamstrings s=lowerBack,glutes a=refShortSpine
reformer-long-spine|Reformer, enroulé long de la colonne|Reformer long spine massage||h=pilates p=abs,hamstrings s=lowerBack,glutes a=refShortSpine g=reformer-short-spine
reformer-arms-pull|Reformer, tirages bras tendus allongé|Reformer supine arm press||h=straightArm t=isolation p=lats s=triceps,abs a=refArms
reformer-arms-circles|Reformer, cercles de bras allongé|Reformer supine arm circles||h=straightArm t=isolation p=lats,chest s=triceps,abs a=refArms g=reformer-arms-pull
reformer-arms-triceps|Reformer, extensions des triceps allongé|Reformer supine triceps press||h=pushdown t=isolation p=triceps s=abs a=refTri
reformer-row-front|Reformer, rowing assis face à l’avant|Reformer front rowing||h=ohp p=frontDelts,abs s=triceps a=refRowFront
reformer-row-back|Reformer, rowing assis face à l’arrière|Reformer back rowing||h=seatedRow p=upperBack,abs s=biceps,rearDelts a=refRowBack
reformer-biceps|Reformer, curl assis|Reformer seated biceps curl||h=curl t=isolation p=biceps s=forearms,abs a=refCurl
reformer-chest|Reformer, poussées de poitrine à genoux|Reformer kneeling chest press||h=chestCable p=chest s=triceps,frontDelts,abs a=refChest
reformer-kneel-arms|Reformer, extensions de bras à genoux|Reformer kneeling arm pull||h=straightArm p=lats,abs s=triceps a=refKneelArms
reformer-swan|Reformer, le cygne sur la box|Reformer swan on long box||h=superman p=lowerBack s=glutes,upperBack a=refSwan
reformer-pull-straps|Reformer, tirages à plat ventre sur la box|Reformer pulling straps||h=proneRaise p=lats,upperBack s=triceps,rearDelts a=refPullStraps
reformer-pull-t|Reformer, tirages en T à plat ventre|Reformer pulling straps T||h=proneRaise p=rearDelts,upperBack s=lats a=refPullStraps g=reformer-pull-straps
reformer-backstroke|Reformer, dos crawlé sur la box|Reformer backstroke||h=pilates p=abs s=hipFlexors,frontDelts a=refHundred
reformer-teaser|Reformer, teaser sur la box|Reformer teaser||h=vup p=abs s=hipFlexors,lats a=refTeaser
reformer-short-box|Reformer, enroulé assis sur la box courte|Reformer short box round||h=pilates p=abs s=hipFlexors a=refShortBox
reformer-short-box-flat|Reformer, bascule dos plat sur la box courte|Reformer short box flat||h=pilates p=abs,lowerBack s=hipFlexors a=refShortBoxFlat g=reformer-short-box
reformer-short-box-twist|Reformer, rotation sur la box courte|Reformer short box twist||h=pilates p=obliques s=abs a=refShortBox g=reformer-short-box
reformer-short-box-tree|Reformer, l’arbre|Reformer tree||h=pilates side p=abs,hamstrings s=hipFlexors a=refTree
reformer-long-stretch|Reformer, planche qui avance et recule|Reformer long stretch||h=plankMove p=abs s=frontDelts,lats a=refPlank
reformer-down-stretch|Reformer, extension à genoux sur les mains|Reformer down stretch||h=plankMove p=hipFlexors,lowerBack s=triceps,abs a=refDownStretch
reformer-elephant|Reformer, l’éléphant|Reformer elephant||h=plankMove p=abs,hamstrings s=frontDelts,calves a=refElephant
reformer-knee-stretch-round|Reformer, poussées à genoux dos rond|Reformer knee stretch round||h=kneeTuck p=abs,quads s=glutes a=refKnee
reformer-knee-stretch-flat|Reformer, poussées à genoux dos plat|Reformer knee stretch flat||h=kneeTuck p=abs,glutes s=quads,lowerBack a=refKnee g=reformer-knee-stretch-round
reformer-knees-off|Reformer, poussées genoux décollés|Reformer knees-off||h=kneeTuck p=abs,quads s=frontDelts a=refKneeOff g=reformer-knee-stretch-round
reformer-up-stretch|Reformer, du pic à la planche|Reformer up stretch||h=kneeTuck p=abs s=frontDelts,hamstrings a=refPike
reformer-pike|Reformer, pic mains sur la barre|Reformer pike||h=kneeTuck p=abs s=frontDelts,hipFlexors a=refPike g=reformer-up-stretch
reformer-snake|Reformer, le serpent|Reformer snake||h=plankMove side p=obliques,abs s=frontDelts a=refPlank g=reformer-long-stretch
reformer-star|Reformer, l’étoile en gainage latéral|Reformer star||h=sidePlank side p=obliques,abductors s=frontDelts a=refSide
reformer-side-split|Reformer, écarts debout|Reformer side splits||p=adductors,abductors s=glutes a=refSideSplit
reformer-front-split|Reformer, grand écart debout|Reformer front splits||h=stretchLeg t=mobility m=t side p=hamstrings,hipFlexors s=quads a=refLunge
reformer-scooter|Reformer, trottinette|Reformer scooter||h=lunge side p=glutes,quads s=hamstrings,abs a=refScooter
reformer-lunge|Reformer, fente avec chariot|Reformer lunge||h=lunge side p=quads,glutes s=hamstrings,hipFlexors a=refScooter
reformer-skating|Reformer, patineur|Reformer skating||h=sideLeg side p=abductors,glutes s=quads a=refSideSplit
reformer-mermaid|Reformer, la sirène|Reformer mermaid||h=stretchUpper t=mobility m=t side p=obliques,lats s=- a=refMermaid
reformer-hamstring-curl|Reformer, leg curl à plat ventre|Reformer prone hamstring curl||h=legCurl t=isolation p=hamstrings s=glutes a=refLegCurl
reformer-side-lying-leg|Reformer, poussées de jambe sur le côté|Reformer side-lying leg press||h=legPress side p=glutes,abductors s=quads a=refSideLeg
reformer-semi-circle|Reformer, demi-cercle du bassin|Reformer semi-circle||h=gluteBridge p=glutes,lowerBack s=hamstrings,quads a=refBridge
reformer-tendon-stretch|Reformer, montées assis au-dessus de la barre|Reformer tendon stretch||h=dip p=abs,triceps s=hipFlexors,calves a=refTendon
@studio|compound|abs|frontDelts,triceps|other|r|chairPump|
chair-pump-double|Chaise Pilates, poussées des deux pieds|Pilates chair double-leg pump||h=reformer p=quads,glutes s=calves,abs a=chairPump
chair-pump-single|Chaise Pilates, poussées d’un pied debout|Pilates chair standing pump||h=reformer side p=quads,glutes s=abs a=chairPumpStand g=chair-pump-double
chair-step-up|Chaise Pilates, montée sur la chaise|Pilates chair mountain climb||h=stepUp side p=quads,glutes s=hamstrings,abs a=chairClimb
chair-pike|Chaise Pilates, pic debout sur la pédale|Pilates chair pike||h=kneeTuck p=abs s=frontDelts,triceps a=chairPike
chair-triceps|Chaise Pilates, extensions des triceps assis|Pilates chair triceps press||h=dip p=triceps s=chest,frontDelts a=chairTri
chair-swan|Chaise Pilates, le cygne|Pilates chair swan||h=superman p=lowerBack s=glutes,triceps a=chairSwan
chair-side-body|Chaise Pilates, inclinaison sur le côté|Pilates chair side body||h=sideBend side p=obliques s=lats a=chairSide
cadillac-roll-down|Cadillac, enroulement avec barre|Cadillac roll-down||h=pilates p=abs s=lats,hipFlexors a=pilRollBack+rod
cadillac-leg-springs|Cadillac, jambes dans les ressorts|Cadillac leg springs||h=pilates p=hamstrings,abs s=adductors,glutes a=legSprings
cadillac-push-through|Cadillac, poussée de la barre|Cadillac push-through||h=stretchBack t=mobility m=r p=lats,abs s=hamstrings a=cadPush
cadillac-monkey|Cadillac, le singe|Cadillac monkey||h=pilates p=abs,hamstrings s=calves a=cadMonkey
barrel-side-stretch|Baril, étirement du flanc|Ladder barrel side stretch||h=stretchUpper t=mobility m=t side p=obliques s=lats a=ballSide
barrel-swan|Baril, le cygne|Barrel swan||h=superman p=lowerBack s=glutes,upperBack a=ballBackExt2
barrel-sit-up|Baril, enroulement du dos|Ladder barrel sit-up||h=situp p=abs s=hipFlexors a=crunchBall2
@barre|isolation|glutes,quads|calves,adductors|bodyweight|r|barrePlie|
barre-plie-first|Plié en première position|First-position plié|. pulse|p=quads,adductors s=glutes,calves
barre-plie-second|Plié en seconde position|Second-position plié|. pulse|p=adductors,quads s=glutes a=barrePlie2
barre-plie-heels|Plié talons levés|Plié with raised heels||p=quads,calves s=adductors a=barrePlieUp g=barre-plie-second
barre-releve|Relevé sur demi-pointes|Relevé|. pulse|p=calves s=quads a=barreReleve
barre-releve-one|Relevé sur une jambe|Single-leg relevé||side p=calves s=abductors a=barreReleveOne g=barre-releve
barre-tendu|Tendu devant, côté, derrière|Tendu||side p=hipFlexors,calves s=adductors,glutes a=barreTendu
barre-degage|Dégagé|Dégagé||side p=hipFlexors,abductors s=adductors a=barreTendu g=barre-tendu
barre-grand-battement|Grand battement|Grand battement||side t=power p=hipFlexors s=hamstrings,quads,abs a=barreKick
barre-arabesque|Arabesque, jambe levée derrière|Arabesque lift|. pulse|side p=glutes s=lowerBack,hamstrings a=barreArab
barre-attitude|Attitude arrière, genou plié|Attitude lift|. pulse|side p=glutes s=abductors,lowerBack a=barreAttitude
barre-passe|Passé, pied au genou|Passé||side p=abductors,hipFlexors s=calves,glutes a=tree
barre-developpe|Développé de jambe|Leg développé||side p=hipFlexors,quads s=abs a=barreDev
barre-rond|Rond de jambe|Rond de jambe||side p=abductors,hipFlexors s=adductors,glutes a=barreTendu g=barre-tendu
barre-parallel-thigh|Descente genoux parallèles sur demi-pointes|Parallel thigh work||p=quads s=calves a=barreThigh
barre-chair-hold|Chaise sur demi-pointes, tenue|Barre chair hold||h=squatIso t=hold m=t p=quads,calves s=glutes a=barreThighHold g=barre-parallel-thigh
barre-diamond|Position en losange, petites descentes|Diamond thigh work||p=quads,adductors s=calves a=barrePlieUp
barre-seat-fold|Fessiers debout penché, jambe derrière|Fold-over seat work|. pulse|side p=glutes s=hamstrings a=kickStandBar
barre-leg-side|Jambe levée sur le côté à la barre|Barre side leg lift|. pulse|side p=abductors s=glutes a=barreSide
barre-pretzel|Position bretzel au sol, levée de jambe|Pretzel leg lift||side p=glutes,abductors s=- a=pretzel
barre-curtsy|Révérence en pulsations|Curtsy pulse||h=curtsy side p=glutes,quads s=abductors a=curtsy+pulse
barre-arms|Bras en croix, petites pulsations|Light-weight arm pulses||h=lateral p=sideDelts s=traps e=dumbbell a=armSmall+db
@rehab|isolation|quads||bodyweight|r|quadSet|s
rehab-quad-set|Contraction du quadriceps, jambe tendue|Quad set||h=isoPush t=hold m=t a=quadSet
rehab-glute-set|Contraction des fessiers allongé|Glute set||h=isoPush t=hold both m=t p=glutes s=- a=vacuumLying
rehab-ham-set|Contraction des ischios, talon dans le sol|Hamstring set||h=isoPush t=hold m=t p=hamstrings s=- a=heelDig g=leg-curl-iso-hold
rehab-slr|Levée de jambe tendue allongé|Straight-leg raise|. ankle pause|h=legLift p=quads,hipFlexors a=slr
rehab-slr-out|Levée de jambe tendue, pointe vers l’extérieur|Turned-out straight-leg raise||h=legLift p=quads,adductors a=slr g=rehab-slr
rehab-short-arc|Extension terminale du genou sur rouleau|Short-arc quad|. ankle|h=legExtension e=roller a=shortArc
rehab-heel-slide|Glissé du talon allongé|Heel slide||h=dynamic t=mobility p=hamstrings,quads a=heelSlide
rehab-heel-slide-wall|Glissé du pied sur le mur|Wall heel slide||h=dynamic t=mobility p=quads a=heelSlideWall g=rehab-heel-slide
rehab-knee-bend-sit|Flexion du genou assis, pied qui recule|Seated knee flexion||h=dynamic t=mobility p=hamstrings e=bench,bodyweight a=seatKneeBend
rehab-patella|Mobilisation de la rotule|Patellar mobilisation||h=dynamic t=mobility a=quadSet g=rehab-quad-set
rehab-prone-hang|Genou en extension, talon sur un support|Heel-prop knee extension||h=stretchLeg t=mobility m=t p=hamstrings s=calves e=other a=heelProp
rehab-wall-slide-squat|Squat glissé contre un mur|Wall slide squat||h=airSquat both t=compound p=quads,glutes a=wallSlideSquat
rehab-wall-squat-ball|Squat au mur, ballon entre les genoux|Wall squat with ball squeeze||h=airSquat both t=compound p=quads,adductors e=ball a=wallSlideSquatBall
rehab-mini-squat|Mini-squat en se tenant|Supported mini squat||h=airSquat both t=compound p=quads s=glutes a=miniSquat
rehab-single-mini-squat|Mini-squat sur une jambe|Single-leg mini squat||h=singleSquat t=compound p=quads,glutes s=abductors a=pistol+top
rehab-step-tap|Descente d’une petite marche, talon effleuré|Heel tap step-down||h=stepUp t=compound p=quads s=glutes e=bench,bodyweight a=stepDown
rehab-decline-squat|Squat sur une jambe, plan incliné|Single-leg decline squat|. |h=singleSquat t=compound p=quads s=glutes e=other,bodyweight a=declineSquat
rehab-decline-squat-two|Squat sur plan incliné|Decline board squat||h=airSquat both t=compound p=quads s=glutes e=other,bodyweight a=airSquat+heels g=rehab-decline-squat
rehab-hip-abd-iso|Poussée de la cuisse contre un mur|Standing wall hip abduction hold||h=isoPush t=hold m=t p=abductors s=glutes a=wallAbd
rehab-clam-iso|Genoux ouverts contre sangle|Isometric clamshell||h=isoPush both t=hold m=t p=abductors,glutes e=band a=gluteBridgeHold+kneeBand2
rehab-bridge-band-march|Pont fessier et montées de genou avec élastique|Banded bridge march||h=gluteBridge both p=glutes,abductors s=hamstrings,abs e=band a=gluteBridgeMarch+kneeBand
rehab-hip-ir|Rotation interne de hanche assis à l’élastique|Seated band hip internal rotation||p=abductors s=- e=band,bench a=seatHipRot+feetBand
rehab-hip-er|Rotation externe de hanche assis à l’élastique|Seated band hip external rotation||p=glutes s=- e=band,bench a=seatHipRot+feetBand
rehab-hip-ext-prone|Extension de hanche à plat ventre, genou plié|Prone bent-knee hip extension||h=superman p=glutes s=lowerBack a=proneBentHip
rehab-ankle-dorsi|Flexion du pied vers soi à l’élastique|Band ankle dorsiflexion||h=ankleBand p=calves e=band a=tibialisBand g=tibialis-raise-band
rehab-ankle-ever|Pied vers l’extérieur à l’élastique|Band ankle eversion||h=ankleBand p=calves e=band a=ankleSideOut
rehab-ankle-inv|Pied vers l’intérieur à l’élastique|Band ankle inversion||h=ankleBand p=calves e=band a=ankleSideIn g=rehab-ankle-ever
rehab-ankle-iso|Poussée isométrique du pied contre un mur|Isometric ankle eversion||h=isoPush t=hold m=t p=calves a=ankleSideOut+wallShoe
rehab-calf-ecc|Descente lente du mollet sur une jambe|Eccentric heel drop||h=calf p=calves e=bodyweight,bench a=calfOneStep+tempo g=calf-raise-single-step
rehab-calf-ecc-floor|Descente lente du mollet, au sol|Floor eccentric heel drop||h=calf p=calves a=calfOne+tempo g=calf-raise-single
rehab-shoulder-pendulum|Balancier du bras, buste penché|Shoulder pendulum||h=dynamic t=mobility p=frontDelts s=rearDelts a=pendulumArm
rehab-shoulder-walk|Marche des doigts sur le mur|Finger wall walk||h=dynamic t=mobility p=frontDelts s=sideDelts a=fingerWalk
rehab-shoulder-table|Glissé des mains sur une table|Table slide||h=dynamic t=mobility both p=frontDelts s=lats e=bench,bodyweight a=tableSlide
rehab-shoulder-stick-flex|Élévation des bras avec bâton, allongé|Supine stick flexion||h=dynamic t=mobility both p=frontDelts s=lats e=other a=stickOver
rehab-shoulder-stick-er|Rotation externe avec bâton, allongé|Supine stick external rotation||h=dynamic t=mobility p=rearDelts s=- e=other a=stickRot
rehab-shoulder-pulley|Élévation du bras à la poulie de porte|Over-door pulley||h=dynamic t=mobility p=frontDelts s=sideDelts e=other a=doorPulley
rehab-shoulder-iso-flex|Poussée du poing vers l’avant contre un mur|Isometric shoulder flexion||h=isoPush t=hold m=t p=frontDelts a=isoFlex
rehab-shoulder-iso-abd|Poussée du coude vers l’extérieur contre un mur|Isometric shoulder abduction||h=isoPush t=hold m=t p=sideDelts a=lateralWall g=lateral-raise-wall
rehab-shoulder-iso-ext|Poussée du coude vers l’arrière contre un mur|Isometric shoulder extension||h=isoPush t=hold m=t p=rearDelts s=lats a=isoExt
rehab-shoulder-side-abd|Élévation du bras allongé sur le côté, sans charge|Side-lying shoulder abduction||h=lateral p=sideDelts s=- a=lateralSideLying+none
rehab-shoulder-prone-ext|Extension du bras à plat ventre|Prone shoulder extension|. |h=proneRaise p=rearDelts s=triceps,lats e=dumbbell,bench a=proneExt
rehab-shoulder-prone-row|Tirage à plat ventre au bord d’un lit|Prone row to neutral||h=rearRow p=upperBack,rearDelts s=biceps e=dumbbell,bench a=proneRowBed
rehab-scap-clock|Omoplate en horloge contre un mur|Scapular clock||h=dynamic t=mobility p=upperBack s=traps a=wallScap g=shoulder-scap-push
rehab-scap-depress|Abaissement des épaules assis, mains en appui|Seated press-up||h=dip both p=lats,triceps s=traps e=bench,bodyweight a=seatPressUp
rehab-serratus-wall|Glissé des avant-bras au mur, omoplates écartées|Serratus wall slide||h=wallSlide both t=mobility p=upperBack s=frontDelts a=rollerWallSlide+none g=wall-slide-foam
rehab-serratus-punch-stand|Poussée d’omoplate debout à l’élastique|Standing band serratus punch||h=serratus p=chest s=frontDelts e=band a=serratusStand g=serratus-punch-cable
rehab-ytwl|Enchaînement Y, T, W, L à plat ventre|Prone Y-T-W-L||h=proneRaise both p=upperBack,rearDelts s=traps a=ytwl
rehab-elbow-ecc-ext|Descente lente du poignet, dos de la main|Eccentric wrist extension||h=wrist p=forearms s=- e=dumbbell a=wristCurl+one+tempo g=wrist-extension-one
rehab-elbow-twist-bar|Torsion d’une barre souple|Flexible bar twist||h=wrist p=forearms s=- e=other a=wringTowel g=wrist-wrench
rehab-elbow-grip-iso|Poing serré, coude tendu|Straight-arm grip squeeze||h=gripper t=hold m=t p=forearms s=- e=other a=gripHoldFront
rehab-nerve-median|Glissement du nerf médian|Median nerve glide||h=dynamic t=mobility p=forearms s=biceps a=nerveArm
rehab-nerve-ulnar|Glissement du nerf ulnaire|Ulnar nerve glide||h=dynamic t=mobility p=forearms s=triceps a=nerveArm g=rehab-nerve-median
rehab-nerve-radial|Glissement du nerf radial|Radial nerve glide||h=dynamic t=mobility p=forearms s=triceps a=nerveArm g=rehab-nerve-median
rehab-tendon-glide|Glissement des tendons des doigts|Finger tendon glides||h=dynamic t=mobility p=forearms s=- a=gripper g=stretch-finger-fan
rehab-putty|Pâte à malaxer|Therapy putty squeeze||h=gripper p=forearms s=- e=other a=gripper g=hand-gripper
rehab-back-press-elbow|Extension du dos sur les coudes|Prone on elbows||h=stretchBack t=mobility both m=t p=lowerBack s=abs a=sphinxPose g=stretch-sphinx
rehab-back-tilt-stand|Bascule du bassin contre un mur|Standing pelvic tilt||h=mobility t=mobility both p=abs s=glutes a=wallTilt g=pelvic-tilt
rehab-back-hinge-table|Charnière de hanche, mains sur une table|Supported hip hinge||h=goodMorning t=mobility both p=glutes,hamstrings s=lowerBack a=hingeTable
rehab-back-side-glide|Glissé latéral du bassin contre un mur|Standing side glide||h=dynamic t=mobility p=obliques s=lowerBack a=sideGlide
rehab-neck-iso-side|Résistance du cou sur le côté|Isometric neck side bend||h=isoPush t=hold m=t p=neck s=traps a=neckIsoSide g=neck-isometric
rehab-neck-iso-back|Résistance du cou vers l’arrière|Isometric neck extension||h=isoPush t=hold both m=t p=neck s=traps a=neckIsoBack g=neck-isometric
rehab-neck-iso-rotate|Résistance du cou en rotation|Isometric neck rotation||h=isoPush t=hold m=t p=neck s=traps a=neckIsoSide g=neck-isometric
rehab-neck-band|Résistance du cou à l’élastique|Band neck extension||h=neck both p=neck s=traps e=band a=neckBand
rehab-neck-ball|Tête contre un ballon au mur|Neck ball press||h=isoPush t=hold both m=t p=neck s=- e=ball a=neckBall
rehab-neck-bridge|Pont sur la tête avec les mains|Hand-assisted wrestler’s bridge||h=neck t=hold both m=t p=neck s=traps,glutes a=neckBridge
rehab-neck-bridge-front|Pont avant sur la tête, mains au sol|Front neck bridge||h=neck t=hold both m=t p=neck s=traps,abs a=neckFront g=rehab-neck-bridge
neck-curl-plate|Flexion du cou avec disque, allongé|Plate neck curl||h=neck both p=neck s=- e=plate,bench m=w a=neckBenchFlex g=neck-flexion-w
neck-extension-plate|Extension du cou avec disque, à plat ventre|Plate neck extension||h=neck both p=neck s=traps e=plate,bench m=w a=neckBenchExt g=neck-extension-w
neck-side-plate|Flexion latérale du cou avec disque|Plate side neck raise||h=neck p=neck s=traps e=plate,bench m=w a=neckSide g=neck-lateral
@foot|isolation|calves||bodyweight|r|shortFoot|s
foot-short|Pied court, voûte creusée|Short foot||t=hold m=t a=shortFoot
foot-towel-curl|Serviette ramassée avec les orteils|Towel toe curl||e=other a=toeCurl
foot-marble|Billes ramassées avec les orteils|Marble pickup||e=other a=toeCurl g=foot-towel-curl
foot-toe-yoga|Gros orteil levé seul, puis les autres|Toe yoga||a=toeLift
foot-toe-spread|Orteils écartés|Toe spread||a=toeLift g=foot-toe-yoga
foot-toe-raise|Orteils levés, talon et avant-pied au sol|Toe raise||a=toeLift g=foot-toe-yoga
foot-toe-press|Orteils appuyés dans le sol|Toe press||h=isoPush t=hold m=t a=shortFoot g=foot-short
foot-big-toe-band|Gros orteil tiré vers le bas à l’élastique|Band big toe press||e=band a=bandPlantar g=calf-raise-seated-band
foot-heel-raise-ball|Montées de mollets, balle entre les talons|Ball-squeeze heel raise||h=calf both s=adductors e=ball/other a=calfRaise g=calf-raise
foot-toe-raise-step|Montées de mollets, orteils relevés|Toe-extended calf raise||h=calf e=bodyweight,other a=calfOne g=calf-raise-single
foot-arch-lift|Voûtes levées, pieds à plat|Arch lifts||both a=shortFoot g=foot-short
foot-edge-walk|Marche sur le bord extérieur des pieds|Outer-edge walk||h=tibialis both m=t a=tiptoeWalk
foot-inner-walk|Marche sur le bord intérieur des pieds|Inner-edge walk||h=tibialis both m=t a=tiptoeWalk g=foot-edge-walk
foot-doming-stand|Pied court debout sur une jambe|Single-leg short foot||h=balance t=hold m=t s=abductors a=balanceOne g=foot-short
@balance|hold|abductors,calves|glutes,abs|bodyweight|t|balanceOne|s
balance-one|Équilibre sur une jambe|Single-leg balance||
balance-one-eyes|Équilibre sur une jambe, yeux fermés|Eyes-closed single-leg balance||g=balance-one
balance-one-head|Équilibre sur une jambe, tête qui tourne|Single-leg balance with head turns||g=balance-one
balance-tandem|Équilibre, un pied devant l’autre|Tandem stance||a=tandem
balance-tandem-walk|Marche talon-pointe sur une ligne|Heel-to-toe walk||both a=tandemWalk
balance-tandem-back|Marche talon-pointe à reculons|Backward heel-to-toe walk||both a=tandemWalk g=balance-tandem-walk
balance-beam|Marche sur une poutre basse|Low-beam walk||both e=other a=beamWalk g=balance-tandem-walk
balance-reach-floor|Équilibre, main vers le sol|Single-leg floor reach||h=singleRdl t=compound m=r p=glutes,hamstrings s=abductors,calves a=singleReachDown
balance-star|Équilibre, jambe libre en étoile|Star balance reach||t=compound m=r p=glutes,abductors s=quads,calves a=starReach
balance-y|Équilibre, trois directions en Y|Y-balance reach||t=compound m=r p=glutes,abductors s=quads,calves a=starReach g=balance-star
balance-clock|Équilibre, bras en horloge|Single-leg arm clock||t=compound m=r p=abductors,calves s=glutes,frontDelts a=balanceArm
balance-swing|Équilibre avec balancé de l’autre jambe|Single-leg stance with leg swing||t=compound m=r p=abductors,glutes s=calves,hipFlexors a=legSwingFree
balance-knee-hold|Équilibre, genou levé tenu|Knee-up balance hold||p=hipFlexors,abductors s=calves a=balanceKnee
balance-pass|Équilibre avec ballon passé autour de soi|Single-leg ball pass||t=compound m=r p=abductors,calves s=abs e=ball a=balancePass
balance-catch|Équilibre avec lancer et rattrapé|Single-leg ball catch||t=compound m=r p=abductors,calves s=abs,frontDelts e=ball a=balanceCatch
balance-pad|Équilibre sur coussin mousse|Foam-pad single-leg balance||e=other a=balancePad
balance-pad-two|Équilibre pieds joints sur coussin mousse|Foam-pad feet-together stand||both e=other a=padTwo g=balance-pad
balance-bosu|Équilibre sur une jambe, BOSU|BOSU single-leg balance||e=bosu a=balanceOne+dome
balance-bosu-two|Équilibre à deux pieds sur BOSU retourné|BOSU flat-side stand||both e=bosu a=padTwo+domeUp g=balance-bosu
balance-board|Équilibre sur planche instable|Wobble board stand||both e=other a=boardStand
balance-board-tilt|Bascules sur planche instable|Wobble board tilts||both t=compound m=r e=other a=boardTilt g=balance-board
balance-board-one|Planche instable sur une jambe|Single-leg wobble board||e=other a=boardOne g=balance-board
balance-roller-board|Équilibre sur planche à rouleau|Roller board balance||both e=other a=rollerBoard g=balance-board
balance-slack|Équilibre sur une sangle tendue|Slackline balance||e=other a=slackline
balance-slack-walk|Marche sur une sangle tendue|Slackline walk||both e=other a=slackWalk g=balance-slack
balance-step-stick|Pas en avant et équilibre tenu|Step and hold||t=compound m=r p=glutes,abductors s=quads,calves a=stepStick
balance-lateral-stick|Pas de côté et équilibre tenu|Lateral step and hold||t=compound m=r p=abductors,glutes s=quads,calves a=stepSideStick
balance-turn|Demi-tour sur place, pas à pas|Standing turn practice||both t=compound m=r p=abductors s=calves,quads a=marchPlace
balance-squat-bosu|Squat sur BOSU|BOSU squat|. pause|h=airSquat both t=compound m=r p=quads,glutes s=abductors,calves e=bosu a=airSquat+domeUp
balance-squat-bosu-one|Squat sur une jambe, BOSU|BOSU single-leg squat||h=singleSquat t=compound m=r p=quads,glutes s=abductors e=bosu a=pistol+top+dome g=balance-squat-bosu
balance-lunge-bosu|Fentes avant sur BOSU|BOSU forward lunge||h=lunge t=compound m=r p=quads,glutes s=abductors,calves e=bosu a=lungeBosu
balance-lunge-bosu-back|Fentes arrière depuis BOSU|BOSU reverse lunge||h=lunge t=compound m=r p=glutes,quads s=abductors,calves e=bosu a=lungeBosuBack g=balance-lunge-bosu
balance-lunge-bosu-side|Fentes latérales vers BOSU|BOSU lateral lunge||h=lateralLunge t=compound m=r p=adductors,glutes s=quads e=bosu a=sideLungeBosu g=balance-lunge-bosu
balance-split-bosu|Squat fendu, pied avant sur BOSU|BOSU split squat||h=splitSquat t=compound m=r p=quads,glutes s=abductors e=bosu a=splitBosu g=balance-lunge-bosu
balance-step-bosu|Montées sur BOSU|BOSU step-up||h=stepUp t=compound m=r p=quads,glutes s=calves e=bosu a=stepBosu
balance-hop-bosu|Sauts sur BOSU|BOSU hop||h=jump both t=power m=r p=quads,calves s=glutes e=bosu a=hopBosu
balance-hop-bosu-side|Sauts latéraux par-dessus BOSU|BOSU lateral hop-over||h=floorCardio both t=cardio m=t p=cardio s=quads,abductors e=bosu a=bosuSide
balance-rdl-bosu|Soulevé sur une jambe, BOSU|BOSU single-leg deadlift||h=singleRdl t=compound m=r p=hamstrings,glutes s=calves,abductors e=bosu a=singleReach+dome
balance-kneel-ball|Équilibre à genoux sur swiss ball|Stability-ball kneeling balance||both p=abs s=adductors,quads e=ball a=kneelBall
balance-kneel-bosu|Équilibre à genoux sur BOSU|BOSU kneeling balance||both p=abs s=glutes e=bosu a=kneelBosu g=balance-kneel-ball
balance-sit-ball|Assis sur swiss ball, un pied levé|Seated ball foot lift||p=abs s=hipFlexors e=ball a=sitBallLift
balance-sit-ball-bounce|Rebonds assis sur swiss ball|Seated ball bounce||both h=floorCardio t=cardio p=cardio s=quads,abs e=ball a=sitBallBounce
balance-sit-ball-circle|Cercles de bassin assis sur swiss ball|Seated ball pelvic circles||both h=dynamic t=mobility m=r p=abs,lowerBack s=obliques e=ball a=sitBallCircle
@senior|compound|quads,glutes|hamstrings|bench,bodyweight|r|sitStand|
chair-sit-stand|Se lever d’une chaise et se rasseoir|Sit-to-stand|. pause tempo|
chair-sit-stand-arms|Se lever d’une chaise en poussant avec les mains|Hands-assisted sit-to-stand||s=triceps,hamstrings a=sitStandHands g=chair-sit-stand
chair-sit-stand-one|Se lever d’une chaise, un pied en avant|Staggered sit-to-stand||side a=sitStand+bst g=chair-sit-stand
chair-sit-stand-weight|Se lever d’une chaise avec charge|Goblet sit-to-stand||e=dumbbell/kettlebell,bench m=w a=sitStandGob g=chair-sit-stand
chair-sit-stand-ball|Se lever d’une chaise, ballon entre les genoux|Ball-squeeze sit-to-stand||s=adductors,hamstrings e=ball,bench a=sitStandBall g=chair-sit-stand
chair-march|Montées de genou assis|Seated marching|. ankle|h=chair t=isolation p=hipFlexors s=abs a=seatMarch
chair-leg-extension|Extension d’une jambe assis|Seated leg extension|. ankle pause|h=chair t=isolation side p=quads s=hipFlexors a=seatLegExt
chair-leg-extension-both|Extension des deux jambes assis|Seated double leg extension||h=chair t=isolation p=quads,hipFlexors s=abs a=seatLegExtBoth g=chair-leg-extension
chair-heel-raise|Montées de talons assis|Seated heel raise||h=chair t=isolation p=calves s=- a=seatHeel
chair-toe-raise|Montées de pointes assis|Seated toe raise||h=chair t=isolation p=calves s=- a=seatToe
chair-heel-toe|Talons puis pointes assis|Seated heel-toe rock||h=chair t=mobility p=calves s=- a=seatHeel g=chair-heel-raise
chair-hip-open|Ouverture d’un genou sur le côté, assis|Seated knee opening||h=chair t=isolation side p=abductors s=glutes a=seatOpen
chair-hip-open-band|Ouverture des genoux assis avec élastique|Seated band knee opening||h=chair t=isolation p=abductors s=glutes e=band,bench a=hipAbductionSeat+kneeBand g=chair-hip-open
chair-knee-squeeze|Ballon serré entre les genoux, assis|Seated knee squeeze||h=ballSqueeze2 t=hold m=t p=adductors s=- e=ball,bench a=seatSqueeze
chair-glute-squeeze|Fessiers serrés, assis|Seated glute squeeze||h=isoPush t=hold m=t p=glutes s=- a=seatStill
chair-lean-side|Inclinaison sur le côté, assis|Seated side bend||h=chair t=mobility p=obliques s=lats a=seatSide
chair-twist|Rotation du buste assis|Seated torso rotation||h=chair t=mobility p=obliques s=lowerBack a=seatRotate g=thoracic-rotation-seated
chair-twist-ball|Rotation du buste assis avec ballon|Seated ball twist||h=chair p=obliques s=abs e=ball,bench a=seatTwistBall
chair-crunch|Crunch assis sur une chaise|Seated chair crunch||h=chair t=isolation p=abs s=hipFlexors a=seatCrunch
chair-knee-elbow|Genou vers le coude opposé, assis|Seated knee to elbow||h=chair p=abs,obliques s=hipFlexors a=seatKneeElbow
chair-lean-back|Bascule arrière du buste, assis|Seated lean-back||h=chair p=abs s=hipFlexors a=seatLean
chair-arm-raise|Montée des bras assis, sans charge|Seated arm raise||h=chair t=mobility p=frontDelts s=upperBack a=seatArms
chair-arm-circle|Cercles de bras assis|Seated arm circles||h=chair t=mobility p=sideDelts,frontDelts s=- a=seatArmCircle
chair-punch|Coups de poing assis|Seated punches||h=boxing t=cardio m=t p=cardio s=frontDelts,triceps,obliques a=seatPunch
chair-jack|Bras et jambes en étoile, assis|Seated star jack||h=chair t=cardio m=t p=cardio s=abductors,sideDelts a=seatedJack g=jack-chair
chair-tap-dance|Pointes et talons rapides, assis|Seated toe-heel taps||h=chair t=cardio m=t p=cardio s=calves,hipFlexors a=seatTap
chair-run|Course assis|Seated running||h=chair t=cardio m=t p=cardio s=hipFlexors,abs a=seatRun
chair-row-band|Tirage assis à l’élastique sous les pieds|Seated band row on chair|. |h=seatedRow p=upperBack s=biceps,lats e=band,bench a=chairRow g=band-row
chair-press-band|Développé épaules assis à l’élastique|Seated band overhead press||h=ohp p=frontDelts s=triceps e=band,bench a=chairPress g=band-shoulder-press-seat
chair-chest-band|Poussée assis, élastique dans le dos|Seated band chest press||h=chestCable p=chest s=triceps,frontDelts e=band,bench a=chairChest g=band-press
chair-pull-apart|Écarté arrière assis à l’élastique|Chair band pull-apart||h=pullApart t=isolation p=rearDelts,upperBack s=- e=band,bench a=pullApart+seat g=band-pull-apart-seat
chair-scap-squeeze|Omoplates serrées, assis|Seated shoulder-blade squeeze||h=chair t=isolation p=upperBack s=rearDelts a=seatScap
chair-side-leg-stand|Jambe levée sur le côté, main sur une chaise|Chair-supported side leg raise|. ankle|h=chairStand t=isolation side p=abductors s=glutes a=chairSideLeg
chair-back-leg-stand|Jambe levée vers l’arrière, main sur une chaise|Chair-supported back leg raise|. ankle|h=chairStand t=isolation side p=glutes s=hamstrings a=chairBackLeg
chair-knee-curl-stand|Talon vers la fesse, main sur une chaise|Chair-supported hamstring curl|. ankle|h=chairStand t=isolation side p=hamstrings s=calves a=standLegCurlFree
chair-heel-stand|Montées sur la pointe des pieds, main sur une chaise|Chair-supported heel raise||h=chairStand t=isolation p=calves s=- a=chairHeel
chair-toe-stand|Pointes levées, main sur une chaise|Chair-supported toe raise||h=chairStand t=isolation p=calves s=- a=chairToe
chair-march-stand|Marche sur place, main sur une chaise|Chair-supported march||h=chairStand p=hipFlexors s=abductors,glutes a=chairMarch
chair-mini-squat|Petit squat, mains sur une chaise|Chair-supported mini squat||h=chairStand p=quads s=glutes a=miniSquat g=rehab-mini-squat
chair-lunge|Fente arrière, main sur une chaise|Chair-supported reverse lunge||h=chairStand side p=quads,glutes s=hamstrings a=chairLunge
chair-one-leg|Équilibre sur une jambe, main sur une chaise|Chair-supported single-leg stand||h=balance t=hold side m=t p=abductors,calves s=glutes a=chairOneLeg g=balance-one
chair-push-up|Pompes contre le dossier d’une chaise ou un plan de travail|Counter push-up||h=pushup p=chest s=triceps,frontDelts a=counterPushup g=push-up-wall
chair-step-tap|Pied posé sur une marche tour à tour|Alternating step tap||h=chairStand p=hipFlexors,quads s=glutes,calves e=bench,bodyweight a=stepTap
chair-floor-transfer|Se mettre au sol et se relever avec une chaise|Chair-assisted floor transfer||h=getup p=quads,glutes s=abs,triceps a=floorTransfer
chair-walk-side|Pas de côté le long d’un plan de travail|Counter side step||h=chairStand p=abductors s=glutes a=counterSide
chair-reach-forward|Bras tendu loin devant, pieds fixes|Forward functional reach||h=chairStand t=mobility p=calves,lowerBack s=glutes a=reachForward
@prenatal|compound|glutes,abs|quads|bodyweight|r|preTilt|
prenatal-pelvic-tilt|Bascule du bassin à quatre pattes, grossesse|Prenatal quadruped pelvic tilt||h=prenatal t=mobility p=abs,lowerBack s=glutes a=catCow g=cat-cow
prenatal-pelvic-floor|Contraction du périnée|Pelvic floor contraction||h=pelvic t=hold m=t p=abs s=- a=seatStill
prenatal-pelvic-floor-quick|Contractions rapides du périnée|Quick pelvic floor lifts||h=pelvic t=isolation p=abs s=- a=seatStill g=prenatal-pelvic-floor
prenatal-breath|Respiration avec serrage du ventre|Transverse abdominal breathing||h=breath t=mobility m=t p=abs s=- a=vacuumSeat g=belly-breathing
prenatal-squat-wall|Squat assisté au mur avec swiss ball, pieds écartés|Prenatal wall ball squat||h=prenatal e=ball p=quads,glutes s=adductors a=wallBallSquat g=wall-ball-squat
prenatal-squat-support|Squat profond en se tenant, grossesse|Prenatal supported squat||h=prenatal p=quads,adductors s=glutes a=deepSquatHeld
prenatal-side-lying-clam|Coquillage avec coussin sous le ventre|Prenatal clamshell||h=prenatal side t=isolation p=abductors,glutes s=- a=clamshell g=clamshell
prenatal-side-leg|Levée de jambe sur le côté, coussin sous le ventre|Prenatal side leg lift||h=prenatal side t=isolation p=abductors s=glutes a=sideLegRaise g=side-leg-raise
prenatal-bird-dog|Bird dog, petite amplitude, grossesse|Prenatal bird dog||h=prenatal p=lowerBack,abs s=glutes a=birdLeg g=bird-dog
prenatal-ball-circles|Cercles de bassin sur swiss ball, grossesse|Birth-ball hip circles||h=prenatal t=mobility p=lowerBack,abs s=obliques e=ball a=sitBallCircle g=balance-sit-ball-circle
prenatal-ball-lean|À genoux, buste appuyé sur swiss ball|Birth-ball lean||h=prenatal t=mobility m=t p=lowerBack s=glutes e=ball a=ballLean
prenatal-row|Tirage assis à l’élastique, dos droit, grossesse|Prenatal seated band row||h=prenatal p=upperBack s=biceps,rearDelts e=band a=chairRow g=band-row
prenatal-incline-push-up|Pompes au plan de travail, grossesse|Prenatal counter push-up||h=prenatal p=chest s=triceps,frontDelts a=counterPushup g=push-up-wall
prenatal-side-plank-knee|Gainage latéral sur les genoux, grossesse|Prenatal knee side plank||h=prenatal side t=hold m=t p=obliques s=abductors a=sidePlankKnee g=side-plank-knees
prenatal-hip-hinge|Charnière de hanche pieds écartés, grossesse|Prenatal wide hip hinge||h=prenatal p=glutes,hamstrings s=lowerBack a=hingeTable g=rehab-back-hinge-table
prenatal-butterfly|Papillon assis sur coussin, grossesse|Prenatal supported butterfly||h=prenatal t=mobility m=t p=adductors s=- a=butterfly g=stretch-butterfly
postnatal-heel-slide|Glissé du talon, ventre serré, après accouchement|Postnatal heel slide||h=prenatal p=abs s=hipFlexors a=heelSlide g=rehab-heel-slide
postnatal-bridge-squeeze|Pont fessier, ballon serré, après accouchement|Postnatal ball bridge||h=prenatal p=glutes,adductors s=abs e=ball a=bridgeSqueeze g=glute-bridge-squeeze
postnatal-toe-tap|Touches de pied allongé, après accouchement|Postnatal toe tap||h=prenatal p=abs s=hipFlexors a=toeTap g=toe-tap
postnatal-stroller-lunge|Fentes marchées avec une poussette|Stroller lunge||h=lunge side p=quads,glutes s=hamstrings a=strollerLunge
@gripping|hold|forearms||other|t|gripHold|
grip-pinch-block|Pince sur bloc lesté|Pinch block lift||side h=grip a=pinchOne
grip-pinch-two|Pince de disques à deux mains|Two-hand plate pinch||h=grip e=plate a=pinchTwo g=plate-pinch
grip-hub|Disque soulevé par le moyeu|Hub lift||h=grip side t=compound m=r e=plate a=pinchOne
grip-plate-curl-hold|Disque tenu à l’horizontale par le bord|Horizontal plate hold||h=grip side e=plate a=curlHold+plate
grip-rolling|Soulevé d’une poignée tournante épaisse|Rolling thick-handle lift||h=grip side t=compound m=r p=forearms s=traps a=pinchLift
grip-fat-hold|Maintien d’haltères à poignée épaisse|Thick-handle dumbbell hold||h=grip e=dumbbell a=gripHold g=grip-hold-db
grip-fat-deadlift|Soulevé de terre à une main, poignée épaisse|One-hand thick-bar deadlift||h=deadlift side t=compound m=w p=forearms,glutes s=traps,hamstrings e=barbell a=deadlift+one
grip-towel-hold|Kettlebell tenu par une serviette|Towel kettlebell hold||h=grip side e=kettlebell,other a=towelHold
grip-finger-db|Haltère hexagonal tenu par la tête|Hex dumbbell head hold||h=grip e=dumbbell a=gripHoldHead
grip-finger-one|Suspension d’une charge sur un doigt|Single-finger lift||h=grip side t=compound m=r a=pinchLift
grip-gripper-hold|Pince à main tenue fermée|Closed gripper hold||h=grip side a=gripper g=hand-gripper
grip-gripper-negative|Pince à main, ouverture freinée|Negative gripper||h=gripper side t=isolation m=r a=gripper+tempo g=hand-gripper
grip-ball-squeeze|Balle serrée dans la main|Ball squeeze grip||h=gripper side t=isolation m=r e=ball/other a=gripper g=hand-gripper
grip-bar-twist|Barre tenue par une extrémité|One-end bar lift||h=wrist side t=isolation m=r e=other a=leverStand
grip-lever-front|Masse levée devant par le poignet|Sledgehammer front lever||h=wrist side t=isolation m=r e=club/other a=clubWrist g=club-wrist-cast
grip-lever-rear|Masse levée derrière par le poignet|Sledgehammer rear lever||h=wrist side t=isolation m=r e=club/other a=clubWristBack g=club-wrist-cast
grip-sledge-face|Masse descendue vers le visage par le poignet|Sledgehammer face lever||h=wrist side t=isolation m=r e=club/other a=clubFace g=club-wrist-cast
grip-finger-push|Flexion des doigts, haltère roulé|Dumbbell finger roll||h=wrist t=isolation side m=w e=dumbbell a=wristStand g=finger-curl
grip-reverse-hold|Barre tenue prise pronation, coudes à 90 degrés|Reverse curl hold||h=grip e=barbell/ezBar a=curlHold+bar
grip-wrist-hold|Poignet tenu à mi-hauteur|Wrist curl hold||h=grip side e=dumbbell a=wristHold
`
