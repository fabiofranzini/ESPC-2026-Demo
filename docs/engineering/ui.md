# SPFx UI engineering

## Scope

Use this guide for changes to a rendered surface. Apply the React, Fluent and Griffel sections
to compatible hosts using that stack. For Adaptive Cards, use the declared card schema and carry
over the applicable accessibility and behavior checks.

## Mandatory rules

- **G3 - Match React to the target scaffold.** SPFx 1.24 uses React/ReactDOM 18.3.1 and compatible
types. For React 18 use a persistent client root per mounted container and dispose it in the adapter's
cleanup hook. Functional views remain the baseline. A class error boundary is appropriate with React 18.
Effects, subscriptions and async work must be idempotent and cleaned up.
- **G4 - Use Fluent UI v9 and Griffel for new React UI where compatible.** Compose existing
  primitives and use theme tokens and `makeStyles`. Preserve defaults of supported host frameworks and
compatible existing implementations.
- **G9 - Accessibility & reduced-motion are requirements, not extras** ([responsiveness](#rule-section-14), [accessibility](#rule-section-15)).
- **G14 - Visualization serves decisions.** D3 and Vega/Vega-Lite may provide high-fidelity charts,
  but every chart needs a decision question, accessible equivalent, deterministic data, and measured
  bundle/runtime cost ([motion](#rule-section-13)–[build and packaging](validation.md#rule-section-17)).
- **G15 - No decorative controls.** Every visible control changes records, grouping, chart geometry,
  calculations, selected evidence, draft values, or workflow stage. Remove controls that cannot yet
  fulfill their label. Static context is text, not a disabled/fake selector.
- **G16 - Share mechanics, not domain meaning.** Shared headers, actions, queue mechanics, validation
  shells, and receipt shells are encouraged. Information bodies, review evidence, review fields,
  consequences, confirmation commands, and receipt details remain operation-specific.
- **G17 - Review exactly what was edited.** Every visible/editable form value shown in review or receipt
  comes from the same live draft state. No hard-coded review labels that can drift from a selector.
- **G18 - Host-document styling is mandatory.** Griffel/Fluent styles render into
  `context.domElement.ownerDocument` through `RendererProvider`; parent-document style injection is not
  sufficient for Copilot Workbench ([iframe styling](#rule-section-8-1)).
- **G20 - Semantic states are consistent end to end.** Pending/warning is amber, approved/success is
  green, and rejected/blocked/error is red in decision draft, receipt, and updated queue. Pair color
  with text/icon/data semantics; color is never the only signal.

## Workflow

<a name="rule-section-8"></a>

### 8. Theming (Fluent v9)

- **Single provider.** Derive tokens from the current host theme. Copilot supplies light/dark
  metadata and uses `webLightTheme`/`webDarkTheme`. SharePoint web parts should adapt the current
  SharePoint theme and semantic colors as supported by their host. Keep the provider stable.

<a name="rule-section-8-1"></a>

#### 8.1. Host-document Griffel renderer

- **Target the component document.** For iframe or other-document hosts resolve
  `context.domElement.ownerDocument` in the adapter. Pass it to a stable Griffel renderer, the
  `RendererProvider` and `FluentProvider`. Invoke style hooks in descendants of that boundary and
  keep styles and portals in the same document. Keep the provider stable across host updates.

  ```tsx
  import { createDOMRenderer, RendererProvider } from '@griffel/react';

  const renderer = React.useMemo(
    () => createDOMRenderer(props.targetDocument),
    [props.targetDocument]
  );
  return (
    <RendererProvider renderer={renderer} targetDocument={props.targetDocument}>
      <FluentProvider theme={props.theme} targetDocument={props.targetDocument}>
        {props.children}
      </FluentProvider>
    </RendererProvider>
  );
  ```

- **Tokens only.** No hex/rgb for text. On brand surfaces use `colorNeutralForegroundOnBrand`.
- **Test the actual boundary.** Render into a secondary `Document`, verify generated Griffel style
  buckets appear there, and verify theme and mode changes preserve user state.
- **Verify token names in the live target document.** An undefined CSS custom property invalidates an
  entire gradient. Inspect computed styles for workspace accents in light/dark modes; never assume a
  Fluent token exists because a similarly named token exists.

<a name="rule-section-13"></a>

### 13. Motion & first impression

- **First-render quality gate.** Before scaling beyond the representative slice, the first settled frame
  MUST show the product identity, current scope/persona, immediate business question, decisive visual,
  relevant people, and next action without scrolling or explanatory copy. Compare it side by side with
  the named reference at equivalent inline and full-screen widths. If the new screen has materially less
  hierarchy, depth, media, information density, or visual specificity, stop and improve the shared system.
- **Purposeful gradients and depth.** Define one domain-specific multi-stop brand gradient for the main
  hero/navigation relationship and restrained secondary gradients for data fields or selected states.
  Gradients must express brand, progression, risk, or value - never generic decorative blobs. Pair them
  with token-based foregrounds, tested light/dark contrast, restrained `shadow*` elevation, 4-8px radii,
  and clear border hierarchy. A thin rainbow/brand line over otherwise default white panels is not a
  complete visual identity.
- **Polished repeated content.** Lists, queues, milestones, evidence rows, and scenario selectors need
  designed grid tracks, meaningful icon/avatar/status placement, hover/focus/selected states, numeric
  alignment, and row rhythm. Do not ship raw button stacks, undifferentiated text rows, or default control
  groups merely because they are functional.
- Shared `utils/motion.ts` exporting keyframe objects (`fadeIn`, `fadeInUp`).
- **Staggered entrance** for cards/panels and smooth view transitions. Because inline `style` is
  **forbidden by lint**, implement stagger with **static delay classes** in `makeStyles`
  (`delay0..delayN`) + `mergeClasses`, not inline `animationDelay`.
- **Every animation** MUST include a `@media (prefers-reduced-motion: reduce)` guard that disables it.
- D3 transitions use the same reduced-motion signal and render their final state immediately when
  motion is reduced. Motion explains changed state; it is never required to read exact values.

<a name="rule-section-14"></a>

### 14. Layout & responsiveness

- **Fluid width:** root fills `100%` of the host iframe; `boxSizing: 'border-box'`, `minWidth: 0`; no
  fixed pixel width. Treat ~320px as the narrow end.
- **Route-specific composition:** choose stable grid tracks, aspect ratios, and min/max constraints for
  each decision surface. Do not force every route into the same auto-fit card grid.
- **Dashboard-specific composition:** every primary workspace gets an intentional default dashboard
  with several coordinated information regions. Do not require users to cycle a route dropdown to see
  basic scope health, money, work, exceptions, and actions that belong together.
- **Adaptive navigation:** horizontal tabs and vertical rails are both valid. Choose based on workspace
  count, label length, workflow, and chart-width needs. Preserve one workspace model across responsive
  orientation changes and provide correct `tablist`/`tab` semantics or equivalent navigation landmarks.
- **Large / projector displays:** step the content `maxWidth` up via `@media (min-width: …)` (e.g.
  1280 → 1440 → 1680px) so big screens use the canvas.
- **Full-screen use of space:** dashboards should gain columns, analytical width, comparison context,
  or adjacent decision panels as space increases. Cap compact inline previews at realistic inline width;
  do not cap the full operational dashboard to that same width.
- **Isolated experiences:** isolated full-screen roots still follow mobile/desktop/keynote constraints,
  but they do not inherit shared operational navigation or mutate its saved route/filter state.
- Use cards only for repeated entities, approvals, modals, or genuinely bounded tools. Do not nest
  cards or turn full-width sections and every chart into floating cards. Maps, Sankey flows, radial
  views, comparison canvases, and timelines may use unframed analytical space.

<a name="rule-section-15"></a>

### 15. Accessibility & visual finish

- **Pixel review is mandatory before breadth and release.** Inspect representative screenshots at 100%
  and 200% for image crop/focal point, type hierarchy, density, whitespace, alignment, elevation,
  gradient quality, chart framing, selected/hover/focus affordances, and keynote readability. Inspect
  narrow captures for text or badges clipped by an ancestor with `overflow: hidden`; a passing
  `document.scrollWidth` check does not prove that content is visible.
- **Reject generic composition.** A screen fails visual review when its domain could be changed by
  swapping labels: repeated pale cards, uniform KPI tiles, default buttons/inputs, arbitrary icon use,
  flat text lists, and one generic chart are not a purpose-designed agent experience. Require at least
  one domain-specific composition or visualization and one meaningful people/media treatment where the
  workflow involves humans.
- **Dark-mode contrast:** token-based throughout; no hard-coded text colors; audit badges, rings,
  banners, and any brand surfaces.
- **Real links:** external links use `target="_blank"` **and** `rel="noopener noreferrer"`.
- **Empty / light-day states** must be positive and intentional ("You're all caught up on important
  mail.", "No meetings today - enjoy the open calendar.").
- **Iconography:** make it meaningful and domain-specific; status, risk, approval, budget, and capacity
  icons reinforce visible labels rather than decorating the surface.
- Provide `aria-label`s on icon-only controls; decorative visuals use `aria-hidden`.
- Every D3/Vega chart has a visible insight sentence and keyboard-reachable table/list equivalent.
  Tooltips supplement labels and never contain the only exact value. Color, area, link width, angle,
  geography, proximity, or animation is never the sole carrier of meaning.

<a name="rule-section-16"></a>

### 16. Visualization and optional UI libraries

- **D3 visualization modules** - use the smallest set required for the approved chart: selection,
  scale, shape, hierarchy, Sankey, geo, zoom, array, or time formatting. Wrap imperative rendering in
  React components with deterministic teardown; do not let D3 own application state.
- Keep pure D3 geometry functions separate from React rendering. Unit-test scale domains, generated
  paths, coordinates, bar dimensions, signed waterfall accumulation, hierarchy shares, and projection
  output. React consumes those results and owns marks, keyboard behavior, selection, labels, tables, and
  lifecycle. This makes visual logic testable without a browser and prevents D3 from owning UI state.
- Use stable business domains when comparisons must remain visually comparable. A per-dataset `extent`
  can normalize materially different scenarios into the same path; add a test proving changed business
  inputs change the expected path/coordinates and preserve comparable axes. Use dynamic extents only when
  intentional and label the changing domain.
- Prefer reusable typed React chart components for recurring forms (trend/area, capacity bars,
  waterfall, progress donut, bubbles, treemap, Sankey). D3 computes scales/layout/paths; React owns
  data, selection, events, accessible names, and lifecycle.
- Do not hand-position data marks with CSS when an installed chart/layout module can encode the values.
  Use `scale*`, `pie`/`arc`, `hierarchy`/`treemap`, or `sankey` so geometry is derived from data.
- Metric/grouping controls supply materially different arrays, hierarchy shares, paths, group headings,
  and narratives. Add tests that compare geometry/data identities before and after selection.
- Separate comparison series enough to read them. Preserve established values/endpoints, but avoid
  overlapping actual/forecast paths that visually collapse into one line.
- Every SVG uses `role="img"`, a metric-specific `aria-label`, `<title>`, `<desc>`, visible exact values
  where practical, and a neighboring textual insight. Interactive marks support keyboard activation.
- For geographic questions, use `d3-geo` (or an approved equivalent), a real projection, and bundled
  local TopoJSON/GeoJSON. Provide selectable keyboard-reachable marks and an exact table/list. Never fetch
  tiles or geography at runtime, and never call a bubble plot on a blank rectangle a map.
- After chart integration, run the tenant-free browser harness immediately. TypeScript cannot detect
  Griffel runtime rule failures, blank SVG paths, broken topology, clipped labels, wrapped metric badges,
  sign-formatting errors, or duplicate modules. Treat console style warnings as failures and inspect the
  actual pixels before adding another chart.
- **Vega/Vega-Lite** - optional for declarative analytical views where it reduces custom code. Bundle
  specifications and geography locally; never fetch runtime map tiles or specifications.

- **PnP React controls** can be used when the scenario requires them and the declared host and
  dependency versions support them. Prefer focused imports. Property pane controls are applicable to
  hosts with a property pane. Consult [SPFx engineering](spfx.md) before adding live data dependencies.

<a name="rule-section-17-2"></a>

#### 17.2. Lint / Griffel gotchas (learned - avoid these)

- **No inline `style={{…}}` by this playbook's convention.** Use `makeStyles` classes; for dynamic values
  like stagger delay, use discrete static classes. Enforce the convention in the sample lint/source audit
  instead of assuming the base SPFx lint preset rejects inline styles.
- If lint visits authored review-harness TypeScript, give it a dedicated no-emit tsconfig and
  include that project in ESLint. Ignore only generated review bundles, not authored harness source.
- If preserving an older Fluent v9 profile, validate its resolved motion packages in a clean
  production bundle. Zava's `9.54.0` profile requires the reference `@fluentui/react-motion@9.16.1`
  compatibility pin; a successful type check alone does not catch missing runtime exports.
- **No `background` shorthand** in `makeStyles` (Griffel) → use `backgroundImage` (+ `backgroundColor`).
- Do not mix a border shorthand in a base Griffel style with `borderColor` in a nested state such as
  `:disabled`; override the complete `border` declaration in that state. Disabled controls must pair
  native `disabled` semantics with visibly muted token-based foreground, background, border, and cursor.
- **Dot-notation** preferred → object keys used with dot access must be valid identifiers (avoid
  hyphenated keys you then index with `['…']`).
- Animations use `animationName` with **inline keyframe objects**; reference shared keyframes from
  `utils/motion.ts`.
- Keep component functions formatted across readable lines. Long single-line JSX makes structural
  patches ambiguous and increases the chance of inserting fragments into neighboring functions.
- For generated/minified legacy lines, use exact one-occurrence replacements only after verifying the
  match count is exactly one. Never run an unbounded repository-wide replacement.
- After the first structural edit, compile immediately before another edit. If a patch corrupts a
  boundary, recover the smallest owning function from the last compiled state/session evidence; do not
  continue stacking edits on malformed JSX.
- Manual code edits use the repository patch tool. Formatting/bulk generation may use approved scripts;
  scripts must be deterministic and rerunnable.

## Verification

Exercise the normal host entry points in each declared theme and supported viewport. Verify
keyboard interaction, meaningful control effects, announcements, focus, reduced motion and zoom.
Where applicable, exercise multiple instances, iframe style insertion, host updates and cleanup.
For a showcase, capture the approved representative views and inspect the rendered pixels.

## References

- [React 18 in SPFx](https://learn.microsoft.com/en-us/sharepoint/dev/spfx/react-18-upgrade)
- [Theme and design for the Copilot canvas](https://learn.microsoft.com/en-us/sharepoint/dev/spfx/copilot/theme-and-design)
- [Validation and packaging](validation.md)
