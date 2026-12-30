// Running sessions, cardio machines, swimming, water exercise, boxing and martial arts, dance steps. See build.ts for how to read the table.
export default `
@run|cardio|cardio|quads,calves,hamstrings|cardio|d|run||running
run-easy|Footing facile|Easy run|
run-recovery|Footing de récupération|Recovery run|
run-long|Sortie longue|Long run|
run-tempo|Course au seuil|Tempo run|
run-progressive|Course progressive|Progression run|
run-fartlek|Fartlek|Fartlek|
run-interval-short|Fractionné court, 30 secondes vite et 30 lent|30/30 intervals||s=quads,calves,hamstrings,glutes a=sprint
run-interval-200|Fractionné sur 200 m|200 m repeats||s=quads,calves,hamstrings,glutes a=sprint
run-interval-400|Fractionné sur 400 m|400 m repeats||s=quads,calves,hamstrings,glutes
run-interval-800|Fractionné sur 800 m|800 m repeats|
run-interval-1000|Fractionné sur 1 000 m|1,000 m repeats|
run-interval-pyramid|Fractionné en pyramide|Pyramid intervals|
run-walk|Alternance course et marche|Run-walk intervals||s=quads,calves
run-hill-long|Côtes longues|Long hill repeats||s=glutes,quads,calves,hamstrings a=runHill
run-hill-short|Côtes courtes explosives|Short hill sprints||s=glutes,quads,calves,hamstrings a=sprint g=hill-sprint
run-downhill|Course en descente|Downhill running||s=quads,calves a=runDown
run-sand|Course sur sable|Sand running||s=calves,quads,glutes
run-vest|Course avec gilet lesté|Weighted-vest run||s=quads,calves,glutes
run-parachute|Sprint avec parachute|Parachute sprint||s=glutes,hamstrings,quads,calves a=sprint g=sprint
run-flying|Sprint lancé|Flying sprint||s=hamstrings,glutes,quads,calves a=sprint g=sprint
run-sprint-30|Sprint sur 30 m départ arrêté|30 m standing sprint||s=glutes,quads,hamstrings,calves a=sprint g=sprint
run-sprint-curve|Sprint en virage|Curve sprint||s=glutes,hamstrings,calves,adductors a=sprint g=sprint
run-sprint-partner-band|Sprint assisté par élastique|Band-assisted sprint||s=hamstrings,glutes,quads,calves e=band g=sprint a=sprint+hipBandFront
run-suicides|Navettes à distances croissantes|Ladder shuttle run||s=quads,glutes,adductors a=cutTurn g=shuttle-run
run-beep|Test navette de 20 m|20 m shuttle beep test||s=quads,glutes a=cutTurn g=shuttle-run
run-treadmill-incline|Course sur tapis incliné|Incline treadmill run||s=glutes,quads,calves a=runTreadmill g=treadmill
run-treadmill-interval|Fractionné sur tapis|Treadmill intervals||s=quads,calves,hamstrings a=runTreadmill g=treadmill
run-treadmill-curved|Course sur tapis incurvé sans moteur|Curved manual treadmill||s=hamstrings,glutes,calves a=runTreadmill g=treadmill
run-treadmill-push|Tapis éteint poussé avec les jambes|Deadmill push||h=sled s=quads,glutes,calves p=cardio m=t a=sledPushTread g=treadmill
run-barefoot-grass|Foulées pieds nus dans l’herbe|Barefoot grass strides||s=calves,quads
run-in-place|Course sur place|Running in place||h=floorCardio e=bodyweight m=t a=highKnees g=high-knees
run-stroller|Course avec une poussette|Stroller running||s=quads,calves,glutes a=runStroller
@walk|cardio|cardio|calves|cardio|d|walk||walking
walk-brisk|Marche rapide|Brisk walking||s=calves,glutes
walk-race|Marche athlétique|Race walking||s=calves,glutes,hipFlexors
walk-backward|Marche arrière|Backward walking||s=quads,calves a=walkBack
walk-treadmill|Marche sur tapis|Treadmill walking||a=walkTreadmill
walk-treadmill-incline|Marche sur tapis très incliné|Steep treadmill walk||s=glutes,calves,hamstrings a=walkIncline g=incline-walk
walk-treadmill-backward|Marche arrière sur tapis|Backward treadmill walk||s=quads,calves a=walkBack g=walk-backward
walk-treadmill-vest|Marche inclinée avec gilet lesté|Weighted incline walk||s=glutes,calves,quads a=walkIncline g=incline-walk
walk-treadmill-side|Marche de côté sur tapis lent|Lateral treadmill walk||s=abductors,adductors a=sideShuffle m=t
walk-interval|Marche fractionnée rapide et lente|Interval walking||s=calves,glutes
walk-hand-weights|Marche avec petits haltères|Walking with hand weights||s=calves,frontDelts e=dumbbell a=farmer
walk-in-place|Marche sur place|Marching in place||h=march m=t e=bodyweight p=cardio s=hipFlexors,calves a=marchA
walk-high-knees|Marche genoux hauts|High-knee walk||h=march m=t e=bodyweight p=hipFlexors,cardio s=glutes,calves a=marchA
walk-stairs-two|Montée d’escaliers, deux marches à la fois|Two-at-a-time stair climb||s=glutes,quads,calves m=t a=stairs g=stair-walking
walk-stairs-side|Montée d’escaliers de côté|Sideways stair climb||s=glutes,abductors,quads m=t a=stairs g=stair-walking
walk-stairs-down|Descente d’escaliers contrôlée|Controlled stair descent||s=quads,calves m=t a=stairsDown g=stair-walking
walk-stairs-load|Montée d’escaliers avec sac lesté|Loaded stair climb||s=glutes,quads,calves m=t a=stairs+ruckUp g=stair-walking
walk-stepmill-side|Simulateur d’escalier de côté|Sideways stair climber||s=glutes,abductors,quads m=t a=stairs g=stair-climber
walk-stepmill-skip|Simulateur d’escalier, une marche sur deux|Skip-step stair climber||s=glutes,quads,hamstrings m=t a=stairs g=stair-climber
walk-stepmill-kick|Simulateur d’escalier avec kickback|Stair climber kickback||s=glutes,hamstrings,quads m=t a=stairs g=stair-climber
walk-stepmill-interval|Simulateur d’escalier en fractionné|Stair climber intervals||s=glutes,quads,calves m=t a=stairs g=stair-climber
walk-stepper|Stepper, montées à pédales|Pedal stepper||s=quads,glutes,calves m=t a=stepperMachine
walk-vertical-climber|Simulateur de grimpe vertical|Vertical climber||s=lats,quads,glutes,frontDelts m=t a=vertClimb
walk-ladder-mill|Échelle sans fin|Ladder climber||s=lats,quads,glutes,biceps m=t a=vertClimb
walk-arc|Simulateur en arc|Arc trainer||h=elliptical s=glutes,quads m=t a=elliptical g=elliptical
walk-ellip-reverse|Vélo elliptique en marche arrière|Reverse elliptical||h=elliptical s=quads,hamstrings a=elliptical g=elliptical
walk-ellip-hiit|Vélo elliptique en fractionné|Elliptical intervals||h=elliptical s=quads,glutes a=elliptical g=elliptical
walk-ellip-legs|Vélo elliptique sans les mains|Hands-free elliptical||h=elliptical s=quads,glutes,abs a=ellipticalFree g=elliptical
walk-orienteering|Marche en montagne avec dénivelé|Mountain hike||s=quads,glutes,calves,hamstrings a=walkIncline g=hiking
walk-winter|Ski de randonnée|Ski touring||h=glide s=quads,glutes,hipFlexors,triceps a=nordicWalk g=cross-country-ski
@bike|cardio|cardio|quads,glutes|cardio|d|bike||cycling
bike-sprint|Vélo d’appartement, sprints|Bike sprints||s=quads,glutes,hamstrings a=bikeStation+fast g=stationary-bike
bike-tabata|Vélo, 20 secondes à fond et 10 de repos|20/10 bike intervals||s=quads,glutes a=bikeStation+fast g=stationary-bike
bike-climb|Vélo, montée assise à forte résistance|Seated bike climb||s=quads,glutes,hamstrings a=bikeStation g=spinning
bike-standing|Vélo en danseuse|Standing bike climb||s=quads,glutes,calves a=bikeStand g=spinning
bike-one-leg|Pédalage sur une jambe|Single-leg cycling drill||side s=quads,hamstrings a=bikeStation g=stationary-bike
bike-cadence|Vélo, cadence élevée|High-cadence spin-ups||s=quads,calves a=bikeStation+fast g=stationary-bike
bike-low-cadence|Vélo, grosse résistance et cadence lente|Low-cadence strength ride||s=quads,glutes a=bikeStation+tempo g=stationary-bike
bike-endurance|Vélo en endurance fondamentale|Zone 2 bike ride||s=quads,glutes a=bikeStation g=stationary-bike
bike-air-sprint|Vélo à air, sprints courts|Air bike sprints||s=quads,glutes,chest,upperBack a=airBike+fast g=air-bike
bike-air-arms|Vélo à air, bras seuls|Arms-only air bike||s=chest,upperBack,triceps,biceps a=airBikeArms g=air-bike
bike-air-legs|Vélo à air, jambes seules|Legs-only air bike||s=quads,glutes,hamstrings a=bikeStation g=air-bike
bike-tandem-hand|Pédalier à bras debout|Standing arm ergometer||s=frontDelts,biceps,triceps,abs a=armBikeStand g=arm-bike
bike-arm-reverse|Pédalier à bras en arrière|Reverse arm ergometer||s=rearDelts,biceps,upperBack a=armBike g=arm-bike
bike-road-hill|Côtes à vélo|Cycling hill repeats||s=quads,glutes,hamstrings a=bikeHill g=cycling
bike-gravel|Vélo tout chemin|Gravel cycling||s=quads,glutes,forearms g=cycling
bike-handcycle|Vélo à bras|Handcycling||s=frontDelts,triceps,biceps,upperBack a=armBike g=arm-bike
bike-pedal-chair|Mini-pédalier assis sur une chaise|Under-desk pedal exerciser||s=quads,hipFlexors m=t a=pedalChair
bike-unicycle|Monocycle|Unicycling||s=quads,adductors,abs a=unicycle
kick-scooter|Trottinette|Kick scooter||h=glide s=glutes,quads,calves a=scooter
skateboard|Skateboard, poussée|Skateboard push||h=glide side s=glutes,quads,calves a=scooter
@erg|cardio|cardio|upperBack,quads,lats|cardio|d|rower||rowing-machine
row-steady|Rameur en endurance|Steady-state rowing|
row-interval|Rameur, 8 fois 500 m|500 m rowing repeats|
row-sprint|Rameur, sprint sur 250 m|250 m row sprint||a=rower+fast
row-2k|Rameur, 2 000 m contre la montre|2,000 m row|
row-legs-only|Rameur, jambes seules|Legs-only rowing drill||s=quads,glutes a=rowerLegs
row-arms-only|Rameur, bras seuls|Arms-only rowing drill||s=upperBack,biceps,lats a=rowerArms
row-pause|Rameur avec arrêt mains loin|Pause rowing drill||a=rower+tempo
row-half-slide|Rameur à demi-coulisse|Half-slide rowing drill||a=rower+top
row-feet-out|Rameur, pieds hors des sangles|Feet-out rowing drill|
row-single-arm|Rameur à un bras|Single-arm rowing drill||side s=upperBack,lats,obliques a=rower+one
row-low-rate|Rameur, 18 coups par minute, puissance|Low-rate power rowing||a=rower+tempo
row-swing|Aviron en bateau, pointe|Sweep rowing||s=upperBack,quads,obliques g=rowing-boat
ski-erg-sprint|Simulateur de ski de fond, sprints|Ski erg sprints||h=skiErg s=lats,triceps,abs a=skiErg+fast g=ski-erg
ski-erg-alt|Simulateur de ski, bras alternés|Alternating-arm ski erg||h=skiErg s=lats,triceps,obliques a=skiErgAlt g=ski-erg
ski-erg-kneel|Simulateur de ski à genoux|Kneeling ski erg||h=skiErg s=lats,triceps,abs a=skiErg+kneel g=ski-erg
ski-erg-seat|Simulateur de ski assis|Seated ski erg||h=skiErg s=lats,triceps a=skiErg+seat g=ski-erg
kayak-erg|Ergomètre de kayak|Kayak ergometer||h=paddle s=lats,obliques,upperBack a=kayakErg g=kayak
canoe|Canoë|Canoeing||h=paddle side s=lats,obliques,upperBack a=kayak g=kayak
outrigger|Pirogue|Outrigger paddling||h=paddle s=lats,obliques,upperBack a=kayak g=kayak
skate-erg|Planche de glisse latérale|Slide board||h=glide m=t s=glutes,abductors,adductors e=other a=skate
skating-dry|Pas de patineur à sec|Dryland skating||h=glide m=t s=glutes,abductors,quads e=bodyweight a=skate
skating-roller-ski|Ski-roues|Roller skiing||h=glide s=triceps,lats,glutes,quads a=nordicWalk g=cross-country-ski
@swim|cardio|cardio|lats,frontDelts|cardio|d|swim||swimming
swim-crawl-sprint|Crawl, sprints de 25 m|25 m freestyle sprints||s=lats,frontDelts,triceps a=swim+fast g=swim-crawl
swim-crawl-interval|Crawl, séries de 100 m|100 m freestyle repeats||s=lats,frontDelts,triceps g=swim-crawl
swim-crawl-catchup|Crawl en rattrapé|Catch-up drill||s=lats,frontDelts,triceps a=swimCatch g=swim-crawl
swim-crawl-one-arm|Crawl à un bras|Single-arm freestyle||side s=lats,frontDelts,obliques a=swimOneArm g=swim-crawl
swim-crawl-fingertip|Crawl, doigts qui frôlent l’eau|Fingertip drag drill||s=lats,frontDelts g=swim-crawl
swim-crawl-fist|Crawl poings fermés|Fist drill||s=lats,forearms g=swim-crawl
swim-crawl-side-kick|Battements sur le côté|Side kick drill||s=quads,hipFlexors,obliques a=swimSideKick g=swim-kick
swim-crawl-six|Crawl, six battements par bras|Six-kick switch drill||s=lats,quads,obliques a=swimSideKick g=swim-crawl
swim-crawl-zip|Crawl, pouce le long du corps|Zipper drill||s=lats,frontDelts g=swim-crawl
swim-crawl-polo|Crawl tête hors de l’eau|Water polo freestyle||s=lats,frontDelts,neck a=swimPolo g=swim-crawl
swim-crawl-breath3|Crawl, respiration tous les trois temps|Bilateral breathing freestyle||s=lats,frontDelts g=swim-crawl
swim-crawl-paddles|Crawl avec plaquettes|Freestyle with paddles||s=lats,frontDelts,triceps e=cardio,other g=swim-crawl
swim-crawl-pull|Crawl, bras seuls avec flotteur|Freestyle pull buoy||s=lats,frontDelts,triceps e=cardio,other a=swimPull g=swim-crawl
swim-crawl-fins|Crawl avec palmes|Freestyle with fins||s=lats,quads,calves e=cardio,other g=swim-crawl
swim-crawl-snorkel|Crawl avec tuba frontal|Snorkel freestyle||s=lats,frontDelts e=cardio,other g=swim-crawl
swim-kick-back|Battements sur le dos, bras tendus|Streamline back kick||s=quads,hipFlexors,abs a=swimBackKick g=swim-kick
swim-kick-streamline|Battements en position hydrodynamique|Streamline kick||s=quads,hipFlexors,glutes a=swimStream g=swim-kick
swim-kick-vertical|Battements à la verticale|Vertical kicking||m=t s=quads,hipFlexors,abs a=waterRun g=swim-kick
swim-kick-dolphin|Ondulations sous l’eau|Underwater dolphin kick||s=abs,glutes,quads a=swimDolphin g=swim-kick
swim-kick-dolphin-back|Ondulations sur le dos|Dolphin kick on back||s=abs,glutes,quads a=swimBackKick g=swim-kick
swim-kick-breast|Ciseaux de brasse avec planche|Breaststroke kick with board||s=adductors,glutes,quads e=cardio,other a=swimBreastKick g=swim-kick
swim-breast-two-one|Brasse, deux ciseaux par bras|Two-kick one-pull breaststroke||s=adductors,chest,frontDelts a=swimBreast g=swim-breaststroke
swim-breast-pull|Brasse, bras seuls|Breaststroke pull||s=chest,lats,biceps a=swimBreast g=swim-breaststroke
swim-breast-dolphin|Brasse avec ondulations|Breaststroke with dolphin kick||s=chest,abs,glutes a=swimBreast g=swim-breaststroke
swim-breast-coulee|Coulée de brasse sous l’eau|Breaststroke pullout||s=lats,chest,adductors a=swimStream g=swim-breaststroke
swim-back-one-arm|Dos crawlé à un bras|Single-arm backstroke||side s=lats,rearDelts,obliques a=swimBack g=swim-backstroke
swim-back-double|Dos à deux bras|Double-arm backstroke||s=lats,rearDelts,chest a=swimBackTwo g=swim-backstroke
swim-back-elementary|Dos brassé|Elementary backstroke||s=lats,adductors,chest a=swimBackTwo g=swim-backstroke
swim-fly-one-arm|Papillon à un bras|Single-arm butterfly||side s=lats,frontDelts,abs a=swimFly g=swim-butterfly
swim-fly-331|Papillon, trois droite, trois gauche, trois complets|3-3-3 butterfly drill||s=lats,frontDelts,abs a=swimFly g=swim-butterfly
swim-side-stroke|Nage indienne|Sidestroke||side s=lats,obliques,adductors a=swimSideKick
swim-scull|Sculling, godille des mains|Sculling||s=forearms,frontDelts,lats a=swimScull
swim-medley|Quatre nages|Individual medley||s=lats,frontDelts,quads,chest a=swimFly
swim-treading|Surplace vertical dans l’eau|Treading water||m=t s=quads,adductors,frontDelts a=waterTread
swim-open-water|Nage en eau libre|Open-water swimming||s=lats,frontDelts,triceps
swim-underwater|Nage sous l’eau, une longueur|Underwater swim||s=chest,adductors,lats a=swimStream
swim-turn|Virage culbute|Flip turn||t=power m=r s=abs,quads p=cardio a=swimTurn
swim-start|Départ plongé|Racing dive start||t=power m=r s=quads,glutes,calves p=cardio a=swimDive
swim-snorkel-fins|Nage avec palmes et tuba|Finswimming||s=quads,glutes,hipFlexors e=cardio,other a=swimStream
@aqua|cardio|cardio|quads,glutes|cardio|t|aquaJog|
aqua-jog|Aquajogging en petite profondeur|Shallow-water jogging||s=quads,calves,glutes a=aquaJog g=water-running
aqua-jack|Jumping jacks dans l’eau|Water jumping jacks||s=abductors,adductors,sideDelts a=aquaJack
aqua-ski|Ski de fond dans l’eau|Water cross-country ski||s=hipFlexors,glutes,frontDelts a=aquaSki
aqua-knees|Montées de genoux dans l’eau|Water high knees||s=hipFlexors,quads,abs a=aquaKnees
aqua-kick-front|Coups de pied avant dans l’eau|Water front kicks||s=quads,hipFlexors,abs a=aquaKick
aqua-squat|Squats dans l’eau|Water squat||t=compound m=r p=quads,glutes s=hamstrings a=aquaSquat
aqua-lunge|Fentes marchées dans l’eau|Water walking lunge||t=compound m=r p=quads,glutes s=hamstrings a=aquaLunge
aqua-leg-side|Élévations latérales de jambe dans l’eau|Water side leg lift||t=isolation side m=r p=abductors s=glutes a=aquaSide
aqua-leg-back|Extensions de hanche dans l’eau|Water hip extension||t=isolation side m=r p=glutes s=hamstrings a=aquaBack
aqua-arm-curl|Curl avec haltères en mousse dans l’eau|Aqua dumbbell curl||t=isolation m=r p=biceps,triceps s=forearms e=other a=aquaCurl
aqua-arm-lateral|Ouverture des bras dans l’eau, haltères en mousse|Aqua dumbbell fly||t=isolation m=r p=chest,rearDelts s=frontDelts e=other a=aquaFly
aqua-arm-press|Poussées vers le bas, haltères en mousse|Aqua dumbbell press-down||t=isolation m=r p=triceps,lats s=chest e=other a=aquaPress
aqua-push-up|Pompes au bord du bassin|Pool-edge push-up||h=pushup t=compound m=r p=chest s=triceps,frontDelts a=aquaPush
aqua-pull-out|Sortie de bassin à la force des bras|Pool deck-up||h=dip t=compound m=r p=triceps,chest s=lats,frontDelts a=aquaOut
aqua-twist|Rotations du buste dans l’eau|Water torso twist||h=dynamic t=mobility m=r p=obliques s=abs a=aquaTwist
aqua-bike|Vélo dans l’eau|Aqua cycling||s=quads,glutes a=aquaBikeMove
aqua-walk|Marche dans l’eau|Water walking||s=quads,calves,glutes a=aquaWalk
aqua-noodle-bike|Pédalage assis sur une frite|Noodle bicycle||s=quads,abs a=aquaNoodle
aqua-tuck|Groupé et tendu avec frite sous les bras|Noodle tuck and extend||t=compound m=r p=abs,hipFlexors s=lats e=other a=aquaTuck
@boxing|cardio|cardio|frontDelts,triceps,obliques|bodyweight|t|boxing||shadow-boxing
box-stance|Déplacements en garde|Boxing footwork||s=calves,quads a=boxStep
box-jab|Directs du bras avant|Jab||side s=frontDelts,triceps a=jab
box-cross|Directs du bras arrière|Cross||side s=frontDelts,triceps,obliques a=cross
box-jab-cross|Direct avant, direct arrière|Jab-cross|
box-one-two-hook|Direct, direct, crochet|Jab-cross-hook||s=frontDelts,obliques,triceps a=comboHook
box-hook|Crochets en alternance|Alternating hooks||s=obliques,frontDelts,chest a=hook
box-uppercut|Uppercuts en alternance|Alternating uppercuts||s=obliques,frontDelts,biceps a=uppercut
box-body-shot|Coups au corps|Body shots||s=obliques,quads,frontDelts a=bodyShot
box-slip|Esquives latérales|Slips||s=obliques,quads,abs a=slip
box-bob-weave|Esquives rotatives|Bob and weave||s=quads,obliques,glutes a=bobWeave
box-rope-slip|Esquives sous une corde tendue|Slip rope drill||s=quads,obliques,glutes e=other a=bobWeave g=box-bob-weave
box-pivot|Pivots en garde|Boxing pivots||s=calves,obliques a=boxStep g=box-stance
box-speed-punches|Coups rapides sur place|Speed punches||a=boxing+fast
box-overhead-punch|Coups de poing vers le haut|Overhead punches||s=frontDelts,sideDelts,triceps a=overPunch
box-db-shadow|Boxe dans le vide avec petits haltères|Weighted shadow boxing||e=dumbbell a=boxing+db
box-band-shadow|Boxe dans le vide à l’élastique|Band-resisted punches||e=band a=boxing+bandRear
box-sprawl-punch|Sprawl puis coups de poing|Sprawl and punch||h=burpee m=r s=chest,quads,frontDelts a=sprawl g=sprawl
box-squat-punch|Squat puis coup de poing|Squat and punch||s=quads,glutes,frontDelts a=squatPunch
box-elbows|Coups de coude alternés|Alternating elbow strikes||s=obliques,frontDelts a=elbowStrike
box-knees-clinch|Coups de genou en corps à corps|Clinch knees||s=hipFlexors,abs,lats a=kneeStrike g=kickboxing-knees
box-knee-one|Coup de genou enchaîné, même jambe|Repeating knee strike||side s=hipFlexors,abs,glutes a=kneeStrikeOne g=kickboxing-knees
box-front-kick|Coups de pied de face|Front kicks||s=hipFlexors,quads,abs a=frontKick
box-teep|Coups de pied poussés|Push kicks||side s=hipFlexors,glutes,abs a=teep g=box-front-kick
box-round-kick|Coups de pied circulaires|Roundhouse kicks||side s=glutes,obliques,hipFlexors a=roundKick
box-low-kick|Coups de pied bas|Low kicks||side s=glutes,obliques,quads a=lowKick g=box-round-kick
box-side-kick|Coups de pied latéraux|Side kicks||side s=abductors,glutes,quads a=sideKick
box-back-kick|Coups de pied arrière|Back kicks||side s=glutes,hamstrings,lowerBack a=backKick
box-crescent|Coups de pied en croissant|Crescent kicks||side s=hipFlexors,adductors,abductors a=frontKick
box-switch-kick|Coup de pied avec changement de garde|Switch kick||side s=calves,glutes,obliques a=roundKick g=box-round-kick
box-jump-knee|Coup de genou sauté|Flying knee||side s=quads,glutes,hipFlexors a=jumpKnee g=kickboxing-knees
box-block|Blocages et contre-attaques|Block and counter||s=frontDelts,abs,obliques a=boxing
box-shuffle|Pas de boxeur avec directs|Boxer shuffle with jabs||s=calves,frontDelts a=boxStep g=box-stance
box-karate-stance|Coups de poing en position du cavalier|Horse-stance punches||s=quads,adductors,frontDelts a=horsePunch
box-karate-lunge|Coup de poing avec grande fente|Lunge punch||side s=quads,glutes,frontDelts a=lungePunch
box-judo-uchikomi|Entrées de projection à l’élastique|Band judo throw entries||side s=upperBack,obliques,quads e=band a=uchikomi
box-wrestling-shot|Entrée aux jambes en pénétration|Penetration step||m=r s=quads,glutes,hipFlexors a=wrestleShot
box-wrestling-stance|Déplacements en position de lutte|Wrestling stance motion||s=quads,glutes,adductors a=sideShuffle
box-hip-escape|Pont et sortie de hanches|Bridge and shrimp||h=crawl t=compound m=r p=glutes,obliques s=abs,hamstrings a=shrimpMove g=shrimp-crawl
box-technical-standup|Se relever en garde|Technical stand-up||h=getup t=compound side m=r p=abs,glutes s=triceps,quads a=techStand
box-granby|Roulade d’épaule en lutte|Granby roll||h=tumble t=mobility m=r p=obliques,abs s=neck,glutes a=forwardRoll g=shoulder-roll
box-breakfall|Chute arrière amortie|Back breakfall||h=tumble t=mobility m=r p=abs s=neck,triceps a=candleRoll g=backward-roll
bag-jab-cross|Sac de frappe, direct avant et arrière|Heavy bag jab-cross||e=bag a=heavyBag g=heavy-bag
bag-hooks|Sac de frappe, crochets|Heavy bag hooks||e=bag s=obliques,frontDelts,chest a=bagHook g=heavy-bag
bag-uppercuts|Sac de frappe, uppercuts|Heavy bag uppercuts||e=bag s=obliques,frontDelts,biceps a=bagUpper g=heavy-bag
bag-body|Sac de frappe, coups au corps|Heavy bag body shots||e=bag s=obliques,quads,frontDelts a=bagBody g=heavy-bag
bag-kicks|Sac de frappe, coups de pied circulaires|Heavy bag roundhouse kicks||side e=bag s=glutes,obliques,hipFlexors a=bagKick g=heavy-bag
bag-low-kicks|Sac de frappe, coups de pied bas|Heavy bag low kicks||side e=bag s=glutes,obliques,quads a=bagLowKick g=heavy-bag
bag-teep|Sac de frappe, coups de pied poussés|Heavy bag push kicks||side e=bag s=hipFlexors,glutes,abs a=bagTeep g=heavy-bag
bag-knees|Sac de frappe, coups de genou|Heavy bag knees||e=bag s=hipFlexors,abs,lats a=bagKnee g=heavy-bag
bag-elbows|Sac de frappe, coups de coude|Heavy bag elbows||e=bag s=obliques,frontDelts a=bagElbow g=heavy-bag
bag-sprint|Sac de frappe, 10 secondes à fond|Heavy bag punch-out||e=bag a=heavyBag+fast g=heavy-bag
bag-ground|Frappes au sol sur sac couché|Ground-and-pound bag work||e=bag s=frontDelts,triceps,abs a=bagGround
bag-squat|Squat, sac de frappe serré|Heavy bag bear-hug squat||h=goblet t=compound m=w p=quads,glutes s=abs,upperBack e=bag a=stoneSquat g=stone-squat
bag-carry|Marche avec un sac de frappe sur l’épaule|Heavy bag shoulder carry||h=carry t=compound side m=w p=abs,obliques s=traps,glutes e=bag a=shoulderCarry g=sandbag-shoulder-carry
bag-double-end|Ballon à double élastique|Double-end bag||e=bag s=frontDelts,triceps,abs a=doubleEnd
bag-reflex|Ballon réflexe sur tige|Reflex bag||e=bag s=frontDelts,triceps a=doubleEnd g=bag-double-end
bag-angle|Sac incliné, crochets et uppercuts|Angled bag work||e=bag s=obliques,biceps,frontDelts a=bagUpper g=heavy-bag
bag-wall|Coups rapides sur sac mural|Wall bag punches||e=bag a=heavyBag g=heavy-bag
@floorCardio|cardio|cardio|calves,quads|bodyweight|t|jumpingJack||jumping-jack
jack-cross|Jumping jacks croisés|Cross jack||s=calves,adductors,abductors a=crossJack
jack-half|Demi jumping jacks|Half jack||s=calves,sideDelts a=halfJack
jack-plyo|Jumping jacks sautés profonds|Plyo jack||s=quads,glutes,calves a=squatJack2
jack-press|Jumping jacks avec développé|Jumping jack press||s=calves,frontDelts,triceps e=dumbbell a=jumpingJack+db
jack-front|Jumping jacks avant-arrière|Front-to-back jack||s=calves,hipFlexors,frontDelts a=scissorHop
jack-toe-touch|Jumping jacks, main vers le pied|Toe-touch jack||s=hamstrings,calves,obliques a=toeJack
jack-chair|Jumping jacks assis|Seated jack||s=abductors,adductors,sideDelts e=bench a=seatedJack
jack-tempo-band|Jumping jacks avec mini-élastique|Mini-band jumping jack||s=abductors,calves,glutes e=band a=jumpingJack+kneeBand
step-touch|Pas touché de côté|Step touch||s=calves,abductors a=stepTouch
grapevine|Pas croisés d’aérobic|Grapevine||s=calves,abductors,adductors a=carioca
heel-dig|Talon devant en alternance|Heel dig||s=calves,hamstrings a=heelDigStep
hamstring-curl-step|Talon-fesse en marchant de côté|Hamstring curl step||s=hamstrings,calves a=stepCurl
v-step|Pas en V|V-step||s=calves,quads,abductors a=stepTouch
mambo-step|Pas mambo|Mambo step||s=calves,quads a=scissorHop
box-step|Pas carré|Box step||s=calves,quads a=stepTouch
cha-cha-step|Pas chassé cha-cha|Cha-cha step||s=calves,quads,obliques a=sideShuffle
pony-step|Petits pas rebondis de côté|Pony step||s=calves,abductors a=stepTouch
rocking-horse|Balancier avant-arrière|Rocking horse||s=calves,hamstrings,quads a=scissorHop
twist-dance|Twist sur place|Twist||s=obliques,calves a=torsoTwist
knee-pull-down|Genou haut, bras tirés vers le bas|Knee pull-down||side s=hipFlexors,abs,lats a=standKneeCrunch
knee-repeater|Genou haut répété du même côté|Repeater knee||side s=hipFlexors,glutes,quads a=kneeStrikeOne
standing-oblique-jack|Genou vers le coude sur le côté, sans arrêt|Side knee-to-elbow cardio||s=obliques,hipFlexors a=standSideCrunchAlt
squat-knee-drive|Squat puis montée de genou|Squat to knee drive||s=quads,glutes,hipFlexors a=squatKnee
squat-front-kick|Squat puis coup de pied devant|Squat to front kick||s=quads,glutes,hipFlexors a=squatKick
squat-side-kick|Squat puis jambe levée sur le côté|Squat to side kick||s=quads,glutes,abductors a=squatSideKick
squat-reach|Squat puis bras vers le ciel|Squat and reach||s=quads,glutes,frontDelts a=squatReach
squat-side-step|Squat avec pas de côté|Lateral squat walk||s=quads,glutes,abductors a=squatWalkSide
squat-pulse-hop|Squat, petites pulsations puis saut|Squat pulse jump||s=quads,glutes,calves a=jumpSquat
lunge-knee-hop|Fente arrière puis genou haut sautillé|Reverse lunge knee hop||side s=quads,glutes,hipFlexors a=lungePower
speed-skater-low|Patineur sans saut|Low-impact skater||s=glutes,abductors,quads a=skate
toe-touch-standing|Main vers le pied opposé, jambe tendue|Standing cross toe touch||s=hamstrings,obliques,hipFlexors a=toySoldier
windmill-standing|Moulin debout, main au pied opposé|Standing windmill||h=dynamic t=mobility m=r p=hamstrings,obliques s=lowerBack a=windmillStand
arm-punch-march|Marche sur place avec coups de poing|March and punch||s=frontDelts,hipFlexors a=marchPunch
sumo-squat-touch|Squat sumo, main au sol, puis saut|Sumo squat touch jump||s=quads,adductors,glutes a=sumoJump
step-basic|Montées de step, pas de base|Basic step||h=floorCardio s=quads,glutes,calves e=other a=stepCardio g=step-aerobics
step-knee|Montées de step avec genou haut|Step knee lift||s=quads,glutes,hipFlexors e=other a=stepKneeCardio g=step-aerobics
step-turn|Tour de step|Turn step||s=quads,glutes,calves e=other a=stepCardio g=step-aerobics
step-over-top|Passage par-dessus le step|Over the top||s=quads,glutes,abductors e=other a=stepLatCardio g=step-aerobics
step-straddle|Montées de step à cheval|Straddle step||s=quads,adductors,glutes e=other a=stepLatCardio g=step-aerobics
step-l|Montées de step en L|L-step||s=quads,glutes,abductors e=other a=stepLatCardio g=step-aerobics
step-hamstring|Montées de step, talon-fesse|Step hamstring curl||s=quads,hamstrings,glutes e=other a=stepCurlCardio g=step-aerobics
step-kick|Montées de step, coup de pied|Step kick||s=quads,hipFlexors,glutes e=other a=stepKneeCardio g=step-aerobics
step-side-leg|Montées de step, jambe sur le côté|Step side leg lift||s=quads,abductors,glutes e=other a=stepLatCardio g=step-aerobics
step-hop|Montées de step sautillées|Step hop-up||s=quads,calves,glutes e=other a=stepJump g=step-aerobics
step-lateral-hop|Sauts latéraux par-dessus le step|Lateral step hop-over||s=calves,abductors,quads e=other a=lateralHopStep g=step-aerobics
step-burpee|Burpees avec step|Step burpee||h=burpee m=r s=chest,quads,abs e=other a=burpeeIncline g=burpee-incline
trampoline-bounce|Rebonds sur mini-trampoline|Mini-trampoline bounce||s=calves,quads e=other a=trampBounce
trampoline-jog|Course sur mini-trampoline|Mini-trampoline jog||s=calves,quads,hipFlexors e=other a=trampJog g=trampoline-bounce
trampoline-jack|Jumping jacks sur mini-trampoline|Mini-trampoline jacks||s=calves,abductors,adductors e=other a=trampJack g=trampoline-bounce
trampoline-twist|Rotations sur mini-trampoline|Mini-trampoline twist||s=calves,obliques e=other a=trampBounce g=trampoline-bounce
hula-hoop|Hula hoop|Hula hoop||s=obliques,abs,glutes e=other a=hulaHoop
@climbing|cardio|cardio|lats,forearms,biceps,abs|other|t|climb||climbing
climb-boulder|Escalade de bloc|Bouldering|
climb-traverse|Traversée d’un mur d’escalade|Wall traverse||a=climbSide
climb-foot-only|Escalade sans les bras sur dalle|No-hands slab climbing||s=quads,calves,abs a=climb
climb-lock-off|Escalade avec blocage à chaque prise|Lock-off climbing||t=compound m=r p=lats,biceps s=forearms,abs a=climb+tempo
climb-overhang|Escalade en dévers|Steep overhang climbing||s=lats,abs,forearms,biceps a=climb
climb-arc|Escalade continue facile|Endurance climbing laps|
`
