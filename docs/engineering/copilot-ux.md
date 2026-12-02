# SPFx Copilot UX components

## Scope

Use this guide for Copilot component adapters, props, tool registration, declarative agent
configuration and the interactive UI hosted by Copilot. Read [SPFx engineering](spfx.md) and
[UI engineering](ui.md) for shared rules. The patterns for multiple tools, workspace routing and
workflow dispatch apply when approved for the scenario. [My Day](my-day.md) has one composed tool.

## Mandatory rules

- **G7 - Derive UI from props.** Read host state (`theme`, `displayMode`, dimensions) from
  `hostContext`; **never mirror host state in component state**. `render()` is idempotent.
- **G13 - Choose and document the topology when the component supports fullscreen.** Independently
  routed tools own their approved intents. Fullscreen may use a shared multi-workspace shell, an
  isolated scenario workspace, or both. Shared shells initialize the owning workspace, route and
  context. Isolated fullscreen views preserve their own scenario state outside navigation.
  See [full-screen topology](#rule-section-4-1) and [display modes](#rule-section-7).
- **G21 - One record, one queue owner.** Inline review queues and full-screen decision centers consume
  one canonical typed record catalog. When an item-level reviewer is embedded in a parent inbox, the
  parent owns list/filter/processed state and the child exposes evidence, decision, confirmation, and
  receipt only; never render a second nested queue.
- **G22 - Validate generated plugin metadata when packaging an agent.** The build expands the
  seed `copilot/ai-plugin.json`. Keep API plugin v2.4 `name_for_human` at 20 characters or fewer
  and validate the generated `ai-plugin.json` inside the SharePoint-embedded agent ZIP.
  See [tool schemas](#rule-section-5) and [package delivery](validation.md#rule-section-17-4).
- **G24 - Separate invocation, transient, and confirmed state.** Normalize prompt properties into a
  deterministic signature/version owned by the Copilot component instance. Keep supported inline
  filters, selections, drafts, and review stage in a typed transient snapshot across host display-mode
  rerenders; clear it only for a fresh signature. Persist only confirmed mock actions/receipts in a
  sandbox-safe session store. Never put unconfirmed drafts or host context in shared session storage.
- **G25 - Communicate through the SPFx Copilot bridge only.** Never call `window.parent.postMessage` or
  depend on transport envelopes. Publish a concise, complete semantic snapshot with
  `updateModelContextAsync`; start a conversation turn only from an explicit user action with
  `sendFollowUpMessageAsync`; use dedicated APIs for display mode, size, links, tools, and resources.
  Each supported mode publishes context and any follow-up is user-initiated ([host communication](#rule-section-7-1)).
- **G27 - Share mechanics, never workspace purpose.** A shared shell may own navigation, responsive
  constraints, theme, focus, bridge callbacks, panels, and chart primitives. It MUST NOT own one universal
  dashboard composition rendered under different workspace labels. Every primary workspace has a unique
  `data-layout`, persona, data grain, default question, dominant visual/queue, supporting evidence,
  operations, and benchmark workflow. Automated visual evidence MUST fail if two workspaces resolve to
  the same default layout identity or repeat the same focused chart/module without an explicit comparison
  reason.
- **G29 - Every tool owns one unique LLM routing boundary.** Each generated tool description MUST state
  both a positive trigger (`Use when ...`) and the nearest negative boundary (`Do not use ...`). The
  catalog also owns one realistic prompt, decision question, outcome, excluded sibling intents, and
  normalized properties. Validators fail duplicate or placeholder descriptions, missing positive/
  negative boundaries, route collisions, and untested collision pairs. A different component name over
  the same routing semantics is not a new intent.
- **G30 - One conversational question, one focused inline answer.** Inline is not a dashboard canvas.
  Give one immediate question one dominant visual/list/form and only the supporting context required to
  interpret or act on it. If independent user questions need different charts (for example trend, map,
  and driver Pareto), promote them to separately routed, final-named generated components when each earns
  intent status. Coordinate those charts together only in full screen, where multi-view analysis is the
  explicit job. Do not stack several independently meaningful charts into one inline component merely
  to show breadth.
- **G31 - Every rendered state tells Copilot what the user can see.** Every inline and full-screen
  activation MUST publish one complete, bounded, purpose-specific semantic snapshot after the useful
  view commits. Update it after material list/detail, selection, filter, chart, workflow, receipt, or
  route changes. Include intent, route/view, display mode, visible entity IDs/labels, active filters,
  workflow stage, visible summary, and safe next actions. Deduplicate equal snapshots. Generic catalog
  outcome text alone is insufficient; the summary must identify the actual visual/data currently shown.

- Use `BaseCopilotComponent` and its documented lifecycle. A solution that also includes a web
  part uses a separate web part adapter. Share portable React views and service contracts where useful.
- For authorized live data, use the brokered `context.spHttpClient` or `context.msGraphClientFactory`
  as appropriate. Confirm scopes, consent and user access. For consequential writes, show the target
  and values before confirmation, enforce authorization and validation at the backend, prevent duplicate
  submissions and report the operation result. A prompt alone must not trigger the write.

## Workflow

<a name="rule-section-4"></a>

### 4. Architecture & entry points

The generated project provides the component entry points, typically under
`src/copilotComponents/<name>/`:

- `` `<Name>CopilotComponent.ts` `` - extends `BaseCopilotComponent<TProperties>`. `render()` mounts the
  React tree into `this.context.domElement`; `onTeardown` unmounts the persistent React 18 root. Pass
  host state, bridge callbacks, and resolved user down as props:

  ```ts
  import { createRoot, type Root } from 'react-dom/client';

  private _root: Root | undefined;

  protected render(): void {
    const { availableDisplayModes, displayMode, theme } = this.hostContext;
    const canExpand = displayMode !== 'fullscreen' && availableDisplayModes?.includes('fullscreen');
    const element = React.createElement(<Name>App, {
      /* tool inputs */ ...this.properties,
      currentUser: resolveCurrentUser(this.context),
      theme,
      displayMode,
      targetDocument: this.context.domElement.ownerDocument,
      onRequestFullscreen: canExpand ? this._handleRequestFullscreen : undefined,
      onUpdateModelContext: this._handleUpdateModelContext,
      onSendFollowUp: this._handleSendFollowUp
    });

    if (!this._root) {
      this._root = createRoot(this.context.domElement);
    }
    this._root.render(element);
  }

  protected async onTeardown(reason?: string): Promise<void> {
    this._root?.unmount();
    this._root = undefined;
    await super.onTeardown(reason);
  }
  ```

  Keep bridge imports and calls in the SPFx host adapter when practical. React views receive narrow,
  typed callbacks rather than the entire bridge, which makes intent behavior testable with fakes and
  prevents UI code from depending on preview transport details.

  React 18 automatically batches state updates. Do not read a just-set value and assume it committed;
  derive bridge snapshots from committed state in an effect and deduplicate them. `startTransition`,
  `useDeferredValue`, and `useId` are available when they solve a measured rendering/accessibility need,
  but transitions never wrap confirmation, persistence, bridge, or receipt state. Do not use React
  19-only APIs in a React 18 sample.

  React 18 types do not implicitly add `children` to function-component props. Declare
  `children?: React.ReactNode` explicitly on providers, layouts, and other wrappers that accept it.
  Tests and local review harnesses also use persistent `createRoot` roots and `act` from `react`.
  Set `IS_REACT_ACT_ENVIRONMENT` in the Jest configuration, render/dispatch/unmount inside `act`,
  and test root reuse, independent instances, teardown before first render, and unmount-before-base
  cleanup. Do not retain legacy test APIs merely because runtime code compiles.
  Assert DOM semantics rather than serialized attribute order, which can change between React majors.
  Copilot Component cleanup belongs in `onTeardown` and must await the base implementation; do not use
  a web-part-only disposal hook for a Copilot Component.

- `` `<Name>CopilotComponent.manifest.json` `` - `componentType: "CopilotComponent"`, `copilotType: "Ux"`,
  `capabilities.availableDisplayModes`, and the `tools` array (name, localized description,
  `propertiesSchema` → compiled properties module).
- `` `<Name>CopilotComponentProperties.ts` `` - Zod schema with `.describe()` on **every** field; export
  the inferred type and `export default zodToJsonSchema(schema)`.
- `components/` - React views ([component views](#rule-section-6)).

**Multiple experiences:** one prompt-addressable intent gets one final-named component, tool, manifest
GUID, optional schema, and inline root. Related intents share services and visual building blocks.
A multi-workspace solution MAY render one shared full-screen shell with immutable `initialWorkspace`,
`initialRoute`, normalized `initialParams`, and a properties-version token. The shell owns navigation,
settings, workspace/route state, focus restoration, and internal transitions. A specialized intent MAY
instead render an isolated full-screen workspace when shared operational navigation would distract from
its task. Do not copy the shell into component folders or use a public generic `view` property to
multiplex inline intents.

Use a shared intent host similar to the reference `ZavaIntentCopilotComponentBase`: resolve fixed intent
metadata, detect fresh prompt-property signatures, render the focused inline view in inline mode, and
render the shared shell in full-screen mode. Passive host rerenders preserve local interaction state;
a fresh property signature reapplies prompt-derived defaults.

Use one typed resolver per intent or closely related family. Normalize unknown host input before it
reaches React, remove `undefined` transfer values, and return one explicit contract:

```ts
type IntentParam = string | number | boolean | string[];

interface IResolvedIntent<TNormalized> {
  definition: IIntentDefinition<unknown>;
  properties: TNormalized;
  params: Record<string, IntentParam>;
  signature: string;
}
```

- Keep exported tool Zod schemas simple and packaging-safe. A separate runtime-only Zod schema MAY use
  `z.enum`, `.min()`, `.max()`, transforms, `safeParse`, and `.catch()` because it is not passed to
  `zodToJsonSchema`; alternatively use plain normalization functions. Missing optional values can use
  documented sample defaults. Invalid supplied values need visible correction states; unknown record
  IDs must remain no-match states, never silently select another record or publish a healthy result.
- Build signatures from normalized values in a deterministic field order. Increment a properties-
  version token only when that signature changes. Theme, dimensions, host context, or other passive
  rerenders MUST NOT increment it or reset edits.
- Compact transferred params by omitting `undefined`; do not serialize absent values into full-screen
  state. Test `{}`, partial, invalid, stale, and fresh values at the resolver boundary.
- The `BaseCopilotComponent` subclass owns the current signature, version, and typed transient snapshot
  because the host can replace inline React with full screen while preserving the component instance.
  Inline operation bodies report snapshots through one callback; full screen consumes the same object.
  Representative information, review, and submit paths MUST prove this boundary before scaling adapters.
- Treat snapshot coverage honestly. A visible continued-context summary is useful foundation, but exact
  route continuation is complete only when the destination module consumes the transferred entity,
  filter, selected evidence, draft, or what-if values. Track specialized adapters explicitly.

<a name="rule-section-4-1"></a>

#### 4.1. Full-screen topology and routing contract

Choose the topology from user workflow, information architecture, and expected screen density. Record
the choice in the README and `todo.md`; do not inherit horizontal tabs or a left rail merely because a
reference sample used them.

| Topology | Use when | Contract |
| --- | --- | --- |
| **Shared workspace shell** | Several intents belong to durable work areas that users naturally move between. | One shell owns navigation and dashboard state. Each inline component expands to its owning workspace, exact route, entity, filters, draft/scenario values, and selected evidence. |
| **Isolated full screen** | The scenario is self-contained, educational, highly immersive, or should not disturb operational workspace state. | Render a dedicated full-screen root outside shared navigation. Preserve the scenario's own context and provide a clear host-owned way back. Do not add a fake primary workspace just to house it. |
| **Hybrid** | Most intents share operational workspaces but one or more scenarios need isolation. | Use the shared shell for operational intents and explicit isolated roots for approved exceptions, all selected from catalog metadata rather than component-name conditionals. |

Model the catalog explicitly:

```ts
type FullscreenDestination =
  | {
      kind: 'workspace';
      workspace: string;
      route: string;
    }
  | {
      kind: 'isolated';
      route: string;
    };

interface IIntentDefinition<TProperties> {
  fullscreen: FullscreenDestination;
  normalize: (properties: TProperties) => Record<string, unknown>;
}
```

**Navigation orientation:**

- Horizontal tabs suit 3-5 peer workspaces with short stable labels and preserve more horizontal chart
  width. Keep the row visible or predictably reachable; on narrow screens allow horizontal scrolling
  or use one accessible workspace selector.
- Vertical navigation suits more workspaces, longer labels, icon-supported categories, or workflows
  where persistent cross-area switching matters more than maximum chart width. Collapse it to an icon
  rail only when every icon has an accessible label and tooltip; replace it with a selector/drawer on
  narrow screens.
- A solution may switch orientation at an approved breakpoint, but workspace identity, order, route
  state, keyboard behavior, and focus destination MUST remain stable. Orientation is layout, not a
  different information architecture.
- Use the available canvas. Full-screen content fills the host width with a readable responsive
  maximum that increases on desktop and projector displays. Do not strand a dashboard in an inline-
  sized center column or stretch compact inline components across the full canvas.

**Workspace dashboard contract:**

- Every primary workspace opens to a useful default dashboard, not an empty shell, route dropdown, or
  enlarged copy of one inline component.
- Every primary workspace implements its approved purpose-matrix row. Its default data grain and action
  model must differ where the personas differ: for example, a seller workspace may prioritize owned
  deals and customer moments; a pursuit room may coordinate one account's people/evidence/critical path;
  a commercial desk may join scenarios, policy, authority, and exception queues; an executive command
  center may aggregate pipeline, movement, concentration, and named interventions. Do not render the
  same map/pipeline/forecast/side panel under four labels.
- A dashboard coordinates several decision-relevant regions: identity/scope hero, 3-5 reconciled
  metrics, one dominant visual or work queue, supporting evidence, and clear operations.
- Reuse a chart in two workspaces only when each workspace asks a materially different question, applies
  a different scope/filter/selection, and composes it with different operations. Never repeat the invoked
  intent's focused chart again in the surrounding dashboard. Use complementary context instead.
- Selectors such as project, account, employee, store, period, or scenario update all compatible
  dashboard regions together. Show the selected scope and offer Reset where state can accumulate.
- Enter dashboards without opening a detail/review/action panel automatically. An explicit Review or
  action launcher opens one bounded panel; preserve the dashboard behind it and restore launcher focus
  on close.
- A deep-linked inline intent becomes the highlighted focused module inside the broader dashboard.
  The user sees both the exact answer they expanded and the surrounding workspace context.
- Workspace landing is only the shell foundation, not proof of exact route continuation. Until the
  route-specific module and its transferred state are visible and tested, track that continuation as
  open rather than claiming the catalog route alone completes it.
- Keep route selection secondary. Prefer visible dashboard sections and direct evidence actions over a
  mandatory “View” dropdown that hides most information one route at a time.

**Exact continuation contract:**

1. Inline answers the immediate conversational question and allows meaningful local interaction.
2. Expand requests host full-screen mode without optimistic local mode changes.
3. The same component resolves its catalog destination and supplies normalized prompt parameters plus
   transient interaction state when supported.
4. Shared shells focus the owning dashboard/route; isolated roots focus their scenario heading.
5. Preserve entity, comparison set, filters, selected evidence, draft fields, and safe what-if values.
   A fresh invocation reapplies new prompt defaults; a passive host rerender does not reset user work.
6. Full screen adds context and operations. It never resets to a generic home page or merely scales the
   inline layout wider.

**Required validation:**

- Test one exact landing per workspace and every isolated destination.
- Assert one unique default `data-layout` per workspace and fail when two workspace roots share the same
  identity. Save one settled screenshot per workspace and compare composition regions, not only titles.
- Add a duplicate-module audit for the default viewport: fail when a workspace renders the same chart or
  focused module twice unless an approved comparison contract names why.
- Test fresh invocation versus passive rerender and at least one transient inline interaction surviving
  Expand for each operation model (information, review, submit).
- Test keyboard navigation and focus for both navigation orientations used by the solution.
- Capture every default dashboard at mobile, standard, desktop/keynote, light, and dark states. Assert
  no horizontal overflow, blank charts, inaccessible controls, or inline-width content stranded on a
  large canvas.

<a name="rule-section-4-2"></a>

#### 4.2. Repeatable implementation sequence

Use this order to avoid rebuilding navigation and state after route bodies already exist:

1. **Inventory destinations with the intent catalog.** Assign every intent exactly one workspace route
  or isolated route. Validate that all manifests support full screen before building UI.
2. **Choose navigation from the information architecture.** Decide horizontal, vertical, or responsive
  orientation from workspace count, labels, workflow, and chart-width needs. Freeze workspace IDs and
  order; visual orientation may adapt later without changing routing.
3. **Build one shell and one isolated-root adapter.** Implement host mode detection, catalog destination
  resolution, exact landing, focus management, settings location, and responsive canvas constraints.
  Do this before creating multiple full-screen pages.
4. **Build useful default dashboards from the purpose matrix.** Implement one representative workspace
  dashboard with scope selector, metrics, dominant visual/queue, evidence, and operations. Validate it at
  mobile and keynote widths. Then implement each sibling from its own persona, data grain, benchmark
  workflow, decision question, dominant visual/queue, and operations; reuse shell and chart primitives,
  not the representative dashboard composition. Capture all workspace defaults side by side before
  route-specific scale-out and reject merely relabeled or reordered duplicates.
5. **Embed the invoked intent as focused context.** Reuse the validated intent body inside the owning
  dashboard when deep-linked. Key stateful review/submit bodies by route/entity so switching requests
  cannot leak stale local state.
6. **Add transient-state transfer deliberately.** Separate prompt-normalized invocation state from local
  interaction state. Test selection/filter/draft/scenario continuity during Expand and reset only when
  the properties-version signature proves a fresh invocation.
7. **Add cross-workspace journeys after defaults work.** Use typed destinations from evidence, queues,
  and decision threads. Never use browser URLs for internal navigation or add a route dropdown as the
  only way to discover workspace content.
8. **Automate the visual matrix.** Add harness controls for every real host checkpoint, including a
  desktop/keynote width. Remove harness-only transitions that make measurements stale. Measure the
  settled host and dashboard widths, not just the selected option label.
  Record workspace `data-layout` values and rendered chart/module identities in evidence so uniqueness
  and accidental duplication are executable checks rather than reviewer memory.
9. **Validate and package once per material slice.** Run focused shell/dashboard tests immediately,
  capture screenshots and machine-readable evidence, then run the complete production package gate.

**Efficiency heuristic:** share host mechanics, navigation, responsive primitives, metrics, and panel
framing; keep workspace composition, domain evidence, calculations, and decision operations specific.
This gives future samples a reusable architecture without making every product look like the same
dashboard with different labels.

<a name="rule-section-5"></a>

### 5. Tool input schema (Zod)

```ts
import { z } from 'zod';
import zodToJsonSchema from 'zod-to-json-schema';
const schema = z.object({
  query: z.string().optional().describe('User-supplied search terms for this tool, applied visibly to its owning experience.')
});
export type I<Name>Props = z.infer<typeof schema>;
export default zodToJsonSchema(schema);
```

- Every field MUST have `.describe()` - the text drives how Copilot populates the tool.
- Do not keep a scaffold `message` property that the UI ignores. Advertise only fields whose visible
  behavior, draft/review values, or record selection are implemented and tested.
- All prompt fields SHOULD be optional so `{}` produces a useful default and extraction can be partial.
  This sample's catalog validator makes `.optional()` mandatory.
- The authored Copilot Component schema is JSON Schema draft-07. The SPFx 1.24 agent package discovers tools dynamically from
  SharePoint; `ai-plugin.json` deliberately contains no static parameter/function catalog. Validate
  source manifests and compiled property schemas separately, then inspect the generated plugin in the
  embedded agent ZIP and the final `.sppkg`, not only the seed `copilot/ai-plugin.json`.
- For this showcase profile, preserve the portable v2.4 parameter subset. Check the target
  generator and manifest schemas before changing the supported parameter shape. Verify host
  compatibility with a tenant test.
  The portable subset supports top-level `type: object`, `properties`, and optional
  `required`; each parameter supports `type`, `items`, string `enum`, `description`, and `default`.
  Supported types are `string`, `array`, `boolean`, `integer`, and `number`; array items are simple
  parameters. Property names match `^[A-Za-z0-9_]+$`.
- Copilot Component property schemas MUST NOT emit `minLength`, `maxLength`, `maxItems`, `minimum`,
  or `maximum`. Do not use Zod string `.min()`, string `.max()`, string `.length()`, array `.max()`,
  or numeric `.min()`/`.max()` in exported tool schemas. Preserve bounds, trimming, and empty-value
  handling in plain normalization code or a separate runtime-only schema that is never exported.
- Published plugin v2.4 metadata limits are: `name_for_human` 20 characters,
  `description_for_human` 100, and `description_for_model` 2,048. Other unspecified plugin strings
  SHOULD stay within 4,000 characters. These limits apply to authored/generated plugin metadata,
  including function and parameter descriptions; they do not define a maximum extracted runtime
  property value. Enforce business-safe runtime value lengths in normalization/UI validation without
  emitting unsupported `maxLength` into the tool schema.
- Accept only SPFx's deployment-time `{{TENANT_MCP_URL}}` and `{{TENANT_ORIGIN}}` placeholders in the
  generated Remote MCP runtime. Validate every other string, parameter keyword/type, function/MCP tool
  mirror, read-only annotation, output template, and CSP shape at build time.
- Use `z.object({})` when prompt extraction cannot improve the initial experience. Do not add ceremonial
  placeholder inputs. Finalize useful optional parameters with the initial component implementation.

<a name="rule-section-6"></a>

### 6. Component & view structure

- **Root selector** (`<Name>App.tsx`) - thin; picks the view from `displayMode`
  (`'fullscreen'` → full-screen view; anything else → inline). Wraps children in the theme provider.
- **Error boundary** - wrap each mode root in one shared React error boundary keyed by the fresh
  invocation signature. Render a localized, accessible recovery state with Retry/Reset where safe;
  never expose stack traces or raw host/tool payloads. Errors in event handlers and async work still
  require explicit `try/catch` because React error boundaries do not catch them.
- **Per-mode views** - each component owns a focused `<Name>Inline.tsx`; a multi-tab application may
  delegate full-screen mode to one shared shell rather than create `<Name>Fullscreen.tsx` 30 times.
  Approved isolated destinations use a dedicated root selected from catalog metadata.
- **Building blocks** - `components/inline/`, `components/fullscreen/`. **Reuse** full-screen controls in
  inline drill-downs where it makes sense (My Day reuses `AgendaTimeline` + `TasksPanel` in inline;
  keeps a separate inline list only where the compact UX differs).
- **Drill-down navigation** - inline owns local `view` state via `useState`; provide a back affordance
  (a shared `InlineDetailHeader` with an optional title so reused cards don't double their title).

<a name="rule-section-6-1"></a>

#### 6.1. Operation models and dispatchers

Classify every intent in one catalog-owned helper before implementing bodies. Do not infer operation
type from component names at render time.

| Operation | Inline contract | Required states |
| --- | --- | --- |
| Information/status | Answer one decision question immediately with a specific visual/list hierarchy. | useful default, filter/group change, selected detail where relevant, no-match, error fallback |
| Review/decision | Start with a ranked queue; selected request opens purpose-specific evidence and consequences. | queue, review, decision draft, confirm, receipt, updated queue |
| Request/submit | Show real labeled controls initialized from prompt properties; never auto-submit. | draft, validation, review, confirm, receipt, prompt-backed reset |

- Use one operation-aware router (`getInlineOperation(intentKey)`) and separate information, review,
  and submit dispatchers. Unknown intents fail loudly in development; do not render a generic KPI body.
- Every intent/stage root has a stable unique `data-layout` value. Add a catalog test that renders all
  intents and asserts the expected count of unique default layouts.
- A shared application root owns only framing: workspace accent, title/summary, full-screen action,
  routed body, and status/context footer. It does not own a universal intent body.
- **Inline density budget:** the settled first view has one dominant answer and normally no more than
  one chart/data visualization. Supporting exact-value tables, compact evidence, legends, and one local
  action area are allowed when they explain that answer. Two visuals may coexist only when they answer
  one inseparable question and selection is coordinated. Three independently useful charts MUST NOT be
  shipped as one inline experience; generate separately routed components and join them in full screen.
- Before splitting, write the three candidate user questions. If each can be asked naturally, has a
  distinct `Use when`/`Do not use` boundary, and produces a useful standalone answer, each earns its own
  final-named Yeoman component. If not, keep the material as supporting detail or full-screen analysis.

<a name="rule-section-6-2"></a>

#### 6.2. Truthful control audit

Before a route can pass its inline gate, inventory every visible `button`, `select`, input, slider,
tab, and clickable chart mark:

1. Record the control label, state variable, and exact output it changes.
2. Keep it only if a test can prove changed records, grouping, chart marks/data, calculation, selected
   evidence, draft value, validation, or workflow stage.
3. If the intended behavior is not implemented, remove the affordance and present the context as text.
4. Add `aria-pressed` to binary toggles and `aria-label` to controls whose visible text does not provide
   a stable accessible name.
5. Selector choices must create material variance. Different labels over the same records/geometry do
   not satisfy this rule. Grouping selectors must change headings and membership; metric selectors must
   supply different datasets; filters must be capable of producing an intentional no-match state.

<a name="rule-section-6-3"></a>

#### 6.3. Domain-specific reviews and receipts

- Share `ReviewActions`, workflow transitions, and receipt framing only. Build separate review
  components for each operation/domain.
- Keep review records in one canonical typed catalog when the same work appears in inline queues and a
  full-screen decision center. IDs, people, due state, evidence, amounts, safeguards, and receipt inputs
  must come from that source; tests compare the matching queue records directly.
- Give the outer decision center sole ownership of list filters, selection, and processed status.
  Embedded item-level reviews hide their own queue and back-to-queue affordances, report completion to
  the parent, and leave the resulting receipt visible beside the updated list row.
- Review labels and values must map to visible draft fields. If a value appears in review, expose it in
  the source form or identify it explicitly as a derived calculation.
- Confirmation button text names the operation (`Publish weekly update`, `Submit timesheet`,
  `Submit usage record`), never generic `Confirm submission` when several tools differ.
- Receipts name the record created/updated, include matching key values, stable sample ID, session-only
  language, next step, and a Reset/Create another action that restores initial prompt-backed values.
- Review queues preserve filters and mark processed items semantically after returning from receipts.
  Return/Reject rationale requirements are visible beside the field; never hide a character threshold
  behind a disabled button.

<a name="rule-section-6-4"></a>

#### 6.4. Agent Capability Explorer - mandatory for more than 10 inline tools

Complex agents need an end-user education surface. When an agent exposes **more than 10 independently
routed, purpose-designed inline tools**, it MUST include one additional final-named Copilot Component
whose job is to explain the agent's business capabilities and help users start the right experience.
This is not technical API documentation and not a static help page.

**Conversation starter contract:**

- Reserve the **last conversation starter** for the explorer. Recommended copy:

  ```json
  {
    "title": "Explore what this agent can do",
    "text": "Show me the project and portfolio scenarios you can help with."
  }
  ```

  If the agent intentionally exposes exactly three starters, this is the **third** starter. Retain two
  high-value direct tasks and let the explorer cover the remaining breadth.

  An existing approved curated showcase can retain operational-only starters or its existing
  full-screen discovery path. Document the exception and replacement help/navigation in `todo.md`,
  and still validate every starter's distinct owning tool. This is not permission for a new large
  catalog to omit discovery without an explicit UX decision.

- Agent instructions route broad capability/help prompts (“what can you do?”, “show available
  scenarios”, “help me get started”) to the explorer before broad summary fallbacks.
- Keep the other starters focused on high-value first-run tasks. The explorer starter is the durable
  entry point to the complete breadth of the agent.

**Component identity and ownership:**

- Generate one immutable final-named component such as `ExploreAgentCapabilities` through Yeoman.
- Classify it as an **education/discovery** operation in the intent catalog rather than forcing it into
  information/review/submit. It may use a dedicated dispatcher because its navigation and preview
  behavior differ from operational answers.
- Exclude the explorer itself from the capabilities it advertises to avoid recursion.

**Single dynamic source of truth:**

- Extend the same catalog that configures tools and routes; never maintain a second hand-written list
  of capabilities in the React component or agent instructions.
- Every advertised intent supplies education metadata:
  - end-user scenario name and one-sentence business outcome;
  - workspace/category and audience;
  - operation model (`information`, `review`, `submit`);
  - one natural-language example prompt with realistic mock entities;
  - optional tags/search keywords and featured rank;
  - deterministic `previewProperties` that render a useful mock preview;
  - preview safety (`readOnly`, `scenario`, and whether actions are disabled in gallery mode).
- Add validator assertions: every advertised intent has complete unique education metadata, prompt text
  maps to the owning tool, categories are valid, preview properties normalize, and the explorer count
  equals the advertised catalog count.

**Inline education UX:**

- List every current operational scenario. Do not truncate with an unlabelled `slice` or show a total
  count that cannot be reached. Use search/filter plus Previous/Next paging or virtualization when all
  items do not fit. Display visible range, total result count, and page position; reset paging when the
  query/filter changes and publish range/page/selected-preview state to Copilot.

- Lead with business language: “What are you trying to accomplish?” not component/tool names.
- Group scenarios into 4-7 understandable categories based on the agent domain (for Zava: My Work,
  Project delivery, Portfolio decisions, Approvals). Show counts and searchable/filterable scenarios.
- Each scenario row/card includes outcome, example prompt, operation cue, and a clear action. Avoid a
  wall of 30 cards; use category navigation plus a compact selected-detail panel.
- Selecting a scenario shows the prompt and a lightweight preview/expected result. Do not nest full
  Copilot component frames or duplicate the global component header.
- “Try this prompt” MUST use a documented host prompt-submit API only when one exists and is verified in
  the target host. Otherwise provide an honest `Copy prompt` action and visible instruction to send it
  in chat. Never invent or call an unsupported host API.
- The inline explorer has the same top-right full-screen action and responsive/accessibility standards
  as other components.

**Isolated full-screen education gallery:**

- Full-screen opens a dedicated explorer route, separate from operational dashboard tabs, so users can
  learn without mutating the main project/portfolio state.
- Provide category navigation, search, audience/outcome filters, scenario detail, prompt copy/launch,
  and a deterministic live preview rendered from `previewProperties` through the owning shared React
  experience/router.
- Gallery preview mode is safe and read-only by default. Review/submit experiences stop before final
  confirmation, clearly display `Demo preview - no action applied`, and offer Reset preview.
- Support Previous/Next scenario for guided demos and a “Featured tour” that visits representative
  information, review, and submit experiences. Do not add fake animation or autoplay.
- Render previews inside an isolated boundary with stable keys so changing scenario resets only preview
  state, not the explorer shell. Lazy-load heavy preview code when possible.

**Required tests and evidence:**

- Threshold rule: catalogs with 10 or fewer tools do not require the explorer; catalogs with 11+ fail
  validation unless the explorer component, route, and final starter exist.
- Catalog completeness and exclusion of the explorer itself.
- Category/search/filter counts; selected-detail and keyboard navigation; prompt copy success/failure;
  host launch feature detection and fallback; preview reset; Previous/Next and featured tour.
- Preview smoke for every advertised intent using its deterministic properties; no network calls,
  external writes, confirmation side effects, nested global headers, runtime errors, or overflow.
- Narrow/standard/full-screen, light/dark, reduced-motion, 200% zoom, screen-reader naming, and one
  screenshot per category plus representative preview states.

**Reusable extraction goal:** Keep catalog types, category/filter shell, scenario card/detail, prompt
actions, preview boundary, and tests under a shared `capabilityExplorer/` module with domain content
injected from the sample catalog. Future complex Copilot Apps should adopt the module by supplying
metadata, routes, and preview adapters rather than copying Zava-specific UI/data.

<a name="rule-section-7"></a>

### 7. Display-mode mechanism (inline ↔ full-screen)

- Read `hostContext.displayMode` on every render. **Never** mirror it in state.
- **Inline → full-screen:** request `fullscreen` with `await this.requestDisplayModeAsync('fullscreen')`.
  Surface one shared **View in full screen** button in the inline header's top-right corner.
- **Full-screen → inline:** host-only; you learn via `onHostContextChanged` re-render.
- Never request a mode not in `hostContext.availableDisplayModes`.
- Pass `onRequestFullscreen` down through props; do not optimistically mutate UI on request.
- Resolve the destination from immutable catalog metadata after the host reports full-screen mode.
  Shared destinations open the exact workspace/route; isolated destinations open their dedicated root.
- Display mode and route are separate concerns: the host owns mode, while the application owns internal
  workspace/route state after full screen is active.
- Do not use Expand as generic “open app” navigation. It is continuation of the current component,
  including its prompt context and, where implemented, transient interaction state.

<a name="rule-section-7-1"></a>

#### 7.1. MCP Apps host communication contract

SPFx Copilot Components implement the MCP Apps model, but application code uses the public SPFx
`BaseCopilotComponent` and `context.copilotBridge` APIs. The framework owns the `postMessage` transport,
JSON-RPC handshake, tool-input delivery, host-context updates, and teardown. Never implement a second
transport or send raw protocol messages.

| Need | SPFx API | Rule |
| --- | --- | --- |
| Tell Copilot what the UI currently shows | `copilotBridge.updateModelContextAsync(...)` | Publish one complete semantic snapshot; the latest call replaces the previous context and does not start a chat turn. |
| Ask Copilot to continue the conversation | `copilotBridge.sendFollowUpMessageAsync(...)` | User-initiated only; build content with `createCopilotTextContent` and handle host rejection. |
| Expand the current experience | `requestDisplayModeAsync('fullscreen')` | Offer only when full screen is declared/available; wait for `hostContext.displayMode` instead of changing mode locally. |
| Resize inline content | automatic host sizing; `requestSizeChangeAsync(width, height)` when needed | Prefer the framework observer. If list/detail, workflow, filter, or responsive changes are not reflected reliably, observe the rendered inline root, clamp to `hostContext.containerDimensions`, batch per animation frame, deduplicate equal sizes, skip full screen, and disconnect on teardown. |
| Open an external destination | `copilotBridge.openLinkAsync(...)` | User-initiated, valid HTTPS URL, and handle `isError`. Internal routes stay inside React state. |
| Execute or refresh server work | `copilotBridge.callServerToolAsync(...)` | Use for an actual MCP server operation, not for local UI transitions; inspect `isError`. |
| Read server resources | `copilotBridge.readServerResourceAsync(...)` | Use for declared server resources; keep large payloads out of model context. |

**Model-context snapshots:**

- Publish an initial purpose-specific snapshot for **every** component after its first useful state
  commits. A static information body still needs context; do not limit reporting to forms or components
  with interactive filters. The activation summary names the visible visual grammar and decisive data
  (for example demand river, selected regional map, ranked queue, evidence canvas, or review draft), not
  merely the catalog outcome.
- Every inline and full-screen root defines a typed `IModelContextSnapshot` containing at minimum the
  intent/tool key, display mode, semantic route/view, selected entity IDs and labels, active filters,
  visible summary, workflow stage, and available next actions. Full screen adds its focused workspace
  and selected evidence; inline keeps the payload glanceable.
- Send a complete bounded snapshot after the relevant UI state has committed: initial useful view,
  mode/route change, material filter or selection change, review entry, and confirmed receipt. Coalesce
  rapid changes and deduplicate by a stable semantic signature. Never call the bridge from render or
  send on every keystroke, animation frame, hover, focus event, or chart redraw.
- List/detail experiences publish list result count/query before selection, selected entity and visible
  detail after drill-in, and restored list state after Back. Paginated surfaces publish visible range,
  total count, page, active filters, and selected preview. Charts publish the filter/selection values
  that materially determine the marks, paths, coordinates, hierarchy, or exact-value table.
- Prefer `structuredContent` for stable IDs/state and a short `content` summary for model grounding.
  Each update replaces the previous snapshot. At SPFx 1.24 GA, text authored with
  `createCopilotTextContent` has a 10 KB host limit. Test the limit with UTF-8 input. On overflow
  show an error and let the user reduce the scope and retry without silently changing totals or
  splitting a replacement update. Include only authorized data the user can see or has selected. Do not send hidden records,
  secrets, access tokens, raw telemetry, or unconfirmed sensitive/free-text draft values. For a form,
  publish field presence and validation state during Draft; publish reviewed values only after the user
  enters Review.
- `updateModelContextAsync` is context, not persistence or a notification. Keep local state local and
  confirmed mock receipts in the session store. Catch bridge failures, keep the UI usable, and expose a
  non-blocking retry/status only when communication is necessary to the current action.

**Conversation turns:**

- A follow-up is equivalent to the user sending a message in the existing Copilot conversation. Never
  emit one automatically from mount, mode changes, filters, selection, typing, validation, or submit.
- When the brief includes conversational follow-ups, give each supported journey a useful explicit message action. Inline stays
  within the two-action guideline, for example `Ask Copilot about this risk`. Full screen may offer a
  contextual command such as `Draft a status update` or `Summarize this decision`; the button label and
  accessible description make the exact outgoing intent clear.
- Disable the initiating control while awaiting acknowledgement, catch transport errors, inspect
  `result.isError`, and show local success/error feedback. Do not claim the host accepted a message
  merely because the promise resolved.
- A component does not intercept arbitrary chat text. To react while full screen is open, define a
  purpose-specific tool and schema and route matching prompts in the agent instructions. The host invokes
  the routed component with fresh properties; do not assume the currently open component intercepts the
  text or that its instance is reused. If the host reuses the logical invocation, the deterministic
  signature refreshes the workflow; if it creates a new instance, initialize the same catalog destination
  from those properties. Test both application paths and record actual tenant-host behavior.

**Message-driven update example for samples that support this workflow:**

1. From a status summary, the user opens full screen and selects a project; the component publishes the
   current project, period, visible health summary, and available action via `updateModelContextAsync`.
2. The user either types “I want to submit a new status update” in Copilot chat or chooses the explicit
   `Draft a status update` action, which calls `sendFollowUpMessageAsync` with that intent and the
   selected project label/ID.
3. Agent instructions route the turn to a final-named `SubmitStatusUpdate` tool. Its optional Zod fields
   capture only useful prompt defaults such as `projectId`, `reportingPeriod`, and `summary`; they never
   auto-submit.
4. The host-delivered properties create a fresh signature and focus the full-screen Draft -> Validate
   -> Review -> Confirm -> Receipt workflow. Review/Confirm remain explicit human actions.
5. On receipt, publish the status ID, project, period, result, and safe next actions as model context.
   Offer a separate user-triggered follow-up such as `Ask Copilot to summarize this update`; never send
   it automatically.

A sample with an approved message-driven update uses this interaction shape, with a domain-appropriate final tool and operation
(`CreateRequest`, `UpdatePlan`, `SubmitReview`, etc.) when status reporting is not part of its brief.
Do not add a ceremonial `SubmitStatusUpdate` tool to an unrelated sample merely to satisfy the example.

**Communication validation:**

- Use a typed fake host adapter in unit tests. Assert snapshot payload and deduplication for inline and
  full screen, no bridge call during render, no sensitive draft leakage, and a final receipt snapshot.
- Assert follow-ups occur only after a click/keyboard command, use the expected localized text/content
  block, suppress duplicate clicks while pending, and render both thrown-error and `isError` recovery.
- In Copilot Workbench, verify the follow-up appears in chat, mode remains host-authoritative, context
  grounds the next user message, and a routed status-update invocation opens the expected full-screen
  draft. Record unsupported/preview behavior as an external host gate rather than replacing it with raw
  messaging.

### Display-mode integration

Read the optional host fields on each render. Declare supported modes in the component manifest.
Any `defaultDisplayMode` must appear in that list. A fullscreen default is a startup preference;
the host determines the actual mode. After collapse, keep the user inline until they explicitly reopen.

Use an accessible component-owned expand control only when fullscreen is available and the current
mode is inline. Pass an expansion callback only when available, as in the adapter above.
Request `requestDisplayModeAsync('fullscreen')`, handle denial or error, and wait for the host's mode.
The host owns collapse. The framework merges host updates and rerenders after
`onHostContextChanged`. Override it only for imperative work and let the framework trigger render.

## Verification

Test retained roots, teardown, theme and mode changes, state preservation and iframe styles.
Verify unused inputs are absent, tool descriptions and property schemas match visible effects,
and canonical starters match the authored agent. Cover host acceptance, denial and collapse, with
no mode request when fullscreen is unavailable. Test that context snapshots update and deduplicate
as the visible state changes, and that only explicit user actions send follow-ups where provided.

If the solution produces an agent ZIP, inspect the generated plugin and compare embedded
agent files with the intended source and current package bytes. Use the authenticated Copilot
Workbench and the actual Copilot host for routing, display-mode, CSP, focus and screen-reader gates.
Distinguish component-only redeployment from initial or changed baseline-agent synchronization.

## References

- [Component and agent configuration](https://learn.microsoft.com/en-us/sharepoint/dev/spfx/copilot/component-and-agent-configuration)
- [Display modes](https://learn.microsoft.com/en-us/sharepoint/dev/spfx/copilot/displaymode)
- [Provide Copilot with context](https://learn.microsoft.com/en-us/sharepoint/dev/spfx/copilot/provide-context-to-copilot)
- [Access data](https://learn.microsoft.com/en-us/sharepoint/dev/spfx/copilot/access-data)
- [Development and deployment](https://learn.microsoft.com/en-us/sharepoint/dev/spfx/copilot/development-and-deployment)
