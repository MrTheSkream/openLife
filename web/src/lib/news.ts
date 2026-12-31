import { L } from './i18n.ts'
/** What changed, newest first. Add an entry with the next number when something is worth telling; it shows once after the update. */
export const NEWS: { n: number, title: () => string, items: () => [string, string, string?][] }[] = [
  { n: 5, title: () => L('Des widgets qui agissent', 'Widgets that do things'), items: () => [
    [L('Six widgets', 'Six widgets'), L('Un verre d’eau, une série cochée ou une séance commencée depuis l’écran d’accueil.', 'A glass of water, a set ticked or a workout started from the home screen.'), '/phone'],
    [L('Repos plus malin', 'Smarter rests'), L('Court après un échauffement, plus long avant de changer d’exercice, et il continue de compter une fois fini.', 'Short after a warm-up, longer before the next exercise, and it keeps counting once over.'), '/train'],
    [L('Ton pouls en courbe', 'Your pulse as a curve'), L('Avec les calories de la séance, et tu sais d’où vient le chiffre.', 'With the calories of the workout, and you know where the number comes from.'), '/history'],
    [L('Prévu et fait', 'Planned and done'), L('Tes séries de la semaine, muscle par muscle.', 'Your sets of the week, muscle by muscle.'), '/stats'],
    [L('N’importe quel jour', 'Any day'), L('Prévois un repas à une date précise, et mets une photo sur tes recettes.', 'Plan a meal for a given date, and put a photo on your recipes.'), '/food-ahead'],
  ] },
  { n: 4, title: () => L('Tes objectifs, et ton assistant pendant la séance', 'Your goals, and your assistant during the workout'), items: () => [
    [L('Un objectif par exercice', 'A goal for each exercise'), L('100 kg au développé couché, 10 tractions : l’app dit où tu en es.', '100 kg on the bench, 10 pull-ups: the app says how close you are.'), '/strength'],
    [L('Des semaines qui changent', 'Weeks that differ'), L('Alterne deux semaines ou plus dans ton planning.', 'Alternate two weeks or more in your plan.'), '/plan'],
    [L('Ceinture cardio', 'Heart-rate strap'), L('Ton pouls en direct dans l’app Android, sans montre.', 'Your live pulse in the Android app, without a watch.'), '/phone'],
    [L('Ton poids compte', 'Your weight counts'), L('Les tractions, les dips et les pompes entrent dans le volume.', 'Pull-ups, dips and push-ups are part of the volume.'), '/stats'],
    [L('Parle à ton assistant en pleine séance', 'Talk to your assistant mid-workout'), L('« Remplace le prochain exercice, la machine est prise. »', '“Swap the next exercise, the machine is taken.”'), '/connect'],
  ] },
  { n: 3, title: () => L('Plus de 5 600 exercices', 'More than 5,600 exercises'), items: () => [
    [L('Un nouveau personnage', 'A new character'), L('Un vrai corps, avec les muscles travaillés en couleur, de face comme de dos.', 'A real body, with the muscles at work in colour, front and back.'), '/exercises'],
    [L('Salle, maison, sport, souplesse', 'Gym, home, sport, mobility'), L('Haltérophilie, massues, sangles, sauts, yoga, Pilates, rééducation, chaise et grossesse, tous animés et expliqués.', 'Weightlifting, clubs, straps, jumps, yoga, Pilates, rehabilitation, chair and pregnancy, all animated and explained.'), '/exercises'],
    [L('Variantes rangées', 'Variants in their place'), L('Une ligne par exercice : ouvre-la pour voir ses variantes.', 'One line per exercise: open it to see its variants.'), '/exercises'],
  ] },
  { n: 2, title: () => L('Plus simple à noter', 'Easier to log'), items: () => [
    [L('Dicter un repas', 'Say a meal'), L('« Deux œufs et cent cinquante grammes de riz. » Tu vérifies avant que ça compte.', '“Two eggs and a cup of rice.” You check it before it counts.'), '/add'],
    [L('Quatre fois plus d’aliments', 'Four times more foods'), L('13 700 aliments de cinq pays, à trier par protéines, calories ou fibres.', '13,700 foods from five countries, sorted by protein, calories or fibre.'), '/add'],
    [L('Où trouver ce nutriment ?', 'Where to find a nutrient?'), L('Les meilleures sources, d’abord dans ce que tu manges déjà.', 'The best sources, first in what you already eat.'), '/nutrients'],
    [L('Une séance en texte', 'A workout as text'), L('Écris ou colle « Développé couché 3x8 80 kg », openLife en fait une séance.', 'Type or paste “Bench press 3x8 80 kg” and openLife makes a workout of it.'), '/write'],
    [L('Pyramides, kilos ou livres', 'Pyramids, kilos or pounds'), L('Des séries en pyramide sur tes disques, et l’unité au choix pour chaque exercice.', 'Pyramid sets on the plates you have, and a unit of its own for each exercise.'), '/train'],
    [L('L’année d’un coup d’œil', 'The year at a glance'), L('Tous tes jours de séance, et tout ce que tu as soulevé depuis le début.', 'Every training day, and everything you lifted since the first one.'), '/stats'],
    [L('Sur la montre', 'On the watch'), L('Un bouton plus grand, ta progression, et un compte à rebours pour le gainage.', 'A larger button, your progress, and a countdown for holds.'), '/phone'],
  ] },
  { n: 1, title: () => L('Bien plus qu’avant', 'Much more than before'), items: () => [
    [L('Exercices', 'Exercises'), L('Un catalogue bien plus large, avec des animations et des explications.', 'A much larger catalogue, with animations and explanations.'), '/exercises'],
    [L('Séances', 'Workouts'), L('Circuits et intervalles au chrono, cycles de force, élastiques, records fêtés sur le moment.', 'Circuits and intervals on the clock, strength cycles, bands, records cheered on the spot.'), '/train'],
    [L('Progrès', 'Progress'), L('Niveaux de force, calculateurs, défis, trophées et bilans à partager.', 'Strength levels, calculators, challenges, trophies and recaps to share.'), '/stats'],
    [L('Repas', 'Food'), L('Photo d’un plat ou d’une étiquette, plan de la semaine, boissons, et ce qui rentre encore.', 'Photo of a dish or a label, weekly plan, drinks, and what still fits.'), '/food'],
    [L('Coach IA', 'AI coach'), L('Il lit ce que tu lui ouvres et propose, tu décides.', 'It reads what you open to it and suggests, you decide.'), '/coach'],
    [L('Un coach ou une salle', 'A coach or a gym'), L('Tu choisis ce qu’ils voient, et tu arrêtes quand tu veux.', 'You choose what they see, and stop whenever you want.'), '/sharing'],
    [L('Services et accès', 'Services and access'), L('Calendrier, sauvegarde chaque nuit, Strava, webhooks et accès pour tes programmes.', 'Calendar, a backup every night, Strava, webhooks and access for your own programs.'), '/services'],
    [L('Sur Android', 'On Android'), L('Séance dans les notifications, widget, montre Wear OS, verrouillage et rappel en arrivant à la salle.', 'Workout in the notifications, widget, Wear OS watch, app lock and a reminder on arriving at the gym.'), '/phone'],
    [L('À ta façon', 'Your way'), L('Six langues, livres et miles, huit couleurs, et un écran du jour dans ton ordre.', 'Six languages, pounds and miles, eight colours, and a day screen in your order.'), '/look'],
  ] },
]
const KEY = 'ol.news'
// A device that was already signed in before this version has something to catch up on; a new one has not.
if (localStorage.getItem(KEY) == null) localStorage.setItem(KEY, String(localStorage.getItem('ol.session') ? 0 : NEWS[0]!.n))
export const freshNews = () => NEWS.filter(x => x.n > +(localStorage.getItem(KEY) ?? 0))
export const sawNews = () => localStorage.setItem(KEY, String(NEWS[0]!.n))
