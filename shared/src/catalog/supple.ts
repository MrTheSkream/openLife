// Stretches, joint work, self-massage, yoga. See build.ts for how to read the table.
export default `
@stretchLeg|mobility|hamstrings||bodyweight|t|stretchHam|s
stretch-ham-foot-bench|Étirement des ischios, talon sur un banc|Elevated hamstring stretch||e=bodyweight,bench a=hamBench g=stretch-hamstring
stretch-ham-band|Étirement des ischios allongé avec élastique|Band-assisted hamstring stretch||e=band a=hamBand g=stretch-hamstring-lying
stretch-ham-doorway|Étirement des ischios dans un encadrement de porte|Doorway hamstring stretch||a=hamWall g=stretch-hamstring-lying
stretch-ham-nerve|Glissement du nerf sciatique allongé|Sciatic nerve glide||m=r h=dynamic a=nerveGlide
stretch-ham-nerve-sit|Glissement du nerf sciatique assis|Seated nerve floss||m=r h=dynamic e=bodyweight,bench a=nerveSit g=stretch-ham-nerve
stretch-ham-pnf|Étirement des ischios en contracter-relâcher|Contract-relax hamstring stretch||e=band/other,bodyweight a=hamBand g=stretch-hamstring-lying
stretch-ham-sitting-chair|Étirement des ischios assis au bord d’une chaise|Seated chair hamstring stretch||e=bench,bodyweight a=hamChair g=stretch-hamstring
stretch-ham-pyramid|Étirement des ischios, pieds décalés, buste penché|Staggered hamstring fold||s=calves a=pyramidPose g=stretch-forward-fold
stretch-ham-cross|Flexion avant jambes croisées|Cross-legged standing fold||s=abductors,calves a=forwardFold g=stretch-forward-fold
stretch-ham-ragdoll|Flexion avant relâchée, coudes tenus|Ragdoll fold||both s=lowerBack a=ragdoll g=stretch-forward-fold
stretch-ham-wide-standing|Flexion avant debout, jambes écartées|Wide-leg standing fold||both p=hamstrings,adductors s=lowerBack a=wideFold
stretch-ham-wall-legs|Jambes contre un mur, allongé|Legs up the wall||both s=calves a=legsWall
stretch-ham-wall-split|Jambes écartées contre un mur, allongé|Wall straddle||both p=adductors s=hamstrings a=wallStraddle
stretch-ham-active|Étirement actif des ischios, genou tendu|Active knee-extension hamstring stretch||m=r h=dynamic a=activeHam g=stretch-hamstring-lying
stretch-ham-elephant|Marche de l’éléphant, un genou puis l’autre|Elephant walk||both m=r h=dynamic s=calves a=elephant
stretch-ham-seated-side|Flexion latérale assis, jambes écartées|Seated straddle side bend||p=adductors,obliques s=hamstrings,lats a=straddleSide
stretch-split-box|Grand écart antérieur, mains sur des blocs|Block-supported front split||p=hamstrings,hipFlexors s=quads e=bodyweight,other a=frontSplit g=stretch-front-split
stretch-split-wall|Grand écart debout contre un mur|Standing wall split||p=hamstrings,hipFlexors s=glutes a=standSplit
stretch-split-needle|Grand écart debout, buste penché|Standing split fold||p=hamstrings s=glutes,calves a=standSplit g=stretch-split-wall
stretch-split-pancake-active|Bascules de bassin en écart assis|Pancake good morning||both m=r h=dynamic p=hamstrings,adductors a=pancake g=stretch-pancake
stretch-quad-band|Étirement des quadriceps à plat ventre avec élastique|Prone band quad stretch||p=quads s=hipFlexors e=band a=proneQuad+footBandLow
stretch-quad-prone|Étirement des quadriceps à plat ventre|Prone quad stretch||p=quads s=hipFlexors a=proneQuad
stretch-quad-kneel-pull|Étirement du quadriceps à genoux, pied tenu|Kneeling quad stretch||p=quads,hipFlexors a=kneelQuad
stretch-quad-bench|Étirement des quadriceps, pied sur un banc|Rear-foot-elevated quad stretch||p=quads,hipFlexors e=bodyweight,bench a=benchQuad g=stretch-couch
stretch-quad-saddle|Assis entre les talons, buste en arrière|Saddle stretch||both p=quads,hipFlexors s=abs a=saddle
stretch-quad-half-saddle|Demi-assis talon, une jambe tendue|Half saddle stretch||p=quads,hipFlexors a=halfSaddle g=stretch-quad-saddle
stretch-hip-flexor-bench|Étirement du psoas allongé au bord d’un banc|Edge-of-bench hip flexor stretch||p=hipFlexors s=quads e=bodyweight,bench a=thomasStretch
stretch-hip-flexor-stand|Étirement du psoas debout en fente|Standing hip flexor stretch||p=hipFlexors s=calves a=standLungeStretch g=stretch-hip-flexor
stretch-hip-flexor-band|Étirement du psoas avec traction d’élastique|Band-distracted hip flexor stretch||p=hipFlexors s=quads e=band a=hipFlexorStretch+hipBandFront g=stretch-hip-flexor
stretch-hip-flexor-rotate|Étirement du psoas avec rotation du buste|Hip flexor stretch with rotation||p=hipFlexors s=obliques a=hipFlexorTwist g=stretch-hip-flexor-side
stretch-hip-flexor-dynamic|Balancement du bassin en chevalier servant|Half-kneeling rock||m=r h=dynamic p=hipFlexors s=quads,glutes a=hipFlexorStretch g=stretch-hip-flexor
stretch-hip-flexor-roller|Étirement du psoas, bassin sur un rouleau|Roller-supported hip flexor stretch||p=hipFlexors s=quads e=roller a=rollerPsoas
stretch-lizard-twist|Fente basse avec rotation, genou ouvert|Lizard with twist||p=hipFlexors,adductors s=obliques a=lizard g=stretch-lizard
stretch-lizard-quad|Fente basse, pied arrière tenu|Lizard quad stretch||p=hipFlexors,quads s=adductors a=lizardQuad g=stretch-lizard
stretch-pigeon-upright|Pigeon buste droit|Upright pigeon||p=glutes,hipFlexors a=pigeonUp g=stretch-pigeon
stretch-pigeon-quad|Pigeon, pied arrière tenu|Mermaid-arm pigeon||p=hipFlexors,quads s=glutes a=pigeonKing g=stretch-pigeon
stretch-pigeon-wall|Étirement en quatre, pied contre un mur|Wall figure-four stretch||p=glutes a=figureFourWall g=stretch-figure-four
stretch-figure-four-stand|Étirement des fessiers debout, cheville sur le genou|Standing figure-four stretch||p=glutes s=quads a=figureFourStand g=stretch-figure-four
stretch-glute-cross|Genou vers l’épaule opposée, allongé|Knee-to-opposite-shoulder stretch||p=glutes s=abductors a=kneeToChest g=stretch-knee-to-chest
stretch-glute-seated-cross|Assis, genou serré contre la poitrine, jambe croisée|Seated glute stretch||p=glutes s=abductors a=seatedTwistSide g=stretch-figure-four-seated
stretch-glute-shoelace|Assis, genoux superposés|Shoelace stretch||p=glutes,abductors a=shoelace
stretch-glute-double-pigeon|Tibias superposés, assis|Double pigeon stretch||p=glutes s=abductors a=butterfly g=stretch-glute-shoelace
stretch-90-90-fold|90/90, buste penché sur la jambe avant|90/90 forward lean||p=glutes s=abductors a=ninetyLean g=stretch-90-90
stretch-90-90-lift|90/90, décoller le pied arrière|90/90 rear-foot lift-off||m=r h=dynamic p=abductors,glutes a=ninety g=stretch-90-90
stretch-butterfly-lying|Papillon allongé sur le dos|Reclined butterfly||both p=adductors a=butterflyLying g=stretch-butterfly
stretch-butterfly-fold|Papillon assis, buste penché|Butterfly fold||both p=adductors s=lowerBack a=butterflyFold g=stretch-butterfly
stretch-butterfly-active|Papillon, genoux poussés vers le sol|Active butterfly||both m=r h=dynamic p=adductors s=abductors a=butterfly g=stretch-butterfly
stretch-frog-rock|Grenouille avec balancement du bassin|Frog rock-back||both m=r h=dynamic p=adductors s=glutes a=frogStretch g=stretch-frog
stretch-frog-half|Demi-grenouille à plat ventre|Half frog stretch||p=adductors s=hipFlexors a=halfFrog g=stretch-frog
stretch-adductor-rock|Balancement à quatre pattes, une jambe tendue sur le côté|Adductor rock-back||m=r h=dynamic p=adductors s=hamstrings a=adductorRock g=stretch-adductor-kneeling
stretch-adductor-bench|Étirement des adducteurs, pied sur un banc|Elevated adductor stretch||p=adductors s=hamstrings e=bodyweight,bench a=adductorBench
stretch-it-band-lying|Étirement du côté de la cuisse allongé avec sangle|Lying IT band stretch||p=abductors s=hamstrings,glutes e=band/other,bodyweight a=itBandLying g=stretch-it-band
stretch-it-band-side|Étirement du tenseur du fascia lata, allongé sur le côté|Side-lying hip drop stretch||p=abductors s=hipFlexors e=bodyweight,bench a=sideHipDrop g=stretch-it-band
@stretchCalf|mobility|calves||bodyweight|t|calfStretch|s|stretch-calf-wall
stretch-calf-dog|Étirement des mollets en chien tête en bas, pied après pied|Pedaling downward dog||both m=r h=dynamic s=hamstrings a=dogPedal
stretch-calf-band|Étirement du mollet assis avec élastique|Seated band calf stretch||e=band a=bandCalf
stretch-calf-toes-wall|Étirement du mollet, orteils contre un mur|Toes-up wall calf stretch||a=toesWall
stretch-calf-slant|Étirement des mollets sur plan incliné|Slant-board calf stretch||both e=bodyweight,other a=slantStretch
stretch-calf-kneel|Étirement du soléaire, genou au-dessus du pied|Kneeling soleus stretch||a=kneelSoleus g=stretch-calf-soleus
stretch-toe-extensor|Étirement du dessus du pied debout|Standing toe-drag stretch||a=toeDrag g=stretch-shin
stretch-big-toe|Étirement du gros orteil contre un mur|Big toe stretch||a=toesWall g=stretch-plantar
@stretchUpper|mobility|chest|frontDelts|bodyweight|t|stretchChest|s
stretch-chest-high|Étirement des pectoraux, bras haut contre un mur|High-arm wall chest stretch||a=wallChestHigh g=stretch-chest
stretch-chest-low|Étirement des pectoraux, bras bas contre un mur|Low-arm wall chest stretch||a=stretchChest g=stretch-chest
stretch-chest-bench|Ouverture des pectoraux allongé sur banc|Bench chest opener||both e=bodyweight,bench a=benchOpen
stretch-chest-dumbbell|Étirement des pectoraux avec haltères légers|Loaded chest stretch||both e=dumbbell,bench g=stretch-chest-bench a=benchOpen+db
stretch-chest-roller|Ouverture de poitrine allongé sur rouleau|Roller chest opener||both e=roller a=rollerOpen
stretch-chest-ball|Ouverture de poitrine sur swiss ball|Stability-ball chest opener||both s=frontDelts,abs e=ball a=ballOpen
stretch-chest-floor-hands|Assis, mains au sol derrière soi|Seated hands-behind chest stretch||both p=frontDelts,chest s=biceps a=seatShoulder
stretch-chest-strap|Étirement des pectoraux aux sangles|Suspension chest stretch||both e=straps a=strapChest
stretch-shoulder-behind|Étirement de l’épaule, main dans le dos avec serviette|Towel shoulder stretch||p=frontDelts s=triceps e=other a=towelBack
stretch-shoulder-eagle|Bras en aigle|Eagle-arm stretch||p=rearDelts,upperBack a=eagleArms g=stretch-shoulder-cross
stretch-shoulder-floor|Bras croisé sous le buste, à plat ventre|Prone cross-arm stretch||p=rearDelts s=upperBack a=proneCross g=stretch-shoulder-cross
stretch-shoulder-hang-band|Traction de l’épaule avec élastique|Band shoulder distraction||p=lats,frontDelts s=chest e=band a=bandLat
stretch-shoulder-reverse|Bras derrière soi sur une barre basse|Behind-the-body bar stretch||both p=frontDelts s=chest,biceps e=other/bench,bodyweight a=seatShoulderBar g=stretch-chest-floor-hands
stretch-biceps-floor|Étirement des biceps, dos des mains au sol|Kneeling biceps stretch||both p=biceps s=forearms a=wristFloor g=stretch-biceps-wall
stretch-biceps-stand|Étirement des biceps, bras derrière et paumes en bas|Standing biceps stretch||both p=biceps s=chest,frontDelts a=handsBehind g=stretch-biceps-wall
stretch-triceps-wall|Étirement du triceps contre un mur|Wall triceps stretch||p=triceps s=lats a=tricepsWall g=stretch-triceps
stretch-triceps-towel|Étirement du triceps avec serviette|Towel triceps stretch||p=triceps s=lats e=other a=towelBack g=stretch-triceps
stretch-lat-kneel|Étirement du dos à genoux, main sur un banc|Kneeling single-arm lat stretch||p=lats s=triceps e=bodyweight,bench a=latBench g=stretch-lat-bench
stretch-lat-doorframe|Étirement du dos dans un encadrement de porte|Doorframe lat stretch||p=lats s=obliques a=sideStretchWall g=stretch-lat-bar
stretch-lat-band|Étirement du grand dorsal avec élastique|Band lat stretch||p=lats s=triceps e=band a=bandLat g=stretch-lat-bar
stretch-lat-side-kneel|Inclinaison latérale à genoux, main au sol|Kneeling side-bend stretch||p=obliques,lats a=kneelSide g=stretch-side-bend
stretch-lat-stick|Extension des épaules, bâton et coudes sur banc|Stick bench lat stretch||both p=lats s=triceps,upperBack e=bench,other a=latBench g=stretch-lat-bench
stretch-side-ball|Étirement du flanc sur swiss ball|Stability-ball side stretch||p=obliques,lats e=ball a=ballSide g=stretch-side-bend
stretch-side-seated|Étirement du flanc assis|Seated side stretch||p=obliques s=lats e=bodyweight,bench a=seatSide g=stretch-side-bend
stretch-side-lying-banana|Étirement en banane allongé sur le dos|Lying banana stretch||p=obliques,lats s=abductors a=bananaLying g=stretch-side-bend
stretch-wrist-prayer|Paumes jointes devant la poitrine|Prayer stretch||both p=forearms s=- a=prayer
stretch-wrist-reverse-prayer|Dos des mains joints|Reverse prayer stretch||both p=forearms s=- a=prayer g=stretch-wrist-prayer
stretch-wrist-side|Étirement du poignet, main inclinée|Wrist side stretch||p=forearms s=- a=wristStretch g=stretch-wrist-extensor
stretch-finger-fan|Doigts écartés puis fermés|Finger spread and close||both m=r h=dynamic p=forearms s=- a=gripper
stretch-thumb|Pouce dans la main, poignet incliné|Thumb-in-fist wrist stretch||p=forearms s=- a=wristStretch g=stretch-wrist-extensor
stretch-neck-rotate|Rotation de la tête tenue|Neck rotation stretch||p=neck s=traps a=neckTurn
stretch-neck-back|Tête en arrière, mains sur la poitrine|Neck extension stretch||both p=neck s=chest a=neckBackStretch
stretch-neck-scalene|Étirement du cou, épaule fixée|Shoulder-anchored neck stretch||p=neck s=traps a=neckSideStretch g=stretch-neck-side
stretch-neck-towel|Extension du cou avec serviette|Towel neck extension||both m=r h=dynamic p=neck s=traps e=other a=neckTowel
stretch-upper-back-ball|Étirement du haut du dos enroulé sur swiss ball|Stability-ball prone drape||both p=upperBack,lowerBack e=ball a=ballDrape
stretch-upper-back-thread-wall|Mains au mur, buste à l’horizontale|Wall-supported shoulder opener||both p=lats,upperBack s=chest,hamstrings a=wallDog
stretch-upper-back-hug|S’enlacer soi-même|Self-hug upper-back stretch||both p=upperBack s=rearDelts a=selfHug g=stretch-upper-back
stretch-upper-back-pole|Tirage arrondi en se tenant à un montant|Pole-hold upper-back stretch||both p=upperBack,lats a=poleRound g=stretch-upper-back
@stretchBack|mobility|lowerBack|lats|bodyweight|t|childPose||
child-pose-wide|Posture de l’enfant, genoux écartés|Wide-knee child’s pose||s=lats,adductors a=childPose g=child-pose
child-pose-ball|Posture de l’enfant, mains sur swiss ball|Stability-ball child’s pose||p=lats s=upperBack,lowerBack e=ball a=childBall g=child-pose
stretch-twist-seated-chair|Torsion assis sur une chaise|Chair spinal twist||side p=obliques s=lowerBack e=bench,bodyweight a=chairTwist g=stretch-seated-twist
stretch-twist-lunge|Torsion en fente, coude contre le genou|Lunge twist||side p=obliques,hipFlexors s=glutes a=lungeTwist
stretch-twist-knees|Deux genoux basculés sur le côté, allongé|Double-knee supine twist||side p=obliques,lowerBack s=glutes a=wiperBent g=stretch-spinal-twist
stretch-twist-prone|Torsion à plat ventre, jambe passée derrière|Prone cross-leg twist||side p=chest,obliques s=hipFlexors a=scorpion g=stretch-spinal-twist
stretch-back-ball|Dos cambré sur swiss ball|Stability-ball back bend||p=abs s=chest,hipFlexors e=ball a=ballBridge
stretch-back-seated|Dos arrondi, assis, tête vers les genoux|Seated forward slump||e=bench,bodyweight a=chairSlump
stretch-back-side|Étirement du carré des lombes debout|Standing quadratus stretch||side p=lowerBack,obliques s=lats a=sideStretch g=stretch-side-bend
stretch-back-press-up|Extension du dos à plat ventre sur les mains|Prone press-up||h=dynamic m=r p=lowerBack s=abs,triceps a=cobra g=stretch-cobra
stretch-back-stand-ext|Extension du dos debout, mains aux hanches|Standing back extension||h=dynamic m=r p=lowerBack s=abs a=standBackBend
stretch-back-wall|Extension du dos, mains au mur derrière soi|Wall-assisted back bend||p=abs,chest s=frontDelts a=bridgeWall g=back-bridge-walk
stretch-back-rock|Balancement sur le dos, genoux tenus|Rock and roll||h=dynamic m=r s=abs a=candleRoll g=candlestick-roll
stretch-back-90|Dos au sol, jambes sur une chaise|Legs-on-chair back rest||e=bench,bodyweight a=legsChair
@mobility|mobility|upperBack|obliques|bodyweight|r|openBook||
cat-cow-seated|Chat-vache assis|Seated cat-cow||p=lowerBack s=upperBack,abs e=bench,bodyweight a=catCowSeat g=cat-cow
cat-cow-standing|Chat-vache debout, mains sur les cuisses|Standing cat-cow||p=lowerBack s=upperBack,abs a=catCowStand g=cat-cow
cat-cow-segment|Chat-vache, vertèbre après vertèbre|Segmental cat-cow||p=lowerBack s=upperBack,abs a=catCow+tempo g=cat-cow
cat-cow-rock|Balancement à quatre pattes, fesses vers les talons|Quadruped rock-back||h=dynamic p=glutes,lowerBack s=quads a=rockBack
cat-side-wag|Regard vers la hanche, à quatre pattes|Quadruped side bend||p=obliques s=lowerBack a=catCow g=cat-cow
spine-circle-quad|Cercles du dos à quatre pattes|Quadruped spinal circles||p=lowerBack,upperBack s=obliques a=catCow g=cat-cow
thoracic-extension-chair|Extension du haut du dos sur un dossier|Chair thoracic extension||s=chest e=bench a=chairExt g=thoracic-extension-roller
thoracic-extension-bench|Extension du haut du dos, coudes sur un banc|Bench thoracic extension||s=lats,triceps e=bench a=latBench g=thoracic-extension-roller
thoracic-extension-wall|Extension du haut du dos face au mur|Wall thoracic extension||s=lats,chest a=wallDog g=thoracic-extension-roller
thoracic-rotation-lunge|Rotation du buste en fente, bras ouvert|Lunge thoracic rotation||side s=hipFlexors,obliques a=worldGreatest g=world-greatest-stretch
thoracic-rotation-seated|Rotation du buste assis, bras croisés|Seated thoracic rotation||e=bench,bodyweight a=seatRotate
thoracic-rotation-stick|Rotation du buste assis avec bâton|Stick thoracic rotation||e=bench,other a=stickTwistSeat g=thoracic-rotation-seated
thoracic-rotation-side-roller|Ouverture de buste, genou sur rouleau|Roller-supported open book||side s=chest,obliques e=roller a=openBook g=open-book
thoracic-windmill|Moulin allongé sur le côté|Side-lying windmill||side s=chest,frontDelts,lats a=lyingWindmill g=open-book
thoracic-rotation-wall|Ouverture de buste contre un mur en chevalier servant|Half-kneeling wall rotation||side s=chest,obliques a=wallRotate
thoracic-rotation-kneel-heel|Rotation du buste assis sur les talons|Heel-sit thoracic rotation||side a=heelSitRot g=quadruped-rotation
thoracic-lat-foam|Bras qui glissent sur le rouleau, à genoux|Kneeling roller slide||p=lats,upperBack s=frontDelts e=roller a=rollerSlide
wall-angel|Anges au mur|Wall angel||h=wallSlide p=upperBack,rearDelts s=frontDelts,traps a=wallSlide g=wall-slide
wall-angel-floor|Anges au sol, sur le dos|Floor angel||h=wallSlide p=upperBack,rearDelts s=frontDelts,traps a=floorAngel g=wall-slide
wall-slide-foam|Glissés des avant-bras sur rouleau au mur|Foam-roller wall slide||h=wallSlide p=upperBack s=frontDelts,traps e=roller a=rollerWallSlide g=wall-slide
wall-slide-lift|Glissés au mur puis mains décollées|Wall slide with lift-off||h=wallSlide p=upperBack,rearDelts s=traps a=wallSlide g=wall-slide
hip-car-standing|Rotations contrôlées de hanche debout|Standing hip CARs||side h=dynamic p=hipFlexors,abductors s=glutes a=hipCircle g=hip-circle
hip-car-lying|Rotations contrôlées de hanche sur le côté|Side-lying hip CARs||side h=dynamic p=abductors,glutes s=hipFlexors a=sideCircle g=hip-circle
hip-rotation-prone|Rotation interne de hanche à plat ventre|Prone hip internal rotation||h=dynamic p=abductors s=glutes a=proneHipRot
hip-rotation-seated|Rotation de hanche assis, pied sur le côté|Seated hip rotation||side h=dynamic p=abductors,adductors s=glutes e=bench,bodyweight a=seatHipRot
hip-rotation-standing|Ouverture de hanche debout en marchant|Walking gate opener||h=dynamic p=adductors,hipFlexors s=abductors a=gateOpen
hip-rotation-close|Fermeture de hanche en marchant|Walking gate closer||h=dynamic p=adductors,hipFlexors s=abductors a=gateOpen g=hip-rotation-standing
hip-90-switch-hands|90/90 sans les mains|Hands-free 90/90 switch||p=glutes,adductors s=abductors,abs a=ninety g=hip-90-switch
hip-90-hinge-lift|90/90 puis montée sur les genoux|90/90 to tall kneeling||p=glutes,quads s=adductors a=shinBox
leg-swing-cross|Balancés de jambe croisés|Cross-body leg swing||side h=dynamic p=adductors,abductors s=hamstrings a=legSwingSide g=leg-swing-side
leg-swing-bent|Balancés de genou plié, devant et sur le côté|Bent-knee leg swing||side h=dynamic p=hipFlexors,abductors s=glutes a=hipCircle g=leg-swing-front
leg-swing-lying|Balancés de jambe allongé sur le dos|Lying leg swing||side h=dynamic p=hamstrings s=hipFlexors a=legRaiseOne g=leg-swing-front
shoulder-roll-standing|Roulements d’épaules|Shoulder rolls||h=dynamic p=traps,upperBack s=- a=shrug+none
shoulder-shrug-circle-arms|Cercles d’un bras, grand mouvement|Single-arm circles||side h=dynamic p=frontDelts,sideDelts s=lats a=armCircle+one g=arm-circle
arm-circle-small|Petits cercles bras en croix|Small arm circles||h=dynamic t=isolation p=sideDelts,frontDelts s=- m=t a=armSmall g=arm-circle
arm-swing-cross|Balancés des bras devant la poitrine|Cross-body arm swing||h=dynamic p=chest,rearDelts s=- a=armSwing
arm-swing-updown|Balancés des bras, haut et bas|Overhead arm swing||h=dynamic p=lats,frontDelts s=- a=armUpDown g=arm-swing-cross
arm-swing-golf|Rotations du buste avec bras lancés|Swinging torso rotation||h=dynamic p=obliques s=frontDelts a=torsoTwist g=torso-twist-standing
shoulder-dislocate-band-low|Passage d’élastique derrière le dos, assis|Seated band pass-through||h=passThrough p=frontDelts,chest s=upperBack e=band,bench a=passThroughSeat g=shoulder-pass-through-band
shoulder-dislocate-lying|Passage de bâton à plat ventre|Prone stick pass-through||h=passThrough p=rearDelts,upperBack s=traps e=other a=proneStick g=shoulder-pass-through-band
shoulder-sleeper-active|Rotations d’épaule allongé, bras au sol|Lying shoulder rotation||side h=dynamic p=rearDelts,frontDelts s=- a=lyingRot
shoulder-scap-circle|Cercles d’omoplates à quatre pattes|Quadruped scapular circles||h=dynamic p=upperBack s=chest,traps a=scapQuad
shoulder-scap-push|Écarter et serrer les omoplates au mur|Wall scapular push||h=dynamic p=upperBack s=chest a=wallScap g=push-up-scapular
shoulder-scap-shrug|Monter et descendre les épaules, bras tendus en l’air|Overhead scapular shrug||h=dynamic p=traps,upperBack s=lats a=shrugOverhead+none g=shrug-overhead
shoulder-lift-off|Main dans le dos, décollée|Behind-the-back lift-off||side h=dynamic p=frontDelts,upperBack s=- a=liftOff
ankle-rock-half-kneel|Balancement de cheville en chevalier servant|Half-kneeling ankle rock||side h=ankle p=calves s=- a=kneeWall g=ankle-knee-wall
ankle-rock-weighted|Mobilisation de cheville, kettlebell sur le genou|Weighted ankle rock||side h=ankle p=calves s=- e=kettlebell a=kneeWallKb g=ankle-knee-wall
ankle-alphabet|Alphabet dessiné avec le pied|Ankle alphabet||side h=dynamic p=calves s=- a=ankleCircle g=ankle-circle
ankle-pump|Flexions et extensions des chevilles|Ankle pumps||h=dynamic p=calves s=- a=anklePump
ankle-heel-toe-rock|Balancement talons-pointes|Heel-to-toe rock||h=dynamic p=calves s=- a=heelToe
wrist-rock|Balancement des poignets à quatre pattes|Quadruped wrist rock||h=dynamic p=forearms s=- a=wristFloor g=stretch-wrist-floor
wrist-wave|Vagues des mains, doigts entrelacés|Interlaced wrist waves||h=dynamic p=forearms s=- a=prayer g=wrist-circle
elbow-circle|Cercles de coudes|Elbow circles||h=dynamic p=forearms,biceps s=- a=elbowCircle
neck-tuck|Double menton, tête reculée|Chin tuck||h=dynamic p=neck s=upperBack a=chinTuck
neck-tuck-lying|Double menton allongé|Lying chin tuck||h=dynamic p=neck s=- a=chinTuckLying g=neck-tuck
neck-nod|Oui et non de la tête, lents|Neck nods and turns||h=dynamic p=neck s=traps a=neckTurn
inchworm-hip-opener|Marche des mains puis fente basse avec rotation|Inchworm to lunge rotation||p=hipFlexors,hamstrings s=chest,upperBack a=worldGreatest g=world-greatest-stretch
lunge-reach-walking|Fente marchée, bras vers le ciel|Walking lunge with reach||h=dynamic p=hipFlexors s=glutes,obliques a=lungeReach
lunge-elbow-instep|Fente avant, coude vers la cheville|Elbow-to-instep lunge||side p=hipFlexors,adductors s=hamstrings a=lizard g=world-greatest-stretch
lunge-hamstring-rock|De la fente à la jambe tendue|Lunge to hamstring rock||side p=hipFlexors,hamstrings s=calves a=halfSplit
walking-quad-pull|Marche, talon vers la fesse|Walking quad pull||h=dynamic p=quads s=hipFlexors a=quadStand
walking-cradle|Marche, tibia tiré vers la poitrine|Walking leg cradle||h=dynamic p=glutes s=abductors a=kneeHug g=walking-knee-hug
walking-lateral-lunge|Marche en fentes latérales profondes|Walking cossack stretch||h=dynamic p=adductors s=hamstrings,glutes a=sideLungeHold g=stretch-side-lunge
walking-inverted-hamstring|Marche, penché sur une jambe|Inverted hamstring walk||h=dynamic p=hamstrings s=glutes,lowerBack a=singleReach
walking-scoop|Marche, mains qui ramassent le long de la jambe|Hamstring scoop walk||h=dynamic p=hamstrings s=calves a=scoopWalk
walking-heel-to-butt-reach|Marche, talon-fesse et bras levé|Quad pull with reach||h=dynamic p=quads s=lats,hipFlexors a=quadReach g=walking-quad-pull
prone-scorpion-lying|Scorpion inversé sur le dos|Supine scorpion||h=dynamic p=obliques,glutes s=lowerBack a=wiperBent g=scorpion
deep-squat-pry|Squat profond, balancement d’un côté à l’autre|Squat pry||h=deepSquat p=adductors s=glutes,calves a=deepSquatFront g=deep-squat-hold
deep-squat-overhead|Squat profond, bras levés|Deep squat with overhead reach||h=deepSquat p=upperBack,adductors s=glutes,frontDelts a=deepSquatReach g=deep-squat-rotation
deep-squat-hold-support|Squat profond en se tenant|Supported deep squat hold||m=t h=deepSquat p=adductors,glutes s=calves,quads e=bodyweight,other a=deepSquatHeld g=deep-squat-hold
deep-squat-ankle|Squat profond, genou poussé vers l’avant|Deep squat ankle shift||h=deepSquat p=calves,adductors s=glutes a=deepSquatFront g=deep-squat-hold
@roll|mobility|quads||roller|t|rollQuad||
roll-lower-back|Automassage des lombaires, balles de chaque côté|Double-ball lower-back massage||p=lowerBack e=other a=rollerExt g=roll-upper-back
roll-hip-flexor|Automassage du psoas à la balle|Hip flexor massage ball||side p=hipFlexors e=other a=rollHipFlex
roll-shin|Automassage du devant du tibia au rouleau|Foam-roll shins||p=calves a=rollShin
roll-peroneal|Automassage du côté du mollet au rouleau|Foam-roll outer calves||side p=calves a=rollCalf g=roll-calf
roll-calf-one|Automassage d’un mollet, jambe croisée dessus|Single-leg calf roll||side p=calves a=rollCalf g=roll-calf
roll-ham-ball|Automassage des ischios à la balle sur une chaise|Seated hamstring massage ball||side p=hamstrings e=other,bench a=ballChair g=roll-hamstring
roll-glute-ball|Automassage du fessier à la balle au mur|Wall glute massage ball||side p=glutes e=other a=wallMassageGlute g=roll-glute
roll-piriformis|Automassage du piriforme à la balle au sol|Piriformis massage ball||side p=glutes e=other a=rollGlute g=roll-glute
roll-tfl|Automassage du devant de la hanche sur le côté|Foam-roll front hip||side p=abductors,hipFlexors a=rollSide g=roll-it-band
roll-triceps|Automassage du triceps au rouleau|Foam-roll triceps||side p=triceps a=rollLat g=roll-lat
roll-forearm|Automassage de l’avant-bras à la balle|Forearm massage ball||side p=forearms e=other,bench a=rollForearm
roll-neck|Automassage de la nuque, balles sous le crâne|Suboccipital massage balls||p=neck e=other a=chinTuckLying g=neck-tuck-lying
roll-chest|Automassage des pectoraux au rouleau au sol|Foam-roll chest||side p=chest a=rollChest g=ball-chest
roll-trap-ball|Automassage du trapèze à la balle contre un mur|Upper-trap massage ball||side p=traps e=other a=wallMassageBack g=ball-upper-back
roll-stick-quad|Automassage des cuisses au bâton|Massage-stick quads||p=quads e=other,bench a=stickThigh
roll-stick-calf|Automassage des mollets au bâton|Massage-stick calves||p=calves e=other,bench a=stickCalf g=roll-stick-quad
roll-foot-roller|Voûte du pied sur petit rouleau|Foot roller||side p=calves e=other,bench a=footBallSeat g=ball-foot
massage-gun-legs|Pistolet de massage sur les cuisses|Massage gun on quads||side p=quads e=other,bench a=stickThigh g=roll-stick-quad
@yoga|mobility|hamstrings||bodyweight|t|mountain||
yoga-mountain|Posture de la montagne|Mountain pose||p=abs s=glutes a=mountain
yoga-mountain-arms|Posture du palmier, bras levés|Upward salute||p=lats,abs s=frontDelts a=palmTree
yoga-half-moon-stand|Demi-lune debout, bras levés|Standing crescent||side p=obliques,lats a=crescentSide
yoga-chair|Posture de la chaise|Chair pose||p=quads,glutes s=frontDelts,lowerBack a=chairPose
yoga-chair-twist|Posture de la chaise en torsion|Revolved chair pose||side p=quads,obliques s=glutes a=chairTwistPose g=yoga-chair
yoga-eagle|Posture de l’aigle|Eagle pose||side p=glutes,abductors s=quads,upperBack a=eagle
yoga-tree|Posture de l’arbre|Tree pose||side p=adductors,abductors s=calves,abs a=tree
yoga-dancer|Posture du danseur|Dancer pose||side p=quads,hipFlexors s=chest,glutes a=dancer
yoga-warrior-1|Guerrier I|Warrior I||side p=quads,hipFlexors s=calves,frontDelts a=warrior1
yoga-warrior-2|Guerrier II|Warrior II||side p=quads,adductors s=sideDelts,glutes a=warrior2
yoga-warrior-3|Guerrier III|Warrior III||side p=hamstrings,glutes s=lowerBack,abs a=warrior3
yoga-warrior-reverse|Guerrier inversé|Reverse warrior||side p=obliques,adductors s=quads,lats a=warriorRev g=yoga-warrior-2
yoga-warrior-humble|Guerrier humble|Humble warrior||side p=hipFlexors,glutes s=quads,frontDelts a=humble g=yoga-warrior-1
yoga-side-angle|Angle latéral étiré|Extended side angle||side p=adductors,obliques s=quads,lats a=sideAngle
yoga-side-angle-twist|Angle latéral en torsion|Revolved side angle||side p=obliques,hipFlexors s=quads a=lungeTwist g=yoga-side-angle
yoga-triangle|Posture du triangle|Triangle pose||side p=hamstrings,obliques s=adductors a=triangle
yoga-triangle-twist|Triangle en torsion|Revolved triangle||side p=hamstrings,obliques s=abductors a=triangleTwist g=yoga-triangle
yoga-pyramid|Posture de la pyramide|Pyramid pose||side s=calves a=pyramidPose
yoga-half-moon|Posture de la demi-lune|Half moon pose||side p=abductors,glutes s=hamstrings,obliques a=halfMoon
yoga-half-moon-twist|Demi-lune en torsion|Revolved half moon||side p=hamstrings,obliques s=glutes a=halfMoonTwist g=yoga-half-moon
yoga-standing-big-toe|Main au gros orteil, debout|Standing hand-to-big-toe||side s=hipFlexors,quads a=bigToe
yoga-crescent-lunge|Fente haute, bras levés|High crescent lunge||side p=hipFlexors,quads s=glutes a=crescentLunge
yoga-low-lunge|Fente basse, bras levés|Low lunge||side p=hipFlexors s=quads a=lowLunge
yoga-lunge-twist-prayer|Fente en torsion, mains jointes|Prayer twist||side p=obliques,hipFlexors s=quads a=lungeTwist g=yoga-side-angle
yoga-goddess|Posture de la déesse|Goddess pose||p=adductors,quads s=glutes a=goddess
yoga-half-lift|Demi-flexion, dos plat|Half lift||s=lowerBack a=halfLift
yoga-big-toe-fold|Pince debout, gros orteils tenus|Big toe pose||s=calves a=forwardFold g=stretch-forward-fold
yoga-dolphin|Posture du dauphin|Dolphin pose||p=frontDelts,hamstrings s=upperBack,calves a=dolphin
yoga-three-leg-dog|Chien tête en bas, une jambe levée|Three-legged downward dog||side p=hamstrings,glutes s=frontDelts,calves a=threeDog
yoga-dog-knee|Chien tête en bas, genou vers le nez|Downward dog knee to nose||h=plankMove t=compound side m=r p=abs s=frontDelts,hipFlexors a=dogKnee
yoga-wild-thing|Chien retourné|Wild thing||side p=chest,hipFlexors s=frontDelts,glutes a=wildThing
yoga-chaturanga|Bâton à quatre appuis|Chaturanga||h=pushup t=hold p=triceps,chest s=abs,frontDelts a=lowPush
yoga-knees-chest-chin|Genoux, poitrine, menton|Knees-chest-chin pose||p=chest,upperBack s=triceps a=kneesChestChin
yoga-side-plank-tree|Planche latérale, pied sur la cuisse|Side plank tree||h=sidePlank t=hold side p=obliques,abductors s=frontDelts a=sidePlankTree
yoga-side-plank-toe|Planche latérale, orteil tenu|Side plank big toe hold||h=sidePlank t=hold side p=obliques,hamstrings s=frontDelts,abductors a=sidePlankToe g=yoga-side-plank-tree
yoga-boat|Posture du bateau|Boat pose||h=hollow t=hold p=abs,hipFlexors s=quads a=seatVLong
yoga-half-boat|Demi-bateau|Low boat pose||h=hollow t=hold p=abs s=hipFlexors a=hollowLow g=yoga-boat
yoga-staff|Posture du bâton assis|Staff pose||p=hamstrings,abs s=lowerBack a=staff
yoga-head-knee-twist|Tête au genou en torsion|Revolved head-to-knee pose||side p=obliques,hamstrings s=adductors,lats a=straddleSide g=stretch-seated-fold-one
yoga-marichi-twist|Torsion assise de Marichi|Marichi’s twist||side p=obliques s=hamstrings,lowerBack a=seatedTwist g=stretch-seated-twist
yoga-marichi-fold|Pince de Marichi|Marichi’s forward bend||side p=hamstrings,glutes s=lowerBack a=seatedFoldOne g=stretch-seated-fold-one
yoga-cow-face|Posture de la tête de vache|Cow face pose||side p=glutes,triceps s=frontDelts,abductors a=cowFace
yoga-heron|Posture du héron|Heron pose||side p=hamstrings s=calves a=heron
yoga-compass|Posture de la boussole|Compass pose||side p=hamstrings,obliques s=adductors a=compass
yoga-lotus|Posture du lotus|Lotus pose||p=abductors,glutes a=lotus
yoga-half-lotus|Demi-lotus|Half lotus||side p=abductors,glutes a=lotus g=yoga-lotus
yoga-easy|Assis en tailleur|Easy pose||p=abductors s=lowerBack a=lotus
yoga-hero|Posture du héros|Hero pose||p=quads s=calves a=hero
yoga-thunderbolt|Assis sur les talons|Thunderbolt pose||p=quads,calves a=hero g=yoga-hero
yoga-lion|Posture du lion|Lion pose||p=neck s=- a=lion
yoga-gate|Posture de la porte|Gate pose||side p=obliques,adductors s=lats a=gate
yoga-camel-half|Demi-chameau|Half camel||side p=hipFlexors,chest s=quads a=camelHalf g=stretch-camel
yoga-king-pigeon|Pigeon royal|King pigeon||side p=hipFlexors,quads s=chest,glutes a=pigeonKing g=stretch-pigeon
yoga-locust|Posture de la sauterelle|Locust pose||h=superman t=hold p=lowerBack,glutes s=upperBack a=locust
yoga-locust-one|Demi-sauterelle|Half locust||h=superman t=hold side p=glutes,lowerBack s=hamstrings a=proneOneLeg g=yoga-locust
yoga-bow|Posture de l’arc|Bow pose||p=quads,chest s=hipFlexors,lowerBack a=bow
yoga-bow-half|Demi-arc|Half bow||side p=quads,hipFlexors s=lowerBack a=bowHalf g=yoga-bow
yoga-extended-puppy-one|Chiot, un bras plié|Single-arm puppy pose||side p=lats,frontDelts s=upperBack a=puppy g=stretch-puppy
yoga-wheel-one|Pont complet, une jambe levée|One-legged wheel||side p=chest,glutes s=frontDelts,hipFlexors a=wheelOne g=stretch-bridge
yoga-fish|Posture du poisson|Fish pose||p=chest,neck s=upperBack a=fish
yoga-shoulder-stand|Posture de la chandelle|Shoulder stand||p=abs,upperBack s=neck a=shoulderStand
yoga-shoulder-stand-leg|Chandelle, une jambe descendue|One-legged shoulder stand||side p=abs,hamstrings s=upperBack a=shoulderStandOne g=yoga-shoulder-stand
yoga-plow|Posture de la charrue|Plow pose||p=hamstrings,lowerBack s=upperBack,neck a=plow
yoga-plow-knees|Genoux vers les oreilles|Knees-to-ears pose||p=lowerBack,upperBack s=neck a=plowKnees g=yoga-plow
yoga-reclined-big-toe|Main au gros orteil, allongé|Reclining hand-to-big-toe||side s=calves g=stretch-hamstring-lying a=hamWall
yoga-reclined-big-toe-side|Jambe tendue sur le côté, allongé|Reclining side leg stretch||side p=adductors s=hamstrings a=legOpenLying
yoga-reclined-twist-eagle|Torsion allongé, jambes en aigle|Eagle-legged supine twist||side p=obliques,glutes s=lowerBack a=wiperBent g=stretch-spinal-twist
yoga-corpse|Posture du cadavre, relaxation|Corpse pose||h=breath p=abs a=corpse
yoga-sun-a|Salutation au soleil A|Sun salutation A||m=r h=flow p=hamstrings,chest s=frontDelts,abs a=sunA
yoga-sun-b|Salutation au soleil B|Sun salutation B||m=r h=flow p=quads,chest s=hamstrings,frontDelts,abs a=sunB g=yoga-sun-a
yoga-moon|Salutation à la lune|Moon salutation||m=r h=flow p=adductors,obliques s=quads a=moonFlow
yoga-vinyasa|Enchaînement planche, chien tête en haut, chien tête en bas|Vinyasa flow||m=r h=flow p=chest,abs s=frontDelts,hamstrings a=vinyasa g=yoga-sun-a
yoga-crow-side|Corbeau de côté|Side crow||h=handstand t=hold side p=frontDelts,obliques s=triceps,abs a=sideCrow g=crow-pose
yoga-crane|Posture de la grue, bras tendus|Crane pose||h=handstand t=hold p=frontDelts,abs s=triceps,forearms a=crane g=crow-pose
yoga-crow-one|Corbeau, une jambe tendue|One-legged crow||h=handstand t=hold side p=frontDelts,abs s=triceps,glutes a=flyingCrow g=crow-pose
yoga-flying-pigeon|Pigeon volant|Flying pigeon||h=handstand t=hold side p=frontDelts,glutes s=abs,triceps a=flyingCrow
yoga-eight-angle|Posture des huit angles|Eight-angle pose||h=handstand t=hold side p=frontDelts,adductors s=abs,triceps a=eightAngle
yoga-firefly|Posture de la luciole|Firefly pose||h=handstand t=hold p=frontDelts,hipFlexors s=triceps,adductors,abs a=firefly
yoga-scale|Posture de la balance|Scale pose||h=lsit t=hold p=abs,triceps s=hipFlexors a=scalePose
yoga-tolasana-tuck|Assis levé sur les mains, chevilles croisées|Cross-ankle lift-off||h=lsit t=hold p=abs,triceps s=frontDelts a=scalePose g=yoga-scale
yoga-forearm-balance|Équilibre du paon sur les avant-bras|Feathered peacock pose||h=handstand t=hold p=frontDelts s=upperBack,abs,triceps a=forearmStand g=handstand-forearm
yoga-scorpion-forearm|Scorpion sur les avant-bras|Forearm scorpion||h=handstand t=hold p=frontDelts,lowerBack s=upperBack,chest a=scorpionStand
yoga-half-handstand|Demi-équilibre, pieds au mur|L-shaped handstand||h=handstand t=hold p=frontDelts s=triceps,abs,hamstrings a=lHandstand g=handstand-hold-chest
yoga-sphinx-seal|Posture du phoque|Seal pose||p=abs s=lowerBack,chest a=cobra g=stretch-cobra
yoga-dragon|Dragon, fente basse longue|Dragon pose||side p=hipFlexors s=quads a=lowLungeHands g=yoga-low-lunge
`
