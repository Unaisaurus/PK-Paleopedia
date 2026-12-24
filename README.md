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
data/species/some-animal.yaml: habitat.biomes.0: "tropicl" isn't in the biomes list. Did you mean "tropical"?
```

### Rules for the data

- Values come from the game. Real-world paleontology and guesses don't go in.
- `checkedIn` says which game version the numbers were last checked in.
- `size`, `space`, `adultRating` and `cost` can differ by sex. Write `both:` if they're the same, or `male:` and `female:`.

## Calculators

Every result says how far it can be trusted:

- **Checked in game**: the rule was compared with the game for that species.
- **Estimate**: worked out from measurements, but not confirmed for that species.
- **Pending**: the rule isn't known, so there's no number.

A species' own measurements go under `calculator` in its file. Animals or groups you looked up in the game go under `checks`. The tests replay every one of them, so a formula can't stop matching the game without anyone noticing, and they're what turns an estimate into "Checked in game".

| | What's known | What isn't |
| --- | --- | --- |
| Rating | Adults: a straight line from the smallest to the largest, to the nearest 5, then the mutation's multiplier, rounded up. | Young animals. |
| Cost | The measured ages and sizes. | The formula in between, and what a mutation does to it. |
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
