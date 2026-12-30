/** The exercises most people look for. They come first in a list and in a search, before their rarer variants. */
export const COMMON = new Set(`
bench-press bench-press-close bench-press-incline bench-press-decline db-bench-press db-incline-press db-floor-press smith-bench smith-incline machine-chest-press db-fly db-incline-fly
cable-fly cable-fly-low pec-deck push-up push-up-knees push-up-incline push-up-decline push-up-diamond push-up-wide push-up-pike push-up-weighted push-up-band dip dip-weighted dip-assisted
dip-bench ohp push-press db-shoulder-press db-shoulder-press-standing arnold-press machine-shoulder-press smith-shoulder-press landmine-press lateral-raise cable-lateral-raise
machine-lateral-raise band-lateral-raise front-raise plate-front-raise rear-delt-fly reverse-pec-deck cable-rear-delt face-pull face-pull-band band-pull-apart upright-row db-shrug
barbell-shrug external-rotation pull-up pull-up-band pull-up-weighted pull-up-neutral pull-up-negative chin-up chin-up-band chin-up-weighted assisted-pull-up scapular-pull-up dead-hang
muscle-up inverted-row ring-row lat-pulldown lat-pulldown-close lat-pulldown-band straight-arm-pulldown barbell-row pendlay-row db-row chest-supported-row t-bar-row seated-cable-row
machine-row band-row db-pullover curl-db curl-barbell curl-ez curl-hammer curl-incline curl-preacher curl-concentration curl-cable curl-machine curl-band curl-reverse curl-spider wrist-curl
wrist-extension triceps-pushdown triceps-pushdown-rope triceps-pushdown-band overhead-triceps-db overhead-triceps-cable skull-crusher db-skull-crusher triceps-kickback squat front-squat
goblet-squat bodyweight-squat band-squat smith-squat box-squat sumo-squat jump-squat pistol-squat hack-squat leg-press leg-extension leg-curl-lying leg-curl-seated leg-curl-band nordic-curl
lunge lunge-reverse lunge-walking lunge-lateral split-squat bulgarian-split-squat step-up wall-sit deadlift sumo-deadlift trap-bar-deadlift db-deadlift rdl db-rdl single-leg-rdl band-rdl
good-morning kb-swing hip-thrust db-hip-thrust glute-bridge glute-bridge-single glute-kickback cable-pull-through hip-abduction hip-adduction band-side-walk side-leg-raise clamshell
calf-raise calf-raise-machine calf-raise-single calf-raise-seated calf-press back-extension superman bird-dog plank plank-high side-plank hollow-hold crunch crunch-cable crunch-machine
sit-up bicycle-crunch leg-raise-lying leg-raise-hanging knee-raise-hanging reverse-crunch russian-twist russian-twist-weighted dead-bug mountain-climber ab-wheel pallof-press woodchopper
side-bend farmer-walk thruster power-clean kb-snatch turkish-get-up burpee jumping-jack high-knees jump-rope box-jump battle-rope running treadmill walking incline-walk cycling
stationary-bike rowing-machine elliptical stair-climber swimming stretch-hamstring stretch-hip-flexor stretch-chest child-pose cat-cow
`.trim().split(/\s+/))
