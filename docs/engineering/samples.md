# SPFx samples and showcase playbook

## Scope

Use this guide for samples with an explicit demo or publication brief. The common workflow applies
across artifact families. The detailed Copilot showcase blueprint came from the validated Zava
samples. Apply its tool catalogs, full-screen workspaces, workflows, chat actions and agent packaging
when the brief includes those capabilities. Use [the My Day profile](my-day.md) for this repository.

## Mandatory rules

- **G5 - Mock data first, source-shaped where useful.** All data flows through typed service
  interfaces with a mock implementation. Mirror Microsoft Graph only for entities Graph actually
  supplies. Use Planner/Project-shaped or canonical project-domain contracts for other sources ([source-shaped data](#rule-section-9)).
- **G6 - Offline and deterministic by default.** Do not initiate runtime data or profile-photo
  requests. A usable image URL already supplied by the Copilot/SharePoint host context may render;
  otherwise use bundled images.  Actions may update a session-local mock store and produce receipts,
  but never persist externally in the mock phase ([bundled media](#rule-section-10), [session state](#rule-section-12)).
- **G8 - Ship a committed `.sppkg`.** For mock-data samples, commit the built package so anyone can
  deploy without building ([package delivery](validation.md#rule-section-17-4)).
- **G10 - Keep `todo.md` current** with Markdown checkboxes and explicit in-progress/blocked labels ([the project tracker](#rule-section-2)).
- **G26 - Premium visual foundation before breadth.** “Premium” is an executable early gate, not a
  Phase 6 repaint. Before implementing sibling intent bodies, the representative inline/full-screen
  slice must visibly establish the approved brand through purposeful multi-stop gradients, clear type
  hierarchy, restrained elevation, polished navigation, domain-relevant imagery, real approved persona
  portraits wherever people are decision evidence, refined rows/controls, a high-fidelity signature
  visualization, and coherent light/dark/mobile states. Use the named reference’s actual source and
  screenshots to calibrate density and finish, but adapt its visual language to the new domain. Reject
  generic white panels, interchangeable KPI/card grids, default-looking controls, tiny decorative icons,
  initials-only people lists when portraits are available, and “AI dashboard” composition that could be
  relabeled for another product.
- **G28 - Generate publication evidence from current artifacts.** Set up demo-script placeholders,
  visual evidence and release-evidence automation before scale-out. For samples with tool routing,
  also establish canonical starter configuration and a generated routing/collision matrix. The final
  publication workflow validates the applicable package hashes, bundle/media counts, screenshots,
  routing matrix and README/demo links from current output.

## Workflow

1. Read the README objectives, approved designs and project tracker. Agree on the artifact catalog,
   supported hosts, mock versus live data, visual reference and publication scope.
2. Build one representative experience, validate it in its host and inspect saved screenshots before
   scaling. Use a typed service boundary and reuse appropriate shared UI and domain logic.
3. Expand in approved phases. Maintain the tracker and run the [applicable release gates](validation.md).
4. For a public sample, validate the documentation, media rights and packaged artifacts from a clean
   checkout. Run only the catalog, agent and gallery gates that apply to the deliverable.

<a name="rule-section-0"></a>

### 0. Copilot showcase blueprint

<a name="rule-section-0-0"></a>

#### 0.0. Next-sample fast path

Use this short path to start the next sample. The detailed sections below remain the acceptance
criteria; this sequence prevents rediscovery and avoids implementing breadth before the shared model
is proven.

1. **Write the brief bundle and visual-quality contract.** Provide README objectives, one or more UX designs, a current-target
  component portfolio, and a prompt-routing matrix. For a small sample these may be sections in
  `todo.md`; a complex multi-family sample may use separate component-plan and demo-prompt documents.
  Decide the short keynote, longer business demo, and technical/code walkthrough before polish so
  implementation evidence naturally supports all three. Name the visual reference, list the concrete
  patterns that establish its quality (hero composition, gradients, elevation, typography, people/media,
  data-visual treatment, navigation, motion, responsive behavior, and dark mode), and state how the new
  sample will adapt them without copying its domain composition or palette.
2. **Freeze identities and package metadata.** Approve final component/tool names, GUID ownership,
  routes, package IDs, and short plugin metadata before generation. API plugin v2.4
  `name_for_human` MUST be **20 characters or fewer**; use a short plugin-facing name when the full
  product/agent display name is longer. Also cap `description_for_human` at 100 characters and
  `description_for_model` at 2,048.
3. **Promote only high-value tools.** Keep a broader future intent inventory, but generate only the
  approved current-target intents. Supporting detail, history, and retrieval-only variants stay as
  internal full-screen routes until they earn independent conversational routing.
4. **Generate final identities with Yeoman.** Never copy, rename, or repurpose component scaffolds.
5. **Install once and automate immediately.** Pin the shared stack; add catalog, media, gallery,
  generated-plugin, and final package-output validators before scaling bodies. Generate/validate bundle
  membership from the catalog instead of maintaining component entries by hand. Confirm the clean
  baseline compiles.
6. **Prove the premium shared boundary and each applicable operation.** Build owner-document theming,
  current-user fallback, intent resolution, fresh-invocation versioning, and display-mode routing. In
  the same slice, render one representative inline and full-screen experience with final-quality
  navigation, hero, typography, purposeful gradients, elevation, real approved persona/media treatment,
  signature visualization, mobile reflow, and dark mode. Capture and inspect the pixels before building
  sibling bodies, then complete one representative slice per approved operation on that foundation.
7. **Scale from the catalog.** Reuse host/workflow/chart mechanics while keeping domain composition and
  evidence specific. Add focused tests and visual evidence with each family or workspace.
8. **Ship through one command.** Source/catalog/media/gallery audits -> clean production tests ->
  package-solution -> validate the generated plugin -> audit the actual `.sppkg` JavaScript/media/icon
  output and size thresholds. Run a clean-clone/offline rehearsal before public submission.

<a name="rule-section-0-1"></a>

#### 0.1. Supported scaffolding and automation

The user approves the solution identity, final component catalog, and intent ownership. The coding
agent MAY automate component creation after that approval, but every component structure MUST come
from the supported SharePoint Yeoman generator. Never create, copy, rename, or reshape a generated
component scaffold by hand.

**Product owner before implementation:**

1. **Approve the final catalog before generation.** The user decides how many Copilot Components the
  solution has and their final names. The user or coding agent may run the generator. Replace
  `<approved-target-version>` with the exact generator version before running the example:

  ```bash
  npm install -g yo '@microsoft/generator-sharepoint@<approved-target-version>'
  yo @microsoft/sharepoint      # choose "Copilot Component"; repeat / re-run to add more components
  npm install                    # if scaffolded with --skip-install
  ```

  If a preview is part of the approved target, resolve and record the actual version before installing it.
  Use the same exact generator version for all components in the solution.

  > [!IMPORTANT]
  > When adding a new inline Copilot Component to an existing solution, always create the clean,
  > final-named component with the supported Yeoman generator pattern (replace `NameOfTheComponent`
  > with the intended component name):
  >
  > ```bash
  > yo @microsoft/sharepoint --component-type copilotComponent --component-name NameOfTheComponent --framework react --skip-install
  > ```
  >
  > After generation, update the implementation to follow this playbook. Do not rename the component,
  > transfer another component's GUID, or manually create/copy its structure. If an untouched placeholder
  > has the wrong name, remove it through an explicit scaffold-cleanup step and generate a new component
  > with the final name; never turn it into a different component.

2. **Add the UX design(s)** to the repo (mockups/wireframes under `assets/`, e.g. `assets/*.png`) and
   **write the README objectives** - the summary, the experiences (how many inline / full-screen), the
  signature feature, and the data story. This README-as-brief is the **input** the agent builds from.
  Also approve the people/media plan and visual-quality reference. If no mockup is supplied, the user
  must explicitly approve a written visual contract containing composition, color/gradient direction,
  typography, elevation, persona placement, signature-visual treatment, responsive checkpoints, and
  examples from the named reference. “Follow the reference” without this extraction is not a design.
3. **Make these rules discoverable.** Add a root `AGENTS.md` with instructions to read the
   applicable guides in `docs/engineering/`. Keep the project brief and decisions in `todo.md`.
4. **Approve `todo.md` before implementation.** Dependency installation, mock-data work, and React work
  then follow the order in the approved project plan.

**Agent (this file):**

1. **Follow the approved phase order.** Install the baseline packages ([React showcase dependencies](#rule-section-0-3)) before the first React
  implementation. They do not need to precede pure mock-data modeling.
2. **Read the README objectives + the UX design.** Identify how many independently routed inline
  intents are approved and how they continue into full-screen routes. Mirror the final catalog in
  `todo.md`, not any temporary placeholder scaffold. When a reference is named, inspect its actual
  screenshots, primary React/style implementation, media catalog, provenance, visual harness, and
  package report. Record the adapted visual primitives and deliberate differences in `todo.md`.
3. **Generate `todo.md` first** (see [the project tracker](#rule-section-2)) from the README + UX. This becomes the user's primary task
   tracker - they review and steer from it. Do **not** start coding until the phased `todo.md` exists.
4. **Implement phase by phase** (see [sample phase order](#rule-section-3)), updating `todo.md` as you go ([tracker maintenance](#rule-section-2-3)).
5. **Generate approved components when their phase starts** with the Yeoman command above. Verify
  unique GUIDs, bundles, resources, and registrations before implementing them.
6. **Never deviate** from the Golden Rules ([shared SPFx rules](spfx.md#rule-section-1)) without explicit user approval; never rename a
  generated component or imitate a scaffold through file operations.

<a name="rule-section-0-2"></a>

#### 0.2. Automation protocol for a Copilot showcase

Apply this sequence to the approved Copilot showcase scope. Replace `<count>`, `<name>`, routes and
intent names with the sample values. Catalog-wide, workflow, media and publication gates apply when
those capabilities are part of the brief. The Zava reference implementations informed this blueprint.

1. **Freeze the brief and catalog.** Read the README/design assets, approve final component names,
   operation ownership, inline/full-screen routes, personas, data story, signature visuals, package
   identity, and plugin-facing metadata limits (`name_for_human` <= 20). Write `todo.md`; do not code
   before approval. An intent earns a current-target component when it satisfies at least two of:
   frequent/time-sensitive decision value, meaningful prompt-driven variation, useful interaction or
   review, a distinctive visualization, and a natural full-screen continuation. Keep other candidates
   documented as future tools or internal routes rather than generating them speculatively.
  Before approving full-screen scope, write one **workspace purpose matrix** with a row per workspace:
  primary persona, benchmark workflow from relevant competitor/category offerings, decision question,
  unique default queue/visual/evidence/operation, data grain, entry intent, and explicit “must not become”
  boundary. A workspace name or different nav icon is not an information architecture.
2. **Generate final identities through Yeoman.** Generate every approved Copilot Component with its
   immutable final name. Never copy, rename, or repurpose a generated folder/GUID.
3. **Create catalog automation immediately.** Add one declarative intent catalog plus scripts that
   configure and validate manifests, adapters, schemas, bundles, localized resources, registrations,
   and tool descriptions. The validator MUST fail on duplicate GUID/tool/description, wrong counts,
  placeholder descriptions/properties, missing registrations, missing generated files, duplicate bundle
  membership, or a manifest absent from the approved bundle strategy. Every description MUST include a
  positive `Use when` trigger and a nearest-sibling `Do not use` boundary; generate collision tests for
  prompts that could plausibly route to either sibling.
4. **Install and pin the shared stack once.** React 18, Fluent v9, Griffel, focused D3 modules/types,
   Jest, and only approved optional libraries. Run a clean compile before feature implementation.
5. **Build and visually approve the premium shared host before 30 bodies.** Implement current-user
  resolution, `ownerDocument` Griffel rendering, theme provider, consistent top-right full-screen
  action, operation dispatcher, intent metadata, and fresh-properties/passive-rerender behavior. The
  first host slice MUST also contain the final navigation treatment, strong hero hierarchy, intentional
  gradient/elevation system, approved persona photography or domain imagery, polished repeated rows,
  one signature data visualization, and responsive/dark variants. Capture one inline, desktop full-
  screen, narrow full-screen, and dark screenshot; inspect the actual pixels against the named reference.
  Do not scale the catalog while this slice still looks like a generic component-library/Tailwind card
  layout, uses initials where approved portraits exist, or relies on a thin brand line as its main visual
  identity. Test this boundary first.
6. **Model one coherent offline domain.** Add source-appropriate typed records, deterministic clock,
   service interface/mock implementation, calculations, scenarios, relationships, and bundled media.
   Add referential-integrity and calculation tests before visual scale-out.
7. **Classify every intent by operation.** Information/status, Review/decision, or Request/submit.
   Implement one complete vertical slice of each approved operation before scaling siblings.
8. **Give every intent a purpose-designed body.** Shared framing/workflow mechanics are allowed;
  shared generic evidence/review bodies are not. Every root/stage gets a unique `data-layout` identity.
  Inline answers one conversational question with one dominant visual/list/form. Split independent
  chart questions into separately generated components; reserve coordinated multi-chart dashboards for
  full screen.
9. **Audit every visible control.** A retained filter/toggle/select/button MUST change records,
   grouping, chart marks, calculations, selected evidence, or workflow stage. Remove unsupported
   decorative affordances. Do not ship controls that only change a caption.
10. **Make forms and decisions explicit.** Prompt values prefill only. Use Draft -> Validate -> Review
  -> Confirm -> Receipt -> Reset/queue, with operation-specific review content, visible validation,
  semantic status colors, and session-only language.
11. **Use charts as data products.** When visualization is an approved objective, install and use the
  focused D3/Vega modules in the first representative slice; installed-but-unused chart packages and
  hand-authored fixed paths do not satisfy the objective. Use D3/Vega for scaled geometry, labels,
  legends, accessible summaries, and dynamic redraws. Selector changes MUST supply materially different
  datasets, paths, coordinates, or hierarchy, not merely rename or normalize the same chart. For maps,
  use a real offline projection and bundled geography/topology when geographic position matters; a
  decorative coordinate plot is not a map.
12. **Add focused test matrices while implementing.** Assert catalog/layout uniqueness, all information
  defaults, retained control effects, selected detail, no-match/error fallback, all review safeguards,
  and every form's prefill/validation/Edit/review/confirm/receipt/reset lifecycle. Assert every tool
  publishes one activation snapshot plus updated snapshots for material visible-state changes.
13. **Create a local visual harness before Workbench review.** It MUST render every intent, width, and
  theme without a tenant. Automate screenshots plus runtime, overflow, image, control-label, chart,
  keyboard-focus, reduced-motion, and 200% browser-zoom checks. Save a machine-readable evidence file.
  Automated metrics are necessary but not sufficient: a human or multimodal reviewer MUST inspect the
  representative pixels for hierarchy, image cropping, gradient/contrast quality, density, alignment,
  clipping hidden by `overflow`, generic/repetitive composition, and keynote readability before scale-out.
14. **Run tenant-host smoke separately.** If `{tenantDomain}` or authentication is unavailable, record
  the exact external prerequisite in `todo.md`; never mark CSP, iframe focus, or screen-reader host
  behavior complete from the local harness.
15. **Package only after all executable gates pass.** Run catalog/media/gallery audits, clean tests with
  zero warnings, production build, Teams/Copilot package generation, `.sppkg` generation,
  generated-plugin validation, final package-output/size audit, diagnostics, and `git diff --check`.
  Stop temporary servers and update `todo.md` immediately.
16. **Educate users when the tool catalog is large.** If the agent has more than 10 purpose-designed
  inline tools, add the catalog-driven Agent Capability Explorer pattern ([Capability Explorer](copilot-ux.md#rule-section-6-4)) and reserve the final
  conversation starter for “What can this agent do?”. Do not expect three generic starters to explain
  a complex business agent.

**Required reusable automation assets:**

```text
scripts/configure-intent-components.mjs   # catalog -> adapters/schemas/manifests/registrations
scripts/validate-intent-components.mjs    # fail-fast identity/schema/registration audit
scripts/validate-react-baseline.mjs       # target profile/root lifecycle/dependency/import audit
scripts/validate-generated-ai-plugin.mjs  # shipped ZIP -> plugin v2.4/dynamic MCP/length audit
scripts/validate-package-output.mjs        # .sppkg -> JS/media/icon/stale-output/size audit
scripts/validate-gallery-assets.mjs        # sample.json -> metadata/PNG/order/URL coverage audit
scripts/validate-media-provenance.mjs      # source/runtime media -> rights/hash/catalog audit
scripts/validate-publication-assets.mjs    # demos/routing/README/chart stack -> publication audit
scripts/generate-embedded-faces.mjs       # deterministic bundled-media generator/check
scripts/generate-routing-matrix.mjs       # canonical starters/manifests -> routing/collision matrix
scripts/generate-release-evidence.mjs      # final package/agent/media/visual hashes -> release JSON
scripts/serve-ux-review.mjs               # tenant-free visual harness builder/server
scripts/capture-gallery-assets.mjs         # recommended harness -> catalog-named publication PNGs
ux-review/                                # all-intent host, widths, themes, evidence controls
ux-review/evidence/screenshots/           # one approved image per intent
ux-review/evidence/<phase>-matrix.json     # machine-readable quality evidence
assets/sample.json                         # unified gallery metadata; references real assets only
```

Recommended scripts for future samples:

```json
{
  "check:intents": "node scripts/validate-intent-components.mjs",
  "check:react": "node scripts/validate-react-baseline.mjs",
  "check:media": "node scripts/validate-media-provenance.mjs",
  "check:publication": "node scripts/validate-publication-assets.mjs",
  "check:routing-matrix": "node scripts/generate-routing-matrix.mjs --check",
  "check:gallery": "node scripts/validate-gallery-assets.mjs",
  "check:generated-plugin": "node scripts/validate-generated-ai-plugin.mjs",
  "check:mock-media": "node scripts/generate-embedded-faces.mjs --check",
  "check:package-output": "node scripts/validate-package-output.mjs",
  "start:ux-review": "node scripts/serve-ux-review.mjs",
  "generate:release-evidence": "node scripts/generate-release-evidence.mjs",
  "check:release-evidence": "node scripts/generate-release-evidence.mjs --check",
  "validate": "npm run check:intents && npm run check:react && npm run check:routing-matrix && npm run check:media && npm run check:mock-media && npm run check:gallery && npm run check:publication && heft test --clean",
  "build": "npm run validate && heft test --clean --production && heft package-solution --production && npm run check:generated-plugin && npm run check:package-output && npm run generate:release-evidence && npm run check:release-evidence"
}
```

<a name="rule-section-0-3"></a>

#### 0.3. Dependencies for React Copilot showcases

Read the target's exact dependencies and lockfile. Compare them to a clean scaffold of the same
release and host mix. Keep release-coupled SPFx packages aligned. For SPFx 1.24 the application
React/ReactDOM baseline is 18.3.1. Install compatible Fluent UI v9 and Griffel before the owning
React implementation. Use the project's versions rather than copying a reference sample's pins.

Keep `react`, `react-dom`, `@types/react`, and `@types/react-dom` single-versioned across the dependency
graph **owned by the application**. SPFx intentionally contains an isolated React 17/ReactDOM 17 copy
under `@microsoft/sp-loader`; mixed-host solutions can also have generator-owned isolated copies under
`@microsoft/sp-property-pane` and `@microsoft/sp-webpart-base`, as audited by Zava One. Preserve these
framework dependencies and do not override them to
React 18. Fail on additional or unexpected application copies, mixed application majors, invalid peers,
or a root that differs from the target React pin. Pin direct packages exactly, use `overrides` / `resolutions` only for
compatible application type packages, and keep `npm ls` free of dependency problems. Do not upgrade
React independently of the target SPFx generator baseline. New samples use the React Copilot Component
generator template. Remove the legacy `@fluentui/react` v8 package after confirming there are no v8
imports; do not ship Fluent v8 and v9 together solely because an older scaffold added it.

`validate-react-baseline.mjs` MUST inspect `package.json`, the lockfile, and source imports. It verifies
the target-profile pins, allows only the audited generator-owned SPFx React 17 paths for that host mix,
rejects legacy `react-dom` render APIs and React 19-only APIs, requires one persistent `createRoot` per
Copilot Component entrypoint, and rejects a direct Fluent v8 dependency or imports. Run `npm ci` plus
the validator in the clean-clone rehearsal; do not validate only a developer's existing `node_modules`.

Visualization is a core requirement for this sample. During the approved visualization spike, add
and pin only the D3 modules required by the selected charts, plus their type packages. Prefer focused
modules over the full `d3` bundle. Add Vega/Vega-Lite only where a declarative grammar provides a
clearer or smaller implementation than D3. Validate CSP, teardown, keyboard behavior, and bundle output
immediately after installation.

<a name="rule-section-0-4"></a>

#### 0.4. Example human kickoff prompt (design pic + high-level README)

Once the solution is scaffolded and the objectives + design are in the repo, kick the agent off with a
prompt like the one below. **Attach the design image(s) in the chat** (multimodal) and/or reference them
by path so the agent can read the intended layout. Keep the prompt short - the README and the design are
the real brief; this prompt just points the agent at them and sets the sequence.

```text
Read AGENTS.md and the applicable guides for this sample.

Context:
- The SPFx solution exists and the final component catalog is approved in todo.md.
- Generate each component with its final name through the supported Yeoman command when its phase starts.
- The high-level objectives are in README.md.
- The UX design is attached (and saved at assets/<design-inline>.png / assets/<design-fullscreen>.png).
- The named visual-quality reference is samples/<reference>; inspect its screenshots, owning React/styles,
  media catalog/provenance, responsive behavior, dark mode, visual harness, and package report.

Please:
1. Read the README objectives and the attached design, then generate todo.md with Markdown checkboxes
  for me to review. Record the concrete reference patterns to adapt: hero, gradients, elevation,
  typography, people/media, visualization, navigation, responsive behavior, and dark mode. Do NOT start
  coding until I approve the plan and visual-quality contract.
2. After approval, follow its phase order. Add React 18, Fluent v9, and Griffel before React work and
  confirm the build (`heft test --clean`). Pure mock-data modeling may happen first.
3. Before scaling components, stage approved persona/domain media with provenance and build one premium
  representative inline/full-screen slice. Capture inline, desktop, narrow, and dark screenshots and
  inspect the actual pixels against the reference. Do not proceed while it still resembles a generic
  card/KPI dashboard, uses initials where portraits exist, or lacks purposeful gradient/elevation depth.
4. After the representative slice passes, implement phase by phase against mock data - fully offline,
  source-appropriate data, Fluent v9, the signature "wow" feature, and the polish defined in the rules.
```

**Why this works:** it anchors the agent to these rules, makes the approved `todo.md` catalog the naming
authority, hands over the design and README as the experience brief, and enforces plan approval before
phased implementation. If only planning is requested, stop before dependency or source changes.

> Tip: for a **single** iteration on one screen you can be more direct - e.g. "Build the full-screen view
> from this design pic, using mock data per the sample guide linked from `AGENTS.md`." But for a full sample, prefer
> the plan-first flow above so `todo.md` stays the shared tracker.

<a name="rule-section-2"></a>

### 2. Step 1 - Generate `todo.md` (the tracking mechanism)

<a name="rule-section-2-1"></a>

#### 2.1. What `todo.md` is

The **single source of truth** for the build, mapped to the README commitments. The user evaluates
scope and progress from it. Generate it **before** coding, from the provided UX design.

<a name="rule-section-2-2"></a>

#### 2.2. Required structure

- **Title + intro** linking to `README.md`.
- **Status legend:** use `- [ ]` for open work and `- [x]` for validated work. Add bold `IN PROGRESS`
  or `BLOCKED: <reason>` text to an open item when needed.
- **Progress (latest)** blockquote - a living 1-paragraph summary; keep it updated.
- **Approach & sequencing** - the phase order ([sample phase order](#rule-section-3)).
- **One `## Phase N` section per phase**, each broken into `###` subsections with Markdown checkbox
  items using `- [ ]` and `- [x]`.
- **Deferred - Dynamic data / API integration** section (live Graph/PnPjs/tool schema/provisioning).
- **Docs & cleanup** section.
- **Reusable playbook** pointer back to this rules file.
- **Open decisions** list.

<a name="rule-section-2-3"></a>

#### 2.3. Maintenance rules

- Mark items `[x]` immediately after focused validation. Mark active work by adding **IN PROGRESS** to
  the open item; keep at most one active implementation slice unless parallel work is explicit.
- When a decision changes an earlier item, **strike-through and annotate** rather than deleting
  history (e.g. `~~inert~~ **now live (Phase 5)**`).
- Keep the **Progress (latest)** blockquote accurate; refresh it at the end of each phase.
- Do **not** create separate competing Markdown status files - track progress in `todo.md`.
- After completing a later redesign/scale-out phase, reconcile older phase wording. Change stale
  “generate/implement” items to checked “inline complete” items and leave only the genuinely remaining
  full-screen, integration, accessibility, or documentation work open. Do not let historical planning
  bullets contradict current implementation.
- Test/warning/artifact counts in `todo.md` come from the latest saved command output, never memory.
  Update the top Progress block and every duplicated phase count in the same change.
- Split partially proven tasks. Example: check local light/dark/reduced-motion/200%-zoom validation and
  leave tenant high-contrast/screen-reader validation as a separate open item.
- External prerequisites get one precise open checkbox naming the missing value/authentication and the
  checks it blocks. Do not leave broad “finish Phase” tasks open when all local executable work passed.
- Reusable definitions of done are prose rubrics, not unchecked aggregate project tasks. Keep checkbox
  counts meaningful by recording only concrete implementation, validation, publication, or external
  prerequisite work.
- Evidence files supplement `todo.md`; they do not replace it. Store machine-readable matrices and
  screenshots under the sample's review/evidence folder and link/name them in the relevant checkbox.

<a name="rule-section-3"></a>

### 3. Phasing and gates

Build UX-first against mock data and defer live API work. `todo.md` owns the actual phase sequence.
The reusable order below is guidance, not a numbering contract, and package installation may occur
before or after pure mock-data modeling as long as it precedes the code that imports those packages:

0. **Phase 0 - Scope, visual contract & brief.** User approves final names, UX, component catalog,
  named quality reference, adapted visual primitives, people/media plan, and representative inline/full-
  screen composition. User or agent generates components only at the approved phase using Yeoman.
1. **Phase 1 - Mock data structure.** Source-shaped mock modules + view models + mapper + relative-time
   resolution + `MockDataService`. ([source-shaped data](#rule-section-9))
2. **Phase 2 - Premium visual foundation, then inline experiences.** First approve one representative
  inline/full-screen slice with final navigation, hero, gradients, elevation, people/media, signature
  visualization, responsive behavior, and dark mode; only then scale React bodies. ([component views](copilot-ux.md#rule-section-6)–[theming](ui.md#rule-section-8), [motion](ui.md#rule-section-13)–[accessibility](ui.md#rule-section-15))
3. **Capability education gate (required for 11+ inline tools).** Catalog-driven inline explorer,
  final conversation starter, safe prompt action, isolated full-screen preview gallery, and evidence ([Capability Explorer](copilot-ux.md#rule-section-6-4)).
4. **Phase 3 - Full-screen experience.** Approved navigation topology + useful default workspace
  dashboards + exact intent continuation + isolated scenario workspaces where appropriate + the
  **signature hero feature**. ([full-screen topology](copilot-ux.md#rule-section-4-1), [component views](copilot-ux.md#rule-section-6), [signature experiences](#rule-section-11), [responsiveness](ui.md#rule-section-14))
5. **Phase 4 - Shared UI building blocks & theming.** Extract/reuse controls across views; confirm
   theming. Inline drill-downs SHOULD reuse full-screen controls where sensible.
6. **Phase 5 - Configuration impact (optional but high-value).** Session-persisted settings that
   actually reshape the UX. ([session state](#rule-section-12))
7. **Phase 6 - Showcase polish.** Motion/first impression; make the hero feature the "wow" moment;
  narrative coherence of the mock; visual finish; demo enablement (short keynote, longer business
  journey, technical/code walkthrough); demo reliability. ([signature experiences](#rule-section-11)–[accessibility](ui.md#rule-section-15))
8. **Deferred - Dynamic data / API integration.** Live service implementations for Graph, SharePoint,
   Planner, Project, Fabric, finance, or governance sources; real signature-feature backend; tool-input
  rework; provisioning. See [SPFx engineering](spfx.md) and [Copilot data access](copilot-ux.md#mandatory-rules).
9. **Docs & cleanup.** README from PnP template, `assets/sample.json`, real screenshots, commit
   `.sppkg`. ([package efficiency](validation.md#rule-section-18))

**Definition of done per phase:** focused behavior checks pass, required visual/evidence checks are
saved, `heft test --clean` passes with **zero lint warnings/errors**, external prerequisites are
isolated explicitly, and relevant `todo.md` items are reconciled immediately after validation.

<a name="rule-section-9"></a>

### 9. Data (source-shaped mock to canonical view models)

<a name="rule-section-9-1"></a>

#### 9.1. Modules & shapes

- `mockData/*.ts` - one typed array per logical source. Use Graph shapes for users, groups, calendars,
  and other Graph-backed entities; use Planner/Project shapes where those APIs own the data; use
  explicit canonical contracts for portfolio, finance, AI usage, governance, and approval records.
  Bundled TypeScript is imported directly with no runtime fetch. Add a `mockData/index.ts` barrel.
- `models/sources/` contains source-specific raw types. `models/seeds.ts` contains relative-time seeds.
  `models/<name>.ts` contains lean canonical view models consumed by the UI.
- `services/mappers.ts` contains pure source-to-view-model projections reused by later live services.
- `services/I<Name>DataService.ts` + `Mock<Name>DataService.ts` - the interface + mock impl that
  imports the mock arrays, calls `resolveMockData(now)`, runs the mapper, returns a single view-model
  aggregate.

<a name="rule-section-9-2"></a>

#### 9.2. Personas & the real signed-in user

- Use the **standard Microsoft 365 demo personas** (Megan Bowen, Diego Siciliani, Lee Gu, ...) for all
  senders/authors/organizers - consistent Contoso names/emails via a shared `mockData/people.ts`.
- **People are visual evidence, not text decoration.** When identity, ownership, influence, review,
  contribution, or handoff matters, show the approved portrait in the relevant header/profile, person
  row, relationship graph, evidence source, queue, milestone, or owner control. Do not reduce a people-
  centered experience to colored dots and names, and do not reuse one portrait for different people.
- Approve and stage persona media before the representative React slice. Every visible named person maps
  to one typed media key, source copy, intended use, hash, rights status, and initials fallback. If public
  redistribution rights are pending, state that in provenance and README and fail the media validator if
  the disclosure disappears. Never silently substitute an unrelated person photo for a missing persona.
- Resolve the signed-in user's name synchronously from page context. If host context already provides
  a usable `https:`, `data:`, or `blob:` photo URL, render it without issuing another request. Do not
  construct `userphoto.aspx` or call Graph for a photo. If no usable host photo exists, use the bundled
  current-user persona image, then Fluent Avatar initials as the final fallback.

<a name="rule-section-9-3"></a>

#### 9.3. Time resolution - always "today", forward-biased

- Author entities with **relative offsets from `now`** (e.g. `startOffsetMin`, `dueOffsetMin`,
  `receivedOffsetMin`), never absolute dates.
- `services/resolveMockData(now = new Date())` computes source-appropriate absolute dates while keeping
  stable IDs and relationships intact.
- Bias: meetings ahead of now; some past to prove "next" filtering; mail/news in the recent past so
  "1h ago" reads naturally. Resolve seeds against a clock memoized for the current fresh properties
  version. Passive rerenders reuse it; a fresh invocation may capture a new clock.
- **Never** hard-code a clock time in copy (e.g. "before the 2:30 sync") - it drifts.

<a name="rule-section-9-4"></a>

#### 9.4. Narrative coherence (storytelling)

- Curate meetings + tasks + mail + news into **one connected story** so any AI/summary feature reads as
  insightful, not random (My Day themes the day around shipping the app: design-review meeting ↔
  related task ↔ flagged mail ↔ news post).

<a name="rule-section-9-5"></a>

#### 9.5. Mock-data and media automation

- Build mock records as a connected domain, not independent component fixtures. A blocker should affect
  its task, milestone, approval, capacity, risk, and forecast records consistently.
- Give grouped/list experiences enough variance to prove their controls. Include multiple people,
  projects, statuses, due bands, values, and edge cases; avoid one record per group or labels that merely
  restate the grouping choice.
- Add referential-integrity tests: every person/project/objective/work item/milestone/risk/allocation/
  usage/request/approval/route/media key resolves; relationships and IDs are stable and deterministic.
- Store source portraits under `assets/faces/` and generate one typed media catalog. Prefer package-
  hosted asset URLs for substantial media; a generated base64 catalog is acceptable only when the
  production build emits it once in a measured shared bundle. Add a `--check` mode that fails if source
  count, generated count, keys, or output drift. Never edit generated media catalogs manually.
- Validate both source and runtime copies before compile: expected count, byte/hash identity, unique
  person-to-key mapping, catalog coverage, intended use, and redistribution status. Visual capture MUST
  fail when any portrait is broken, zero-sized, incorrectly cropped, or absent where the approved design
  calls for a person.
- Use a session-local action overlay for confirmed mock actions. Seed data remains immutable; Reset
  removes overlays and restores the deterministic baseline.
- Current dates derive from one supplied clock per fresh invocation. Do not hard-code stale “today”
  values in copy or let passive host rerenders advance the clock.

<a name="rule-section-10"></a>

### 10. Imagery and host-provided media

- **Media readiness precedes visual implementation.** Do not build a people-heavy experience with
  initials/placeholders and plan to “add photos during polish.” Acquire or generate approved media,
  create provenance, wire the typed catalog, and prove one rendered portrait/fallback before composing
  the first representative screen. This avoids designing spacing and hierarchy around fake content.
- **One source, one catalog, one emitted payload.** Keep authored images in shared `assets/` folders and
  expose typed keys from one shared media catalog. Components reference keys/URLs; they never own copied
  binaries or per-component image registries.
- **Prefer package-hosted static files for substantial shared media.** Emit each optimized photo or
  thumbnail once with `ClientSideAssets` and resolve its package URL through the shared catalog. Hashed
  package assets remain offline/tenant-hosted and can use normal browser caching across component loads.
- **Base64 is measured fallback, not a blanket prohibition.** Tiny assets may be inlined. A shared
  persona catalog may also be base64 when one production bundle emits it exactly once and measurement
  shows the resulting package is acceptable. Never repeat encoded photo catalogs across independent
  bundles; base64 adds about 33% before compression and prevents independent browser caching.
- **Host media exception.** A usable `https:`, `data:`, or `blob:` photo URL already supplied by host
  context may render without an app-initiated request. Always retain a package-hosted persona or Fluent
  Avatar initials fallback. Never construct profile-photo endpoints or fetch runtime CDN/stock media.
- **Authoring workflow.** Download royalty-free media once, optimize dimensions/quality for its rendered
  size, record source/license beside it, and generate/check the catalog deterministically. Missing images
  use initials or a gradient/icon fallback; keys remain valid identifiers.
- **Portrait treatment is part of composition.** Define small/list, profile/header, hero, stacked-team,
  and visualization-node sizes with stable dimensions, `object-fit: cover`, deliberate crop/focal point,
  accessible alt text, border/elevation treatment, and dark/forced-color behavior. A tiny avatar added to
  one header does not satisfy a people-centered design; identity must remain legible at the decision point.
- **Cache data, not invocation state.** Immutable seed records, parsed media catalogs, and expensive pure
  lookup/calculation results may live in module-level caches shared by the bundle. Key scenario/date-
  dependent results explicitly. Do not cache mutable drafts, selected evidence, host context, current
  user, or properties-version state across component instances.
- The release audit ([release size checks](validation.md#rule-section-18-4)) verifies one emitted copy/hash per substantial image and zero repeated full
  base64 catalogs across JavaScript entries.

<a name="rule-section-11"></a>

### 11. Signature decision experiences

- Build the signature experiences named in `todo.md` deterministically from coherent mock data. The
  validated Zava references included Project comparison, AI spend control tower, and resource what-if
  approval; each new sample chooses domain-specific signatures in its approved brief rather than
  inheriting those examples.
- Prefer immediate, explainable insight over generic AI theater. Use a thinking/shimmer/streaming state
  only when the user explicitly initiates a generation step and the delay helps explain that action.
  Do not add fake waiting to charts, filters, comparisons, forms, or approvals.
- Every signature experience connects one decisive visual, the relevant people, the surprising change
  or constraint, supporting evidence, and an obvious next action within ten seconds.
- **Reduced-motion:** detect `matchMedia('(prefers-reduced-motion: reduce)')` and reveal everything at
  once, no streaming/animation.
- A later live implementation replaces only services/calculators and returns the same view-model shape.

<a name="rule-section-12"></a>

### 12. Configuration impact - session-persisted settings (optional)

- A settings drawer whose values persist to **`sessionStorage`** (intentionally session-scoped for the
  demo; call out "stored in this session only, not saved permanently").
- Provide a `utils/settings.ts` with a typed settings interface, `load`/`save` (guarded for sandboxed
  hosts), and a `use<Name>Settings()` hook that reads once and writes on change.
- Make settings **actually reshape the UX**: e.g. a live unit toggle updates a card immediately; a
  **visible-panels** set drives a **dynamic, re-flowing layout** (drop empty columns; keep at least one
  panel visible).

<a name="rule-section-12-1"></a>

#### 12.1. Session-local actions, scenarios, and receipts

- Forms and decisions use Draft -> Validate -> Review -> Confirm -> Receipt. Prompt values prefill a
  draft but never submit, approve, reject, assign, or mutate automatically.
- Validation belongs to visible intent-specific fields, not unrelated hidden defaults. Announce why a
  review/confirm action is disabled with `role="alert"` or described helper text. Do not hide minimum
  rationale/length requirements behind a disabled button.
- All editable controls are controlled by the same draft object consumed by review and receipt.
  Changing project, category, model, environment, date, sponsor, objective, classification, or status
  must visibly change the matching review. Derived values are labeled as calculations.
- Edit returns from review without losing the draft. Create another/Reset restores the initial
  prompt-backed draft, not the just-submitted values.
- Decision status uses consistent semantics through draft, receipt, and queue: pending amber, approved
  green, returned/rejected red. Return/Reject require a visible rationale rule and cannot silently fail.
- Persist confirmed mock actions in a typed session-local store guarded for sandboxed hosts. Apply
  immutable overlays to the seeded baseline so actions and receipts can appear across related inline
  and full-screen routes during the same session.
- Keep in-memory state authoritative and use `sessionStorage` as best-effort persistence; sandbox denial
  MUST NOT break the workflow. Expose immutable reads, append-only record commands, subscriptions for
  cross-route synchronization, and Reset. Test storage reload, denied-storage fallback, subscriptions,
  remount restoration, and UI reset.
- React consumers of a shared session store use `useSyncExternalStore` with stable `subscribe`,
  `getSnapshot`, and server/fallback snapshot functions. Do not mirror an external store through an
  ad hoc effect plus `setState`; snapshots must be immutable/referentially stable until data changes.
- Persist only confirmed actions. Prompt defaults, in-progress drafts, selected evidence, host context,
  and transient workflow stage remain component-instance state unless a product requirement explicitly
  defines resumable drafts and their privacy/lifecycle contract.
- Receipts include stable sample ID, timestamp, actor, result, and next-step text. Provide an explicit
  Reset demo data command that clears the session overlay and restores the deterministic baseline.
- Reuse validated submit/request workflows from dashboard launchers instead of cloning their forms.
  Bound overlays and panels to the Copilot host container, not the browser viewport. Standalone inline
  mode keeps its normal receipt; embedded mode may report confirmed completion to the parent so the
  panel closes and the dashboard can show a session-only success notice.
- What-if scenarios stay separate from confirmed mock actions, pin the approved baseline, and display
  `Scenario - not applied` until the user deliberately moves into a review flow.

**Mandatory lifecycle tests per submit/request intent:** prompt prefill, invalid visible field,
announced validation, Edit preservation, matched review values, explicit confirmation, receipt content,
and prompt-backed reset. **Mandatory lifecycle tests per review intent:** queue count/filter, selection,
evidence, safeguards, rationale, confirmation, semantic receipt, updated queue, and preserved queue state.

<a name="rule-section-19"></a>

### 19. Docs & sample gallery

- **Scaffold publication assets before feature scale-out.** Create canonical
  `config/conversation-starters.json`, generated routing/collision matrix, short keynote, business demo,
  technical walkthrough, designer/rehearsal guide, and release-evidence generator while the representative
  slice is still small. Populate exact prompts, expected tools/properties, screenshots, fallback paths,
  safety claims, and current limitations as features land. Do not reconstruct the product story after
  packaging from memory.
- **README** from the PnP sample template: Summary, Screenshots, Applies to, Prerequisites, **Minimal
  Path to Awesome** (with a "ready-made package" callout linking the `.sppkg`), Features, mock-data and
  safety disclosure, accessibility/responsive evidence, localization/worldwide scope, validation
  status, demo assets, Solution structure, References, author + version history.
  Use plain hyphens `-` in prose (avoid em dashes). One screenshot per row (no crowded tables).
- If a public tenant-testing/deployment video exists, include a GitHub-compatible clickable thumbnail
  (`img.youtube.com` linked to the video) plus a text link. Do not use unsupported iframe embeds in a
  GitHub README.
- Maintain one prompt-routing matrix for every current-target tool: primary prompt, expected tool,
  expected normalized properties, inline result, and full-screen destination. Add sibling collision
  pairs and record selected tool, extracted properties, visible UX, Expand destination, and whether a
  fresh prompt resets defaults. Use the same matrix as routing test data and demo rehearsal input.
- Keep conversation starters in one canonical structured file consumed by agent configuration and the
  routing-matrix generator. Validation MUST fail when the declarative agent, generated matrix, or expected
  target tool differs from that source.
- For a complex catalog, keep a concise component plan that separates current-target tools from future
  candidates and states why each current tool earned independent routing. Keep demo scripts separate
  from this engineering playbook. Publish three useful cuts where scope warrants it:
  - a roughly 3-minute keynote that proves multiple inline UX shapes before one full-screen payoff;
  - a roughly 10-minute business-value journey across evidence, trade-offs, workspaces, and confirmation;
  - a roughly 5-minute developer walkthrough pairing live UX with exact owning code and build output.
  Each script includes audience, setup/reset, prompts, expected tools/properties, presenter actions,
  safety/feature guardrails, fallback path, and rehearsal checklist.
- For agents with 11+ operational tools, document the capability explorer, its final conversation
  starter, category model, prompt copy/launch behavior, safe preview mode, and how future maintainers add
  education metadata for a new tool without editing the explorer UI.
- **`assets/sample.json`** (PnP gallery schema): unique `name`, `source: "pnp"`, title, short/long
  descriptions, `products`, `metadata` (`SAMPLE-TYPE`, `CLIENT-SIDE-DEV: React`, `SPFX-VERSION`),
  `thumbnails` (reference **only assets that exist**), `authors`, `references`. Keep thumbnails in sync
  with the real files in `assets/`.
- Capture every current inline component plus representative full-screen workspace, mobile, dark,
  education, and receipt states for publication. Promote only settled, validated harness evidence or
  recapture from the current build with animation disabled and the host frame clipped consistently.
- Prefer a deterministic `capture-gallery-assets.mjs` Playwright script: derive intent names from the
  catalog, select harness intent/mode/width controls, disable animation/transition during capture, wait
  for two animation frames, clip `.host` rather than the harness toolbar, use stable kebab-case names,
  and fail on missing/blank/overflowing output. Recapture only after the visual matrix is green.
- `validate-gallery-assets.mjs` MUST parse `sample.json`, enforce required PnP metadata, unique names and
  orders, local file existence, PNG signature/minimum dimensions, descriptive alt text, exact raw GitHub
  URLs, expected screenshot count, and no unlisted publication PNGs.
- Before public submission, validate README/demo links, run the canonical clean build, report final
  artifact hashes, stop review servers, perform a clean-clone/offline rehearsal, and isolate any
  tenant-authenticated CSP/focus/screen-reader/high-contrast prerequisite as one external gate.
- Generate `assets/release-evidence.json` from the **final** `.sppkg`, agent ZIP, configured bundle/tool
  count, production JavaScript, packaged media, and current visual evidence. The build writes it after
  package audit and immediately checks freshness. README hashes/counts must match it exactly.
- Treat tenant/authentication, public media-rights approval, and any external service provisioning as
  explicit GitHub publication blockers in `todo.md`. A locally valid package is not automatically safe to
  publish when bundled media rights remain pending.
- Update the canonical guide linked from `AGENTS.md` when a reusable rule changes. Record sample
  scope and exceptions in `todo.md`.

<a name="rule-section-20"></a>

### 20. Example Copilot showcase structure

```text
samples/<name>/
  README.md
  todo.md                         # phased Markdown checkbox tracker
  AGENTS.md                      # entry point for coding agents
  docs/engineering/              # shared and artifact-specific rules
  <Sample>-3-Minute-Demo.md       # short inline-first keynote
  <Sample>-10-Minute-Demo.md      # comprehensive business-value journey
  <Sample>-5-Minute-Tech-Demo.md  # UX + architecture/code walkthrough
  <Sample>-Demo-Prompts.md        # all-tool routing/property/collision matrix
  assets/                         # sample.json, screenshots, faces/, source images
    release-evidence.json         # generated from final package/agent/media/visual artifacts
  scripts/                        # catalog/React/media/gallery/plugin/package validators and generators
  config/                         # Heft/SPFx + copilot-agent.json, config.json, package-solution.json
    conversation-starters.json    # canonical starter text + expected target tool
  copilot/                        # manifest.json, declarativeAgent.json, ai-plugin.json, instruction.txt
  sharepoint/solution/<name>.sppkg  # committed, ready-to-deploy
  src/copilotComponents/<name>/
    <Name>CopilotComponent.ts / .manifest.json / <Name>CopilotComponentProperties.ts
    components/
      <Name>App.tsx               # root selector
      <Name>ThemeProvider.tsx     # single FluentProvider (stable-key)
      <Name>Inline.tsx             # focused intent surface
  src/copilotComponents/shared/
    experiences/                   # shared intent host, workspace shell, isolated full-screen roots
    dashboards/                    # useful default workspace dashboard compositions
    capabilityExplorer/            # reusable catalog education, prompt actions, previews, gallery
    models/                        # sources/, canonical models, seeds, routes
    services/                      # mock aggregate, mappers, session store, current user
    mockData/                      # source records, people, embedded media
    visualizations/                # D3/Vega adapters, renderers, specs, summaries
    utils/                         # datetime, formatting, motion, settings
```

## Verification

Apply the checklist to the approved showcase scope. Entries on review, submission, workspaces,
tool catalogs, capability explorer and agent deployment apply when those features are included.
Report any authenticated host, consent or media rights prerequisite separately from local results.

<a name="rule-section-21"></a>

### 21. Copilot showcase checklist

- [ ] Final component catalog approved; every component generated with its final immutable name through
  the approved scaffold by the user or agent; no manually copied scaffold.
- [ ] Package identity frozen before generation; API plugin v2.4 `name_for_human` is 20 characters or
  fewer (using a short plugin-facing name if needed), human description <= 100, model description <= 2,048.
- [ ] Current-target tools satisfy the component selection test; future/supporting intents remain
  documented internal routes or candidates rather than speculative component bundles.
- [ ] Named visual-quality reference inspected at screenshot and source level; `todo.md` records adapted
  hero, gradient, elevation, typography, people/media, visualization, navigation, responsive, and dark-
  mode primitives plus deliberate domain-specific differences.
- [ ] Representative inline/full-screen visual foundation passes pixel review before catalog scale-out;
  it is not a generic card/KPI layout, thin accent-line skin, or initials-only people experience.
- [ ] Catalog-driven configure/validate scripts pass: unique GUIDs/tools/descriptions, expected bundles,
  schemas, resources, registrations, and no scaffold placeholders.
- [ ] Every tool description has one tested `Use when` trigger and `Do not use` nearest-sibling
  boundary; positive, negative, and collision prompts cover every current tool.
- [ ] Copilot Component (no web part / no property pane); Heft; target-profile React runtime/types for the approved target
  pinned and single-versioned in the application graph; only audited generator-owned isolated React 17
  copy is accepted; one persistent `createRoot`; abortable/idempotent effects; Fluent v9 only.
- [ ] Focused inline root + approved shared/isolated/hybrid full-screen topology;
  `requestDisplayModeAsync` for the consistent top-right View in full screen control.
- [ ] Each inline component answers one conversational question with one dominant visual/list/form;
  independently useful trend/map/driver or other chart questions are separate final-named generated
  components, while coordinated multi-chart analysis lives in full screen.
- [ ] Inline size changes are verified in the tenant host. Where automatic sizing is insufficient,
  `requestSizeChangeAsync(width, height)` is bounded, batched, deduplicated, inline-only, and cleaned up.
- [ ] Every primary workspace has a useful default dashboard; navigation orientation is justified by
  workspace count/labels/workflow and uses the available mobile, desktop, and projector canvas.
- [ ] Workspace purpose matrix covers persona, competitor/category benchmark, data grain, decision
  question, unique visual/queue/evidence/operation, entry intent, and “must not become” boundary for every
  primary workspace.
- [ ] Every workspace default has a unique `data-layout`, distinct composition, and role-specific
  operations; gallery evidence fails on duplicate layout identities or repeated focused modules.
- [ ] Every intent catalog entry owns an exact shared-workspace or isolated full-screen destination;
  Expand preserves prompt context and validated transient state rather than opening generic home.
- [ ] Every inline/full-screen journey publishes a bounded, deduplicated semantic snapshot with
  `updateModelContextAsync`. When follow-ups are in scope, demonstrate an explicit user action
  and test bridge rejection and absence of automatic messages.
- [ ] Every component publishes one purpose-specific activation snapshot naming the actual visible UX
  and data; list/detail, paging, filter, chart selection, workflow, receipt, and Back transitions publish
  updated visible state without hidden/sensitive payloads.
- [ ] Where the brief includes message-driven updates, the current full-screen selection grounds Copilot, chat
  or an explicit message action routes to the domain-appropriate update tool, and fresh tool properties
  open a prefilled Draft -> Validate -> Review -> Confirm -> Receipt flow without auto-submission.
- [ ] Intent resolvers normalize unknown input, compact absent params, and increment a deterministic
  properties-version token only for fresh prompt state, never passive host rerenders.
- [ ] The component instance owns typed transient information/review/submit state across host mode
  rerenders; fresh signatures clear it; destination modules consume transferred state where exact
  continuation is claimed.
- [ ] Operation-aware information/review/submit dispatchers; unique `data-layout` identities; no generic
  fallback body or shared domain review evidence.
- [ ] If the catalog has 11+ operational inline tools, one generated Agent Capability Explorer exists,
  complete education metadata validates, and the final conversation starter routes to it. Every
  operational scenario is reachable through search/filter and paging/virtualization; visible range,
  total count, page, and selected preview are accessible and reported to Copilot.
- [ ] Single stable-key theme provider; Griffel renderer targets `ownerDocument`; tokens only; no
  `background` shorthand; no inline styles.
- [ ] Shared mode-root error boundary provides localized accessible recovery; event-handler/async
  failures are caught explicitly; representative roots pass StrictMode cleanup and teardown tests.
- [ ] Typed service contracts + Mock impl; source-appropriate raw data; canonical view models; mappers;
  relative-time resolution.
- [ ] Standard M365 demo personas; host identity/photo when already available; bundled fallback; one
  connected story.
- [ ] People who carry identity, ownership, influence, evidence, review, or handoff meaning appear with
  the correct approved portrait at the decision point; header/list/graph/queue/milestone treatments use
  stable sizes and fallbacks, and no photo is reused for a different named person.
- [ ] Authored imagery is offline and referenced through one shared media catalog; substantial images
  are package-hosted or a measured base64 catalog is emitted once; no app-initiated media requests;
  graceful fallbacks.
- [ ] Media provenance validator passes expected source/runtime count, hashes, catalog mapping, intended
  use, rights status, and broken-image checks; README carries any pending redistribution caveat.
- [ ] Every retained control changes records/grouping/geometry/calculation/evidence/stage; unsupported
  decorative affordances removed; option datasets have material variance.
- [ ] Information intents cover useful default, changed/filter, selected-detail, no-match, and shared
  error fallback where applicable.
- [ ] Review decisions cover queue -> evidence -> draft -> confirm -> semantic receipt -> updated queue;
  visible safeguards/rationale; green approved, red returned/rejected.
- [ ] Submit/request forms cover prompt prefill -> visible validation -> matched review -> confirm ->
  receipt -> prompt-backed reset; every reviewed value is draft-backed or explicitly derived.
- [ ] Confirmed decisions/submissions append typed immutable session receipts; in-memory fallback,
  guarded sessionStorage, subscriptions, remount restoration, and Reset are tested. Unconfirmed drafts
  and host context are not persisted.
- [ ] Shared external stores use `useSyncExternalStore` with referentially stable immutable snapshots.
- [ ] D3/Vega geometry derives from data; metric/group selectors redraw materially different data;
  accessible names, exact values/insight, keyboard behavior, and text/list equivalent supplied.
- [ ] When visualization is an approved objective, focused D3/Vega modules are imported and used - not
  merely installed - and pure geometry tests prove stable domains plus changed paths/coordinates/bars/
  projections for materially different input.
- [ ] Geographic views use a real offline projection with bundled topology/geography, keyboard-reachable
  marks, exact table/list equivalents, and no runtime tile/specification fetch.
- [ ] Approved deterministic signature experiences with immediate insight and reduced-motion safety.
- [ ] Optional session-persisted settings that reshape the UX; visibility-driven re-flow layout.
- [ ] Staggered entrance + reduced-motion guards; large-display scaling; positive empty states.
- [ ] Purposeful domain-specific gradients, token-safe contrast, restrained elevation, polished repeated
  rows, real-person media where relevant, and actual pixel parity with the named reference are proven in
  inline, desktop, narrow, and dark screenshots before publication.
- [ ] Tenant-free all-intent harness passes width/theme/runtime/overflow/image/label/chart/keyboard/reduced-
  motion/200%-zoom matrix; screenshots and JSON evidence saved.
- [ ] Capability explorer search/categories/prompt actions/read-only previews/tour pass; every advertised
  intent has deterministic preview coverage and the explorer does not advertise itself.
- [ ] Tenant-authenticated Workbench smoke passes CSP, display-mode request, iframe focus, and screen-reader
  output, or the missing tenant/auth prerequisite is explicitly recorded.
- [ ] Catalog/media audits and `heft test --clean` green (zero warnings); current agent ZIP and committed
  `.sppkg` inspected and regenerated; plugin v2.4 metadata/dynamic runtime, source tools/schemas, and length
  limits pass against the actual SharePoint-embedded ZIP; no stale package artifacts.
- [ ] Bundle strategy is measured: shared component entries deduplicate common runtime/media/icons or
  intentional split bundles document their lazy-loading benefit; production icon output contains only
  supported named imports; package report records JS count/size and duplicate-media count.
- [ ] `check:package-output` runs after packaging and passes against the final `.sppkg`: current hashed JS only, no duplicate
  media/base64 payloads across bundles, no accidental Fluent icon font, and size investigation flags
  recorded against the accepted baseline.
- [ ] `check:gallery` passes: every publication screenshot exists, is a valid adequately sized PNG,
  has unique order/alt text/raw URL in `assets/sample.json`, and no publication PNG is unlisted.
- [ ] Canonical starters, generated routing/collision matrix, keynote/business/technical demos, designer
  review, publication validator, and generated release evidence exist and are linked from README.
- [ ] README package hash/counts match generated release evidence; `todo.md` progress counts come from the
  latest executable output and retain explicit tenant/media-rights blockers.
- [ ] Prompt-routing matrix covers every current tool, normalized properties, inline result, exact
  full-screen destination, sibling collisions, and fresh-invocation reset behavior.
- [ ] README includes real screenshots, ready-made package, safety/accessibility/worldwide/validation
  scope, demo links, and a GitHub-compatible tenant-testing video when available.
- [ ] Short keynote, longer business demo, and technical/code demo are rehearsable, accurately scoped,
  linked from README, and do not claim unimplemented state transfer or external writes.
- [ ] Clean-clone/offline build rehearsal passes; final `.sppkg` and agent ZIP hashes are reported;
  temporary servers are stopped; one canonical tenant prerequisite gate names any remaining host checks.
- [ ] `todo.md` generated first and kept current with Markdown checkboxes and validation-backed status.

## References

- [SPFx engineering](spfx.md)
- [Copilot UX components](copilot-ux.md)
- [Validation and packaging](validation.md)
- [Microsoft Learn: SPFx overview](https://learn.microsoft.com/en-us/sharepoint/dev/spfx/sharepoint-framework-overview)
