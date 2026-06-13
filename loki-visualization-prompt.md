# MASTER PROMPT: Loki Interactive Learning & Visualization Platform

## Your Mission

You are building a **complete, self-contained, static educational website** that teaches Grafana Loki from absolute zero to deep internals mastery. The learner starts knowing nothing about Loki and finishes understanding every architectural component, how the old BoltDB era worked, why TSDB replaced it, and how everything fits together in modern Loki 3.x. They learn through **visualization, not reading walls of text**. Every concept must come alive through interactive diagrams, animated data flows, and hands-on explainer labs.

This is a **pure learning site** — no migration guides, no checklists, no quizzes, no reference cards. Only teaching.

---

## ⚠️ CRITICAL CONSTRAINTS — NEVER BREAK THESE

1. **Multi-page static site — multiple HTML files.** Split content across separate HTML pages (chapters). Each chapter is its own `.html` file. All files are purely static and open in a browser without any server. This is the most important constraint for mobile performance — no single giant page that loads everything at once.
2. **No external assets fetched from custom URLs.** All libraries must be loaded from public CDNs (cdnjs, unpkg, jsdelivr, etc.).
3. **Zero assumptions.** Every claim, every architectural decision, every behavior must be grounded in Loki's open-source documentation and source code. Reference specific GitHub files or official docs inline (e.g., `// Source: grafana/loki pkg/ingester/ingester.go`). Do not invent behavior.
4. **Fully static.** No server-side calls. All "simulations" and "labs" are JavaScript running locally in the browser.
5. **Visual-first design.** A learner should be able to understand any concept by watching the animated visualization alone — text labels and tooltips supplement but don't replace the visual.
6. **Mobile-first performance.** Each page must be independently lightweight. Lazy-load all animations and D3 diagrams using `IntersectionObserver` — nothing runs until it scrolls into view. Never initialize all simulations on page load.

---

## File Structure

The deliverable is a folder of static files:

```
index.html              ← Chapter 0: Landing / Table of Contents
ch1-what-is-loki.html   ← Chapter 1: What is Loki?
ch2-log-lifecycle.html  ← Chapter 2: The Log Lifecycle
ch3-loki2-arch.html     ← Chapter 3: Loki 2.x Architecture (BoltDB Era)
ch4-boltdb-deep.html    ← Chapter 4: BoltDB Shipper & Chunk Format Deep Dive
ch5-why-tsdb.html       ← Chapter 5: Why BoltDB Wasn't Enough
ch6-tsdb-internals.html ← Chapter 6: TSDB Internals
ch7-loki3-arch.html     ← Chapter 7: Loki 3.x Architecture (TSDB Era)
ch8-new-features.html   ← Chapter 8: New in Loki 3.x (Structured Metadata, OTLP, Bloom Filters)
ch9-logql.html          ← Chapter 9: LogQL — The Query Language
ch10-deployment.html    ← Chapter 10: Deployment Modes
```

Every page includes:
- The same top navigation bar (chapter links, current chapter highlighted)
- "← Previous Chapter" / "Next Chapter →" buttons at top AND bottom
- A chapter progress indicator ("Chapter 4 of 10")
- The same footer
- The same CSS design system (either inline in each page or loaded from a `styles.css` CDN-independent inline block — since no server, either embed CSS in each file or use a `<link rel="stylesheet" href="styles.css">` pointing to a co-located file)

Use a shared `nav.js` and `styles.css` that sit alongside the HTML files (relative `./` paths work fine for file:// protocol). Do NOT embed the entire CSS and nav JS in every single HTML file — that creates maintenance hell and bloat.

---

## Libraries (via CDN, loaded per-page only as needed)

Only load a library on the page that uses it — do not dump all CDN links on every page.

- **D3.js v7** (`https://cdn.jsdelivr.net/npm/d3@7/dist/d3.min.js`) — architecture diagrams, data flow animations, posting list visualizations
- **Anime.js v3** (`https://cdnjs.cloudflare.com/ajax/libs/animejs/3.2.1/anime.min.js`) — UI micro-animations, component transitions, dot-travel effects
- **Chart.js v4** (`https://cdn.jsdelivr.net/npm/chart.js@4/dist/chart.umd.min.js`) — performance comparison bar/line charts
- **Tippy.js + Popper** (`https://unpkg.com/@popperjs/core@2/dist/umd/popper.min.js` + `https://unpkg.com/tippy.js@6/dist/tippy-bundle.umd.min.js`) — rich tooltips on every interactive element
- **Prism.js** (`https://cdnjs.cloudflare.com/ajax/libs/prism/1.29.0/prism.min.js` + `prism-yaml.min.js` + `prism-bash.min.js`) — syntax-highlighted config/code blocks
- **Google Fonts** — `Space Grotesk` (display), `JetBrains Mono` (code), `Inter` (body)

---

## Visual Design System

Apply this consistently across every page via the shared `styles.css`:

**Color Palette (dark theme — the universe of logs):**
- `--bg`: `#0d1117` — page background
- `--surface`: `#161b22` — card/panel backgrounds
- `--surface-raised`: `#21262d` — elevated elements, dropdowns
- `--border`: `#30363d` — borders, dividers
- `--accent-orange`: `#f97316` — primary accent (Grafana brand orange), CTAs, highlights
- `--accent-blue`: `#38bdf8` — Loki 3.x / new system elements
- `--accent-purple`: `#a78bfa` — Loki 2.x / BoltDB era elements
- `--accent-green`: `#34d399` — TSDB / success / "improved" elements
- `--warn`: `#fbbf24`
- `--error`: `#f87171`
- `--text-primary`: `#e6edf3`
- `--text-secondary`: `#8b949e`
- `--text-muted`: `#484f58`

**Typography:**
- Display: `Space Grotesk`, 700, tight tracking — for h1/h2 headings
- Body: `Inter`, 400/500 — for all paragraph text
- Code/Data: `JetBrains Mono`, 400 — for all code blocks, labels, data values
- Component labels: `Space Grotesk`, 600, uppercase, `letter-spacing: 0.08em`

**Signature Visual Element:** Every major Loki component (Distributor, Ingester, Querier, etc.) is rendered as a **hexagon tile** with a unique icon. When data "flows" through the architecture, it is animated as a **glowing dot with a trailing comet tail** that hops from hexagon to hexagon. This is the single most memorable interaction in the site — every architecture diagram uses it consistently.

**Color-coding rule (enforce throughout):**
- Purple `#a78bfa` tint → anything from the Loki 2.x / BoltDB era
- Green `#34d399` tint → anything from the Loki 3.x / TSDB era
- Orange `#f97316` → active data in motion, user actions
- Blue `#38bdf8` → query path (reads), new features

**Motion Design:**
- Scroll-triggered reveals: use `IntersectionObserver` to add a `.visible` class, CSS handles the `opacity` + `translateY` transition
- Lab simulations: `requestAnimationFrame` loops, capped at 60fps, paused when page tab is hidden (`document.addEventListener('visibilitychange', ...)`)
- All animations respect `prefers-reduced-motion` — when set, all animated diagrams show their final static state immediately
- NO CSS animations that run continuously in the background when not in view — this kills mobile battery

---

## Page-by-Page Build Instructions

---

### `index.html` — Chapter 0: Landing / Table of Contents

**Purpose:** Welcome the learner, set expectations, provide a beautiful chapter map.

**Layout:**
- Full viewport hero section
- Animated particle background (D3): sparse dots drifting slowly — each dot is a "log line". Keep particle count ≤ 80 on mobile, ≤ 200 on desktop. Detect via `window.innerWidth < 768`.
- Headline: **"Loki, Inside Out"**
- Subheadline: *"A visual journey through Grafana Loki's internals — from how logs are stored to why everything changed in version 3"*
- Below hero: A **chapter map grid** — 10 cards, one per chapter, each with:
  - Chapter number
  - Chapter title
  - One-sentence description of what the learner will understand after this chapter
  - An icon or tiny SVG illustration that visually represents the chapter topic
  - "Start →" link to that chapter's HTML file
  - Estimated reading time (e.g., "~12 min")
- A "What you'll understand by the end" section with 5 bullet points (e.g., "Why Loki doesn't full-text-index your logs", "How a log line travels from your app to S3", "Why Grafana replaced BoltDB with TSDB", "How LogQL queries are executed", "What changes between Loki deployment modes")
- Footer note: "Built from Loki's open-source code and official documentation. All simulations run locally in your browser."

**Performance:** The particle animation is the only heavy JS here. Cap particles as noted. Pause the animation via `visibilitychange`.

---

### `ch1-what-is-loki.html` — Chapter 1: What is Loki?

**Learning goal:** By the end, the learner knows: (1) what problem Loki solves, (2) what makes it architecturally different from Elasticsearch, (3) what "labels" and "streams" are, (4) the high-level shape of Loki's storage.

**Concept 1: The Problem Loki Solves**

Build a **"before Loki" vs "with Loki" side-by-side panel**:
- Left: Before — engineers `ssh` into servers, run `grep` on log files, pray nothing rotates. Show a terminal window with a slow grep animation.
- Right: With Loki — all logs from all services in one place, queryable in seconds. Show a Grafana-style query box with instant results.
- This is narrative, not technical yet. Set the emotional context.

**Concept 2: The Three Approaches to Log Storage**

Build a **3-column animated comparison diagram** with Chart.js bars for storage cost:

Column A — **Plain Files / grep**
- How it works: logs written to files on disk, tail/grep to read them
- Cost: nearly free storage, but no central aggregation, no distributed search
- Query speed: slow (scan every byte)
- Animated bar: storage cost = LOW, query speed = SLOW

Column B — **Elasticsearch**
- How it works: every log line tokenized, every word indexed in an inverted index
- Cost: index can be 2–5x the raw log size
- Query speed: very fast (full-text search)
- Animated bar: storage cost = HIGH, query speed = FAST

Column C — **Loki**
- How it works: only LABELS indexed (a handful of key=value pairs per stream), raw log content stored compressed and NOT indexed
- Cost: index is tiny, chunks compressed to ~10x smaller than raw
- Query speed: fast for label queries, sequential scan within matching chunks for content search
- Animated bar: storage cost = VERY LOW, query speed = FAST FOR LABELS / LINEAR FOR CONTENT
- Key callout: "Loki bets that you'll identify the right stream with labels, then look at the content. This is almost always how engineers actually debug."

Source: https://grafana.com/docs/loki/latest/get-started/labels/

**Concept 3: What is a Stream?**

Build an **interactive stream visualizer**:
- Show a table of 8 log lines from 3 different services
- Each log line has labels shown as colored chips: `app=nginx`, `env=prod`, `host=web-01`
- Animate: group the log lines by their unique label combination — each group is a colored box = a "stream"
- Key insight callout: "A stream = a unique combination of labels. All logs in one stream are stored together in the same compressed chunk."
- Let the user hover on any stream group to see: number of log lines, unique labels, approximate storage size

**Concept 4: Labels vs Log Content — The Split**

Build an **animated log line dissection**:
- Show a single raw log: `2024-01-15T10:30:00Z level=error msg="database connection failed" service=api`
- Animate it splitting into two halves:
  - LEFT (glows orange — indexed): `{app="myapp", env="prod"}` — labels, stored in the INDEX
  - RIGHT (glows muted — compressed): the raw log line — stored in a CHUNK
- Tooltip on the left: "These labels go into the index. Loki can instantly find all chunks that contain logs from app=myapp in env=prod without reading any log content."
- Tooltip on the right: "This gets compressed (Snappy or gzip) and stored in object storage. Loki only reads it when the index has already told it which chunks to fetch."
- Callout: "This is the fundamental design principle behind Loki. Everything else follows from this."

Source: https://grafana.com/docs/loki/latest/get-started/architecture/

---

### `ch2-log-lifecycle.html` — Chapter 2: The Log Lifecycle

**Learning goal:** The learner can trace the complete path of a single log line — from application code through every Loki component to object storage and back out in a query response. This is the "mental model" chapter that makes all subsequent chapters make sense.

**Build a full-width horizontal JOURNEY MAP animation.** This is the centerpiece of this chapter.

**The journey has 10 stations.** Build each station as a labeled node on a horizontal track. A "Next" button advances the animation one station, highlighting the current node and showing an explanation panel below.

```
[1. Your App]
   → writes log line to stdout

[2. Agent (Promtail/Alloy)]
   → tails log files or listens on stdin
   → attaches labels based on scrape config
   → batches log lines into streams

[3. HTTP Push]
   → POST /loki/api/v1/push
   → body: JSON with streams array (label set + log entries)
   → compression: gzip or snappy

[4. Distributor]
   → validates labels and log line size
   → hashes the stream fingerprint (sorted labels → FNV32 hash)
   → looks up hash in consistent ring → finds target ingester
   → fans out to N ingesters (replication factor, default=3)

[5. Ingester (Write)]
   → stores log entry in in-memory chunk for this stream
   → also writes to WAL (Write-Ahead Log) for crash recovery
   → chunk accumulates until flush condition met

[6. Chunk Flush]
   → flush trigger: max_chunk_age (2h), chunk_target_size (1.5MB), or shutdown
   → chunk compressed (Snappy default)
   → uploaded to object storage (S3/GCS/etc.)
   → index entry written: {labels → chunk location}

[7. Index Write]
   → in Loki 2.x: writes to local BoltDB file, shipped to object storage
   → in Loki 3.x: writes to TSDB head, compacted to TSDB blocks

[8. Object Storage]
   → chunks stored as binary files
   → index files stored alongside
   → retention managed by Compactor

[9. Query Arrives]
   → LogQL query: {app="myapp"} |= "error"
   → Query Frontend receives it, splits by time range
   → Querier fetches index → gets chunk references
   → Querier fetches those chunks from object storage

[10. Result]
   → chunks decompressed
   → each log line tested against filter expressions
   → matching lines returned in time order
   → result rendered in Grafana or terminal
```

For each station, the explanation panel shows:
- What component handles this step
- What data is being processed (show a visual representation — e.g., at station 2, show a log line getting labels attached; at station 5, show a chunk filling up)
- A source reference badge: e.g., "Source: grafana/loki docs — write path"
- One "Why does it work this way?" insight — e.g., at station 3: "Why gzip? Log lines are highly repetitive (same service names, same error messages) — text compression ratios of 10:1 are common."

After stepping through all 10 stations, show a "Complete Journey" button that plays all 10 steps as a continuous animation (the glowing dot with comet tail travels the full path from App to Result in ~5 seconds).

---

### `ch3-loki2-arch.html` — Chapter 3: Loki 2.x Architecture — The BoltDB Era

**Learning goal:** Deep understanding of how Loki 2.x (versions 2.0–2.9.x, specifically the `boltdb-shipper` single-store model) stores and queries logs. The learner will understand every component and be able to explain why the system is designed this way.

This chapter has **two main animated diagrams** (write path and read path) and then a **component deep-dive card grid**.

#### Write Path Diagram

Build the central architecture diagram using D3 + hexagon tiles. Components arranged in logical write-path order:

```
[Promtail/Alloy]
      ↓ HTTP POST
[Distributor] ──── (hash ring) ───→ [Ingester 1]
                                 ╰─→ [Ingester 2]  (replication factor = 3)
                                 ╰─→ [Ingester 3]
                                         ↓ (flush)
                              [Object Storage — Chunks]
                                         +
                              [BoltDB Shipper → Object Storage — Index]
```

**Animation sequence** (triggered by ▶ Play button):

Step 1: A log stream (orange glowing dot) appears at Promtail. Label: `{app="nginx", env="prod"}`.

Step 2: The dot travels to the Distributor. Inside the Distributor, show three sub-steps as a small pop-up panel:
- "Validate: 2 labels ≤ 30 max ✓, line size ≤ 256KB ✓"
- "Hash: FNV32({app='nginx',env='prod'}) = 0x7a3f..."
- "Ring lookup: hash maps to Ingester 2"

Step 3: The dot splits into 3 copies (show the split animation). Each copy travels to a different Ingester. Label above the split: "Replication Factor = 3".

Step 4: Each copy enters an Ingester. Show inside the Ingester a small diagram:
- A memory buffer (bar filling up) labeled "In-Memory Chunk"
- A WAL write (disk icon blinks) labeled "WAL Write (durability)"
- Quorum counter: "2/3 ingesters acknowledged → success"

Step 5: After simulated time passes (user can click "Fast-forward to flush"), the chunk in Ingester 2 fills. Show:
- Chunk compressed: "Before: 128KB → After: 11KB (Snappy)" with a shrinking bar
- Chunk uploaded to Object Storage: dot travels from Ingester to Storage icon

Step 6: BoltDB Shipper animation:
- Index entry written to local BoltDB file (show the B-tree node appearing)
- After ~1 minute: file ships to object storage (small file icon travels to S3)
- Label: "BoltDB Shipper syncs to object storage every ~1 min"
- Note: "Each ingester has its own BoltDB file per day → 3 ingesters × 30 days = 90 index files in S3"

Step 7: Quorum acknowledgment returns to Distributor → returns success to Promtail/client.

All steps have ▶ / ⏸ / ↺ controls. Each step highlights the active component(s) with a pulsing glow.

**Component tooltips** (Tippy.js on each hexagon):

Distributor tooltip:
```
Role: Entry point for all write traffic.
Type: Stateless — can run as K8s Deployment, scale freely
Validation: max 30 labels/stream (Loki 2.x), max line size
Hash ring: Uses Cortex memberlist for consistent hashing
Quorum: waits for ⌈n/2⌉+1 ingesters to ack before returning success
Source: grafana/loki/pkg/distributor/distributor.go
```

Ingester tooltip:
```
Role: In-memory log buffer + flush-to-storage
Type: Stateful — must be K8s StatefulSet
Chunk lifecycle: open → filling → full → flushing → flushed
WAL introduced in Loki 2.1 for crash durability
Flush triggers: max_chunk_age (default 2h), chunk_target_size (1.5MB), shutdown
Source: grafana/loki/pkg/ingester/ingester.go
```

BoltDB Shipper tooltip:
```
Role: Stores BoltDB index files locally, ships them to object storage
This IS the index in Loki 2.x single-store mode
Ships index files to object storage every ~1 minute
Each ingester writes its own daily .db file → fragmentation
Queriers must download + cache these files before querying
Source: grafana/loki/pkg/storage/stores/shipper/boltdb/
```

#### Read/Query Path Diagram

Second diagram showing the query path (use right-to-left flow to visually contrast with write path):

```
[Grafana / Client]
      ↓ LogQL query
[Query Frontend] ──── split by time ──→ [sub-query 1] ┐
                                      → [sub-query 2] ├─→ [Query Scheduler]
                                      → [sub-query N] ┘         ↓
                                                        [Querier 1] [Querier 2]
                                                              ↓
                                                  ┌─── [Ingesters] (recent data)
                                                  └─── [Index Gateway] → [BoltDB cache]
                                                              ↓
                                                  [Object Storage — Chunks]
                                                              ↓
                                                  [Query Frontend — merge & return]
```

**Animation sequence:**

Step 1: User types LogQL query in Grafana: `{app="nginx", env="prod"} |= "error"` for the last 6 hours.

Step 2: Query arrives at Query Frontend. Show:
- Time-range splitting: "6h query → split into 6 × 1h sub-queries (split_queries_by_interval=1h)"
- Each sub-query sent to Query Scheduler queue

Step 3: Query Scheduler dispatches sub-queries to available Queriers in parallel. Show 6 dots traveling to 2 Queriers (3 each).

Step 4: Each Querier performs two lookups in parallel:
- Left branch: "Ask Ingesters for logs in last ~2h (not yet flushed)"
- Right branch: "Ask Index Gateway for chunk refs for this time range"

Step 5: Index Gateway animation:
- Show "Index Gateway has local BoltDB cache"
- Lookup: "app=nginx → [chunk_a, chunk_b, chunk_c, chunk_d, ...]"
- Filter: "AND env=prod → [chunk_a, chunk_c]"
- Return chunk refs to Querier

Step 6: Querier fetches chunk_a and chunk_c from Object Storage. Show bytes traveling back.

Step 7: Inside Querier:
- Decompress chunk (show bar growing: "11KB → 128KB")
- Apply filter `|= "error"` — show each log line being tested, matches highlighted green, non-matches fade out
- "Found 3 matching lines"

Step 8: Querier returns results to Query Frontend. All 6 sub-queries complete. Query Frontend merges, deduplicates (due to replication), sorts by timestamp, returns to Grafana.

**Interactive slider:** Let the user drag a "time range" slider (1h → 6h → 1d → 7d). As they drag, animate the Query Frontend splitting into more sub-queries. Show the sub-query count updating: "1h → 1 shard, 6h → 6 shards, 1d → 24 shards, 7d → 168 shards". This sets up the later discussion of why dynamic sharding matters.

#### Component Deep-Dive Cards

After the two diagrams, build a **flip-card grid** (3 columns on desktop, 1 column on mobile) for each component. Front = name + icon + one sentence. Back (revealed on click — no hover on mobile!) = full description.

**Distributor** (purple tint — it's the same in 2.x and 3.x but show its 2.x behavior)
- One sentence: "Stateless entry point that validates, hashes, and fans out every incoming log stream."
- Back: Role, stateless/stateful, how hash ring works, validation rules, replication behavior, quorum logic, source file reference.

**Ingester**
- One sentence: "Stateful buffer that holds in-memory chunks per stream and flushes them to storage."
- Back: Chunk lifecycle (open → filling → full → flushing → flushed), WAL, flush triggers, why StatefulSet, replication, source file.

**Query Frontend**
- One sentence: "Stateless query accelerator that splits large queries into parallel sub-queries and caches results."
- Back: Time-range splitting, query result caching, query alignment for cache efficiency, why stateless is fine here, source.

**Query Scheduler**
- One sentence: "Decouples the query queue from execution, letting Query Frontend and Queriers scale independently."
- Back: Purpose (avoids Query Frontend overload), how it distributes work, when it's optional vs required, source.

**Querier**
- One sentence: "Executes LogQL sub-queries by fetching data from both in-memory ingesters and object storage."
- Back: How it queries both ingesters and storage simultaneously, deduplication logic (needed due to replication), stateless nature, source.

**Compactor**
- One sentence: "Merges the many small per-ingester index files into one efficient file per day and handles log retention."
- Back: Why compaction is needed (fragmentation from multiple ingesters), how it downloads → merges → re-uploads, singleton deployment, retention policy enforcement, source.

**Index Gateway**
- One sentence: "Caches and serves index queries so Queriers don't each independently hammer object storage for index files."
- Back: Simple vs ring mode, how it reduces object storage API calls, local cache behavior, source.

**Ruler**
- One sentence: "Evaluates Loki alerting and recording rules on a schedule, similar to Prometheus's rule evaluation."
- Back: Where rules are stored, how it distributes rule evaluation across instances, remote rule evaluation mode (delegates to Query Frontend for sharding/caching), source.

---

### `ch4-boltdb-deep.html` — Chapter 4: BoltDB Shipper & Chunk Format Deep Dive

**Learning goal:** The learner understands exactly how BoltDB Shipper works internally (the sync loop, fragmentation problem, compaction), and can visualize the binary chunk format.

#### BoltDB Internals — 6-Step Interactive Walkthrough

Build a **step-by-step interactive diagram** with numbered steps and a "step forward / step back" navigation. This is not a timeline — it's a deep-dive into a specific mechanism.

**Step 1 — What is BoltDB (bbolt)?**
- BoltDB is an embedded key-value store for Go. It stores data as B-trees in a single `.db` file on disk.
- Build a **B-tree visualization** using D3: show nodes with keys and values, animate inserting a new key.
- Key format in Loki: `bucket = {table_name}`, key = `{label_fingerprint}:{from}:{through}`, value = `{chunk_ref}`
- Key insight: "A BoltDB file is just one file per ingester per day. It's lightweight but it's also isolated — no sharing."
- Source: https://github.com/boltdb/bolt (deprecated, now etcd-bbolt)

**Step 2 — Local Index Write in an Ingester**
- When an Ingester creates/updates a chunk, it writes an index entry to its LOCAL BoltDB file.
- File path: `/loki/index/index_{table_name}.db` (table_name = days since Unix epoch, so one file per day)
- Animate: Ingester chunk flush → local BoltDB write. Show the file appearing on "local disk" icon.
- Key insight: "Each ingester writes ONLY to its own file. With replication_factor=3, you have 3 ingesters each writing the same stream's index entry to their own separate file. No coordination."

**Step 3 — The Shipping Loop**
- Every ~1 minute, BoltDB Shipper compares local files to what's already in object storage.
- New or changed files → upload to object storage.
- Path in object storage: `{prefix}/{table}/{ingester_id}/index.db`
- Animate: a local file icon → S3 bucket with a "shipping" animation (~1 min timer shown)
- Fragmentation visualization: show the object storage bucket with 3 ingesters × 7 days = 21 separate index files. "Before compaction, your object storage has dozens of small, partial index files."

**Step 4 — How Queriers Read the Index**
- When a Querier starts (or gets a cache miss), it downloads ALL relevant index files from object storage to its local cache: `/loki/boltdb-cache/`
- It maintains a local snapshot, periodically syncing new uploads from ingesters.
- Animate: A new Querier starting → downloading 21 files → first query can now execute.
- Cold-start problem: "A Querier with no cache must download potentially hundreds of files before it can answer queries. This is a real operational pain during rolling restarts."
- Source: https://grafana.com/docs/loki/latest/operations/storage/boltdb-shipper/

**Step 5 — Compaction**
- Compactor runs on a schedule (typically every 10 minutes).
- Downloads all per-ingester index files for a day+table, merges them into a single file, re-uploads, deletes old files.
- Animate the merge: 3 files each with partial B-tree → one merged B-tree file
- Before compaction: `ingester-0/index.db` (10KB) + `ingester-1/index.db` (10KB) + `ingester-2/index.db` (10KB)
- After compaction: `compacted/index.db` (22KB — slightly smaller due to deduplication of shared entries)
- Why not exactly 30KB? Because all 3 ingesters indexed the same streams (replication) so many keys are duplicates that get merged.
- Source: grafana/loki/pkg/compactor/

**Step 6 — Query Execution with BoltDB Index**
- Walk through how the query `{app="nginx", env="prod"} |= "error"` executes against the local BoltDB cache:
  1. Open the relevant `.db` file(s) for the queried time range
  2. Scan the B-tree for keys matching `app=nginx` → get list of chunk refs: [A, B, C, D, E, F]
  3. Scan again for `env=prod` → get list: [A, C, E, G, H]
  4. In-memory intersection: find chunks in BOTH lists → [A, C, E]
  5. Fetch chunks A, C, E from object storage
  6. Decompress, scan each log line for `|= "error"`, return matches
- Animate each step: show the B-tree lookups as highlighted nodes, then the two result sets being intersected in a Venn diagram style, then the 3 chunks being fetched.
- Complexity callout: "Each label filter = one full B-tree scan. N labels = N scans + N-way intersection. For 4-label queries, this gets expensive."

#### Chunk Format Anatomy

Build an **interactive SVG diagram** of a Loki chunk's binary layout. This is based directly on the official documentation at https://grafana.com/docs/loki/latest/get-started/architecture/ (chunk format section).

Show the chunk as a vertical "stack" of labeled byte regions:

```
┌─────────────────────────────────────────────────────────┐
│  MagicNumber (4 bytes)   │  version (1b)  │ encoding (1b)│ ← Header
├─────────────────────────────────────────────────────────┤
│  #structuredMetadata (uvarint)                           │ ← Metadata count
├─────────────────────────────────────────────────────────┤
│  label-1 length (uvarint) │ label-1 value (bytes)        │ ← Repeated per label
│  label-2 length (uvarint) │ label-2 value (bytes)        │
│  ...                                                     │
├─────────────────────────────────────────────────────────┤
│  checksum (CRC32, 4 bytes)                               │ ← Metadata checksum
├─────────────────────────────────────────────────────────┤
│  Block 1 (compressed bytes) │ checksum (4b)              │ ← Data blocks
│  Block 2 (compressed bytes) │ checksum (4b)              │
│  ...                                                     │
├─────────────────────────────────────────────────────────┤
│  #blocks (uvarint)                                       │ ← Block count
├─────────────────────────────────────────────────────────┤
│  #entries │ mint │ maxt │ offset │ len  (Block 1 index)  │ ← Block index entries
│  #entries │ mint │ maxt │ offset │ len  (Block 2 index)  │    (one per block)
│  ...                                                     │
├─────────────────────────────────────────────────────────┤
│  checksum (blocks section)                               │
├─────────────────────────────────────────────────────────┤
│  metadata section offset (uvarint)                       │ ← TOC (Table of Contents)
│  blocks section offset (uvarint)                         │
└─────────────────────────────────────────────────────────┘
```

Each section is **clickable**. Clicking expands an explanation panel:

- **MagicNumber**: "A fixed 4-byte sentinel value that identifies this file as a Loki chunk. Used for file format validation."
- **version + encoding**: "version identifies the chunk format version. encoding identifies the compression algorithm: 0=none, 1=gzip, 2=lz4-64k, 3=snappy, 4=lz4-256k, 5=lz4-1M, 6=lz4, 7=flate, 8=zstd. Snappy (3) is the default as of Loki 2.x."
- **structuredMetadata**: "Introduced in Loki 2.9/3.0. Stores non-indexed per-chunk metadata labels (like OTel resource attributes). In Loki 2.x chunks this section exists but is empty."
- **Blocks**: "A block is a group of log entries, compressed together. Compressing in blocks (not the whole chunk) allows random access — you can skip blocks whose time range doesn't overlap your query without decompressing them."
- **mint / maxt**: "Minimum and maximum Unix nanosecond timestamps in this block. This is how Loki can skip entire blocks without decompressing: if your query is for 10:00–11:00 and a block's maxt is 09:59, skip it entirely."
- **Block index entries**: "The 'table of contents' for the data blocks — stores each block's entry count, time range, and byte offset so Loki can seek to a specific block without reading the whole chunk."

Then show a **concrete example**: 3 nginx log lines being packed into this format. Walk through byte-by-byte how the header, labels section, and one data block would be encoded. Use monospace font with color-coded byte regions.

Source: https://grafana.com/docs/loki/latest/get-started/architecture/ (chunk format section)

#### Lab 1 — Simulate Loki 2.x Write & Query

Build a fully interactive in-browser simulation. Layout: three panels side by side (stack vertically on mobile).

**Panel A — "Your Application"** (left):
- A textarea where user types log lines (pre-filled with nginx-style logs)
- Label editor: add/remove key=value label pairs (pre-filled with `app=nginx`, `env=prod`)
- "Send to Loki" button

**Panel B — "Loki Internals"** (center):
- The architecture mini-diagram (hexagons) showing write path
- Each component highlights as the log "flows" through it
- When a chunk is flushed, a new file appears in the "storage" section
- When BoltDB ships, a file icon slides from Ingester to the S3 icon

**Panel C — "Storage Inspector"** (right):
- **Index tab**: Shows the BoltDB index as a visual table. Each row = a label fingerprint → list of chunk references.
  - Multiple ingester "files" shown as separate tables (the fragmentation)
  - After 5+ writes, a "Compact" button appears → merges the tables into one
- **Chunks tab**: Shows a file list with chunk ID, size, compressed size, label set
- **Stats tab**: Running counters: "Index files: N, Chunks: N, Total bytes: N, Compressed bytes: N"

**Query section** (below the three panels):
- Input: LogQL query builder (preset selectors + filter)
- "Execute Query" button
- Step-by-step execution log (each step fades in): "→ Query Frontend splits by time... → Index lookup in BoltDB... → Fetched 2 chunks... → Applied |= filter... → Returned 3 results"
- Results table with matching log lines highlighted in orange
- Performance stats: "B-tree scans: 2, Chunks fetched: 2, Lines scanned: 47, Matches: 3"

The simulation uses only the data the user has written in Panel A. It does NOT call any external APIs — all storage is JavaScript objects in memory.

---

### `ch5-why-tsdb.html` — Chapter 5: Why BoltDB Wasn't Enough

**Learning goal:** The learner understands 5 specific, concrete problems with the BoltDB architecture that motivated the switch to TSDB — and can see each problem animated before understanding the solution.

Do NOT write bullet points. Build a **Problem Gallery** — 5 illustrated problem cards that the learner scrolls through. Each card has:
- A **title** ("The Fragmentation Problem", "The Static Sharding Problem", etc.)
- A **visual animation** that demonstrates the problem in action
- A **"cost" section** explaining the real-world impact
- A **"TSDB solves this by..."** teaser (collapsed by default, revealed on click) — not a full explanation yet, just a 1-sentence hint that links to the next chapter

**Problem 1: Index Fragmentation**

Animation: Start with 1 ingester → 1 index file per day. Then add 2 more ingesters → now 3 files per day. Scrub through 30 days → now 90 files in S3. Then show the Compactor having to download all 90, merge, re-upload. Show the bandwidth and time cost. Then show what happens when a new Querier starts: it has to download all relevant compacted files before it can answer its first query.

Chart (Chart.js line chart): "Index files in S3" over time and ingester count. Linear growth: ingesters × days (before compaction). Even after compaction: 1 file per day. With 1 year of history and 1 day granularity = 365 files a Querier must at minimum know about.

Real-world cost: "With 10 ingesters and 90 days retention, before compaction runs you can have 900 index files in S3. Compactor has to process all of them. This creates both storage API costs ($$$) and operational fragility."

**Problem 2: Static Query Sharding**

Build a **query sharding simulator**:
- Config slider: `query_shards` = 16 (fixed, BoltDB era behavior)
- Query time-range slider: 5 minutes / 1 hour / 6 hours / 1 day / 7 days
- Visualization: regardless of the time range, the query ALWAYS gets split into exactly 16 shards
- Animation: show 5-minute query → 16 shards (most of them will return 0 results = wasted work)
- Animation: show 7-day query → 16 shards (some queriers get overwhelmed with huge chunks = OOM risk)

"The problem: you configured shards based on your biggest queries. But every query — even tiny ones — pays the full overhead of N-way parallelism. And for queries that are truly huge, N might not be enough."

**Problem 3: The Multi-Label AND Query Bottleneck**

Animation: Build a side-by-side showing how BoltDB handles a 3-label query vs how TSDB handles the same query (hint at TSDB but don't explain yet):

BoltDB approach for `{app="nginx", env="prod", region="us-east"}`:
- Step 1: Scan B-tree for `app=nginx` → result set A (1000 chunk refs)
- Step 2: Scan B-tree for `env=prod` → result set B (800 chunk refs)
- Step 3: Scan B-tree for `region=us-east` → result set C (400 chunk refs)
- Step 4: In-memory intersection of A, B, C → result set D (250 chunk refs)
- Step 5: Still have to fetch all 250 chunks from S3

Show the complexity: 3 full B-tree scans + N×M in-memory merge. As label count grows, this becomes O(n^k) in the worst case. Animate a growing complexity curve.

"For small clusters with few labels this is fine. At scale — with 50 ingesters, millions of series, and users writing complex 5-label queries — this becomes the query latency bottleneck."

**Problem 4: No Chunk Skipping for Content Filters**

Build a visualization of a content-filter query: `{app="nginx"} |= "error"` against 1000 chunks.

BoltDB path:
- Index lookup returns 1000 chunk refs (all nginx chunks)
- ALL 1000 chunks must be fetched from S3
- ALL 1000 chunks must be decompressed
- Every log line in every chunk must be scanned for "error"
- Only 20 chunks actually contained "error"
- 980 chunks were fetched, decompressed, and scanned for nothing

Animate: 1000 chunk icons in a grid, all highlighted as "must fetch", slowly turning grey as they're scanned and found to contain no matches. Only 20 stay orange.

"There's no way for BoltDB to know which chunks contain the string 'error' without reading them. For large deployments with high query rates, this 'brute force fetch' of content queries is the #1 source of cost and latency."

**Problem 5: High-Cardinality Labels Break the Index**

Build an index size simulator:
- Slider: "Number of unique values for this label" — 10, 100, 1000, 10K, 100K, 1M
- Chart: Index size in MB grows as unique values increase
- Show the danger zone: request_id, user_id, trace_id, transaction_id as examples
- "With BoltDB, each unique label value = one B-tree key. 1 million trace IDs = 1 million B-tree entries. Index files grow into the gigabytes, query performance collapses."
- "There was no middle ground: either you index a label (expensive at high cardinality) or you don't and pay linear scan costs at query time."

---

### `ch6-tsdb-internals.html` — Chapter 6: TSDB Internals — The New Index Engine

**Learning goal:** The learner understands how TSDB works from first principles: where it came from, how its inverted index + posting lists work, why this is faster for multi-label queries, and how it's structured on disk.

#### Where TSDB Came From

**Concept card:** TSDB was created by the Prometheus team for storing metric time series. A Prometheus metric series and a Loki log stream are structurally almost identical:

Build a **side-by-side comparison card**:

| | Prometheus metric | Loki log stream |
|---|---|---|
| Identifier | `{__name__="http_requests", app="nginx", env="prod"}` | `{app="nginx", env="prod"}` |
| Data | Float64 value + timestamp, per sample | String log line + timestamp, per entry |
| Cardinality | Thousands of unique label sets | Thousands to millions of unique label sets |
| Query model | PromQL: select by labels, aggregate | LogQL: select by labels, filter content |

"The Loki team recognized this structural similarity and adapted Prometheus's battle-tested TSDB index format for log stream indexing. The same index structure that makes Prometheus fast also makes Loki fast."

Source: https://grafana.com/docs/loki/latest/operations/storage/tsdb/

#### How TSDB's Inverted Index Works

This is the most technically important section. Build an **interactive TSDB Index Explorer** using D3.

**Data model — explain three levels:**

Level 1 — **Symbols Table**: A deduplicated string table. Every unique label name and label value appears exactly once, assigned a numeric ID.
- Animate: showing `"app"` → symbol ID 1, `"nginx"` → symbol ID 2, `"env"` → symbol ID 3, `"prod"` → symbol ID 4, etc.
- "Why? Because label names and values repeat millions of times across series. Storing them as integer IDs instead of strings saves enormous space."

Level 2 — **Series Records**: Each unique label set (stream) is assigned a series ID.
- Example: `{app="nginx", env="prod"}` → series ID 1, `{app="nginx", env="staging"}` → series ID 2, etc.
- The series record stores: the label set (as symbol IDs) AND references to all the chunks belonging to this series
- Critically: **each chunk reference includes the chunk's size (bytes) and line count** — this enables dynamic query sharding without reading any actual data!

Level 3 — **Posting Lists**: For each label name+value pair, a sorted list of all series IDs that have that label.
- `app=nginx` → posting list: [1, 2, 5, 8, 11, 12, 17, ...]
- `env=prod` → posting list: [1, 3, 4, 7, 9, 11, 14, ...]

**Interactive Demo:**

Pre-populate with 6 example streams:
```
Series 1: {app="nginx", env="prod", region="us-east"}
Series 2: {app="nginx", env="staging", region="us-east"}
Series 3: {app="api", env="prod", region="us-east"}
Series 4: {app="api", env="prod", region="eu-west"}
Series 5: {app="worker", env="prod", region="us-east"}
Series 6: {app="worker", env="staging", region="eu-west"}
```

Show the posting lists for each label value. Then let the user click label chips to select a filter:
- User clicks `app=nginx` → posting list [1, 2] highlighted
- User clicks `env=prod` → posting list [1, 3, 4, 5] highlighted
- "AND" intersection animates: two sorted arrays converging → result [1] (series 1 only)

**The Intersection Algorithm — Visualize It:**

Build a side-by-side animation:
- Left: "BoltDB approach — full scan + in-memory merge"
  - Show two result sets as unsorted arrays
  - Show nested loop comparison: check every element of A against every element of B
  - Complexity label: O(|A| × |B|)
- Right: "TSDB approach — sorted merge (like merge-sort)"
  - Show two sorted arrays
  - Show the two-pointer walk: pointer_a starts at left[0], pointer_b starts at right[0]
  - If left[a] < right[b]: advance pointer_a
  - If left[a] > right[b]: advance pointer_b
  - If equal: emit to result, advance both
  - Complexity label: O(|A| + |B|) — linear, not quadratic

"For a query matching 1000 series in posting list A and 800 series in posting list B: BoltDB worst case = 800,000 comparisons. TSDB = 1,800 comparisons. At scale, this is the difference between a 10ms query and a 10-second query."

#### TSDB On-Disk Structure

Show the TSDB index file structure (simplified, based on Prometheus TSDB format adapted for Loki):

```
TSDB Index Block:
├── Header (magic number, version)
├── Symbol Table (deduplicated strings)
├── Series Records (one per stream, with chunk refs)
├── Label Index (label name → sorted unique values)
├── Postings (label name+value → sorted series ID list)
└── TOC (Table of Contents — byte offsets to each section)
```

Make this interactive: clicking each section explains what's in it and how it's used during a query.

Key TSDB capability callout — **Chunk Metadata in the Index**:
"Unlike BoltDB, every chunk reference in the TSDB series record includes: the chunk's byte size and line count. This means the Query Frontend can ask 'how much data does this query touch?' and get an answer in milliseconds by reading only the index — without fetching any actual chunk data. This enables Dynamic Query Sharding (explained in Chapter 7)."

Source: https://github.com/prometheus/prometheus/blob/main/tsdb/docs/format/index.md
Source: https://grafana.com/docs/loki/latest/operations/storage/tsdb/

---

### `ch7-loki3-arch.html` — Chapter 7: Loki 3.x Architecture — The TSDB Era

**Learning goal:** The learner can compare the Loki 3.x architecture to Loki 2.x, understand what changed and what stayed the same, and deeply understand Dynamic Query Sharding.

Open this chapter with a **"What changed vs what stayed the same"** visual summary:

Build a comparison diagram using the same hexagon component tiles from Chapter 3. Use green checkmarks for unchanged, orange arrows for evolved, and blue sparkles for new.

```
Promtail/Alloy        ✓ Same
Gateway/Nginx         ✓ Same
Distributor           ~ Stricter validation (15 label limit, down from 30)
Ingester              ~ Writes to TSDB head instead of BoltDB file; rest same
Querier               ✓ Same role, faster due to TSDB index
Query Frontend        ↑ Upgraded: now does Dynamic Query Sharding
Query Scheduler       ✓ Same
Compactor             ~ Now manages TSDB blocks + retention
Index Gateway         ~ Now serves TSDB-format index instead of BoltDB
Ruler                 ✓ Same
NEW: Bloom Planner    ★ New in 3.0 (experimental)
NEW: Bloom Builder    ★ New in 3.0 (experimental)
NEW: Bloom Gateway    ★ New in 3.3 (experimental)
```

(Note: Bloom Compactor existed in 3.0 but was removed in 3.3 and replaced by Bloom Planner + Bloom Builder)

#### Updated Write Path Animation

Same hexagon diagram as Chapter 3 but with these changes highlighted:

- Ingester: instead of writing to a BoltDB file, it writes to a **TSDB Head** (an in-memory mutable structure)
  - Show the TSDB head as a small in-memory posting list being built up in real-time
  - After `max_chunk_age`: the head is compacted into an immutable TSDB block and shipped to object storage
  - Animation: show the in-memory posting list "freezing" and becoming a block file
- Structured Metadata: show a new "layer" on each log entry (explained fully in Chapter 8)
- Index entry: now contains chunk size + line count (highlighted as a new feature vs BoltDB)

#### Dynamic Query Sharding — The Centerpiece of Loki 3.x

This deserves its own detailed animated section within this chapter.

**Build a split-screen animation: Static Sharding (2.x) vs Dynamic Sharding (3.x)**

LEFT SIDE — Static Sharding (BoltDB era):
- Config: `query_shards: 16` (hardcoded)
- Query time-range: 5 minutes
- Animate: Query Frontend splits into exactly 16 shards. Most queriers get tiny amounts of data or nothing. Wasteful parallelism overhead.
- Show: "Total work distributed evenly regardless of data density"
- Query time-range: 30 days → same 16 shards → each shard is massive → querier memory pressure, potential OOM

RIGHT SIDE — Dynamic Sharding (TSDB era):
- Step 1: Query Frontend asks Index Gateway: "How many bytes does query `{app='nginx'}` for the last 30 days touch?"
- Step 2: Index Gateway consults the TSDB index (in milliseconds — no actual data fetched, just reads chunk size metadata from series records)
- Step 3: Returns: "Approximately 8GB of chunk data"
- Step 4: Query Frontend computes: `8GB / 500MB per shard = 16 shards` → this is actually the same as static in this case
- Step 5: But now try a 5-minute query: "Approximately 50MB" → `50MB / 500MB per shard = 1 shard` → no unnecessary parallelism
- Step 6: A query touching 100GB: `100GB / 500MB = 200 shards` → scales up automatically

**Interactive slider demo:** User can slide through different query time ranges AND different data densities and watch how the number of shards dynamically adjusts. Show a Chart.js plot of "shards" vs "data volume" — linear relationship.

"Dynamic Query Sharding is only possible because TSDB stores chunk size and line count in the index. BoltDB had no such metadata — every chunk reference was just a pointer, with no size information."

Source: https://grafana.com/docs/loki/latest/operations/storage/tsdb/ ("Dynamic Query Sharding" section)

#### Lab 2 — Simulate Loki 3.x Write & Query

Same structure as Lab 1 in Chapter 4, but now using TSDB internals:

- Panel B shows: index writes go to a TSDB posting list (not a BoltDB B-tree)
- Storage Inspector: Index tab now shows a posting list table instead of B-tree
- Query execution shows: posting list intersection (two sorted arrays converging) instead of B-tree scans
- Performance stats panel now shows: "Posting list intersection: O(n+m)", "Chunk metadata read from index (no fetch needed for sharding)", "Chunks fetched: 2 (dynamically sharded to 1 shard)"

Add a **"Compare with Lab 1"** toggle: side-by-side comparison of the same query execution in BoltDB mode vs TSDB mode. Show:
- Index operations: BoltDB = 2 B-tree full scans + in-memory merge. TSDB = 2 sorted list intersections.
- Shard count: BoltDB = fixed 16. TSDB = computed 1 (for a tiny 5-minute query).
- Performance counters: show both simultaneously for comparison.

---

### `ch8-new-features.html` — Chapter 8: New in Loki 3.x

**Learning goal:** The learner understands three major new capabilities in Loki 3.x: Structured Metadata (what it is and why it matters), Native OTLP Support (how OpenTelemetry logs are ingested), and Bloom Filters (how they accelerate content-filter queries). Schema evolution (v11 → v12 → v13) is explained as the foundation for all of these.

#### Schema Evolution: v11 → v12 → v13

Build an **interactive schema timeline** — horizontal scrollable cards, one per schema version:

**Schema v11 (Loki 2.0+, BoltDB Shipper era)**
- Store type: `boltdb-shipper`
- Index period: must be 24h
- Features: basic label indexing, chunk storage
- Supported compression: gzip, lz4, snappy
- Does NOT support structured metadata
- Config snippet (Prism.js highlighted):
```yaml
- from: 2022-01-01
  store: boltdb-shipper
  object_store: s3
  schema: v11
  index:
    prefix: index_
    period: 24h
```

**Schema v12 (Loki 2.8+, TSDB compatible)**
- Store type: `tsdb`
- Same feature set as v11 but with TSDB index instead of BoltDB
- Index period: 24h
- Does NOT support structured metadata yet
- Config snippet:
```yaml
- from: 2022-11-01
  store: tsdb
  object_store: s3
  schema: v12
  index:
    prefix: tsdb_index_
    period: 24h
```

**Schema v13 (Loki 2.9+ / 3.0, the current standard)**
- Store type: `tsdb` (required)
- Adds support for **Structured Metadata** in chunks
- Required for Loki 3.0's native OTLP ingestion
- Loki 3.0 defaults to v13; will refuse to start with structured metadata enabled + v12
- Config snippet:
```yaml
- from: 2023-10-20
  store: tsdb
  object_store: s3
  schema: v13
  index:
    prefix: tsdb_v13_index_
    period: 24h
```

Key callout: "Loki can query across multiple schema versions transparently. If you have v11 data from 2022 and v13 data from 2024, a query spanning both date ranges works correctly — Loki routes each sub-query to the right schema handler."

Source: https://grafana.com/docs/loki/latest/configure/storage/

#### Structured Metadata — The Middle Layer

Build the **3-layer anatomy diagram** (the most important visual in this chapter):

Show a single log line being ingested into Loki 3.x. Animate it being separated into three distinct layers:

```
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 LAYER 1 — INDEX LABELS (purple accent)
 {app="nginx", env="prod"}
 → Stored in TSDB index
 → Used to identify which stream this log belongs to
 → Should be LOW cardinality (handful of unique values)
 → Rule of thumb: < 10,000 unique combinations total
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 LAYER 2 — STRUCTURED METADATA (blue accent) ← NEW IN 3.x
 {traceID="abc123-def456", spanID="789xyz", http.status="500"}
 → Stored per-log-line in chunk (NOT in index)
 → Can be HIGH cardinality (unique per request, per trace, etc.)
 → Accessible at query time without parsing log content
 → No index cost, no stream cardinality explosion
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 LAYER 3 — LOG LINE (orange accent)
 "2024-01-15T10:30:00Z GET /api/users 500 Internal Server Error"
 → Stored as compressed text in chunk
 → Must be parsed at query time to extract fields
 → Full content available for `|=`, `|~`, `| json` filters
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

**Why this matters — the cardinality trap:**
Build a "cardinality calculator" interactive widget:
- Input: "Number of unique trace IDs per day" — slider from 1,000 to 1,000,000
- Input: "Retention days" — slider from 7 to 90
- Output: "If stored as LABELS: estimated index size = X GB" (exponential growth)
- Output: "If stored as STRUCTURED METADATA: index size unchanged (0 growth)"
- Visual: Two bars — one exploding upward (label approach), one staying flat (structured metadata approach)

"Before Loki 3.x, if you wanted to query logs by trace ID, you had two bad options: (1) put traceID in a label → high cardinality index explosion, (2) put traceID only in the log line → must parse every log line at query time. Structured Metadata gives you a third option: store it alongside the log line but outside the log line text, pre-parsed, without touching the index."

Source: https://grafana.com/docs/loki/latest/get-started/labels/structured-metadata/

#### Native OpenTelemetry Support

Build an **OTel log record pipeline diagram**:

Show a real OTel log record (JSON format) on the left:
```json
{
  "resource": {
    "service.name": "payment-service",
    "k8s.namespace.name": "production",
    "k8s.pod.name": "payment-service-7d8f9c-xk2p9"
  },
  "attributes": {
    "http.status_code": 500,
    "http.method": "POST",
    "trace_id": "abc123def456",
    "span_id": "789xyz012"
  },
  "body": "Payment processing failed: timeout after 5000ms"
}
```

Show how Loki 3.x maps each field (animate arrows connecting fields to their destinations):
- `service.name` → **Label** `{service_name="payment-service"}` — predictable, low cardinality → indexed
- `k8s.namespace.name` → **Label** `{namespace="production"}` — low cardinality → indexed
- `k8s.pod.name` → **Structured Metadata** `pod_name="payment-service-7d8f9c-xk2p9"` — high cardinality, per-pod → NOT indexed
- `http.status_code` → **Structured Metadata** `http_status_code="500"` — medium cardinality → NOT indexed
- `trace_id` → **Structured Metadata** `trace_id="abc123def456"` — high cardinality (unique per request) → NOT indexed
- `span_id` → **Structured Metadata** `span_id="789xyz012"` — very high cardinality → NOT indexed
- `body` → **Log Line** `"Payment processing failed: timeout after 5000ms"` → stored in chunk

"Loki's default OTLP attribute configuration maps well-known, low-cardinality resource attributes to labels and everything else to structured metadata. This is controlled by the `limits_config.otlp_config` per-tenant setting."

**Before vs After comparison:**
- Before (Loki 2.x with Loki Exporter): show the Loki Exporter converting OTel → Loki format, forcing engineers to decide: put trace_id in label (cardinality explosion) or lose it (can't query by trace ID). Both options are painful.
- After (Loki 3.x native): show direct OTLP endpoint → automatic smart mapping → no compromises.

Source: https://grafana.com/docs/loki/latest/send-data/otel/

#### Bloom Filters — Query Acceleration (Experimental)

**Part 1 — What is a Bloom Filter?**

Build a **hands-on Bloom filter interactive demo** (pure JavaScript, no D3 needed):
- Show a bit array of 32 bits, all initialized to 0
- Show a text input where user can type words to "add to the set"
- When user adds a word, show: hash function 1 → position X flips to 1; hash function 2 → position Y flips to 1; hash function 3 → position Z flips to 1
- Show multiple words being added, bits accumulating
- Then show a "Test membership" input: user types a word to check
- If the word was added: "Bits X, Y, Z are ALL 1 → this word MIGHT be in the set (true positive)"
- If the word was NOT added: "Bit W is 0 → this word is DEFINITELY NOT in the set (true negative)"
- Add a word that creates a false positive: "Bit X, Y, Z happen to already be 1 from other words → false positive! Bloom filters can lie about presence, but never about absence."

Key insight box: "A Bloom filter can give false positives (says 'maybe present' when actually absent) but NEVER false negatives (never says 'definitely absent' when it's actually present). This makes it safe to use for skipping chunks: if the filter says 'not present', we can skip the chunk with 100% certainty."

**Part 2 — How Loki Uses Bloom Filters**

Build an **animated chunk-skipping demo**:
- Show a grid of 100 chunk icons
- Query: `{app="nginx"} |= "OutOfMemoryError"`
- Without Bloom filters: all 100 chunks highlighted as "must fetch" → all 100 downloaded, decompressed, scanned
- With Bloom filters: Bloom Gateway consulted first → 82 chunks marked as "definitely absent" (grey, skipped) → 18 chunks remain → only 18 fetched → 15 have true matches + 3 false positives (fetched but no match found) = 15/100 correct matches found with 18 chunk fetches instead of 100

Show the speedup:
- Without: 100 chunks × 5MB avg = 500MB fetched, ~8 seconds
- With Bloom: 18 chunks × 5MB = 90MB fetched, ~1.4 seconds
- "Best case for Bloom filters: rare strings like error messages, UUIDs, trace IDs that appear in < 20% of chunks."

**Part 3 — Bloom Filter Architecture in Loki 3.x**

Show the new components (Loki 3.3+):
```
[Bloom Planner]
   → Decides which chunks need Bloom filters built or refreshed
   → Distributes build tasks to Bloom Builders

[Bloom Builder]
   → Fetches chunks from object storage
   → Builds Bloom filters for each series/chunk
   → Uploads bloom blocks to object storage
   → In Loki 3.3+: indexes STRUCTURED METADATA values (trace IDs, span IDs) 
     rather than free-text tokens

[Bloom Gateway]
   → Queriers ask: "Does chunk X contain value Y?"
   → Gateway looks up the pre-built Bloom block
   → Returns: "Definitely not" or "Maybe yes"
   → Querier skips the chunk if "Definitely not"
```

Note on the 3.0→3.3 evolution:
"In Loki 3.0, Bloom filters indexed free-text tokens from log lines. In Loki 3.3, the architecture changed to index structured metadata values instead — particularly trace IDs and span IDs from OTel logs. This is a better fit: structured metadata values (trace IDs, span IDs, request IDs) are exactly the kind of 'needle in a haystack' lookups that Bloom filters excel at. The Bloom Compactor from 3.0 was also replaced with the Bloom Planner + Bloom Builder split in 3.3, enabling more efficient distributed bloom construction."

Source: https://grafana.com/docs/loki/latest/operations/bloom-filters/

---

### `ch9-logql.html` — Chapter 9: LogQL — Loki's Query Language

**Learning goal:** The learner can write LogQL queries from scratch — from basic stream selectors to parser expressions to metric queries — and understands how each query type is executed.

This entire chapter is built around the **LogQL Interactive Playground** — a central interactive element with supporting explainer panels for each query feature.

#### Playground Architecture

**Layout (responsive):**
- Full-width query input bar at the top (text input + "Run" button)
- Pre-loaded log dataset: 200 synthetic log lines from 3 services (nginx, payment-api, worker), generated inline in JavaScript on page load
- Results panel: scrollable list of matching log lines with highlights
- Execution panel: "How this query ran" — shows steps taken (stream selection → filters → parsers → metric aggregation)

**Pre-loaded dataset generation:** Generate 200 log lines in JavaScript with variety:
```javascript
// Generate realistic synthetic logs at page load — no external fetch
const LOG_LINES = [/* 200 entries */];
// Services: nginx (HTTP access logs), payment-api (JSON logs), worker (logfmt logs)
// nginx format: {app="nginx", env="prod", region="us-east"} → "10.0.1.5 - - [15/Jan/2024:10:30:01 +0000] GET /api/users 200 45ms"
// payment-api format: {app="payment-api", env="prod"} → {"level":"error","msg":"payment timeout","traceID":"abc123","duration":5012}
// worker format: {app="worker", env="staging"} → ts=2024-01-15T10:30:00Z level=info msg="job completed" job_id=42 duration=128ms
```

#### Section A — Log Stream Selectors

Build a **visual label selector builder**:
- Show all unique label values as colored chips organized by label name
- User can click chips to build a selector:
  - Clicking `app=nginx` adds `{app="nginx"}` to the query
  - Clicking `env=prod` adds `, env="prod"` → `{app="nginx", env="prod"}`
  - Toggle button for each operator: `=` / `!=` / `=~` / `!~`
- Show the resulting stream selection updating in real-time in the results panel
- Cardinality indicator: "Selected streams: 2, Log lines in range: 87"

Explain each operator with an animated example:
- `=` exact match: `{app="nginx"}` → only logs from nginx
- `!=` not-equals: `{app!="worker"}` → all apps EXCEPT worker
- `=~` regex match: `{app=~"nginx|api"}` → logs from either nginx or api (show the regex matching animation)
- `!~` negative regex: `{env!~"staging|dev"}` → only production environments

Source: https://grafana.com/docs/loki/latest/query/log_queries/#log-stream-selector

#### Section B — Filter Expressions (the Pipeline)

Build the **funnel visualization**: as each filter stage is added, the results panel narrows and a counter shows remaining lines.

Show each filter type with a live example against the pre-loaded dataset:

`|=` contains string:
- `{app="nginx"} |= "500"` → show all nginx logs, then animate filtering: non-500 lines fade out, 500 lines stay highlighted
- Show: "Started with 87 lines → 12 matched"

`!=` does not contain:
- `{app="nginx"} != "200"` → filter out all 200 OK responses
- "87 lines → 61 matched (removed 200 responses)"

`|~` regex match:
- `{app="nginx"} |~ "5[0-9]{2}"` → all 5xx status codes
- Show the regex pattern highlighted in matching lines

`!~` regex not-match:
- `{app="nginx"} !~ "GET|HEAD"` → only POST/PUT/DELETE/etc.

**Pipeline chaining demo:**
Show the funnel building up step by step:
```
{app="nginx"}              → 87 lines (all nginx)
  | = "5"                  → 15 lines (any log containing "5")
  Wait — that's too broad. Let's be precise:
{app="nginx"} |~ "\" 5[0-9]{2} "  → 12 lines (5xx status codes)
  |= "500"                 → 8 lines (just 500s)
  != "healthcheck"         → 6 lines (exclude health checks)
```
Each step shows the funnel narrowing with a count.

Source: https://grafana.com/docs/loki/latest/query/log_queries/#line-filter-expression

#### Section C — Parser Expressions

**Concept:** Parsers extract key=value fields FROM the log line content at query time. Once extracted, these fields can be used in further filters.

Build an **animated log line dissection** for each parser type:

**`| json` parser:**
- Input log: `{"level":"error","msg":"payment timeout","traceID":"abc123","duration":5012}`
- Animate the JSON being parsed → extracted fields appear as colored chips above the log line
- `level="error"`, `msg="payment timeout"`, `traceID="abc123"`, `duration="5012"`
- Now the user can filter: `| duration > 5000` (show this working)

**`| logfmt` parser:**
- Input log: `ts=2024-01-15T10:30:00Z level=info msg="job completed" job_id=42 duration=128ms`
- Animate field extraction: `ts`, `level`, `msg`, `job_id`, `duration`
- Show: `{app="worker"} | logfmt | duration > 100ms` filtering the results

**`| pattern` parser:**
- Input log: `10.0.1.5 - - [15/Jan/2024:10:30:01 +0000] "GET /api/users" 200 45`
- Pattern: `<ip> - - [<_>] "<method> <path>" <status> <bytes>`
- Animate: pattern overlaid on log line, each `<field>` group highlighted and labeled
- Result fields: `ip`, `method`, `path`, `status`, `bytes`
- Filter: `| status = "404" | method = "POST"` — show this working

**Post-parse filter operators:**
- `| label = "value"` — exact match on extracted field
- `| label != "value"` — not equals
- `| label > 1000` — numeric greater than (works for numbers)
- `| label =~ "regex"` — regex on extracted field

Source: https://grafana.com/docs/loki/latest/query/log_queries/#parser-expression

#### Section D — Metric Queries

**Concept:** Metric queries transform log streams into numeric time series — just like Prometheus metrics. This turns logs into graphs.

Build a **query → chart pipeline visualizer**. For each metric query, show:
1. The LogQL query text
2. An animated "transformation" step (logs → numbers)
3. A Chart.js line/bar chart showing the resulting metric with dummy time series data

**`rate()`** — log lines per second over a time window:
- Query: `rate({app="nginx"}[5m])`
- Explanation: Count log lines in each 5-minute window, divide by 300 seconds
- Chart: Line chart showing request rate over time — realistic shape with daytime peaks
- Use case: "Alerting on sudden drops (service down) or spikes (traffic surge)"

**`count_over_time()`** — count of matching log lines:
- Query: `count_over_time({app="nginx"} |= "500" [1h])`
- Chart: Bar chart showing error count per hour
- Use case: "Error rate monitoring"

**`sum() by ()`** — aggregate across label dimensions:
- Query: `sum(rate({app="nginx"}[5m])) by (env)`
- Chart: Multi-line chart, one line per `env` value (prod, staging)
- Use case: "Comparing production vs staging traffic"

**`bytes_rate()`** — bytes ingested per second:
- Query: `bytes_rate({app="nginx"}[5m])`
- Chart: Area chart of log ingestion volume
- Use case: "Monitoring log volume for cost control"

**`histogram_quantile()` with `unwrap`** — extract numeric values from log fields:
- Query: `histogram_quantile(0.95, sum(rate({app="nginx"} | logfmt | unwrap duration [5m])) by (le))`
- Walk through step-by-step: `| logfmt` extracts `duration`, `| unwrap duration` turns it into a numeric stream, `histogram_quantile(0.95, ...)` computes p95
- Chart: p50 / p95 / p99 latency lines
- Use case: "SLO tracking — is 95th percentile latency under 200ms?"

Source: https://grafana.com/docs/loki/latest/query/metric_queries/

#### Lab — Interactive LogQL Playground

The lab uses the pre-loaded 200-line dataset already defined above.

**Features:**
- Free-text LogQL input (user can type any query)
- The playground supports a meaningful subset of LogQL evaluated in pure JavaScript:
  - Label selectors with `=`, `!=`, `=~`, `!~`
  - Line filters: `|=`, `!=`, `|~`, `!~`
  - Parsers: `| json`, `| logfmt` (evaluated against the pre-loaded log lines)
  - Label filters after parsing: `| field = "value"`, `| field != "value"`
  - Metric queries: `rate()`, `count_over_time()`, `sum() by ()` — computed against the pre-loaded data and rendered as Chart.js charts
- Non-supported features gracefully show: "This query uses [feature] which is not simulated in this playground. In real Loki, this would [explain what it does]."

**Preset query buttons** (click to load the query and run it):
- `{app="nginx"}` — "Show all nginx logs"
- `{app="nginx"} |= "500"` — "Show nginx 5xx errors"
- `{app="payment-api"} | json | level = "error"` — "Show payment API errors (JSON parsed)"
- `{app="worker"} | logfmt | duration > 100` — "Show slow worker jobs (logfmt parsed)"
- `rate({app="nginx"}[5m])` — "Nginx request rate graph"
- `count_over_time({app="nginx"} |= "500" [1h])` — "Error count per hour"

**Execution plan panel** (shown after each query run):
- "Streams matched: N" (label selection result)
- "Filters applied: [list of pipeline stages]"
- "Log lines scanned: N"
- "Log lines matched: N"
- "If this were real Loki: estimated chunks fetched = N (based on stream + time range)"

Add a "How did this query run?" expandable section after each execution that narrates the execution in plain English. Example: "Your query `{app='nginx'} |= '500'` first selected the nginx stream (matched 87 log lines from 1 stream). Then applied the line filter `|= '500'`, which scanned all 87 lines and kept the 12 that contain the string '500'. In real Loki, this would translate to: look up the `app=nginx` posting list in the TSDB index → fetch 2 chunks → decompress → scan."

---

### `ch10-deployment.html` — Chapter 10: Deployment Modes

**Learning goal:** The learner understands the three deployment modes Loki supports, what components run in each mode, and when to choose each one.

#### The Three Modes

Build a **progressive reveal diagram** — three columns, revealed left to right with a "next mode" button:

**Column 1 — Monolith (Single Binary)**
```
Everything in one process:
   loki -target=all
   (or -target=read,write,backend)

Components: ALL
Deployment: Single pod or binary
Scale: Vertical only
Good for: dev, testing, proof of concept, very small teams
Not for: production at scale (no individual component scaling)
```
Visualization: One large hexagon containing all the smaller component hexagons inside it. Simple, compact.
Config callout: `auth_enabled: false` is common here. One simple YAML file.

**Column 2 — Simple Scalable (Read/Write/Backend Split)**
```
Three target groups:
   loki -target=write    → Distributor + Ingester
   loki -target=read     → Query Frontend + Querier
   loki -target=backend  → Compactor + Index Gateway + Query Scheduler + Ruler

+  A gateway (nginx) to route:
   /loki/api/v1/push    → write targets
   /loki/api/v1/query*  → read targets
```
Visualization: Three grouped hexagon clusters (write/read/backend), each with independent scale-out arrows.
Scale insight: "Write path and read path scale independently. Heavy log ingestion? Scale up write. Heavy query load? Scale up read. Backend components are typically lightweight."
Helm chart: `loki-stack` with `singleBinary: false` or the standard `loki` chart with scalable preset.

Deprecation note: "Important: The Simple Scalable Deployment (SSD) mode is being deprecated as of Loki 3.6 (before Loki 4.0). New deployments should use the microservices mode for production or monolith for development. If you're currently on SSD, plan to migrate to microservices."

Source: https://grafana.com/docs/enterprise-logs/latest/release-notes/v3-6/ (SSD deprecation notice)

**Column 3 — Full Microservices**
```
Each component as its own independent deployment:
   loki -target=distributor
   loki -target=ingester
   loki -target=querier
   loki -target=query-frontend
   loki -target=query-scheduler
   loki -target=compactor
   loki -target=index-gateway
   loki -target=ruler
   (+ bloom components if experimental features enabled)
```
Visualization: All 8+ hexagons spread out with individual scale-out arrows per component. Service discovery lines connecting them.
Scale insight: "Fine-grained control. Scale ingesters separately from queriers. Tune memory limits per component exactly. Ideal for multi-TB/day scale."
Complexity warning: "More Kubernetes objects, more service discovery, more operational overhead. Only move here when Simple Scalable isn't enough."
Helm chart: `loki-distributed` chart.

Source: https://grafana.com/docs/loki/latest/get-started/deployment-modes/

#### K8s Resource Types per Component

Build a **component → K8s resource type reference card**:

| Component | Resource Type | Why |
|---|---|---|
| Distributor | Deployment | Stateless → auto-scale freely |
| Ingester | StatefulSet | Stateful (in-memory chunks) → stable pod identity needed |
| Querier | Deployment | Stateless → auto-scale freely |
| Query Frontend | Deployment | Stateless → auto-scale freely |
| Query Scheduler | Deployment | Stateless → auto-scale freely |
| Compactor | StatefulSet (single replica) | Needs persistent storage for work in progress |
| Index Gateway | StatefulSet (in ring mode) | Shard consistency needs stable identity |
| Ruler | StatefulSet | Needs stable identity for ring-based rule distribution |

Make this a visual table with the hexagon icon for each component, the Deployment/StatefulSet badge color-coded (Deployment = green, StatefulSet = orange).

#### Choosing Your Mode — Decision Flowchart

Build a **D3 decision tree / flowchart**:

```
Start: "What is your use case?"
│
├─ Dev / testing / personal → Monolith ✓
│
├─ Small production (< 50GB/day log volume) → Simple Scalable
│                                              (but plan migration to microservices — SSD being deprecated)
│
└─ Large production (> 50GB/day) OR need fine-grained scaling → Microservices ✓
```

Add a "Which mode am I in?" section with YAML snippets showing how to identify the mode from a config file (look for `-target` flag or Helm chart values).

---

## Global Requirements Across All Pages

### Shared Navigation (`nav.js` + inline nav HTML)

Every page has a top navigation bar with:
- Site logo/name: "Loki, Inside Out"
- Chapter list: Ch 1 through Ch 10 (abbreviated titles)
- Current chapter highlighted with orange underline
- Mobile: collapsible hamburger menu (pure CSS + minimal JS toggle)
- "← Previous" / "Next →" chapter arrows at both top and bottom of content

Chapter progress is tracked in `localStorage` — when a user visits a chapter page, mark it as visited. The nav shows visited chapters with a small dot indicator.

### Mobile-First Performance Rules (enforced on every page)

1. **Every D3 simulation and anime.js animation is paused when not in viewport.** Use `IntersectionObserver` on every animated element's container. Observer callback: start animation on entry, pause on exit.
2. **Every animation loop (`requestAnimationFrame`) checks `document.hidden` first.** If the tab is hidden, skip the frame.
3. **Maximum particle count for any particle system: 80 on mobile (`window.innerWidth < 768`), 200 on desktop.**
4. **All Chart.js charts use `animation: { duration: 0 }` on mobile** (no chart animation jank on low-end devices).
5. **No layout-triggering JavaScript on scroll.** Only `IntersectionObserver` (which doesn't trigger reflow) for scroll-based triggers.
6. **Flip cards use click instead of hover** — hover doesn't exist on touch screens. Cards toggle on tap/click.
7. **Touch-friendly tap targets: minimum 44×44px** for all interactive elements.
8. **Lazy-load CDN libraries per page.** Only load D3 on pages that use D3. Only load Prism.js on pages with code blocks. Etc.

### Accessibility (applied to all pages)

- All SVG diagrams have `role="img"` and `aria-label` with a text description of what the diagram shows
- All interactive controls have `aria-label` attributes
- Keyboard navigation: all labs and simulations reachable via Tab key
- `prefers-reduced-motion`: wrap all CSS transitions and JS animation starts in a `matchMedia('(prefers-reduced-motion: reduce)')` check. When true, show the final/static state of every diagram without animation.
- Color is NEVER the sole differentiator — every color-coded element also has a text label

### Code Quality Requirements

**JavaScript organization in every file:**
```javascript
// ============================================================
// CHAPTER N — [Chapter Title]
// ============================================================

// --- Section A: [Section name] ---
// Source: [source URL or file reference]
const SECTION_A = (() => {
  // self-contained
})();

// --- Section B: [Section name] ---
const SECTION_B = (() => {
  // self-contained
})();
```

**Magic number documentation:**
```javascript
const MAX_CHUNK_AGE_MS = 7200000; // 2 hours — default max_chunk_age
                                   // Source: grafana/loki/pkg/ingester/ingester.go
const REPLICATION_FACTOR = 3;     // default replication_factor
                                   // Source: https://grafana.com/docs/loki/latest/configure/
const CHUNK_TARGET_SIZE = 1572864; // 1.5MB — default chunk_target_size
                                   // Source: https://grafana.com/docs/loki/latest/configure/
```

**Source citations rule:** Any architectural behavior that is non-obvious (not common knowledge) must have a source reference in a code comment OR in a visible tooltip on the diagram element that explains it.

---

## Accuracy Verification Checklist

Before finalizing any section, verify these facts against official sources. These are values embedded in diagrams, simulations, and tooltips throughout the site:

1. **BoltDB Shipper sync interval** — ~1 minute. Verify: `grafana/loki/pkg/storage/stores/shipper/boltdb/`
2. **Default replication factor** — 3. Verify: Loki configuration reference.
3. **Default max_chunk_age** — 2h. Verify: Loki configuration reference.
4. **Default chunk_target_size** — 1572864 bytes (1.5MB). Verify: Loki configuration reference.
5. **TSDB index size reduction vs BoltDB** — ~75%. Source: Grafana blog, December 2022. https://grafana.com/blog/2022/12/01/grafana-loki-2.7-release/
6. **Loki 2.x max labels per series** — 30. Verify: upgrade docs.
7. **Loki 3.0 max labels per series** — 15. Verify: https://grafana.com/docs/loki/latest/setup/upgrade/#300
8. **BoltDB Shipper index period requirement** — must be 24h. Verify: https://grafana.com/docs/loki/latest/operations/storage/boltdb-shipper/
9. **Schema v13 requirement for structured metadata** — Loki 3.0 will refuse to start with v12 + structured metadata enabled by default. Verify: upgrade docs.
10. **Bloom Compactor removed in Loki 3.3** — replaced by Bloom Planner + Bloom Builder. Verify: https://grafana.com/docs/loki/latest/release-notes/v3-3/
11. **Simple Scalable Deployment deprecation** — announced for before Loki 4.0 in Helm chart CHANGELOG 6.52.0. Verify: https://grafana.com/docs/enterprise-logs/latest/release-notes/v3-6/
12. **TSDB dynamic query sharding mechanism** — Query Frontend reads chunk size + line count from TSDB index metadata (not from actual chunks). Verify: https://grafana.com/docs/loki/latest/operations/storage/tsdb/

---

## Final Output Checklist

The completed set of files must include:
- [ ] `index.html` — landing page with chapter map
- [ ] `styles.css` — shared design system
- [ ] `nav.js` — shared navigation behavior
- [ ] `ch1-what-is-loki.html` through `ch10-deployment.html` — 10 chapter pages
- [ ] At minimum 2 animated D3 diagrams per chapter (architecture diagrams)
- [ ] 2 fully interactive labs (Lab 1 in ch4, Lab 2 in ch7) with in-memory simulation
- [ ] 1 LogQL interactive playground (ch9) evaluating queries against a pre-loaded dataset
- [ ] Every page independently usable (opens directly without needing index.html first)
- [ ] Mobile-safe: no page causes jank or freezing on a mid-range mobile device
- [ ] All animations `IntersectionObserver`-gated — nothing runs outside viewport
- [ ] All source references embedded as code comments or visible tooltips
- [ ] No placeholder "TODO" content — every section fully built
- [ ] Works on file:// protocol (no server required)
- [ ] `prefers-reduced-motion` respected throughout

---

## Final Note to the AI

The learner opening this site knows nothing about Loki today. They need to finish knowing Loki deeply — not just at a "what is it" level, but at the level of understanding why architectural decisions were made, what trade-offs were accepted, and how the internals actually work. The progression is strict: each chapter builds on the last.

Do not condescend about the learner's starting level. Do not skip fundamentals in an attempt to get to "the interesting parts" faster. The fundamentals ARE the interesting parts for someone who learns visually.

The site exists to be revisited. A learner who finishes Chapter 10 should want to re-open Chapter 4 to re-watch the BoltDB animation with fresh eyes. Design every visualization to reward re-watching.

No migration guides. No checklists. No quizzes. Just deep, beautiful, accurate teaching.
