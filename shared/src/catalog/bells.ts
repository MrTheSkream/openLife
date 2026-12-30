// Kettlebells, clubs, maces, sandbags, sleds, strongman and landmine. See build.ts for how to read the table.
export default `
@swing|power|glutes,hamstrings|lowerBack,abs,frontDelts|kettlebell|w|swing
kb-swing-outside|Swing, kettlebells à l’extérieur des pieds|Outside double-kettlebell swing||a=swingOut g=kb-swing
kb-swing-staggered|Swing au kettlebell pieds décalés|Staggered-stance kettlebell swing|. one|a=swing+bst g=kb-swing
kb-swing-lateral|Swing latéral au kettlebell|Lateral kettlebell swing||side p=glutes,obliques s=hamstrings,abs,frontDelts a=swingSide g=kb-swing
kb-swing-walk|Swing au kettlebell en avançant|Walking kettlebell swing||a=swingWalk g=kb-swing
kb-swing-squat|Swing en squat, dos plus droit|Squat-style kettlebell swing||p=glutes,quads s=hamstrings,abs a=swingSquat g=kb-swing
kb-swing-goblet|Swing puis squat gobelet|Kettlebell swing to goblet squat||h=kbFlow p=glutes,hamstrings,quads s=abs,frontDelts a=swingGoblet g=kb-swing
kb-swing-tall|Swing au kettlebell à genoux|Tall-kneeling kettlebell swing||p=glutes s=abs,hamstrings,frontDelts a=swingKneel g=kb-swing
kb-swing-band|Swing au kettlebell avec élastique|Banded kettlebell swing||e=kettlebell,band g=kb-swing a=swing+handBand
kb-swing-american-one|Swing au-dessus de la tête à un bras|One-arm overhead kettlebell swing||side a=swingHigh+one g=kb-swing
kb-swing-hike|Passe arrière au kettlebell, départ de swing|Kettlebell hike pass||s=lats,abs a=swingHike g=kb-swing
kb-swing-heavy|Swing lourd, kettlebell à hauteur de taille|Heavy low kettlebell swing||a=swingLow g=kb-swing
db-swing-one|Swing à l’haltère à un bras|One-arm dumbbell swing||side e=dumbbell a=swing+db+one g=db-swing
plate-swing|Swing au disque|Plate swing||e=plate a=swing+plate
sandbag-swing|Swing au sandbag|Sandbag swing||e=sandbag a=swing+sand
landmine-swing|Swing à la landmine|Landmine swing||h=landmineRot e=landmine,barbell p=glutes,obliques s=hamstrings,abs a=landmineRot g=landmine-rotation
@clean|power|glutes,hamstrings|traps,quads,biceps,abs|kettlebell|w|kbClean
kb-clean-one|Épaulé au kettlebell à un bras|Single-arm kettlebell clean|. dead alt=kb-clean-hand pause|side
kb-clean-bottoms-up|Épaulé, kettlebell à l’envers|Bottoms-up kettlebell clean||side s=forearms,traps,abs a=kbCleanUp
kb-clean-squat|Épaulé au kettlebell réception en squat|Kettlebell squat clean||p=glutes,quads,hamstrings s=traps,abs a=kbCleanSquat
kb-clean-press-alt|Épaulé puis développé, un kettlebell après l’autre|Alternating kettlebell clean and press||p=glutes,frontDelts s=hamstrings,triceps,abs a=cleanPress+kb g=clean-and-press-kb-one
kb-clean-front-squat|Épaulé puis squat à deux kettlebells|Double-kettlebell clean and front squat||h=kbFlow p=glutes,quads,hamstrings s=abs,upperBack a=cleanFront+kb
kb-clean-front-squat-one|Épaulé puis squat à un kettlebell|Single-arm kettlebell clean and squat||h=kbFlow side p=glutes,quads,hamstrings s=abs,obliques a=cleanFront+kb+one g=kb-clean-front-squat
kb-clean-squat-press|Épaulé, squat et développé au kettlebell|Kettlebell clean, squat and press|. one|h=kbFlow p=glutes,quads,frontDelts s=hamstrings,triceps,abs a=cluster+kb
kb-gorilla-clean|Épaulé gorille aux kettlebells|Kettlebell gorilla clean||s=biceps,upperBack,quads a=gorillaClean
kb-long-cycle-one|Épaulé-jeté à un kettlebell|Single-kettlebell long cycle||h=kbFlow side p=glutes,frontDelts,triceps s=hamstrings,quads,abs a=cleanJerk+kb+one g=kb-long-cycle
kb-snatch-hang|Arraché au kettlebell en suspension|Hang kettlebell snatch||h=snatch side p=glutes,frontDelts s=hamstrings,traps a=kbSnatchHang g=kb-snatch
kb-snatch-half|Arraché au kettlebell, descente à l’épaule|Half snatch||h=snatch side p=glutes,frontDelts s=hamstrings,traps,triceps a=kbSnatchHang g=kb-snatch
kb-snatch-double|Arraché à deux kettlebells|Double-kettlebell snatch||h=snatch p=glutes,frontDelts s=hamstrings,traps,upperBack a=kbSnatchTwo g=kb-snatch
kb-snatch-alt|Arraché au kettlebell en changeant de main|Hand-to-hand kettlebell snatch||h=snatch p=glutes,frontDelts s=hamstrings,traps,forearms a=kbSnatchHang g=kb-snatch
kb-snatch-lunge|Arraché au kettlebell puis fente arrière|Kettlebell snatch to reverse lunge||h=kbFlow side p=glutes,frontDelts,quads s=hamstrings,abs a=kbSnatchLunge
kb-high-pull-dead|Tirage haut au kettlebell départ au sol|Dead-stop kettlebell high pull||h=swing side p=glutes,upperBack s=hamstrings,traps,sideDelts a=kbHighPull g=kb-high-pull
@getup|compound|abs,frontDelts|glutes,obliques|kettlebell|w|getup|s|turkish-get-up
get-up-bodyweight|Relevé turc sans charge|Bodyweight Turkish get-up||e=bodyweight m=r a=getup+none
get-up-bottoms-up|Relevé turc, kettlebell à l’envers|Bottoms-up get-up||s=glutes,obliques,forearms
get-up-barbell|Relevé turc à la barre|Barbell Turkish get-up||e=barbell a=getup+bar
get-up-sandbag|Relevé turc au sandbag sur l’épaule|Sandbag get-up||e=sandbag s=glutes,obliques,quads a=getupBag
get-up-squat|Relevé turc par le squat|Squat-style get-up||p=abs,quads s=frontDelts,glutes a=getupSquat
get-up-elbow|Relevé turc jusqu’au coude|Get-up to elbow||p=abs,obliques s=frontDelts a=getupElbow
get-up-lunge|Relevé turc, du genou à debout|Get-up from half-kneeling||p=glutes,quads s=frontDelts,abs a=getupLunge
arm-bar-bent|Rotation allongé bras plié au kettlebell|Bent-arm bar||h=armBar t=mobility p=chest,frontDelts s=upperBack,obliques a=armBarBent
@windmill|compound|obliques,frontDelts|hamstrings,glutes,abs|kettlebell|w|windmill|s|kb-windmill
kb-windmill-low|Moulin, kettlebell en bas|Low windmill||p=obliques,hamstrings s=glutes,abs a=windmillLow
kb-windmill-double|Moulin à deux kettlebells|Double-kettlebell windmill||a=windmillTwo
kb-windmill-half|Moulin en chevalier servant|Half-kneeling windmill||s=abs,glutes,hipFlexors a=windmillHalf
db-windmill|Moulin à l’haltère|Dumbbell windmill||e=dumbbell a=windmill+db+one
windmill-bodyweight|Moulin sans charge|Bodyweight windmill||t=mobility e=bodyweight m=r p=obliques,hamstrings s=glutes a=windmill+none
kb-side-press|Développé en se penchant sur le côté|Side press||p=frontDelts,obliques s=triceps,glutes a=sidePress
kb-bent-press|Bent press au kettlebell|Kettlebell bent press||p=obliques,frontDelts s=triceps,glutes,hamstrings a=bentPress
db-bent-press|Bent press à l’haltère|Dumbbell bent press||p=obliques,frontDelts s=triceps,glutes,hamstrings e=dumbbell a=bentPress+db+one g=kb-bent-press
@kbAround|compound|abs,forearms|obliques,frontDelts|kettlebell|w|kbAround
kb-figure-eight-clean|Huit entre les jambes puis épaulé|Figure eight to clean||p=abs,glutes s=biceps,forearms,hamstrings a=kbFigure8 g=kb-figure-eight
kb-figure-eight-hold|Huit entre les jambes avec arrêt devant|Figure eight to hold||p=abs,glutes s=forearms,obliques a=kbFigure8 g=kb-figure-eight
kb-around-lunge|Passage du kettlebell sous la jambe en fente|Lunge pass-through||p=quads,glutes s=abs,forearms a=lungePass
kb-tactical-lunge|Fentes arrière avec passage du kettlebell|Tactical lunge||p=quads,glutes s=abs,forearms,hamstrings a=lungePass g=kb-around-lunge
kb-juggle-flip|Swing avec rotation du kettlebell en l’air|Kettlebell flip||h=swing t=power p=glutes,forearms s=hamstrings,abs,frontDelts a=swing g=kb-swing
kb-halo-kneel|Halo à genoux au kettlebell|Tall-kneeling kettlebell halo||h=halo p=frontDelts,sideDelts s=upperBack,abs a=halo+kneel g=halo-kb
kb-halo-half|Halo en chevalier servant au kettlebell|Half-kneeling kettlebell halo||h=halo p=frontDelts,sideDelts s=upperBack,abs a=halo+halfk g=halo-kb
kb-halo-squat|Halo puis squat gobelet|Halo to goblet squat||h=kbFlow p=quads,frontDelts s=glutes,abs,upperBack a=haloSquat g=halo-kb
kb-pull-over|Pull-over au sol au kettlebell|Kettlebell floor pullover||h=pullover t=isolation p=lats,chest s=triceps,abs a=pulloverFloor+kb
kb-tricep-crush|Extension nuque au kettlebell à deux mains, à genoux|Tall-kneeling kettlebell triceps extension||h=overheadTriceps t=isolation p=triceps s=abs a=overheadTriceps+kb+kneel g=overhead-triceps-kb
kb-curl-crush|Curl au kettlebell tenu par la boule|Kettlebell crush curl||h=curl t=isolation p=biceps s=forearms a=curl+kb g=curl-kb
kb-goblet-curl|Curl en bas du squat gobelet|Goblet squat curl||h=goblet p=biceps,quads s=glutes,forearms,abs a=gobletCurl g=goblet-squat
kb-goblet-lateral-lunge|Fentes latérales en gobelet|Goblet lateral lunge||h=lateralLunge p=adductors,glutes s=quads side a=sideLunge+kb g=lunge-lateral
kb-goblet-hold-squat|Squat gobelet tenu en bas|Goblet squat hold||h=squatIso t=hold m=t p=quads,glutes s=abs,adductors a=gobletHold g=goblet-squat
kb-deck-squat|Roulade arrière puis squat au kettlebell|Kettlebell deck squat||h=deckSquat t=power p=quads,abs s=glutes a=deckSquat
deck-squat|Roulade arrière puis squat|Deck squat||h=deckSquat t=power e=bodyweight m=r p=quads,abs s=glutes a=deckSquat+none
kb-sots-press|Développé Sots au kettlebell|Kettlebell Sots press||h=ohp side p=frontDelts s=triceps,quads,abs a=sotsPress+kb+one g=sots-press
kb-overhead-squat-two|Squat bras tendus à deux kettlebells|Double-kettlebell overhead squat||h=overheadSquat p=quads,frontDelts s=glutes,upperBack,abs a=overheadSquat+kb g=overhead-squat
kb-see-saw|Développé en balancier aux kettlebells|Kettlebell see-saw press||h=ohp p=frontDelts s=triceps,sideDelts,abs,obliques a=dbShoulder+kb+alt g=kb-press-double
kb-waiter-press|Développé kettlebell, paume sous la boule|Waiter’s press||h=ohp side p=frontDelts s=triceps,forearms,abs a=kbBottomsUp g=kb-press
kb-push-press-alt|Développé avec élan aux kettlebells en alternance|Alternating kettlebell push press||h=pushPress p=frontDelts s=triceps,quads,glutes a=pushPress+kb+alt g=push-press-kb2
kb-windmill-press|Moulin puis développé au kettlebell|Kettlebell windmill to press||h=windmill p=obliques,frontDelts s=triceps,glutes,hamstrings a=windmill g=kb-windmill
kb-deadlift-suitcase-two|Soulevé de terre, kettlebells de chaque côté|Double-kettlebell suitcase deadlift||h=deadlift p=glutes,hamstrings s=quads,lowerBack,forearms a=dbDeadlift+kb g=deadlift-kb
kb-deadlift-one-leg-switch|Soulevé de terre une jambe en changeant de main|Single-leg deadlift with hand switch||h=singleRdl side p=hamstrings,glutes s=abs,obliques,lowerBack a=singleRdl+kb+one g=single-leg-rdl
kb-row-double|Rowing buste penché à deux kettlebells, coudes serrés|Double-kettlebell close row|. pause tempo|h=barbellRow t=compound p=lats,upperBack s=biceps,rearDelts,lowerBack a=barbellRow+kb g=bent-row-kb2
kb-renegade-push-up|Pompes sur kettlebells avec rowing|Kettlebell push-up to row||h=renegade p=chest,upperBack s=triceps,lats,abs a=renegade+kb g=push-up-row
kb-push-up-handles|Pompes sur poignées de kettlebells|Kettlebell-handle push-up||h=pushup m=r p=chest s=triceps,frontDelts,abs e=kettlebell,bodyweight a=ringPushup+kb g=push-up
kb-floor-press-bridge|Développé au sol à un kettlebell, hanches levées|Single-arm kettlebell bridge press||h=floorPress side p=chest,triceps s=glutes,frontDelts,abs a=bridgePress+kb+one g=bridge-floor-press-bb
kb-sit-up|Relevé de buste, kettlebell sur la poitrine|Kettlebell sit-up||h=situp p=abs s=hipFlexors a=situpHold+kb g=sit-up
kb-russian-twist|Russian twist au kettlebell|Kettlebell Russian twist||h=twist p=obliques s=abs a=russianTwist+kb g=russian-twist
kb-pass-plank|Gainage bras tendus, kettlebell tiré sous le corps|Plank kettlebell pull-through||h=plankMove p=abs,obliques s=frontDelts,lats a=plankDrag
kb-calf-raise|Mollets debout, kettlebell en gobelet|Goblet calf raise|. pause|h=calf t=isolation p=calves s=- a=calfGoblet g=calf-raise
@mace|compound|frontDelts,upperBack|abs,obliques,forearms,triceps|club|w|mace360
mace-360|Rotation de mace autour de la tête|Mace 360|. alt
mace-10-2|Balancier de mace derrière la nuque|Mace 10-to-2|. half tall|a=mace102
mace-gravedigger|Mouvement de pelletage à la mace|Mace gravedigger||side p=obliques,glutes s=frontDelts,abs,forearms a=maceDig
mace-press|Développé à la mace tenue à l’horizontale|Mace press||h=ohp p=frontDelts s=triceps,abs,forearms a=macePress
mace-squat|Squat, mace devant la poitrine|Mace front squat||h=goblet p=quads,glutes s=abs,frontDelts a=maceSquat
mace-lunge|Fentes arrière, mace décalée|Offset mace reverse lunge||h=lunge side p=quads,glutes s=abs,obliques a=maceLunge
mace-row|Rowing à la mace, charge décalée|Offset mace row||h=barbellRow side p=upperBack,lats s=biceps,obliques,forearms a=maceRow
mace-barbarian-squat|Squat barbare à la mace|Barbarian squat||h=goblet p=quads,frontDelts s=glutes,upperBack,abs a=maceBarbarian
mace-spear|Coup de lance à la mace|Mace spear stab||side p=obliques,frontDelts s=abs,triceps a=maceSpear
mace-uppercut|Balancier montant à la mace|Mace uppercut||side p=obliques,glutes s=frontDelts,abs a=maceUpper
mace-hammer|Frappe de pneu à la mace|Mace tire slam||h=strong t=power side p=abs,obliques,lats s=frontDelts,triceps,glutes a=sledge
mace-halo|Halo à la mace, mains rapprochées|Mace halo||p=frontDelts,upperBack a=mace102 g=mace-10-2
mace-paddle|Coup de pagaie à la mace|Mace paddleboard||p=obliques,lats s=abs,frontDelts a=maceDig g=mace-gravedigger
mace-pendulum|Balancier de mace devant soi|Mace pendulum||p=forearms,abs s=obliques,frontDelts a=macePend
mace-around-lunge|Rotation de mace puis fente|Mace 360 to lunge||p=frontDelts,quads s=glutes,abs,upperBack a=mace360 g=mace-360
@clubs|compound|frontDelts,upperBack|forearms,abs,triceps|club|w|clubMill
club-mill|Moulinet à deux mains à la massue|Two-hand club mill|. half tall
club-mill-one|Moulinet à un bras à la massue|One-arm club mill||side p=frontDelts,upperBack s=forearms,abs a=clubMillOne g=club-mill
club-mill-reverse|Moulinet inversé à la massue|Reverse club mill||a=clubMill g=club-mill
club-shield-cast|Passage de massue derrière la tête et retour devant|Club shield cast|. one|p=frontDelts,triceps s=upperBack,forearms,abs a=clubCast
club-order|Massue tenue droite devant soi, coude au corps|Club order hold||h=clubHold t=hold m=t p=forearms s=abs,biceps a=clubOrder
club-front-press|Massue poussée devant soi à la verticale|Club front press||p=frontDelts,forearms s=triceps,abs a=clubPress
club-overhead-press|Développé à la massue|Club overhead press||h=ohp side p=frontDelts s=triceps,forearms,abs a=clubOver
club-swing|Balancier de massue entre les jambes|Club swing|. one|h=swing t=power p=glutes,hamstrings s=forearms,abs,frontDelts a=swing+club
club-swing-order|Balancier de massue arrêté à la verticale|Club swing to order||h=swing t=power p=glutes,forearms s=hamstrings,abs,frontDelts a=clubSwingOrder g=club-swing
club-side-swing|Balancier latéral à la massue|Club side swing||side p=obliques,forearms s=frontDelts,abs a=clubSide
club-inside-circle|Cercles intérieurs à la massue|Inside club circle||side p=frontDelts,forearms s=sideDelts,abs a=clubCircle
club-outside-circle|Cercles extérieurs à la massue|Outside club circle||side p=frontDelts,forearms s=sideDelts,abs a=clubCircle
club-double-circle|Cercles à deux petites massues|Double-club inward circles||p=frontDelts,sideDelts s=forearms,upperBack a=clubCircleTwo
club-heart|Moulinets croisés à deux petites massues|Indian club heart swing||p=frontDelts,sideDelts s=forearms,upperBack a=clubCircleTwo g=club-double-circle
club-wrist-cast|Bascule de la massue par le poignet|Club wrist cast||h=wrist t=isolation side p=forearms s=- a=clubWrist
club-squat|Squat, massue tenue à la verticale|Club order squat||h=goblet p=quads,glutes s=forearms,abs a=clubSquat
club-lunge-cast|Fente avec passage de massue derrière la tête|Lunge with club cast||h=lunge side p=quads,glutes s=frontDelts,abs a=clubLunge
club-gamma|Balancier de massue extérieur à l’épaule|Gamma cast||side p=frontDelts,upperBack s=forearms,obliques a=clubSide g=club-side-swing
club-pullover|Pull-over au sol à la massue|Club floor pullover||h=pullover t=isolation p=lats,chest s=triceps,forearms a=pulloverFloor+club
@strong|power|glutes,quads,lowerBack|hamstrings,upperBack,biceps,abs|sandbag|w|sandShoulder
sandbag-clean|Épaulé au sandbag, coudes sous le sac|Sandbag power clean|. alt pause|h=clean p=glutes,hamstrings s=traps,quads,biceps a=sandClean g=clean-sand
sandbag-clean-press|Épaulé puis développé au sandbag|Sandbag clean and press||h=clean p=glutes,frontDelts s=hamstrings,triceps,traps,quads a=sandCleanPress
sandbag-ground-overhead|Sandbag du sol au-dessus de la tête|Sandbag ground to overhead||p=glutes,frontDelts,lowerBack s=quads,triceps,traps a=sandCleanPress
sandbag-snatch|Arraché au sandbag|Sandbag snatch||h=snatch p=glutes,frontDelts s=hamstrings,traps a=snatch+sand
sandbag-rotational-clean|Épaulé en rotation au sandbag|Sandbag rotational clean||side p=glutes,obliques s=biceps,hamstrings,traps a=sandClean g=sandbag-clean
sandbag-shoulder-squat|Squat, sandbag sur une épaule|Shouldered sandbag squat||h=goblet t=compound side p=quads,glutes s=obliques,abs a=sandShoulderSquat
sandbag-shoulder-lunge|Fentes arrière, sandbag sur une épaule|Shouldered sandbag reverse lunge||h=lunge t=compound side p=quads,glutes s=obliques,abs a=sandShoulderLunge
sandbag-shoulder-getup|Se relever du sol, sandbag sur l’épaule|Shouldered sandbag get-up||h=getup t=compound side p=abs,glutes s=quads,obliques a=getupBag g=get-up-sandbag
sandbag-good-morning|Good morning au sandbag|Sandbag good morning||h=goodMorning t=compound p=hamstrings,lowerBack s=glutes a=goodMorningBag
sandbag-back-squat|Squat, sandbag sur le haut du dos|Sandbag back squat||h=squat t=compound p=quads,glutes s=hamstrings,abs a=sandBackSquat
sandbag-row|Rowing au sandbag, prise sur les côtés|Sandbag neutral row||h=barbellRow t=compound p=upperBack,lats s=biceps,lowerBack a=barbellRow+sand g=bent-row-sand
sandbag-floor-press|Développé au sol au sandbag|Sandbag floor press||h=floorPress t=compound p=chest,triceps s=frontDelts a=floorPress+sand
sandbag-rainbow|Arc de cercle au sandbag d’un côté à l’autre|Sandbag rainbow||p=obliques,frontDelts s=glutes,abs,quads a=sandRainbow
sandbag-halo|Halo au sandbag|Sandbag halo||h=halo t=compound p=frontDelts,sideDelts s=upperBack,abs a=halo+sand
sandbag-drag|Sandbag tiré sous le corps en planche|Plank sandbag drag||h=plankMove t=compound p=abs,obliques s=lats,frontDelts a=plankDrag+sand g=kb-pass-plank
sandbag-hip-thrust|Hip thrust au sandbag|Sandbag hip thrust||h=hipThrust t=compound p=glutes s=hamstrings,quads e=sandbag,bench a=hipThrustBag g=hip-thrust
sandbag-bridge|Pont fessier au sandbag|Sandbag glute bridge||h=gluteBridge t=isolation p=glutes s=hamstrings a=bridgeBag g=glute-bridge
sandbag-burpee-over|Burpees par-dessus le sandbag|Burpee over sandbag||h=burpee t=cardio m=r p=cardio s=chest,quads,abs g=burpee a=burpee+floorBag
sandbag-toss|Lancer de sandbag par-dessus la tête, en arrière|Sandbag backward toss||h=throw p=glutes,hamstrings s=lowerBack,frontDelts,traps a=scoopThrow+sand
sandbag-lateral-step|Pas latéraux, sandbag serré|Sandbag bear-hug lateral walk||h=carry t=compound side p=glutes,abductors s=abs,upperBack a=sandSide
sandbag-march|Montées de genou, sandbag serré|Sandbag bear-hug march||h=march t=compound p=abs,hipFlexors s=upperBack,glutes a=sandMarch
sandbag-clean-squat-press|Épaulé, squat et développé au sandbag|Sandbag clean, squat and press||h=complex p=quads,glutes,frontDelts s=hamstrings,triceps,traps a=cluster+sand
sandbag-push-up|Pompes, sandbag sur le dos|Sandbag-loaded push-up||h=pushup t=compound p=chest s=triceps,frontDelts,abs e=sandbag,bodyweight a=pushBag g=push-up-weighted
@strong|power|glutes,quads,lowerBack|hamstrings,upperBack,biceps,abs|other|w|stoneLoad
stone-lap|Pierre du sol aux genoux|Stone lap||a=stoneLap g=stone-load
stone-shoulder|Pierre du sol à l’épaule|Stone to shoulder||side a=stoneShoulder g=stone-load
stone-over-bar|Pierre par-dessus une barre|Stone over bar||a=stoneOver g=stone-load
stone-carry|Marche avec une pierre contre la poitrine|Husafell stone carry||h=carry t=compound p=abs,upperBack s=biceps,glutes,quads a=stoneCarry
stone-squat|Squat, pierre contre la poitrine|Stone bear-hug squat||h=goblet t=compound p=quads,glutes s=abs,upperBack a=stoneSquat
stone-press|Développé à la pierre|Stone press||h=ohp t=compound p=frontDelts s=triceps,upperBack,abs a=stonePress
keg-carry|Marche avec un fût|Keg carry||h=carry t=compound p=abs,upperBack s=biceps,glutes,quads a=kegCarry
keg-load|Fût posé sur une plateforme|Keg load||a=kegLoad
keg-toss|Lancer de fût par-dessus une barre|Keg toss||h=throw p=glutes,hamstrings s=lowerBack,frontDelts,traps a=kegToss
keg-press|Développé au fût|Keg press||h=ohp t=compound p=frontDelts s=triceps,abs a=kegPress
keg-clean|Fût du sol à la poitrine|Keg clean||a=kegClean
log-clean|Épaulé au log|Log clean||h=clean p=glutes,hamstrings,upperBack s=biceps,quads,traps a=logClean
log-clean-press|Épaulé puis développé au log|Log clean and press||h=clean p=glutes,frontDelts s=triceps,upperBack,quads a=logCleanPress g=log-press
log-push-press|Développé au log avec élan des jambes|Log push press||h=pushPress p=frontDelts s=triceps,quads,glutes a=logPush g=log-press
log-jerk|Jeté au log|Log jerk||h=jerk p=frontDelts,triceps s=quads,glutes,abs a=logJerk g=log-press
log-row|Rowing au log|Log row||h=barbellRow t=compound p=upperBack,lats s=biceps,lowerBack a=logRow
log-squat|Squat avant au log|Log front squat||h=frontSquat t=compound p=quads s=glutes,abs,upperBack a=logSquat
axle-clean|Épaulé à la barre épaisse|Axle clean||h=clean p=glutes,hamstrings,forearms s=traps,quads,biceps e=barbell a=cleanPress
axle-continental|Barre épaisse amenée à l’épaule en deux temps|Continental clean||h=clean p=glutes,upperBack s=biceps,quads,traps e=barbell a=continental
axle-press|Développé à la barre épaisse|Axle press||h=ohp t=compound p=frontDelts s=triceps,forearms,abs e=barbell a=ohp
circus-dumbbell|Développé du gros haltère de cirque|Circus dumbbell press||h=pushPress side p=frontDelts s=triceps,quads,obliques e=dumbbell a=circus
circus-dumbbell-clean|Épaulé-développé du gros haltère de cirque|Circus dumbbell clean and press||h=clean side p=frontDelts,glutes s=triceps,quads,obliques e=dumbbell a=circusClean g=circus-dumbbell
farmer-hold|Maintien des poignées du fermier|Farmer’s hold||h=grip t=hold m=t p=forearms s=traps,abs a=gripHold+bar
farmer-deadlift|Soulevé de terre aux poignées du fermier|Farmer’s handle deadlift||h=deadlift t=compound p=glutes,quads s=forearms,traps,hamstrings a=trapDeadlift
frame-carry|Marche dans un cadre lourd|Frame carry||h=carry t=compound p=forearms,traps s=glutes,quads,abs a=farmer+bar
frame-deadlift|Soulevé de terre dans un cadre|Frame deadlift||h=deadlift t=compound p=glutes,quads s=traps,forearms,lowerBack a=trapDeadlift
car-deadlift|Soulevé de voiture avec poignées latérales|Car deadlift simulator||h=deadlift t=compound p=glutes,quads s=traps,lowerBack,forearms a=trapDeadlift
silver-dollar-deadlift|Soulevé de terre partiel, charges surélevées|Silver dollar deadlift||h=deadlift t=compound p=glutes,lowerBack,traps s=hamstrings,forearms a=rackPull e=barbell,other g=rack-pull
yoke-squat|Squat avec le joug|Yoke squat||h=squat t=compound p=quads,glutes s=upperBack,abs a=yokeSquat
yoke-hold|Maintien debout sous le joug|Yoke hold||h=overheadHold t=hold m=t p=abs,glutes s=quads,upperBack,lowerBack a=yokeHold g=yoke-walk
yoke-overhead-carry|Marche, joug bras tendus|Overhead yoke carry||h=carry t=compound p=frontDelts,abs s=triceps,traps,glutes a=overheadCarry+bar g=yoke-walk
conan-wheel|Roue de Conan, marche en cercle bras pliés|Conan’s wheel||h=carry t=compound p=biceps,abs,upperBack s=glutes,quads a=zercherCarry
truck-pull|Traction d’un véhicule au harnais|Harness vehicle pull||h=sled t=compound p=quads,glutes s=calves,hamstrings,abs a=sledDrag+none
arm-over-arm-pull|Traction d’une charge à la corde, assis|Seated arm-over-arm pull||h=sled t=compound p=lats,upperBack s=biceps,forearms a=ropePullSeat
hercules-hold|Maintien d’Hercule entre deux charges|Hercules hold||h=grip t=hold m=t p=forearms s=traps,lats,chest a=herculesHold
front-hold|Charge tenue bras tendus devant soi|Crucifix front hold||h=overheadHold t=hold m=t p=frontDelts s=abs,traps,forearms e=plate/kettlebell a=frontHold
crucifix-hold|Charges tenues bras en croix|Crucifix hold||h=overheadHold t=hold m=t p=sideDelts s=traps,forearms e=dumbbell/kettlebell a=crucifixHold
finger-fingal|Relevé d’un mât articulé|Fingal’s fingers||a=tireFlip s=frontDelts,triceps,hamstrings,upperBack
medley-loading|Chargement d’objets lourds en navette|Loading race||a=kegLoad p=glutes,upperBack,cardio s=quads,biceps,abs
power-stairs|Marches montées en soulevant une charge|Power stairs||p=glutes,quads,lowerBack s=forearms,traps,hamstrings a=powerStairs
tire-drag|Traction de pneu en marchant|Tire drag||h=sled t=compound p=glutes,quads s=hamstrings,calves a=tireDrag
tire-jump|Sauts dans un pneu couché|Tire jump||h=jump m=r p=quads,glutes s=calves a=boxJump
@sled|compound|quads,glutes|calves,hamstrings,abs|sled|w|sledPush
sled-push-sprint|Sprint en poussant le traîneau|Sled push sprint||t=power s=calves,hamstrings,cardio a=sledPush+fast g=sled-push
sled-push-march|Poussée de traîneau lourd, pas à pas|Heavy sled march||a=sledPush+tempo g=sled-push
sled-push-arms|Poussée de traîneau, bras tendus|Straight-arm sled push||s=calves,frontDelts,abs a=sledPush g=sled-push
sled-push-one-arm|Poussée de traîneau à un bras|Single-arm sled push||side s=calves,obliques,frontDelts a=sledPush+one g=sled-push
sled-drag-lateral|Traction de traîneau de côté|Lateral sled drag||side p=abductors,glutes s=adductors,quads a=sledSide g=sled-drag
sled-drag-crossover|Traction de traîneau en pas croisés|Crossover sled drag||side p=adductors,glutes s=abductors,quads a=sledSide g=sled-drag
sled-drag-harness|Traction de traîneau au harnais|Harness sled drag||p=glutes,quads s=calves,hamstrings a=sledHarness g=sled-drag
sled-sprint|Sprint avec traîneau|Resisted sled sprint||t=power p=glutes,hamstrings s=quads,calves,cardio a=sledSprint
sled-bear-crawl|Marche de l’ours en tirant le traîneau|Sled bear crawl||h=crawl p=abs,quads s=frontDelts,glutes a=sledBear
sled-chest-press|Poussées de poitrine avec traîneau|Sled chest press||h=chestCable p=chest s=triceps,frontDelts a=sledPress
sled-press|Traîneau poussé d’un coup de hanches|Explosive sled press||t=power p=glutes,chest s=triceps,quads a=sledPress g=sled-chest-press
sled-row-standing|Rowing debout avec traîneau et sangles|Standing sled row||h=seatedRow p=upperBack,lats s=biceps,rearDelts a=sledRowBoth
sled-face-pull|Tirage visage avec traîneau|Sled face pull||h=facePull t=isolation p=rearDelts s=upperBack,traps a=sledFace
sled-pull-through|Traîneau tiré entre les jambes|Sled pull-through||h=pullThrough p=glutes,hamstrings s=lowerBack a=sledThrough
sled-curl|Curl avec traîneau, en reculant|Sled biceps curl||h=curl t=isolation p=biceps s=forearms a=sledCurl
sled-triceps|Extension triceps avec traîneau|Sled triceps extension||h=pushdown t=isolation p=triceps s=abs a=sledTri
sled-fly|Écarté avec traîneau et sangles|Sled chest fly||h=cableFly t=isolation p=chest s=frontDelts a=sledPress g=sled-chest-press
sled-lunge|Fentes marchées en tirant le traîneau|Sled walking lunge||h=lunge p=quads,glutes s=hamstrings,calves a=sledLunge
sled-calf|Poussée de traîneau sur la pointe des pieds|Sled calf push||p=calves s=quads a=sledPush g=sled-push
sled-rope-seated|Traîneau tiré à la corde, assis|Seated sled rope pull||p=lats,upperBack s=biceps,forearms a=ropePullSeat g=sled-row
sled-hand-walk|Marche en tirant le traîneau derrière soi, mains basses|Low-handle backward drag||p=quads s=glutes,calves,upperBack a=sledBack g=sled-drag-backward
@carry|compound|forearms,traps|abs,glutes|dumbbell/kettlebell|w|farmer
farmer-walk-lunge|Marche du fermier en fentes|Farmer’s walking lunge||h=lunge p=quads,glutes s=forearms,hamstrings a=lungeWalk g=farmer-walk
farmer-walk-toes|Marche du fermier sur la pointe des pieds|Tiptoe farmer’s walk||p=calves,forearms s=traps,abs a=farmerToes g=farmer-walk
farmer-walk-plate|Marche avec un disque pincé dans chaque main|Plate-pinch carry||p=forearms s=traps,abs e=plate a=farmer+plate g=farmer-walk
farmer-walk-towel|Marche du fermier, poids tenus par des serviettes|Towel farmer’s walk||e=kettlebell,other p=forearms s=traps,abs a=farmer+kb g=farmer-walk
farmer-walk-uneven|Marche avec deux charges différentes|Uneven farmer’s walk||p=obliques,forearms s=traps,abs a=farmer g=farmer-walk
farmer-walk-backward|Marche du fermier à reculons|Backward farmer’s walk||p=forearms,quads s=traps,abs a=farmerBack g=farmer-walk
farmer-walk-stairs|Marche du fermier dans les escaliers|Farmer’s stair climb||p=glutes,quads,forearms s=traps,calves a=farmerStairs g=farmer-walk
rack-carry-one|Marche, un kettlebell à l’épaule|Single-kettlebell rack carry||side p=abs,obliques s=upperBack,glutes e=kettlebell a=rackCarry+kb+one g=rack-carry-kb2
cross-carry|Marche, un poids en bas et un à l’épaule|Rack and suitcase carry|. kb|side p=abs,obliques s=forearms,traps,frontDelts a=crossCarry
overhead-rack-carry|Marche, un poids en l’air et un à l’épaule|Overhead and rack carry||side p=frontDelts,abs s=triceps,obliques,traps a=overRackCarry
overhead-farmer-carry|Marche, un poids en l’air et un en bas|Overhead and farmer’s carry||side p=frontDelts,forearms s=obliques,traps,abs a=overFarmCarry
bottoms-up-carry|Marche, kettlebell à l’envers|Bottoms-up carry||side p=forearms,frontDelts s=abs,obliques e=kettlebell a=bottomCarry
goblet-carry|Marche en gobelet|Goblet carry||p=abs,upperBack s=biceps,glutes a=gobletCarry
plate-overhead-march|Montées de genou, disque au-dessus de la tête|Overhead plate march||h=march p=frontDelts,abs s=hipFlexors,triceps e=plate a=overMarch
hex-carry|Marche à la trap bar, poignées hautes|High-handle trap bar carry||e=trapBar a=farmer+bar g=farmer-walk
medball-carry|Marche, médecine-ball lourd contre la poitrine|Medicine-ball bear-hug carry||p=abs,upperBack s=biceps,glutes e=ball a=stoneCarry
suitcase-march|Montées de genou, une charge d’un côté|Suitcase march||h=march side p=obliques,hipFlexors s=abs,forearms,glutes a=loadedMarch+one g=march-in-place
overhead-march|Montées de genou, charge bras tendus|Overhead march||h=march p=frontDelts,hipFlexors s=abs,triceps g=march-in-place a=overMarch+kb
duck-walk-loaded|Marche accroupie en gobelet|Goblet duck walk||h=goblet p=quads,glutes s=abs,calves a=duckWalk+kb g=duck-walk
`
