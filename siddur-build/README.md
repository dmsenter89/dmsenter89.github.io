# Siddur content toolkit

Node toolkit for authoring `/siddur/` content: Hebrew transliteration and
Divine Name normalization, run once per edit to regenerate machine-derived
fields in the chapter JSON files under `data/siddur/`.

`data/siddur/**/*.json` **is** the source of truth — there is no separate
copy of chapter content living in this directory. Edit those files directly,
then run `generate.mjs` on the file you changed:

```bash
cd siddur-build
npm install                      # first time only, restores node_modules
node generate.mjs ../data/siddur/daily/before-sleep.json
```

This rewrites the file in place: normalizes the Divine Name in every `hebrew`
field, and regenerates `translit` for every `type: "text"` item. It never
touches `translation` — that's hand-authored and untouched by any tooling.

## Adding a new chapter

1. Add `content/siddur/<part>/<chapter>.md` — front matter only (`title`,
   `weight`, `robots: "noindex, nofollow"`), no body. `weight` controls
   sidebar order within the part.
2. Add `data/siddur/<part>/<chapter>.json` with the shape below.
3. Run `generate.mjs` on it (see above).
4. `hugo server -D` and check it renders — see "Verifying changes" below.

Adding a new **part** (e.g. `shabbat` alongside `daily`) additionally needs
a `content/siddur/<part>/_index.md` (title + weight, same front matter
shape) — that's what gives the part a heading in the sidebar. No template
changes are needed; the sidebar nav and chapter layout are fully generic
over the content tree.

## Chapter JSON schema

```json
{
  "title": "Chapter Title",
  "sections": [
    {
      "id": "section-slug",
      "title": "Section Heading (renders as <h2 id=\"section-slug\">)",
      "items": [
        {
          "type": "rubric",
          "id": "rubric-1",
          "hebrew": "unvocalized instructional Hebrew",
          "translation": "English gloss of the instruction"
        },
        {
          "type": "text",
          "id": "item-id",
          "hebrew": "vocalized liturgy, with niqqud",
          "translit": "filled in by generate.mjs — do not hand-author",
          "translation": "original English translation, hand-authored"
        },
        {
          "type": "include",
          "ref": "shared/shema",
          "sectionId": "shema-paragraph-1"
        },
        {
          "type": "expandable",
          "id": "purim-al-hanissim",
          "label": "Purim — Al HaNissim",
          "items": [
            { "type": "text", "id": "purim-cue", "hebrew": "...", "translation": "..." },
            { "type": "text", "id": "purim-full", "hebrew": "...", "translation": "..." }
          ]
        },
        {
          "type": "group",
          "id": "food-type-choice",
          "items": [
            { "type": "rubric", "id": "grain-label", "hebrew": "...", "translation": "For the five grains:" },
            { "type": "text", "id": "grain-row", "hebrew": "...", "translation": "..." }
          ]
        },
        {
          "type": "toggle",
          "id": "amidah-middle",
          "options": [
            { "id": "full", "label": "Full Amidah", "items": [ { "type": "text", "id": "...", "hebrew": "...", "translation": "..." } ] },
            { "id": "havinenu", "label": "Havinenu", "items": [ { "type": "text", "id": "...", "hebrew": "...", "translation": "..." } ] }
          ]
        }
      ]
    }
  ]
}
```

- `type: "rubric"` — unvocalized instructional Hebrew (stage directions,
  halachic notes). No transliteration is generated — the library needs
  niqqud to produce anything meaningful, and this text isn't recited anyway.
  Optional `lead` / `hebrewLead` strings render in bold ahead of the
  `translation` / `hebrew` text, as a run-in topic label (see Daily > Hălakha).
  `hebrew` and `translation` are rendered as raw HTML, so a rubric can carry
  a link (`<a href="…">`); escape any literal `<` or `&`.
- `type: "text"` — vocalized liturgy that goes through all three display
  toggle states (Hebrew / transliteration / translation).
- `type: "hebrew"` — Hebrew-only reference text with no transliteration or
  translation (e.g. the ṭĕ'amim names in Appendix > Ṭĕ'amim). Always visible,
  independent of the Hebrew/translit/translation display toggle, since
  there's no other representation to fall back to. `generate.mjs` should
  **not** be run against these items (there's no `translit` field to fill
  in, and none should be added). The `hebrew` string is rendered as raw
  HTML, so it can carry spans: the ṭĕ'amim list wraps each conjunctive in
  `<span class="taam-conj">` to set it lighter than the disjunctives.
- `type: "include"` — splices another data file's section in by id, inline,
  at this point in the item list (no extra heading is introduced). Used for
  content reused across chapters — see "Shared content" below. Resolves via
  `ref` split on `/` and indexed into Hugo's site data (so `"shared/shema"`
  → `data/siddur/shared/shema.json`), then finds the section whose `id`
  matches `sectionId` and renders its `items` in place.
- `type: "expandable"` — a collapsed-by-default `<details>` box (no JS) for
  occasion-specific insertions that most readers skip most days (Al HaNissim
  on Purim/Chanukah, Ya'aleh V'Yavo on Rosh Chodesh/Chol HaMoed). `label` is
  the always-visible English summary text; `items` is a nested array
  rendered exactly like a section's items (typically a short "cue" `text`
  item followed by the `full` inserted text — see Blessings After Eating for
  a worked example). **`generate.mjs` recurses into `expandable` items'
  nested `items` array** — anything with an `items` array gets walked, so
  this composes with more nesting if it's ever needed.
- `type: "group"` — the same nested-`items` shape as `expandable`, but
  rendered as an always-open bordered box instead of a collapsed `<details>`.
  Used for a set of mutually exclusive alternatives that should all stay
  visible at once, e.g. the grain/wine/fruit choice in Me'en Shalosh
  (Blessings After Eating → Other Foods): a `rubric` label + `text` row per
  option, boxed together so the reader can see all the choices without
  expanding anything.
- `type: "toggle"` — a radio-button group for choosing between alternative
  renditions of the same passage, e.g. the full Amidah vs. Havinenu in the
  middle of the weekday Arvith Amidah, or the four Shabbat nusachim
  (Arvith/Shahrith/Minha/Eretz Yisrael) for Kedushat HaYom in Tefilah.
  `options` is an array of `{id, label, items}` objects; `items` is a
  nested array rendered like a section's items. The first option is
  selected by default. Only one panel is ever shown — unlike `group`,
  these aren't meant to be compared side by side. The CSS keys the visible
  panel to radio/panel position via `:nth-of-type`, so up to four options
  is a hard limit, not just a convention — extend the CSS rules in
  `assets/siddur.css` (and the doc comment in
  `layouts/_partials/siddur-item.html`) if a fifth is ever needed.
- `type: "links"` — a row of pill-shaped jump links to another chapter or
  section, used to move between a daily service and its Shabbat (later Yom
  Ṭov) replacement. `label` is the row's lead-in text; `links` is an array
  of `{href, label}`. Keep the label generic ("Not a weekday?") and let each
  pill name the occasion ("Shabbat →"), so a new occasion is just another
  pill. An `href` whose hash is a toggle radio's id
  (`#siddur-toggle-<toggleId>-<optionId>`, e.g.
  `/siddur/shabbat/tefilah/#siddur-toggle-kedushat-hayom-shahrith`) opens
  with that option preselected (`assets/siddur.js`). No `hebrew`, so
  `generate.mjs` leaves it alone.

  It can sit in a section's `items` like any other item, or in the
  section-level **`jumpLinks`** field, which renders right under the
  section heading. Use `jumpLinks` for any link meant only for this page
  when the section's items get `include`d elsewhere: `include` copies only
  `items`, so `jumpLinks` stays put. (Shaḥrith's 'Ămidha includes Minḥa's,
  so an item-level link there showed up twice, once pointing at the wrong
  service.)

  ```json
  { "id": "amidah", "title": "'Ămidha",
    "jumpLinks": { "type": "links", "id": "amidah-jump", "label": "Not a weekday?",
      "links": [ { "href": "/siddur/shabbat/tefilah/#siddur-toggle-kedushat-hayom-minha", "label": "Shabbat →" } ] },
    "items": [ ... ] }
  ```

  Current wiring: each daily 'Ămidha → Shabbat 'Ămidha (matching service);
  end of Shaḥrith's ʾAshre → Shabbat Musaf; after the Shabbat 'Ămidha, a
  "Continue:" row back to 'Arvith/Minḥa `#conclusion` and Shaḥrith
  `#ashrei` (Sedher HaYom is skipped on Shabbat); after Musaf → Shaḥrith
  `#kawe`. Top of Minḥa's Taḥănun (so Shaḥrith's too, via `include`) →
  Yamim Noraʾim > Widduy `#widduy`, with a "Continue:" row back to each
  service's `#tachanun`. Each of those daily rows also has a "Yom Ṭov →"
  pill to Holidays > Shalosh Rĕghalim `#amidah` / `#musaf`, whose
  "Continue:" rows match the Shabbath page's. End of Upon Waking's Morning
  Supplication → Blessings on Miṣwoth `#sisith` / `#tefillin` ("Before
  Shaḥrith:"); end of Zĕmiroth → Shaḥrith `#shema` ("Continue:").

  The Shalosh Rĕghalim page doesn't use a toggle for the festival. Where
  only the festival's name changes, the shared text is split around a
  `group` of labeled rows, one per festival (the Mĕ'en Shalosh pattern), so
  you can see how the bĕrakha is built. Shabbath and Ḥol HamMo'edh changes
  go in inline brackets (`[בשבת: …]`, `[ביום טוב: טוֹב]`). Musaf `include`s
  the paragraphs it shares with that page's own 'Ămidha section.

## Seasonal parts

Insertions that belong *inside* a paragraph on certain days (Ya'ăleh
Wĕyavoʾ in Rĕṣeh, 'Al HanNissim in Modim, the Ten Days endings) don't get
their own item. The `text` item carries `parts` instead of
`hebrew`/`translation`: consecutive pieces of one paragraph, each with its
own `hebrew`, `translation` and (generated) `translit`. A part may add:

- `when`: space-separated occasions it belongs to (`rosh-hodesh`,
  `hol-hamoed-pesah`, `hol-hamoed-sukkoth`, `hanukka`, `purim`, `ten-days`),
  or `!occasion` for the everyday wording that occasion replaces (e.g.
  `הָאֵל הַקָּדוֹשׁ` is `!ten-days`, `הַמֶּלֶךְ הַקָּדוֹשׁ` is `ten-days`).
- `form`: `full` or `short`. The Full 'Ămidha shows `full` parts; the
  Abbreviated and Hăvinenu options show `short` ones (Rabbi Abadi's one-line
  Ya'ăleh Wĕyavoʾ and 'Al HanNissim). With no `amidah-middle` toggle on the
  page, `full`.
- `label` / `hebrewLabel`: shown only when every addition is on show.

`assets/siddur.js` reads today's Hebrew date (`Intl`, Hebrew calendar),
shows the parts that fit, tints them, and puts a "Today: …" line and an
"All additions" button under the display toggle. An evening service reads
the next Hebrew day from noon on: pages with `evening: true` in front
matter ('Arvith), or Shabbath's `-arvith` toggle option. Ḥol HamMo'edh uses
the Land of Israel's days; the extra Diaspora Yom Ṭov day is on the Yom Ṭov
page, which suppresses those parts. With no script every part shows,
labeled, with a dashed underline.

An `include` may carry `suppress`, a list of occasions whose parts never
show in that splice: Musaf's and the Yom Ṭov page's Rĕṣeh have no Ya'ăleh
Wĕyavoʾ.

Not yet covered: 'Ănenu for fast days and Naḥem for Tish'a BĕʾAv.

## Divine Name

Every occurrence of the Tetragrammaton — the "יי" shorthand and any
differently-vowelized spelling alike — gets normalized to a single
consistent form: **יְיָ** (yud-sheva, yud-qamats). English always reads
"Adhonay".

This used to be the unvocalized י״י (gershayim) form, but real niqqud on the
letters is what a browser/font needs to correctly position a following
cantillation mark (ta'am) — with no niqqud there's nothing for the mark to
attach to, and it renders as a stray glyph trailing after the letter instead
of tucked under/over it. Confirmed across multiple fonts; not fixable with
CSS. `יְיָ` looks slightly different from the more common י״י abbreviation,
but is itself a standard Sephardic convention, and fixes the rendering.

Implementation lives in `normalize-divine-name.mjs`: `normalizeDivineName()`
rewrites the saved `hebrew` field (dropping the source's original varied
niqqud on that word, preserving cantillation if present); `generate.mjs`
then shields `יְיָ` behind a placeholder before calling `transliterate()` and
swaps in "Adhonay" afterward, since the library has no clean way to force a
fixed reading for a specific word/phrase — it would otherwise transliterate
the letters literally (e.g. "yĕya").

**Known gap:** some heavily-disguised variants in as-yet-unprocessed source
content (extra consonants inserted, not just revocalized — e.g.
"יוּהוּווּהוּ") aren't matched by the current regex. Review `generate.mjs`
output before normalizing any chapter that might contain those.

## Cantillation punctuation in translit

The transliteration library silently drops sof pasuq (׃) and paseq (׀)
instead of rendering them, which turns a transliterated biblical passage
(Tehilla, the Amida's scriptural quotes, Ashrei, etc.) into one run-on line
with no indication of where each verse ends. `punctuation.mjs` shields both
marks before calling `transliterate()` and swaps them back into `translit`
afterward — sof pasuq becomes `.`, paseq is dropped with its surrounding
whitespace collapsed to one space. The saved `hebrew` field is untouched.
Add another cantillation mark here if a future chapter needs one; nothing
else needs to change.

Ordinary punctuation has a related library bug: a maqaf compound touching any
non-Hebrew character (`.` `,` `;` `:` brackets, parentheses, em-dash) loses
every dagesh in its second word — `כָל־רוֹאֵינוּ.` came out `khol-roʾenw.`,
`הַזְּמַנִּים` lost its doubling. `generate.mjs` therefore splits each `hebrew`
string on punctuation and transliterates only the Hebrew between, passing the
punctuation through as-is. ASCII `"` is left out of the split, since it
stands in for gershayim inside abbreviations.

## Gender-variant inline labels

Some liturgy has a short instructional label marking where the text differs
by the reciter's gender. Following ArtScroll, both choices go inline in one
bracket, each labeled: `[אִישׁ: מוֹדֶה / אִשָּׁה: מוֹדָה] אֲנִי`. The labels
themselves (`אִישׁ:`, `אִשָּׁה:`) aren't recited, so transliterating them
literally (`ʾishsha:`) would be misleading. `inline-labels.mjs` maps known
labels to a plain English rendering (`אִשָּׁה:` → `a woman says:`) that
`generate.mjs` substitutes into `translit` only — the saved `hebrew` and
rendered page both keep the real label. Add new labels to `LABEL_MAP` there
as they come up; nothing else needs to change. The same labeled-bracket form
works for other conditional insertions, e.g. Tĕfillath HaDerekh's
`[אִם חוֹזֵר בּוֹ בַּיּוֹם: וְתַחֲזִירֵנוּ לְשָׁלוֹם]`.

Two patterns for gender variation:

- **Same blessing, one word swaps**: the labeled bracket above, in place of
  the word, e.g. `...שֶׁלֹּא עָשַׂנִי [אִישׁ: גּוֹי / אִשָּׁה: גּוֹיָה]׃`. The
  English translation stays unmarked when English doesn't vary.
- **Fully separate blessing**: e.g. the third of the three "shelo asani"
  blessings — a rubric cues each version (`האיש מברך` / `האשה מברכת בלי שם
  ומלכות`) and each gets its own `text` item. Check
  `Siddur_Edot_HaMizrach` on Sefaria (public API, no auth:
  `https://www.sefaria.org/api/texts/<ref>?lang=he&with=all`) before
  inventing a new pattern for a blessing that already has one.

## Optional bracketed text

Text in `[...]` (Hebrew and English both) is optional/commonly-included
liturgy, kept literally in the JSON and rendered as plain text with the
brackets visible — no toggle, matching how printed siddurim show it. See
Modeh Ani's `[וֵאלֹהֵי אֲבוֹתַי]` for an example.

## Shared content

Text recited identically in multiple chapters (e.g. the Shema, needed in
both the bedtime and morning/evening services) lives once in
`data/siddur/shared/<name>.json`, in the same schema as a chapter (`title` +
`sections`), and gets pulled into a chapter via a `type: "include"` item
(see schema above). Run `generate.mjs` on the shared file directly, the same
as any other content file.

## Phrase breaks and Learn by Heart

Appendix > Learn by Heart (`layout: "memorize"`) practices prayers phrase by
phrase. The words are never copied: a ` | ` inside a `text` item's `hebrew`
and `translation` marks where a phrase ends, `generate.mjs` carries it into
`translit`, and every other page strips it. Type the same number of marks in
Hebrew and English, then run `generate.mjs`; the build fails if the counts
differ. A `parts` item is joined before splitting, so end a part with ` |` if
the phrase ends there (Rĕṣeh), and leave it off if the phrase runs on
(`בָּרוּךְ אַתָּה יְיָ,` + `הָאֵל הַקָּדוֹשׁ.`).

A phrase is a clause that means something on its own, said in one breath,
usually three to seven words. Keep a line long rather than leave a fragment,
and never leave `בָּרוּךְ אַתָּה יְיָ` by itself.

Passages are in `data/siddur/appendix/memorize.json`: each has `items`, the
same `include` items a chapter uses (here `itemIds` can also reach inside a
`toggle`). To add one, mark the text and add an entry. `cues` (top level) names
the bĕrakhoth, keyed by item id and shown above that item's first phrase. A
passage's own `cues` list instead gives one key per phrase (Hăvinenu; two keys
separated by a space show both). Seasonal parts use the everyday wording;
`-summer` / `-winter` items and the rain and Moṣaʾe Shabbath brackets get a
checkbox. Code: `layouts/siddur/memorize.html`, `siddur-phrases.html`,
`assets/memorize.js`.

## Appendix / reference tables

Some pages aren't liturgy at all — they're plain reference tables (Appendix
> Pronunciation & Transliteration, Appendix > Sedher HaMishmara). These use a different
content shape and a different layout, not the `sections`/`items` schema
above:

```json
{
  "title": "Page Title",
  "tables": [
    {
      "id": "table-slug",
      "title": "Table Heading (renders as <h2 id=\"table-slug\">)",
      "intro": "optional HTML paragraph shown above the table",
      "headers": ["Column 1", "Column 2"],
      "hebrewColumn": true,
      "rows": [["א", "..."], ["ב", "..."]]
    }
  ],
  "note": "optional italic footnote shown below all tables",
  "notes": [
    { "id": "slug", "title": "Heading", "items": ["HTML bullet", "..."] }
  ]
}
```

The content `.md` file needs `layout: "tables"` in its front matter (routes
to `layouts/siddur/tables.html`, which resolves the data file the same
path-mirroring way `single.html` does, then hands each table off to
`layouts/_partials/siddur-table.html`). `hebrewColumn: true` styles and
marks up (`lang="he" dir="rtl"`) each row's first cell as Hebrew; omit it
for tables with no Hebrew column (e.g. Sedher HaMishmara).

**Appendix > Study Cycles** (`content/siddur/appendix/study-cycles/`) groups
the study plans: Sedher HaMishmara (a `tables` page) plus Tanakh by
Parasha, Even Tanakh Year and the Five-Day Seder Cycle, which use
`layout: "tanakh-cycle"` (`layouts/siddur/tanakh-cycle.html` +
`assets/tanakh-cycle.js`). Their data file is
`{ weekNames?, plans: {"6"?: [day], "5": [day]} }`, built by
`study-cycles/` (see its README), so rebuild it rather than hand-editing it.
Rows without Nakh (`n`/`k`) make a Torah-only page (the Five-Day Seder Cycle,
one EY triennial seder a week); with no `"6"` plan the 6/5-day toggle is
hidden. A row's optional `fin` (closing words) shows after `inc` on wide
screens only. Front matter
`dayLabel` ("Day" → "Day 1"…) and `catchUp` replace the weekday names and
the catch-up line. The intro is
the page body and "How the plan was made" is front matter `notes`. The
6/5-day and Torah/Nakh choice is remembered per page in localStorage under
`siddur-cycle-<file name>`.

Sedher HaMishmara's word counts (the stats row and the Words column) come
from `node mishmara-lengths.mjs`, which fetches each row's Torah, Nĕviʾim,
Kĕthuvim and Mishna text from Sefaria and writes `lengths` and `stats` into
its JSON. Re-run it after changing any of that table's readings
(`just update-seder-hamishmarah` keeps the counts only while the rows are
unchanged, and says so when they need redoing). Words are
split on spaces and maqaf, matching the other two cycles' data to within
about half a percent. A new Mishna name in the table needs a `MISHNA` entry
in the script (site spelling → Sefaria title).

**Appendix > Ḥumash Map** (`layout: "chumash-map"`) reads
`data/siddur/appendix/chumash-map.json`: five books → sections → 54
parashiyyoth (poster word, hook, Kaplan §, and paragraph `details` lines whose
`ref` becomes a Sefaria link), plus the Sinai `spine` and the `covenant`
thread (stops link to parasha ids). Hand-edit the JSON; it was extracted once
from the "Chumash Map: Content Draft" doc. Anything with class `cm-word`
(book words, poster words) is blanked by the page's "Quiz me" checkbox.
The "Five books" section is also the printable poster: printing the page
prints only that section, on one US Letter landscape page (`@page` lives in
the layout so other siddur pages stay portrait), and with "Quiz me" on it
prints as a fill-in copy with ruled blanks. Badge colors are the spine period,
found by comparing each parasha's running number (1–54) to the running total
of the periods' `w`, so keep `w` in parasha counts. If the poster grows, check
it still fits one page by printing to PDF.

**Appendix > Taryag Miṣwoth** pages share `data/siddur/appendix/taryag/miswoth.json`,
the 613 keyed `A1`–`A248` and `L1`–`L365` in the order of the Rambam's list in
the Mishneh Torah introduction, as Mechon-Mamre's critical edition prints it
(mechon-mamre.org/i/00n.htm, from Yemenite manuscripts, so no censor-era
wording). `he` is that entry verbatim; `en` is Glazer's 1927 translation (public
domain, from Sefaria) brought into site style (Shabbath, Pesaḥ, kohen, ṭameʾ,
Hashem, and meaning fixes where Glazer strays from the Rambam) and is meant to
be hand-edited; `refs` are Sefaria refs
(the Rambam's own, or Sefaria's links where his list cites none); `hinukh` is
the Sefer HaḤinukh number; `shm` appears only where Sefer HaMitzvot numbers the
miṣwa differently. It was extracted once, so edit it by hand and run
`just check-miswoth --aht`: it checks the structure and that every Ḥinukh
number, Sefer HaMitzvot number and verse agrees with AlHatorah's Mitzvot
table. The few deliberate exceptions (L148 has no Ḥinukh number; L310/L311
follow Mechon-Mamre's order, not the common printed one; L336 has no verse)
are listed at the top of `check-miswoth.mjs`.

**Appendix > Taryag Miṣwoth > The Six Orders of Horeb** (`layout: "horeb"`)
reads `data/siddur/appendix/horeb.json`: Hirsch's goal and three principles
(justice, love, education) from Letter 10 of the *Nineteen Letters*, then the
six orders in *Horeb*'s own order, each with its principle, Grunfeld's
subtitle and start page, Hirsch's Letter 10 definition, a short `how` text
(quotes are from Drachman's 1899 translation), and its chapters. The 118
chapters and their § ranges (`s`, Hirsch's paragraphs, which is how Sefaria
numbers *Horeb*) were extracted once from Sefaria's "Topic" grouping of the
book; chapter titles are Grunfeld's, with Hebrew terms in the site's
transliteration so a student can find them in his translation. Hand-edit the
JSON. The principle bands span runs of adjacent orders with the same
principle, computed in the layout. The overview prints alone on one Letter
landscape page, Quiz me works as on the Ḥumash Map (the script is the shared
`_partials/siddur-quiz.html`), and the Weiner comparison is screen only.
After editing titles, print to PDF and check it's still one page: the
Miṣwoth column is the tallest, and the principle legend is what spills first.

**Appendix > Pronunciation & Transliteration is auto-generated, not
hand-authored.** Letter names, sound descriptions, and notes live as
hand-curated prose in the generator; only the "Write" symbols come from
the schema. Run
`node generate-transliteration-table.mjs` (no arguments) to regenerate
`data/siddur/appendix/transliteration.json` straight from `schema.mjs`,
resolved through the same `new SBL(sephardicSchema)` default-merging that
`transliterate()` itself does internally — so the reference page can never
drift from the actual transliteration behavior. Re-run it any time
`schema.mjs` changes, or after editing the prose in the generator.

The same page carries a **print-only ʾAlef-Be poster** (`poster: "alefbet"` in
its front matter → `layouts/_partials/siddur-alefbet-poster.html`, hidden on
screen, two Letter portrait pages). Names, sounds, groups and vowels come from
`transliteration.json`; only the cell order, gematria, hint words, Arabic
letters, vowel grouping and the ṣerufim chant are hand-kept in
`data/siddur/appendix/alefbet-poster.json`. After regenerating, print the page
to PDF and check each page still fits.

**Daily > For Toddlers** also prints (`poster: "toddler"` →
`layouts/_partials/siddur-toddler-poster.html`, hooked into `single.html` the
same way): a two-column page like a printed siddur, one Letter portrait page
per display option that's on (Hebrew, Translit, English; all three if none
is). The text comes from the chapter's own sections, so it can't drift. The
chapter's top-level `poster` field holds the header, the Sukka 42a quote,
the print order of the sections, their Hebrew headings, and `col` (which
section starts the second column). The Hebrew page is nearly full, so after
adding anything print all three copies to PDF and check that each is one page.

## Printing chapter pages

Every chapter page (`single.html` without a `poster`) prints on half-letter,
5.5×8.5in, the size of a small siddur. On a Letter printer, Chrome scales it
up to fill the sheet, or "Pages per sheet: 2" prints two true-size pages to
cut or fold. The page title runs as a header with page numbers at the foot
(`@page` margin boxes in `single.html`). The printout follows the display
toggle: Hebrew only is one column of large justified Hebrew; with
transliteration too, the two sit side by side by paragraph, Hebrew on the
right, and the English is centered in italics below. Only what shows on
screen prints: the chosen toggle option, today's seasonal parts, opened
expandables. Rubrics and the page intro print in small accent-colored
sans-serif with a rule beside them, so they can't be mistaken for
translation. A page with a `poster` sets its own `@page` and hides all this.

A rubric is kept on the page with the item after it, but not with another
rubric: a long run glued together can't fit a page, and Chrome then breaks
right after the title. A section that must stay whole gets its own rule
(Ṭĕ'amim's For Torah heading and list start a fresh page together). After a
print change, print a rubric-heavy page (Daily > Hălakha) to PDF too.

## Content source

Hebrew text and translation base material comes from the user's Google Doc
"Siddur Skeleton". Two "Ways of Torah" siddur PDFs live in the same Drive
folder as reference material — **do not copy phrasing from that published
translation**; write original translations from the Hebrew. The doc grows
over time; re-fetch it rather than trusting a stale copy when picking up new
content.

## Biblical citations

For any **direct biblical citation** (a verse or passage quoted as such, not
liturgy that merely echoes biblical language), **always pull the Hebrew with
ta'amim from Sefaria** ("Miqra according to the Masorah", the default Hebrew
version) rather than using the unpointed-for-cantillation text from the
source doc. Strip Sefaria's HTML (`<b>`, `&thinsp;`, the `{פ}`/`{ס}`
parasha-break spans), keep maqqef, paseq and sof pasuq, drop any hand-added
commas, then run `generate.mjs` as usual — it normalizes the Divine Name
while preserving the cantillation.

The English is an original translation like everything else (see below), and
carries **no inline verse reference** — no `(Psalm 118:20)` after the text.

## Translation style

All English is original, written from the Hebrew, in one of two registers.

**Recited texts** (`type: "text"` — prayers, psalms, Tanakh quotes):

- Loose iambic meter, a natural 4–5 stress-beat pulse per thought unit, easy
  to say aloud.
- Continuous prose, never broken into poetic lines; commas, semicolons and
  em-dashes mark the breath pauses.
- Warm, dignified, traditional and reverent, in the register of prayerbooks
  like Kehot or ArtScroll.
- Fixed vocabulary: *melekh* = King (never "Sovereign"); *qoneh* = Maker,
  Creator or Possessor (never "owner"); *ḥesedh* = loving-kindness, kindness
  or devotion; *raḥamim* = compassion or mercy; *ḥasde avoth* = devotion /
  merits of the Patriarchs.
- *ʾavoth* / *ʾăvothenu* = forefathers, our forefathers (not "ancestors" or
  "fathers"); "the Patriarchs" where the three are meant.
- Avoid "sin": in English it carries Christian connotations the Hebrew does
  not have. *ḥeṭʾ* is missing the mark — "err", "error", "failings", "shortcomings", whichever reads naturally in
  context; *'awon* = wrongdoing (plural "wrongs"; "guilt" where it means the
  burden carried); *pesha'* = defiance, "defy". Not "iniquity" or
  "transgression" either — they sound just as churchly. "Sin" is a last resort, for where nothing else works.
- *tĕshuva* = return ("who desires our return"), never "repentance". In
  rubrics it stays untranslated — tĕshuva, glossed once as "(return)".
- The Tetragrammaton is always "Adhonay". Where the Hebrew actually reads
  אֲדֹנָי (not the Tetragrammaton), write "my Lord".
- שַׁבָּת is "Shabbath", never "Sabbath".
- No KJV archaisms (thou, thee, wilt, doth) — modern capitalized pronouns
  (You, Your, He, His). No bracketed editorial insertions. No academic or
  bureaucratic wording.

**Informational texts** (`type: "rubric"` — halakha, instructions, notes):

- Plain, modern, accessible prose with no poetic rhythm; clarity comes first.
- Friendly, warm and conversational, like an encouraging guide; address the
  reader as "you" where the Hebrew's impersonal "he" allows it.
- Technical terms stay in transliteration: bĕrakha (not "blessing"), miṣwa
  (not "commandment"), and nouns like ṣiṣith, miqweh, ṭumʾa — glossed once in
  parentheses where a reader may not know them. Procedural jargon goes into
  English: "by Torah law", "by rabbinic law", "ideally", "after the fact"
  (not min hattora, middivre sofĕrim, lĕkhattĕḥilla, bĕdhi'ăvadh).
- *ṣeʾth hakkokhavim* stays transliterated — an English stand-in like
  "nightfall" misleads — glossed "(when the stars come out)" once per
  section where it appears.
- Source citations are kept exactly as they stand.
- Never cut content. If a passage reads as heavily mystical or kabbalistic,
  translate it and flag it to the user, who decides what to remove.

**Hebrew terms in visible English** (translations, section and page titles,
labels) use the site's technical transliteration scheme, the same one
`generate.mjs` produces, capitalized as English: Qiddush, Shabbath, Minḥa,
rĕvi'ith, Shulḥan 'Arukh, Sĕ'udha Shĕlishith — not Kiddush, Shabbat, Mincha.
Ids, file names and URLs stay plain ASCII (`kiddush-leil-shabbat`).
Ayin is a plain apostrophe and aleph is ʾ, as `generate.mjs` writes them:
Shavu'oth, 'Ăvodha, Yĕhoshua', but Qĕriʾath, Nissuʾin. Don't use ʿ for ayin
(the one exception is the Arabic letter name ʿayn on the Pronunciation page).

The title רִבִּי of a Talmudic sage is "Ribbi" (two ḥiriqs, as we pronounce
it) — Ribbi Ḥănanya ben 'Ăqashya, Ribbi Yĕhudha. Later and modern rabbis are
"Rabbi" (Rabbi Mordechai Eliyahu). In Hebrew, write ז״ל with gershayim (״),
not a straight quotation mark.

## Settled wording

Wording the user has approved. Before translating anything new, grep its
opening Hebrew words across `data/siddur/` and check this list: if a verse,
blessing formula or stock phrase is already translated, reuse that wording
verbatim so the site reads as one voice. Add to the list as new wording is
approved. ("Batch" numbers below refer to the 2026-10 retranslation passes.)

- **Blessing opening:** "Blessed are You, Adhonay our God, King of the
  universe, who has sanctified us with His commandments and commanded us …"
- **Boreʾ pĕri haggefen** (הַגֶּפֶן, never haggafen): "… who creates the fruit of the vine."
- **HaMoṣiʾ:** "… who brings forth bread from the earth."
- **Mĕqaddesh hashShabbath:** "… who makes the Shabbath holy."
- **Psalm 116:13:** "I lift the cup of salvation, and call upon the name of
  Adhonay."
- **Psalm 118:1:** "Give thanks to Adhonay, for He is good, for His
  loving-kindness endures forever."
- **Psalm 118:20:** "This is the gate of Adhonay; the righteous shall enter
  through it."
- **Psalm 90:17:** "May the pleasantness of my Lord, our God, be upon us;
  establish for us the work of our hands — the work of our hands, establish
  it."
- **Psalm 145:15–16:** "The eyes of all look to You in hope, and You give
  them their food in its season. You open Your hand, and satisfy the desire
  of every living thing."
- **Numbers 6:24–26:** "May Adhonay bless you and keep you. May Adhonay make
  His face shine upon you, and be gracious to you. May Adhonay lift up His
  face toward you, and grant you peace."
- **Genesis 2:1–3** and **Exodus 31:16–17:** as on the Qiddush page.
- **Shared core** — the Shĕma' (Deuteronomy 6:4–9), the Thirteen Attributes
  (Exodus 34:5–7, 9) and every weekday 'Ămidha blessing are settled as they
  stand in `data/siddur/shared/`; copy from there, including Psalm 51:17,
  Psalm 19:15, Psalm 113:2–4, Psalm 8:10 and 'Oseh shalom.
- **Daniel 9:18:** "… not on account of our own righteousness do we lay our
  pleas before You, but on account of Your great compassion." (Minḥa
  Taḥănun and Ribbon ha'olamim alike.)
- **Psalm 19:15:** "May the words of my mouth and the meditation of my heart
  find favor before You, Adhonay, my Rock and my Redeemer."
- **Daily services** — the three Shĕma' paragraphs, the 'Arvith bĕrakhoth
  (Ma'ăriv 'ăravim, ʾAhăvath 'olam, ʾEmeth weʾĕmuna, Hashkivenu), ʾAtta
  ḥonantanu, Psalm 121 and 'Alenu are settled as they stand in
  `data/siddur/daily/arvith.json`; Psalm 145, Psalm 25 and the Taḥănun
  verses as in `data/siddur/daily/minha.json`. Copy from there.
- **Psalm 20:10:** "Adhonay, save us! May the King answer us on the day we
  call."
- **Psalm 78:38:** "And He, being compassionate, pardons wrongdoing and does
  not destroy; time and again He turns back His anger, and does not rouse
  all His wrath."
- **Psalm 46:8 / 84:13:** "Adhonay of hosts is with us; the God of Jacob is
  our stronghold, Selah. Adhonay of hosts, happy is the one who trusts in
  You."
- **Psalm 84:5 / 144:15:** "Happy are those who dwell in Your house; they
  shall praise You evermore, Selah. Happy is the people for whom this is so;
  happy is the people whose God is Adhonay."
- **Psalm 25:6:** "Remember Your compassion, Adhonay, and Your kindnesses,
  for they are from of old."
- **More fixed renderings:** כפר = pardon; הַשָּׂטָן = the Adversary; צְדָקָה
  וָחֶסֶד = charity and loving-kindness; חֲסִידִים = the devout / Your devout
  ones; inline Hebrew cues stay bracketed ("[Quietly:]", "[in the rainy
  season: …]").
- **Page intros:** the prose body of a page's `.md` file is informational
  register too — rewrite it along with the JSON.
- **Citations in rubrics** keep their references but go into the scheme
  (Shulḥan 'Arukh, ʾOraḥ Ḥayyim; Moram for the Rema; "Rambam, Tĕfilla 4:19").
- **Havdala formula:** "… between the holy and the ordinary, between light
  and darkness, between Israel and the nations, and between the seventh day
  and the six days of work."
- **Stock phrases:** "our God and God of our forefathers"; "May it be Your
  will, Adhonay our God and God of our forefathers, …"; "speedily in our
  days"; "for the sake of His name"; "Selah" (English form, like Amen).
- **Fixed renderings:** רחמים = compassion ("have mercy on us" only for the
  verb רַחֵם); מַצְמִיחַ = makes … spring forth; צֶמַח דָּוִד = the branch of
  David; קֶרֶן = horn; שְׁכִינָה = His Presence; טֹטָפֹת = an emblem; מִינִים =
  heretics; biblical names in their English forms (Jesse, Zion, Rebecca).
- **חטא / עון / פשע:** err, error, failings, shortcomings ("for we have
  erred", "those who err") / wrongdoing, wrongs / defiance, "we have defied
  You", "the defiant". יִרְאַת חֵטְא = "we fear to do wrong".
  See the "sin" rule in `README.md`.
- **תְּשׁוּבָה:** "return" in recited text ("restore us to Your presence in
  whole-hearted return … who desires our return"); "tĕshuva" in rubrics.
- **Participles after a second-person opening** stay second person ("You
  make the dew fall", "You sustain the living").
- **Rubric vocabulary:** "say the bĕrakha" (not "recite the blessing");
  "the service" for תפלה as a prayer service; "ask a rabbi"; "Hashem", not
  "God", for God in rubrics ("pray to Hashem", "between you and Hashem"),
  except in a quoted formula ("Adhonay, the God of Israel"); "our custom" /
  "the widespread custom" for מנהג; "a barrier (ḥăṣiṣa)"; "vessels" for כלים.
- **Shaḥrith** — Yoṣer ʾor, ʾAhăvath 'olam, ʾĔmeth wĕyaṣṣiv, the Sedher HaYom
  verses, Qawweh and ʾEn kelohenu are settled as they stand in
  `data/siddur/daily/shahrith.json`; HaMappil and Psalm 31:6 as in
  `data/siddur/daily/before-sleep.json`; Modeh ʾăni, 'Al divre thora and
  Deuteronomy 33:4 as in `data/siddur/daily/for-toddlers.json`. Copy from
  there.
- **Isaiah 42:21:** "Adhonay was pleased, for the sake of His righteousness,
  to make the Torah great and glorious."
- **Deuteronomy 33:4:** "Moses commanded us the Torah, the heritage of the
  congregation of Jacob."
- **More fixed renderings (batch 3):** חֶמְלָה = tenderness / tender care;
  פודה = ransom (גואל = redeem, מציל = deliver); יִרְאָה = fear; כָבוֹד in
  Psalm 30:13 = "my soul"; לְאָבוֹת וּבָנִים = "for fathers and for children"
  (literal parents, not the forefathers rule).
- **Upon Waking** — ʾĔlohay nĕshama, the morning bĕrakhoth, ʾĂsher yaṣar,
  the Torah bĕrakhoth with ʾEllu dhĕvarim, Ribbon ha'olamim through ʾAtta huʾ,
  and Numbers 6:22–27 are settled as they stand in
  `data/siddur/daily/upon-waking.json`. Copy from there.
- **More fixed renderings (batch 4):** עֲבֵרָה = misdeed(s); יֵצֶר טוֹב / רָע =
  the good / evil inclination; לְשׁוֹן הָרָע = slander; אֵל שַׁדַּי = God
  Almighty; הֶבֶל = a breath; רִבּוֹן = Master (of the worlds, of all works);
  מַתִּיר אֲסוּרִים as a morning bĕrakha = "who frees the bound" (the 'Ămidha
  keeps "set the captives free"); שם ומלכות in rubrics = "God's Name and
  Kingship"; Yom HaKippurim, Tish'a BĕʾAv.
- **Wordplay and glosses in recited text** go in quotation marks, never
  brackets (hălikhoth, "ways" / hălakhoth, "laws"); explanatory glosses the
  Hebrew doesn't have are dropped.
- **Shabbath services** — Psalms 29, 92 and 93 and Lĕkha Dhodhi are settled
  as they stand in `data/siddur/shabbat/kabbalat-shabbat.json`; the
  Qĕdhushath HaYom paragraphs (ʾAtta qiddashta, Yismaḥ Mosheh, ʾAtta ʾeḥadh,
  Hanaḥ lĕ'ammĕkha, Tikkanta Shabbath, Rĕṣeh na bimnuḥathenu) and Numbers
  28:9–10 as in `data/siddur/shabbat/tefilah.json`; Psalm 118:25–29, the
  spice, fire and HaMavdil bĕrakhoth as in
  `data/siddur/shabbat/havdalah.json`. Copy from there.
- **מִקְרָא קֹדֶשׁ = "set apart"**, never "holy convocation" ("this festival
  day set apart", "in love, a day set apart"; Qiddush's תְּחִלָּה לְמִקְרָאֵי
  קֹדֶשׁ = "the first among the days set apart"). Other "holy" renderings
  stay as they are for now.
- **Proverbs 6:23:** "For the commandment is a lamp, and the Torah is
  light."
- **More fixed renderings (batch 5):** נֵר שֶׁל שַׁבָּת = the Shabbath light
  ("to kindle the Shabbath light"; "candle" only for the Havdala candle);
  הַמַּבְדִּיל = "who distinguishes"; מְנוּחָה … הַשְׁקֵט וָבֶטַח = "rest … quiet and
  security"; חֶמְדַּת יָמִים = "the most cherished of days"; קָרְבַּן מוּסָף = the
  additional offering; "make Havdala" / "make Qiddush" in rubrics; Rambam
  cited as "Rambam, Shabbath 5:1"; Ben ʾIsh Ḥay as "Year 2, Wayyeṣeʾ 14".
- **Blessings after and before eating** — Birkath HaMazon (HazZan, Nodheh,
  'Al HanNissim for Purim and Ḥănukka, Raḥem, Ya'ăleh Wĕyavoʾ, HaṭṬov
  wĕhamMeṭiv) is settled as it stands in
  `data/siddur/blessings/blessings-after-eating/birkat-hamazon.json`; Mĕ'en
  Shalosh and Boreʾ Nĕfashoth as in `other-foods.json` beside it; the food
  and fragrance bĕrakhoth as in
  `data/siddur/blessings/blessings-on-enjoyments.json`. Copy from there.
- **More fixed renderings (batch 6):** מָזוֹן = food; מִחְיָה = nourishment;
  כַּלְכָּלָה = sustenance; אֶרֶץ חֶמְדָּה = a cherished land; פֻּרְקָן = rescue;
  פְּלֵיטָה = deliverance; תְּשׁוּעוֹת = victories; רַחֲמֶיךָ הָרַבִּים = Your great
  compassion; דְּבִיר = shrine, הֵיכָל = Temple, מִקְדָּשׁ = sanctuary; מָשִׁיחַ
  בֶּן־דָּוִד = the Messiah, son of David (מְשִׁיחָךְ = Your anointed); חֵי
  הָעוֹלָמִים = the Life of the worlds.
- **Festival names** stay Hebrew in recited text, like Shabbath: Roʾsh
  Ḥodhesh, Pesaḥ, the Festival of Maṣṣoth, the Festival of Sukkoth, Ḥănukka,
  Purim. Post-biblical names take English forms too (Mattathias son of
  Johanan).
- **Split formulas** (Mĕ'en Shalosh): each alternative row carries its own
  "for", as the Hebrew עַל does; "(בא״י: …)" cues read "[In the Land of
  Israel: …]". Rubric cue before a bĕrakha: "Over bread, say:".
- **Ribbi** for Talmudic sages only (Ribbi Ḥănanya ben 'Ăqashya, Ribbi
  Yĕhudha); later and modern rabbis are "Rabbi" and keep their usual
  English spellings (Rabbi Mordechai Eliyahu, Ovadia Yosef, Salman Mutzafi).
  Hebrew ז״ל takes gershayim, not a straight quote.
- **Blessings, part 2, and lifecycle** — the Torah-study verses and prayers
  (Deuteronomy 4:44, Proverbs 4:2, Psalm 119:12, Hosea 12:11, Amos 2:11,
  Isaiah 60:21, the Bĕrakhoth 28b prayers, Ribbi Ḥănanya) are settled as
  they stand in `data/siddur/blessings/torah-study.json`; HaGomel, Psalm
  111:1 and 1 Chronicles 29:10–12 as in `birkat-hagomel.json` beside it;
  Song of Songs 2:14 and 6:9 and the Mi Shebberakh as in
  `data/siddur/lifecycle/zeved-habat.json`. Copy from there.
- **More fixed renderings (batch 7):** הַקָּדוֹשׁ בָּרוּךְ הוּא = the Holy One,
  blessed is He; לְחַיָּבִים = the undeserving; בֵּית הַמִּדְרָשׁ = the house of
  study; אֵל עוֹלָם = the everlasting God; הֲלָכָה in recited text = "law";
  נְאֻם = declares; "think them in your heart" for יהרהר בלבו; "before ten"
  for בעשרה; ז״ל = of blessed memory; "Before reading from …, begin with:".
- **Hălakha page (batch 8):** תפילה = "the 'Ămidha" where the standing
  prayer is meant ("go back to the beginning of the 'Ămidha"), "service" for
  Shaḥrith / Minḥa / 'Arvith / Musaf / Nĕ'ila, "prayer" for the miṣwa in
  general. יצא ידי חובתו = "you have fulfilled your obligation"; חוזר = "go
  back to …"; the 'Ăvodha bĕrakha ("Rĕṣeh"); Birkath HashShanim; Shomea'
  tĕfilla; Roʾsh HashShana; "the Ten Days of Tĕshuva". Citations there stay
  bare, as the Hebrew has them: "(Qiryath Shĕma' 1:1)", "(Tĕfilla 2:11)".
- **Kawwana:** stays transliterated, glossed once; its absence is reciting
  "mechanically, without that focus" — never "your heart wasn't in it",
  which sounds like a lack of feeling.
- **Zĕmannim:** ṣeʾth hakkokhavim stays transliterated, glossed "(when the
  stars come out)" once per section where it appears. Otherwise: dawn
  ('ammudh hashshaḥar), sunrise (haneṣ haḥamma), sunset, midnight, midday,
  "seasonal hours", pĕlagh haMinḥa, Minḥa Gĕdhola / Qĕṭanna; "the third
  hour"; ימות החמה = summer; בדיעבד או בשעת הדוחק = "after the fact or in
  pressing circumstances"; אנוס = "prevented by something beyond your
  control (ʾanus)"; תשלומין = "the make-up (tashlumin)"; סימן לדבר = "A way
  to remember it:".
- **Hălakha page (batch 9):** מעכבין = "stand in the way of prayer"; טהרת
  הידיים / המקום = clean hands, a clean place; ליבו as a body part = chest;
  בית הכיסא = bathroom; מגונה = "looked down on"; תפילתו תפילה = "your prayer
  counts"; סומך גאולה לתפילה = "join redemption to prayer"; nĕfilath panim,
  kĕri'a, qidda, hishtaḥăwaya stay transliterated; "the Shĕkhina (God's
  Presence)"; עבדים = servants; Psalm 29:2 as on the Qabbalath Shabbath page.
  רשות is normally "optional", but "the evening service is voluntary" in the
  Before 'Arvith paragraph. Cross-references stay as "(see section 8)"; "see
  also" is kept where the Hebrew has וראה.
- **Piyyut (batches 10–11):** continuous prose with a loose iambic pulse, no
  rhyme, one paragraph per stanza. In the piyyutim the Name follows the
  print: `אֲדֹנָי` = "my Lord". Acrostic notes spell the name in the site
  scheme (Yisraʾel, Shĕlomo, Ya'ăqov); biblical figures in running text keep
  English names (Solomon, Jacob). וָתִיק = Faithful One; גֵיא צַלְמָוֶת = "the
  valley of death's shadow"; שִׁילֹה = Shilo; נשמה is "she". סוֹד יְצָרוֹ (ʾĂghaddelkha) = "the secret
  of what He has formed". Wĕshamĕru as in the Shabbath 'Ămidha; Ribbi Ḥănanya as in `torah-study.json`.
- **Shabbath pizmonim** — Dĕror Yiqraʾ, Ki ʾEshmĕra Shabbath, ʾEreṣ WĕRum,
  ʾEl ʾEliyyahu and HaMavdil ben Qodhesh LĕḤol are settled as they stand in
  `data/siddur/shabbat/pizmonim.json`. Refrains: "It is a sign forever
  between Him and me."; חַי חַי חַי = "He lives, He lives, He lives."; "God of
  Elijah, God of Elijah — by the merit of Elijah the prophet, bring him, we
  pray."; "In honor of my heart's delight, Elijah the prophet."
- **More fixed renderings (batch 11):** מוצאי שבת = "Moṣaʾe Shabbath
  (Saturday night, once Shabbath has gone out)", glossed once per page;
  אוֹת יֶשַׁע = a sign of salvation; לֶחֶם פָּנִים = the showbread; יוֹם כִּפּוּר
  עֲוֹנִי = "the day my wrongdoing is pardoned"; שְׁכִינַת אֵל = the Presence of
  God; עוֹלָם שֶׁכֻּלּוֹ שַׁבָּת = "a world that is wholly Shabbath"; service names
  in recited text stay Hebrew ('Arvith, Shaḥrith, Musaf, Minḥa); "Elijah the
  prophet"; "Sephardic" as an English word. Pizmon authors keep their usual
  English spellings (Dunash ben Labrat, Rabbi Abraham ibn Ezra); the
  acrostic itself is in the scheme (ʾAvraham).
- **Yamim Noraʾim (batch 12)** — Ben ʾAdham, Lĕma'ankha ʾĔlohay, ʾErʾele
  Ma'la, Bĕṭerem Shĕḥaqim, 'Ănenu, ʾĂdhon HasSĕliḥoth, ʾEl Raḥum Shimkha,
  Yah Shĕma' ʾEvyonekha, Bĕzokhri 'al Mishkavi, Shomer Yisraʾel and Te'anu
  Wĕthe'athĕru are settled as they stand in
  `data/siddur/yamim-noraim/selihoth.json`; 'Ozreni ʾEl Ḥay as in
  `pizmonim.json` beside it. Refrains: "Adhonay reigns, Adhonay has reigned,
  Adhonay will reign forever and ever."; "Adhonay, He is God; Adhonay, He is
  God."; "My Lord, give heed and act; do not delay." (as in Minḥa); "we have
  erred before You; have mercy on us."; "Let us fall, we pray, into the hand
  of Adhonay, for His compassion is great."
- **Deuteronomy 1:11:** "May Adhonay, the God of your forefathers, add to
  you a thousand times as many as you are, and bless you, as He has promised
  you."
- **More fixed renderings (batch 12):** תְּפִלַּת הַשַּׁחַר in piyyut = "the prayer
  of dawn"; אֲרָקִים = the earth; פַּחַד יִצְחָק = Fear of Isaac; מָלֵא זַכִּיּוּת =
  full of clemency; אוֹת לְטוֹבָה = a sign for good; נֶפֶשׁ is "she", like
  נשמה; Talmudic sages in the scheme (Meʾir, Bar Yoḥay); "(twice)" and
  "(Amen)" stay in parentheses as the Hebrew has them; expandable label
  "The Ten Days of Tĕshuva"; "to keep things short, it isn't given here in
  full"; Hebrew abbreviations take gershayim (זצ״ל, הי״ט).
- **More fixed renderings (final sweep):** הֲלָכָה in rubrics and titles =
  hălakha; תחילת הלילה = "the start of the night" (never "nightfall");
  "Sephardic" and "Ashkenazi" as English words; Gaʾon (Rav Hai Gaʾon), but
  "the Vilna Gaon"; "ibn Ezra"; Pesaḥ in rubrics too; 'ăliyya / 'ăliyyoth,
  hafṭara / hafṭaroth, parashiyyoth, sidhraʾ; Nĕviʾim, Kĕthuvim, Mishna.
- **מַלְאָךְ = messenger**, never "angel" ("His messengers", "the messenger
  of Adhonay", "the ministering messengers", "the messenger who redeems").
  Other heavenly beings keep "angels": אֶרְאֵלֵי (Sĕliḥoth) and Aramaic
  עִירִין (Yah Ribbon) aren't מַלְאָךְ.
- **Tĕfillath HaDerekh** — the prayer itself, the city (kĕrakh) requests and
  thanksgivings, Psalm 91:11, Genesis 32:2–3 and Exodus 23:20 are settled as
  they stand in `data/siddur/blessings/tefillath-haderekh.json`. Copy from
  there. Fixed renderings: לְשָׁלוֹם in recited text = "in peace" (the
  bĕshalom/lĕshalom distinction is explained in rubrics, "go toward peace");
  תַּצְעִידֵנוּ = guide our steps; תִּסְמְכֵנוּ = uphold us; אוֹיֵב וְאוֹרֵב = "every
  enemy and lurking foe"; שׁוֹמֵעַ תְּפִלָּה = "who hears prayer"; לְוָיָה =
  accompanying (lĕwaya); פַּרְסָה = parsa; כְּרַךְ = city (kĕrakh); Mahanaim.
  Authorities: Maran, Beth Yosef, Ṭaz, Maghen ʾAvraham, Mishna Bĕrura, Pĕri
  Ḥadhash, Kaf HaḤayyim, 'Odh Yosef Ḥay, Kol Bo, Ḥizzĕquni, Darkhe Moshe,
  "Moram's gloss"; Rabbi Qafih, Shabazi, Maharitz, Tiklalim (Yemenite prayer
  books); Talmudic ʾAbbaye in the scheme.
- **Ḥănukka after the lighting** — Psalm 30 and Ma'oz Ṣur are settled as
  they stand in `data/siddur/holidays/hanukka.json`. Copy from there.
  Ma'oz Ṣur's Hebrew is the Koren Shalem text from Sefaria (meteg stripped;
  נוֹשַׁעְתִּי with pataḥ so the translit reads "nosha'ti"). Its images,
  decoded in this context only: מַלְכוּת עֶגְלָה = "Egypt's rule";
  שׁוֹשַׁנִּים = "Israel"; בְּצֵל צַלְמוֹן = "into the deepest shadow"; kept
  literal: אַדְמוֹן = "the Red One", בְּרוֹשׁ = "the towering cypress",
  רֹאשׁ יְמִינִי = "the head of the Benjaminite", זָרִים = "strange gods".

## Hebrew to re-check against the source

Passages whose Hebrew reads as garbled (possibly OCR damage). They were
translated by sense and the Hebrew left alone; check them against the
printed source.

- `blessings/birkat-hagomel.json`, `hagomel-law-a`: `ומי שחלה בעיניו ונתרפא,
  לא נהגו לברך במקום, בעשרה בלי שם ומלכות` — probably "לא נהגו לברך, ומכל
  מקום יברך בעשרה…". Translated in line with law 2. The same item's
  Ben ʾIsh Ḥay references (`עקב ב, ו־ז`; `עקב ב, א` in
  `hagomel-instr-before`) were carried over as "'Eqev 2:6–7" / "'Eqev 2:1";
  confirm what the ב stands for.
- `lifecycle/zeved-habat.json`, `zeved-habat-commentary-1`: `שבזה משבחים
  ברוך הוא גם על טובה על שזכתה לבת`, and `מן המקבל הגר"ש סלמן מוצפי` (read
  as המקובל, "the kabbalist").

## Verifying changes

`hugo server -D`, then check the rendered chapter at a phone-width viewport
— that's the primary use case (jumping straight to one short prayer while
praying alone), and mobile-specific bugs (off-canvas sidebar, RTL text
wrapping) won't show up in a desktop-width check. See `layouts/siddur/`.
