// Jumps, throws, agility, skipping rope, battle ropes and running drills. See build.ts for how to read the table.
export default `
@jump|power|quads,glutes|calves|bodyweight|r|jumpVertical||vertical-jump
jump-counter|Saut vertical mains aux hanches|Hands-on-hips jump||a=jumpHips
jump-squat-static|Saut vertical départ arrêté|Static squat jump||a=jumpHips
jump-approach|Saut vertical avec élan de course|Approach jump||s=calves,hamstrings a=jumpApproach
jump-one-leg-run|Saut d’une jambe avec élan|Running single-leg jump||side p=glutes,quads,calves s=hamstrings a=jumpApproach
jump-single|Saut vertical sur une jambe|Single-leg vertical jump||side a=jumpOne
jump-repeat|Sauts verticaux enchaînés|Repeated vertical jumps||s=calves,cardio
jump-db|Saut vertical avec haltères|Dumbbell vertical jump||e=dumbbell m=w a=jumpSquatDb g=db-jump-squat
jump-reach|Saut avec main qui touche une cible|Jump and reach||
jump-180|Saut avec demi-tour|180-degree jump||s=calves,obliques a=jumpHips
jump-90|Saut avec quart de tour|90-degree jump||s=calves,obliques a=jumpHips
jump-kneeling|Saut départ à genoux|Kneeling jump||p=glutes,quads s=hipFlexors a=kneelJump
jump-kneeling-box|Saut de genoux jusque sur une boîte|Kneeling jump to box||p=glutes,quads s=hipFlexors,calves e=bodyweight,bench a=kneelJumpBox
jump-seated|Saut vertical départ assis|Seated vertical jump||e=bodyweight,bench a=seatJump
jump-pike|Saut carpé|Pike jump||s=abs,hipFlexors,calves a=pikeJump
jump-split-high|Saut groupé enchaîné sur place|Repeated tuck jump||s=calves,abs,cardio a=tuckJump g=tuck-jump
jump-frog-long|Sauts en longueur enchaînés|Continuous broad jumps||p=glutes,quads s=hamstrings,calves a=broadJump g=broad-jump
jump-triple|Triple saut sans élan|Standing triple jump||p=glutes,quads,hamstrings s=calves a=bounding g=broad-jump
jump-broad-stick|Saut en longueur, réception tenue|Broad jump with stick||p=glutes,quads s=hamstrings,calves a=broadJump+pause g=broad-jump
jump-broad-vertical|Saut en longueur puis saut vertical|Broad jump to vertical jump||p=glutes,quads s=hamstrings,calves a=broadJump g=broad-jump
jump-broad-lateral|Saut latéral en longueur|Lateral broad jump||side p=glutes,abductors s=quads,adductors a=lateralLong
jump-broad-band|Saut en longueur freiné à l’élastique|Band-resisted broad jump||p=glutes,quads s=hamstrings,calves e=band a=broadJump+hipBandRear g=broad-jump
jump-broad-back|Saut arrière pieds joints|Backward jump||s=calves,hamstrings a=broadBack
box-jump-high|Saut sur boîte haute|High box jump||e=bodyweight,bench a=boxJump g=box-jump
box-jump-180|Saut sur boîte avec demi-tour|180-degree box jump||e=bodyweight,bench s=calves,obliques a=boxJump g=box-jump
box-jump-db|Saut sur boîte avec haltères|Dumbbell box jump||e=dumbbell,bench m=w a=boxJumpDb g=box-jump
box-jump-step|Saut sur boîte, descente en marchant|Box jump with step-down||e=bodyweight,bench a=boxJump g=box-jump
box-jump-depth|Contrebas puis saut sur boîte|Depth jump to box||p=quads,calves s=glutes,hamstrings e=bodyweight,bench a=depthJump g=depth-jump
box-jump-burpee-over|Burpees par-dessus boîte|Burpee box jump-over||h=burpee t=cardio p=cardio s=chest,quads,glutes e=bodyweight,bench a=burpeeBox g=burpee-box
box-jump-lateral-over|Sauts latéraux par-dessus boîte|Lateral box jump-over||s=calves,abductors,cardio e=bodyweight,bench a=boxJumpFront g=box-jump-lateral
box-jump-split|Changements de pied sur boîte en sautant|Alternating box toe hops||s=calves,cardio e=bodyweight,bench a=stepJump g=step-up-explosive
box-jump-one-two|Saut sur boîte, départ une jambe, arrivée deux|One-to-two box jump||side e=bodyweight,bench a=boxJumpOne g=box-jump-single
box-jump-weighted-seated|Saut sur boîte départ assis avec haltères|Seated dumbbell box jump||e=dumbbell,bench m=w a=boxJumpSeat+db g=box-jump-seated
depth-jump-broad|Contrebas puis saut en longueur|Depth jump to broad jump||p=quads,glutes s=hamstrings,calves e=bodyweight,bench a=depthBroad g=depth-jump
depth-jump-lateral|Contrebas puis saut latéral|Depth jump to lateral bound||p=quads,glutes s=abductors,calves e=bodyweight,bench a=depthJump g=depth-jump
depth-jump-single|Contrebas avec rebond sur une jambe|Single-leg depth jump||side p=quads,calves s=glutes,hamstrings e=bodyweight,bench a=depthOne g=depth-jump
depth-drop-single|Contrebas, réception sur une jambe|Single-leg depth drop||h=drop side s=glutes,abductors p=quads,calves e=bodyweight,bench a=depthDropOne g=depth-drop
depth-drop-lateral|Contrebas latéral, réception tenue|Lateral depth drop||h=drop side p=quads,abductors s=glutes,calves e=bodyweight,bench a=depthDrop g=depth-drop
snap-down|Descente rapide en position de réception|Snap-down||h=drop s=glutes,hamstrings p=quads,abs a=snapDown
snap-down-single|Descente rapide sur une jambe|Single-leg snap-down||h=drop side p=quads,glutes s=abductors a=snapDownOne g=snap-down
hop-stick|Saut vers l’avant sur une jambe, réception tenue|Hop and stick||h=drop side p=quads,glutes s=calves,abductors a=hopForward
hop-triple|Triple saut sur la même jambe|Single-leg triple hop||side p=quads,glutes s=calves,hamstrings a=hopForward g=single-leg-hop
hop-lateral-single|Sauts latéraux sur une jambe|Single-leg lateral hop||side p=calves,abductors s=quads,glutes a=hopSide g=lateral-hop
hop-front-back|Sauts avant-arrière pieds joints|Front-to-back line hop||p=calves,quads s=cardio a=hopFrontBack g=lateral-hop
hop-front-back-single|Sauts avant-arrière sur une jambe|Single-leg front-to-back hop||side p=calves,quads s=abductors a=hopOne g=single-leg-hop
hop-dots|Sauts entre cinq points|Five-dot drill||p=calves,quads s=abductors,adductors,cardio a=lateralHop g=lateral-hop
hop-zigzag|Sauts en zigzag pieds joints|Zigzag hop||p=calves,quads s=abductors,adductors a=lateralHop g=lateral-hop
hop-hexagon|Sauts autour d’un hexagone|Hexagon jump||p=calves,quads s=abductors,adductors,cardio a=lateralHop g=lateral-hop
hop-hurdle-single|Sauts de petites haies sur une jambe|Single-leg hurdle hop||side p=quads,calves s=glutes,abductors e=other a=hurdleOne g=hurdle-hop
hop-hurdle-lateral|Sauts latéraux de petites haies|Lateral hurdle hop||p=quads,calves s=abductors,adductors e=other a=hurdleSide g=hurdle-hop
pogo-single|Rebonds sur une cheville|Single-leg pogo||side p=calves s=quads a=pogoOne g=pogo-jump
pogo-forward|Rebonds de chevilles en avançant|Forward pogo||p=calves s=quads a=pogoForward g=pogo-jump
pogo-lateral|Rebonds de chevilles sur le côté|Lateral pogo||p=calves s=abductors,adductors a=lateralHop g=pogo-jump
pogo-band|Rebonds de chevilles allégés par élastique|Band-assisted pogo||p=calves s=quads e=band,pullupBar g=pogo-jump a=pogo+bodyBand
pogo-db|Rebonds de chevilles avec haltères|Dumbbell pogo||p=calves s=quads,forearms e=dumbbell m=w a=pogo+db g=pogo-jump
skater-jump-stick|Sauts de patineur, réception tenue|Skater jump with stick||p=glutes,abductors s=quads,adductors,calves a=skaterJump+pause g=skater-jump
skater-jump-band|Sauts de patineur avec élastique à la taille|Band-resisted skater jump||p=glutes,abductors s=quads,adductors e=band a=skaterJump+hipBandSide g=skater-jump
skater-jump-medball|Sauts de patineur avec médecine-ball|Medicine-ball skater jump||p=glutes,abductors s=quads,abs,adductors e=ball a=skaterJump+ball g=skater-jump
bounding-single|Foulées bondissantes sur la même jambe|Single-leg bounding||side p=glutes,hamstrings s=quads,calves a=hopForward g=bounding
bounding-uphill|Foulées bondissantes en côte|Uphill bounding||p=glutes,quads s=hamstrings,calves a=bounding g=bounding
bounding-lateral|Foulées bondissantes sur le côté|Lateral bounding||p=glutes,abductors s=quads,adductors a=skaterJump g=skater-jump
stair-hops|Sauts pieds joints dans les escaliers|Stair hops||s=calves,cardio e=other a=stairHop
stair-sprint|Sprint dans les escaliers|Stair sprint||h=run t=cardio m=t p=cardio s=quads,glutes,calves e=other a=stairRun
star-jump-squat|Squat sauté avec écart de jambes|In-and-out jump squat||s=adductors,abductors,calves a=inOutSquat g=jump-squat
squat-jack|Écarts sautés en restant en squat|Squat jack||h=floorCardio t=cardio m=t p=quads,cardio s=adductors,abductors a=squatJack
sumo-jump-squat|Squat sumo sauté|Sumo jump squat||p=glutes,adductors,quads s=calves a=sumoJump g=jump-squat
jump-lunge-power|Montée sautée de fente avec genou haut|Lunge to jumping knee drive||h=lungeJump side p=quads,glutes s=calves,hipFlexors a=lungePower
jump-lateral-lunge|Fente latérale sautée|Jumping lateral lunge||h=lateralLunge side p=adductors,glutes s=quads,calves a=skaterJump g=skater-jump
burpee-tuck|Burpees avec saut groupé|Burpee tuck jump||h=burpee t=cardio m=r p=cardio s=chest,quads,abs a=burpeeTuck g=burpee
burpee-star|Burpees avec saut en étoile|Star burpee||h=burpee t=cardio m=r p=cardio s=chest,quads,abductors a=burpee g=burpee
burpee-climber|Burpees avec mountain climbers|Burpee with mountain climbers||h=burpee t=cardio m=r p=cardio s=chest,quads,abs a=burpeeClimb g=burpee
burpee-half|Demi-burpees|Half burpee||h=burpee t=cardio m=r p=cardio s=quads,abs,frontDelts a=burpeeHalf g=burpee-no-push
burpee-incline|Burpees mains sur un banc|Incline burpee||h=burpee t=cardio m=r p=cardio s=chest,quads,abs e=bodyweight,bench a=burpeeIncline g=burpee-no-jump
burpee-one-arm|Burpees à un bras|One-arm burpee||h=burpee t=cardio side m=r p=cardio s=chest,quads,obliques a=burpee+one g=burpee
burpee-navy|Burpees à trois pompes et genoux croisés|Navy-style burpee||h=burpee t=cardio m=r p=cardio s=chest,triceps,abs,quads a=burpeeNavy g=burpee
burpee-kb-swing|Burpees puis swing au kettlebell|Burpee to kettlebell swing||h=burpee t=cardio m=w p=cardio s=chest,glutes,hamstrings e=kettlebell a=burpeeSwing g=burpee
burpee-kb-deadlift|Burpees puis soulevé de terre|Burpee deadlift||h=burpee t=cardio m=w p=cardio s=chest,glutes,hamstrings e=dumbbell/kettlebell a=burpeeDead g=burpee
burpee-medball|Burpees avec médecine-ball|Medicine-ball burpee||h=burpee t=cardio m=r p=cardio s=chest,quads,frontDelts e=ball a=burpee+ball g=burpee
burpee-bosu|Burpees avec BOSU au-dessus de la tête|BOSU burpee||h=burpee t=cardio m=r p=cardio s=chest,quads,frontDelts e=bosu a=burpeeBosu g=burpee
burpee-bar-over|Burpees par-dessus la barre|Bar-facing burpee||h=burpee t=cardio m=r p=cardio s=chest,quads,calves e=barbell g=burpee-lateral a=burpee+floorBar
burpee-muscle-up|Burpees avec muscle-up|Burpee muscle-up||h=burpee t=cardio m=r p=cardio s=lats,triceps,chest e=pullupBar,bodyweight a=burpeePull g=burpee-pull-up
burpee-toes-bar|Burpees avec pointes de pieds à la barre|Burpee toes-to-bar||h=burpee t=cardio m=r p=cardio s=abs,lats,chest e=pullupBar,bodyweight a=burpeeT2B g=burpee-pull-up
sprawl|Sprawl, sans pompe ni saut|Sprawl||h=burpee t=cardio m=r p=cardio s=quads,abs,chest a=sprawl g=burpee-no-push
@throw|power|abs,lats|frontDelts,triceps,glutes|ball|r|slam||medball-slam
medball-slam-jump|Lancer au sol avec saut|Jumping medicine-ball slam||s=frontDelts,quads,calves a=slam
medball-slam-rotational|Lancer au sol en arc de cercle, un côté puis l’autre|Rainbow slam||p=obliques,abs s=lats,frontDelts a=slamRainbow g=medball-slam-side
medball-slam-lunge|Lancer au sol en fente|Split-stance slam||side p=abs,obliques s=lats,frontDelts a=slam+split
medball-slam-kneel|Lancer au sol à genoux|Tall-kneeling slam||a=slamKneel
medball-slam-one|Lancer au sol à un bras|Single-arm slam||side p=abs,obliques s=lats,frontDelts a=slam+one
medball-slam-squat|Lancer au sol, squat et développé|Slam to squat press||p=abs,quads s=glutes,frontDelts,lats a=slamSquat
medball-chest-pass-kneel|Passe de poitrine à genoux au médecine-ball|Tall-kneeling chest pass||p=chest s=triceps,abs,frontDelts a=chestPassKneel g=medball-chest-pass
medball-chest-pass-half|Passe de poitrine en chevalier servant|Half-kneeling chest pass||side p=chest s=triceps,abs,frontDelts a=chestPassHalf g=medball-chest-pass
medball-chest-pass-lunge|Passe de poitrine avec pas en avant|Step-in chest pass||p=chest s=triceps,frontDelts,quads a=chestPassStep g=medball-chest-pass
medball-chest-pass-one|Lancer à un bras façon poids|Single-arm shot throw||side p=chest,obliques s=triceps,frontDelts a=shotThrow g=medball-chest-pass
medball-chest-pass-sit|Passe de poitrine assis au sol|Seated chest pass||p=chest s=triceps,abs a=chestPassSit g=medball-chest-pass
medball-chest-drop|Pompe tombée puis passe de poitrine|Kneeling chest pass to push-up||p=chest,triceps s=frontDelts,abs a=passFall g=medball-chest-pass
medball-rotation-kneel|Lancer en rotation à genoux|Tall-kneeling rotational throw||side p=obliques s=abs,frontDelts a=rotThrow+kneel g=medball-rotation
medball-rotation-half|Lancer en rotation en chevalier servant|Half-kneeling rotational throw||side p=obliques s=abs,glutes a=rotThrow+halfk g=medball-rotation
medball-rotation-step|Lancer en rotation avec pas chassé|Shuffle rotational throw||side p=obliques,glutes s=abs,frontDelts a=rotThrow g=medball-rotation
medball-rotation-sit|Lancer en rotation assis|Seated rotational throw||side p=obliques s=abs a=russianTwist+ball g=medball-rotation
medball-rotation-perpendicular|Lancer du médecine-ball par-dessus l’épaule|Over-shoulder backward throw||side p=obliques,glutes s=frontDelts,lowerBack a=overShoulder
medball-scoop-front|Lancer vers l’avant, bras entre les jambes|Underhand forward toss||p=glutes,hamstrings s=frontDelts,abs a=scoopFront g=medball-scoop
medball-scoop-vertical|Lancer vertical du médecine-ball|Vertical medicine-ball toss||p=glutes,quads s=frontDelts,traps a=scoopUp g=medball-scoop
medball-scoop-side|Lancer latéral bas du médecine-ball|Rotational scoop toss||side p=obliques,glutes s=hamstrings,abs a=rotScoop g=medball-rotation
medball-overhead-step|Touche au médecine-ball avec pas en avant|Step-in overhead throw||p=lats,abs s=triceps,chest a=overheadThrow g=medball-overhead
medball-overhead-kneel|Lancer au-dessus de la tête à genoux|Tall-kneeling overhead throw||p=lats,abs s=triceps,chest a=overheadThrowKneel g=medball-overhead
medball-squat-jump-throw|Squat sauté avec lancer vertical|Squat jump throw||p=quads,glutes s=frontDelts,triceps a=scoopUp g=medball-scoop-vertical
medball-wall-ball-side|Wall ball latéral|Lateral wall ball||h=thruster side p=quads,obliques s=glutes,frontDelts a=wallBall g=wall-ball
medball-wall-ball-one|Wall ball à un bras|Single-arm wall ball||h=thruster side p=quads,frontDelts s=glutes,triceps,obliques a=wallBall+one g=wall-ball
medball-clean|Épaulé au médecine-ball|Medicine-ball clean||h=clean p=glutes,quads s=hamstrings,traps a=ballClean
medball-squat|Squat, médecine-ball contre la poitrine|Medicine-ball squat|. pause|h=goblet t=compound p=quads,glutes s=abs a=gobletSquat+ball g=goblet-squat
medball-squat-press|Squat et développé au médecine-ball|Medicine-ball thruster||h=thruster p=quads,frontDelts s=glutes,triceps a=thruster+ball g=thruster
medball-halo|Halo au médecine-ball|Medicine-ball halo||h=halo t=compound p=frontDelts,sideDelts s=upperBack,abs a=halo+ball
medball-figure-eight|Huit au médecine-ball entre les jambes|Medicine-ball figure eight||h=kbAround t=compound p=abs,glutes s=forearms,obliques a=kbFigure8+ball g=kb-figure-eight
medball-dribble|Rebonds rapides du ballon contre un mur|Wall dribble||t=isolation p=forearms,frontDelts s=triceps,sideDelts m=t a=wallDribble
medball-hamstring-toss|Lancer du ballon avec les pieds, sur le ventre|Prone hamstring ball flick||t=isolation p=hamstrings s=calves a=hamFlick
@agility|cardio|cardio|calves,quads,abductors|other|t|fastFeet||agility-ladder
ladder-one-in|Échelle de rythme, un appui par case|One-in ladder run||s=calves,hipFlexors
ladder-two-in|Échelle de rythme, deux appuis par case|Two-in ladder run||s=calves,hipFlexors
ladder-lateral|Échelle de rythme de profil|Lateral ladder run||s=calves,abductors a=sideShuffle
ladder-icky|Échelle de rythme, dedans-dehors en diagonale|Icky shuffle||a=sideShuffle
ladder-in-out|Échelle de rythme, dedans-dehors de face|In-in-out-out||s=calves,adductors,abductors a=ladderInOut
ladder-hop|Échelle de rythme, sauts pieds joints|Ladder bunny hop||s=calves,quads a=pogoForward
ladder-hopscotch|Échelle de rythme, marelle|Ladder hopscotch||s=calves,adductors,abductors a=ladderInOut
ladder-single-hop|Échelle de rythme sur une jambe|Single-leg ladder hop||side s=calves,quads a=hopOne
ladder-crossover|Échelle de rythme, pas croisés|Ladder crossover||s=calves,adductors,obliques a=carioca
ladder-slalom|Échelle de rythme, slalom sauté|Ladder slalom hop||s=calves,abductors a=lateralHop
ladder-ali|Échelle de rythme, ciseaux de face|Ladder scissor switch||s=calves,hipFlexors a=scissorHop
cone-t|Parcours en T|T-drill||s=quads,glutes,abductors a=sideShuffle
cone-5-10-5|Navette 5-10-5|5-10-5 shuttle||s=quads,glutes,adductors a=cutTurn
cone-l|Parcours en L à trois plots|L-drill||s=quads,glutes,adductors a=cutTurn
cone-box|Carré de plots, quatre déplacements|Four-corner drill||s=quads,glutes,abductors a=sideShuffle
cone-figure-eight|Course en huit autour de plots|Figure-eight run||s=quads,abductors,adductors a=run
cone-zigzag|Slalom entre des plots|Zigzag cone run||s=quads,abductors,adductors a=cutTurn
cone-w|Courses avant et arrière en W|W-drill||s=quads,glutes,hamstrings a=cutTurn
mirror-drill|Déplacements en miroir|Mirror drill||s=quads,abductors,adductors e=bodyweight a=sideShuffle
drop-step|Pas de recul en diagonale|Drop step||s=quads,abductors,glutes e=bodyweight a=sideShuffle
defensive-slide|Déplacement défensif jambes fléchies|Defensive slide||s=quads,glutes,abductors e=bodyweight a=sideShuffle g=side-shuffle
defensive-slide-band|Déplacement latéral avec mini-élastique|Mini-band lateral shuffle||s=abductors,glutes,quads e=band a=sideShuffle+kneeBand g=side-shuffle
reaction-start|Départ au signal|Reaction start||t=power m=r p=glutes,quads s=calves,hamstrings e=bodyweight a=sprintStart
quick-step-box|Petits pas rapides sur une marche|Quick feet step-up||s=calves,quads e=bench a=stepCardio g=toe-taps
@rope|cardio|cardio|calves|other|t|jumpRope||jump-rope
rope-boxer|Corde à sauter, pas du boxeur|Boxer step||a=jumpRopeRun
rope-high-knees|Corde à sauter genoux hauts|High-knee jump rope||s=calves,hipFlexors a=ropeKnees
rope-heel-kick|Corde à sauter talons-fesses|Butt-kick jump rope||s=calves,hamstrings a=ropeHeels
rope-criss-cross|Corde à sauter bras croisés|Criss-cross jump rope||s=calves,forearms,chest
rope-side-swing|Corde balancée sur les côtés|Side-swing jump rope||s=calves,forearms,obliques
rope-side-to-side|Corde à sauter d’un côté à l’autre|Side-to-side jump rope||s=calves,abductors,adductors a=ropeSide
rope-front-back|Corde à sauter avant-arrière|Front-to-back jump rope||s=calves,quads
rope-scissor|Corde à sauter en ciseaux|Scissor jump rope||s=calves,hipFlexors a=ropeScissor
rope-jack|Corde à sauter, écarts de jambes|Jumping-jack jump rope||s=calves,abductors,adductors a=ropeJack
rope-backward|Corde à sauter en arrière|Backward jump rope||s=calves,rearDelts
rope-heel-toe|Corde à sauter talon-pointe|Heel-toe jump rope||a=ropeHeelToe
rope-run|Course à la corde à sauter|Running jump rope||s=calves,quads,hipFlexors a=ropeKnees
rope-triple|Triples tours de corde|Triple unders||t=power m=r p=calves,cardio s=forearms,quads
rope-cross-double|Doubles tours bras croisés|Crossover double unders||t=power m=r p=calves,cardio s=forearms,chest
rope-weighted|Corde à sauter lestée|Weighted jump rope||s=calves,forearms,frontDelts
rope-speed|Corde à sauter, sprint|Speed rope sprint||s=calves,forearms a=jumpRope+fast
rope-single-switch|Corde à sauter, deux sauts par pied|Double-hop switch jump rope||a=jumpRopeRun
rope-twist|Corde à sauter avec rotation du bassin|Hip-twist jump rope||s=calves,obliques
rope-squat|Corde à sauter en demi-squat|Squat jump rope||s=calves,quads,glutes a=ropeSquat
rope-imaginary|Corde à sauter imaginaire|Ropeless jump rope||e=bodyweight
@battle|cardio|cardio|frontDelts,abs|other|t|battleRope||battle-rope
battle-snake|Corde ondulatoire au ras du sol, façon serpent|Battle rope snakes||s=frontDelts,sideDelts,abs a=battleSnake
battle-circle-out|Corde ondulatoire, cercles extérieurs|Battle rope outside circles||s=sideDelts,frontDelts,upperBack a=battleCircle
battle-circle-in|Corde ondulatoire, cercles intérieurs|Battle rope inside circles||s=sideDelts,frontDelts,chest a=battleCircle
battle-jack|Corde ondulatoire avec jumping jacks|Battle rope jacks||s=sideDelts,calves,abductors a=battleJack
battle-squat|Corde ondulatoire en squat|Battle rope squat waves||s=frontDelts,quads,glutes a=battleSquat
battle-squat-jump|Corde ondulatoire avec squats sautés|Battle rope jump squats||s=quads,glutes,frontDelts a=battleRopeSlam
battle-lunge|Corde ondulatoire en fente|Battle rope lunge waves||side s=frontDelts,quads,glutes a=battleLunge
battle-lunge-rev|Corde ondulatoire avec fentes arrière|Battle rope reverse lunges||s=frontDelts,quads,glutes a=battleLunge
battle-shuffle|Corde ondulatoire en pas chassés|Battle rope lateral shuffle||s=frontDelts,abductors,quads a=battleSide
battle-kneel|Corde ondulatoire à genoux|Kneeling battle rope waves||s=frontDelts,abs a=battleKneel
battle-seated|Corde ondulatoire assis au sol|Seated battle rope waves||s=frontDelts,abs,hipFlexors a=battleSeat
battle-plank|Corde ondulatoire en planche à un bras|Plank battle rope waves||side s=frontDelts,abs,obliques a=battlePlank
battle-side-plank|Corde ondulatoire en gainage latéral|Side-plank battle rope waves||side p=obliques,cardio s=frontDelts,abs a=battlePlank g=battle-plank
battle-rainbow|Corde passée d’un côté à l’autre en arc|Battle rope rainbows||s=obliques,frontDelts,abs a=battleRainbow
battle-hip-toss|Corde lancée d’une hanche à l’autre|Battle rope hip toss||s=obliques,abs,glutes a=battleRainbow
battle-russian|Russian twist à la corde ondulatoire|Battle rope Russian twist||p=obliques,cardio s=abs,frontDelts a=battleTwist
battle-uppercut|Uppercuts à la corde ondulatoire|Battle rope uppercuts||s=biceps,frontDelts,abs a=battleRope
battle-underhand|Corde ondulatoire paumes vers le haut|Underhand battle rope waves||s=biceps,frontDelts,forearms a=battleRope
battle-grappler|Corde ondulatoire, projections latérales|Battle rope grappler throws||s=obliques,glutes,abs a=battleRainbow
battle-one-arm|Corde ondulatoire à un bras|Single-arm battle rope waves||side s=frontDelts,obliques,abs a=battleRope+one
battle-one-leg|Corde ondulatoire sur une jambe|Single-leg battle rope waves||side s=frontDelts,abs,glutes a=battleOneLeg
battle-power-slam|Corde ondulatoire, frappes alternées avec saut|Jumping battle rope slams||s=lats,quads,abs a=battleRopeSlam g=battle-rope-slam
battle-pull|Tirage de la corde vers soi|Battle rope pull||h=sled t=compound m=t p=lats,upperBack s=biceps,forearms a=sledRow+none g=sled-row
battle-burpee|Burpees avec vagues de corde|Battle rope burpees||h=burpee s=frontDelts,chest,quads a=burpee g=burpee
@drill|cardio|cardio|hipFlexors,calves|bodyweight|t|highKnees||high-knees
drill-a-march|Marche en A, genou haut|A-march||s=hipFlexors,glutes,calves a=marchA
drill-a-skip|Pas sautillés en A|A-skip||s=hipFlexors,glutes,calves a=skipA
drill-b-march|Marche en B, jambe déroulée|B-march||s=hipFlexors,hamstrings a=marchB
drill-b-skip|Pas sautillés en B|B-skip||s=hipFlexors,hamstrings,calves a=skipB
drill-c-skip|Pas sautillés en C, genou ouvert|C-skip||s=hipFlexors,abductors,calves a=skipA g=drill-a-skip
drill-ankling|Petites foulées de chevilles|Ankling||p=calves,cardio s=hipFlexors a=ankling
drill-straight-leg|Foulées jambes tendues|Straight-leg bound||p=hamstrings,glutes s=calves,hipFlexors a=straightRun
drill-prancing|Foulées sautillées pieds actifs|Prancing drill||s=calves,hipFlexors a=highKnees
drill-fast-leg|Une jambe rapide sur trois appuis|Fast-leg drill||s=hipFlexors,hamstrings a=highKnees
drill-single-leg-cycle|Cycle de jambe en se tenant|Standing leg cycle||side p=hipFlexors,hamstrings s=glutes a=legCycle
drill-wall|Montées de genou, mains contre un mur|Wall sprint drill||p=hipFlexors,glutes s=calves,abs a=wallDrill
drill-wall-hold|Position de sprint tenue contre un mur|Wall sprint hold||h=isoPush t=hold side p=hipFlexors,glutes s=calves,abs a=wallDrillHold g=drill-wall
drill-wall-switch|Changements d’appui rapides contre un mur|Wall drill switch||p=hipFlexors,glutes s=calves,abs a=wallDrill+fast g=drill-wall
drill-high-knee-carioca|Pas croisés genou haut|High-knee carioca||s=hipFlexors,adductors,obliques a=carioca g=carioca
drill-backpedal|Course à reculons, appuis courts|Backpedal||s=quads,calves,glutes a=runBack g=running-backward
drill-side-skip|Pas sautillés de côté, bras en cercles|Side skip with arm swing||s=calves,abductors,sideDelts a=sideSkip
drill-skip-height|Pas sautillés en hauteur|Skip for height||t=power p=calves,glutes s=hipFlexors,quads a=skipping g=skipping
drill-skip-distance|Pas sautillés en longueur|Skip for distance||t=power p=glutes,calves s=hamstrings,hipFlexors a=skipping g=skipping
drill-skip-backward|Pas sautillés à reculons|Backward skip||s=calves,glutes,hipFlexors a=skipping g=skipping
drill-gallop|Galop, même pied devant|Gallop||side s=calves,quads,glutes a=gallop
drill-arm-action|Balancement des bras en position assise|Seated sprint arm action||p=frontDelts,rearDelts s=abs a=armAction
drill-knee-drive-band|Montée de genou de course à l’élastique|Band sprint knee drive||h=hipFlex t=isolation side p=hipFlexors s=abs,glutes e=band a=wallDrill+footBandLow g=hip-flexion-band
drill-falling-start|Départ en déséquilibre avant|Falling start||t=power m=r p=glutes,quads s=calves,hamstrings a=fallStart
drill-three-point|Départ trois appuis|Three-point start||t=power m=r p=glutes,quads s=calves,hamstrings a=sprintStart
drill-block-start|Départ en starting-blocks|Block start||t=power m=r p=glutes,quads s=calves,hamstrings e=other a=sprintStart g=drill-three-point
drill-push-up-start|Départ de sprint depuis la position de pompe|Push-up start||t=power m=r p=glutes,quads s=calves,chest a=pushStart
drill-kneeling-start|Départ de sprint en chevalier servant|Half-kneeling start||t=power side m=r p=glutes,quads s=calves a=kneelStart
drill-band-sprint|Sprint sur place retenu par élastique|Band-resisted sprint in place||s=glutes,quads,calves e=band a=highKnees+hipBandRear
drill-hurdle-walk|Passage de haies en marchant|Hurdle walk-over||t=mobility p=hipFlexors,abductors s=adductors e=other a=hurdleWalk
drill-hurdle-side|Passage de haies de côté|Side hurdle step-over||t=mobility p=hipFlexors,abductors s=adductors e=other a=hurdleWalkSide g=drill-hurdle-walk
drill-hurdle-under|Passage sous une haie en squat|Hurdle duck-under||t=mobility p=adductors,quads s=glutes e=other a=duckUnder
drill-wicket|Course entre mini-haies|Wicket run||s=hipFlexors,hamstrings,calves e=other a=highKnees
drill-strides|Accélérations progressives|Strides||h=run m=d s=hamstrings,glutes,calves e=cardio a=sprint g=sprint
`
