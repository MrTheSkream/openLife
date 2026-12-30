import { expect, test } from 'vitest'
import { chatPrompt, readAnswer } from '@openlife/shared/answers.ts'
const brief = (t: string) => readAnswer(t).map(i => [i.name, i.grams ?? null, i.nutrients.energy, i.nutrients.protein ?? null, i.nutrients.carbs ?? null, i.nutrients.fat ?? null])
test('lines, French', () => {
  expect(brief('Voici mon estimation :\n\n- Poulet grillé, 150 g, 248 kcal, 46 g protéines, 0 g glucides, 5 g lipides\n- Riz blanc (200 g) : 260 kcal | P 5 | G 56 | L 0,6\n• 2 œufs : ~156 kcal, protéines 13 g, glucides 1 g, lipides 11 g\n150 g de courgettes : 25 kcal\n**Total : 689 kcal**')).toEqual([
    ['Poulet grillé', 150, 248, 46, 0, 5], ['Riz blanc', 200, 260, 5, 56, 0.6], ['2 œufs', null, 156, 13, 1, 11], ['courgettes', 150, 25, null, null, null]])
})
test('lines, English, ranges and thousands', () => {
  expect(brief('1. **Salmon fillet** (130g): 270-290 kcal, 28g protein, 0g carbs, 17g fat\n2. Family pizza - 1,200 kcal - P: 48g - C: 140g - F: 45g\nTotal: 1,480 kcal')).toEqual([['Salmon fillet', 130, 280, 28, 0, 17], ['Family pizza', null, 1200, 48, 140, 45]])
})
test('one block per food', () => {
  expect(brief('### Poulet rôti (180 g)\n- Calories : 300 kcal\n- Protéines : 45 g\n- Glucides : 0 g\n- Lipides : 12 g\n\n### Frites\n- Quantité : 100 g\n- Calories : 280 kcal\n- Protéines : 3 g')).toEqual([['Poulet rôti', 180, 300, 45, 0, 12], ['Frites', 100, 280, 3, null, null]])
})
test('only a total', () => { expect(brief('Je dirais environ, au total :\nTotal : 650 kcal, 30 g de protéines')).toEqual([['Total', null, 650, 30, null, null]]) })
test('JSON, wrapped, nested, with text values', () => {
  expect(brief('Bien sûr !\n```json\n[{"name":"Skyr","grams":200,"kcal":126,"protein":22,"carbs":8,"fat":0.4,"fiber":null}]\n```\nBon appétit')).toEqual([['Skyr', 200, 126, 22, 8, 0.4]])
  expect(brief('{"repas":[{"nom":"Déjeuner","aliments":[{"aliment":"Pâtes","quantité":"180 g","nutrition":{"calories":"270 kcal","protéines":"9 g","glucides":"54 g","lipides":"1,6 g"}}]}],"total":{"kcal":270}}')).toEqual([['Pâtes', 180, 270, 9, 54, 1.6]])
})
test('CSV and Markdown tables', () => {
  expect(brief('food,grams,kcal,protein,carbs,fat\n"Bread, white",60,160,5,30,1\nTotal,60,160,5,30,1')).toEqual([['Bread, white', 60, 160, 5, 30, 1]])
  expect(brief('Voici :\n\n| Aliment | Quantité | Calories (kcal) | Protéines (g) | Glucides (g) | Lipides (g) |\n|---|---:|---:|---:|---:|---:|\n| Lentilles | 200 g | 230 | 18 | 34 | 1,2 |\n| **Total** | | 230 | 18 | 34 | 1,2 |')).toEqual([['Lentilles', 200, 230, 18, 34, 1.2]])
  expect(brief('aliment;poids;kcal;proteines;sodium\nSoupe;300;90;3;800')).toEqual([['Soupe', 300, 90, 3, null, null]]); expect(readAnswer('aliment;poids;kcal;proteines;sodium\nSoupe;300;90;3;800')[0]!.nutrients.salt).toBe(2)
})
test('nothing useful gives nothing', () => { expect(readAnswer('Bonjour, comment puis-je aider ?')).toEqual([]); expect(readAnswer('')).toEqual([]) })
test('the answer to our own prompt is read back', () => { const p = chatPrompt('fr', 'un burger'); expect(p).toContain('un burger'); expect(brief(p.slice(p.indexOf('[')))).toEqual([['nom de l’aliment', 150, 248, 46, 0, 5]]) })
