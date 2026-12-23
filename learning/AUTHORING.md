# Authoring guide — Everpure Storage Learning Guide (interactive, bilingual HTML)

You are writing ONE section file of a single-file, offline, bilingual (EN / 中文) learning guide built from the **Everpure Tech Atlas** in this repo (`/home/user/storage-_db_claude`). Read this whole file, then study the exemplar `learning/src/sections/20-architectures-1.js` (its `dual` subsection is the quality bar), then write your section.

## 1. Reader, goal, tone
- Reader: a corporate-development / strategy executive (CFA, MBA, legal background, semiconductor M&A experience) joining Strategy & Corp Dev at **Everpure** (formerly Pure Storage; NYSE: P, formerly PSTG). Knows chips, NAND basics, datacenter economics and deals. **Does not have a storage-systems background.**
- Level: **executive summary and takeaways** — but every idea must be *explained*, not just asserted: plain-English mechanism → concrete example with numbers → why it matters strategically. Use semiconductor analogies where they genuinely help (callout `bridge`).
- Focus of the whole guide: **key architectures, Everpure's technology, and its competitors**, with wider context (incumbents, AI workloads, NVIDIA's role).
- Tone: crisp senior analyst. No marketing fluff, no cheerleading for Everpure; steelman competitors.
- Length: your section should take the stated reading time (≈ 7–12 min, ~1,200–2,000 English words of prose + the same in Chinese) **plus** its interactive elements. Prefer short paragraphs, bullets, callouts and visuals over long prose.

## 2. Sources and accuracy (non-negotiable)
- Content comes **only from the atlas**: English chapters in `docs/<part>/<file>.md` (authoritative; already independently fact-checked) and the matching Chinese translation in `Chinese translation/docs/<part>/<file>.md` (use its terminology for your Chinese text; see `Chinese translation/meta/translation-guide.md`). Do **not** web-search; do **not** add facts that are not in the atlas.
- Never invent or "round into" numbers. Use figures exactly as the atlas states them, with their as-of date where it matters ("FY26", "Q3 FY27", "Apr 2026"). The guide is current to **2026-12-23**; facts from the December refresh come from `meta/research/update-2026-12-23.md`.
- Label private-company and vendor figures inline with `UI.claim('company' | 'press' | 'estimate' | 'vendor' | 'judgment' | 'illustrative')`.
- If the atlas marks something `[VERIFY: …]`, either leave it out or present it as unconfirmed ("reported", "announced, not confirmed").
- Corrections from the independent reviews that you must respect (the chapters already reflect them):
  - FlashArray writes land in **NVRAM reachable by both controllers** (chassis modules / on DirectFlash modules on //XL), not "mirrored between controllers"; FlashArray is a "single-controller envelope": all ports active, one controller processes I/O.
  - **FlashBlade//S** = scale-out, Everpure calls Purity//FB "partitioned-writer" (one data sheet says shared-nothing) — **not** "shared-everything".
  - **FlashBlade//EXA** = metadata/data split: Purity//FB metadata core on DirectFlash blades + **third-party Linux data nodes**, clients read/write data nodes directly via standard **pNFS** (no client module); GA **June 2025**. It is **not** DASE. NVIDIA lists EXA at **Foundation level only** (up to 256 GPUs) as of Dec 2026; Enterprise (up to 4,000), NCP (order of 100,000) and DGX SuperPOD entries are FlashBlade//S500 only, and the three levels must be earned in sequence. So "EXA is NCP-certified" and "EXA is SuperPOD-certified" are both wrong. EXA data nodes are still third-party servers; no sign of DirectFlash data nodes shipping.
  - MLPerf Storage results are **peer-reviewed**, not "audited". VAST never submitted; WEKA submitted v0.5/v1.0; DDN v0.5–v2.0; none of the three entered v3.0 (Sep 2026), where Everpure posted top checkpoint write (≈877.5 GiB/s, average of two runs) — a thin field. KV-cache read of 1,623.4 GiB/s is the better of two runs (the other was 1,191); Everpure entered no training result.
  - PureKVA (Everpure KV-cache product): 1.0 **GA 2026-06-26**; the "up to 20x" release was delivered in Q3 FY27 (company claim). Everpure's own test: 5.4–11.5x vs vLLM, only 1.7–2x vs LMCache.
  - Everpure gross margins are **non-GAAP** unless stated. Meta is named as the first hyperscale design win in the FY25 10-K; the hyperscale model is licence + some non-NAND parts; a second unnamed top-five hyperscaler signed 2026-08-10 (revenue from FY28).
  - IBM also designs its own flash modules (FlashCore) — Everpure is not the only vendor that owns its flash module.
  - HBM latency ≈ 350 ns from the GPU; CXL 4.0 x16 ≈ 256 GB/s per direction.
  - Everpure must buy **$5.8–6.7B of components in calendar 2028**; the price terms were not seen, so never say whether the price is fixed. The FY27 balance-sheet build is mainly receivables from contract manufacturers and inventory, **not prepayments**.
  - VAST's ">$10B" is customer **commitments** (software + partner hardware, company-stated), not ARR, bookings or revenue.
  - NAND outlook is **contested**: TrendForce forecasts declines from 1Q27; Micron, Kioxia, IDC and HPE see tight supply.
  - Ticker: **NYSE: P** since 2026-04-17 (PSTG before).

## 3. Files, build, test
- Your file: `learning/src/sections/<NN>-<slug>.js` (exactly the name you are assigned). Wrap everything in an IIFE `(function(){ ... })();`. Plain ES2020, no imports, no external resources, no `localStorage`, no `fetch`.
- **Never** write the string `</script` anywhere (it breaks inlining). Avoid backticks inside your text content (template literals are used) — or escape them.
- Build **in isolation** (other writers' files may be half-written): `python3 learning/build.py --check --only <your-file>.js --out /tmp/claude-0/s/399684963486/scratchpad/<slug>.html`
- Test: `GUIDE=/tmp/claude-0/s/399684963486/scratchpad/<slug>.html NODE_PATH=$(npm root -g) node learning/test_guide.js /tmp/claude-0/s/399684963486/scratchpad/shots-<slug> <your-section-id>` — must show **no console/page errors**, `todo=0`, `badText=0`, `calcBad=0`, `hOverflow=0` in EN and ZH, desktop and phone. Look at a couple of the screenshots it saves (desktop EN and ZH) and fix anything ugly (overlapping SVG labels, clipped text, empty panels).
- Other writers are editing other section files at the same time: **only touch your own file.** Do not edit `core.js`, `styles.css`, `shell.html`, `build.py` or other sections. If you need an engine feature that is missing, work around it in your file and mention it in your final reply.
- Do not run git.

## 4. Section API
```js
(function () {
  const SID = 'primer';                       // your section id (assigned) — prefix all DOM ids with it
  Atlas.addTerms({ ftl: { name: {en:'Flash translation layer (FTL)', zh:'闪存转换层（FTL）'}, def: {en:'…', zh:'…'} } });
  Atlas.addSection({
    id: SID, order: 10, group: 'learn', num: '1',           // assigned
    kicker: {en:'Part 1 · Foundations', zh:'第 1 部分 · 基础'},
    title: {en:'…', zh:'…'}, navTitle: {en:'Storage primer', zh:'存储入门'},
    lede: {en:'One or two sentences: what you will learn.', zh:'…'},
    minutes: 10, chapters: [1, 2, 3],                      // atlas chapter numbers -> "Go deeper" links (EN/ZH)
    subs: [{ id: 'bfo', title: {en:'…', zh:'…'} }, …],      // must match the UI.sub ids you render, in order
    render(root) {
      root.innerHTML = UI.sub(SID, 'bfo', {en:'…', zh:'…'}, html1) + UI.sub(SID, 'media', …, html2);
      UI.walkthrough(root.querySelector(`#${SID}-wt-x`), cfg); // mount interactive components AFTER innerHTML
    },
  });
})();
```
Groups: `start`, `learn`, `everpure`, `ai`, `compete`, `wrap`.

### Text helpers (bilingual — EVERYTHING visible must be bilingual)
- `T(en, zh)` inline text/HTML (both spans rendered; CSS shows one). `TB(en, zh)` block HTML (use when the content has `<p>`, `<ul>`, `<table>`).
- `TX({en, zh})` same as T for objects. `L(en, zh)` / `LX(obj)` return the **current-language string** — only for text built in JS that cannot hold both (e.g., `<option>` labels); components re-render on language change.
- `G(termKey, label)` glossary tooltip; define terms with `Atlas.addTerms({key:{name:{en,zh}, def:{en,zh}}})`. Use a handful (5–12) of genuinely useful terms per section. Term keys are global — prefix rare ones with your SID to avoid collisions (e.g., `primer_iops`).
- `Fmt.num(v,d)`, `Fmt.sig(v,s)`, `Fmt.usd(v)`, `Fmt.bytes(GB)`, `Fmt.pct(v)`, `Fmt.dur(seconds)`.

### Static blocks (return HTML strings)
- `UI.sub(SID, subId, title, html)` — subsection with anchor (nav + scroll-spy rely on it).
- `UI.callout(kind, enHTML, zhHTML)` — kinds: `takeaway` (key point), `example` (worked example with numbers), `bridge` (semiconductor analogy), `caution` (common misconception / "don't say"), `why` (why it matters for Everpure).
- `UI.keypoints([[en, zh], …])` numbered key points. `UI.table(headers, rows)` — headers/cells are `{en,zh}` objects or strings (use `T()` for bilingual cell HTML).
- `UI.acc(title, html, open)` collapsible "go a bit deeper". `UI.timeline([{date, title, text}])`. `UI.figure(svg, caption)`. `UI.claim(kind)`. `UI.src(textObj)`.

### Interactive components (mount on an element after `root.innerHTML = …`)
- `UI.walkthrough(el, {title, svg, modes:[{key, label, fail?:true, failIds?:[ids], steps:[{title, text, hl:[ids], fail:[ids], dim:[ids], token:'nodeId'}]}], note})` — step-through diagram. `hl` highlights node/edge ids, `fail` paints them red with an ✕, `token` moves an orange "data packet" dot to that node. `text` can be `{en, zh}` with HTML (`<p>`, `<strong>`…). Typical: modes Write / Read / "X fails" / one more (scale-out, rebuild, upgrade). 3–6 steps per mode.
- `UI.calculator(el, {title, inputs:[{id, label, min, max, step, value, unit, fmt, help, options:[{value,label}]}], presets:[{label, values:{id:v}}], compute(v) => ({outputs:[{label, value:'string', sub, tone:'good'|'bad'|'accent'}], explain: TB(en, zh) /* show the formula + interpretation with the live numbers */, chart: Charts.bar({...}) /* optional */})})`. Every calculator must have: 2–5 inputs with sensible ranges from the atlas, 2–3 presets (e.g., "Llama-3-70B", "405B"), 2–4 outputs, and an `explain` block that walks through the arithmetic with the live numbers in both languages and says what it means for a buyer/Everpure. Label it illustrative where it is a model.
- `UI.matrix(el, {rowHeader, cols:[{key, label, color}], groups:[{key,label}], rows:[{key, label, group, note, cells:{colKey:{r:0..3, t:{en,zh} short, d:{en,zh} longer reasoning}}}]})` — rating heatmap with filters, column focus and click-for-reasoning. r: 3 strong, 2 good, 1 partial/weak, 0 poor/absent.
- `UI.scenarios(el, {prompt, items:[{key, label, card: HTML}]})` — chips that swap a card (e.g., "pick a workload / a deal type → see the answer and why").
- `UI.tabs(el, [{label, html, mount?:(panelEl)=>{}}])` — e.g., one tab per vendor; use `mount` to mount components inside a tab.
- Charts return HTML: `Charts.bar({categories:[label], series:[{name, values, color}], unit, fmt, horizontal, height, max, title})`, `Charts.radar({axes, series, max})`, `Charts.line({x, series, fmt, unit, title})`. Vendor colours: `var(--c-everpure)`, `var(--c-vast)`, `var(--c-weka)`, `var(--c-ddn)`, `var(--c-dell)`, `var(--c-netapp)`, `var(--c-hpe)`.

### SVG diagram helpers (for walkthroughs and static figures)
- `Svg.wrap(w, h, inner)` (use widths 560–680), `Svg.box(id, x, y, w, h, label, {kind:'compute'|'media'|'memory'|'net'|'client', sub})`, `Svg.group(x, y, w, h, label)`, `Svg.edge(id, [[x,y],…], {arrow:true|'both'|false, label, lx, ly})`, `Svg.text(x, y, label, cls, anchor)`. Labels can be `{en, zh}`; use `\n` for a second line. Keep box labels short (≤ ~22 Latin chars per line); keep ≥ 14 px between boxes; check the screenshot for overlaps. Prefix ids with your SID (e.g., `${SID}-n-mds`) when one section has several diagrams.

## 5. Required shape of every section
1. Each subsection opens with 1–3 sentences of **plain-English explanation** ("what it is / why it exists"), then a visual or interactive element, then 1 worked example or analogy, and ends with a `takeaway` or `why` callout.
2. At least **one interactive component per section** (walkthrough, calculator, matrix, scenarios — whichever fits), plus static visuals (charts/tables/diagrams). Your assignment lists the required ones.
3. Close the section with a short `UI.keypoints` list: "If you remember five things" (5 items).
4. Everything bilingual. Chinese should read naturally (not word-by-word), use the terminology of the Chinese translation, keep product/company names in English, keep all numbers identical.
5. No TODOs, no lorem ipsum, no placeholder text.

## 6. Final reply (≤ 120 words)
File written; subsections; interactive components; test result line (errors/todo/badText/overflow); any engine limitation you worked around.
