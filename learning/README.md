# Everpure Storage Learning Guide (interactive, bilingual)

**Open `everpure-storage-learning-guide.html` in any modern browser** — it is one self-contained file (no internet needed, no install). Switch **EN / 中文** at the top right.

An executive-level, interactive companion to the Everpure Tech Atlas, focused on **storage architectures, Everpure's technology and its competitors**, with the wider context of incumbents, AI workloads and NVIDIA's role. 11 parts, about two hours end to end (a 45-minute fast track is on the Home page):

| Part | Topic | Interactive elements |
|---|---|---|
| 0 | Start here: the industry in one picture, ten numbers | — |
| 1 | Storage primer | workload picker, SSD walkthrough, "true cost per TB" calculator |
| 2 | Architectures I: stack, dual-controller, shared-nothing, DASE | 3 walkthroughs (incl. failure modes), scaling calculator |
| 3 | Architectures II: parallel FS, object, SDS/HCI, metadata, choosing | 2 walkthroughs, small-files calculator, workload × architecture matrix, decision picker |
| 4 | Everpure technology: Purity, DirectFlash, lineup, FlashBlade//EXA | EXA walkthrough, DirectFlash-vs-SSD calculator, lineup explorer |
| 5 | Everpure platform & business: Evergreen, platform, hyperscale, numbers | buy-vs-subscribe calculator, platform walkthrough, financial charts |
| 6 | AI workloads: pipeline, GPU data path, checkpoints, KV cache, RAG | stage explorer, GPUDirect walkthrough, checkpoint/idle-GPU and KV-cache calculators |
| 7 | AI ecosystem: NVIDIA, neoclouds, hyperscalers, benchmarks, power | certification matrix, benchmark-claim picker, 100 PB HDD-vs-QLC calculator |
| 8 | VAST, WEKA, DDN | vendor tabs, walkthroughs, funding charts, bull/bear cards |
| 9 | Head-to-head & incumbents, market, NAND cycle | four-way comparison explorer, radar, "who wins which deal", incumbent profiles |
| 10 | Executive takeaways | say-this/not-that, questions by audience, 30-second answers |

All content comes from the reviewed atlas chapters (public information as of 2026-11-01); private-company and vendor figures are labelled, and "illustrative" marks simple models. The English atlas is authoritative.

## Rebuild / edit
- Sources: `src/shell.html`, `src/styles.css`, `src/core.js` (engine), `src/sections/*.js` (one file per part). Authoring rules: `AUTHORING.md`.
- Build: `python3 learning/build.py --check` → `learning/everpure-storage-learning-guide.html`
- Test: `NODE_PATH=$(npm root -g) node learning/test_guide.js /tmp/shots` (needs Playwright + Chromium).
