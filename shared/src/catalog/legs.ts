// Squats, lunges, hinges, glutes, hamstrings and calves. See build.ts for how to read the table.
export default `
@squat|compound|quads,glutes|hamstrings,lowerBack,adductors|barbell|w|backSquat
squat|Squat à la barre|Back squat|. pause bands chains nst wst tempo half1 bot top wst+pause speed|
squat-low-bar|Squat barre basse|Low-bar back squat|. pause tempo wst|p=glutes,quads a=lowBarSquat
squat-pin|Squat départ sur sécurités|Pin squat||a=backSquat+pause
squat-safety-bar|Squat à la barre de sécurité|Safety-bar squat|. pause wst nst|s=hamstrings,upperBack,adductors
squat-cyclist|Squat talons surélevés, pieds serrés, à la barre|Barbell cyclist squat||p=quads s=glutes e=barbell,plate a=backSquat+heels
squat-jump-bb|Squat sauté à la barre|Barbell jump squat||t=power s=calves,hamstrings a=jumpSquatBar
box-squat|Squat sur boîte|Box squat|. wst nst pause bands chains|s=hamstrings,lowerBack e=barbell,bench a=boxSquat
smith-squat|Squat à la Smith|Smith squat|. nst wst pause heels|s=hamstrings e=smith a=backSquat+smith
smith-front-squat|Squat avant à la Smith|Smith machine front squat||p=quads s=glutes,abs e=smith a=frontSquat+smith
front-squat|Squat avant|Front squat|. pause heels tempo half1 bands chains nst wst|h=frontSquat p=quads s=glutes,abs,upperBack a=frontSquat
front-box-squat|Squat avant sur boîte|Front box squat||h=frontSquat p=quads s=glutes,abs,upperBack e=barbell,bench a=frontBoxSquat
zercher-squat|Squat Zercher|Zercher squat|. pause wst tempo|h=zercher s=abs,upperBack,biceps a=zercherSquat
zercher-squat-sandbag|Squat Zercher au sandbag|Sandbag Zercher squat||h=zercher s=abs,upperBack,biceps e=sandbag a=zercherSquat+sand
overhead-squat|Squat bras tendus au-dessus de la tête|Overhead squat|. db+one kb+one|h=overheadSquat p=quads,frontDelts s=glutes,upperBack,abs e=barbell a=overheadSquat
hack-squat-bb|Hack squat, barre derrière les jambes|Barbell hack squat|. heels pause|h=hackBar p=quads s=glutes,forearms,traps a=hackSquatBar
landmine-squat|Squat à la landmine|Landmine squat|. wst pause heels|h=goblet s=abs,adductors e=landmine,barbell a=landmineSquat
@goblet|compound|quads,glutes|abs,adductors|dumbbell/kettlebell|w|gobletSquat
goblet-squat|Squat gobelet|Goblet squat|. pause heels tempo half1 nst wst pulse|
goblet-box-squat|Squat gobelet sur banc|Goblet box squat|. pause|e=dumbbell/kettlebell,bench a=gobletBoxSquat
sumo-squat|Squat sumo|Sumo squat|. pause pulse half1 tempo|p=adductors,glutes,quads s=- a=sumoSquat
db-squat|Squat haltères le long du corps|Dumbbell squat|. heels pause tempo wst nst half1|h=squatDb s=hamstrings e=dumbbell a=suitcaseSquat
db-front-squat|Squat avant haltères sur les épaules|Dumbbell front squat|. pause heels|h=rackSquat s=abs,upperBack e=dumbbell a=rackSquat
kb-front-squat|Squat avant à deux kettlebells|Double-kettlebell front squat|. pause heels tempo|h=rackSquat s=abs,upperBack e=kettlebell a=rackSquat+kb
kb-rack-squat-one|Squat, kettlebell sur une épaule|Single-kettlebell rack squat|. pause|h=rackSquat side s=abs,obliques e=kettlebell a=rackSquat+kb
sandbag-squat|Squat, sandbag serré contre la poitrine|Sandbag bear-hug squat|. pause|s=abs,upperBack e=sandbag a=bearSquat
plate-squat|Squat bras tendus avec disque|Plate counterbalance squat||e=plate a=plateSquat
belt-squat|Squat à la ceinture|Belt squat|. nst wst pause tempo heels|h=beltSquat s=adductors e=machine a=beltSquat
db-jump-squat|Squat sauté aux haltères|Dumbbell jump squat||h=jumpSquat t=power s=calves e=dumbbell a=jumpSquatDb
@airSquat|compound|quads,glutes|hamstrings|bodyweight|r|airSquat
bodyweight-squat|Squat au poids du corps|Bodyweight squat|. pause tempo half1 pulse nst wst heels|
prisoner-squat|Squat mains derrière la tête|Prisoner squat||s=hamstrings,upperBack a=prisonerSquat
bodyweight-sumo-squat|Squat sumo au poids du corps|Bodyweight sumo squat|. pause pulse|p=adductors,glutes,quads s=- a=sumoSquat+none
bodyweight-box-squat|Squat sur chaise|Chair squat||e=bodyweight,bench a=boxAirSquat
wall-ball-squat|Squat dos contre swiss ball au mur|Stability-ball wall squat||e=bodyweight,ball a=wallBallSquat
trx-squat|Squat en se tenant aux sangles|Suspension squat|. pause heels|e=straps a=trxSquat
band-squat|Squat à l’élastique|Band squat|. pause wst|e=band a=bandSquat
mini-band-squat|Squat avec mini-élastique aux genoux|Mini-band squat|. pause pulse|s=hamstrings,abductors e=band a=airSquat+kneeBand
band-front-squat|Squat avant à l’élastique|Band front squat||p=quads s=glutes,abs e=band a=bandFrontSquat
@jumpSquat|power|quads,glutes|calves|bodyweight|r|jumpSquat
jump-squat|Squat sauté|Jump squat|. pause w mini wst|
@singleSquat|compound|quads,glutes|abs|bodyweight|r|pistol|s
pistol-squat|Squat sur une jambe|Pistol squat|. w pause neg|
pistol-squat-assisted|Squat sur une jambe en se tenant|Assisted pistol squat||e=bodyweight,straps/rings/other a=pistolAssist
pistol-squat-box|Squat sur une jambe jusqu’au banc|Box pistol squat|. w|e=bodyweight,bench a=pistolBox
pistol-squat-heel|Squat sur une jambe talon surélevé|Heel-elevated pistol squat||e=bodyweight,plate a=pistol+heels
pistol-squat-elevated|Squat sur une jambe au bord d’une marche|Elevated single-leg squat||e=bodyweight,bench a=pistolStep
shrimp-squat|Squat crevette|Shrimp squat|. w pause|s=hamstrings a=shrimp
shrimp-squat-assisted|Squat crevette en se tenant|Assisted shrimp squat||s=hamstrings e=bodyweight,other a=shrimp
dragon-squat|Dragon squat|Dragon squat||s=adductors,abs a=dragonSquat
skater-squat|Squat patineur|Skater squat|. db w pause|s=hamstrings,abs a=shrimp
@cossack|compound|adductors,quads,glutes|abductors|bodyweight|r|cossack|s
cossack-squat|Squat cosaque|Cossack squat|. pause|
cossack-squat-weighted|Squat cosaque avec charge|Weighted cossack squat||e=dumbbell/kettlebell m=w a=cossack+kb
@sissy|isolation|quads|hipFlexors,abs|bodyweight|r|sissy
sissy-squat|Squat sissy|Sissy squat|. w
sissy-squat-assisted|Squat sissy en se tenant|Assisted sissy squat||a=sissyHold
reverse-nordic|Nordic inversé pour quadriceps|Reverse Nordic curl|. w|s=hipFlexors,abs a=reverseNordic h=reverseNordic
spanish-squat|Squat espagnol à l’élastique|Spanish squat||h=spanish s=glutes e=band a=spanishSquat
@wallSit|hold|quads|glutes|bodyweight|t|wallSit
wall-sit|Chaise contre le mur|Wall sit|. leg
wall-sit-weighted|Chaise contre le mur avec charge|Weighted wall sit||e=plate/dumbbell a=wallSit+plate
squat-hold|Maintien en squat cuisses à l’horizontale|Squat hold||s=glutes,abs a=squatHold h=squatIso
horse-stance|Position du cavalier tenue|Horse stance hold||p=adductors,quads s=glutes a=horseStance h=squatIso
@hackMachine|compound|quads|glutes|machine|w|hackSquat
hack-squat|Hack squat|Hack squat|. nst uni wst pause tempo half1 hi lo|
hack-squat-reverse|Hack squat inversé, face au dossier|Reverse hack squat|. nst wst pause|p=glutes,quads s=hamstrings a=hackSquatRev
pendulum-squat|Pendulum squat|Pendulum squat|. nst wst pause tempo uni|a=hackSquat
v-squat|Squat guidé en V|V-squat machine|. nst wst pause uni|p=quads,glutes s=adductors a=hackSquat
@legPress|compound|quads,glutes|hamstrings,adductors|machine|w|legPress
leg-press|Presse à cuisses|Leg press|. uni hi lo wst nst pause tempo half1 bot top|
leg-press-horizontal|Presse horizontale|Horizontal leg press|. uni hi lo wst nst pause|a=legPressH
leg-press-vertical|Presse verticale|Vertical leg press|. uni wst nst|a=legPressV
@legExtension|isolation|quads||machine|w|legExtension
leg-extension|Extension des jambes|Leg extension|. uni pause tempo half1 top bot|
leg-extension-cable|Extension de la jambe à la poulie|Cable leg extension|. pause|side e=cable a=legExtStand
leg-extension-band|Extension des jambes à l’élastique|Band leg extension||e=band,bench m=r a=legExtension+footBandLow
leg-extension-ankle|Extension des jambes assis avec lests aux chevilles|Ankle-weight leg extension||side e=other,bench a=legExtension+none
@legCurl|isolation|hamstrings|calves|machine|w|legCurl
leg-curl-lying|Leg curl allongé|Lying leg curl|. uni pause tempo half1 top bot|
leg-curl-seated|Leg curl assis|Seated leg curl|. uni pause tempo half1 top bot|a=seatedLegCurl
leg-curl-standing|Leg curl debout à la machine|Standing leg curl|. pause tempo|side a=standingLegCurl
leg-curl-cable|Leg curl debout à la poulie|Standing cable leg curl|. pause|side e=cable a=standingLegCurl+footCable
leg-curl-db|Leg curl allongé avec haltère entre les pieds|Dumbbell leg curl||e=dumbbell,bench a=legCurl+footDb
leg-curl-band|Leg curl à l’élastique|Band leg curl|. uni|s=- e=band m=r a=legCurl+footBandLow
@bridgeCurl|compound|hamstrings|glutes,calves|ball,bodyweight|r|ballLegCurl
leg-curl-ball|Leg curl au sol sur swiss ball|Stability-ball leg curl|. uni pause neg|
leg-curl-slider|Leg curl au sol sur patins|Slider leg curl|. uni neg pause|e=other,bodyweight a=sliderLegCurl
leg-curl-trx|Leg curl au sol aux sangles|Suspension leg curl|. uni neg pause|e=straps,bodyweight a=strapLegCurl
hamstring-walkout|Marche des talons en pont fessier|Hamstring walkout||e=bodyweight a=hamWalkout
@nordic|isolation|hamstrings|glutes|bodyweight|r|nordic
nordic-curl|Curl nordique|Nordic curl|. assist neg w pause tempo|
razor-curl|Curl nordique hanches fléchies|Razor curl||a=razorCurl
glute-ham-raise|Relevé de buste au banc GHD (glute-ham raise)|Glute-ham raise|. w neg assist pause|p=hamstrings,glutes s=lowerBack,calves e=machine m=r a=ghr

@lunge|compound|quads,glutes|hamstrings,adductors|bodyweight/dumbbell|w|lunge|s
lunge|Fentes avant|Forward lunge|
lunge|Fentes avant|Forward lunge|bb kb2 kb plate sand|e=
lunge-front-rack|Fentes avant, barre sur les clavicules|Front-rack lunge|. pause|s=hamstrings,abs,upperBack e=barbell a=lungeFront
lunge-goblet|Fentes avant en gobelet|Goblet lunge|. pause|e=dumbbell/kettlebell a=lungeGoblet
lunge-overhead|Fentes avant bras tendus en l’air|Overhead lunge|plate db kb bb|s=hamstrings,frontDelts,abs e= a=lungeOverhead
lunge-zercher|Fentes Zercher|Zercher lunge||s=hamstrings,abs,biceps e=barbell a=lungeZercher
lunge-reverse|Fentes arrière|Reverse lunge||p=glutes,quads s=hamstrings a=lungeReverse
lunge-reverse|Fentes arrière|Reverse lunge|bb kb2 smith cable trap kb plate sand ssb|p=glutes,quads s=hamstrings e= a=lungeReverse
lunge-reverse-deficit|Fentes arrière en déficit|Deficit reverse lunge|. pause|p=glutes,quads s=hamstrings,adductors e=bodyweight/dumbbell,plate a=lungeReverse+def
lunge-reverse-front-rack|Fentes arrière, barre sur les clavicules|Front-rack reverse lunge|. pause|s=hamstrings,abs,upperBack e=barbell a=lungeReverseFront
lunge-reverse-knee|Fentes arrière avec montée de genou|Reverse lunge to knee drive||p=glutes,quads s=hipFlexors,abs a=lungeKnee
lunge-reverse-trx|Fentes arrière, pied dans la sangle|Suspension reverse lunge||p=glutes,quads s=hamstrings e=straps m=r a=lungeReverse+none+farStrap
lunge-reverse-slider|Fentes arrière sur patin|Slider reverse lunge||p=glutes,quads s=hamstrings e=other,bodyweight m=r a=lungeReverse+none
lunge-walking|Fentes marchées|Walking lunge||a=lungeWalk
lunge-walking|Fentes marchées|Walking lunge|bb kb2 sand trap plate kb|e= a=lungeWalk
lunge-walking-overhead|Fentes marchées bras tendus en l’air|Overhead walking lunge||s=hamstrings,frontDelts,abs e=plate/dumbbell/kettlebell a=lungeWalkOver
lunge-lateral|Fentes latérales|Lateral lunge||h=lateralLunge p=adductors,glutes s=quads a=sideLunge
lunge-lateral|Fentes latérales|Lateral lunge|kb bb db1 kb2 plate sand|h=lateralLunge p=adductors,glutes s=quads e= a=sideLunge
lunge-lateral-slider|Fentes latérales sur patin|Slider lateral lunge||h=lateralLunge p=adductors,glutes s=quads e=other,bodyweight m=r a=sideLunge
lunge-curtsy|Fentes croisées derrière|Curtsy lunge|. kb bb smith mini|h=curtsy p=glutes,quads s=abductors,adductors a=curtsy
lunge-curtsy-deficit|Fentes croisées en déficit|Deficit curtsy lunge||h=curtsy p=glutes,quads s=abductors,adductors e=bodyweight/dumbbell,plate a=curtsy
lunge-pendulum|Fentes pendulaires, avant puis arrière|Pendulum lunge||a=lungePendulum
lunge-twist|Fentes avec rotation du buste|Lunge with twist||s=hamstrings,obliques e=ball/plate/bodyweight a=lungeGoblet+ball
lunge-jump|Fentes sautées|Jumping lunge|. db|h=lungeJump t=power both s=hamstrings,calves e=bodyweight m=r a=lungeJump
@splitSquat|compound|quads,glutes|hamstrings|bodyweight/dumbbell|w|splitSquat|s
split-squat|Squat fendu|Split squat|. pause tempo half1 pulse w|
split-squat|Squat fendu|Split squat|bb smith kb2 trap cable kb bb+pause smith+pause sand ssb plate|e=
split-squat-goblet|Squat fendu en gobelet|Goblet split squat|. pause|e=dumbbell/kettlebell a=splitGoblet
split-squat-front-elevated|Squat fendu pied avant surélevé|Front-foot-elevated split squat|. pause smith|e=bodyweight/dumbbell,plate a=splitFrontUp
split-squat-atg|Squat fendu, genou loin devant|Knees-over-toes split squat||s=hamstrings,hipFlexors a=splitAtg
split-squat-hold|Maintien en squat fendu|Split squat hold||t=hold e=bodyweight m=t a=splitHold
@bulgarian|compound|quads,glutes|hamstrings,adductors|dumbbell,bench|w|bulgarian|s
bulgarian-split-squat|Squat bulgare|Bulgarian split squat|. pause tempo half1 bot top|
bulgarian-split-squat|Squat bulgare|Bulgarian split squat|bw bb kb smith bb+pause smith+pause kb2 trap cable ssb plate|e=bench
bulgarian-split-squat-goblet|Squat bulgare en gobelet|Goblet Bulgarian split squat|. pause|e=dumbbell/kettlebell,bench a=bulgarianGoblet
bulgarian-split-squat-deficit|Squat bulgare en déficit|Deficit Bulgarian split squat||e=dumbbell,bench,plate a=bulgarian+def
bulgarian-split-squat-trx|Squat bulgare, pied dans la sangle|Suspension Bulgarian split squat||e=straps m=r a=bulgarian+none+farStrap
bulgarian-split-squat-jump|Squat bulgare sauté|Bulgarian split squat jump||t=power e=bench,bodyweight m=r a=bulgarian+none
@stepUp|compound|quads,glutes|hamstrings|bench,bodyweight/dumbbell|w|stepUp|s
step-up|Montées sur banc|Step-up|
step-up|Montées sur banc|Step-up|bb kb2 kb plate sand smith cable|e=bench
step-up-high|Montées sur banc haut|High step-up||p=glutes,quads a=stepUpHigh
step-up-lateral|Montées latérales sur banc|Lateral step-up|. db1 kb|s=abductors,adductors a=stepUpLateral
step-up-crossover|Montées croisées sur banc|Crossover step-up||p=glutes,quads s=abductors a=stepUpLateral
step-up-knee|Montées sur banc avec genou haut|Step-up with knee drive||s=hamstrings,hipFlexors a=stepUpKnee
step-up-explosive|Montées explosives sur banc|Explosive step-up||t=power s=hamstrings,calves e=bench,bodyweight m=r a=stepUpKnee
step-down|Descentes contrôlées d’une marche|Step-down|. w pause|s=abductors a=stepDown
petersen-step-up|Montées sur marche, talon levé|Petersen step-up||p=quads s=calves a=stepDown

@deadlift|compound|glutes,hamstrings,lowerBack|quads,traps,forearms,lats|barbell|w|deadlift
deadlift|Soulevé de terre|Deadlift|. pause def snatch bands chains tempo mixed speed pause+def|
rack-pull|Soulevé de terre partiel depuis les genoux|Rack pull|. snatch pause bands|p=lowerBack,glutes,traps s=hamstrings,forearms a=rackPull
block-pull|Soulevé de terre barre sur cales|Block pull||e=barbell,plate a=blockPull
stiff-leg-deadlift|Soulevé de terre jambes tendues|Stiff-leg deadlift|bb db kb2 trap smith bb+def db+def|p=hamstrings,lowerBack s=glutes,forearms e= a=stiffLeg
sumo-deadlift|Soulevé de terre sumo|Sumo deadlift|. def pause bands chains tempo speed|h=sumo p=glutes,adductors s=quads,hamstrings,lowerBack,traps a=sumoDeadlift
sumo-deadlift|Soulevé de terre sumo|Sumo deadlift|db1 kb|h=sumo p=glutes,adductors s=quads,hamstrings,lowerBack e= a=sumoDeadlift
trap-bar-deadlift|Soulevé de terre trap bar|Trap bar deadlift|. def pause bands chains tempo speed|p=glutes,quads s=hamstrings,lowerBack,traps e=trapBar a=trapDeadlift
trap-bar-jump|Saut à la trap bar|Trap bar jump||h=jumpSquat t=power p=glutes,quads s=hamstrings,calves e=trapBar a=jumpSquatDb+bar
db-deadlift|Soulevé de terre aux haltères|Dumbbell deadlift|. pause wst def|p=glutes,hamstrings s=quads,lowerBack,forearms e=dumbbell a=dbDeadlift
deadlift|Soulevé de terre|Deadlift|kb kb2 smith cable band sand axle kb+pause smith+pause|p=glutes,hamstrings s=quads,lowerBack,forearms e= a=dbDeadlift
suitcase-deadlift|Soulevé de terre valise|Suitcase deadlift|db1 kb bb|side p=glutes,hamstrings s=obliques,quads,forearms e= a=dbDeadlift
jefferson-deadlift|Soulevé de terre Jefferson, barre entre les jambes|Jefferson deadlift||p=glutes,quads s=adductors,hamstrings,obliques side a=sumoDeadlift
zercher-deadlift|Soulevé de terre Zercher|Zercher deadlift||s=quads,abs,biceps,upperBack a=zercherDeadlift
@rdl|compound|hamstrings,glutes|lowerBack,forearms|barbell|w|rdl
rdl|Soulevé de terre roumain|Romanian deadlift|. pause def snatch tempo half1 bands bot|
rdl|Soulevé de terre roumain|Romanian deadlift|smith cable kb2 trap kb sand cable+pause smith+pause plate ez|e= a=dbRdl
rdl-b-stance|Soulevé de terre roumain pieds décalés|B-stance Romanian deadlift|bb db1 kb kb2 trap smith cable|side s=lowerBack,abs e= a=stagRdl
db-rdl|Soulevé de terre roumain aux haltères|Dumbbell Romanian deadlift|. pause tempo half1 def|e=dumbbell a=dbRdl
band-rdl|Soulevé de terre roumain à l’élastique|Band Romanian deadlift|. pause|s=lowerBack e=band m=r a=dbRdl+underBand
single-leg-rdl|Soulevé de terre sur une jambe|Single-leg Romanian deadlift|. pause tempo|h=singleRdl side s=lowerBack,abs e=dumbbell/kettlebell a=singleRdl
single-leg-rdl|Soulevé de terre sur une jambe|Single-leg Romanian deadlift|bb cable bw smith kb2 band plate trap|h=singleRdl side s=lowerBack,abs e= a=singleRdl
single-leg-rdl-landmine|Soulevé de terre sur une jambe à la landmine|Landmine single-leg Romanian deadlift||h=singleRdl side s=lowerBack,abs e=landmine,barbell a=landmineSingle
jefferson-curl|Enroulé de colonne lesté (Jefferson curl)|Jefferson curl||h=jeffersonCurl t=mobility p=hamstrings,lowerBack s=upperBack e=barbell/dumbbell/kettlebell,bench a=jeffersonCurl
@goodMorning|compound|hamstrings,lowerBack|glutes|barbell|w|goodMorning
good-morning|Good morning|Good morning|. pause wst nst tempo|
good-morning-seated|Good morning assis|Seated good morning|. pause wst|p=lowerBack s=hamstrings,adductors e=barbell,bench a=goodMorningSeated
good-morning-safety|Good morning à la barre de sécurité|Safety-bar good morning||s=glutes,upperBack
good-morning-zercher|Good morning Zercher|Zercher good morning||s=glutes,upperBack,biceps a=goodMorningZ
good-morning-band|Good morning à l’élastique|Band good morning||e=band m=r a=goodMorning+neckBand
good-morning-bw|Good morning au poids du corps|Bodyweight good morning||e=bodyweight m=r a=goodMorningBw
@swing|power|glutes,hamstrings|lowerBack,abs,frontDelts|kettlebell|w|swing
kb-swing|Swing au kettlebell|Kettlebell swing|. one dead
kb-swing-hand|Swing au kettlebell en changeant de main|Hand-to-hand kettlebell swing||
kb-swing-american|Swing au kettlebell jusqu’au-dessus de la tête|American kettlebell swing||a=swingHigh
kb-swing-double|Swing à deux kettlebells|Double-kettlebell swing||
db-swing|Swing à l’haltère|Dumbbell swing||e=dumbbell a=swing+db
band-swing|Swing à l’élastique|Band swing||e=band m=r a=swing+lowRearBand
cable-pull-through|Tirage entre les jambes|Cable pull-through||h=pullThrough t=compound s=lowerBack e=cable a=pullThrough
band-pull-through|Tirage entre les jambes à l’élastique|Band pull-through||h=pullThrough t=compound s=lowerBack e=band m=r a=pullThrough+lowRearBand

@hipThrust|compound|glutes|hamstrings,quads|barbell,bench|w|hipThrust
hip-thrust|Hip thrust|Hip thrust|. pause bands tempo half1 top pulse wst nst chains mini|
db-hip-thrust|Hip thrust à l’haltère|Dumbbell hip thrust|. leg pause pulse|s=hamstrings e=dumbbell,bench a=hipThrust+hipDb
hip-thrust|Hip thrust|Hip thrust|bw bw+leg|s=hamstrings e=bench
hip-thrust-bb-leg|Hip thrust à la barre sur une jambe|Single-leg barbell hip thrust|. pause|side a=hipThrust+leg
hip-thrust-b-stance|Hip thrust pieds décalés|B-stance hip thrust|. pause db1|side
hip-thrust-smith|Hip thrust à la Smith|Smith machine hip thrust|. pause uni mini tempo|e=smith,bench
hip-thrust-machine|Hip thrust à la machine|Hip thrust machine|. uni pause tempo half1 mini|e=machine
hip-thrust-band|Hip thrust à l’élastique|Band hip thrust|. pause pulse|e=band,bench m=r a=hipThrust+hipBand
hip-thrust-feet|Hip thrust pieds surélevés|Feet-elevated hip thrust||p=glutes,hamstrings s=- e=bench,bodyweight m=r a=hipThrustFeet
kas-glute-bridge|Hip thrust en petite amplitude haute (Kas)|Kas glute bridge||s=hamstrings
@gluteBridge|isolation|glutes|hamstrings|bodyweight|r|gluteBridge
glute-bridge|Pont fessier|Glute bridge|. pause bb db1 band tempo pulse half1 kb smith plate bb+pause|
glute-bridge-mini|Pont fessier avec mini-élastique|Mini-band glute bridge|. pause pulse|s=hamstrings,abductors e=band a=gluteBridge+kneeBand
glute-bridge-single|Pont fessier sur une jambe|Single-leg glute bridge|. pause pulse db1 plate band|side s=hamstrings,abs a=gluteBridgeOne
glute-bridge-feet|Pont fessier pieds surélevés|Feet-elevated glute bridge|. leg pause leg+pause|p=glutes,hamstrings s=- e=bodyweight,bench a=gluteBridgeFeet
glute-bridge-march|Pont fessier avec montées de genou|Glute bridge march||s=hamstrings,abs,hipFlexors a=gluteBridgeMarch
glute-bridge-hold|Maintien en pont fessier|Glute bridge hold|. leg|t=hold m=t a=gluteBridgeHold
frog-pump|Pont fessier plantes de pieds jointes|Frog pump|. db1 bb mini kb pulse|s=adductors a=gluteBridge
@gluteKick|isolation|glutes|hamstrings|cable/band/bodyweight|w|gluteKick|s
glute-kickback|Kickback fessier|Glute kickback|. pause pulse|
glute-kickback-cable-standing|Kickback fessier debout à la poulie|Standing cable glute kickback|. pause tempo|e=cable a=kickStand
glute-kickback-machine|Kickback fessier à la machine|Glute kickback machine|. pause tempo|e=machine a=kickStand+none
glute-kickback-straight|Kickback fessier jambe tendue à quatre pattes|Straight-leg kickback||e=bodyweight m=r a=gluteKickStraight
fire-hydrant|Ouverture de hanche à quatre pattes|Fire hydrant|. mini pause pulse ankle|h=hydrant p=glutes,abductors s=- e=bodyweight m=r a=fireHydrant
standing-hip-extension-band|Extension de hanche debout à l’élastique|Standing band hip extension||e=band m=r a=kickStand+footBandLowR
@hipAbduction|isolation|abductors|glutes|machine|w|hipAbduction
hip-abduction|Abduction de hanche à la machine|Hip abduction|. pause tempo half1 pulse|
hip-abduction-lean|Abduction de hanche à la machine, buste penché|Leaning-forward hip abduction||p=glutes,abductors s=-
hip-abduction-seated-band|Abduction de hanche assis à l’élastique|Seated band hip abduction||e=band,bench m=r a=hipAbductionSeat+kneeBand
hip-abduction-cable|Abduction de hanche debout à la poulie|Standing cable hip abduction|. pause|side e=cable a=hipAbdStand+footCable
hip-abduction-standing-band|Abduction de hanche debout à l’élastique|Standing band hip abduction||side e=band m=r a=hipAbdStand+footBandSide
hip-adduction|Adduction de hanche à la machine|Hip adduction|. pause tempo half1 pulse|p=adductors s=- a=hipAdduction
hip-adduction-cable|Adduction de hanche debout à la poulie|Standing cable hip adduction|. pause|side p=adductors s=- e=cable a=hipAddStand+footCable
hip-adduction-squeeze|Serrage de ballon entre les genoux|Ball squeeze||t=hold p=adductors s=- e=ball m=t a=ballSqueeze
@sideWalk|isolation|abductors|glutes|band|r|sideWalk|s
band-side-walk|Pas latéraux à l’élastique|Band side walk||a=sideWalk+kneeBand
monster-walk|Marche du monstre à l’élastique|Monster walk||both a=monsterWalk
@sideLeg|isolation|abductors|glutes|bodyweight|r|sideLegRaise|s
side-leg-raise|Élévation latérale de jambe|Side-lying leg raise|. mini pause pulse ankle|
side-lying-adduction|Élévation de la jambe du dessous, allongé sur le côté|Side-lying hip adduction||p=adductors s=- a=sideAdduction
clamshell|Coquillage|Clamshell|. pause pulse|e=bodyweight/band a=clamshell
clamshell-reverse|Coquillage inversé, pied levé|Reverse clamshell||s=- a=clamshellRev
hip-hike|Élévation du bassin sur une jambe|Hip hike|. w pause|e=bodyweight,bench a=hipHike h=hipHike
hip-airplane|Rotation du bassin sur une jambe|Hip airplane||p=glutes,abductors s=hamstrings,abs a=hipAirplane h=airplane
copenhagen-plank|Gainage Copenhague|Copenhagen plank||h=copenhagen t=hold p=adductors s=obliques,abs e=bench,bodyweight m=t a=copenhagen
copenhagen-plank-short|Gainage Copenhague genou sur le banc|Short-lever Copenhagen plank||h=copenhagen t=hold p=adductors s=obliques,abs e=bench,bodyweight m=t a=copenhagenShort
@hipFlex|isolation|hipFlexors|abs|cable|w|hipFlexStand|s
hip-flexion-cable|Montée de genou debout à la poulie|Standing cable hip flexion||a=hipFlexStand+footCable
hip-flexion-band|Montée de genou debout à l’élastique|Standing band hip flexion||e=band m=r a=hipFlexStand+footBandLow
hip-flexion-kb|Montée de genou, kettlebell sur le pied|Kettlebell hip flexor raise||e=kettlebell a=hipFlexStand+footKb
hip-flexion-seated|Levée de jambe tendue assis au sol|Seated straight-leg raise||s=quads,abs e=bodyweight m=r a=seatedLegLift h=legLift
band-psoas-march|Marche allongé avec mini-élastique aux pieds|Lying banded march||both e=band m=r a=psoasMarch

@calf|isolation|calves||bodyweight/dumbbell|w|calfRaise
calf-raise|Mollets debout|Standing calf raise|. pause tempo pulse|
calf-raise|Mollets debout|Standing calf raise|bb smith|e=
calf-raise-step|Mollets debout au bord d’une marche|Calf raise on a step|. pause tempo neg|e=bodyweight/dumbbell,plate a=calfStep
calf-raise-machine|Mollets debout à la machine|Machine calf raise|. uni pause tempo half1 bot top|e=machine a=calfMachine
calf-raise-hack|Mollets au hack squat|Hack squat calf raise||e=machine a=calfMachine
calf-raise-single|Mollets sur une jambe|Single-leg calf raise||side a=calfOne
calf-raise-single-step|Mollets sur une jambe au bord d’une marche|Single-leg calf raise on a step|. pause neg tempo|side e=bodyweight/dumbbell,plate a=calfOneStep
calf-raise-donkey|Mollets buste penché|Donkey calf raise|. pause uni|e=machine a=calfDonkey
calf-raise-bent|Mollets debout genoux fléchis|Bent-knee calf raise||e=bodyweight m=r a=calfBent
calf-raise-hold|Maintien sur la pointe des pieds|Calf raise hold|. leg|t=hold e=bodyweight m=t a=calfHold
calf-raise-seated|Mollets assis|Seated calf raise|. uni pause tempo half1 bot|e=machine/dumbbell a=seatedCalf
calf-raise-seated-bb|Mollets assis, barre sur les genoux|Seated barbell calf raise||e=barbell,bench a=seatedCalf+kneeBar
calf-press|Mollets à la presse|Leg press calf raise|. uni pause tempo half1|e=machine a=calfPress
@tibialis|isolation|calves||bodyweight|r|tibialis
tibialis-raise|Relevés de pointes dos au mur|Wall tibialis raise|. pause leg tempo|
tibialis-raise-seated|Relevés de pointes assis avec charge|Weighted seated tibialis raise||e=dumbbell/kettlebell,bench m=w a=tibialisSeat
tibialis-raise-band|Relevés de pointes assis à l’élastique|Band tibialis raise||e=band a=tibialisBand

@backExtension|isolation|lowerBack|glutes,hamstrings|bench,bodyweight|w|backExtension
back-extension|Extension lombaire au banc|Back extension|. leg pause tempo|
back-extension-weighted|Extension lombaire au banc avec charge|Weighted back extension||e=bench,plate/dumbbell a=backExtension+plate
back-extension-glutes|Extension de hanches au banc, dos arrondi|Glute-focused back extension|. w pause|p=glutes,hamstrings s=lowerBack
back-extension-hold|Maintien en extension lombaire au banc|Back extension hold||t=hold m=t a=backExtHold
back-extension-ghd|Extension de hanches au GHD|GHD hip extension|. w pause|p=lowerBack,glutes,hamstrings s=- e=machine a=ghdExt
back-extension-machine|Extension lombaire à la machine|Machine back extension|. pause tempo|s=glutes e=machine a=backExtMachine
back-extension-ball|Extension lombaire sur swiss ball|Stability-ball back extension|. w pause|e=ball m=r a=ballBackExt
reverse-hyper|Extension de hanches inversée à la machine|Reverse hyperextension|. uni pause|h=reverseHyper p=glutes,lowerBack s=hamstrings e=machine a=reverseHyper
reverse-hyper-bench|Extension de hanches inversée sur banc|Bench reverse hyperextension||h=reverseHyper p=glutes,lowerBack s=hamstrings e=bench,bodyweight m=r a=reverseHyper
@superman|isolation|lowerBack|glutes,upperBack|bodyweight|r|superman
superman|Superman|Superman|. pause|
superman-alternating|Superman bras et jambe opposés|Alternating superman||a=supermanAlt
superman-hold|Superman tenu|Superman hold||t=hold m=t a=supermanHold
prone-swimmer|Nageur allongé sur le ventre|Prone swimmer||p=upperBack,rearDelts s=lowerBack,lats a=proneSwimmer
prone-back-extension|Relevé de buste allongé sur le ventre|Prone back extension||s=upperBack a=proneBackExt
`
