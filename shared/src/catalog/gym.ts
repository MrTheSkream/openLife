// Calisthenics, bars, rings, straps, floor skills and crawls. See build.ts for how to read the table.
export default `
@pullup|compound|lats|biceps,upperBack,forearms|pullupBar,bodyweight|r|pullup||pull-up
pull-up-behind-neck|Tractions nuque|Behind-the-neck pull-up||a=pullupBehind
pull-up-sternum|Tractions buste renversé, sternum à la barre|Sternum pull-up|. pause|p=upperBack,lats s=biceps,forearms a=pullupSternum
pull-up-mixed|Tractions prise mixte|Mixed-grip pull-up||side a=chinup
pull-up-rope|Tractions à la corde|Rope pull-up||p=lats,forearms s=biceps,upperBack e=other,bodyweight a=chinup
pull-up-fingertip|Tractions sur réglettes|Fingerboard pull-up||p=lats,forearms s=biceps,upperBack e=other,bodyweight a=pullup
pull-up-fat|Tractions sur barre épaisse|Thick-bar pull-up|. pause|p=lats,forearms s=biceps,upperBack
pull-up-clap|Tractions claquées|Clapping pull-up||t=power a=pullupHigh
pull-up-knee-raise|Tractions avec montée de genoux|Pull-up with knee raise||s=biceps,abs,hipFlexors a=pullupKnee
pull-up-toes-bar|Traction puis pieds à la barre|Pull-up to toes-to-bar||s=biceps,abs,hipFlexors a=pullupToes
pull-up-around|Tractions en cercle autour de la barre|Around-the-world pull-up||side a=pullupArcher
pull-up-uneven|Tractions, une main plus basse à la serviette|Uneven towel pull-up||side e=pullupBar,bodyweight,other a=pullupOne
pull-up-wall|Tractions face à un mur|Wall-facing pull-up||a=pullupWallFace
pull-up-low-bar|Tractions à la barre basse, pieds au sol|Low-bar assisted pull-up||s=biceps,upperBack a=pullupLowBar
pull-up-kipping-ctb|Tractions avec élan, poitrine à la barre|Kipping chest-to-bar pull-up||t=power s=biceps,upperBack,abs a=pullupKipHigh g=pull-up-kipping
pull-up-butterfly|Tractions papillon|Butterfly pull-up||t=power s=biceps,upperBack,abs a=pullupKip g=pull-up-kipping
pull-up-strict-l-chin|Tractions supination jambes à l’équerre|L-sit chin-up||p=lats,biceps s=upperBack,abs,hipFlexors a=chinupL g=pull-up-l-sit
pull-up-eccentric-weighted|Descente lestée après montée assistée|Weighted eccentric pull-up||e=pullupBar,plate m=w h=negative a=pullupNegative g=pull-up-negative
chin-up-one-arm|Tractions supination à un bras|One-arm chin-up|. neg assist|side p=lats,biceps s=upperBack,forearms a=pullupOne g=chin-up
chin-up-wide|Tractions supination prise large|Wide-grip chin-up||p=lats,biceps s=upperBack,forearms a=chinup g=chin-up
chin-up-behind|Curl des biceps suspendu|Pelican chin curl||t=isolation p=biceps s=lats,forearms a=barCurl g=chin-up
ring-pull-up-neutral|Tractions aux anneaux prise neutre|Neutral-grip ring pull-up|. w|e=rings,bodyweight a=ringPullup g=pull-up-ring
ring-pull-up-archer|Tractions archer aux anneaux|Ring archer pull-up||side e=rings,bodyweight a=pullupArcherRing g=pull-up-ring
ring-pull-up-l|Tractions aux anneaux à l’équerre|Ring L-sit pull-up||e=rings,bodyweight s=biceps,abs,hipFlexors a=ringPullupL g=pull-up-ring
ring-chin-up-rotate|Tractions aux anneaux avec rotation des mains|Rotating ring pull-up||e=rings,bodyweight a=ringPullup g=pull-up-ring
rope-climb-legless|Grimper à la corde sans les jambes|Legless rope climb||h=ropeClimb e=other a=ropeClimbArms g=rope-climb
rope-climb-l|Grimper à la corde en équerre|L-sit rope climb||h=ropeClimb e=other s=biceps,abs,hipFlexors a=ropeClimbL g=rope-climb
rope-climb-lying|Se hisser à la corde depuis le sol|Lying rope pull-up||h=ropeClimb e=other s=biceps,upperBack,abs a=ropeLying g=rope-climb
peg-board|Montée de planche à chevilles|Pegboard climb||h=ropeClimb e=other p=lats,forearms s=biceps,upperBack a=pegBoard
salmon-ladder|Montée d’échelle à saumon|Salmon ladder||h=muscleUp t=power e=other p=lats,biceps s=abs,forearms,upperBack a=pullupHigh
@scapPull|isolation|upperBack,lats|traps|pullupBar|r|scapPull||scapular-pull-up
scapular-pull-up-ring|Tractions scapulaires aux anneaux|Ring scapular pull-up||e=rings a=ringScap
scapular-row|Rowing scapulaire en suspension basse|Scapular inverted row||p=upperBack s=rearDelts,traps e=bodyweight,pullupBar/rings a=scapRow
scapular-dip|Dips scapulaires|Scapular dip||p=traps,lats s=- e=dipBars a=scapDip
@muscleUp|power|lats,triceps|chest,biceps|pullupBar,bodyweight|r|muscleup||muscle-up
muscle-up-kipping|Muscle-up avec élan|Kipping muscle-up||a=muscleupKip
muscle-up-jumping|Muscle-up sauté|Jumping muscle-up||s=chest,biceps,quads a=muscleupJump
muscle-up-weighted|Muscle-up lesté|Weighted muscle-up||e=pullupBar,plate m=w
muscle-up-ring-kipping|Muscle-up aux anneaux avec élan|Kipping ring muscle-up||e=rings,bodyweight a=muscleupRing g=ring-muscle-up
muscle-up-ring-negative|Muscle-up aux anneaux en négatif|Negative ring muscle-up||t=compound h=negative e=rings,bodyweight a=muscleupRing g=ring-muscle-up
muscle-up-ring-transition|Passage du muscle-up aux anneaux, pieds au sol|Feet-assisted ring transition||t=compound e=rings,bodyweight a=ringTransition g=ring-muscle-up
muscle-up-bar-transition|Passage du muscle-up à la barre basse|Low-bar muscle-up transition||t=compound a=barTransition
pull-over-bar|Renversement à la barre|Bar pullover||p=lats,abs s=biceps,hipFlexors a=barPullover
back-hip-circle|Tour arrière au bassin|Back hip circle||p=abs,triceps s=lats,hipFlexors a=hipCircleBar
glide-kip|Bascule à la barre|Glide kip||p=lats,abs s=triceps,hipFlexors a=glideKip
dip-ring-muscle-turn|Dips aux anneaux, mains tournées vers l’extérieur|Rings-turned-out dip||t=compound h=dip p=triceps,chest s=frontDelts,abs e=rings,bodyweight a=ringDip g=dip-ring
@hang|hold|forearms|lats|pullupBar,bodyweight|t|hang||dead-hang
hang-weighted|Suspension lestée|Weighted dead hang||e=pullupBar,plate m=t
hang-mixed|Suspension prise mixte|Mixed-grip hang||side
hang-wide|Suspension prise large|Wide-grip hang|. w|a=hangWide
hang-false-grip|Suspension en fausse prise|False-grip hang||e=rings/pullupBar
hang-fat|Suspension sur barre épaisse|Thick-bar hang||
hang-ring|Suspension aux anneaux|Ring hang|. w|e=rings a=ringHang
hang-knees-up|Suspension genoux levés|Knee-tuck hang||p=forearms,abs s=lats,hipFlexors a=hangTuck
hang-inverted|Suspension tête en bas, corps droit|Inverted hang||p=lats,abs s=forearms,traps e=rings/pullupBar a=invHang
hang-german|Suspension arrière, épaules ouvertes|German hang||h=skinCat p=chest,frontDelts s=biceps,lats e=rings/pullupBar a=germanHang
hang-one-arm-assisted|Suspension à un bras, pieds en appui|Foot-assisted one-arm hang||side a=hangOneFoot
flexed-hang-chin|Suspension bras fléchis paumes vers soi|Flexed-arm chin-up hold||p=lats,biceps s=upperBack,forearms a=flexHang g=flexed-arm-hang
flexed-hang-90|Maintien à mi-traction, coudes à 90 degrés|90-degree pull-up hold||p=lats,biceps s=upperBack,forearms a=hang90 g=flexed-arm-hang
hang-half-crimp|Suspension sur réglette, doigts semi-arqués|Half-crimp hang||e=other g=fingerboard-hang
hang-open-hand|Suspension sur réglette, doigts tendus|Open-hand hang||e=other g=fingerboard-hang
hang-sloper|Suspension sur prise ronde|Sloper hang||e=other g=fingerboard-hang
hang-pinch|Suspension sur prise pincée|Pinch-block hang||e=other g=fingerboard-hang
hang-two-finger|Suspension sur trou à deux doigts|Two-finger pocket hang||e=other g=fingerboard-hang
monkey-bars|Déplacement suspendu d’un barreau à l’autre|Monkey bars||t=compound p=lats,forearms s=biceps,abs a=monkeyBars
campus-board|Montée de réglettes sans les pieds|Campus board||t=power p=lats,forearms s=biceps,upperBack e=other a=monkeyBars
@lever|hold|lats|abs,upperBack|pullupBar/rings,bodyweight|t|frontLever||front-lever
front-lever-negative|Descente en front lever|Negative front lever||t=compound m=r a=frontLeverNeg
front-lever-tuck-raise|Montées en front lever groupé|Tuck front lever raise||t=compound m=r a=frontLeverTuckRaise
front-lever-row-adv|Tirage en front lever dos plat|Advanced tuck front lever row||t=compound m=r s=abs,upperBack,biceps a=frontLeverRowAdv
front-lever-band|Front lever avec élastique|Band-assisted front lever||e=pullupBar/rings,band a=frontLever+bodyBand
front-lever-half|Front lever, une jambe pliée|Half-lay front lever||side a=frontLeverOne
front-lever-touch|Front lever éclair, montée et retenue|Front lever touch||t=power a=frontLeverRaise
back-lever-adv|Back lever groupé dos plat|Advanced tuck back lever||h=backLever p=lats,chest s=frontDelts,biceps,abs a=backLeverAdv g=back-lever
back-lever-straddle|Back lever jambes écartées|Straddle back lever||h=backLever p=lats,chest s=frontDelts,biceps,abs a=backLever g=back-lever
back-lever-one-leg|Back lever une jambe tendue|One-leg back lever||h=backLever side p=lats,chest s=frontDelts,biceps,abs a=backLeverOne g=back-lever
back-lever-pull|Remontée du back lever à la suspension renversée|Back lever pull-out||h=backLever t=compound m=r p=lats,chest s=frontDelts,abs a=backLeverPull g=back-lever
human-flag-straddle|Drapeau jambes écartées|Straddle human flag||h=flag p=obliques,lats s=frontDelts,abs side e=pullupBar,bodyweight a=humanFlag g=human-flag
human-flag-raise|Montées en drapeau|Human flag raise||h=flag t=compound m=r p=obliques,lats s=frontDelts,abs side e=pullupBar,bodyweight a=humanFlagRaise g=human-flag
iron-cross-assisted|Croix de fer avec élastique|Band-assisted iron cross||h=ringStrength p=lats,chest s=biceps,frontDelts e=rings,band a=ironCross+bodyBand
iron-cross|Croix de fer|Iron cross||h=ringStrength p=lats,chest s=biceps,frontDelts e=rings a=ironCross
maltese-hold|Hirondelle aux anneaux|Maltese||h=ringStrength p=frontDelts,chest s=biceps,abs e=rings a=maltese
victorian-row|Tirage aux anneaux, corps à l’horizontale|Straddle front lever pull||t=compound m=r s=abs,upperBack,biceps e=rings g=front-lever-row a=frontLeverPullRing
@invertedRow|compound|upperBack,lats|biceps,rearDelts|bodyweight,pullupBar/barbell/smith|r|invertedRow||inverted-row
inverted-row-archer|Traction australienne archer|Archer inverted row||side a=invertedRowArcher
inverted-row-one-leg|Traction australienne une jambe levée|Single-leg inverted row|. pause|side s=biceps,rearDelts,glutes a=invertedRow+leg
inverted-row-towel|Traction australienne à la serviette|Towel inverted row||p=upperBack,forearms s=lats,biceps
inverted-row-chin|Traction australienne menton à la barre|High inverted row|. pause|p=upperBack,rearDelts s=biceps,lats a=invertedRow
inverted-row-dips-bars|Traction australienne entre deux barres|Parallel-bar inverted row||e=bodyweight,dipBars
inverted-row-explosive|Traction australienne explosive|Explosive inverted row||t=power
inverted-row-hold|Maintien en haut de traction australienne|Inverted row hold||t=hold m=t a=invRowHold
inverted-row-typewriter|Traction australienne en machine à écrire|Typewriter inverted row||a=invertedRowArcher
ring-row-feet|Tirage aux anneaux pieds surélevés|Feet-elevated ring row|. pause|e=rings,bench a=ringRowFeet g=ring-row
ring-row-one|Tirage aux anneaux à un bras|Single-arm ring row|. pause|side e=rings a=ringRow+one g=ring-row
ring-row-wide|Tirage aux anneaux coudes écartés|Elbows-out ring row|. pause|e=rings p=rearDelts,upperBack s=biceps,traps a=ringRow g=ring-row
trx-row-archer|Tirage archer aux sangles|Suspension archer row||side e=straps a=ringRow g=trx-row
trx-row-feet|Tirage aux sangles pieds surélevés|Feet-elevated suspension row||e=straps,bench a=ringRowFeet g=trx-row
trx-power-pull|Tirage explosif à un bras aux sangles|Suspension power pull||side t=power e=straps s=biceps,obliques,abs a=ringRow+one g=trx-row
trx-high-row|Tirage haut aux sangles|Suspension high row||e=straps p=rearDelts,upperBack s=biceps,traps a=ringFacePull g=trx-row
@pushup|compound|chest|triceps,frontDelts,abs|bodyweight|r|pushup||push-up
push-up-lateral|Pompes avec déplacement latéral|Lateral walking push-up||s=triceps,frontDelts,obliques
push-up-walkout|Marche des mains puis pompe|Walkout push-up||s=triceps,frontDelts,abs a=walkoutPushup
push-up-one-knee|Pompes avec genou sous la poitrine|Push-up with knee tuck||s=triceps,abs,hipFlexors a=pushupKnee
push-up-leg-raise|Pompes avec levée de jambe|Push-up with leg raise||s=triceps,frontDelts,glutes a=pushupLeg
push-up-jack|Pompes avec écarts de jambes sautés|Jack push-up||t=power s=triceps,frontDelts,cardio a=plankJackPush
push-up-superman|Pompes Superman|Superman push-up||t=power a=supermanPushup
push-up-aztec|Pompes aztèques|Aztec push-up||t=power a=aztecPushup
push-up-triple-clap|Pompes à triple claquement|Triple-clap push-up||t=power a=clapPushup
push-up-clap-behind|Pompes claquées dans le dos|Behind-the-back clap push-up||t=power a=clapPushup
push-up-depth|Pompes en contrebas avec rebond|Depth push-up||t=power e=bodyweight,bench a=depthPushup
push-up-plyo-box|Pompes sautées sur supports|Box plyo push-up||t=power e=bodyweight,bench a=plyoBoxPushup
push-up-around|Pompes en tournant sur soi|Clock push-up||s=triceps,frontDelts,obliques
push-up-elbows-out|Pompes coudes ouverts, mains hautes|Elbows-out push-up|. pause|s=frontDelts,triceps
push-up-cobra|Pompes cobra, bassin au sol|Cobra push-up||t=mobility p=triceps,lowerBack s=chest,frontDelts a=cobraPush
push-up-floor-bars|Pompes sur poignées|Push-up handles|. pause w|e=bodyweight,other a=handlesPushup
push-up-parallette-deep|Pompes profondes entre deux supports|Deep push-up between supports||e=bodyweight,bench/other a=deepPushup g=push-up-def
push-up-forward-lean|Pompes en appui avant, épaules avancées|Forward-lean push-up||p=frontDelts,chest s=triceps,abs a=pseudoPushup g=push-up-pseudo-planche
push-up-plank-elbow|Pompes des avant-bras aux mains|Elbow push-up||p=triceps s=frontDelts,abs a=sphinxPushup g=push-up-sphinx
push-up-ring-rto|Pompes aux anneaux, mains tournées|Rings-turned-out push-up||e=bodyweight,rings a=ringPushup g=push-up-ring
push-up-ring-pseudo|Pompes pseudo-planche aux anneaux|Ring pseudo planche push-up||p=frontDelts,chest s=triceps,abs e=bodyweight,rings a=ringPseudo g=push-up-ring
push-up-ring-feet|Pompes aux anneaux pieds surélevés|Feet-elevated ring push-up|. pause|e=bodyweight,rings,bench a=ringPushupFeet g=push-up-ring
push-up-ring-fly-combo|Pompe puis écarté aux anneaux|Ring push-up to fly||e=bodyweight,rings a=ringPushFly g=ring-fly
push-up-trx-one-leg|Pompes aux sangles sur une jambe|Single-leg suspension push-up||side e=bodyweight,straps s=triceps,abs,glutes a=ringPushup+leg g=push-up-trx
push-up-trx-archer|Pompes archer aux sangles|Suspension archer push-up||side e=bodyweight,straps a=ringPushup g=push-up-trx
push-up-trx-atomic|Pompes et ramené de genoux, pieds aux sangles|Atomic push-up||e=bodyweight,straps s=triceps,abs,hipFlexors a=atomicPushup g=push-up-trx-feet
push-up-trx-pike|Pompe puis montée de bassin, pieds aux sangles|Suspension push-up to pike||e=bodyweight,straps s=triceps,abs,frontDelts a=atomicPike g=push-up-trx-feet
push-up-trx-one-foot|Pompes, un seul pied dans la sangle|One-foot suspended push-up||side e=bodyweight,straps a=pushStrapOne g=push-up-trx-feet
push-up-ball-hands|Pompes mains sur swiss ball|Stability-ball hands push-up|. pause close|e=bodyweight,ball s=triceps,abs,frontDelts a=ballHandsPushup
push-up-two-balls|Pompes mains sur deux médecine-balls|Two-ball push-up||e=bodyweight,ball s=triceps,abs,frontDelts a=ballPushupTwo g=push-up-medball
push-up-medball-close|Pompes serrées sur un médecine-ball|Close-grip medicine-ball push-up||e=bodyweight,ball p=triceps,chest s=frontDelts,abs a=ballPushupTwo g=push-up-medball
push-up-medball-roll|Pompes en passant le ballon d’une main à l’autre|Medicine-ball crossover push-up||e=bodyweight,ball s=triceps,abs,obliques a=ballPushup g=push-up-medball
push-up-bosu|Pompes sur BOSU, côté plat en haut|BOSU push-up|. pause|e=bodyweight,bosu a=bosuPushup
push-up-bosu-dome|Pompes sur le dôme du BOSU|BOSU dome push-up||e=bodyweight,bosu a=bosuDomePushup g=push-up-bosu
push-up-bosu-feet|Pompes pieds sur BOSU|BOSU decline push-up||e=bodyweight,bosu a=bosuFeetPushup g=push-up-bosu
push-up-slider|Pompes avec une main qui glisse devant|Slider reach push-up||side e=bodyweight,other s=triceps,abs,lats a=sliderPushup
push-up-slider-side|Pompes avec une main qui glisse sur le côté|Slider side push-up||side e=bodyweight,other a=sliderFly g=push-up-slider
push-up-slider-pike|Pompe puis montée de bassin sur patins|Slider push-up to pike||e=bodyweight,other s=triceps,abs,frontDelts a=sliderPikePush g=push-up-slider
push-up-hold-low|Maintien en bas de pompe|Low push-up hold||t=hold m=t a=lowPush
push-up-hold-mid|Maintien à mi-pompe|Half-way push-up hold||t=hold m=t a=lowPush g=push-up-hold-low
push-up-wide-ring|Pompes larges aux anneaux|Wide ring push-up||e=bodyweight,rings a=ringPushup g=push-up-ring
push-up-crocodile|Marche du crocodile, au ras du sol|Crocodile walk push-up||h=crawl s=triceps,frontDelts,obliques a=lowCrawl
push-up-down-dog|Pompe puis chien tête en bas|Push-up to downward dog||p=chest,frontDelts s=triceps,hamstrings a=pushDog
push-up-knees-incline|Pompes à genoux mains surélevées|Kneeling incline push-up|. pause|s=triceps,frontDelts e=bodyweight,bench a=kneeInclinePushup g=push-up-knees
push-up-knees-explosive|Pompes explosives sur les genoux|Explosive knee push-up||t=power s=triceps,frontDelts a=kneeClapPushup g=push-up-knees
push-up-knees-one|Pompes à un bras sur les genoux|One-arm knee push-up||side s=triceps,frontDelts,obliques a=kneePushupOne g=push-up-one-arm
push-up-planche-adv|Pompes en planche groupée dos plat|Advanced tuck planche push-up||p=frontDelts,chest s=triceps,abs a=planchePushup g=push-up-planche
push-up-planche-straddle|Pompes en planche jambes écartées|Straddle planche push-up||p=frontDelts,chest s=triceps,abs a=planchePushFull g=push-up-planche
push-up-planche-full|Pompes en planche libre|Full planche push-up||p=frontDelts,chest s=triceps,abs a=planchePushFull g=push-up-planche
push-up-90|Pompes à 90 degrés, de l’équilibre à la planche|90-degree push-up||p=frontDelts,chest s=triceps,abs a=push90
bridge-push-up|Pompes en pont|Bridge push-up||p=triceps,frontDelts s=glutes,lowerBack a=bridgePush
bear-push-up|Pompes en position de l’ours|Bear push-up||s=triceps,abs,quads a=bearPushup
handstand-push-up-box|Pompes piquées, pieds sur une boîte haute|Box handstand push-up||h=hspu p=frontDelts s=triceps,traps e=bodyweight,bench a=hspuBox g=push-up-pike-elevated
handstand-push-up-wide|Pompes en équilibre, mains larges|Wide handstand push-up||h=hspu p=frontDelts s=triceps,traps a=hspu g=handstand-push-up
handstand-push-up-close|Pompes en équilibre, mains serrées|Close handstand push-up||h=hspu p=frontDelts,triceps s=traps a=hspu g=handstand-push-up
handstand-push-up-chest|Pompes en équilibre, ventre au mur|Chest-to-wall handstand push-up||h=hspu p=frontDelts s=triceps,traps a=hspuIn g=handstand-push-up
handstand-push-up-half|Pompes en équilibre, demi-amplitude|Half-range handstand push-up||h=hspu p=frontDelts s=triceps,traps a=hspu+top g=handstand-push-up
handstand-push-up-rings|Pompes en équilibre aux anneaux|Ring handstand push-up||h=hspu p=frontDelts s=triceps,traps,abs e=rings,bodyweight a=hspuRing g=handstand-push-up
handstand-push-up-one-leg|Pompes en équilibre, une jambe au mur|One-leg-supported handstand push-up||h=hspu side p=frontDelts s=triceps,abs a=hspuKip g=handstand-push-up
press-to-handstand|Montée en équilibre à la force|Press to handstand|. |h=hspu p=frontDelts s=abs,hipFlexors,traps a=pressHs
press-to-handstand-tuck|Montée en équilibre groupée|Tuck press to handstand||h=hspu p=frontDelts s=abs,triceps,traps a=pressHsTuck g=press-to-handstand
press-to-handstand-wall|Montée en équilibre, dos contre le mur|Wall-assisted press to handstand||h=hspu p=frontDelts s=abs,hipFlexors a=pressHs g=press-to-handstand
@dip|compound|chest,triceps|frontDelts|dipBars,bodyweight|r|dip||dip
dip-bar-l|Dips jambes à l’équerre|L-sit dip|. pause|s=frontDelts,abs,hipFlexors a=dipL
dip-explosive|Dips explosifs|Explosive dip||t=power
dip-knee-raise|Dips avec montée de genoux|Dip with knee raise||s=frontDelts,abs,hipFlexors a=dipKnee
dip-archer-ring|Dips archer aux anneaux|Ring archer dip||side e=rings,bodyweight a=ringDip g=dip-ring
dip-bulgarian|Dips aux anneaux, coudes ouverts|Bulgarian ring dip||e=rings,bodyweight a=ringDip g=dip-ring
dip-band|Dips avec élastique d’aide|Band-assisted dip||e=dipBars,band a=dip g=dip-assisted
dip-kipping|Dips avec élan|Kipping dip||t=power e=dipBars/rings,bodyweight a=dipKnee
dip-swinging|Dips en balancement|Swinging dip||t=power s=frontDelts,abs a=dipKnee
dip-single-bar|Dips sur une barre, corps de profil|Single-bar dip||e=pullupBar,bodyweight a=barDip g=dip-straight-bar
dip-ring-support-turn|Appui aux anneaux, mains tournées vers l’extérieur|Rings-turned-out support hold||t=hold m=t h=supportHold p=triceps,chest s=frontDelts,abs,biceps e=rings,bodyweight a=ringHold g=ring-support-hold
dip-hold-bottom|Maintien en bas de dips|Bottom dip hold||t=hold m=t h=supportHold a=dipLow g=dip-support-hold
dip-walk-bars|Marche en appui sur les barres|Parallel-bar support walk||h=supportHold t=compound p=triceps,traps s=chest,forearms a=barWalk g=dip-support-hold
dip-chair|Dips sur chaise, pieds au sol|Chair dip||h=benchDip e=bench,bodyweight p=triceps s=frontDelts,chest a=chairDip g=dip-bench
dip-floor|Dips au sol, bassin levé|Floor dip||h=benchDip e=bodyweight p=triceps s=frontDelts,glutes a=floorDip g=dip-bench
dip-bench-one-leg|Dips sur banc, une jambe levée|Single-leg bench dip||h=benchDip side e=bench,bodyweight p=triceps s=frontDelts,abs a=benchDip+leg g=dip-bench
@lsit|hold|abs,hipFlexors|triceps,quads|bodyweight|t|lsit||l-sit
l-sit-parallettes|Équerre sur petites barres|Parallette L-sit||e=dipBars/other,bodyweight a=lsitBars
l-sit-straddle|Équerre jambes écartées, mains devant|Straddle L-sit||a=lsitStraddle
l-sit-pulses|Équerre, petits battements|L-sit pulses||t=compound m=r a=lsitPulse
l-sit-tuck-extend|Équerre, extension des genoux|L-sit tuck extension||t=compound m=r a=lsitExtend
l-sit-foot-supported|Équerre, un talon au sol|Heel-assisted L-sit||side a=lsitHeel
l-sit-compression|Levées de jambes assis, mains devant|Seated pike leg lift||t=compound m=r a=seatedPikeLift
l-sit-straddle-lift|Levées de jambes assis en écart|Seated straddle leg lift||t=compound m=r s=adductors,quads a=seatedPikeLift
manna|Manna|Manna||a=vsit g=v-sit
@legRaise|compound|abs,hipFlexors||bodyweight|r|legRaise||leg-raise-lying
@hangingRaise|compound|abs,hipFlexors|forearms|pullupBar|r|hangingLegRaise||leg-raise-hanging
leg-raise-hanging-one|Relevé d’une jambe suspendu|Single-leg hanging raise||side a=hangRaiseOne
leg-raise-hanging-circle|Cercles de jambes suspendu|Hanging leg circle||s=obliques,forearms a=wiperHang
knee-raise-hanging-alt|Relevé de genoux suspendu en alternance|Alternating hanging knee raise||a=hangKneeOne g=knee-raise-hanging
knee-raise-hanging-hold|Maintien suspendu genoux à hauteur de hanche|Hanging knee tuck hold||t=hold m=t a=hangTuck g=knee-raise-hanging
knee-raise-hanging-chest|Relevé de genoux suspendu jusqu’à la poitrine|Hanging knee-to-chest raise||a=hangKneeHigh g=knee-raise-hanging
knee-to-elbow-hanging|Genoux aux coudes suspendu|Knees to elbows||s=lats,forearms a=hangKneeHigh g=toes-to-bar
toes-to-bar-kipping|Pointes de pieds à la barre avec élan|Kipping toes to bar||t=power s=lats,forearms a=toesToBarKip g=toes-to-bar
toes-to-bar-one|Un pied à la barre en alternance|Alternating toe to bar||s=lats,forearms a=hangRaiseOne g=toes-to-bar
toes-to-bar-ring|Pointes de pieds aux anneaux|Toes to rings||s=lats,forearms e=rings a=toesToRing g=toes-to-bar
leg-raise-hanging-medball|Relevé de genoux suspendu, ballon entre les pieds|Hanging knee raise with ball||e=pullupBar,ball a=hangKneeBall g=knee-raise-hanging
leg-raise-hanging-db|Relevé de genoux suspendu, haltère entre les pieds|Hanging knee raise with dumbbell||e=pullupBar,dumbbell m=w a=hangingKneeRaise+footDb g=knee-raise-hanging-w
leg-raise-straps|Relevé de genoux suspendu, coudes dans les sangles|Ab-strap knee raise||s=- e=pullupBar,straps g=knee-raise-hanging a=hangingKneeRaise+elbowStraps
leg-raise-captain-one|Relevé d’un genou à la chaise romaine|Captain’s chair single-knee raise||side s=- e=machine/dipBars a=captainOne g=knee-raise-captain
leg-raise-captain-twist|Relevé de genoux en oblique à la chaise romaine|Captain’s chair oblique raise||p=obliques,abs s=hipFlexors e=machine/dipBars a=captainKnee g=knee-raise-captain
leg-raise-dip-support|Relevé de genoux en appui aux barres|Parallel-bar knee raise||s=triceps e=dipBars a=dipKneeRaise g=knee-raise-captain
leg-raise-ring-support|Relevé de genoux en appui aux anneaux|Ring support knee raise||s=triceps,chest e=rings a=ringKneeRaise g=knee-raise-captain
candlestick-hang|Relevé jusqu’à la suspension renversée|Hanging raise to inverted||s=lats,forearms a=invertRaise
@planche|hold|frontDelts,chest|triceps,abs|bodyweight|t|planche||planche-straddle
planche-one-leg|Planche libre, une jambe tendue|One-leg planche||side a=plancheOne
planche-band|Planche libre avec élastique|Band-assisted planche||e=bodyweight,band/pullupBar a=planche+bodyBand
planche-lean-feet|Appui penché vers l’avant, pieds surélevés|Feet-elevated planche lean||e=bodyweight,bench a=plancheLeanFeet
planche-rings|Planche groupée aux anneaux|Ring tuck planche||e=rings,bodyweight a=plancheTuckRing
planche-press|Du groupé à la planche|Tuck to planche press||t=compound m=r a=planchePress
planche-elbow-lever|Planche sur les coudes|Elbow lever||h=elbowLever p=abs,lowerBack s=forearms,triceps a=elbowLever
planche-elbow-one|Planche sur un coude|One-arm elbow lever||h=elbowLever side p=abs,obliques s=forearms,lowerBack a=elbowLever
@handstand|hold|frontDelts|triceps,traps,abs|bodyweight|t|handstandWall
handstand-one-arm|Équilibre sur une main|One-arm handstand||side a=handstandOne g=handstand-free
handstand-straddle|Équilibre sur les mains jambes écartées|Straddle handstand||a=handstand g=handstand-free
handstand-tuck|Équilibre sur les mains groupé|Tuck handstand||a=handstandTuck g=handstand-free
handstand-toe-pull|Décoller les pieds du mur en équilibre|Wall handstand toe pull||t=compound m=r a=handstandToe
handstand-heel-pull|Décoller les talons du mur en équilibre|Wall handstand heel pull||t=compound m=r a=handstandToe g=handstand-toe-pull
handstand-weight-shift|Transferts d’appui en équilibre au mur|Wall handstand weight shift||t=compound m=r a=handstandTap g=handstand-shoulder-tap
handstand-box|Équilibre piqué, un pied sur une boîte|Box pike handstand||e=bodyweight,bench a=pikeHoldOne g=handstand-pike-hold
handstand-scap|Haussements d’épaules en équilibre au mur|Handstand shrug||t=isolation m=r p=traps s=frontDelts a=handstandShrug
handstand-forearm|Équilibre sur les avant-bras|Forearm stand||s=triceps,abs,upperBack a=forearmStand
handstand-forearm-wall|Équilibre sur les avant-bras contre un mur|Wall forearm stand||s=triceps,abs,upperBack a=forearmStandWall g=handstand-forearm
handstand-tripod|Équilibre sur la tête, genoux sur les coudes|Tripod headstand||s=abs,traps,neck a=tripod g=headstand
handstand-lateral-walk|Marche latérale en équilibre face au mur|Lateral wall handstand walk||t=compound a=handstandWallIn g=handstand-walk
handstand-wall-run|Course sur place en équilibre au mur|Wall handstand run||t=compound a=handstandTap g=handstand-shoulder-tap
handstand-cartwheel|Roue|Cartwheel||h=tumble t=power m=r p=frontDelts,obliques s=triceps,abs a=cartwheel
handstand-round-off|Rondade|Round-off||h=tumble t=power m=r p=frontDelts,quads s=triceps,abs a=cartwheel g=handstand-cartwheel
forward-roll|Roulade avant|Forward roll||h=tumble t=mobility m=r p=abs s=neck,quads a=forwardRoll
backward-roll|Roulade arrière|Backward roll||h=tumble t=mobility m=r p=abs s=triceps,neck a=backwardRoll
shoulder-roll|Roulade sur l’épaule|Shoulder roll||h=tumble t=mobility m=r p=abs,obliques s=glutes a=forwardRoll
kip-up|Se relever d’un coup de reins|Kip-up||h=tumble t=power m=r p=abs,glutes s=quads,frontDelts a=kipUp
rolling-stand|Rouler sur le dos puis se relever|Rolling squat to stand||h=deckSquat t=compound m=r p=quads,abs s=glutes a=deckSquat+none g=deck-squat
candlestick-roll|Chandelle roulée|Candlestick roll||h=deckSquat t=compound m=r p=abs s=quads,glutes a=candleRoll
back-bridge-walk|Descente en pont, mains au mur|Wall bridge walk-down||h=tumble t=mobility m=r p=chest,frontDelts s=glutes,abs a=bridgeWall
@crawl|compound|abs|quads,frontDelts,triceps|bodyweight|t|bearCrawl||bear-crawl
bear-crawl-backward|Marche de l’ours à reculons|Backward bear crawl||a=bearBack
bear-crawl-lateral|Marche de l’ours sur le côté|Lateral bear crawl||s=abductors,frontDelts,triceps a=bearCrawl
bear-crawl-shoulder-tap|Position de l’ours avec touches d’épaule|Bear plank shoulder tap||m=r p=abs,obliques s=frontDelts,quads a=bearTap g=bear-hold
bear-crawl-kickthrough|De l’ours à la jambe passée devant|Bear kick-through||m=r p=abs,obliques s=frontDelts,triceps,quads a=kickThrough
bear-crawl-toe-touch|De l’ours, main au pied opposé|Bear toe touch||m=r p=abs,obliques s=hamstrings,frontDelts a=bearToe g=bear-crawl-kickthrough
bear-crawl-tiger|Marche du tigre, corps bas|Tiger crawl||p=chest,abs s=triceps,frontDelts,quads a=lowCrawl g=push-up-crocodile
crab-walk-lateral|Marche du crabe sur le côté|Lateral crab walk||p=triceps,glutes s=abs,frontDelts a=crabWalk g=crab-walk
crab-reach|Position du crabe, bras tendu en l’air|Crab reach||t=mobility m=r p=glutes,frontDelts s=chest,hipFlexors,triceps a=crabReach
crab-toe-touch|Position du crabe, main au pied opposé|Crab toe touch||m=r p=abs,triceps s=glutes,hamstrings a=crabToe
crab-hip-thrust|Montées de bassin en position du crabe|Crab hip thrust||m=r p=glutes,triceps s=hamstrings,frontDelts a=crabThrust
scorpion-reach|Pied vers l’extérieur depuis le chien tête en bas|Scorpion reach||t=mobility m=r p=hipFlexors,abs s=frontDelts,glutes a=dogScorpion
ape-walk|Déplacement latéral du singe|Lateral ape walk||p=quads,frontDelts s=adductors,abs a=frogHop
frog-hop|Sauts de grenouille mains au sol|Frog hop||t=power p=quads,frontDelts s=glutes,adductors a=frogHop
duck-walk|Marche accroupie|Duck walk||h=airSquat p=quads,glutes s=calves,abs a=duckWalk
gorilla-hop|Sauts du gorille, mains au sol|Gorilla hop||t=power p=quads,frontDelts s=glutes,abs a=frogHop g=frog-hop
donkey-kick-jump|Ruades, mains au sol|Donkey kick jump||t=power p=frontDelts,abs s=glutes,quads a=donkeyJump
caterpillar-walk|Marche des pieds jusqu’aux mains|Toe walk-in||h=inchworm t=mobility m=r p=hamstrings,abs s=calves,frontDelts a=inchworm g=inchworm
inchworm-push-up|Marche des mains avec pompe|Inchworm push-up||h=inchworm m=r p=abs,chest s=triceps,hamstrings a=walkoutPushup g=inchworm
seal-walk|Marche du phoque, jambes tirées|Seal walk||p=triceps,abs s=frontDelts,chest a=sealWalk
seal-walk-slider|Marche en planche, pieds sur patins|Slider plank walk||e=other,bodyweight p=abs,frontDelts s=triceps,chest a=plankWalkSlide g=seal-walk
lizard-crawl|Marche du lézard|Lizard crawl||p=chest,abs s=triceps,hipFlexors,obliques a=lowCrawl g=push-up-crocodile
army-crawl|Ramper sur les avant-bras|Army crawl||p=abs,upperBack s=triceps,hipFlexors a=armyCrawl
shrimp-crawl|Déplacement en crevette au sol|Shrimping||p=obliques,abs s=glutes,hamstrings a=shrimpMove
butt-scoot|Avancer assis sur les fesses|Seated butt walk||p=obliques s=abs,hipFlexors a=buttWalk
wall-climb-facing|Marche des pieds au mur, mains fixes|Wall plank walk-up||h=wallHold m=r p=abs,frontDelts s=triceps a=wallWalk g=wall-walk
beast-to-crab|Du quadrupède au crabe en tournant|Bear to crab turn||t=mobility m=r p=abs,obliques s=frontDelts,glutes a=kickThrough g=bear-crawl-kickthrough
side-kickthrough|Jambe passée sous le corps, bras levé|Side kick-through||m=r p=obliques,abs s=frontDelts,hipFlexors a=kickThrough g=bear-crawl-kickthrough
@singleSquat|compound|quads,glutes|abs|bodyweight|r|pistol|s|pistol-squat
pistol-squat-trx|Squat sur une jambe aux sangles|Suspension pistol squat||e=bodyweight,straps a=pistolAssist g=pistol-squat-assisted
pistol-squat-roll|Roulade arrière puis squat sur une jambe|Rolling pistol squat||s=abs a=deckSquat+none
pistol-squat-jump|Squat sur une jambe sauté|Jumping pistol squat||t=power s=calves,abs
pistol-squat-kb|Squat sur une jambe en gobelet|Goblet pistol squat|. pause|e=kettlebell/dumbbell m=w a=pistolGoblet g=pistol-squat-w
pistol-squat-band|Squat sur une jambe avec élastique d’aide|Band-assisted pistol squat||e=bodyweight,band a=pistolAssist+band g=pistol-squat-assisted
pistol-squat-partial|Squat sur une jambe, demi-amplitude|Half pistol squat||a=pistol+top
shrimp-squat-adv|Squat crevette, pied tenu à deux mains|Advanced shrimp squat||s=hamstrings a=shrimpHold g=shrimp-squat
shrimp-squat-deficit|Squat crevette en déficit|Deficit shrimp squat||s=hamstrings e=bodyweight,bench a=shrimp+def g=shrimp-squat
sissy-squat-single|Squat sissy sur une jambe|Single-leg sissy squat||h=sissy t=isolation p=quads s=hipFlexors,abs a=sissyHold g=sissy-squat
sissy-squat-bench|Squat sissy à l’appareil|Sissy squat bench||h=sissy t=isolation e=machine both p=quads s=hipFlexors,abs a=sissyBench g=sissy-squat
sissy-squat-trx|Squat sissy aux sangles|Suspension sissy squat||h=sissy t=isolation e=straps both p=quads s=hipFlexors,abs a=sissyStrap g=sissy-squat
kneeling-lean-back|Bascule arrière à genoux avec contrepoids|Kneeling lean-back||h=reverseNordic t=isolation both p=quads s=abs,hipFlexors e=plate a=kneelLean g=reverse-nordic
burpee-pistol|Burpees sur une jambe|Single-leg burpee||h=burpee t=cardio p=cardio s=chest,quads,abs a=burpeeOne g=burpee
wall-sit-march|Chaise contre le mur, pieds levés tour à tour|Marching wall sit||h=wallSit both t=hold m=t p=quads s=glutes,hipFlexors a=wallSitMarch g=wall-sit
wall-sit-toes|Chaise contre le mur sur la pointe des pieds|Calf raise wall sit||h=wallSit both t=hold m=t p=quads,calves s=glutes a=wallSitToes g=wall-sit
wall-sit-squeeze|Chaise contre le mur, ballon serré|Ball-squeeze wall sit||h=wallSit both t=hold m=t p=quads,adductors s=glutes e=ball a=wallSitBall g=wall-sit
wall-sit-band|Chaise contre le mur avec mini-élastique|Mini-band wall sit||h=wallSit both t=hold m=t p=quads,abductors s=glutes e=band a=wallSit+kneeBand g=wall-sit
wall-sit-raise|Chaise contre le mur, élévations des bras|Wall sit with arm raise||h=wallSit both t=hold m=t p=quads,frontDelts s=glutes e=dumbbell a=wallSitRaise g=wall-sit
`
