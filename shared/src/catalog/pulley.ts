// Cables, bands, plate-loaded and pin-loaded machines, landmine. See build.ts for how to read the table.
export default `
@chestCable|compound|chest|triceps,frontDelts|cable|w|cablePress||cable-press
cable-press-tall|Développé à la poulie à genoux|Tall-kneeling cable chest press||s=triceps,frontDelts,abs a=cablePress+kneel
cable-press-low|Développé debout, poulies basses|Low-to-high cable press|. one pause|p=chest,frontDelts s=triceps,abs a=cablePressLow
cable-press-high|Développé debout, poulies hautes|High-to-low cable press|. one pause|s=triceps,frontDelts,abs a=cablePressHigh
cable-press-lunge|Développé à la poulie avec fente|Cable lunge press||side p=chest,quads s=glutes,triceps,abs a=cablePressLunge
cable-press-rotate|Développé à la poulie avec rotation du buste|Rotational cable press||side s=triceps,obliques,frontDelts a=cablePress+one
cable-press-decline-bench|Développé décliné à la poulie|Decline cable press||e=cable,bench a=declinePress+lowRear
cable-press-ball|Développé à la poulie, assis sur swiss ball|Stability-ball cable press||s=triceps,abs e=cable,ball a=cablePress+sitball
cable-squeeze-press|Développé à la poulie, mains serrées|Close-grip cable press||p=chest,triceps s=frontDelts,abs
cable-fly-one-bench|Écarté à un bras à la poulie, dos appuyé|Supported single-arm cable fly||h=cableFly t=isolation side s=frontDelts e=cable,bench a=cableFlySeated+one g=cable-fly
cable-fly-under|Écarté à la poulie, mains sous le nombril|Decline cable fly|. pause|h=cableFly t=isolation s=frontDelts a=cableFlyHigh g=cable-fly-high
cable-fly-cross|Écarté à la poulie, poignets croisés|Crossover cable fly|. pause|h=cableFly t=isolation s=frontDelts g=cable-fly a=cableFlyCross
cable-fly-decline|Écarté décliné à la poulie|Decline bench cable fly||h=fly t=isolation s=frontDelts e=cable,bench a=flyCable g=cable-bench-fly
cable-fly-floor|Écarté au sol à la poulie|Cable floor fly|. one|h=fly t=isolation s=frontDelts a=flyCableFloor g=cable-bench-fly
cable-fly-ball|Écarté à la poulie sur swiss ball|Stability-ball cable fly||h=fly t=isolation s=frontDelts,abs e=cable,ball a=flyCableFloor g=cable-bench-fly
cable-pull-over-stand|Pull-over debout à la corde|Rope lat prayer|. pause|h=straightArm t=isolation p=lats s=abs,triceps a=straightArm g=straight-arm-pulldown
cable-pull-over-kneel|Tirage bras tendus à genoux|Kneeling straight-arm pulldown|. pause rope|h=straightArm t=isolation p=lats s=abs,triceps a=straightArmKneel g=straight-arm-pulldown
cable-pull-over-incline|Tirage bras tendus, allongé sur banc incliné|Incline straight-arm pulldown|. pause|h=straightArm t=isolation p=lats s=triceps e=cable,bench a=inclinePulldown g=straight-arm-pulldown
cable-pull-over-prone|Tirage bras tendus, buste appuyé|Chest-supported straight-arm pulldown||h=straightArm t=isolation p=lats s=triceps,rearDelts e=cable,bench a=pronePulldown g=straight-arm-pulldown
cable-straight-arm-cross|Tirage bras tendus aux poulies croisées|Crossed-cable straight-arm pulldown||h=straightArm t=isolation p=lats s=rearDelts a=tricepsCross g=straight-arm-pulldown
@pulldown|compound|lats|biceps,upperBack|cable|w|pulldown||lat-pulldown
pulldown-v|Tirage vertical à la barre en V|V-bar pulldown|. pause|a=pulldownClose g=lat-pulldown-close
pulldown-mag|Tirage vertical, poignée épaisse à prise neutre|Thick neutral-grip pulldown||a=pulldownClose g=lat-pulldown-neutral
pulldown-lean|Tirage vertical, buste penché en arrière|Lean-back pulldown|. pause|p=upperBack,lats s=biceps,rearDelts a=pulldownLean
pulldown-standing|Tirage vertical debout, buste penché|Standing pulldown||s=biceps,upperBack,abs a=pulldownStand
pulldown-kneeling|Tirage vertical à genoux|Kneeling pulldown|. one pause|s=biceps,upperBack,abs a=pulldownKneelCable
pulldown-one-lat|Tirage vertical à un bras, coude vers la hanche|Single-arm lat pull-in|. pause|side a=pulldownCrossOne g=lat-pulldown-one-arm
pulldown-one-floor|Tirage vertical à un bras, assis au sol|Seated floor single-arm pulldown||side a=pulldownFloor g=lat-pulldown-one-arm
pulldown-alt|Tirage vertical en alternant les bras|Alternating pulldown||a=pulldownClose+alt g=lat-pulldown-one-arm
pulldown-incline|Tirage vertical allongé sur banc incliné|Incline bench pulldown||e=cable,bench a=inclinePulldown
pulldown-scap|Tirage scapulaire à la poulie haute|Scapular pulldown||h=scapPull t=isolation p=upperBack,lats s=traps a=scapPulldown
pulldown-partial-wide|Tirage vertical large, moitié basse|Wide-grip bottom-half pulldown||a=pulldown+top g=lat-pulldown-wide
pulldown-hold|Maintien en bas de tirage vertical|Pulldown hold||t=hold m=t a=pulldownHold
pulldown-machine-iso|Tirage vertical à la machine, bras indépendants|Iso-lateral pulldown machine|. one alt|e=machine a=pulldownClose g=plate-loaded-pulldown
pulldown-machine-pin|Tirage vertical à la machine à charge guidée|Pin-loaded pulldown machine|. pause|e=machine a=pulldownClose g=plate-loaded-pulldown
pulldown-machine-diverge|Tirage vertical divergent à la machine|Diverging pulldown machine||e=machine g=plate-loaded-pulldown a=pulldownCross+none
pullover-machine-one|Pull-over à la machine à un bras|Single-arm pullover machine||h=pullover t=isolation side p=lats s=triceps e=machine a=pulloverMachine+one g=pullover-machine
pullover-machine-pause|Pull-over à la machine avec arrêt en bas|Paused pullover machine||h=pullover t=isolation p=lats s=abs,triceps e=machine a=pulloverMachine+pause g=pullover-machine
@seatedRow|compound|upperBack,lats|biceps,rearDelts|cable|w|seatedRow||seated-cable-row
cable-row-v|Tirage horizontal à la barre en V|V-bar cable row|. pause|p=lats,upperBack
cable-row-high-elbow|Tirage horizontal assis, coudes écartés|Elbows-out cable row|. pause|p=upperBack,rearDelts s=biceps,traps
cable-row-one-rotate|Tirage horizontal à un bras avec rotation|Rotational single-arm cable row||side s=biceps,rearDelts,obliques a=seatedRow+one
cable-row-one-lat|Tirage horizontal à un bras vers la hanche|Single-arm cable row to hip|. pause|side p=lats s=biceps,upperBack a=seatedRow+one
cable-row-alt|Tirage horizontal en alternant les bras|Alternating cable row||a=seatedRow+alt
cable-row-stretch|Tirage horizontal avec grand étirement|Deep-stretch cable row||s=biceps,rearDelts,lowerBack a=seatedRow
cable-row-supported|Tirage horizontal à la poulie, buste appuyé|Chest-supported cable row|. one pause|s=biceps,rearDelts e=cable,bench a=machineRow+mid
cable-row-incline-prone|Rowing à la poulie basse sur banc incliné|Incline prone cable row|. rope|h=supportedRow p=upperBack s=lats,biceps e=cable,bench a=supportedRow+low
cable-row-squat|Squat avec tirage à la poulie|Cable squat to row|. one|h=complex t=power p=quads,upperBack s=glutes,lats,biceps a=squatRow
cable-row-split-one|Tirage à un bras en fente, poulie basse|Split-stance low cable row||side s=biceps,rearDelts,abs a=standRow+one+split g=cable-row-standing
cable-row-single-leg|Tirage à un bras, debout sur une jambe|Single-leg cable row||side s=biceps,glutes,abs a=standRow+one+leg g=cable-row-standing
cable-row-lean|Tirage haut à un bras, buste penché|Leaning single-arm high row||side p=lats s=biceps,upperBack a=highRowLean g=cable-high-row
cable-row-kneel-both|Tirage horizontal à genoux à la poulie|Tall-kneeling cable row|. pause|s=biceps,rearDelts,abs a=standRow+kneel g=cable-row-kneeling
cable-row-bentover-one|Rowing à un bras à la poulie basse|Bent-over single-arm cable row||h=barbellRow side s=biceps,rearDelts,lowerBack a=splitRow+low g=bent-row-cable
cable-row-corner|Rowing T-bar à la poulie|Cable T-bar row||h=barbellRow s=biceps,lowerBack a=barbellRow+low g=bent-row-cable
machine-row-low|Tirage bas convergent à disques|Plate-loaded low row|. one alt pause sup|p=lats,upperBack e=machine a=machineRow g=machine-row
machine-row-iso|Tirage horizontal à la machine, bras indépendants|Iso-lateral row machine|. one alt pause|e=machine a=machineRow g=machine-row
machine-row-diverge|Tirage horizontal divergent à la machine|Diverging row machine|. one pause|e=machine a=machineRow g=machine-row
machine-row-incline|Rowing à la machine, buste incliné appuyé|Incline lever row|. one pause wide|h=supportedRow p=upperBack s=lats,biceps e=machine a=supportedRow+rod g=machine-row-supported
machine-row-tbar-lever|Rowing T-bar à la machine debout|Lever T-bar row machine|. wide neutral|h=barbellRow s=biceps,lowerBack e=machine a=tbarRow g=t-bar-row
machine-row-shrug|Haussement scapulaire à la machine à tirage|Row machine scapular retraction||h=kelso t=isolation p=upperBack s=traps,rearDelts e=machine a=machineScap g=machine-row
machine-high-row-kneel|Tirage haut à la machine, genou en appui|Kneeling lever high row||side p=lats,upperBack e=machine a=machineHighRow+one g=machine-high-row
@facePull|isolation|rearDelts|upperBack,traps|cable|w|facePull||face-pull
face-pull-low|Tirage visage, poulie basse|Low-to-high face pull|. pause|a=facePullLow
face-pull-incline|Tirage visage, buste appuyé|Chest-supported face pull|. pause|e=cable,bench a=rearFlySupported+low
face-pull-w|Tirage visage avec rotation externe|Face pull with external rotation|. pause|a=facePullRot
face-pull-two-cables|Tirage visage à deux poulies|Dual-cable face pull|. pause|
cable-rear-delt-high|Oiseau à la poulie haute, bras croisés|High cable rear delt fly|. one pause|h=rearFly s=upperBack a=rearCable g=cable-rear-delt
cable-rear-delt-lying|Oiseau allongé sur banc, poulies hautes|Lying cable rear delt fly|. |h=rearFly s=upperBack e=cable,bench a=rearCableLying g=cable-rear-delt
cable-rear-delt-kneel|Oiseau à un bras à genoux à la poulie|Kneeling single-arm rear delt fly||h=rearFly side s=upperBack a=rearCable+one+kneel g=cable-rear-delt
cable-y-raise-lying|Élévations en Y allongé, poulie basse|Lying cable Y-raise||h=lateral p=sideDelts,upperBack s=traps a=yRaise+cable g=y-raise-cable
@lateral|isolation|sideDelts|traps|cable|w|lateralRaise+low||cable-lateral-raise
cable-lateral-hip|Élévation latérale, poulie à hauteur de hanche|Hip-height cable lateral raise|. pause|side a=lateralRaise+one+lowFar
cable-lateral-cuff|Élévation latérale à la poulie, sangle au poignet|Cuffed cable lateral raise|. pause|side a=lateralRaise+one+low
cable-lateral-lying|Élévation latérale allongé au sol à la poulie|Lying cable lateral raise|. |p=sideDelts a=lateralLyingCable
cable-lateral-incline|Élévation latérale à la poulie, appuyé sur un banc|Incline-supported cable lateral raise||side e=cable,bench a=lateralLean+lowFar g=lateral-raise-lean-cable
cable-front-behind|Élévation frontale, poulie entre les jambes|Between-legs cable front raise|. rope|h=frontRaise p=frontDelts s=sideDelts a=frontRaiseRear g=front-raise-cable
cable-front-lying|Élévation frontale allongé au sol à la poulie|Lying cable front raise||h=frontRaise p=frontDelts s=sideDelts a=frontLyingCable g=front-raise-cable
cable-front-overhead|Élévations de la poulie au-dessus de la tête|Overhead cable front raise||h=frontRaise p=frontDelts s=traps,sideDelts a=frontOverhead+low g=db-front-overhead
cable-upright-one|Tirage menton à un bras à la poulie|Single-arm cable upright row to side||h=uprightRow t=compound side p=sideDelts,traps s=biceps a=uprightRow+one+low g=upright-row-cable
cable-upright-lying|Tirage menton allongé au sol à la poulie|Lying cable upright row||h=uprightRow t=compound p=sideDelts,traps s=biceps a=uprightLying g=upright-row-cable
cable-shrug-behind|Haussements d’épaules, poulie derrière soi|Behind-the-back cable shrug||h=shrug p=traps s=forearms a=shrug+cable g=shrug-cable
cable-shrug-high|Haussements d’épaules buste penché à la poulie|Lean-in cable shrug||h=shrug p=traps,upperBack s=forearms a=shrug+cable g=shrug-cable
machine-shrug-lever|Haussements d’épaules convergent à disques|Plate-loaded shrug machine|. one pause|h=shrug p=traps s=forearms e=machine a=shrug+none g=shrug-mach
machine-shrug-calf|Haussements d’épaules à la machine à mollets|Standing calf machine shrug||h=shrug p=traps s=- e=machine a=shrugPads g=shrug-mach
machine-lateral-stand|Élévations latérales debout à la machine|Standing lateral raise machine|. one pause|s=- e=machine a=lateralMachineStand g=machine-lateral-raise
machine-lateral-plate|Élévations latérales convergent à disques|Plate-loaded lateral raise|. one|s=- e=machine a=lateralMachine g=machine-lateral-raise
machine-front-raise|Élévations frontales à la machine|Front raise machine||h=frontRaise p=frontDelts s=- e=machine a=frontRaise+rod g=front-raise
machine-rear-delt-row|Rowing coudes écartés à la machine|Rear delt row machine|. pause|h=rearRow t=compound p=rearDelts,upperBack s=biceps e=machine a=machineRow g=rear-delt-row-supported
@shoulderMachine|compound|frontDelts|triceps,sideDelts|machine|w|machineShoulder||machine-shoulder-press
machine-shoulder-behind|Développé nuque à la machine|Behind-the-neck shoulder press machine|. pause|p=frontDelts,sideDelts s=triceps,traps
machine-shoulder-face|Développé épaules à la machine, face au dossier|Reverse shoulder press machine||p=frontDelts,sideDelts s=triceps,upperBack a=machineShoulderRev
machine-shoulder-iso|Développé épaules à la machine, bras indépendants|Iso-lateral shoulder press machine|. one alt pause|
machine-viking-press|Viking press à la machine|Viking press machine|. pause close|s=triceps,sideDelts,abs a=vikingPress+none g=viking-press
machine-push-press|Développé avec élan à la machine Viking|Viking push press||h=pushPress t=power s=triceps,quads,glutes a=vikingPush g=viking-press
machine-shoulder-standing|Développé épaules debout à la machine|Standing shoulder press machine||s=triceps,abs a=vikingPress+none g=plate-loaded-shoulder-press
@chestMachine|compound|chest|triceps,frontDelts|machine|w|machinePress||machine-chest-press
machine-press-iso|Développé assis à la machine, bras indépendants|Iso-lateral chest press machine|. one alt pause|
machine-press-converge|Développé assis à trajectoire convergente|Converging chest press machine|. one pause|
machine-press-wide-lever|Développé couché convergent à disques|Plate-loaded lying bench press|. one pause|a=dbBench+rod g=plate-loaded-chest-press
machine-press-decline-lever|Développé décliné convergent à disques|Plate-loaded decline press|. one alt pause neutral|a=machineDecline g=plate-loaded-chest-press
machine-press-stand|Développé debout à la machine|Standing chest press machine|. one|s=triceps,frontDelts,abs a=cablePress+none
machine-press-side|Développé assis de profil à un bras|Side-on single-arm machine press||side a=machinePress+one
machine-press-super-incline|Développé fortement incliné convergent à disques|Plate-loaded high-incline press|. one|p=frontDelts,chest s=triceps a=machineIncline g=plate-loaded-incline-press
machine-fly-incline|Écarté incliné à la machine|Incline fly machine|. pause|h=pecDeck t=isolation s=frontDelts a=pecDeck g=pec-deck
machine-fly-lever|Écarté convergent à disques|Plate-loaded fly|. one pause|h=pecDeck t=isolation s=frontDelts a=pecDeck g=pec-deck
machine-fly-pads|Butterfly, avant-bras sur les coussins|Forearm-pad pec deck||h=pecDeck t=isolation s=frontDelts a=pecDeck g=pec-deck
machine-fly-hold|Maintien en butterfly fermé|Pec deck squeeze hold||h=pecDeck t=hold m=t s=frontDelts a=pecHold g=pec-deck
machine-dip-lever|Dips assis convergent à disques|Plate-loaded dip machine|. one pause|h=dip p=triceps,chest s=frontDelts a=dipMachine g=dip-machine
@curl|isolation|biceps|forearms|cable|w|curl+low||curl-cable
curl-cable-ez|Curl à la poulie, barre EZ|EZ-bar cable curl|. pause wide close tempo|
curl-cable-seated|Curl assis à la poulie basse|Seated cable curl||e=cable,bench a=curl+low+seat
curl-cable-squat|Curl à la poulie, coudes sur les genoux|Squatting cable curl||s=- a=squatCurl
curl-cable-drag|Curl drag à la poulie|Cable drag curl||a=curlDrag+low g=curl-drag
curl-cable-shoulder-one|Curl à un bras, poulie à hauteur d’épaule|Shoulder-height single-arm cable curl||side s=- a=curlHigh+one g=curl-cable-high
curl-cable-behind-two|Curl à deux bras, poulies derrière soi|Dual behind-the-body cable curl||a=curlBayesian g=curl-bayesian
curl-cable-lying-bench|Curl allongé sur banc, poulie haute|Lying high cable curl||s=- e=cable,bench a=curlLyingHigh g=curl-cable-high
curl-cable-spider|Curl araignée à la poulie|Cable spider curl|. rope pause|s=- e=cable,bench a=spiderCurl+low g=curl-spider
curl-cable-reverse-ez|Curl inversé à la poulie, barre EZ|Reverse EZ cable curl||p=forearms s=biceps g=curl-reverse-cable
curl-cable-hammer-one|Curl marteau à un bras à la corde|Single-arm rope hammer curl||side p=biceps,forearms s=- a=hammerCurl+low+one g=curl-cable-rope
curl-cable-cross-hammer|Curl marteau croisé à la poulie|Cross-body cable hammer curl||side p=biceps,forearms s=- a=hammerCurl+low+one g=curl-cable-rope
curl-cable-incline-hammer|Curl marteau incliné à la poulie|Incline rope hammer curl||p=biceps,forearms s=- e=cable,bench a=inclineCurl+lowRear g=curl-incline-cable
curl-21|Curl 21, trois amplitudes enchaînées|21s barbell curl|. |e=barbell a=curl21 g=curl-barbell
curl-21-ez|Curl 21 à la barre EZ|21s EZ-bar curl||e=ezBar a=curl21+ez g=curl-ez
curl-21-db|Curl 21 aux haltères|21s dumbbell curl||e=dumbbell a=curl21+db g=curl-db
curl-cheat|Curl à la barre avec élan contrôlé|Cheat curl||t=compound s=forearms,frontDelts e=barbell a=curlCheat g=curl-barbell
curl-seated-bb|Curl assis à la barre, moitié haute|Seated barbell curl||e=barbell,bench a=curl+bar+seat+top g=curl-barbell
curl-bar|Curl|Curl|swiss axle trap|e= a=curl g=curl-barbell
curl-bb-kneel|Curl à genoux à la barre|Kneeling barbell curl||e=barbell a=curl+bar+kneel g=curl-barbell
curl-bb-prone|Curl à plat ventre sur banc incliné, à la barre|Prone incline barbell curl|. pause|s=- e=barbell,bench a=spiderCurl+bar g=curl-spider-bb
curl-db-offset|Curl aux haltères, prise décalée|Offset-grip dumbbell curl|. pause|e=dumbbell a=curl+db g=curl-db
curl-db-static-alt|Curl alterné, un bras tenu à 90 degrés|Isometric alternating curl||e=dumbbell side a=curl+db+alt g=curl-db
curl-db-hold|Maintien des coudes à 90 degrés|90-degree curl hold||t=hold m=t e=dumbbell a=curlHold g=curl-db
curl-db-lying|Curl allongé sur banc plat|Lying flat-bench dumbbell curl|. pause|e=dumbbell,bench a=lyingCurl g=curl-incline
curl-db-wall|Curl strict aux haltères, dos au mur|Wall dumbbell curl||e=dumbbell a=curlWall+db g=curl-barbell-wall
curl-db-wide|Curl aux haltères, coudes tournés vers l’extérieur|Outward dumbbell curl||e=dumbbell a=curlOut g=curl-db
curl-db-drag|Curl drag aux haltères|Dumbbell drag curl|. pause|e=dumbbell a=curlDrag+db g=curl-drag
curl-db-standing-concentration|Curl concentré debout, buste penché|Standing concentration curl||side s=- e=dumbbell a=standConcentration g=curl-concentration
curl-db-preacher-two|Curl au pupitre à deux haltères|Two-dumbbell preacher curl|. alt|h=preacher e=dumbbell,bench a=preacherCurl+db g=curl-preacher
curl-db-preacher-incline|Curl à un bras sur dossier incliné|Incline-bench preacher curl||h=preacher side e=dumbbell,bench a=preacherCurl+db g=curl-preacher-one
curl-preacher-band|Curl au pupitre à l’élastique|Band preacher curl||h=preacher e=band,bench m=r a=preacherCurl+underBand g=curl-preacher-cable
curl-preacher-kb|Curl au pupitre au kettlebell|Kettlebell preacher curl||h=preacher side e=kettlebell,bench a=preacherCurl+kb g=curl-preacher-one
curl-machine-hammer|Curl marteau à la machine|Machine hammer curl|. one pause|h=preacher p=biceps,forearms s=- e=machine a=preacherCurl+none g=curl-machine
curl-machine-lying|Curl allongé à la machine|Lying curl machine||s=- e=machine a=lyingCurl+none g=curl-machine
curl-machine-plate|Curl au pupitre convergent à disques|Plate-loaded preacher curl|. one pause|h=preacher s=- e=machine a=preacherCurl+rod g=curl-machine
curl-machine-reverse|Curl inversé à la machine|Reverse curl machine||h=preacher p=forearms s=biceps e=machine a=preacherCurl+none g=curl-machine
curl-band-concentration|Curl concentré à l’élastique|Band concentration curl||side s=- e=band m=r a=concentrationCurl+underBand g=curl-concentration
curl-band-behind|Curl à l’élastique, bras derrière le corps|Behind-the-body band curl||side e=band m=r a=curlBayesian+bandRear g=curl-band
curl-trx-one|Curl aux sangles à un bras|Single-arm suspension curl||t=isolation side s=forearms,abs e=straps m=r a=ringCurl+one g=bodyweight-curl-trx
curl-trx-hammer|Curl aux sangles prise marteau|Suspension hammer curl||p=biceps,forearms s=abs e=straps m=r a=ringCurl g=bodyweight-curl-trx
curl-towel-self|Curl avec sa propre résistance, serviette sous le pied|Self-resisted towel curl||side e=other,bodyweight m=r a=curl+underBand g=curl-band
curl-plate-pinch|Curl au disque tenu par le bord|Plate-pinch curl||p=biceps,forearms s=- e=plate a=curl+plate g=curl-plate
@pushdown|isolation|triceps||cable|w|pushdown||triceps-pushdown
pushdown-ez|Extension triceps à la poulie, barre EZ|EZ-bar pushdown|. pause tempo|
pushdown-one-rope|Extension triceps à un bras, sans poignée|Handle-free single-arm pushdown||side a=pushdown+one
pushdown-back|Extension triceps, dos à la poulie|Back-facing pushdown||a=pushdownBack
pushdown-incline|Extension triceps à la poulie, dos sur banc incliné|Incline-bench pushdown||e=cable,bench a=pushdownIncline
pushdown-kneel|Extension triceps à la poulie à genoux|Kneeling pushdown|. pause|a=pushdown+kneel
pushdown-lean|Extension triceps à la poulie, buste penché|Bent-over pushdown||s=abs a=pushdownLean
pushdown-press|Extension triceps, coudes mobiles, buste au-dessus|Cable triceps press-down|. pause|t=compound s=chest,frontDelts a=pushdownPress
pushdown-cross-body|Extension triceps en croisant devant soi|Cross-body cable triceps extension|. pause|side a=tricepsCross+one g=triceps-cross-cable
pushdown-cross-behind|Extension triceps, poulies croisées, coudes en arrière|Behind-the-body crossed pushdown||a=tricepsCross g=triceps-cross-cable
pushdown-kick-two|Kickback triceps à deux bras à la poulie|Two-arm cable kickback||h=kickback a=kickback+low g=triceps-kickback-cable
pushdown-hold|Maintien bras tendus à la poulie|Pushdown hold||t=hold m=t a=pushdownHold
overhead-cable-low|Extension triceps au-dessus de la tête, poulie basse|Low-pulley overhead extension|. one pause|h=overheadTriceps a=overheadTriceps+lowRear g=overhead-triceps-cable
overhead-cable-mid|Extension triceps, poulie à hauteur d’épaule|Horizontal cable triceps extension|. half|h=overheadTriceps a=overheadCable g=overhead-triceps-cable
overhead-cable-lying|Extension triceps allongé, poulie derrière la tête|Lying overhead cable extension||h=skullCrusher e=cable,bench a=skullCrusher+lowRear g=cable-skull-crusher
overhead-cable-incline|Extension triceps sur banc incliné à la poulie|Incline cable triceps extension|. one pause|h=skullCrusher e=cable,bench a=skullIncline+lowRear g=cable-skull-crusher
overhead-cable-kneel-bench|Extension triceps à genoux, coudes sur un banc|Kneeling cable triceps extension||h=overheadTriceps e=cable,bench a=kneelBenchTri g=overhead-triceps-cable
machine-triceps-overhead|Extension triceps au-dessus de la tête à la machine|Overhead triceps machine|. one pause|h=overheadTriceps e=machine a=machineOverTri g=machine-triceps
machine-triceps-plate|Extension triceps convergent à disques|Plate-loaded triceps extension|. one pause|e=machine a=machineTriceps g=machine-triceps
skull-bar|Extension triceps couchée|Lying triceps extension|swiss axle|h=skullCrusher e=bench a=skullCrusher g=skull-crusher
skull-behind-head|Extension triceps couchée, barre derrière la tête|Overhead skull crusher|. pause|h=skullCrusher e=ezBar/barbell,bench a=skullBehind g=skull-crusher
skull-reverse|Extension triceps couchée prise inversée|Reverse-grip skull crusher|. pause|h=skullCrusher s=forearms e=ezBar/barbell,bench g=skull-crusher a=skullCrusher
skull-press-combo|Barre au front puis développé serré|Skull crusher to close-grip press||h=skullCrusher t=compound s=chest,frontDelts e=ezBar/barbell,bench a=skullPress g=skull-crusher
skull-pullover-press|Pull-over, extension et développé enchaînés|Pullover, extension and press||h=skullCrusher t=compound p=triceps,lats s=chest,frontDelts e=ezBar,bench a=pulloverPress+ez g=skull-crusher
skull-dead|Extension triceps couchée, barre reposée derrière la tête|Dead-stop skull crusher||h=skullCrusher e=ezBar/barbell,bench a=skullBehind g=skull-crusher
skull-decline-db|Extension triceps déclinée aux haltères|Decline dumbbell skull crusher|. one pause|h=skullCrusher e=dumbbell,bench a=skullDecline+db g=skull-crusher-decline
skull-ball|Extension triceps aux haltères sur swiss ball|Stability-ball dumbbell triceps extension||h=skullCrusher s=abs e=dumbbell,ball a=skullBall g=db-skull-crusher
skull-cross|Extension triceps couchée, haltère vers l’épaule opposée|Cross-body dumbbell extension||h=skullCrusher side e=dumbbell,bench a=skullCross g=db-skull-crusher
skull-plate|Extension triceps couchée au disque|Plate skull crusher||h=skullCrusher e=plate,bench a=skullCrusher+plate g=skull-crusher
skull-band|Extension triceps couchée à l’élastique|Lying band triceps extension||h=skullCrusher e=band,bench m=r a=skullCrusher+bandRear g=cable-skull-crusher
skull-smith|Extension triceps au poids du corps à la Smith|Smith bodyweight triceps extension||h=skullCrusher s=abs e=smith,bodyweight m=r g=bodyweight-skull-crusher a=bodySkull+smith
overhead-tri-incline|Extension triceps nuque sur banc incliné|Incline overhead triceps extension|ez db db+one ez+pause|h=overheadTriceps e=bench a=inclineOverTri g=skull-crusher-incline
overhead-tri-lm|Extension triceps nuque à la landmine|Landmine overhead triceps extension||h=overheadTriceps e=landmine,barbell a=lmTri g=overhead-triceps-db
overhead-tri-trx|Extension triceps aux sangles à un bras|Single-arm suspension triceps extension||h=skullCrusher side s=abs e=straps m=r a=ringSkull+one g=bodyweight-skull-crusher-trx
close-press-california|Développé serré et barre au front mélangés|California press||h=skullCrusher t=compound s=chest,frontDelts e=barbell/ezBar,bench a=jmPress g=jm-press
tate-press-incline|Développé Tate incliné aux haltères|Incline Tate press|. |h=skullCrusher s=chest e=dumbbell,bench a=tatePress g=tate-press
tate-press-floor|Développé Tate au sol aux haltères|Floor Tate press||h=skullCrusher s=chest e=dumbbell a=tateFloor g=tate-press
@wrist|isolation|forearms||cable|w|wristCurl||wrist-curl
wrist-curl-bench|Flexion des poignets, avant-bras sur un banc|Bench wrist curl|bb db one+db ez bb+pause|e=bench a=wristBench
wrist-extension-bench|Extension des poignets, avant-bras sur un banc|Bench wrist extension|bb db ez bb+pause|e=bench a=wristBench g=wrist-extension
wrist-curl-one|Flexion du poignet à l’haltère|One-dumbbell wrist curl||side e=dumbbell a=wristCurl+one
wrist-extension-one|Extension du poignet à l’haltère|One-dumbbell wrist extension||side e=dumbbell a=wristCurl+one g=wrist-extension
wrist-curl-standing-cable|Flexion des poignets debout, poulie derrière soi|Behind-the-back cable wrist curl||a=wristBehind+cable g=wrist-curl-behind
wrist-curl-smith|Flexion des poignets dans le dos à la Smith|Behind-the-back Smith wrist curl||e=smith a=wristBehind+smith g=wrist-curl-behind
wrist-curl-band|Flexion des poignets à l’élastique|Band wrist curl||e=band m=r a=wristCurl+underBand
wrist-curl-kb|Flexion des poignets au kettlebell|Kettlebell wrist curl||e=kettlebell a=wristCurl+kb
wrist-machine|Flexion des poignets à la machine|Wrist curl machine||e=machine a=wristCurl+rod
wrist-pronation-band|Pronation du poignet à l’élastique|Band pronation||side e=band m=r a=wristTurn g=wrist-pronation
wrist-supination-band|Supination du poignet à l’élastique|Band supination||side e=band m=r a=wristTurn g=wrist-pronation
wrist-hammer-turn|Rotation du poignet au marteau|Hammer pronation and supination||side e=other a=wristHammer g=wrist-pronation
wrist-radial-hammer|Inclinaison du poignet au marteau|Hammer radial deviation||side e=other a=wristHammerUp g=wrist-radial
wrist-radial-cable|Inclinaison du poignet côté pouce à la poulie|Cable radial deviation||side a=wristStand+cable g=wrist-radial
wrist-ulnar-cable|Inclinaison du poignet côté petit doigt à la poulie|Cable ulnar deviation||side a=wristStand+cable g=wrist-ulnar
wrist-wrench|Torsion d’une serviette roulée|Towel wringing||e=other m=r a=wringTowel
wrist-roller-reverse|Enrouleur de poignet, paumes vers soi|Palms-up wrist roller||s=biceps e=other a=wristRoller g=wrist-roller
wrist-roller-bar|Enrouleur de poignet, barre en appui sur un rack|Rack-mounted wrist roller||e=other,barbell a=wristRoller g=wrist-roller
rice-bucket|Mouvements des mains dans un seau de riz|Rice bucket||h=gripper t=isolation e=other m=t a=riceBucket
@straightArm|isolation|lats|abs,triceps|band|r|straightArm+highBand||straight-arm-pulldown-band
band-pulldown-x|Tirage des élastiques croisés vers le bas|Crossed-band pulldown||h=pulldown t=compound p=lats s=biceps,upperBack a=pulldownKneelBand g=lat-pulldown-band
band-row-bent|Rowing buste penché, élastique sous les pieds, prise large|Wide bent-over band row||h=barbellRow t=compound p=upperBack s=rearDelts,biceps a=barbellRow+underBand g=bent-row-band
band-row-seated-high|Tirage haut assis à l’élastique|Seated band high row||h=seatedRow t=compound p=lats,upperBack s=biceps a=highRow+faceBand g=band-row
band-face-pull-over|Tirage visage puis bras en l’air à l’élastique|Band pull-apart to overhead||h=facePull p=rearDelts,upperBack s=traps,frontDelts a=pullApartOver g=face-pull-press-band
band-pull-apart-diagonal|Écarté arrière en diagonale à l’élastique|Diagonal band pull-apart||h=pullApart side p=rearDelts,upperBack s=obliques a=pullApartDiag g=band-pull-apart
band-pull-apart-hold|Écarté arrière tenu à l’élastique|Band pull-apart hold||h=pullApart t=hold m=t p=rearDelts,upperBack s=- a=pullApartHold g=band-pull-apart
band-pull-apart-w|Rotation externe des deux bras à l’élastique|Band W pull-apart||h=rotation p=rearDelts,upperBack s=- a=bandW g=band-pull-apart
band-pull-apart-low|Écarté arrière à l’élastique, mains à hauteur de hanche|Low band pull-apart||h=pullApart p=rearDelts,upperBack s=triceps a=pullApartLow g=band-pull-apart
band-dislocate-behind|Écarté à l’élastique derrière la nuque|Behind-the-neck band pull-apart||h=pullApart p=rearDelts,lats s=upperBack a=pullApartOverhead g=band-pull-apart-overhead
band-overhead-squat-press|Thruster à l’élastique en alternant les bras|Alternating band thruster||h=thruster t=power p=quads,frontDelts s=glutes,triceps a=thruster+band g=thruster-band
band-deadlift-sumo|Soulevé de terre sumo à l’élastique|Band sumo deadlift|. pause|h=sumo t=compound p=glutes,adductors s=quads,hamstrings a=sumoDeadlift+band g=deadlift-band
band-clean-press|Épaulé-développé à l’élastique|Band clean and press||h=complex t=power p=frontDelts,glutes s=biceps,triceps,quads a=curlPress+underBand g=clean-and-press-db
band-upright-row-one|Tirage menton à un bras à l’élastique|Single-arm band upright row||h=uprightRow t=compound side p=sideDelts,traps s=biceps a=uprightRow+one+band g=upright-row-band
band-shrug-overhead|Haussements d’épaules bras levés à l’élastique|Overhead band shrug||h=shrug p=traps s=frontDelts a=shrugOverhead+band g=shrug-overhead
band-fly-low|Écarté à l’élastique de bas en haut|Low-to-high band fly|. one|h=cableFly p=chest,frontDelts s=- a=cableFlyLow+lowSideBand g=band-fly
band-fly-high|Écarté à l’élastique de haut en bas|High-to-low band fly|. one|h=cableFly p=chest s=frontDelts a=cableFlyHigh+highSideBand g=band-fly
band-press-kneel|Développé à l’élastique à genoux|Tall-kneeling band chest press||h=chestCable t=compound p=chest s=triceps,frontDelts,abs a=cablePress+bandRear+kneel g=band-press
band-press-half-kneel|Développé à l’élastique en chevalier servant|Half-kneeling band chest press|one|h=chestCable t=compound p=chest s=triceps,frontDelts,abs a=cablePressHalf+bandRear g=band-press
band-press-incline|Développé incliné debout à l’élastique|Standing incline band press|. one|h=chestCable t=compound p=chest,frontDelts s=triceps,abs a=cablePressLow+lowRearBand g=band-press
band-press-decline|Développé vers le bas à l’élastique|Standing decline band press||h=chestCable t=compound p=chest s=triceps,abs a=cablePressHigh+highRearBand g=band-press
band-press-lying-floor|Développé au sol à l’élastique|Band floor press|. one|h=floorPress t=compound p=chest,triceps s=frontDelts a=floorPress+lowBand g=band-bench-press
band-step-press|Développé à l’élastique en avançant|Band walkout press||h=chestCable t=compound p=chest,abs s=triceps,frontDelts a=cablePress+bandRear g=band-press
band-triceps-overhead-two|Extension triceps, élastique accroché derrière|Anchored overhead band extension|. half|h=overheadTriceps p=triceps s=- a=overheadCable+rearBandUp g=overhead-triceps-band
band-triceps-cross|Extension triceps, élastique tenu à l’épaule|Shoulder-anchored band triceps extension||h=pushdown side p=triceps s=- a=bandTriCross g=triceps-pushdown-band
band-curl-lying|Curl allongé au sol à l’élastique|Lying band curl||h=curl p=biceps s=forearms a=curlLying+lowFootBand g=curl-band
band-curl-overhead|Curl double biceps à l’élastique|High band curl||h=curl p=biceps s=- a=curlHigh+sideBand g=curl-cable-high
@legCurl|isolation|hamstrings|calves|machine|w|legCurl||leg-curl-lying
leg-curl-kneeling|Leg curl à genoux à la machine|Kneeling leg curl machine|. pause tempo|side a=kneelLegCurl g=leg-curl-standing
leg-curl-lying-toes|Leg curl allongé, pointes tendues|Plantar-flexed lying leg curl||s=-
leg-curl-lying-two-one|Leg curl allongé, montée à deux, descente à une|Two-up one-down leg curl||a=legCurl+tempo
leg-curl-seated-lean|Leg curl assis, buste penché en avant|Forward-lean seated leg curl|. pause|a=seatedLegCurlLean g=leg-curl-seated
leg-curl-iso|Leg curl allongé convergent à disques|Plate-loaded iso-lateral leg curl|. uni pause|
leg-curl-ball-weighted|Leg curl sur swiss ball, haltère sur le bassin|Weighted stability-ball leg curl||h=bridgeCurl t=compound e=ball,dumbbell p=hamstrings s=glutes g=leg-curl-ball a=ballLegCurl+hipDb
leg-curl-rower|Leg curl au sol sur rameur|Rower hamstring curl||h=bridgeCurl t=compound e=cardio m=r p=hamstrings s=glutes,calves a=sliderLegCurl g=leg-curl-slider
leg-curl-prone-band-stand|Leg curl debout à l’élastique|Standing band leg curl|. pause|side e=band m=r s=glutes a=standingLegCurl+footBandLow g=leg-curl-band
leg-curl-ankle|Leg curl debout avec lests aux chevilles|Ankle-weight standing leg curl||side e=other m=r s=glutes a=standLegCurlFree g=leg-curl-standing
leg-curl-prone-manual|Leg curl à plat ventre au sol|Prone bodyweight leg curl||h=legCurl e=bodyweight m=r s=glutes a=proneLegCurl g=leg-curl-band
leg-curl-iso-hold|Maintien talons enfoncés dans le sol, genoux pliés|Isometric heel dig||h=isoPush t=hold m=t e=bodyweight p=hamstrings s=glutes a=heelDig
leg-curl-iso-bench|Pont tenu, talons sur un banc|Long-lever hamstring bridge hold|. leg|h=gluteBridge t=hold m=t e=bench,bodyweight p=hamstrings s=glutes a=hamBridgeHold
nordic-machine|Curl nordique à l’appareil assisté|Assisted Nordic curl bench||h=nordic e=machine m=r p=hamstrings s=glutes a=nordic g=nordic-curl
nordic-band-front|Curl nordique, mains sur un appui|Hand-supported Nordic curl||h=nordic e=bodyweight,bench m=r p=hamstrings s=glutes a=nordic g=nordic-curl
nordic-incline|Curl nordique, genoux surélevés|Incline Nordic curl||h=nordic e=bodyweight,bench m=r p=hamstrings s=glutes a=nordic g=nordic-curl
nordic-hold|Maintien penché au curl nordique|Nordic curl hold||h=nordic t=hold e=bodyweight m=t p=hamstrings s=glutes a=nordicHold g=nordic-curl
ghr-floor|Relevé de buste ischios, chevilles bloquées à la machine à tirage|Pulldown-seat glute-ham raise||h=nordic e=machine m=r p=hamstrings s=glutes a=nordic g=glute-ham-raise
@legExtension|isolation|quads||machine|w|legExtension||leg-extension
leg-extension-lean|Extension des jambes, buste en arrière|Lean-back leg extension|. uni|s=hipFlexors a=legExtensionLean
leg-extension-toes-out|Extension des jambes, pointes ouvertes|Toes-out leg extension|
leg-extension-toes-in|Extension des jambes, pointes vers l’intérieur|Toes-in leg extension|
leg-extension-hold|Maintien genoux tendus à la machine|Leg extension hold|. uni|t=hold m=t a=legExtHold
leg-extension-two-one|Extension des jambes, montée à deux, descente à une|Two-up one-down leg extension||a=legExtension+tempo
leg-extension-plate|Extension des jambes convergent à disques|Plate-loaded leg extension|. uni pause|
leg-extension-lying-cable|Extension de jambe allongé, poulie basse|Lying cable leg extension||side e=cable a=lyingLegExt g=leg-extension-cable
leg-extension-trx|Extension des genoux en planche inversée aux sangles|Suspension kneeling leg extension||e=straps m=r s=abs,hipFlexors a=sissyStrap g=reverse-nordic
terminal-knee-extension|Verrouillage du genou à l’élastique|Terminal knee extension||side e=band m=r s=- a=tke
terminal-knee-cable|Verrouillage du genou à la poulie|Cable terminal knee extension||side e=cable s=- a=tkeCable g=terminal-knee-extension
@legPress|compound|quads,glutes|hamstrings,adductors|machine|w|legPress||leg-press
leg-press-bst|Presse à cuisses pieds décalés|B-stance leg press|. pause|side a=legPress
leg-press-frog|Presse à cuisses pieds joints, genoux ouverts|Frog leg press|. pause|p=adductors,glutes,quads s=-
leg-press-side|Presse à cuisses allongé sur le côté|Side-lying leg press||side p=glutes,abductors s=quads
leg-press-toes|Presse à cuisses sur la pointe des pieds|Tiptoe leg press||p=quads,calves s=glutes
leg-press-jump|Presse horizontale sautée|Explosive horizontal leg press|. uni|t=power s=calves,hamstrings a=legPressH+fast g=leg-press-horizontal
leg-press-seated|Presse assise à charge guidée|Seated pin-loaded leg press|. uni hi pause tempo|a=legPressH g=leg-press-horizontal
leg-press-iso|Presse à cuisses, plateaux indépendants|Iso-lateral leg press|. alt pause|a=legPress+leg
leg-press-band|Presse à cuisses à l’élastique, allongé|Lying band leg press|. uni|e=band m=r a=bandLegPress
leg-press-squat-machine|Squat à la machine à leviers|Lever squat machine|. nst wst pause|h=hackMachine p=quads,glutes s=hamstrings a=leverSquat g=v-squat
leg-press-squat-lunge|Fentes arrière à la machine à squat|V-squat reverse lunge||h=lunge side p=glutes,quads s=hamstrings a=leverLunge g=v-squat
leg-press-hack-calf|Hack squat talons surélevés|Heel-elevated hack squat||h=hackMachine p=quads s=glutes a=hackSquat g=hack-squat
hack-rdl|Soulevé roumain au hack squat|Hack squat Romanian deadlift||h=goodMorning p=hamstrings,glutes s=lowerBack a=hackRdl
pendulum-reverse|Good morning au pendulum squat|Pendulum good morning||h=goodMorning p=hamstrings,glutes s=lowerBack a=hackRdl g=hack-rdl
@hipAbduction|isolation|abductors|glutes|machine|w|hipAbduction||hip-abduction
hip-abduction-stand-machine|Abduction de hanche debout à la machine|Standing hip abduction machine|. pause pulse|side a=hipAbdStand
hip-abduction-tall|Abduction à la machine, fesses décollées|Hovering hip abduction||p=glutes,abductors s=quads a=hipAbdHover
hip-abduction-lying|Abduction de hanche allongé sur le dos, à l’élastique|Lying band hip abduction||e=band m=r a=lyingAbd
hip-abduction-hold|Maintien genoux ouverts à la machine|Hip abduction hold||t=hold m=t a=hipAbdHold
hip-abduction-slider|Abduction de hanche debout sur patin|Slider hip abduction||side e=other,bodyweight m=r a=sliderAbd
hip-abduction-cable-lean|Abduction de hanche à la poulie, buste penché|Leaning cable hip abduction||side p=abductors,glutes s=- e=cable a=hipAbdStand+footCable g=hip-abduction-cable
hip-abduction-45-cable|Abduction de hanche en diagonale arrière à la poulie|45-degree cable kickback|. pause|side p=glutes,abductors s=- e=cable a=hipAbdStand+footCable g=glute-kickback-cable-standing
hip-adduction-stand-machine|Adduction de hanche debout à la machine|Standing hip adduction machine||side p=adductors s=- a=hipAddStand g=hip-adduction
hip-adduction-band|Adduction de hanche debout à l’élastique|Standing band hip adduction||side p=adductors s=- e=band m=r a=hipAddStand+footBandSide g=hip-adduction-cable
hip-adduction-slider|Glissé de jambe sur le côté puis retour|Slider hip adduction|. |side p=adductors s=glutes,quads e=other,bodyweight m=r a=sliderAbd g=hip-abduction-slider
hip-adduction-hold|Maintien genoux serrés à la machine|Hip adduction hold||t=hold m=t p=adductors s=- a=hipAddHold g=hip-adduction
hip-adduction-squeeze-long|Serrage de ballon jambes tendues|Straight-leg ball squeeze||h=ballSqueeze2 t=hold m=t p=adductors s=abs e=ball a=ballSqueezeLong g=hip-adduction-squeeze
hip-adduction-squeeze-standing|Serrage de ballon debout|Standing ball squeeze||h=ballSqueeze2 t=hold m=t p=adductors s=glutes e=ball a=ballSqueezeStand g=hip-adduction-squeeze
@gluteKick|isolation|glutes|hamstrings|cable|w|kickStand|s|glute-kickback
kickback-cable-knee-bent|Kickback fessier genou plié à la poulie|Bent-knee cable kickback|. pause|a=kickBentCable g=glute-kickback-cable-standing
kickback-cable-bench|Kickback fessier à la poulie, genou sur un banc|Bench-supported cable kickback|. pause|e=cable,bench a=kickBench g=glute-kickback-cable-standing
kickback-cable-quad|Kickback fessier à quatre pattes à la poulie|Quadruped cable kickback||a=gluteKick+footCableR g=glute-kickback-cable-standing
kickback-machine-kneel|Kickback fessier à la machine, à genoux|Kneeling glute kickback machine|. pause|e=machine a=gluteKick g=glute-kickback-machine
kickback-machine-plate|Poussée de jambe arrière convergent à disques|Plate-loaded glute drive|. pause|e=machine a=kickStand+none g=glute-kickback-machine
kickback-machine-stepper|Poussée arrière à la machine à traction assistée|Assisted pull-up machine leg press-down||p=glutes,quads e=machine a=pressDown g=glute-kickback-machine
kickback-smith|Kickback fessier à quatre pattes à la Smith|Smith machine kickback||e=smith a=gluteKick+smith g=glute-kickback-machine
kickback-band-standing-diag|Kickback en diagonale à l’élastique|Diagonal band kickback|. pulse|p=glutes,abductors s=- e=band m=r g=glute-kickback a=kickStand+footBandLowR
kickback-db|Kickback fessier, haltère derrière le genou|Dumbbell donkey kick|. pulse|e=dumbbell a=gluteKickDb g=glute-kickback
kickback-ankle|Kickback fessier avec lest à la cheville|Ankle-weighted donkey kick|. pulse pause|e=other m=r a=gluteKick g=glute-kickback
kickback-rainbow|Kickback en arc de cercle|Rainbow kickback||p=glutes,abductors s=- e=bodyweight m=r a=gluteRainbow g=glute-kickback
kickback-prone-bench|Levées de jambes tendues à plat ventre sur banc|Bench prone leg lift|. pulse|h=reverseHyper both p=glutes s=hamstrings,lowerBack e=bench,bodyweight m=r a=reverseHyper g=reverse-hyper-bench
kickback-prone-frog|Levées de jambes genoux ouverts, à plat ventre|Prone frog lift|. pause|both h=reverseHyper p=glutes,adductors s=lowerBack e=bodyweight m=r a=proneFrog
cable-hip-flexion-lying|Ramené de genoux allongé à la poulie|Lying cable knee tuck|. |h=hipFlex both p=hipFlexors,abs s=- a=cableTuck g=hip-flexion-cable
cable-hip-flexion-decline|Ramené de genoux à la poulie sur banc décliné|Decline cable knee raise||h=hipFlex both p=hipFlexors,abs s=- e=cable,bench a=cableTuck g=hip-flexion-cable
machine-hip-flexion|Flexion de hanche debout à la machine|Standing hip flexion machine||h=hipFlex p=hipFlexors s=- e=machine a=hipFlexStand g=hip-flexion-cable
machine-hip-extension|Extension de hanche debout à la machine|Standing hip extension machine||p=glutes s=hamstrings e=machine a=kickStand+none g=glute-kickback-machine
@calf|isolation|calves||machine|w|calfMachine||calf-raise-machine
calf-raise-machine-bent|Mollets debout genoux fléchis à la machine|Bent-knee machine calf raise||a=calfMachineBent
calf-raise-smith-step|Mollets à la Smith au bord d’une marche|Smith calf raise on a step|. uni pause|e=smith,plate a=calfSmith g=calf-raise-smith
calf-raise-smith-seated|Mollets assis à la Smith|Seated Smith calf raise|. pause|e=smith,bench a=seatedCalf+kneeBar g=calf-raise-seated-bb
calf-raise-toes-out|Mollets debout, pointes ouvertes|Toes-out calf raise||e=bodyweight/dumbbell a=calfRaise g=calf-raise
calf-raise-toes-in|Mollets debout, pointes vers l’intérieur|Toes-in calf raise||e=bodyweight/dumbbell a=calfRaise g=calf-raise
calf-raise-press-seated|Mollets à la presse horizontale|Horizontal leg press calf raise|. uni pause|a=calfPressH g=calf-press
calf-raise-press-bent|Mollets à la presse, genoux fléchis|Bent-knee leg press calf raise|. uni|a=calfPressBent g=calf-press
calf-raise-seated-db-one|Mollets assis à un haltère, une jambe|Single-leg seated dumbbell calf raise||side e=dumbbell,bench a=seatedCalfDb g=calf-raise-seated
calf-raise-seated-kb|Mollets assis, kettlebells sur les genoux|Seated kettlebell calf raise|. |e=kettlebell,bench g=calf-raise-seated a=seatedCalfDb+kb
calf-raise-seated-band|Mollets assis à l’élastique|Seated band plantar flexion|. |side e=band m=r a=bandPlantar
calf-raise-cable|Mollets debout à la poulie basse|Cable calf raise|. uni pause|e=cable a=calfRaise+cable g=calf-raise-machine
calf-raise-trap|Mollets debout à la trap bar|Trap bar calf raise|. pause|e=trapBar a=calfRaise+sideBar g=calf-raise-bb
calf-raise-wall|Mollets inclinés, mains contre un mur|Leaning wall calf raise|. leg pause|e=bodyweight m=r a=calfWall g=calf-raise
calf-raise-wall-iso|Poussée isométrique du mollet sous une barre fixe|Isometric calf press||t=hold e=barbell m=t a=calfHold+barFix g=calf-raise-hold
calf-raise-jump-rope|Rebonds de mollets sur une marche|Calf bounces on a step||t=power e=bodyweight,plate m=r a=calfStep+fast g=pogo-jump
calf-raise-walk|Marche sur la pointe des pieds|Tiptoe walk||e=bodyweight m=t a=tiptoeWalk
calf-raise-slant|Mollets sur plan incliné|Slant-board calf raise|. leg|e=bodyweight,other m=r a=calfSlant g=calf-raise-step
heel-walk|Marche sur les talons|Heel walk||h=tibialis e=bodyweight m=t a=heelWalk g=tibialis-raise
tibialis-bar|Relevés de pointes à la barre à tibias|Tib bar raise|. uni pause|h=tibialis e=other a=tibialisSeat+none g=tibialis-raise-seated
tibialis-machine|Relevés de pointes à la machine|Tibialis machine||h=tibialis e=machine a=tibialisSeat+none g=tibialis-raise-seated
tibialis-kb|Relevés de pointe debout, kettlebell sur le pied|Standing kettlebell tibialis raise||h=tibialis side e=kettlebell a=tibialisKb g=tibialis-raise-seated
tibialis-cable|Relevés de pointes à la poulie|Cable tibialis raise||h=tibialis side e=cable a=tibialisCable g=tibialis-raise-band
@landmineRot|compound|obliques|abs,frontDelts|landmine,barbell|w|landmineRot||landmine-rotation
landmine-rotation-kneel|Rotation à la landmine à genoux|Tall-kneeling landmine rotation|. |a=landmineRot+kneel
landmine-rotation-half|Rotation à la landmine en chevalier servant|Half-kneeling landmine rotation||side a=landmineRot+halfk
landmine-antirotation|Arc de cercle à la landmine, buste immobile|Landmine anti-rotation|. |p=abs,obliques s=frontDelts
landmine-rotational-press|Développé en rotation à la landmine|Landmine rotational press||h=landminePress side p=frontDelts,obliques s=triceps,glutes,abs a=landminePush g=landmine-press
landmine-split-jerk|Jeté en fente à un bras à la landmine|Landmine split jerk||h=landminePress t=power side p=frontDelts,triceps s=quads,glutes,abs a=landmineJerk g=landmine-press
landmine-clean-press|Épaulé-développé à la landmine|Landmine clean and press||h=clean t=power side p=glutes,frontDelts s=triceps,quads,upperBack a=landmineClean
landmine-squat-press|Squat puis développé à deux mains à la landmine|Landmine squat to press||h=thruster t=power p=quads,frontDelts s=glutes,triceps,abs a=landmineThruster g=landmine-thruster
landmine-deadlift|Soulevé de terre à la landmine|Landmine deadlift|. pause|h=deadlift p=glutes,quads s=hamstrings,lowerBack a=landmineDead
landmine-rdl|Soulevé roumain à la landmine|Landmine Romanian deadlift|. pause|h=rdl p=hamstrings,glutes s=lowerBack a=landmineRdl
landmine-hinge-rotate|Soulevé roumain une jambe avec rotation à la landmine|Landmine single-leg deadlift to press||h=singleRdl side p=hamstrings,glutes s=frontDelts,abs g=single-leg-rdl-landmine a=landmineSingle
landmine-lateral-lunge|Fentes latérales à la landmine|Landmine lateral lunge||h=lateralLunge side p=adductors,glutes s=quads a=landmineSideLunge g=lunge-lateral
landmine-curtsy|Fentes croisées à la landmine|Landmine curtsy lunge||h=curtsy side p=glutes,quads s=abductors,adductors a=landmineCurtsy g=lunge-curtsy
landmine-row-two|Rowing à deux mains à la landmine|Two-hand landmine row|. pause|h=barbellRow p=upperBack,lats s=biceps,lowerBack a=tbarRow g=landmine-row-one-arm
landmine-row-rotational|Rowing en rotation à la landmine|Rotational landmine row||h=barbellRow side p=lats,obliques s=biceps,upperBack a=landmineRow g=landmine-row-one-arm
landmine-floor-press|Développé au sol à la landmine|Landmine floor press||h=floorPress side p=chest,triceps s=frontDelts a=landmineFloorPress
landmine-chest-press-squeeze|Développé debout serré à la landmine|Landmine squeeze press||h=landminePress p=chest s=frontDelts,triceps a=landmineTwo g=landmine-press-two
landmine-lateral-raise|Élévation latérale à la landmine|Landmine lateral raise||h=lateral t=isolation side p=sideDelts s=frontDelts,traps a=landmineLateral
landmine-rear-fly|Oiseau à la landmine|Landmine rear delt fly||h=rearFly t=isolation side p=rearDelts s=upperBack a=landmineRear
landmine-arc-press|Développé à la landmine en passant d’une main à l’autre|Landmine hand-to-hand press||h=landminePress t=power p=frontDelts s=triceps,abs,obliques a=landmine g=landmine-press
landmine-calf|Mollets à la landmine|Landmine calf raise||h=calf t=isolation p=calves s=- a=landmineCalf g=calf-raise-bb
landmine-sit-up|Relevé de buste avec poussée de landmine|Landmine sit-up press||h=situp p=abs s=frontDelts,hipFlexors a=landmineSitup
landmine-rollout|Déroulé à genoux à la landmine|Landmine kneeling rollout||h=rollout p=abs s=lats,frontDelts a=landmineRoll
landmine-180-lunge|Rotation de landmine avec fente|Landmine rotational lunge||h=landmineRot side p=obliques,quads s=glutes,frontDelts a=landmineRot
@pallof|hold|obliques,abs||cable/band|w|pallof|s|pallof-press
pallof-split|Pallof press en position fendue|Split-stance Pallof press||a=pallof
pallof-squat|Pallof press en squat|Squatting Pallof press||s=quads,glutes a=pallofSquat
pallof-walkout|Pas latéraux bras tendus, anti-rotation|Pallof walkout||m=t s=abductors a=pallofWalk
pallof-raise|Pallof press avec montée des bras|Pallof press to overhead raise||s=frontDelts a=pallofRaise
pallof-march|Pallof tenu avec montées de genou|Pallof hold march||s=hipFlexors,glutes a=pallofMarch
pallof-supine|Anti-rotation allongé, bras tendus|Supine anti-rotation press||a=pallofFloor
pallof-iso-lunge|Fentes avec anti-rotation à la poulie|Anti-rotation reverse lunge||h=lunge t=compound p=quads,obliques s=glutes,abs a=pallofLunge
@woodchop|compound|obliques|abs|cable|w|woodchop|s|woodchopper
woodchop-kneel-low|Bûcheron de bas en haut en chevalier servant|Half-kneeling low-to-high chop|. |s=abs,frontDelts a=woodchopLow+halfk
woodchop-tall|Bûcheron à genoux à la poulie|Tall-kneeling cable chop||a=woodchop+kneel
woodchop-tall-lift|Tirage diagonal vers le haut à genoux|Tall-kneeling cable lift||s=abs,frontDelts a=woodchopLow+kneel g=woodchopper-low
woodchop-split|Rotation à la poulie en position fendue|Split-stance cable rotation||a=woodchopMid g=woodchopper-horizontal
woodchop-seated|Rotation du buste assis à la poulie|Seated cable rotation||a=woodchopMid+seat g=woodchopper-horizontal
woodchop-step|Rotation à la poulie avec pas en avant|Step-through cable rotation||s=abs,glutes a=woodchopMid g=woodchopper-horizontal
woodchop-band-low|Bûcheron de bas en haut à l’élastique|Low-to-high band chop||e=band m=r a=woodchopLow+lowSideBand1 g=woodchopper-band
woodchop-band-mid|Rotation du buste à l’élastique|Band torso rotation||e=band m=r a=woodchopMid+midBand g=woodchopper-band
woodchop-kb|Bûcheron au kettlebell|Kettlebell woodchopper||e=kettlebell a=woodchopLow+kb g=woodchopper-db
woodchop-plate|Bûcheron au disque|Plate woodchopper||e=plate a=woodchopLow+plate g=woodchopper-db
woodchop-squat|Bûcheron avec squat au médecine-ball|Squatting medicine-ball chop||s=abs,quads,glutes e=ball a=chopSquat g=woodchopper-mb
cable-crunch-seated|Crunch assis à la poulie|Seated cable crunch|. |h=cableCrunch t=isolation both p=abs s=obliques e=cable,bench a=cableCrunchSeat g=crunch-cable
cable-crunch-lying|Crunch allongé à la poulie|Lying cable crunch||h=cableCrunch t=isolation both p=abs s=- a=cableCrunchLying g=crunch-cable
cable-crunch-ball|Crunch à la poulie sur swiss ball|Stability-ball cable crunch||h=cableCrunch t=isolation both p=abs s=obliques e=cable,ball a=cableCrunchBall g=crunch-cable
cable-crunch-twist|Crunch à genoux à la poulie avec rotation|Twisting kneeling cable crunch||h=cableCrunch t=isolation both p=abs,obliques s=- a=cableCrunch g=crunch-cable
cable-side-bend-overhead|Flexion latérale, poulie haute|High-pulley side crunch||h=sideBend t=isolation p=obliques s=abs a=sideCrunchCable g=side-bend-cable
cable-side-crunch-kneel|Crunch latéral à genoux à la poulie haute|Kneeling side cable crunch||h=sideBend t=isolation p=obliques s=abs a=sideCrunchCable+kneel g=side-bend-cable
cable-reverse-crunch|Crunch inversé à la poulie|Cable reverse crunch||h=reverseCrunch t=isolation both p=abs s=hipFlexors a=cableTuck g=reverse-crunch
cable-bird-dog|Bird dog à la poulie|Cable bird dog||h=birdDog p=abs,lowerBack s=glutes,rearDelts a=birdDog+cable g=bird-dog
cable-dead-bug|Dead bug à la poulie|Cable dead bug||h=deadBug p=abs s=hipFlexors,lats a=deadBug+cable g=dead-bug-band
machine-crunch-seat|Crunch assis à la machine avec poignées|Seated handle crunch machine|. pause|h=crunch t=isolation both p=abs s=- e=machine a=crunchMachine g=crunch-machine
machine-crunch-roll|Crunch à genoux sur chariot|Kneeling ab glide machine|. |h=kneeTuck both p=abs s=obliques,hipFlexors e=machine m=r a=abGlide
machine-crunch-lower|Relevé de genoux à la machine à abdos|Leg-lift ab machine||h=crunch t=isolation both p=abs,hipFlexors s=- e=machine a=crunchMachine g=crunch-machine
machine-twist-stand|Rotation du bassin debout sur plateau tournant|Standing twist board||h=machineRot both p=obliques s=- e=machine m=r a=torsoTwist g=torso-rotation-machine
machine-twist-kneel|Rotation du bassin à genoux à la machine|Kneeling rotary torso||h=machineRot p=obliques s=- e=machine a=torsoMachine g=torso-rotation-machine
machine-back-lever|Extension lombaire assis, dos appuyé|Seated back extension machine|. pause|h=backExtension t=isolation both p=lowerBack s=glutes e=machine a=backExtMachine g=back-extension-machine
machine-reverse-hyper-plate|Extension de hanches inversée à un haltère|Dumbbell reverse hyperextension||h=reverseHyper both p=glutes,lowerBack s=hamstrings e=bench,dumbbell a=reverseHyper+footDb g=reverse-hyper-bench
machine-neck-flex|Flexion du cou à la machine|Neck flexion machine||h=neck t=isolation both p=neck s=- e=machine a=neckHarness+none g=neck-machine
machine-neck-side|Flexion latérale du cou à la machine|Lateral neck machine||h=neck t=isolation p=neck s=traps e=machine a=neckLatFront g=neck-machine
@rotation|isolation|rearDelts||cable|w|externalRotation|s|external-rotation
rotation-ext-abducted|Rotation externe, coude appuyé sur un pupitre|Supported 90-degree external rotation|cable db|e=bench a=rotationKnee g=external-rotation-90-cable
rotation-ext-two|Rotation externe des deux bras, coudes au corps, à l’élastique|Double-arm band external rotation|. pause|both e=band m=r a=bandExtTwo
rotation-ext-iso|Rotation externe isométrique contre un mur|Isometric wall external rotation||h=isoPush t=hold m=t e=bodyweight a=isoRot
rotation-int-iso|Rotation interne isométrique contre un mur|Isometric wall internal rotation||h=isoPush t=hold m=t e=bodyweight p=frontDelts s=chest a=isoRotIn g=rotation-ext-iso
rotation-ext-walkout|Rotation externe tenue, pas de côté|External rotation walkout|. |t=hold m=t e=band a=bandExtWalk
rotation-ext-prone|Rotation externe à plat ventre, bras au bord du banc|Prone external rotation||e=dumbbell,bench a=proneRot
rotation-ext-row|Tirage puis rotation externe à la poulie|Cable row to external rotation|. |s=upperBack a=rowRot
rotation-press|Rotation externe puis développé à l’élastique|Band external rotation to press||s=frontDelts,sideDelts e=band m=r a=rotPress
rotation-diagonal-up|Diagonale vers le haut à l’élastique|Band D2 flexion|cable band|e= p=frontDelts,rearDelts s=upperBack a=diagUp
rotation-diagonal-down|Diagonale vers le bas à l’élastique|Band D2 extension|cable band|e= p=chest,frontDelts s=abs,lats a=diagDown
rotation-int-lying|Rotation interne allongé sur le côté à l’haltère|Side-lying dumbbell internal rotation||e=dumbbell p=frontDelts s=chest a=rotationLyingIn g=internal-rotation
rotation-carry-90|Maintien coude à 90 degrés, kettlebell à l’envers|Bottoms-up 90-degree hold||t=hold m=t e=kettlebell p=frontDelts,forearms s=rearDelts a=bottomHold
`
