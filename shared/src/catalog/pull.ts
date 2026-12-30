// Back, biceps, triceps, forearms and neck. See build.ts for how to read the table.
export default `
@pullup|compound|lats|biceps,upperBack,forearms|pullupBar,bodyweight|r|pullup
pull-up|Tractions pronation|Pull-up|. pause tempo half1 top bot dead|
pull-up-band|Tractions pronation avec élastique|Band-assisted pull-up|. pause neg wide close neutral|s=biceps,upperBack e=pullupBar,band a=pullup+footBand
pull-up-weighted|Tractions lestées|Weighted pull-up|. pause wide close neg tempo neutral|e=pullupBar,plate m=w
pull-up-wide|Tractions prise large|Wide-grip pull-up|. w pause neg|a=pullupWide
pull-up-close|Tractions pronation prise serrée|Close-grip pull-up|. pause w neg|
pull-up-neutral|Tractions prise neutre|Neutral-grip pull-up|. w pause neg tempo half1|s=biceps,upperBack a=chinup
pull-up-negative|Tractions négatives|Negative pull-up||s=biceps,upperBack a=pullupNegative h=negative
pull-up-chest-to-bar|Tractions poitrine à la barre|Chest-to-bar pull-up||a=pullupHigh
pull-up-explosive|Tractions explosives|Explosive pull-up||t=power a=pullupHigh
pull-up-kipping|Tractions avec élan (kipping)|Kipping pull-up||t=power s=biceps,upperBack,abs a=pullupKip
pull-up-jumping|Tractions sautées|Jumping pull-up||s=biceps,upperBack,quads a=pullupJump
pull-up-l-sit|Tractions jambes à l’équerre|L-sit pull-up|. w neutral|s=biceps,upperBack,abs,hipFlexors a=pullupL
pull-up-archer|Tractions archer|Archer pull-up|. neg|side a=pullupArcher
pull-up-typewriter|Tractions machine à écrire|Typewriter pull-up||a=pullupArcher
pull-up-commando|Tractions commando|Commando pull-up|. w|a=chinup
pull-up-towel|Tractions à la serviette|Towel pull-up|. w pause|p=lats,forearms s=biceps,upperBack e=pullupBar,bodyweight,other a=chinup
pull-up-ring|Tractions aux anneaux|Ring pull-up|. w pause neg tempo|e=rings,bodyweight a=ringPullup
pull-up-one-arm-assisted|Tractions à un bras avec élastique|Band-assisted one-arm pull-up||side e=pullupBar,band a=pullupOne+footBand
pull-up-one-arm-negative|Tractions à un bras en négatif|Negative one-arm pull-up||side a=pullupOne h=negative
pull-up-one-arm|Tractions à un bras|One-arm pull-up||side a=pullupOne
chin-up|Tractions supination|Chin-up|. pause neg close tempo half1 top bot|p=lats,biceps s=upperBack,forearms a=chinup
chin-up-band|Tractions supination avec élastique|Band-assisted chin-up|. pause neg close|p=lats,biceps s=upperBack e=pullupBar,band a=chinup+footBand
chin-up-weighted|Tractions supination lestées|Weighted chin-up|. pause neg tempo close|p=lats,biceps s=upperBack,forearms e=pullupBar,plate m=w a=chinup
assisted-pull-up|Tractions à la machine assistée|Machine-assisted pull-up|. sup neutral wide close pause neg|s=biceps,upperBack e=machine m=w a=pullupAssisted
scapular-pull-up|Tractions scapulaires|Scapular pull-up|. one|t=isolation h=scapPull p=upperBack,lats s=traps a=scapPull
rope-climb|Grimper à la corde|Rope climb||p=lats,forearms s=biceps,upperBack,abs e=other h=ropeClimb a=ropeClimb
@muscleUp|power|lats,triceps|chest,biceps|pullupBar,bodyweight|r|muscleup
muscle-up|Muscle-up|Muscle-up|
muscle-up-band|Muscle-up avec élastique|Band-assisted muscle-up||e=pullupBar,band a=muscleup+footBand
muscle-up-negative|Muscle-up en négatif|Negative muscle-up||t=compound h=negative
ring-muscle-up|Muscle-up aux anneaux|Ring muscle-up||e=rings,bodyweight a=muscleupRing
@hang|hold|forearms|lats|pullupBar,bodyweight|t|hang
dead-hang|Suspension à la barre|Dead hang|. one towel
active-hang|Suspension active, épaules basses|Active hang||p=lats,forearms s=upperBack a=activeHang
flexed-arm-hang|Suspension bras fléchis|Flexed-arm hang||p=lats,biceps s=upperBack,forearms a=flexHang
fingerboard-hang|Suspension sur réglettes|Fingerboard hang||e=other
@lever|hold|lats|abs,upperBack|pullupBar/rings,bodyweight|t|frontLever
front-lever-tuck|Front lever groupé|Tuck front lever||a=frontLeverTuck
front-lever-advanced-tuck|Front lever groupé dos plat|Advanced tuck front lever||a=frontLeverAdv
front-lever-one-leg|Front lever une jambe tendue|One-leg front lever||side a=frontLeverOne
front-lever-straddle|Front lever jambes écartées|Straddle front lever|
front-lever|Front lever|Front lever|
front-lever-raise|Montées en front lever|Front lever raise||t=compound m=r a=frontLeverRaise
front-lever-row|Tirage en front lever groupé|Tuck front lever row||t=compound m=r s=abs,upperBack,biceps a=frontLeverRow
back-lever-tuck|Back lever groupé|Tuck back lever||h=backLever p=lats,chest s=frontDelts,biceps,abs a=backLeverTuck
back-lever|Back lever|Back lever||h=backLever p=lats,chest s=frontDelts,biceps,abs a=backLever
skin-the-cat|Rotation complète en suspension (skin the cat)|Skin the cat||h=skinCat t=mobility m=r p=lats s=frontDelts,abs a=skinCat
human-flag|Drapeau|Human flag||h=flag p=obliques,lats s=frontDelts,abs side e=pullupBar,bodyweight a=humanFlag
human-flag-tuck|Drapeau groupé|Tuck human flag||h=flag p=obliques,lats s=frontDelts,abs side e=pullupBar,bodyweight a=humanFlagTuck

@invertedRow|compound|upperBack,lats|biceps,rearDelts|bodyweight,pullupBar/barbell/smith|r|invertedRow
inverted-row|Traction australienne|Inverted row|. sup wide w pause close tempo neg neutral|
inverted-row-bent|Traction australienne genoux fléchis|Bent-knee inverted row|. sup pause|a=invertedRowBent
inverted-row-feet|Traction australienne pieds surélevés|Feet-elevated inverted row|. w sup wide pause|e=bodyweight,pullupBar/barbell/smith,bench a=invertedRowFeet
inverted-row-one-arm|Traction australienne à un bras|One-arm inverted row||side a=invertedRow+one
ring-row|Tirage aux anneaux|Ring row|. w sup pause neutral tempo|e=rings a=ringRow
ring-row-archer|Tirage archer aux anneaux|Archer ring row||side e=rings a=ringRow
trx-row|Tirage aux sangles|Suspension row|. one sup wide pause w neutral split|e=straps a=ringRow
table-row|Tirage sous une table|Table row||e=other,bodyweight a=invertedRowBent
@pulldown|compound|lats|biceps,upperBack|cable/machine|w|pulldown
lat-pulldown|Tirage vertical|Lat pulldown|. wide pause tempo half1 pron|
lat-pulldown-close|Tirage vertical prise serrée|Close-grip pulldown|. pause tempo half1|a=pulldownClose
lat-pulldown-underhand|Tirage vertical prise supination|Underhand lat pulldown|. pause one tempo|p=lats,biceps s=upperBack a=pulldownClose
lat-pulldown-neutral|Tirage vertical prise neutre large|Wide neutral-grip pulldown|. pause one tempo|
lat-pulldown-rope|Tirage vertical à la corde|Rope lat pulldown||e=cable a=pulldownClose
lat-pulldown-one-arm|Tirage vertical à un bras|Single-arm lat pulldown|. pause tempo sup|side a=pulldownClose+one
lat-pulldown-kneeling|Tirage vertical à un bras en chevalier servant|Half-kneeling single-arm pulldown||side e=cable s=biceps,upperBack,obliques a=pulldownHalf
lat-pulldown-behind-neck|Tirage nuque|Behind-the-neck pulldown|. pause|a=pulldownBehind
lat-pulldown-crossed|Tirage vertical aux poulies croisées|Crossed-cable pulldown||e=cable a=pulldownCross
plate-loaded-pulldown|Tirage vertical convergent à disques|Plate-loaded pulldown|. one alt pause sup neutral tempo|e=machine
lat-pulldown-band|Tirage vertical à l’élastique|Band pulldown|. one wide pause half tall|s=biceps e=band m=r a=pulldownKneelBand
@straightArm|isolation|lats|abs,triceps|cable|w|straightArm
straight-arm-pulldown|Tirage bras tendus|Straight-arm pulldown|. rope one pause tempo half1 one+half wide|
straight-arm-pulldown-band|Tirage bras tendus à l’élastique|Band straight-arm pulldown|. one pause tall|e=band m=r a=straightArm+highBand
@pullover|isolation|lats,chest|triceps|dumbbell,bench|w|pullover
db-pullover|Pull-over à l’haltère|Dumbbell pullover|. pause tempo|
pullover|Pull-over|Pullover|bb ez kb|e=bench
pullover-cable|Pull-over couché à la poulie|Cable pullover|. pause rope|p=lats e=cable,bench a=pullover+lowRear
pullover-machine|Pull-over à la machine|Machine pullover||p=lats s=abs,triceps e=machine a=pulloverMachine

@barbellRow|compound|upperBack,lats|biceps,rearDelts,lowerBack|barbell|w|barbellRow
barbell-row|Rowing barre|Barbell row|. wide pause close tempo half1|
barbell-row-underhand|Rowing barre prise supination|Underhand barbell row|. pause wide|p=lats,upperBack
barbell-row-snatch|Rowing barre prise d’arraché|Snatch-grip barbell row||s=rearDelts,biceps,lowerBack
pendlay-row|Rowing Pendlay|Pendlay row|. wide sup|s=biceps,lowerBack a=pendlay
bent-row|Rowing buste penché|Bent-over row|ez trap smith db db+alt kb2 cable band sand ez+sup smith+sup smith+wide db+pause db+neutral kb2+alt cable+rope cable+wide cable+sup band+one plate trap+pause swiss axle|e=
bent-row-db-underhand|Rowing buste penché aux haltères prise supination|Underhand bent-over dumbbell row||p=lats,upperBack e=dumbbell a=barbellRow+db
t-bar-row|Rowing T-bar|T-bar row|. wide neutral pause close tempo|s=biceps,lowerBack e=barbell/machine a=tbarRow
t-bar-row-supported|Rowing T-bar buste appuyé|Chest-supported T-bar row|. wide close neutral pause|s=lats,biceps,rearDelts p=upperBack e=machine a=supportedRow+bar
landmine-row-one-arm|Rowing landmine à un bras|Single-arm landmine row|. pause|side s=biceps,rearDelts e=landmine,barbell a=landmineRow
meadows-row|Rowing Meadows|Meadows row|. pause|side s=biceps,rearDelts e=landmine,barbell a=landmineRow
@dbRow|compound|lats,upperBack|biceps,rearDelts|dumbbell,bench|w|dbRow|s
db-row|Rowing haltère à un bras|One-arm dumbbell row|. pause dead tempo sup half1 neutral|
kroc-row|Rowing Kroc, haltère lourd avec élan contrôlé|Kroc row||s=biceps,rearDelts,forearms,traps
kb-row|Rowing kettlebell à un bras|One-arm kettlebell row|. pause dead sup|e=kettlebell,bench a=dbRow+kb
db-row-split|Rowing haltère à un bras en fente|Split-stance one-arm dumbbell row|. pause|s=biceps,rearDelts,lowerBack e=dumbbell a=splitRow
kb-gorilla-row|Rowing gorille aux kettlebells|Kettlebell gorilla row||both s=biceps,rearDelts,lowerBack e=kettlebell a=gorillaRow
renegade-row|Rowing en position de pompe|Renegade row|db kb2|both h=renegade p=upperBack,abs s=lats,biceps,obliques,triceps e= a=renegade
push-up-row|Pompes avec rowing aux haltères|Push-up to renegade row||both h=renegade p=chest,upperBack s=triceps,lats,abs e=dumbbell a=renegade
@supportedRow|compound|upperBack|lats,biceps,rearDelts|dumbbell,bench|w|supportedRow
chest-supported-row|Rowing buste appuyé|Chest-supported row|. one neutral alt sup wide pause tempo|
chest-supported-row|Rowing buste appuyé|Chest-supported row|bb ez kb2 cable bb+sup ez+sup kb2+one cable+one swiss|e=bench
seal-row|Rowing à plat ventre sur banc haut|Seal row|bb db kb2 bb+wide bb+sup db+neutral db+one|e=bench a=sealRow
@seatedRow|compound|upperBack,lats|biceps,rearDelts|cable|w|seatedRow
seated-cable-row|Tirage horizontal assis|Seated cable row|. one wide sup pause close neutral tempo half1 one+pause|
seated-cable-row-rope|Tirage horizontal assis à la corde|Seated rope row|. pause|
cable-row-standing|Tirage horizontal debout à la poulie|Standing cable row|. one split sup wide one+split|s=biceps,rearDelts,abs a=standRow
cable-row-kneeling|Tirage horizontal en chevalier servant à la poulie|Half-kneeling single-arm cable row||side s=biceps,rearDelts,abs,obliques a=halfRow
cable-high-row|Tirage haut à la poulie|High cable row|. one tall half pause sup|a=highRow
machine-row|Tirage horizontal à la machine|Machine row|. one wide close neutral sup pause tempo alt half1|e=machine a=machineRow
machine-row-supported|Rowing convergent à disques, buste appuyé|Plate-loaded chest-supported row|. one wide neutral pause alt sup|e=machine a=machineRow
machine-high-row|Tirage haut convergent à disques|Plate-loaded high row|. one alt pause sup tempo|p=lats,upperBack e=machine a=machineHighRow
band-row-stand|Tirage horizontal debout à l’élastique|Standing band row|. one split one+split tall pause sup|e=band m=r s=biceps,rearDelts,abs a=standRow+midBand g=band-row
band-row|Tirage horizontal à l’élastique|Band row|. one sup wide pause alt|e=band m=r a=bandRow

@curl|isolation|biceps|forearms|dumbbell|w|curl+db
curl-db|Curl aux haltères|Dumbbell curl|. one alt seat tempo pause half1 alt+seat bot top tall split|
curl-barbell|Curl à la barre|Barbell curl|. close wide pause tempo half1 bot top|e=barbell a=curl+bar
curl-barbell-wall|Curl strict à la barre, dos au mur|Strict barbell curl|. pause|e=barbell a=curlWall
curl-drag|Curl drag, barre contre le buste|Barbell drag curl|. ez pause|e=barbell a=curlDrag
curl-ez|Curl à la barre EZ|EZ-bar curl|. close wide pause tempo half1|e=ezBar a=curl+ez
curl-cable|Curl à la poulie|Cable curl|. one pause tempo half1 wide close one+pause tall|e=cable a=curl+low
curl-cable-rope|Curl marteau à la corde|Rope hammer curl|. pause tempo|p=biceps,forearms s=- e=cable a=hammerCurl+low
curl-cable-lying|Curl allongé au sol à la poulie|Lying cable curl||e=cable a=curlLying
curl-cable-high|Curl double biceps à la poulie haute|High cable curl|. one pause|s=- e=cable a=curlHigh
curl-bayesian|Curl à la poulie derrière le corps|Bayesian cable curl|. pause tempo|side e=cable a=curlBayesian
curl-band|Curl à l’élastique|Band curl|. one pause alt seat split|e=band m=r a=curl+underBand
curl-band-hammer|Curl marteau à l’élastique|Band hammer curl|. one|p=biceps,forearms s=- e=band m=r a=hammerCurl+underBand
curl-kb|Curl aux kettlebells|Kettlebell curl|. one alt pause|e=kettlebell a=curl+kb
curl-plate|Curl au disque|Plate curl||e=plate a=curl+plate
curl-sandbag|Curl au sandbag|Sandbag curl||e=sandbag a=curl+sand
curl-waiter|Curl à un haltère tenu à deux mains|Waiter curl||s=-
curl-zottman|Curl Zottman|Zottman curl|. seat|p=biceps,forearms s=-
curl-hammer|Curl marteau|Hammer curl|. one alt seat pause tempo half1 alt+seat one+seat|p=biceps,forearms s=- a=hammerCurl
curl-hammer-cross|Curl marteau croisé devant le buste|Cross-body hammer curl||side p=biceps,forearms s=- a=hammerCurl+one
curl-hammer-kb|Curl marteau aux kettlebells|Kettlebell hammer curl||p=biceps,forearms s=- e=kettlebell a=hammerCurl+kb
curl-incline|Curl incliné aux haltères|Incline dumbbell curl|. one alt pause tempo half1|e=dumbbell,bench a=inclineCurl
curl-incline-hammer|Curl marteau incliné aux haltères|Incline hammer curl|. alt one|p=biceps,forearms s=- e=dumbbell,bench a=inclineCurl
curl-incline-cable|Curl incliné à la poulie|Incline cable curl|. one|e=cable,bench a=inclineCurl+lowRear
curl-concentration|Curl concentré|Concentration curl|. cable pause tempo kb|side s=- a=concentrationCurl
curl-reverse|Curl inversé|Reverse curl||p=forearms s=biceps e=barbell/ezBar a=curl+bar
curl-reverse|Curl inversé|Reverse curl|db cable band db+alt cable+one db+seat kb|p=forearms s=biceps e= a=curl
bodyweight-curl|Curl au poids du corps|Bodyweight curl|ring trx|s=forearms,abs e= m=r a=ringCurl
@preacher|isolation|biceps|forearms|ezBar/dumbbell,bench|w|preacherCurl
curl-preacher|Curl au pupitre|Preacher curl|. pause tempo half1 close wide|
curl-preacher-bb|Curl au pupitre à la barre|Barbell preacher curl|. close wide pause|e=barbell,bench a=preacherCurl+bar
curl-preacher-one|Curl au pupitre à un bras à l’haltère|Single-arm dumbbell preacher curl|. pause tempo|side e=dumbbell,bench a=preacherCurl+db
curl-preacher-hammer|Curl marteau au pupitre|Hammer preacher curl||side p=biceps,forearms s=- e=dumbbell,bench a=preacherCurl+db
curl-preacher-reverse|Curl inversé au pupitre à la barre EZ|Reverse EZ-bar preacher curl||p=forearms s=biceps e=ezBar,bench
curl-preacher-cable|Curl au pupitre à la poulie|Cable preacher curl|. one pause|e=cable,bench a=preacherCurl+low
curl-machine|Curl à la machine|Machine curl|. one pause tempo half1 alt|s=- e=machine a=preacherCurl+none
curl-spider|Curl araignée|Spider curl|. one alt pause|s=- e=dumbbell,bench a=spiderCurl
curl-spider|Curl araignée|Spider curl|bb ez|s=- e=bench a=spiderCurl
curl-spider-hammer|Curl araignée marteau|Hammer spider curl||p=biceps,forearms s=- e=dumbbell,bench a=spiderCurl
@wrist|isolation|forearms||dumbbell/barbell|w|wristCurl
wrist-curl|Flexion des poignets|Wrist curl|
wrist-curl-behind|Flexion des poignets barre dans le dos|Behind-the-back wrist curl||e=barbell a=wristBehind
wrist-curl-cable|Flexion des poignets à la poulie|Cable wrist curl||e=cable a=wristCurl+low
wrist-extension|Extension des poignets|Wrist extension|
wrist-extension-cable|Extension des poignets à la poulie|Cable wrist extension||e=cable a=wristCurl+low
wrist-extension-band|Extension des poignets à l’élastique|Band wrist extension||e=band m=r a=wristCurl+underBand
wrist-radial|Inclinaison du poignet côté pouce à l’haltère|Dumbbell radial deviation||side e=dumbbell a=wristStand
wrist-ulnar|Inclinaison du poignet côté petit doigt à l’haltère|Dumbbell ulnar deviation||side e=dumbbell a=wristStand
wrist-pronation|Rotation du poignet à l’haltère|Dumbbell pronation and supination||side s=biceps e=dumbbell
wrist-roller|Enrouleur de poignet|Wrist roller||s=frontDelts e=other a=wristRoller
finger-curl|Flexion des doigts à la barre|Barbell finger curl||e=barbell a=wristBehind
@grip|hold|forearms|traps|dumbbell|t|gripHold
grip-hold-db|Maintien lourd aux haltères|Dumbbell hold|
grip-hold-bar|Maintien lourd à la barre|Barbell hold||e=barbell a=gripHold+bar
plate-pinch|Pince de disques|Plate pinch||s=- e=plate a=gripHold+plate
hand-gripper|Pince à main|Hand gripper||h=gripper t=isolation side s=- e=other m=r a=gripper
finger-extension|Ouverture des doigts à l’élastique|Band finger extension||h=gripper t=isolation side s=- e=band m=r a=gripper

@pushdown|isolation|triceps||cable|w|pushdown
triceps-pushdown|Extension triceps à la poulie|Triceps pushdown|. one pause tempo half1 wide close|
triceps-pushdown-v|Extension triceps barre en V|V-bar pushdown|. pause tempo|
triceps-pushdown-reverse|Extension triceps à la poulie prise supination|Reverse-grip pushdown|. one pause|s=forearms
triceps-pushdown-rope|Extension triceps à la corde|Rope pushdown|. pause tempo half1 one tall|
triceps-pushdown-band|Extension triceps à l’élastique|Band pushdown|. one pause tall pulse|e=band m=r a=pushdown+highBand
triceps-cross-cable|Extension triceps aux poulies croisées|Cross-cable triceps extension||a=tricepsCross
machine-triceps|Extension triceps à la machine|Machine triceps extension|. one pause tempo|e=machine a=machineTriceps
@overheadTriceps|isolation|triceps||dumbbell|w|overheadTriceps
overhead-triceps-db|Extension triceps au-dessus de la tête|Overhead triceps extension|. one seat pause tempo half one+seat tall alt|
overhead-triceps-cable|Extension triceps poulie au-dessus de la tête|Overhead cable extension|. one pause tempo half tall split|e=cable a=overheadCable
overhead-triceps|Extension triceps nuque|Overhead triceps extension|ez bb kb plate band ez+seat bb+seat kb+one kb+seat band+one band+seat plate+seat cable+rope ez+pause|e=
@skullCrusher|isolation|triceps||ezBar/barbell,bench|w|skullCrusher
skull-crusher|Barre au front|Skull crusher|. pause tempo half1 close|
skull-crusher-incline|Extension triceps inclinée à la barre EZ|Incline EZ-bar skull crusher||e=ezBar,bench a=skullIncline
skull-crusher-decline|Extension triceps déclinée à la barre EZ|Decline EZ-bar skull crusher||e=ezBar,bench a=skullDecline
db-skull-crusher|Extension couchée aux haltères|Dumbbell skull crusher|. one alt pause tempo neutral|e=dumbbell,bench a=skullCrusher+db
db-skull-crusher-incline|Extension triceps inclinée aux haltères|Incline dumbbell skull crusher|. one|e=dumbbell,bench a=skullIncline+db
skull-crusher-floor|Extension triceps couchée au sol|Floor skull crusher|ez db bb kb db+one db+alt ez+pause|e= a=skullFloor
kb-skull-crusher|Extension triceps couchée au kettlebell|Kettlebell skull crusher||e=kettlebell,bench a=skullCrusher+kb
cable-skull-crusher|Extension triceps couchée à la poulie|Cable skull crusher|. one rope|e=cable,bench a=skullCrusher+lowRear
db-rolling-extension|Extension triceps roulée au sol aux haltères|Dumbbell rolling triceps extension||e=dumbbell a=skullFloor+db
tate-press|Développé Tate aux haltères|Tate press||s=chest e=dumbbell,bench a=tatePress
jm-press|JM press à la barre|Barbell JM press||s=chest,frontDelts e=barbell,bench a=jmPress
bodyweight-skull-crusher|Extension triceps au poids du corps à la barre|Bodyweight skull crusher||s=abs e=barbell/smith/pullupBar,bodyweight m=r a=bodySkull
bodyweight-skull-crusher|Extension triceps au poids du corps|Bodyweight triceps extension|ring trx|s=abs e= m=r a=ringSkull
@kickback|isolation|triceps||dumbbell|w|kickback|s
triceps-kickback|Kickback triceps|Triceps kickback|. cable band pause tempo cable+pause kb|
triceps-kickback-two|Kickback triceps à deux bras aux haltères|Two-arm dumbbell kickback|. pause|both

@neck|isolation|neck||bodyweight|r|neckFlex
neck-flexion|Flexion du cou allongé sur le dos|Lying neck flexion|. w
neck-extension|Extension du cou allongé sur le ventre|Lying neck extension|. w|s=traps a=neckExt
neck-extension-harness|Extension du cou au harnais|Neck harness extension||s=traps e=plate,other m=w a=neckHarness
neck-lateral|Flexion latérale du cou allongé|Side-lying neck flexion||side s=traps a=neckSide
neck-machine|Flexion et extension du cou à la machine|Four-way neck machine||s=traps e=machine m=w a=neckHarness+none
neck-isometric|Résistance du cou contre les mains|Isometric neck press||t=hold m=t s=traps a=neckIso h=isoPush
`
