// Core on the floor, on balls, BOSU, sliders and straps. See build.ts for how to read the table.
export default `
@plank|hold|abs|obliques,lowerBack|bodyweight|t|plank||plank
plank-wall|Gainage debout contre un mur|Wall plank||s=obliques a=wallPlank
plank-incline|Gainage planche avant-bras surélevés|Incline plank||s=obliques e=bodyweight,bench a=plankIncline
plank-high-incline|Gainage bras tendus, mains surélevées|Incline high plank||s=obliques,frontDelts e=bodyweight,bench a=plankHighIncline
plank-high-feet|Gainage bras tendus pieds surélevés|Feet-elevated high plank|. w|s=obliques,frontDelts e=bodyweight,bench a=highPlankFeet
plank-high-close|Gainage bras tendus, mains jointes|Diamond high plank||s=triceps,obliques a=highPlank
plank-high-wide|Gainage bras tendus, mains et pieds écartés|Wide-stance high plank||s=obliques,frontDelts a=highPlank
plank-high-one-leg|Gainage bras tendus une jambe levée|Single-leg high plank||side s=obliques,glutes a=highPlankLeg
plank-bird-dog|Gainage bras et jambe opposés levés|Bird-dog plank||side p=abs,obliques s=glutes,lowerBack,frontDelts a=plankBird
plank-extended|Gainage en Superman, bras tendus loin devant|Superman plank||s=lats,lowerBack a=plankFar
plank-ball-hands|Gainage bras tendus, mains sur swiss ball|Stability-ball high plank||e=bodyweight,ball s=obliques,frontDelts a=plankBallHands
plank-ball-feet|Gainage bras tendus, tibias sur swiss ball|Shins-on-ball plank||e=bodyweight,ball s=obliques,frontDelts a=ballFeetHold
plank-medball|Gainage, mains sur médecine-ball|Medicine-ball plank||e=bodyweight,ball s=triceps,obliques a=plankMedball
plank-bosu|Gainage avant-bras sur BOSU|BOSU forearm plank||e=bodyweight,bosu a=plankBosu
plank-bosu-high|Gainage bras tendus sur BOSU retourné|BOSU high plank||e=bodyweight,bosu s=obliques,frontDelts a=plankBosuHigh
plank-ring|Gainage bras tendus aux anneaux|Ring plank||e=bodyweight,rings s=frontDelts,chest a=ringPlank
plank-trx-arms|Gainage avant-bras dans les sangles|Forearms-in-straps plank||e=straps,bodyweight s=lats,obliques a=plankTrxArms
plank-trx-high|Gainage bras tendus, mains dans les sangles|Suspension high plank||e=straps,bodyweight s=frontDelts,obliques a=ringPlank g=plank-trx
plank-trx-one|Gainage, un pied dans la sangle|One-foot suspension plank||side e=straps,bodyweight a=plankStrapOne g=plank-trx
plank-band|Gainage bras tendus avec tirage à l’élastique|Plank with band row|. |h=plankMove t=compound m=r side p=abs,upperBack s=obliques,lats e=band,bodyweight a=plankBandRow
plank-squeeze|Gainage, ballon serré entre les genoux|Ball-squeeze plank||p=abs,adductors s=obliques e=bodyweight,ball a=plankSqueeze
plank-reverse-knees|Table inversée tenue|Reverse tabletop hold|. w|h=reversePlank p=glutes,lowerBack s=triceps,hamstrings a=tableHold g=reverse-plank
plank-reverse-forearm|Gainage dos au sol sur les avant-bras|Forearm reverse plank||h=reversePlank p=lowerBack,glutes s=hamstrings,abs a=reversePlankLow g=reverse-plank
plank-reverse-leg|Gainage dos au sol, une jambe levée|Single-leg reverse plank||h=reversePlank side p=glutes,lowerBack s=hipFlexors,triceps a=reversePlankLeg g=reverse-plank
plank-reverse-feet|Gainage dos au sol pieds surélevés|Feet-elevated reverse plank||h=reversePlank p=lowerBack,glutes s=hamstrings,triceps e=bodyweight,bench a=reversePlankFeet g=reverse-plank
plank-bear-row|Position de l’ours avec rowing|Bear plank row||h=plankMove t=compound m=w p=abs,upperBack s=lats,obliques e=dumbbell a=bearRow g=renegade-row-db
bear-hold-lift|Position de l’ours, un bras tendu|Bear plank arm reach||h=plankMove t=compound m=r p=abs,obliques s=frontDelts,quads a=bearTap g=bear-hold
bear-hold-knee-taps|Position de l’ours, genoux touchent le sol|Bear plank knee tap||h=plankMove t=compound m=r s=quads,frontDelts a=bearKnee g=bear-hold
bear-hold-extend|De l’ours à la planche, jambe après jambe|Bear plank leg extension||h=plankMove t=compound m=r s=quads,frontDelts,glutes a=bearExtend g=bear-hold
hollow-arms-down|Hollow hold, bras le long du corps|Arms-down hollow hold||h=hollow s=hipFlexors a=hollowLow g=hollow-hold
hollow-one-leg|Hollow hold une jambe pliée|Single-leg hollow hold||h=hollow side s=hipFlexors a=hollowOne g=hollow-hold
hollow-weighted|Hollow hold lesté|Weighted hollow hold||h=hollow s=hipFlexors e=plate/dumbbell a=hollowPlate g=hollow-hold
hollow-flutter|Hollow hold avec battements|Hollow flutter||h=hollow t=compound s=hipFlexors a=flutterHollow g=hollow-hold
hollow-to-arch|Du hollow au Superman en roulant|Hollow to arch roll||h=hollow t=compound m=r p=abs,lowerBack s=obliques,glutes a=hollowRoll
hollow-press|Hollow hold avec développé|Hollow hold press||h=hollow t=compound m=w p=abs,chest s=triceps,hipFlexors e=dumbbell a=hollowPress
hollow-snap|Hollow hold, genoux ramenés d’un coup|Hollow tuck snap||h=hollow t=compound m=r s=hipFlexors a=tuckUp g=tuck-up
dish-hold|Maintien en banane sur le côté|Side banana hold||h=sideLift side p=obliques s=abs,abductors a=bananaHold
@plankMove|compound|abs|obliques,frontDelts|bodyweight|r|plankTap||plank
plank-arm-circle|Gainage bras tendus avec cercles d’un bras|Plank arm circle||a=plankReach
plank-side-reach|Gainage, bras tendu sur le côté|Plank lateral arm raise||p=abs,obliques s=sideDelts a=plankLateral
plank-walk|Déplacement latéral en planche|Lateral plank walk||s=obliques,frontDelts,abductors a=plankWalkSide
plank-walk-hands|Marche des mains en planche avant-arrière|Plank walkout and back||s=frontDelts,triceps,lats a=plankFarMove
plank-leg-lift|Gainage avec levées de jambe alternées|Plank leg lift||s=glutes,obliques a=plankLegMove
plank-leg-abduct|Gainage avec pas sur le côté|Plank side step||s=abductors,obliques a=plankSideStep
plank-knee-tuck-out|Gainage, genou vers l’extérieur du coude|Plank knee to outside elbow||p=abs,obliques s=hipFlexors a=spidermanPlank g=plank-knee-elbow
plank-knee-cross|Gainage, genou vers le coude opposé|Plank knee to opposite elbow||p=abs,obliques s=hipFlexors a=plankCross g=plank-knee-elbow
plank-rotate|Gainage avec rotation en T|Plank T-rotation||p=obliques,abs s=frontDelts a=plankRotate
plank-to-squat|De la planche au squat en sautant|Plank to squat jump||t=power p=abs,quads s=frontDelts,glutes a=squatThrust
plank-to-down-dog|De la planche au chien tête en bas|Plank to downward dog||s=frontDelts,hamstrings,lats a=pushDogUp
plank-to-pike-feet|Marche des pieds vers les mains en planche|Plank to pike walk-in||s=frontDelts,hamstrings a=plankPike g=plank-toe-tap
plank-body-rock|Gainage avec balancier avant-arrière sur les coudes|Plank body rock||a=plankSaw g=plank-saw
plank-ball-roll|Gainage, swiss ball roulé d’un côté à l’autre|Stability-ball plank roll||p=abs,obliques s=lats e=ball a=plankBallMove g=stir-the-pot
plank-ball-tap|Gainage pieds sur swiss ball, un pied au sol tour à tour|Stability-ball plank toe tap||s=obliques,glutes,frontDelts e=ball a=ballFeetTap
plank-dumbbell-pass|Gainage, déplacer une charge d’un côté à l’autre|Plank weight transfer||p=abs,obliques s=frontDelts e=dumbbell/plate m=w a=plankDrag+db g=kb-pass-plank
plank-plate-stack|Gainage, empiler des disques|Plank plate stack||p=abs,obliques s=frontDelts,forearms e=plate m=t a=plankDrag+plate g=kb-pass-plank
plank-slider-circle|Gainage, cercles de main sur patin|Slider plank arm circle||e=other s=frontDelts,obliques a=sliderPushup
plank-slider-knee|Gainage, genoux ramenés sur les côtés sur patins|Slider spiderman climber||p=abs,obliques s=hipFlexors e=other a=sliderKneeSide g=mountain-climber-slider
plank-slider-jack|Gainage avec écarts de jambes glissés|Slider plank jack||s=adductors,abductors e=other a=sliderJack
plank-trx-saw|Gainage en va-et-vient, pieds aux sangles|Suspension body saw||s=lats,obliques e=straps a=strapSaw
plank-trx-pendulum|Balancier des jambes, pieds aux sangles|Suspension pendulum||p=obliques,abs s=frontDelts,hipFlexors e=straps a=strapPendulum
plank-trx-abduct|Écarts de jambes, pieds aux sangles|Suspension plank abduction||s=abductors,adductors e=straps a=strapAbduct
plank-trx-climber|Mountain climbers, pieds aux sangles|Suspension mountain climber||h=climber t=cardio m=t s=hipFlexors,frontDelts e=straps a=strapClimber
plank-trx-bike|Vélo en planche, pieds aux sangles|Suspension plank bicycle||p=abs,obliques s=hipFlexors e=straps a=strapClimber g=plank-trx-climber
plank-trx-oblique|Ramené de genoux oblique, pieds aux sangles|Suspension oblique tuck||h=kneeTuck p=obliques,abs s=hipFlexors,frontDelts e=straps a=strapTuck g=knee-tuck-trx
knee-tuck-one|Ramené d’un genou, pied dans la sangle|Single-leg suspension tuck||h=kneeTuck side s=hipFlexors,frontDelts,obliques e=straps a=strapTuckOne g=knee-tuck-trx
knee-tuck-ball-oblique|Ramené de genoux oblique sur swiss ball|Stability-ball oblique tuck||h=kneeTuck p=obliques,abs s=hipFlexors,frontDelts e=ball a=ballTuck g=knee-tuck-ball
knee-tuck-ball-one|Ramené d’un genou sur swiss ball|Single-leg stability-ball tuck||h=kneeTuck side s=hipFlexors,frontDelts,obliques e=ball a=ballTuckOne g=knee-tuck-ball
knee-tuck-ball-push-up|Pompe puis ramené de genoux sur swiss ball|Stability-ball push-up to tuck||h=kneeTuck p=abs,chest s=triceps,frontDelts,hipFlexors e=ball a=ballPushTuck g=knee-tuck-ball
pike-ball-one|Montée de bassin sur swiss ball sur une jambe|Single-leg stability-ball pike||h=kneeTuck side s=frontDelts,hipFlexors e=ball a=ballPikeOne g=pike-ball
pike-slider-one|Montée de bassin sur patins, jambe après jambe|Alternating slider pike||h=kneeTuck s=hipFlexors,frontDelts,hamstrings e=other a=sliderPike1 g=pike-slider
pike-rower|Montée de bassin, pieds sur le siège du rameur|Rower pike||h=kneeTuck s=hipFlexors,frontDelts e=cardio a=sliderPikeBoth g=pike-slider
knee-tuck-rower|Ramené de genoux, pieds sur le siège du rameur|Rower knee tuck||h=kneeTuck s=hipFlexors,frontDelts e=cardio a=sliderKneeBoth g=knee-tuck-slider
@rollout|compound|abs|lats,lowerBack|other|r|abWheel||ab-wheel
ab-wheel-oblique|Roulette abdominale en diagonale|Oblique ab wheel rollout||p=abs,obliques
ab-wheel-one|Roulette abdominale à un bras|Single-arm ab wheel rollout||side p=abs,obliques a=abWheel+one
ab-wheel-pause|Roulette abdominale avec arrêt devant|Paused ab wheel rollout||a=abWheel+pause
ab-wheel-negative|Roulette abdominale en négatif|Negative ab wheel rollout||a=abWheel+tempo
ab-wheel-incline|Roulette abdominale sur pente montante|Uphill ab wheel rollout|
ab-wheel-standing-band|Roulette abdominale debout avec élastique|Band-assisted standing rollout||e=other,band s=lats,lowerBack,triceps g=ab-wheel-standing a=abWheelStand+hipBandRear
ab-wheel-standing-wall|Roulette abdominale debout face à un mur|Wall-stopped standing rollout||s=lats,lowerBack,triceps a=abWheelStand g=ab-wheel-standing
ab-wheel-feet|Roulette abdominale, pieds sur la roue|Ab wheel feet tuck||h=kneeTuck s=hipFlexors,frontDelts a=wheelTuck
ab-wheel-pike|Montée de bassin, pieds sur la roulette|Ab wheel pike||h=kneeTuck s=hipFlexors,frontDelts a=wheelPike
rollout-db|Déroulé à genoux aux haltères ronds|Dumbbell rollout||e=dumbbell a=dbRollout
rollout-slider|Déroulé à genoux sur patins|Slider rollout|. one|e=other a=sliderRollout
rollout-barbell-standing|Déroulé debout à la barre|Standing barbell rollout||e=barbell s=lats,lowerBack,triceps a=abWheelStand+bar g=rollout-barbell
rollout-ball-standing|Déroulé debout sur swiss ball|Standing stability-ball rollout||e=ball a=ballRollStand g=rollout-ball
fallout-kneeling|Déroulé à genoux aux sangles|Kneeling suspension fallout||e=straps s=lats,frontDelts a=falloutKneel g=fallout-trx
fallout-one|Déroulé debout à un bras aux sangles|Single-arm suspension fallout||side e=straps p=abs,obliques s=lats,frontDelts a=fallout+one g=fallout-trx
fallout-y|Déroulé en Y aux sangles|Suspension Y-fallout||e=straps s=lats,frontDelts,upperBack a=fallout g=fallout-trx
@sidePlank|hold|obliques|abs,abductors|bodyweight|t|sidePlank|s|side-plank
side-plank-feet|Gainage latéral pieds surélevés|Feet-elevated side plank|. w|e=bodyweight,bench a=sidePlankFeet
side-plank-bosu|Gainage latéral sur BOSU|BOSU side plank||e=bodyweight,bosu a=sidePlankBosu
side-plank-ball|Gainage latéral, pieds sur swiss ball|Stability-ball side plank||e=bodyweight,ball a=sidePlankBall
side-plank-trx|Gainage latéral, pieds dans les sangles|Suspension side plank|. |e=straps,bodyweight a=sidePlankTrx
side-plank-trx-dip|Descentes de bassin, pieds dans les sangles|Suspension side plank dip||t=isolation m=r e=straps,bodyweight a=sidePlankTrxDip g=side-plank-trx
side-plank-staggered|Gainage latéral pieds décalés|Staggered-feet side plank||
side-plank-reach|Gainage latéral, bras passé sous le corps|Side plank thread-through||t=compound m=r p=obliques,abs s=abductors,frontDelts a=sidePlankTwist g=side-plank-twist
side-plank-reach-high|Gainage latéral bras tendu avec rotation|High side plank rotation||t=compound m=r p=obliques,abs s=frontDelts,abductors a=sideHighTwist g=side-plank-twist
side-plank-crunch|Gainage latéral, coude vers le genou|Side plank crunch||t=compound m=r p=obliques,abs s=abductors,hipFlexors a=sidePlankCrunch
side-plank-knee-tuck|Gainage latéral avec genou ramené devant|Side plank knee tuck||t=compound m=r p=obliques,hipFlexors s=abductors,abs a=sidePlankKneeTuck
side-plank-clam|Gainage latéral à genoux avec ouverture de hanche|Side plank clamshell||t=compound m=r p=obliques,glutes s=abductors a=sidePlankClam g=side-plank-knees
side-plank-knees-dip|Gainage latéral sur les genoux, descentes de bassin|Knee side plank dip||t=isolation m=r a=sidePlankKneeDip g=side-plank-dip
side-plank-front-kick|Gainage latéral, jambe du dessus vers l’avant|Side plank front kick||t=compound m=r p=obliques,abductors s=hipFlexors,abs a=sidePlankKick g=side-plank-leg
side-plank-raise|Gainage latéral avec élévation d’haltère|Side plank lateral raise||t=compound m=w p=obliques,sideDelts s=abductors,abs e=dumbbell a=sidePlankRaise
side-plank-press|Gainage latéral avec développé|Side plank press||t=compound m=w p=obliques,frontDelts s=abductors,triceps e=dumbbell a=sidePlankPress
side-plank-to-plank|De la planche au gainage latéral, sans pause|Rolling plank||t=compound m=r p=obliques,abs s=abductors,frontDelts a=rollPlank
side-plank-adduct|Gainage latéral, jambe du dessous levée|Side plank bottom-leg lift||p=obliques,adductors s=abs a=sidePlankBottom g=copenhagen-plank
copenhagen-dip|Copenhague avec descentes de bassin|Copenhagen plank dip||h=copenhagen t=compound m=r p=adductors,obliques s=abs e=bench,bodyweight a=copenhagenDip g=copenhagen-plank
copenhagen-lift|Copenhague avec montée de la jambe du dessous|Copenhagen adduction||h=copenhagen t=isolation m=r p=adductors s=obliques e=bench,bodyweight a=copenhagenLift g=copenhagen-plank
copenhagen-trx|Copenhague aux sangles|Suspension Copenhagen plank||h=copenhagen p=adductors s=obliques,abs e=straps a=copenhagenTrx g=copenhagen-plank
@crunch|isolation|abs||bodyweight|r|crunch||crunch
crunch-arms-crossed|Crunch bras croisés|Arms-crossed crunch||a=crunchCross
crunch-reach-knees|Crunch mains vers les genoux|Knee-reach crunch||a=crunchKnees
crunch-reach-through|Crunch mains entre les jambes|Reach-through crunch||a=crunchKnees
crunch-90|Crunch genoux à 90 degrés|90-90 crunch|. w pause|a=crunch90
crunch-feet-wall|Crunch pieds contre un mur|Feet-on-wall crunch|. w|a=crunchWall
crunch-feet-bench|Crunch jambes posées sur un banc|Feet-on-bench crunch|. w|e=bodyweight,bench a=crunchFeetBench
crunch-pulse|Crunch en petites pulsations|Crunch pulse||a=crunch+pulse
crunch-hold|Maintien en crunch|Crunch hold||t=hold m=t a=crunchHold
crunch-tempo|Crunch, descente lente|Slow-eccentric crunch||a=crunch+tempo
crunch-roll-up|Crunch, enroulé vertèbre après vertèbre|Curl-up with breathing||a=crunch+tempo
crunch-mcgill|Curl-up, une jambe tendue|McGill curl-up||side s=obliques a=curlUp
crunch-cross-leg|Crunch croisé, cheville sur le genou|Cross-legged oblique crunch||side p=obliques,abs a=crunchCrossLeg g=crunch-oblique
crunch-cross-body|Crunch, coude vers le genou opposé levé|Cross-body crunch||p=abs,obliques s=hipFlexors a=bicycle g=bicycle-crunch
crunch-bicycle-slow|Crunch vélo lent avec arrêts|Slow bicycle crunch||p=abs,obliques s=hipFlexors a=bicycle+tempo g=bicycle-crunch
crunch-bicycle-standing|Crunch vélo debout|Standing bicycle crunch||p=abs,obliques s=hipFlexors a=standingBike
crunch-standing-side|Crunch latéral debout, genou vers le coude|Standing side crunch||side p=obliques s=hipFlexors,abs a=standSideCrunch
crunch-standing-knee|Montée de genou et mains tirées vers le bas|Standing knee-to-hands crunch||p=abs,hipFlexors s=obliques a=standKneeCrunch
crunch-kneeling-side|Crunch latéral à genoux|Kneeling side crunch||side p=obliques s=abs,abductors a=kneelSideCrunch
crunch-side-double|Crunch latéral allongé, buste et jambes|Side jackknife||side p=obliques s=abs,abductors a=sideJack g=crunch-side
crunch-side-ball|Crunch latéral sur swiss ball|Stability-ball side crunch|. w|side p=obliques s=abs e=ball a=sideCrunchBall g=crunch-side
crunch-side-ghd|Crunch latéral au banc à lombaires|Roman-chair side crunch|. w|side p=obliques s=abs e=bench,bodyweight a=sideBend45 g=side-bend-bench
crunch-ball-twist|Crunch avec rotation sur swiss ball|Stability-ball twisting crunch||p=abs,obliques e=ball a=crunchBall g=crunch-ball
crunch-ball-pass|Ballon passé des mains aux pieds|Stability-ball pass||t=compound s=hipFlexors,adductors e=ball a=ballPass
crunch-ball-lift|Jambes levées, swiss ball entre les pieds|Stability-ball leg lift||h=legRaise t=compound p=abs,hipFlexors s=adductors e=ball a=ballLegLift
crunch-ball-reverse|Crunch inversé, swiss ball entre les jambes|Stability-ball reverse crunch||h=reverseCrunch s=hipFlexors,adductors e=ball a=ballRevCrunch g=reverse-crunch
crunch-ball-plate-over|Crunch sur swiss ball, disque bras tendus|Overhead weighted ball crunch||e=ball,plate m=w a=crunchBallOver g=crunch-ball
crunch-bosu|Crunch sur BOSU|BOSU crunch|. w|s=obliques e=bosu a=crunchBosu
crunch-decline-twist|Crunch décliné avec rotation|Twisting decline crunch||p=abs,obliques s=hipFlexors e=bodyweight,bench a=crunchDecline g=crunch-decline
crunch-decline-overhead|Crunch décliné, disque bras tendus|Overhead decline crunch||s=hipFlexors e=bench,plate m=w a=crunchDeclineOver g=crunch-decline
crunch-tuck-in-out|Assis en V, genoux ramenés et tendus|Seated in-and-out||h=vup t=compound s=hipFlexors a=seatInOut
crunch-boat-twist|Assis en V, coude vers le genou|Seated bicycle||h=vup t=compound p=abs,obliques s=hipFlexors a=seatBike
crunch-toe-reach-one|Une main vers le pied opposé, allongé|Alternating toe touch||p=abs,obliques s=hipFlexors a=toeCross g=crunch-toe-touch
crunch-toe-touch-weighted|Crunch disque vers les pieds|Weighted toe-touch crunch||s=hipFlexors e=plate/dumbbell m=w a=crunchToes+plate g=crunch-toe-touch
crunch-cocoon|Enroulé complet bras et genoux|Cocoon crunch||t=compound s=hipFlexors a=tuckUp g=crunch-double
crunch-starfish|Étoile au sol, main vers le pied opposé|Starfish crunch||t=compound p=abs,obliques s=hipFlexors a=starCrunch
reverse-crunch-weighted|Crunch inversé avec charge entre les pieds|Weighted reverse crunch||h=reverseCrunch s=hipFlexors e=dumbbell/ball m=w a=reverseCrunch+footDb g=reverse-crunch
reverse-crunch-band|Crunch inversé avec élastique|Band reverse crunch||h=reverseCrunch s=hipFlexors e=band a=cableTuck+footBandLowR g=reverse-crunch
reverse-crunch-extend|Crunch inversé puis jambes tendues|Reverse crunch with leg extension||h=reverseCrunch t=compound s=hipFlexors a=revCrunchExtend g=reverse-crunch
reverse-crunch-bench|Crunch inversé sur banc plat|Bench reverse crunch||h=reverseCrunch s=hipFlexors e=bench,bodyweight a=revCrunchBench g=reverse-crunch
reverse-crunch-oblique|Crunch inversé en diagonale|Oblique reverse crunch||h=reverseCrunch p=obliques,abs s=hipFlexors a=reverseCrunch g=reverse-crunch
@situp|compound|abs|hipFlexors|bodyweight|r|situp||sit-up
sit-up-anchored|Relevé de buste pieds bloqués|Anchored sit-up|. w|
sit-up-straight-leg|Relevé de buste jambes tendues|Straight-leg sit-up|. w|s=hipFlexors,hamstrings a=situpStraight
sit-up-arms-crossed|Relevé de buste bras croisés|Arms-crossed sit-up||a=situpHold
sit-up-cross-punch|Relevé de buste avec coups de poing|Sit-up with punches||p=abs,obliques s=hipFlexors,frontDelts a=situpPunch
sit-up-get-up|Se relever sans les mains|Hands-free get-up||s=hipFlexors,quads,glutes a=situpStand
sit-up-medball-throw|Relevé de buste avec lancer de ballon|Medicine-ball sit-up throw||t=power s=hipFlexors,chest e=ball a=situpThrow
sit-up-overhead|Relevé de buste, charge bras tendus|Overhead sit-up||s=hipFlexors,frontDelts e=plate/dumbbell/barbell m=w a=situpOver
sit-up-barbell|Relevé de buste à la barre, façon Zercher|Barbell sit-up||s=hipFlexors e=barbell m=w a=situpOver+bar g=sit-up-overhead
sit-up-decline-twist|Relevé de buste décliné avec rotation|Decline twisting sit-up||p=abs,obliques e=bodyweight,bench a=situpDecline g=sit-up-decline
sit-up-decline-press|Relevé de buste décliné avec développé|Decline sit-up to press||s=hipFlexors,frontDelts e=plate/dumbbell,bench m=w a=situpDecline+plate g=sit-up-decline
sit-up-ball|Relevé de buste complet sur swiss ball|Stability-ball sit-up||e=ball a=crunchBall g=crunch-ball
sit-up-abmat|Relevé de buste, coussin sous les lombaires|Pad-supported sit-up||e=bodyweight,other a=situpButterfly g=sit-up-butterfly
sit-up-half|Demi-relevé de buste|Half sit-up||a=situp+top
sit-up-negative|Descente lente du relevé de buste|Negative sit-up||a=situp+tempo
sit-up-ghd-half|Relevé de buste au GHD jusqu’à l’horizontale|GHD sit-up to parallel||e=machine s=hipFlexors,quads a=ghdSitup g=sit-up-ghd
sit-up-ghd-hold|Maintien à l’horizontale au GHD|GHD hold||t=hold m=t e=machine s=hipFlexors a=ghdHold g=sit-up-ghd
v-up-alt|Relevé en V, main vers le pied opposé|Alternating V-up||h=vup p=abs,obliques a=vupOne g=v-up-single
v-up-weighted|Relevé en V avec charge|Weighted V-up||h=vup e=dumbbell/plate/ball m=w a=vup+plate g=v-up
v-up-side|Relevé en V sur le côté|Side V-up||h=vup side p=obliques s=abs,hipFlexors a=sideJack g=crunch-side
v-up-straddle|Relevé en V jambes écartées|Straddle V-up||h=vup s=hipFlexors,adductors a=vup g=v-up
v-sit-hold|Maintien assis en V, genoux pliés|Seated tuck balance||h=hollow t=hold m=t s=hipFlexors a=seatV
v-sit-hold-straight|Maintien assis en V, jambes tendues|Straight-leg V hold||h=hollow t=hold m=t s=hipFlexors,quads a=seatVLong g=v-sit-hold
v-sit-kicks|Assis en V avec battements|V-hold flutter||h=flutter t=hold m=t p=abs,hipFlexors s=quads a=seatVKick g=flutter-kick
flutter-kick-vertical|Battements jambes à la verticale|Vertical flutter kick||h=flutter t=hold m=t p=abs,hipFlexors s=- a=flutterHigh g=flutter-kick
flutter-kick-prone|Battements de jambes sur le ventre|Prone flutter kick||h=superman t=hold m=t p=glutes,lowerBack s=hamstrings a=proneFlutter
scissor-vertical|Grands ciseaux allongé, jambes tendues|Long scissor switch||h=flutter p=abs,hipFlexors s=hamstrings a=bigScissor g=scissor-kick
criss-cross-legs|Ciseaux croisés jambes à 45 degrés|Criss-cross leg kick||h=flutter t=hold m=t p=abs,adductors s=hipFlexors a=flutter g=scissor-kick
@legRaise|compound|abs,hipFlexors||bodyweight|r|legRaise||leg-raise-lying
leg-raise-weighted|Relevé de jambes allongé avec charge|Weighted lying leg raise||e=dumbbell/ball m=w a=legRaise+footDb
leg-raise-negative|Descente lente des deux jambes|Leg lowering||a=legRaiseDown
leg-raise-band|Descente de jambe, l’autre tenue par un élastique|Band-assisted leg lowering||side s=hamstrings e=band a=legLowerBand g=leg-raise-negative
leg-raise-hold|Maintien jambes à 30 degrés|Lying leg hold||t=hold m=t a=legHold
leg-raise-circle|Cercles de jambes allongé|Lying leg circles||s=obliques,adductors a=legCircles
leg-raise-wall|Relevé de jambes, mains contre un mur|Wall-press leg raise||s=lats a=legRaiseWall
leg-raise-in-out|Genoux ramenés puis jambes tendues, allongé|Lying knee tuck to extension||a=revCrunchExtend
leg-raise-alternate|Descente de jambes en alternance|Alternating leg lowering||a=bigScissor
leg-raise-reverse-hyper-ball|Levées de jambes à plat ventre sur swiss ball|Stability-ball reverse hyper||h=reverseHyper p=glutes,lowerBack s=hamstrings e=ball a=ballRevHyper g=reverse-hyper-bench
leg-raise-around|Tour des jambes, essuie-glace complet|Around-the-world leg raise||p=abs,obliques s=hipFlexors a=wiperFloor g=windshield-wiper
wiper-bent|Essuie-glaces genoux pliés|Bent-knee windshield wiper||h=wiper p=obliques s=abs a=wiperBent g=windshield-wiper
wiper-barbell|Essuie-glaces, barre bras tendus|Barbell-hold windshield wiper||h=wiper p=obliques,abs s=chest,hipFlexors e=barbell m=r a=wiperBar g=windshield-wiper
dragon-flag-straddle|Drapeau du dragon jambes écartées|Straddle dragon flag||h=dragonFlag p=abs s=lats,hipFlexors,lowerBack e=bodyweight,bench a=dragonFlag g=dragon-flag
dragon-flag-one-leg|Drapeau du dragon, une jambe pliée|Single-leg dragon flag||h=dragonFlag side p=abs s=lats,hipFlexors e=bodyweight,bench a=dragonOne g=dragon-flag
dragon-flag-hold|Maintien en drapeau du dragon|Dragon flag hold||h=dragonFlag t=hold m=t p=abs s=lats,hipFlexors e=bodyweight,bench a=dragonHold g=dragon-flag
@twist|compound|obliques|abs|bodyweight|r|russianTwist||russian-twist
russian-twist-feet-up|Russian twist pieds décollés|Feet-up Russian twist|. w|s=abs,hipFlexors a=russianTwist
russian-twist-medball|Russian twist au médecine-ball, ballon au sol|Medicine-ball Russian twist||e=ball a=russianTwist+ball
russian-twist-slam|Assis, frappe de ballon de chaque côté|Seated rotational slam||t=power e=ball a=russianTwist+ball+fast
russian-twist-decline|Russian twist sur banc décliné|Decline Russian twist|. w|e=bodyweight,bench s=abs,hipFlexors a=russianTwist
russian-twist-ball|Rotation du buste sur swiss ball, bras tendus|Stability-ball torso twist|. w|e=ball,bodyweight s=abs,glutes a=ballTwist
russian-twist-one|Russian twist assis, un bras tendu derrière|Seated reach-back twist||t=mobility s=upperBack,abs a=russianReach
russian-twist-bosu|Russian twist sur BOSU|BOSU Russian twist||e=bosu a=russianBosu
twist-plate-standing|Rotation du buste debout, disque bras tendus|Standing plate twist||s=abs,frontDelts e=plate m=w a=plateTwist
twist-bar-seated|Rotation du buste assis, bâton sur les épaules|Seated stick twist||t=mobility s=abs e=other,bench a=stickTwistSeat
twist-bar-standing|Rotation du buste debout, bâton sur les épaules|Standing stick twist||t=mobility s=abs e=other a=stickTwist g=torso-twist-standing
twist-bar-bent|Rotation buste penché, bâton sur les épaules|Bent-over stick twist||t=mobility s=lowerBack,abs e=other a=stickTwistBent
twist-lunge-hold|Rotation du buste en fente tenue|Split-stance torso rotation||side s=abs,quads,glutes e=ball/plate a=lungeTwistHold
@deadBug|compound|abs|hipFlexors|bodyweight|r|deadBug|s|dead-bug
dead-bug-heel|Dead bug, talons qui touchent le sol|Dead bug heel tap||a=toeTap g=toe-tap
dead-bug-arms|Dead bug, bras seuls|Arms-only dead bug||a=deadBugArms
dead-bug-legs|Dead bug, jambes seules|Legs-only dead bug||a=deadBugLegs
dead-bug-same|Dead bug, bras et jambe du même côté|Same-side dead bug||s=obliques,hipFlexors a=deadBugSame
dead-bug-wall|Dead bug, mains contre un mur|Wall-press dead bug||s=lats,hipFlexors a=deadBugWall
dead-bug-hold|Maintien en position de dead bug|Dead bug hold||t=hold both m=t a=deadBugHold
dead-bug-press|Dead bug avec développé|Dead bug press||p=abs,chest s=triceps,hipFlexors e=dumbbell m=w a=deadBugPress
dead-bug-pullover|Dead bug avec pull-over|Dead bug pullover||p=abs,lats s=hipFlexors,triceps e=dumbbell/kettlebell m=w a=deadBugPull
dead-bug-band-feet|Dead bug avec mini-élastique aux pieds|Mini-band dead bug||p=abs,hipFlexors s=- e=band a=deadBugLegs+feetBand g=dead-bug-band
dead-bug-roller|Dead bug, rouleau tenu entre bras et genou|Foam-roller dead bug||e=roller s=hipFlexors,obliques a=deadBugRoller
dead-bug-slow|Dead bug, descente lente|Slow-eccentric dead bug||a=deadBug+tempo
bird-dog-crunch|Bird dog, coude vers le genou|Bird-dog crunch||h=birdDog p=lowerBack,abs s=glutes,obliques a=birdDogCrunch g=bird-dog
bird-dog-knees-off|Bird dog genoux décollés|Hovering bird dog||h=birdDog p=abs,lowerBack s=glutes,quads,frontDelts a=birdDogHover g=bird-dog
bird-dog-arm|Quatre pattes, un bras tendu|Quadruped arm reach||h=birdDog p=upperBack,abs s=frontDelts,lowerBack a=birdArm g=bird-dog
bird-dog-leg|Quatre pattes, une jambe tendue|Quadruped leg reach||h=birdDog p=glutes,lowerBack s=abs a=birdLeg g=bird-dog
bird-dog-hold|Bird dog tenu|Bird dog hold||h=birdDog t=hold m=t p=lowerBack,abs s=glutes a=birdHold g=bird-dog
bird-dog-band|Bird dog avec élastique|Band bird dog||h=birdDog p=lowerBack,abs s=glutes,frontDelts e=band a=birdDogBand g=bird-dog
bird-dog-ball|Bird dog sur swiss ball|Stability-ball bird dog||h=birdDog p=lowerBack,glutes s=abs,frontDelts e=ball a=birdBall g=bird-dog
bird-dog-bench|Bird dog sur un banc|Bench bird dog||h=birdDog p=abs,lowerBack s=glutes e=bench a=birdBench g=bird-dog
bird-dog-square|Bird dog, main et pied dessinent un carré|Bird-dog square||h=birdDog p=lowerBack,abs s=glutes a=birdDog g=bird-dog
@climber|cardio|abs|hipFlexors,frontDelts|bodyweight|t|mountainClimber||mountain-climber
mountain-climber-wide|Mountain climbers, pied à côté de la main|Wide mountain climber||s=hipFlexors,frontDelts,adductors a=climberWide
mountain-climber-double|Mountain climbers, deux pieds ensemble|Double-leg mountain climber||t=power a=doubleClimber
mountain-climber-incline|Mountain climbers mains surélevées|Incline mountain climber||e=bodyweight,bench a=climberIncline
mountain-climber-bosu|Mountain climbers sur BOSU|BOSU mountain climber||e=bosu a=climberBosu
mountain-climber-medball|Mountain climbers, mains sur ballon|Medicine-ball mountain climber||e=ball s=hipFlexors,triceps a=climberBall
mountain-climber-forearm|Mountain climbers sur les avant-bras|Forearm mountain climber||a=climberForearm
mountain-climber-twist|Mountain climbers en rotation, pied opposé|Twisting mountain climber||p=abs,obliques a=mountainClimber g=mountain-climber-cross
mountain-climber-ball|Mountain climbers, mains sur swiss ball|Stability-ball mountain climber||e=ball a=climberBallBig
mountain-climber-push-up|Pompe et mountain climbers enchaînés|Push-up to mountain climber||p=abs,chest s=triceps,hipFlexors a=pushClimb
@backExtension|isolation|lowerBack|glutes,hamstrings|bench,bodyweight|r|backExtension||back-extension
back-extension-bb|Extension lombaire au banc à la barre|Barbell back extension||e=bench,barbell m=w a=backExtension+barHang g=back-extension-weighted
back-extension-band|Extension lombaire au banc à l’élastique|Band back extension||e=bench,band a=backExtension+neckBandLow g=back-extension-weighted
back-extension-twist|Extension lombaire au banc avec rotation|Twisting back extension||p=lowerBack,obliques s=glutes
back-extension-row|Extension lombaire au banc avec rowing|Back extension row|. pause|t=compound p=lowerBack,upperBack s=glutes,lats e=bench,dumbbell m=w a=backExtRow
back-extension-round|Enroulé et déroulé du dos au banc|Rounded-back extension||p=lowerBack s=upperBack,glutes a=backExtRound
back-extension-bench-flat|Extension lombaire, buste hors d’un banc plat|Flat-bench back extension||a=benchBackExt
back-extension-iso-one|Maintien au banc sur une jambe|Single-leg back extension hold||t=hold side m=t p=lowerBack,glutes s=hamstrings a=backExtHold+leg g=back-extension-hold
back-extension-90|Extension lombaire au banc horizontal|Horizontal back extension|. w|e=machine a=ghdExt g=back-extension-ghd
back-extension-bosu|Extension lombaire sur BOSU|BOSU back extension||e=bosu s=glutes a=bosuBackExt g=back-extension-ball
back-extension-ball-twist|Extension lombaire sur swiss ball avec rotation|Twisting stability-ball back extension||p=lowerBack,obliques s=glutes e=ball a=ballBackExt g=back-extension-ball
ball-w-raise|Élévations en W sur swiss ball|Stability-ball W-raise|. |h=proneRaise p=upperBack,rearDelts s=lowerBack e=ball a=ballBackExt g=prone-w-raise
ball-y-raise|Élévations en Y sur swiss ball|Stability-ball Y-raise||h=proneRaise p=upperBack,rearDelts s=traps e=ball a=ballY g=prone-y-raise
ball-t-raise|Élévations en T sur swiss ball|Stability-ball T-raise||h=proneRaise p=rearDelts,upperBack s=traps e=ball a=ballT g=prone-t-raise
@superman|isolation|lowerBack|glutes,upperBack|bodyweight|r|superman||superman
superman-w|Superman, coudes tirés en arrière|Superman pull||p=lowerBack,upperBack s=lats,glutes a=supermanPull
superman-legs|Levées de jambes à plat ventre|Prone leg lift||p=glutes,lowerBack s=hamstrings a=proneLegs
superman-arms|Levées de bras à plat ventre|Prone arm lift||p=upperBack,lowerBack s=rearDelts a=proneArms
superman-t|Superman, bras en croix|Superman T-raise||p=lowerBack,rearDelts s=glutes,upperBack a=proneBackT
superman-weighted|Superman avec disque|Weighted superman||e=plate/dumbbell m=w a=superman+plate
superman-swim|Nage au sol, bras et jambes alternés|Prone swim kick||m=t p=lowerBack,glutes s=upperBack a=supermanAlt+fast g=superman-alternating
superman-hands-head|Relevé de buste au sol, mains à la tête|Hands-behind-head prone extension||s=upperBack a=proneBackHead g=prone-back-extension
superman-one-leg|Levée d’une jambe tendue à plat ventre|Single-leg prone lift||side p=glutes s=hamstrings,lowerBack a=proneOneLeg
@gluteBridge|isolation|glutes|hamstrings|bodyweight|r|gluteBridge||glute-bridge
@vacuum|hold|abs||bodyweight|t|vacuum||stomach-vacuum
vacuum-lying|Vacuum abdominal allongé|Lying stomach vacuum||a=vacuumLying
vacuum-quad|Vacuum abdominal à quatre pattes|Quadruped stomach vacuum||a=vacuumQuad
vacuum-seated|Vacuum abdominal assis|Seated stomach vacuum||a=vacuumSeat
belly-breathing|Respiration par le ventre, allongé|Diaphragmatic breathing||h=breath t=mobility a=bellyBreath
breathing-90-90|Respiration pieds au mur, bassin basculé|90/90 breathing||h=breath t=mobility p=abs s=hamstrings a=breath9090 g=belly-breathing
breathing-crocodile|Respiration à plat ventre|Crocodile breathing||h=breath t=mobility a=crocBreath g=belly-breathing
brace-lying|Contraction abdominale allongé, sans mouvement|Lying abdominal brace||h=isoPush s=obliques a=vacuumLying
`
