# PROGRESS

> **Resume protocol (after any context compaction):** re-read `CLAUDE.md` and this file, then continue with the next unfinished item under "Next step". Run `python3 scripts/build_meta.py` to refresh the tracker.

## 🔄 Latest refresh (2026-12-23)

The atlas, first completed on 2026-11-01, was brought up to 2026-12-23 in all four editions: English chapters, Chinese translation, interactive learning guide and Chinese PDF. Every change traces to one sourced fact sheet, [`meta/research/update-2026-12-23.md`](meta/research/update-2026-12-23.md).

**What changed most**
- **Everpure:** Q3 FY27 results and raised guidance (Ch 25, 29); a commitment to buy US$5.8–6.7B of components in calendar 2028 (Ch 29, 48).
- **NAND:** TrendForce now forecasts price declines in 2027; Micron, Kioxia, IDC and HPE disagree. The atlas presents it as contested (Ch 48, D27).
- **Market share:** IDC 3Q26. Everpure is #4 at 8.8%, but IBM, HPE and NetApp grew faster (Ch 40).
- **Certification:** FlashBlade//EXA is on NVIDIA's list at Foundation level only (Ch 34).
- **Competitors:** VAST customer commitments, DDN EXAScaler 7 as software, NetApp Novus, HPE X10000 file certification (Ch 42–47).

**Corrections to earlier text** (D28): the "prepaid NAND" reading of Everpure's balance sheet, the GPU counts of NVIDIA's certification levels, and an "audited" label on peer-reviewed benchmarks.

## ✅ Completion summary (first completed 2026-11-01; counts as of 2026-12-23)

**Status: Definition of Done met.** All 62 chapters (Part 0 + Ch 1–60) are drafted, independently reviewed and passing QA.

| Definition-of-Done item | Target | Result |
|---|---|---|
| Substantive prose | ≥ 100,000 words | **161,449** prose words (148,889 excluding the Ch 59 flashcard deck) — counted by `scripts/wordcount.py` (excludes code, Mermaid, tables, footnotes, Sources) |
| Part 3 | ≥ 15,000 | **20,823** |
| Part 4 | ~10,000 ±10% | **10,940** |
| Part 6 | ≥ 25,000; VAST/WEKA/DDN ≥ 3,000 each | **35,083**; VAST 4,957 · WEKA 4,303 · DDN 4,281 |
| Visuals | ≥ 150; every chapter ≥ 3; Mermaid renders | **502** (189 Mermaid, 75 images = 31 hand-authored SVG diagrams + 40 generated charts + reused embeds, 238 comparison tables); minimum per chapter 5; full `lint_mermaid.sh` pass |
| Template incl. Conversation Playbook | every chapter | `qa_report.py`: 62/62 PASS |
| Sourcing | every number sourced/dated; private figures labelled; VERIFY listed | 1,322 unique sources in `meta/sources.md`; 156 inline `[VERIFY]` markers listed in `meta/open-questions.md` |
| Glossary / question bank / flashcards | ≥ 300 / ≥ 150 / ≥ 200 | **870** terms / **150** questions / **279** flashcards (+66 one-liners in Ch 58) |
| Independent review | all Parts | 12 reviewer passes (`meta/reviews/part0…part8.md`), ~390 fixes applied |
| github.com + MkDocs | both | GitHub renders Markdown/Mermaid natively; `mkdocs build` completes with zero warnings; `deploy.yml` publishes to `gh-pages` |
| Learning paths | README 2-hour / 2-day / 2-week | README + Ch 0.1 |

### Remaining `[VERIFY]` items (156) — where they cluster
- **Older search-summary facts (decision D13).** The first build could not open many primary sites, so some figures still rest on search summaries and carry `[VERIFY: search-summary only]`. The December refresh read most of its sources directly, and open markers fell from 175 to 156. The remaining ones are mostly older facts that the refresh did not revisit.
- **Everpure product status:** which arrays support the 300 TB module; DFM-based EXA data nodes (none seen shipping); which FlashBlade//S models support S3 over RDMA. Resolved in December: EXA's certification level, PureKVA general availability, S3 over RDMA on EXA.
- **Private-company financials:** how much of VAST's US$10B-plus of commitments becomes orders and revenue; DDN 2025 revenue base (press figures conflict); WEKA ARR (company-stated vs estimated).
- **Contested facts presented as contested:** xAI Colossus storage (VAST vs DDN claims).
- Full list with chapter numbers: `meta/open-questions.md` §1–2; reviewer disagreements: §4.

### Decisions-log highlights (`meta/decisions.md`)
- **D1–D4** Repo root = atlas root; assets under `docs/assets/` so paths work on GitHub and MkDocs; generated root `glossary.md`/`docs/index.md`; `meta/chapters.yml` drives scripts and nav.
- **D12** Everpure's NYSE ticker changed from PSTG to **P** on 2026-04-17 (the brief said PSTG); the atlas says "NYSE: P (formerly PSTG)".
- **D13** Many primary hosts were unreachable for page fetches; search-summary-only figures are tagged.
- **D15/D22** FlashBlade//EXA = metadata/data split with direct pNFS data path (not DASE); FlashBlade//S = "partitioned-writer" scale-out (not shared-everything).
- **D17/D20** Illustrative charts are formula-driven with stated assumptions; all quadrant/heatmap/radar placements are labelled as the atlas's judgment.
- **D21** Part 8 exceeds its budget because Q&A text counts as prose (Ch 59 alone ≈12.4k words); totals reported with and without it.
- **D23** Everpure margins quoted as non-GAAP unless stated.

### Follow-ups for the owner
1. **GitHub Pages:** the workflow pushes the built site to the `gh-pages` branch. If the site isn't live, set *Settings → Pages → Source: Deploy from a branch → `gh-pages` / root* once.
2. **Next verification pass:** most primary sites are now readable, though individual sec.gov documents still refuse some automated requests. Work down `meta/open-questions.md` §1.
3. **Keep current:** each quarter, write one sourced fact sheet like `meta/research/update-2026-12-23.md`, then update Ch 25–29 (Everpure), Ch 34 (certifications), Ch 40 (IDC shares), Ch 42–46 (competitors) and Ch 48 (NAND prices) in both languages; run `make_charts.py`, `build_glossary.py`, `sync_root.py`, `sync_zh_root.py`, `build_meta.py`, then rebuild the learning guide and PDF. Next events to watch: Q4 FY27 results from Everpure and the IDC 4Q26 tracker, both likely in the first quarter of 2027.

## Status
- **Phase:** 3 — complete; December 2026 refresh complete
- **Next step:** none required; see follow-ups above.

## Phase checklist
- [x] Phase 0.1 — skeleton, CLAUDE.md, style guide, scripts, mkdocs.yml, workflow
- [x] Phase 0.2 — research sweep (`meta/research/*.md`: ~170 searches, 3 notes files, ~20.8k words incl. sources; see D13 for fetch limits)
- [x] Phase 0.3 — outline finalized (`meta/outline.md`, `meta/chapters.yml`, `meta/chapter-scopes.md`)
- [x] Phase 0.4 — Ch 16 written + QA'd (quality bar; PASS, 2,299 words, 9 visuals)
- [x] Phase 1 — Parts 1 → 8 drafted in parallel batches (one subagent per chapter or chapter pair; per-chapter commits)
- [x] Phase 2 — independent reviewer pass for every Part (12 reviews in `meta/reviews/`)
- [x] Phase 3 — Part 0, glossary (870), flashcards (279), cheat sheets, README, final QA, deploy workflow

## Batch log
| Batch | Chapters | Status | Notes |
|---|---|---|---|
| Research | — | done | 3 parallel research agents → `meta/research/` |
| Exemplar | 16 | done | Quality bar; SVG + chart patterns established |
| A | 1–12 | done | 12 parallel agents; Ch 3 re-run after a stalled first attempt |
| B | 13–15, 17–24 | done | Rolling launches as slots freed |
| C | 25–29 | done | Everpure; Part 4 trimmed in review |
| D | 30–39 | done | AI storage |
| E | 40–50 | done | Industry & competition; deep dives 42–44 |
| F | 51–54 | done | History & future |
| G | 55–60, 0.1, 0.2 | done | Synthesis chapters, built last |
| Reviews | 0–8 | done | part0, 1, 2, 3a, 3b, 4, 5a, 5b, 6a, 6b, 7, 8 |

## Chapter tracker
<!-- TRACKER -->
| Part | Ch | Title | Status | Words / budget | Visuals | VERIFY |
|---|---|---|---|---|---|---|
| 0 | 0.1 | How to use this atlas | ✅ drafted | 1,786 / 1,500 | 8 | 0 |
| 0 | 0.2 | The one-page map | ✅ drafted | 2,142 / 1,500 | 13 | 0 |
| 1 | 1 | What storage does | ✅ drafted | 2,520 / 2,200 | 7 | 0 |
| 1 | 2 | Media physics for a semis person | ✅ drafted | 3,328 / 2,500 | 10 | 2 |
| 1 | 3 | Inside an SSD | ✅ drafted | 2,868 / 2,400 | 7 | 2 |
| 1 | 4 | Performance and economics metrics | ✅ drafted | 2,932 / 2,400 | 9 | 3 |
| 1 | 5 | Data reduction | ✅ drafted | 2,494 / 2,100 | 9 | 4 |
| 1 | 6 | Data protection and resilience | ✅ drafted | 3,046 / 2,400 | 12 | 2 |
| 2 | 7 | Block protocols | ✅ drafted | 2,493 / 2,100 | 9 | 2 |
| 2 | 8 | File protocols | ✅ drafted | 2,216 / 1,900 | 7 | 3 |
| 2 | 9 | Object storage and S3 | ✅ drafted | 2,166 / 1,900 | 9 | 2 |
| 2 | 10 | Datacenter networking for storage | ✅ drafted | 2,627 / 2,100 | 10 | 3 |
| 2 | 11 | The GPU data path | ✅ drafted | 2,438 / 2,000 | 7 | 7 |
| 2 | 12 | Interfaces and emerging tech | ✅ drafted | 2,472 / 2,000 | 8 | 8 |
| 3 | 13 | The storage stack, layer by layer | ✅ drafted | 1,692 / 1,500 | 6 | 0 |
| 3 | 14 | Scale-up dual-controller arrays | ✅ drafted | 2,012 / 1,700 | 11 | 2 |
| 3 | 15 | Scale-out shared-nothing clusters | ✅ drafted | 2,024 / 1,700 | 11 | 2 |
| 3 | 16 | Disaggregated shared-everything architectures | ✅ drafted | 2,338 / 2,000 | 9 | 1 |
| 3 | 17 | Parallel and distributed file systems | ✅ drafted | 1,851 / 1,600 | 9 | 3 |
| 3 | 18 | Object storage architecture | ✅ drafted | 1,747 / 1,500 | 11 | 3 |
| 3 | 19 | Software-defined storage and HCI | ✅ drafted | 1,638 / 1,400 | 9 | 1 |
| 3 | 20 | Distributed-systems fundamentals for storage | ✅ drafted | 1,778 / 1,500 | 8 | 0 |
| 3 | 21 | Metadata: the hidden bottleneck | ✅ drafted | 1,490 / 1,300 | 7 | 1 |
| 3 | 22 | Control planes and fleet management | ✅ drafted | 1,163 / 1,000 | 5 | 1 |
| 3 | 23 | Consumption models | ✅ drafted | 1,352 / 1,100 | 5 | 1 |
| 3 | 24 | Architecture decision matrix | ✅ drafted | 1,738 / 1,200 | 6 | 1 |
| 4 | 25 | Company history and strategy, 2009–2026 | ✅ drafted | 1,967 / 1,800 | 6 | 4 |
| 4 | 26 | Core technology: Purity and DirectFlash | ✅ drafted | 2,469 / 2,200 | 7 | 1 |
| 4 | 27 | Product portfolio: FlashArray and FlashBlade | ✅ drafted | 2,432 / 2,200 | 8 | 4 |
| 4 | 28 | Platform and software | ✅ drafted | 2,105 / 2,000 | 8 | 4 |
| 4 | 29 | Hyperscaler business, ecosystem and financials | ✅ drafted | 1,967 / 1,800 | 7 | 3 |
| 5 | 30 | The AI data pipeline end to end | ✅ drafted | 2,287 / 2,000 | 8 | 2 |
| 5 | 31 | Training storage | ✅ drafted | 2,601 / 2,200 | 10 | 1 |
| 5 | 32 | Inference and KV cache | ✅ drafted | 2,794 / 2,300 | 8 | 0 |
| 5 | 33 | RAG, vector databases and AI-native data formats | ✅ drafted | 2,307 / 2,000 | 9 | 2 |
| 5 | 34 | NVIDIA's ecosystem and certifications | ✅ drafted | 2,604 / 2,000 | 6 | 4 |
| 5 | 35 | AI factories and neoclouds | ✅ drafted | 2,481 / 1,900 | 6 | 3 |
| 5 | 36 | How hyperscalers build AI storage | ✅ drafted | 2,483 / 2,000 | 7 | 1 |
| 5 | 37 | Reading benchmarks critically | ✅ drafted | 2,483 / 2,000 | 8 | 2 |
| 5 | 38 | Power, density and the AI datacenter | ✅ drafted | 2,398 / 1,800 | 7 | 6 |
| 5 | 39 | Agentic AI and data intelligence | ✅ drafted | 2,114 / 1,800 | 6 | 2 |
| 6 | 40 | Market structure and sizing | ✅ drafted | 2,496 / 2,000 | 9 | 6 |
| 6 | 41 | Why AI-native storage vendors gained traction | ✅ drafted | 3,124 / 2,500 | 8 | 2 |
| 6 | 42 | VAST Data deep dive | ✅ drafted | 4,957 / 4,000 | 12 | 8 |
| 6 | 43 | WEKA deep dive | ✅ drafted | 4,303 / 3,500 | 9 | 6 |
| 6 | 44 | DDN deep dive | ✅ drafted | 4,281 / 3,500 | 8 | 5 |
| 6 | 45 | Head-to-head: FlashBlade//EXA vs. VAST vs. WEKA vs. DDN | ✅ drafted | 2,895 / 2,500 | 8 | 3 |
| 6 | 46 | Incumbents | ✅ drafted | 3,566 / 3,000 | 8 | 2 |
| 6 | 47 | Other challengers and software-defined players | ✅ drafted | 2,433 / 2,000 | 5 | 5 |
| 6 | 48 | Media suppliers and the NAND cycle | ✅ drafted | 2,716 / 2,000 | 8 | 7 |
| 6 | 49 | Competitive landscape matrices | ✅ drafted | 1,855 / 1,500 | 7 | 2 |
| 6 | 50 | Technical diligence framework | ✅ drafted | 2,457 / 2,000 | 8 | 1 |
| 7 | 51 | History of storage, 1956–2026 | ✅ drafted | 2,902 / 2,500 | 6 | 2 |
| 7 | 52 | History of flash and NAND economics | ✅ drafted | 2,936 / 2,300 | 8 | 9 |
| 7 | 53 | Future trends, 2026–2032 | ✅ drafted | 3,558 / 3,000 | 6 | 3 |
| 7 | 54 | Strategic option map | ✅ drafted | 2,778 / 2,200 | 7 | 0 |
| 8 | 55 | Talking with product managers | ✅ drafted | 2,019 / 1,600 | 6 | 0 |
| 8 | 56 | Talking with engineering leaders and the CTO office | ✅ drafted | 1,999 / 1,600 | 6 | 1 |
| 8 | 57 | Question bank: 150 questions | ✅ drafted | 2,658 / 1,800 | 6 | 0 |
| 8 | 58 | Explain it in 30 seconds | ✅ drafted | 1,946 / 1,500 | 6 | 0 |
| 8 | 59 | Self-test: 279 flashcards | ✅ drafted | 12,560 / 1,500 | 19 | 0 |
| 8 | 60 | Cheat sheets | ✅ drafted | 1,167 / 1,000 | 9 | 1 |
| | | **Total** | **62/62** | **161,449** | **502** | **156** |
<!-- /TRACKER -->
