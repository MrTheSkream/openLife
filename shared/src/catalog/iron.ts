// Barbells and dumbbells: what the first tables do not have. See build.ts for how to read the table.
export default `
@bench|compound|chest|triceps,frontDelts|barbell,bench|w|benchPress||bench-press
bench-press-bar|Développé couché|Bench press|axle axle+close camb camb+pause|e=bench
bench-press-feet-up|Développé couché pieds levés|Feet-up bench press|. pause close|s=triceps,frontDelts,abs a=benchFeetUp
bench-press-guillotine|Développé couché barre vers le cou|Guillotine press|. pause|s=frontDelts,triceps
bench-press-quarter|Développé couché, verrouillage sur sécurités|Bench press lockout||p=triceps s=chest,frontDelts a=benchPress+top
bench-press-reverse-band|Développé couché allégé par élastiques|Reverse-band bench press||e=barbell,bench,band a=benchPress+topBand
bench-press-hold|Barre tenue bras tendus au développé couché|Bench press top hold||t=hold m=t p=triceps,chest s=frontDelts,forearms a=benchHold
bench-press-close-incline|Développé incliné prise serrée à la barre EZ|Close-grip incline EZ-bar press||p=triceps,chest s=frontDelts e=ezBar,bench a=inclinePress+ez g=bench-press-close
bench-press-hanging|Développé couché, kettlebells pendus à la barre|Hanging-kettlebell bench press||e=barbell,bench,kettlebell,band s=triceps,frontDelts,abs a=benchPress+hangKb
bench-press-larsen-wide|Développé couché Larsen prise large|Wide-grip Larsen press||s=triceps,frontDelts,abs a=larsenPress g=bench-press-larsen
incline-press-pin|Développé incliné départ sur sécurités|Pin incline press|. close|p=chest,frontDelts s=triceps a=inclinePress+pause g=bench-press-incline
incline-press-low|Développé faiblement incliné à la barre|Low-incline barbell press|. pause|p=chest s=frontDelts,triceps a=inclinePress g=bench-press-incline
incline-press-high|Développé fortement incliné à la barre|High-incline barbell press|. pause|p=frontDelts,chest s=triceps a=inclinePress g=bench-press-incline
incline-press-bar|Développé incliné|Incline press|axle|p=chest,frontDelts s=triceps e=bench a=inclinePress g=bench-press-incline
bench-throw|Lancer de barre au développé, à la Smith|Smith machine bench throw||t=power e=smith,bench a=benchPress+smith+fast g=smith-bench
smith-bench-reverse|Développé couché prise inversée à la Smith|Smith machine reverse-grip bench press||e=smith,bench a=benchPress+smith g=smith-bench
smith-floor-press-bridge|Développé au sol hanches levées à la Smith|Smith machine bridge press||h=floorPress p=chest,triceps s=glutes,frontDelts e=smith a=bridgePress+smith g=bridge-floor-press-bb
smith-jm-press|JM press à la Smith|Smith machine JM press||p=triceps s=chest,frontDelts e=smith,bench a=jmPress+smith g=jm-press
@benchDb|compound|chest|triceps,frontDelts|dumbbell,bench|w|dbBench||db-bench-press
db-bench-rotate|Développé couché aux haltères avec rotation|Rotating dumbbell bench press|. pause|
db-bench-reverse|Développé couché aux haltères prise inversée|Reverse-grip dumbbell bench press|. one|p=chest s=triceps,biceps,frontDelts
db-bench-close|Développé couché aux haltères prise serrée|Close-grip dumbbell bench press|. pause|p=triceps,chest s=frontDelts
db-bench-feet-up|Développé couché aux haltères pieds levés|Feet-up dumbbell bench press||s=triceps,frontDelts,abs a=benchFeetUp+db
db-bench-hold-one|Développé haltère à un bras, l’autre tenu en haut|Dumbbell bench press with contralateral hold||side s=triceps,frontDelts,abs a=dbBench+alt
db-bench-half-off|Développé à un bras, épaule hors du banc|Off-bench single-arm press||side s=triceps,frontDelts,obliques,abs a=dbBench+one
db-incline-rotate|Développé incliné aux haltères avec rotation|Rotating incline dumbbell press|. pause|p=chest,frontDelts s=triceps a=dbIncline g=db-incline-press
db-incline-reverse|Développé incliné aux haltères prise inversée|Reverse-grip incline dumbbell press|. pause|p=chest s=frontDelts,triceps,biceps a=dbIncline g=db-incline-press
db-incline-hold-one|Développé incliné alterné, un bras tenu en haut|Incline press with contralateral hold||side p=chest,frontDelts s=triceps,abs a=dbIncline+alt g=db-incline-press
db-champagne-press|Haltères serrés poussés vers le haut, banc faiblement incliné|Low-incline squeeze press||p=chest s=triceps,frontDelts a=dbIncline g=db-squeeze-press-incline
db-floor-press-reach|Développé au sol à l’haltère avec rotation du buste|Rotational floor press||h=floorPress side p=chest,triceps s=obliques,abs,frontDelts e=dumbbell a=floorPress+one g=db-floor-press
db-hex-floor-press|Développé au sol haltères collés|Dumbbell squeeze floor press||h=floorPress p=chest,triceps s=frontDelts e=dumbbell a=floorPress g=db-floor-press
db-plate-press|Développé couché avec un disque serré|Plate squeeze press|. incl|h=svend s=triceps,frontDelts e=plate,bench a=dbBench+plate g=svend-press
ball-db-floor-press|Développé au sol sur swiss ball, haltères collés|Stability-ball squeeze press||s=triceps,abs e=dumbbell,ball a=ballPress g=ball-db-press
bosu-db-press|Développé aux haltères, dos sur BOSU|BOSU dumbbell press||s=triceps,frontDelts,abs e=dumbbell,bosu a=bosuPress g=ball-db-press
@fly|isolation|chest|frontDelts|dumbbell,bench|w|fly||db-fly
db-fly-reverse|Écarté couché aux haltères, paumes vers la tête|Supinated dumbbell fly||s=frontDelts,biceps
db-fly-high-incline|Écarté fortement incliné aux haltères|High-incline dumbbell fly||p=chest,frontDelts s=- g=db-incline-fly
db-fly-hold|Maintien étiré en écarté|Stretched fly hold||t=hold m=t a=flyHold
kb-fly|Écarté couché aux kettlebells|Kettlebell fly|. one|e=kettlebell,bench a=fly+kb
plate-fly|Écarté couché aux disques|Plate fly|. pause|e=plate,bench a=fly+plate
db-fly-press-incline|Écarté-développé incliné aux haltères|Incline dumbbell press-fly||s=frontDelts,triceps g=db-press-fly
@pullover|isolation|lats,chest|triceps|dumbbell,bench|w|pullover||db-pullover
pullover-across|Pull-over, épaules en travers du banc|Cross-bench dumbbell pullover||a=pulloverCross
pullover-decline|Pull-over décliné à l’haltère|Decline dumbbell pullover||a=pulloverDecline
pullover-incline|Pull-over incliné à l’haltère|Incline dumbbell pullover||a=pulloverIncline
pullover-floor|Pull-over au sol|Floor pullover|db1 bb ez plate mb|e= a=pulloverFloor
pullover-two|Pull-over à deux haltères|Two-dumbbell pullover|. alt pause|
pullover-ball|Pull-over sur swiss ball|Stability-ball pullover||s=triceps,abs,glutes e=dumbbell,ball a=pulloverBall
pullover-plate|Pull-over au disque|Plate pullover||e=plate,bench a=pullover+plate
pullover-press|Pull-over puis développé couché à la barre|Pullover and press||t=compound p=chest,lats s=triceps,frontDelts e=barbell/ezBar,bench a=pulloverPress
pullover-band|Pull-over couché à l’élastique|Band pullover||p=lats e=band,bench m=r a=pullover+bandRear g=pullover-cable
pullover-smith-stretch|Pull-over en appui sur les épaules, prise serrée|Bent-arm barbell pullover||e=barbell/ezBar,bench a=pullover+bar g=pullover-bb
@ohp|compound|frontDelts|triceps,sideDelts,traps,abs|barbell|w|ohp||ohp
ohp-bar|Développé militaire|Overhead press|swiss axle axle+pause ez trap|e=
ohp-half-kneel|Développé militaire à genoux à la barre|Tall-kneeling barbell overhead press|. pause|a=ohp+kneel
ohp-half|Développé militaire en chevalier servant à la barre|Half-kneeling barbell overhead press||a=ohp+halfk
ohp-staggered|Développé militaire pieds décalés|Split-stance overhead press||a=ohp+split
ohp-lockout|Verrouillage militaire sur sécurités|Overhead press lockout||p=triceps,frontDelts s=traps,abs a=ohp+top
ohp-snatch-width|Développé militaire prise très large|Snatch-width overhead press||p=frontDelts,sideDelts s=triceps,traps,abs
ohp-one-arm-bb|Développé à un bras à la barre|One-arm barbell press||side s=triceps,abs,forearms,obliques a=ohp+one g=javelin-press
ohp-seated-behind|Développé nuque assis à la barre|Seated behind-the-neck press|. pause|p=frontDelts,sideDelts s=triceps,traps e=barbell,bench a=seatedBehind g=ohp-behind-neck
smith-ohp-behind|Développé nuque à la Smith|Smith behind-the-neck press||p=frontDelts,sideDelts s=triceps,traps e=smith,bench a=seatedBehind+smith g=smith-shoulder-press
smith-ohp-standing|Développé militaire debout à la Smith|Standing Smith shoulder press|. pause|e=smith a=ohp+smith g=smith-shoulder-press
smith-ohp-one|Développé épaules à un bras à la Smith|Single-arm Smith shoulder press||side e=smith a=ohp+smith+one g=smith-shoulder-press
push-press-behind|Développé nuque avec élan des jambes|Behind-the-neck push press||h=pushPress t=power p=frontDelts,sideDelts s=triceps,quads,traps a=pushPressBehind g=push-press
push-press-pause|Développé avec élan, arrêt en flexion|Paused-dip push press||h=pushPress t=power s=triceps,quads,glutes a=pushPress g=push-press
push-press-smith|Développé avec élan à la Smith|Smith machine push press||h=pushPress t=power s=triceps,quads,glutes e=smith a=pushPress+smith g=push-press
half-press-bb|Développé en Z départ sur sécurités|Pin Z-press||s=triceps,sideDelts,abs a=zPress+pause g=z-press-bb
@shoulderDb|compound|frontDelts|triceps,sideDelts|dumbbell,bench|w|dbShoulderSeated||db-shoulder-press
db-press-w|Développé en W aux haltères|Dumbbell W-press||p=frontDelts,sideDelts s=triceps,rearDelts a=dbShoulderW
db-press-elbows-out|Développé en gardant les coudes ouverts|Dumbbell elbows-out half press||p=sideDelts,frontDelts s=triceps a=dbShoulderW
db-press-high-bench|Développé épaules aux haltères, dossier à 75 degrés|75-degree dumbbell shoulder press|. pause|s=triceps,chest a=dbHighIncline
db-press-hold-one|Développé épaules alterné, un bras tenu en haut|Shoulder press with overhead hold||side s=triceps,abs a=dbShoulderSeated+alt
db-press-split|Développé haltère en position fendue|Split-stance dumbbell press|one|s=triceps,sideDelts,abs e=dumbbell a=ohp+db+split
db-z-press-neutral|Z-press aux haltères prise neutre|Neutral-grip dumbbell Z-press||s=triceps,abs e=dumbbell a=zPress+db g=z-press-db
db-curl-press|Curl puis développé aux haltères|Dumbbell curl to press|. one alt seat tall pause|p=frontDelts,biceps s=triceps,forearms e=dumbbell a=curlPress
db-hammer-curl-press|Curl marteau puis développé aux haltères|Hammer curl to press|. alt|p=frontDelts,biceps s=triceps,forearms e=dumbbell a=curlPress g=db-curl-press
db-squat-curl-press|Squat, curl et développé aux haltères|Squat, curl and press||h=complex t=power p=quads,frontDelts,biceps s=glutes,triceps e=dumbbell a=squatCurlPress
db-lunge-press|Fente arrière puis développé aux haltères|Reverse lunge to press||h=lunge side p=quads,glutes,frontDelts s=triceps,hamstrings e=dumbbell a=lungePress
db-lunge-curl|Fente avant avec curl aux haltères|Lunge with biceps curl||h=lunge side p=quads,glutes,biceps s=hamstrings,forearms e=dumbbell a=lungeCurl
db-step-press|Montée sur banc puis développé|Step-up to press||h=stepUp side p=quads,glutes,frontDelts s=triceps,hamstrings e=dumbbell,bench a=stepPress
db-squat-press-alt|Thruster aux haltères en alternant les bras|Alternating dumbbell thruster||h=thruster t=power p=quads,frontDelts s=glutes,triceps,obliques e=dumbbell a=thruster+db+alt g=thruster
db-push-press-one-alt|Développé avec élan aux haltères en alternance|Alternating dumbbell push press||h=pushPress t=power s=triceps,quads,glutes e=dumbbell a=pushPress+db+alt g=push-press-db
db-lateral-press|Élévation latérale puis développé|Lateral raise to press||p=sideDelts,frontDelts s=triceps,traps e=dumbbell a=lateralPress
db-front-lateral|Élévation frontale puis latérale|Front-to-lateral raise|. seat|h=lateral t=isolation p=frontDelts,sideDelts s=traps e=dumbbell a=frontLateral
db-l-raise|Élévations en L, un bras devant et un sur le côté|L-raise||h=lateral t=isolation p=frontDelts,sideDelts s=traps e=dumbbell a=lRaise
db-six-way|Élévations en six temps|Six-way shoulder raise||h=lateral t=isolation p=sideDelts,frontDelts s=traps e=dumbbell a=sixWay
db-lateral-hold|Élévations latérales, un bras tenu à l’horizontale|Lateral raise with iso hold||h=lateral t=isolation side p=sideDelts s=traps,frontDelts e=dumbbell a=lateralRaise+alt g=lateral-raise
db-lateral-hold-both|Maintien bras à l’horizontale|Lateral raise hold||h=overheadHold t=hold m=t p=sideDelts s=traps e=dumbbell a=crucifixHold g=lateral-raise
db-lateral-heavy|Élévations latérales lourdes, amplitude courte|Heavy partial lateral raise||h=lateral t=isolation p=sideDelts s=traps e=dumbbell a=lateralRaise+bot g=lateral-raise
db-lateral-prone|Élévations latérales allongé sur banc incliné|Prone incline lateral raise||h=lateral t=isolation p=sideDelts,rearDelts s=traps e=dumbbell,bench a=rearFlySupported g=lateral-raise-supported
db-lateral-45|Élévations à 30 degrés vers l’avant, assis|Seated scaption raise||h=lateral t=isolation p=sideDelts,frontDelts s=traps e=dumbbell a=scaption+seat g=scaption
db-lateral-bent-straight|Élévations latérales, bras pliés puis tendus en descente|Bent-to-straight lateral raise||h=lateral t=isolation p=sideDelts s=traps e=dumbbell a=lateralBent g=lateral-raise-bent
db-thumbs-up-front|Élévations frontales aux haltères, bras croisés|Crossover front raise||h=frontRaise t=isolation p=frontDelts s=sideDelts,chest e=dumbbell a=frontRaise g=front-raise
db-front-raise-one-two|Élévation frontale d’un haltère à deux mains|Two-hand single-dumbbell front raise||h=frontRaise t=isolation p=frontDelts s=sideDelts e=dumbbell a=frontRaise+db1 g=front-raise
db-front-overhead|Élévations frontales jusqu’au-dessus de la tête|Overhead front raise|. one|h=frontRaise t=isolation p=frontDelts s=traps,sideDelts,upperBack e=dumbbell a=frontOverhead
plate-front-overhead|Élévations du disque au-dessus de la tête|Overhead plate raise||h=frontRaise t=isolation p=frontDelts s=traps,sideDelts,upperBack e=plate a=frontOverhead+plate g=db-front-overhead
bb-front-overhead|Élévations de la barre jusqu’au-dessus de la tête|Overhead barbell front raise||h=frontRaise t=isolation p=frontDelts s=traps,sideDelts,upperBack e=barbell a=frontOverhead+bar g=db-front-overhead
db-around-prone|Bras en arc de cercle à plat ventre, haltères légers|Prone dumbbell angel||h=proneRaise t=isolation p=rearDelts,upperBack s=traps,lats e=dumbbell a=proneSwimmer+db
db-w-row|Rowing en W, buste appuyé|Chest-supported W-raise||h=rearRow p=rearDelts,upperBack s=traps e=dumbbell,bench a=supportedW
db-t-raise-incline|Élévations en T buste appuyé|Incline T-raise||h=proneRaise t=isolation p=rearDelts,upperBack s=traps e=dumbbell,bench a=rearFlySupported g=y-raise-incline
db-rear-lying-straight|Oiseau à un bras allongé sur le côté, bras tendu|Powell raise||h=rearFly t=isolation side p=rearDelts s=upperBack e=dumbbell,bench a=lateralSideLying g=rear-delt-fly-lying
db-rear-one-support|Oiseau à un bras, front appuyé sur un banc|Head-supported rear delt fly||h=rearFly t=isolation p=rearDelts s=upperBack e=dumbbell,bench a=rearFly g=rear-delt-fly
db-cuban-rotation|Rotation cubaine aux haltères|Cuban rotation||h=rotation t=isolation p=rearDelts,sideDelts s=upperBack e=dumbbell a=cubanRotation
db-shrug-lean|Haussement d’épaule penché sur le côté|Leaning dumbbell shrug||h=shrug t=isolation side p=traps s=forearms e=dumbbell a=shrug+one g=db-shrug
db-shrug-overhead|Haussements d’épaules bras levés aux haltères|Overhead dumbbell shrug||h=shrug t=isolation p=traps s=frontDelts,upperBack e=dumbbell a=shrugOverhead+db g=shrug-overhead
db-shrug-circle|Haussements d’épaules, arrêt en trois hauteurs|Three-stop shrug||h=shrug t=isolation p=traps s=forearms e=dumbbell a=shrug g=db-shrug
barbell-shrug-seated|Haussements d’épaules assis à la barre|Seated barbell shrug||h=shrug t=isolation p=traps s=forearms e=barbell,bench a=shrug+bar+seat g=barbell-shrug
barbell-shrug-prone|Haussements d’épaules à plat ventre sur banc incliné, à la barre|Prone incline barbell shrug||h=shrug t=isolation p=traps,upperBack s=forearms e=barbell,bench a=shrugIncline+bar g=shrug-incline
barbell-power-shrug|Haussements d’épaules avec élan des jambes|Power shrug||h=shrug t=power p=traps s=glutes,quads,forearms e=barbell a=jumpShrug g=barbell-shrug
@dbRow|compound|lats,upperBack|biceps,rearDelts|dumbbell,bench|w|dbRow|s|db-row
db-row-elbow-out|Rowing haltère coude écarté|Elbow-out dumbbell row|. pause|p=upperBack,rearDelts s=lats,biceps
db-row-elbow-in|Rowing haltère vers la hanche|Dumbbell row to hip|. pause|p=lats s=biceps,upperBack a=dbRowHip
db-row-standing-support|Rowing haltère, main sur un support|Three-point dumbbell row|. pause|a=dbRowStand
db-row-no-support|Rowing haltère à un bras sans appui|Unsupported one-arm dumbbell row||s=biceps,rearDelts,lowerBack,obliques e=dumbbell a=splitRow g=db-row-split
db-row-one-leg|Rowing haltère en équilibre sur une jambe|Single-leg dumbbell row||s=biceps,glutes,hamstrings e=dumbbell a=singleRow
db-row-batwing|Rowing haltères tenu en haut, buste appuyé|Batwing row|. one|both h=supportedRow p=upperBack s=lats,biceps,rearDelts a=supportedRow+pause g=chest-supported-row
db-row-lunge|Rowing haltères en fente, buste penché|Lunge-stance dumbbell row||both s=biceps,rearDelts,quads e=dumbbell a=splitRow+db
db-row-dead-two|Rowing haltères repris du sol|Dumbbell Pendlay row||both h=barbellRow e=dumbbell a=pendlay+db g=bent-row-db
db-row-seal-incline|Rowing sur banc incliné, coudes écartés|Incline elbows-out row||both h=rearRow p=upperBack,rearDelts s=biceps,traps a=supportedRow g=rear-delt-row-supported
db-row-shrug-combo|Rowing buste appuyé puis haussement|Chest-supported row to shrug||both h=supportedRow p=upperBack,traps s=lats,biceps a=supportedRow g=chest-supported-row
db-row-rotate|Rowing haltères avec rotation des poignets|Rotating dumbbell row||both h=barbellRow s=biceps,rearDelts,lowerBack e=dumbbell a=barbellRow+db g=bent-row-db
@barbellRow|compound|upperBack,lats|biceps,rearDelts,lowerBack|barbell|w|barbellRow||barbell-row
yates-row|Rowing buste peu penché, prise supination|Yates row|. pause ez smith|p=lats,upperBack a=yatesRow
helms-row|Rowing haltères, front appuyé sur banc incliné|Helms row|. pause neutral|h=supportedRow s=biceps,rearDelts,lats p=upperBack e=dumbbell,bench a=helmsRow g=chest-supported-row
row-deficit|Rowing barre debout sur une cale|Deficit barbell row||e=barbell,plate a=barbellRow+def
row-dead|Rowing barre arrêté au sol à chaque répétition|Dead-stop barbell row||a=pendlay g=pendlay-row
row-cheat|Rowing barre avec élan contrôlé|Cheat barbell row||s=biceps,lowerBack,glutes
row-one-arm-bb|Rowing à un bras à la barre|One-arm barbell row||side e=barbell a=landmineRow+bar
row-corner|Rowing buste penché, barre coincée dans un angle|Corner barbell row|. close|s=biceps,lowerBack e=barbell/landmine a=tbarRow g=t-bar-row
row-isometric|Maintien de rowing, barre contre le ventre|Bent-over row hold||t=hold m=t a=rowHold
row-smith-one|Rowing à un bras à la Smith|Single-arm Smith row||side e=smith a=splitRow+smith g=bent-row-smith
row-smith-pendlay|Rowing Pendlay à la Smith|Smith Pendlay row||e=smith a=pendlay+smith g=bent-row-smith
row-trap-supported|Rowing trap bar buste appuyé|Chest-supported trap bar row||h=supportedRow p=upperBack s=lats,biceps e=trapBar,bench a=supportedRow+bar g=bent-row-trap
row-swiss-seal|Rowing à plat ventre à la barre suisse|Swiss-bar seal row||h=supportedRow p=upperBack s=lats,biceps e=barbell,bench a=sealRow+bar g=seal-row-bb
row-camb-seal|Rowing à plat ventre à la barre cambrée|Cambered-bar seal row|. pause|h=supportedRow p=upperBack s=lats,biceps e=barbell,bench a=sealRow+bar g=seal-row-bb
upright-row-snatch|Tirage menton prise très large|Snatch-grip upright row||h=uprightRow p=sideDelts,traps s=biceps,rearDelts a=uprightRow g=upright-row
upright-row-high-pull|Tirage menton avec élan|Barbell cheat upright row||h=uprightRow t=power p=sideDelts,traps s=biceps,glutes a=highPull g=upright-row
upright-row-incline|Tirage menton buste appuyé aux haltères|Chest-supported upright row|. pause|h=uprightRow p=sideDelts,rearDelts s=traps,biceps e=dumbbell,bench a=rearRowSup g=upright-row-db
@squat|compound|quads,glutes|hamstrings,lowerBack,adductors|barbell|w|backSquat||squat
squat-high-bar-close|Squat barre haute, pieds joints|Heels-together squat||p=quads s=glutes
squat-anderson|Squat repris du bas sur sécurités|Anderson squat||a=squatUp
squat-anderson-front|Squat avant repris du bas sur sécurités|Anderson front squat||h=frontSquat p=quads s=glutes,abs,upperBack a=frontSquatUp g=front-squat
squat-camb|Squat|Squat|camb camb+pause axle|e=
squat-hatfield|Squat à la barre de sécurité, mains en appui|Hatfield squat|. pause split|e=barbell,other a=hatfield
squat-safety-box|Squat sur boîte à la barre de sécurité|Safety-bar box squat|. pause wst|e=barbell,bench a=boxSquat g=box-squat
squat-camb-box|Squat sur boîte à la barre cambrée|Cambered-bar box squat|. wst|e=barbell,bench a=boxSquat g=box-squat
squat-high-box|Squat sur boîte haute|High-box squat|. pause|e=barbell,bench a=boxSquatHigh g=box-squat
squat-low-box|Squat sur boîte basse|Low-box squat|. pause|e=barbell,bench a=boxSquat g=box-squat
squat-reverse-band|Squat allégé par élastiques|Reverse-band squat||e=barbell,band a=backSquat+topBand
squat-quarter|Quart de squat à la barre|Quarter squat||p=quads s=glutes,calves a=backSquat+top
squat-quarter-jump|Quart de squat sauté à la barre|Loaded quarter-squat jump||t=power p=quads s=glutes,calves a=jumpSquatBar g=squat-jump-bb
squat-walkout|Sortie de barre et maintien debout|Squat walkout||h=overheadHold t=hold m=t p=abs,quads s=upperBack,glutes a=walkout
squat-staggered|Squat à la barre pieds décalés|Staggered-stance barbell squat|. pause|side s=hamstrings,adductors a=backSquat+bst
squat-sumo-bb|Squat sumo à la barre|Barbell sumo squat|. pause|p=glutes,adductors,quads s=hamstrings a=sumoSquatBar g=sumo-squat
squat-heels-pause|Squat à la barre, talons surélevés|Heel-elevated back squat|. pause|p=quads s=glutes e=barbell,plate a=backSquat+heels
squat-no-hands-front|Squat avant bras tendus devant|Zombie front squat||h=frontSquat p=quads s=glutes,abs,upperBack a=zombieSquat g=front-squat
squat-front-cross|Squat avant bras croisés|Cross-arm front squat|. pause|h=frontSquat p=quads s=glutes,abs,upperBack g=front-squat a=frontSquat
squat-front-straps|Squat avant avec sangles de tirage|Strap-grip front squat||h=frontSquat p=quads s=glutes,abs,upperBack e=barbell,other g=front-squat a=frontSquat
squat-front-swiss|Squat avant à la barre de sécurité inversée|Safety-bar front squat|. pause|h=frontSquat p=quads s=glutes,abs,upperBack g=front-squat a=frontSquat
squat-front-camb|Squat avant une répétition et demie avec pause|Paused 1.5-rep front squat||h=frontSquat p=quads s=glutes,abs,upperBack g=front-squat a=frontSquat+half1
squat-zercher-box|Squat Zercher sur boîte|Zercher box squat||h=zercher s=abs,upperBack,biceps e=barbell,bench a=zercherBox g=zercher-squat
squat-zercher-pin|Squat Zercher repris du bas|Zercher pin squat||h=zercher s=abs,upperBack,biceps a=zercherSquat g=zercher-squat
squat-zercher-heels|Squat Zercher talons surélevés|Heel-elevated Zercher squat||h=zercher p=quads s=glutes,abs,biceps e=barbell,plate a=zercherSquat+heels g=zercher-squat
squat-steinborn|Squat Steinborn, barre basculée sur le dos|Steinborn squat||h=squat s=obliques,abs,hamstrings a=steinborn
squat-kang|Good morning puis squat|Kang squat|. tempo|p=glutes,hamstrings,quads s=lowerBack a=kangSquat
squat-overhead-close|Squat bras tendus, prise serrée|Close-grip overhead squat|. pause|h=overheadSquat p=quads,frontDelts s=glutes,upperBack,abs a=overheadSquat g=overhead-squat
squat-overhead-band|Squat bras tendus à l’élastique|Band overhead squat||h=overheadSquat p=quads,frontDelts s=glutes,upperBack,abs e=band m=r a=overheadBand g=overhead-squat
squat-overhead-stick|Squat bras tendus avec un bâton|Stick overhead squat||h=overheadSquat t=mobility p=quads,frontDelts s=glutes,upperBack,abs e=other m=r a=overheadSquat+rod g=overhead-squat
squat-lateral-bb|Squat latéral à la barre|Barbell lateral squat||h=lateralLunge side p=adductors,quads,glutes s=abductors a=cossackBar g=cossack-squat
squat-smith-sumo|Squat sumo à la Smith|Smith sumo squat|. pause|p=glutes,adductors,quads s=hamstrings e=smith a=sumoSquatBar g=smith-squat
squat-smith-sissy|Squat à la Smith, pieds loin devant|Smith squat with feet forward|. pause|p=quads,glutes s=- e=smith a=smithForward g=smith-squat
squat-smith-box|Squat sur boîte à la Smith|Smith box squat||e=smith,bench a=boxSquat+smith g=smith-squat
squat-smith-hack|Hack squat à la Smith|Smith hack squat|. pause heels|h=hackBar p=quads s=glutes e=smith a=hackSquatBar+smith g=smith-squat
squat-smith-split|Squat à la Smith pieds décalés|Smith B-stance squat|. pause|side s=hamstrings e=smith a=backSquat+smith+bst g=smith-squat
squat-smith-zercher|Squat Zercher à la Smith|Smith Zercher squat||h=zercher s=abs,biceps e=smith a=zercherSquat g=smith-squat
squat-lm-hack|Hack squat à la landmine|Landmine hack squat|. pause|h=hackMachine p=quads s=glutes e=landmine,barbell a=landmineHack
squat-lm-sissy|Squat sissy à la landmine|Landmine sissy squat|. pause|h=sissy t=isolation p=quads s=abs,hipFlexors e=landmine,barbell a=landmineSissy g=sissy-squat
squat-to-calf|Squat à la barre puis extension des mollets|Squat to calf raise||s=calves,hamstrings a=squatCalf
squat-jump-trap|Saut chargé à la trap bar en contre-mouvement|Trap bar countermovement jump||h=jumpSquat t=power p=quads,glutes s=calves,hamstrings e=trapBar a=jumpSquatDb+bar g=trap-bar-jump
squat-jump-smith|Squat sauté à la Smith|Smith machine jump squat||h=jumpSquat t=power p=quads,glutes s=calves e=smith a=jumpSquatBar+smith g=smith-squat
squat-jump-kb|Squat sauté au kettlebell|Kettlebell jump squat||h=jumpSquat t=power p=quads,glutes s=calves e=kettlebell a=jumpSquatKb g=db-jump-squat
squat-hold-bb|Maintien en bas de squat à la barre|Barbell squat hold||h=squatIso t=hold m=t s=abs,adductors a=squatHoldBar
@goblet|compound|quads,glutes|abs,adductors|dumbbell/kettlebell|w|gobletSquat||goblet-squat
goblet-squat-sumo|Squat sumo en gobelet|Goblet sumo squat|. pause pulse|p=glutes,adductors,quads s=abs a=sumoGoblet g=sumo-squat
goblet-squat-curl|Squat gobelet avec poussée devant|Goblet squat with press-out||s=abs,frontDelts a=gobletPressOut
goblet-squat-calf|Squat gobelet puis mollets|Goblet squat to calf raise||s=calves,abs a=gobletCalf
goblet-squat-bst|Squat gobelet pieds décalés|B-stance goblet squat|. pause|side a=gobletSquat+bst
goblet-squat-cyclist|Squat gobelet talons surélevés, pieds joints|Goblet cyclist squat|. pause|p=quads s=glutes,abs e=dumbbell/kettlebell,plate a=gobletSquat+heels
goblet-squat-band|Squat gobelet avec mini-élastique|Mini-band goblet squat||s=abs,abductors e=dumbbell/kettlebell,band a=gobletSquat+kneeBand
goblet-squat-bosu|Squat gobelet sur BOSU|BOSU goblet squat||s=abs,calves e=dumbbell/kettlebell,bosu a=gobletSquat+domeUp
plate-goblet|Squat, disque contre la poitrine|Plate goblet squat||e=plate a=gobletSquat+plate
db-squat-one|Squat, un haltère le long du corps|Suitcase squat||side h=squatDb p=quads,glutes s=obliques,hamstrings e=dumbbell a=suitcaseSquat+one g=db-squat
db-squat-box|Squat haltères sur banc|Dumbbell box squat||h=squatDb s=hamstrings e=dumbbell,bench a=dbBoxSquat g=db-squat
db-squat-plie-calf|Squat sumo sur la pointe des pieds|Plié squat on toes||p=adductors,quads,calves s=glutes a=sumoSquat g=sumo-squat
db-squat-deficit-sumo|Squat sumo en déficit entre deux marches|Deficit sumo squat||p=glutes,adductors,quads s=- e=dumbbell/kettlebell,bench a=sumoDeficit g=sumo-squat
db-front-squat-one|Squat avant, un haltère sur l’épaule|Single-dumbbell front squat||h=rackSquat side s=abs,obliques e=dumbbell a=rackSquat+one g=db-front-squat
db-overhead-squat-two|Squat bras tendus à deux haltères|Double-dumbbell overhead squat||h=overheadSquat p=quads,frontDelts s=glutes,upperBack,abs e=dumbbell a=overheadSquat+db g=overhead-squat
db-squat-jump-hold|Squat sauté, un haltère entre les mains|Goblet jump squat||h=jumpSquat t=power s=calves e=dumbbell a=jumpSquatGob g=db-jump-squat
belt-squat-march|Marche sur place à la ceinture|Belt squat march||h=beltSquat p=glutes,quads s=hipFlexors,abductors e=machine a=beltMarch
belt-squat-calf|Mollets à la ceinture|Belt squat calf raise||h=calf t=isolation p=calves s=- e=machine a=beltCalf
belt-squat-rdl|Soulevé de terre roumain à la ceinture|Belt squat Romanian deadlift||h=rdl p=hamstrings,glutes s=lowerBack e=machine a=beltRdl
belt-squat-lm|Squat à la ceinture avec landmine|Landmine belt squat|. pause wst|h=beltSquat s=adductors e=landmine,barbell a=beltSquat g=belt-squat
belt-squat-kb|Squat à la ceinture entre deux supports|Dip-belt squat||h=beltSquat s=adductors e=kettlebell/plate,bench a=beltSteps g=belt-squat
belt-lunge|Fentes arrière à la ceinture|Belt squat reverse lunge||h=lunge side p=glutes,quads s=hamstrings e=machine a=beltLunge
@lunge|compound|quads,glutes|hamstrings,adductors|dumbbell|w|lunge|s|lunge
lunge-suitcase|Fentes avant, une charge d’un côté|Suitcase forward lunge|. pause|s=hamstrings,obliques e=dumbbell/kettlebell a=lunge+one
lunge-reverse-suitcase|Fentes arrière, une charge d’un côté|Suitcase reverse lunge|. pause|p=glutes,quads s=hamstrings,obliques e=dumbbell/kettlebell a=lungeReverse+one g=lunge-reverse
lunge-reverse-goblet|Fentes arrière en gobelet|Goblet reverse lunge|. pause def|p=glutes,quads s=hamstrings,abs e=dumbbell/kettlebell a=lungeReverseGoblet g=lunge-reverse
lunge-reverse-rack-kb|Fentes arrière, un kettlebell à l’épaule|Kettlebell rack reverse lunge|. pause|p=glutes,quads s=hamstrings,abs,obliques e=kettlebell a=lungeRevRack g=lunge-reverse
lunge-reverse-overhead|Fentes arrière bras tendus en l’air|Overhead reverse lunge|db kb bb plate|p=glutes,quads s=hamstrings,frontDelts,abs e= a=lungeRevOver g=lunge-reverse
lunge-reverse-zercher|Fentes arrière Zercher|Zercher reverse lunge|. pause|p=glutes,quads s=hamstrings,abs,biceps e=barbell a=lungeRevZercher g=lunge-reverse
lunge-reverse-row|Fente arrière avec tirage à la poulie|Cable reverse lunge to row||p=glutes,upperBack s=quads,biceps e=cable a=lungeRow g=lunge-reverse
lunge-reverse-pause-smith|Fentes arrière à la Smith en déficit|Deficit Smith reverse lunge||p=glutes,quads s=hamstrings e=smith,plate a=lungeReverse+smith+def g=lunge-reverse
lunge-front-rack-kb|Fentes avant, kettlebells à l’épaule|Kettlebell front-rack lunge|. one|s=hamstrings,abs,upperBack e=kettlebell a=lungeFront+kb
lunge-walk-goblet|Fentes marchées en gobelet|Goblet walking lunge||s=hamstrings,abs e=dumbbell/kettlebell a=lungeWalkGoblet g=lunge-walking
lunge-walk-rack|Fentes marchées, barre sur les clavicules|Front-rack walking lunge|. kb2|s=hamstrings,abs,upperBack e=barbell a=lungeWalkRack g=lunge-walking
lunge-walk-long|Fentes marchées, grands pas|Long-stride walking lunge||p=glutes,hamstrings s=quads,adductors a=lungeWalk g=lunge-walking
lunge-walk-short|Fentes marchées, petits pas|Short-stride walking lunge||p=quads s=glutes a=lungeWalk g=lunge-walking
lunge-walk-back|Fentes marchées à reculons|Backward walking lunge||p=quads,glutes s=hamstrings a=lungeWalkBack g=lunge-walking
lunge-walk-twist|Fentes marchées avec rotation du buste|Walking lunge with twist||s=obliques,hamstrings e=ball/plate a=lungeWalkTwist g=lunge-walking
lunge-walk-knee|Fentes marchées avec montée de genou|Walking lunge with knee drive||s=hipFlexors,hamstrings a=lungeWalkKnee g=lunge-walking
lunge-walk-curl|Fentes marchées avec curl|Walking lunge with curl||p=quads,glutes,biceps s=hamstrings a=lungeWalkGoblet+db g=lunge-walking
lunge-diagonal|Fentes en diagonale|Diagonal lunge|. db|h=lateralLunge s=adductors,abductors e=bodyweight m=r a=sideLunge
lunge-clock|Fentes en étoile, plusieurs directions|Clock lunge|. db|h=lateralLunge s=adductors,abductors,hamstrings e=bodyweight m=r a=lungeClock
lunge-front-to-back|Fente avant puis fente arrière|Front-to-back lunge||a=lungePendulum g=lunge-pendulum
lunge-lateral-goblet-box|Fente latérale, pied sur une marche|Lateral lunge to step||h=lateralLunge p=adductors,glutes s=quads e=dumbbell/kettlebell,bench a=stepUpLateral g=lunge-lateral
lunge-lateral-cable|Fentes latérales à la poulie|Cable lateral lunge|. pause|h=lateralLunge p=adductors,glutes s=quads e=cable a=sideLungeCable g=lunge-lateral
lunge-lateral-band|Fentes latérales avec élastique à la taille|Band-resisted lateral lunge||h=lateralLunge p=adductors,glutes s=quads e=band m=r a=sideLungeBand g=lunge-lateral
lunge-lateral-touch|Fente latérale, haltères vers le pied|Lateral lunge with touch||h=lateralLunge p=adductors,glutes,hamstrings s=quads,lowerBack a=sideLungeTouch g=lunge-lateral
lunge-lateral-walk|Fentes latérales alternées en avançant|Alternating lateral lunge||h=lateralLunge p=adductors,glutes s=quads e=bodyweight/dumbbell a=sideLunge g=lunge-lateral
lunge-curtsy-cable|Fentes croisées à la poulie|Cable curtsy lunge||h=curtsy p=glutes,quads s=abductors,adductors e=cable a=curtsyCable g=lunge-curtsy
lunge-curtsy-kick|Fente croisée puis jambe levée sur le côté|Curtsy lunge to side kick||h=curtsy p=glutes,abductors s=quads,adductors e=bodyweight m=r a=curtsyKick g=lunge-curtsy
lunge-curtsy-goblet|Fentes croisées en gobelet|Goblet curtsy lunge||h=curtsy p=glutes,quads s=abductors,adductors e=dumbbell/kettlebell a=curtsyGoblet g=lunge-curtsy
lunge-cable-forward|Fentes avant, poulie derrière soi|Cable forward lunge||s=hamstrings,abs e=cable a=lungeCableF
lunge-band-assist|Fentes avec aide d’élastique|Band-assisted lunge||s=hamstrings e=band m=r a=lungeAssist
lunge-drop|Fente arrière en descendant d’une marche|Drop lunge|. db|p=glutes,quads s=hamstrings,adductors e=bench,bodyweight m=r a=lungeDrop
lunge-reverse-landmine|Fentes arrière à la landmine|Landmine reverse lunge||p=glutes,quads s=hamstrings,obliques e=landmine,barbell a=lungeLm g=lunge-reverse
lunge-switch-hold|Fentes sautées avec arrêt en bas|Jumping lunge with stick||h=lungeJump t=power both s=hamstrings,calves e=bodyweight m=r a=lungeJump g=lunge-jump
lunge-jump-one|Fente sautée sans changer de jambe|Split squat jump||h=lungeJump t=power s=hamstrings,calves e=bodyweight m=r a=splitJump g=lunge-jump
@splitSquat|compound|quads,glutes|hamstrings|dumbbell|w|splitSquat|s|split-squat
split-squat-front-rack|Squat fendu, barre sur les clavicules|Front-rack split squat|. pause|s=hamstrings,abs,upperBack e=barbell a=splitFront
split-squat-zercher|Squat fendu Zercher|Zercher split squat|. pause|s=hamstrings,abs,biceps e=barbell a=splitZercher
split-squat-overhead|Squat fendu bras tendus|Overhead split squat|db plate kb|s=frontDelts,abs,hamstrings e= a=splitOver
split-squat-suitcase|Squat fendu, une charge d’un côté|Offset split squat|. pause|s=hamstrings,obliques e=dumbbell/kettlebell a=splitSquat+one
split-squat-trx-hands|Squat fendu en se tenant aux sangles|Suspension-assisted split squat||e=straps m=r a=splitStrap
split-squat-hatfield|Squat fendu, mains en appui|Hatfield split squat|. pause|e=barbell/dumbbell,other a=splitHat
split-squat-lm|Squat fendu à la landmine|Landmine split squat|. pause|e=landmine,barbell a=splitLm
split-squat-press|Squat fendu avec développé|Split squat to press||p=quads,frontDelts s=glutes,triceps a=splitPress
split-squat-curl|Squat fendu avec curl|Split squat with curl||p=quads,biceps s=glutes,forearms a=splitCurl
split-squat-row|Squat fendu avec tirage à la poulie|Split squat with cable row||p=quads,upperBack s=glutes,biceps,lats e=cable a=lungeRow
split-squat-iso-push|Squat fendu isométrique contre des sécurités|Overcoming isometric split squat||h=splitSquat t=hold m=t s=hamstrings e=barbell a=splitHoldBar g=split-squat-hold
bulgarian-front|Squat bulgare, barre sur les clavicules|Front-rack Bulgarian split squat|. pause|h=bulgarian s=hamstrings,abs,upperBack e=barbell,bench a=bulgFront g=bulgarian-split-squat
bulgarian-suitcase|Squat bulgare, une charge d’un côté|Offset Bulgarian split squat|. pause|h=bulgarian s=hamstrings,obliques e=dumbbell/kettlebell,bench a=bulgarian+one g=bulgarian-split-squat
bulgarian-overhead|Squat bulgare bras tendus|Overhead Bulgarian split squat||h=bulgarian s=frontDelts,abs,hamstrings e=dumbbell/plate,bench a=bulgOver g=bulgarian-split-squat
bulgarian-zercher|Squat bulgare Zercher|Zercher Bulgarian split squat|. pause|h=bulgarian s=abs,biceps,hamstrings e=barbell,bench a=bulgZercher g=bulgarian-split-squat
bulgarian-lean|Squat bulgare buste penché, fessiers|Glute-focused Bulgarian split squat|. pause|h=bulgarian p=glutes s=quads,hamstrings,adductors a=bulgLean e=dumbbell,bench g=bulgarian-split-squat
bulgarian-upright|Squat bulgare buste droit, quadriceps|Quad-focused Bulgarian split squat|. pause|h=bulgarian p=quads s=glutes a=bulgarian e=dumbbell,bench g=bulgarian-split-squat
bulgarian-heel|Squat bulgare talon surélevé|Heel-elevated Bulgarian split squat||h=bulgarian p=quads s=glutes a=bulgarian+heels e=dumbbell,bench,plate g=bulgarian-split-squat
bulgarian-pulse|Squat bulgare en petites pulsations|Pulsing Bulgarian split squat||h=bulgarian s=hamstrings a=bulgarian+pulse e=dumbbell,bench g=bulgarian-split-squat
bulgarian-lm|Squat bulgare à la landmine|Landmine Bulgarian split squat|. pause|h=bulgarian s=hamstrings,adductors e=landmine,barbell,bench a=bulgLm g=bulgarian-split-squat
bulgarian-ball|Squat bulgare, pied sur swiss ball|Stability-ball Bulgarian split squat||h=bulgarian s=hamstrings,abs e=ball,bodyweight m=r a=bulgBall g=bulgarian-split-squat
bulgarian-rdl|Squat bulgare puis soulevé roumain|Bulgarian squat to Romanian deadlift||h=bulgarian p=glutes,hamstrings s=quads,lowerBack e=dumbbell,bench a=bulgRdl g=bulgarian-split-squat
@stepUp|compound|quads,glutes|hamstrings|bench,dumbbell|w|stepUp|s|step-up
step-up-goblet|Montées sur banc en gobelet|Goblet step-up|. pause|s=hamstrings,abs e=dumbbell/kettlebell,bench a=stepGoblet
step-up-rack|Montées sur banc, barre sur les clavicules|Front-rack step-up||s=hamstrings,abs,upperBack e=barbell,bench a=stepRack
step-up-suitcase|Montées sur banc, une charge d’un côté|Suitcase step-up|. pause|s=hamstrings,obliques e=dumbbell/kettlebell,bench a=stepUp+one
step-up-overhead|Montées sur banc bras tendus|Overhead step-up||s=frontDelts,abs,hamstrings e=dumbbell/plate,bench a=stepOver
step-up-crossback|Montée sur banc, croisée arrière|Curtsy step-up||p=glutes,abductors s=quads a=stepUpLateral g=step-up-crossover
step-up-alt|Montées sur banc en alternant les jambes|Alternating step-up||e=bench,bodyweight/dumbbell both a=stepAlt
step-up-over|Montée et descente de l’autre côté du banc|Step-over||e=bench,bodyweight/dumbbell a=stepOverBox
step-up-jump|Montées sautées en changeant de jambe|Alternating step-up jump||t=power e=bench,bodyweight m=r both a=stepJump g=step-up-explosive
step-up-trx|Montées sur banc en se tenant|Assisted step-up||e=bench,straps/other,bodyweight m=r a=stepUp+none
step-up-band|Montées sur banc à l’élastique|Band step-up||e=bench,band m=r a=stepBand
step-up-sandbag-shoulder|Montées sur banc, sac sur une épaule|Shouldered sandbag step-up||s=hamstrings,obliques e=bench,sandbag a=stepBag g=step-up-sand
step-down-lateral|Descente latérale d’une marche|Lateral step-down|. db|s=abductors e=bench,bodyweight m=r a=stepDownLat g=step-down
step-down-front|Descente vers l’avant d’une marche|Forward step-down|. |p=quads s=glutes,abductors e=bench,bodyweight m=r a=stepDown g=step-down
step-up-heel-wedge|Montées sur marche, talon sur une cale|Poliquin step-up||p=quads s=glutes e=bench,plate,bodyweight/dumbbell a=stepDown g=petersen-step-up
@deadlift|compound|glutes,hamstrings,lowerBack|quads,traps,forearms,lats|barbell|w|deadlift||deadlift
deadlift-touch-go|Soulevé de terre sans repos au sol|Touch-and-go deadlift||
deadlift-hook|Soulevé de terre prise crochet|Hook-grip deadlift||
deadlift-eccentric|Descente lente du soulevé de terre|Eccentric deadlift||a=deadliftDown
deadlift-reverse-band|Soulevé de terre allégé par élastiques|Reverse-band deadlift||e=barbell,band a=deadlift+topBand
deadlift-reeves|Soulevé de terre en tenant les disques|Reeves deadlift||p=upperBack,glutes,hamstrings s=forearms,lowerBack,traps e=barbell,plate
deadlift-hack|Soulevé de terre, barre derrière les jambes|Behind-the-back deadlift||p=quads,glutes s=traps,forearms a=hackSquatBar
deadlift-one-hand|Soulevé de terre à une main à la barre|One-hand deadlift||side s=forearms,obliques,quads,traps a=deadlift+one
deadlift-staggered|Soulevé de terre pieds décalés|Staggered-stance deadlift|. db kb|side s=quads,lowerBack,forearms p=glutes,hamstrings a=deadlift+bst
deadlift-dimel|Soulevé roumain rapide depuis la hanche|Dimel deadlift||h=rdl t=power p=hamstrings,glutes s=lowerBack,forearms a=rdl+fast
deadlift-shrug|Soulevé de terre avec haussement d’épaules|Deadlift to shrug||p=glutes,traps,hamstrings s=lowerBack,forearms,quads a=deadliftShrug
deadlift-row|Soulevé de terre puis rowing|Deadlift to row|bb db|t=compound p=glutes,upperBack,hamstrings s=lats,biceps,lowerBack e= a=deadliftRow
deadlift-iso-pull|Traction isométrique contre une barre bloquée|Isometric mid-thigh pull||h=isoPush t=hold m=t p=glutes,quads,traps s=lowerBack,forearms a=midThigh
deadlift-lockout-hold|Barre tenue en haut du soulevé de terre|Deadlift lockout hold||h=grip t=hold m=t p=forearms,traps s=glutes,lowerBack a=gripHold+bar
sumo-deadlift-block|Soulevé de terre sumo, barre sur cales|Sumo block pull|. pause|h=sumo p=glutes,adductors s=quads,hamstrings,lowerBack,traps e=barbell,plate a=sumoDeadlift g=sumo-deadlift
sumo-rack-pull|Soulevé de terre sumo depuis les genoux|Sumo rack pull||h=sumo p=glutes,adductors s=quads,lowerBack,traps a=sumoRack g=sumo-deadlift
sumo-rdl|Soulevé de terre roumain sumo|Sumo Romanian deadlift|bb db kb bb+pause|h=rdl p=hamstrings,glutes,adductors s=lowerBack e= a=sumoDeadlift g=rdl
sumo-stiff|Soulevé de terre sumo jambes tendues|Sumo stiff-leg deadlift||h=rdl p=hamstrings,adductors s=glutes,lowerBack a=sumoDeadlift g=stiff-leg-deadlift-bb
sumo-semi|Soulevé de terre semi-sumo|Semi-sumo deadlift||s=quads,adductors,traps,forearms p=glutes,hamstrings,lowerBack a=sumoDeadlift
sumo-high-pull|Soulevé sumo avec tirage menton|Sumo deadlift high pull|bb kb|h=sumo t=power p=glutes,traps s=quads,sideDelts,adductors,biceps e= a=sumoHighPull
trap-bar-low|Soulevé de terre trap bar, poignées basses|Low-handle trap bar deadlift|. tempo|p=glutes,quads s=hamstrings,lowerBack,traps e=trapBar a=trapDeadlift g=trap-bar-deadlift
trap-bar-one-leg|Soulevé de terre trap bar pieds décalés|B-stance trap bar deadlift||side p=glutes,quads s=hamstrings,lowerBack e=trapBar a=trapDeadlift+bst g=trap-bar-deadlift
trap-bar-split|Squat fendu avec trap bar tenue basse|Trap bar hinge lunge||h=lunge side p=glutes,quads s=hamstrings,traps e=trapBar a=lunge+bar g=lunge-reverse-trap
trap-bar-farmer-dead|Soulevé trap bar jambes tendues|Trap bar stiff-leg hinge||h=rdl p=hamstrings,lowerBack s=glutes,forearms e=trapBar a=dbRdl+bar g=rdl-trap
rack-pull-high|Soulevé de terre partiel au-dessus des genoux|Above-knee rack pull|. snatch|p=traps,lowerBack s=glutes,forearms,upperBack a=rackPull g=rack-pull
db-deadlift-sumo|Soulevé de terre sumo à deux haltères|Double-dumbbell sumo deadlift||h=sumo p=glutes,adductors s=quads,hamstrings,lowerBack e=dumbbell a=sumoDeadlift+db g=sumo-deadlift-db1
db-deadlift-one-suit-high|Soulevé de terre valise depuis une marche|Elevated suitcase deadlift||side p=glutes,hamstrings s=obliques,quads,forearms e=dumbbell/kettlebell,plate a=dbDeadlift g=suitcase-deadlift-db1
rdl-bar|Soulevé de terre roumain|Romanian deadlift|ssb axle swiss|e= a=rdl g=rdl
rdl-wide-stance|Soulevé de terre roumain pieds écartés|Wide-stance Romanian deadlift|. pause db|h=rdl p=hamstrings,adductors,glutes s=lowerBack a=rdl g=rdl
rdl-close|Soulevé de terre roumain pieds joints|Close-stance Romanian deadlift|. pause|h=rdl p=hamstrings,glutes s=lowerBack a=rdl g=rdl
rdl-toes-up|Soulevé de terre roumain, pointes surélevées|Toe-elevated Romanian deadlift|. db|h=rdl p=hamstrings s=glutes,lowerBack,calves e=barbell,plate a=rdlToes g=rdl
rdl-waist-band|Soulevé de terre roumain, élastique à la taille|Band-pulled Romanian deadlift||h=rdl p=glutes,hamstrings s=lowerBack e=barbell/dumbbell,band a=rdlBand g=rdl
rdl-one-db-front|Soulevé de terre roumain à un haltère tenu à deux mains|Single-dumbbell Romanian deadlift|. |h=rdl p=hamstrings,glutes s=lowerBack e=dumbbell/kettlebell a=dbRdl+db1 g=db-rdl
rdl-suitcase|Soulevé de terre roumain, une charge d’un côté|Suitcase Romanian deadlift|. pause|h=rdl side p=hamstrings,glutes s=obliques,lowerBack,forearms e=dumbbell/kettlebell a=dbRdl+one g=db-rdl
rdl-row|Soulevé roumain puis rowing|Romanian deadlift to row|bb db|h=rdl p=hamstrings,upperBack s=glutes,lats,biceps,lowerBack e= a=rdlRow
rdl-shrug|Soulevé roumain puis haussement d’épaules|Romanian deadlift to shrug||h=rdl p=hamstrings,traps s=glutes,lowerBack,forearms a=rdl g=rdl
rdl-wall|Charnière de hanche, fesses vers un mur|Wall-touch hip hinge||h=goodMorning t=mobility p=glutes,hamstrings s=lowerBack e=bodyweight m=r a=hingeWall
rdl-stick|Charnière de hanche avec un bâton dans le dos|Stick hip hinge||h=goodMorning t=mobility p=glutes,hamstrings s=lowerBack e=other m=r a=hingeStick
single-rdl-row|Soulevé sur une jambe avec rowing|Single-leg deadlift to row||h=singleRdl side p=hamstrings,upperBack s=glutes,lats,biceps,abs e=dumbbell/kettlebell a=singleRow g=single-leg-rdl
single-rdl-knee|Soulevé sur une jambe puis genou haut|Single-leg deadlift to knee drive|. db1|h=singleRdl side p=hamstrings,glutes s=hipFlexors,abs e=bodyweight m=r a=singleRdlKnee g=single-leg-rdl
single-rdl-reach|Soulevé sur une jambe, bras vers l’avant|Single-leg reach||h=singleRdl side p=hamstrings,glutes s=abs,lowerBack e=bodyweight m=r a=singleReach g=single-leg-rdl
single-rdl-support|Soulevé sur une jambe en se tenant|Supported single-leg Romanian deadlift|. pause|h=singleRdl side p=hamstrings,glutes s=lowerBack e=dumbbell/kettlebell a=singleRdlHold g=single-leg-rdl
single-rdl-foot-bench|Soulevé roumain, pied arrière sur un banc|Rear-foot-elevated Romanian deadlift||h=rdl side p=hamstrings,glutes s=lowerBack e=dumbbell,bench a=bulgRdl g=single-leg-rdl
single-rdl-ipsi|Soulevé sur une jambe, charge du même côté|Ipsilateral single-leg Romanian deadlift|. pause|h=singleRdl side p=hamstrings,glutes s=obliques,abs,lowerBack e=dumbbell/kettlebell a=singleRdl+one g=single-leg-rdl
single-dead-floor|Soulevé de terre complet sur une jambe|Single-leg deadlift from the floor|bb kb2|h=singleRdl side p=glutes,hamstrings s=quads,abs,lowerBack e= a=singleRdl g=single-leg-rdl
good-morning-bar|Good morning|Good morning|camb ssb+pause|h=goodMorning p=hamstrings,lowerBack s=glutes e= a=goodMorning g=good-morning
good-morning-pin|Good morning repris des sécurités|Pin good morning||h=goodMorning p=hamstrings,lowerBack s=glutes a=goodMorning g=good-morning
good-morning-front|Good morning, barre devant|Front-rack good morning||h=goodMorning p=lowerBack,upperBack s=hamstrings,glutes a=goodMorningFront g=good-morning
good-morning-one-leg|Good morning sur une jambe|Single-leg good morning|. bw|h=goodMorning side p=hamstrings,glutes s=lowerBack,abs a=goodMorningOne g=good-morning
good-morning-split|Good morning pieds décalés|Staggered-stance good morning|. pause|h=goodMorning side p=hamstrings,glutes s=lowerBack a=goodMorning+bst g=good-morning
good-morning-smith|Good morning à la Smith|Smith good morning||h=goodMorning p=hamstrings,lowerBack s=glutes e=smith a=goodMorning+smith g=good-morning
good-morning-goblet|Good morning en gobelet|Goblet good morning||h=goodMorning p=hamstrings,lowerBack s=glutes,upperBack e=dumbbell/kettlebell/plate a=goodMorningGob g=good-morning
good-morning-seated-db|Good morning assis en gobelet|Seated goblet good morning||h=goodMorning p=lowerBack,adductors s=hamstrings e=dumbbell/kettlebell,bench a=goodMorningSeatGob g=good-morning-seated
@hipThrust|compound|glutes|hamstrings,quads|barbell,bench|w|hipThrust||hip-thrust
hip-thrust-floor|Pont fessier au sol, barre sur le bassin, pieds en papillon|Barbell frog bridge||p=glutes,adductors s=hamstrings e=barbell a=gluteBridge+bar g=frog-pump
hip-thrust-american|Hip thrust, dos plus bas sur le banc|American hip thrust|. pause|p=glutes,hamstrings s=-
hip-thrust-dead|Hip thrust reposé au sol à chaque répétition|Dead-stop hip thrust||
hip-thrust-iso|Maintien en haut de hip thrust|Hip thrust hold|. leg|t=hold m=t s=hamstrings a=thrustHold+bar
hip-thrust-feet-bb|Hip thrust à la barre, pieds surélevés|Feet-elevated barbell hip thrust|. pause|p=glutes,hamstrings s=- e=barbell,bench a=hipThrustFeet+bar
hip-thrust-kb|Hip thrust au kettlebell|Kettlebell hip thrust|. leg pause|s=hamstrings e=kettlebell,bench a=hipThrust+hipKb
hip-thrust-plate|Hip thrust au disque|Plate hip thrust||s=hamstrings e=plate,bench a=hipThrust+hipPlate
hip-thrust-frog|Hip thrust plantes de pieds jointes|Frog hip thrust|. db1|s=adductors e=bench,bodyweight m=r a=hipThrust+none
hip-thrust-march|Hip thrust avec levées de genou|Hip thrust march||s=hamstrings,abs,hipFlexors e=bench,bodyweight m=r a=thrustMarch
hip-thrust-abduct|Hip thrust avec ouverture des genoux|Hip thrust with abduction||p=glutes,abductors s=hamstrings e=bench,band m=r a=hipThrust+none+kneeBand
hip-thrust-ball|Hip thrust sur swiss ball|Stability-ball hip thrust|. db1|s=hamstrings,abs e=ball,bodyweight m=r a=thrustBall
hip-thrust-trx|Hip thrust, pieds dans les sangles|Suspension hip thrust||p=glutes,hamstrings s=abs e=straps,bodyweight m=r a=thrustStraps
hip-thrust-shoulder-feet-leg|Hip thrust pieds surélevés, une jambe à la fois|Single-leg feet-elevated hip thrust||side p=glutes,hamstrings s=abs e=bench,bodyweight m=r a=hipThrustFeet+leg
hip-thrust-sofa|Hip thrust contre un canapé|Couch hip thrust||s=hamstrings e=other,bodyweight m=r a=hipThrust+none g=hip-thrust-bw
hip-thrust-smith-bst|Hip thrust à la Smith pieds décalés|Smith B-stance hip thrust|. pause|side e=smith,bench g=hip-thrust-smith
hip-thrust-cable|Hip thrust à la poulie|Cable hip thrust|. pause leg|s=hamstrings e=cable,bench a=hipThrustCable
hip-thrust-standing-cable|Extension de hanches debout à la poulie|Standing cable hip thrust||h=pullThrough s=hamstrings e=cable a=hipDrive
hip-thrust-standing-band|Extension de hanches debout, élastique à la taille|Standing band hip thrust||h=pullThrough s=hamstrings e=band m=r a=hipDriveBand g=hip-thrust-standing-cable
hip-thrust-kneeling|Extension de hanches à genoux|Kneeling hip thrust|bb smith band cable bb+pause cable+pause|h=pullThrough s=hamstrings,quads e= a=kneelThrust
hip-thrust-lm|Hip thrust à la landmine|Landmine hip thrust||side e=landmine,barbell,bench s=hamstrings,quads
hip-thrust-pullover|Hip thrust avec pull-over|Hip thrust to pullover||p=glutes,lats s=hamstrings,chest e=dumbbell,bench a=thrustPullover
glute-bridge-press|Pont fessier avec développé|Glute bridge to chest press||h=gluteBridge p=glutes,chest s=triceps,hamstrings e=dumbbell a=bridgeAndPress g=glute-bridge
glute-bridge-pull|Pont fessier avec pull-over|Glute bridge pullover||h=gluteBridge p=glutes,lats s=hamstrings,abs e=dumbbell/kettlebell a=bridgePull g=glute-bridge
glute-bridge-abduct|Pont fessier tenu, ouverture des genoux|Glute bridge with abduction||h=gluteBridge t=isolation p=glutes,abductors s=hamstrings e=band m=r a=gluteBridgeHold+kneeBand g=glute-bridge-mini
glute-bridge-squeeze|Pont fessier, ballon serré entre les genoux|Ball-squeeze glute bridge|. pause|h=gluteBridge t=isolation p=glutes,adductors s=hamstrings e=ball m=r a=bridgeSqueeze g=glute-bridge
glute-bridge-heels|Pont fessier sur les talons|Heels-only glute bridge|. pause|h=gluteBridge t=isolation p=glutes,hamstrings s=- e=bodyweight m=r a=gluteBridge g=glute-bridge
glute-bridge-toes|Pont fessier sur la pointe des pieds|Tiptoe glute bridge||h=gluteBridge t=isolation p=glutes,quads s=calves e=bodyweight m=r a=bridgeToes g=glute-bridge
glute-bridge-wide|Pont fessier pieds écartés|Wide-stance glute bridge|. pause|h=gluteBridge t=isolation p=glutes,adductors s=hamstrings e=bodyweight m=r a=gluteBridge g=glute-bridge
glute-bridge-bosu|Pont fessier pieds sur BOSU|BOSU glute bridge|. leg|h=gluteBridge t=isolation p=glutes,hamstrings s=abs e=bosu m=r a=bridgeBosu g=glute-bridge
glute-bridge-ball|Pont fessier talons sur swiss ball|Stability-ball glute bridge|. leg|h=gluteBridge t=isolation p=glutes,hamstrings s=abs e=ball m=r a=bridgeBall g=glute-bridge
glute-bridge-roller|Pont fessier pieds sur un rouleau|Foam-roller glute bridge||h=gluteBridge t=isolation p=glutes,hamstrings s=abs e=roller m=r a=bridgeRoller g=glute-bridge
glute-bridge-slide|Pont fessier avec talon qui glisse|Slider glute bridge||h=bridgeCurl p=hamstrings,glutes s=calves e=other m=r a=sliderLegCurl g=leg-curl-slider
glute-bridge-one-hug|Pont fessier, genou serré contre la poitrine|Cook hip lift||h=gluteBridge side t=isolation p=glutes s=hamstrings,abs e=bodyweight m=r a=bridgeHug g=glute-bridge-single
glute-bridge-one-feet-trx|Pont fessier, pieds dans les sangles|Suspension glute bridge||h=gluteBridge t=isolation p=glutes,hamstrings s=abs e=straps m=r a=ballLegCurlHold g=glute-bridge
`
