// Checks data/siddur/appendix/taryag/miswoth.json, the 613 miṣwoth.
//
//   node check-miswoth.mjs           structure only (offline)
//   node check-miswoth.mjs --aht     also cross-check against AlHatorah's
//                                    Mitzvot table (needs network)
//
// Keys follow the Rambam's list in the Mishneh Torah introduction as
// Mechon-Mamre prints it (mechon-mamre.org/i/00n.htm): A1–A248, L1–L365.
// Fields: he (the Rambam's entry, verbatim from Mechon-Mamre), en (Glazer
// 1927, hand-editable), refs (Sefaria refs), hinukh (Sefer HaḤinukh number),
// shm (only where Sefer HaMitzvot numbers it differently).
// Exits 1 on any failure; prints every disagreement with AlHatorah.
import { readFileSync } from "node:fs";

const FILE = new URL("../data/siddur/appendix/taryag/miswoth.json", import.meta.url);
const data = JSON.parse(readFileSync(FILE, "utf8"));

// Deliberate exceptions, each verified by reading the sources.
const NO_REFS = new Set(["L336"]); // the Rambam: the daughter is not written explicitly
const NO_HINUKH = new Set(["L148"]); // the Ḥinukh counts 487 (Pesaḥ on a private bama) instead
// AlHatorah's Mishneh Torah column puts the sorceress at L310 and the newlywed
// at L311; Mechon-Mamre (and Wikisource) have them the other way round.
const AHT_MINYAN = { L310: 311, L311: 310 };

const fails = [];
const fail = (m) => fails.push(m);

// --- Structure -------------------------------------------------------------
const want = [...Array(248)].map((_, i) => `A${i + 1}`).concat([...Array(365)].map((_, i) => `L${i + 1}`));
const keys = Object.keys(data);
if (keys.join() !== want.join()) fail(`keys are not exactly A1–A248, L1–L365 in order (${keys.length} keys)`);

const REF = /^(I{1,2} )?[A-Z][a-z]+( [A-Z][a-z]+)? \d+:\d+(-\d+(:\d+)?)?$/;
// Censor-era substitutes for גוי / עבודה זרה; the Rambam wrote the originals.
const CENSORED = /עכו["״]?ם|עובד(י)? כוכבים|עבודת כוכבים|(^|\s)כותי(ם)?(\s|$)/;
const plain = (s) => s.replace(/[֑-ׇ]/g, "");
const seen = new Map();
for (const [k, r] of Object.entries(data)) {
  if (!/[א-ת]/.test(r.he ?? "")) fail(`${k}: he missing`);
  if (!r.en?.trim()) fail(`${k}: en missing`);
  if (!Array.isArray(r.refs)) fail(`${k}: refs is not a list`);
  else if (!r.refs.length && !NO_REFS.has(k)) fail(`${k}: no refs`);
  else for (const ref of r.refs) if (!REF.test(ref)) fail(`${k}: bad ref "${ref}"`);
  if (NO_HINUKH.has(k) ? r.hinukh !== undefined : !(Number.isInteger(r.hinukh) && r.hinukh >= 1 && r.hinukh <= 613))
    fail(`${k}: hinukh ${r.hinukh}`);
  if (r.hinukh !== undefined) {
    if (seen.has(r.hinukh)) fail(`${k}: Ḥinukh ${r.hinukh} also used by ${seen.get(r.hinukh)}`);
    seen.set(r.hinukh, k);
  }
  if (CENSORED.test(plain(r.he ?? ""))) fail(`${k}: censor-era wording in he`);
}

// --- AlHatorah cross-check ---------------------------------------------------
if (process.argv.includes("--aht")) {
  const html = await (await fetch("https://mg.alhatorah.org/Mitzvot_Table_Module.html")).text();
  const start = html.indexOf("var listall = ") + "var listall = ".length;
  const rows = JSON.parse(html.slice(start, html.indexOf("];</script>", start) + 1));
  const BOOK = { Bereshit: "Genesis", Shemot: "Exodus", Vayikra: "Leviticus", Bemidbar: "Numbers", Devarim: "Deuteronomy" };
  const aht = new Map();
  for (const x of rows) {
    const n = x.sortData.RambamMinyan?.[0];
    if (!(n > 0)) continue;
    const kind = x.a.Rambam.a[0][1].includes("Positive") ? "A" : "L";
    const chapters = new Set(x.verses.map(([, p]) => p.match(/^(\w+)\/(\d+)\./)).filter(Boolean).map((m) => `${BOOK[m[1]] ?? m[1]} ${m[2]}`));
    aht.set(`${kind}${n}`, { hinukh: x.sortData.Chinukh[0], shm: x.sortData.Rambam[0], chapters, title: x.mainTitle });
  }
  if (aht.size !== 613) fail(`AlHatorah: expected 613 Rambam rows, got ${aht.size}`);
  for (const [k, r] of Object.entries(data)) {
    const a = aht.get(k[0] + (AHT_MINYAN[k] ?? k.slice(1)));
    if (!a) { fail(`${k}: no AlHatorah row`); continue; }
    const hk = r.hinukh ?? -1;
    if (hk !== a.hinukh) fail(`${k}: Ḥinukh ${hk}, AlHatorah ${a.hinukh} (${a.title})`);
    if ((r.shm ?? +k.slice(1)) !== a.shm) fail(`${k}: Sefer HaMitzvot ${r.shm ?? +k.slice(1)}, AlHatorah ${a.shm}`);
    const ours = r.refs.map((x) => x.replace(/:.*/, ""));
    if (ours.length && a.chapters.size && !ours.some((c) => a.chapters.has(c)))
      fail(`${k}: verses ${r.refs.join("; ")} share no chapter with AlHatorah's ${[...a.chapters].join("; ")}`);
  }
}

if (fails.length) {
  console.log(fails.join("\n"));
  console.log(`\n${fails.length} problem(s).`);
  process.exit(1);
}
console.log(`miswoth.json OK: 613 rows${process.argv.includes("--aht") ? ", agrees with AlHatorah" : ""}.`);
