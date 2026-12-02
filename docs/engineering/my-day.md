# My Day sample profile

## Scope

Use this guide for the My Day sample in this repository. [The project tracker](../../todo.md)
owns the accepted scope and release gates. Its current SPFx 1.24.2 entry supersedes the
historical RC0, React 17 and placeholder-property notes.

## Mandatory rules

- Preserve the generated identity and the single composed, read-only `MyDayTool`. The optional
  `focus` selects a visible facet of that same experience. The supported values are `summary`,
  `meetings`, `tasks`, `news`, `mail` and `plan`. The default is `summary`. The old `message`
  property was removed. Keep the tool schema, starter targets, source agent instructions and
  packaged output aligned.
- Use the pins in [package.json](../../package.json). This sample uses SPFx 1.24.2, React
  and ReactDOM 18.3.1, Fluent UI v9, Griffel and Heft. Keep one retained `createRoot` per host
  element and unmount before base teardown. Declare children explicitly on wrapper props.
  DOM tests use client roots and `act` from React with the act environment enabled.
- Preserve drill-down and other transient UI state on passive changes to theme, dimensions and
  display mode. Pass the host document to Griffel. Respect the available host display modes
  and use the documented Copilot bridge for host communication.
- Keep mocks behind the existing data-service interface. Preserve deterministic planning in the
  Copilot UI component and session-only settings. The expanded SharePoint web part can call
  Work IQ REST directly with the dashboard snapshot for read-only planning. Any local task toggle stays in demo state. Prompt
  invocations must not complete tasks, alter meetings, send mail or perform other external writes.
  Live Graph data, PnPjs and PnP controls are outside the current scope.
- Reuse the dashboard views and data services from both adapters. The web part declares
  `SharePointWebPart` and `TeamsPersonalApp`. Teams opens the dashboard directly. The Work IQ
  and Foundry panels are available in both web part hosts. The title is a page property, dashboard
  preferences are session-scoped, and the chat draft and transcript live in the mounted instance.

## Workflow

1. Read the [current tracker](../../todo.md), [Copilot UX rules](copilot-ux.md) and relevant
   shared guides. Keep the sample's single-tool contract when applying the Copilot showcase
   patterns.
2. When changing a visible facet, cross-check the actual tool schema, the [canonical starters](../../config/conversation-starters.json),
   the [runtime agent instructions](../../copilot/instruction.txt) and demo documentation.
3. Keep approved deployment packages and intentional evidence only. Generated/debug output
   and the local agent hotfix fingerprint stay ignored.

## Verification

- Restore with `npm ci` and run `npm run build` for changes requiring a package. The build
  runs dependency validation, clean production tests, production packaging, and generated
  plugin and package-output audits.
- For visual work, run `npm run capture:visual` and inspect the changed views. Capture builds the
  harness first. Use `npm run build:visual` when you only need to prepare the harness. Cover retained
  roots, teardown, theme and mode changes, deterministic focus planning and all six supported
  focuses as appropriate.
- Treat authenticated Copilot routing, CSP, focus restoration and host screen-reader behavior
  as separate release gates. Local tests, browser captures and package audits can provide
  evidence for their own scope.

## References

- [My Day README and existing validation evidence](../../README.md)
- [Validation and packaging](validation.md)
- [Copilot UX components](copilot-ux.md)
