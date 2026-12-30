# Where the foods come from

openLife ships 13,713 foods with a French and an English name. All of them come from official tables whose terms allow it, never from another app.

| Table | Foods | Licence | Page |
|---|---|---|---|
| Ciqual 2025, Anses, France | 3,406 (3 typical values are ours) | CC BY 4.0 | [doi 10.5281/zenodo.17550133](https://doi.org/10.5281/zenodo.17550133) |
| Canadian Nutrient File 2026, Health Canada | 4,573 | [Open Government Licence – Canada](https://open.canada.ca/en/open-government-licence-canada) | [open.canada.ca](https://open.canada.ca/data/en/dataset/1b6139bd-ed7e-4043-bc28-ff00e10f3109) |
| FoodData Central, U.S. Department of Agriculture: FNDDS 2021-2023, Foundation Foods (October 2026), SR Legacy 2018 | 2,808 | Public domain, CC0 1.0 | [fdc.nal.usda.gov](https://fdc.nal.usda.gov/download-datasets/) |
| CoFID 2021 (McCance and Widdowson's), Office for Health Improvement and Disparities, United Kingdom | 1,970 | [Open Government Licence v3.0](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/) | [gov.uk](https://www.gov.uk/government/publications/composition-of-foods-integrated-dataset-cofid) |
| Swiss Food Composition Database 7.1, Federal Food Safety and Veterinary Office | 956 | Free use, commercial use included, "integration into […] nutrition diary app" named as an example, with the source | [naehrwertdaten.ch](https://naehrwertdaten.ch/en/downloads/) |

Attribution asked by these licences: *Contains information licensed under the Open Government Licence – Canada. Contains public sector information licensed under the Open Government Licence v3.0.* None of these bodies endorses openLife. Each food shows its source, and the settings page lists them all.

The Swiss terms are a sentence on the download page rather than a standard licence. To publish a copy without that table, remove its line in `main()` of `scripts/foods/build.py` and build again.

## Rebuild

```bash
python3 -I scripts/foods/build.py /some/folder/outside/the/repository
```

Standard library only. It downloads about 47 MB there, then writes `shared/data/foods-more.json` and, in that folder, `left-out.txt` with every food left out for its values or as a double, and why. `scripts/ciqual.py` makes the everyday table and is separate. Ids are `ciqual-…`, `cnf-…`, `usda-…` (FoodData Central id), `uk-…` and `swiss-…`: diaries keep them, so they never change.

## The same meaning everywhere

Values follow the definitions of Ciqual and of European labels (`scripts/foods/read.py`):

- **Carbohydrates** are available ones, fibre not included. North American tables give the total: fibre is taken off. When fibre is unknown the food is left out, except meat, fish, eggs and dairy, which have none. The British table counts in monosaccharide equivalents: starch is divided by 1.1 and double sugars by 1.05.
- **Salt** is sodium × 2.5. **Vitamin A** is in retinol equivalents (beta-carotene ÷ 6), as in Ciqual, or in RAE for the few foods whose carotenes are not given. **B3** is niacin itself, **B9** total folate, **K** phylloquinone, **omega 3** the sum of ALA, EPA and DHA. **Vitamin E** is alpha-tocopherol, equivalents in the British table.
- **Fibre** in the British table is the AOAC value; the older, lower NSP figure is not used.
- **Energy** is the kcal figure each table publishes. North America counts part of the fibre like other carbohydrates, so bran or pulses can read some kcal higher than on a European label.
- A value the table does not give stays missing. It is never turned into zero. Traces are zero, as in Ciqual.

Foods are left out when energy, protein, fat or carbohydrate is missing, when the parts add up to more than the whole, or when energy does not fit the macros (with room for bran, vinegar, cocoa and polyols).

## One food, once

A food is dropped when a table placed before it (France, Switzerland, Canada, United Kingdom, United States) already has it: same words in English, close words with close values, or the same French name. Also left out: baby food, chain restaurants, most brands of one country, foods "not further specified", meats that differ only by a trim or a grade, "with salt" and "decaffeinated" doubles. In a search, everyday French foods stay first as soon as one of them starts with the words typed.

## Names

- **Canada and Switzerland** publish French names. They are kept and tidied by `scripts/foods/names.py`: the class word in front goes ("Poisson, truite…"), words of Quebec and Switzerland are given as in France, agreement and typing errors are corrected.
- **British and American foods** have French names we wrote, one per line in `scripts/foods/uk.txt` and `usda.txt`. Only the foods listed there are used, so a food without a name of ours is not shipped.
- Checked on 220 names drawn at random from the finished table: 10 had a small fault of grammar or typing, all in the Canadian and Swiss names, and one of them could mislead. Those were corrected with their rule, so the rest should be a little under that rate (about 4%). Corrections are welcome.

## In the app

`shared/data/ciqual.json` is read when a food page opens, as before. `foods-more.json` (2.6 MB, 0.8 MB compressed) is read at the first search, then kept by the service worker; the Android app has it inside. The server reads it at the first search too and lets it go after ten quiet minutes. Household portions come from the Canadian and American tables, one cup being 250 ml in Canada and 240 ml in the United States: the grams are those of the table.
