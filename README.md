# PK Paleopedia

An unofficial companion site for [Prehistoric Kingdom](https://store.steampowered.com/app/666150/Prehistoric_Kingdom/), in English and Basque. It isn't connected with the game's developers. The game's text, names and images belong to their owners.

- **Paleopedia**, an encyclopedia of the game's animals, with calculators. This is what's here now.
- **My Parks**, for keeping track of your own parks and animals. This comes next.

## Where everything is

| Folder | What's in it |
| --- | --- |
| `data/species` | One file per species. The file's name is its permanent ID. |
| `data/shared` | Everything species have in common, written once: biomes, diets, feeders, traits, diseases, clades, eras… |
| `data/labels.yaml` | The website's own text, such as buttons and titles. |
| `data/samples` | Made-up species for trying things out. They never get published. |
| `translations/basque.csv` | Every text on the site, with a column for Basque. |
| `images` | Pictures and icons. |
| `src/lib/calculators` | The formulas, each in its own file, with tests against numbers seen in the game. |
| `src/lib/profile` | The species page. `sections.ts` lists its sections in order. |

## Adding a species

1. Copy `data/species/acrocanthosaurus-atokensis.yaml` and name the copy after the new species, in lowercase with hyphens. Never change that name later, because favorites and links rely on it.
2. Fill in what you know and **delete the lines you don't**. Anything missing shows as "Pending" on the site.
3. If it mentions something new, such as a feeder no other species has, add that to its file in `data/shared` too.

Lists refer to things by ID, not by name: `biomes: [tropical, wetland]`. If an ID is mistyped, the site refuses to build and says what's wrong, for example:

```
data/species/some-animal.yaml: habitat → biomes → item 1: "tropicl" isn't in the biomes list. Did you mean "tropical"?
```

### Rules for the data

- Values come from the game. Real-world paleontology and guesses don't go in.
- `checkedIn` says which game version the numbers were last checked in. Without it, sizes, ratings and costs show as estimates.
- `size`, `growth` and `space` can differ by sex. Write `both:` if they're the same, or `male:` and `female:`.
- `growth` holds the smallest and the largest animal at each age you looked up, without mutations. An adult's length, height and weight go under `size` instead, and its rating and cost under `growth`, at maturity 100.
- Numbers go without units, and without dots or commas for the thousands: `20315`, `7.6`. Weights are in kilograms, so 1.21 t is `1210`.
- A text with a colon in it needs quotes around it.

## Calculators

Every result says how far it can be trusted:

- **Checked in game**: the number comes from the game, or the rule behind it was compared with the game for that species.
- **Estimate**: worked out from measurements, but not confirmed for that species.
- **Pending**: the rule isn't known, so there's no number.

What you enter under `growth` always shows exactly as it is, and the calculators work out the ages and sizes in between. Other animals or groups you looked up go under `checks`. The tests replay every one of them, so a formula can't stop matching the game without anyone noticing, and they're what turns an estimate into "Checked in game".

| | What's known | What isn't |
| --- | --- | --- |
| Length and height | The measured ages, with a straight line in between. | |
| Weight | The same, but as the cube of a length. | Where an animal suddenly gets much heavier for its length. Acrocanthosaurus does between 10% and 25% maturity, and around 75%. |
| Rating | A straight line from the smallest animal to the largest. Adults go to the nearest 5. A mutation multiplies the result, rounded up. | Between the measured ages it's an estimate. It comes from the length, if the species' own ratings follow it. |
| Cost | Every rating point costs the same. For Acrocanthosaurus that's about $6.24. A mutation multiplies the cost at the same rate as the rating. | The exact rounding with a mutation. |
| Exhibit size | The first animal of each sex needs more space than the others. | |
| Social groups | Species that form no groups: every animal is a nomad. | How herds are divided into groups. |

## Translating

`translations/basque.csv` opens in any spreadsheet program. Fill in the Basque column and leave the others alone. Words in curly brackets, such as `{n}` or `{name}`, get filled in by the site, but they can move around in the sentence. A text without a translation shows in English.

After adding or changing texts in the data files, run `npm run translations`. It adds the new texts to the sheet and points out where the English changed. It never deletes a translation.

## Pictures

Until a picture exists, its place shows the name of the file it's waiting for. Add a file with that name to the `images` folder and it appears. Files ending in `webp`, `avif`, `png`, `jpg`, `jpeg` or `svg` all work, whichever ending the placeholder suggests.

| Picture | File |
| --- | --- |
| Card thumbnail | `images/species/<species>/thumbnail` |
| One per skin | `images/species/<species>/skins/<skin>` |
| Silhouette with a keeper | `images/species/<species>/silhouette` |
| Gallery | `images/species/<species>/gallery/<picture>` |
| Icons | `images/icons/<list>/<id>`, such as `images/icons/biomes/tropical` |
| Icon next to a field's name | `images/icons/fields/<field>`, such as `images/icons/fields/herd-leader` |
| Nigel | `images/nigel/portrait` |
| Diseases and injuries | `images/ailments/<id>` |

To give one species more gallery pictures than the usual ones, list them in its file:

```yaml
gallery:
  - { id: at-the-river, name: At the river }
```

Large screenshots are best saved as `jpg` or `webp`. The whole published site can be at most 1 GB.

## Changing what a species page shows

- **A section:** add, remove or reorder it in `src/lib/profile/sections.ts`.
- **A field:** describe it in `src/lib/data/schema.ts`, name it under `field` in `data/labels.yaml`, and show it in its section, in `src/lib/profile/sections`.
- **A filter or a way of sorting:** add a line in `src/lib/browse/browse.ts` and its name in `data/labels.yaml`.

## Running it on a computer

It needs [Node.js](https://nodejs.org) 22.18 or newer.

```bash
npm install
npm run dev
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Runs the site while you work on it |
| `npm test` | Checks the calculators, the data and the browse page |
| `npm run check` | Looks for mistakes in the code |
| `npm run build` | Builds the finished site into `build` |
| `npm run translations` | Refreshes the translation sheet |

## Publishing

`.github/workflows/deploy.yml` publishes the site on GitHub Pages whenever something reaches the `main` branch. It has to be turned on once, in the repository's settings: Pages → Build and deployment → Source → GitHub Actions.
