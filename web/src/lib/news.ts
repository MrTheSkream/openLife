import { L } from './i18n.ts'
/** What changed, newest first. Add an entry with the next number when something is worth telling; it shows once after the update. */
export const NEWS: { n: number, title: () => string, items: () => [string, string, string?][] }[] = [
  { n: 2, title: () => L('Plus de 5 600 exercices', 'More than 5,600 exercises'), items: () => [
    [L('Salle, maison, sport, souplesse', 'Gym, home, sport, mobility'), L('Haltérophilie, massues, sangles, sauts, yoga, Pilates, rééducation, chaise et grossesse, tous animés et expliqués.', 'Weightlifting, clubs, straps, jumps, yoga, Pilates, rehabilitation, chair and pregnancy, all animated and explained.'), '/exercises'],
    [L('Variantes rangées', 'Variants in their place'), L('Une ligne par exercice : ouvre-la pour voir ses variantes.', 'One line per exercise: open it to see its variants.'), '/exercises'],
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
