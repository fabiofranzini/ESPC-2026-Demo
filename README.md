# My Day - Daily cockpit for SharePoint, Teams and Copilot

![SPFx](https://img.shields.io/badge/version-1.24.2-green.svg) ![Node](https://img.shields.io/badge/Node.js-22.x-339933.svg) ![React](https://img.shields.io/badge/React-18.3.1-61DAFB.svg) ![Data](https://img.shields.io/badge/Data-Mockup-2D9CDB.svg) ![Modes](https://img.shields.io/badge/Modes-inline%20%2B%20fullscreen-5B3EE8.svg)

## Summary

**My Day** is an SPFx 1.24.2 sample with a Copilot UX component and a web part for modern SharePoint pages and Teams personal apps. The shared dashboard shows the next meeting, tasks and news. SharePoint and Teams provide **Plan my day** through Work IQ and **Ask my day** through a Microsoft Foundry Prompt Agent.

The same React component renders in two modes inside the Copilot canvas:

- a compact **inline** card, and
- an immersive **full-screen** dashboard with a **"Plan my day"** focus assistant and a **settings** drawer.

The sample ships with **mocked data** so anyone can deploy and demo in minutes. The shared `IMyDayDataService` supplies the view models, and its mappers prepare the data layer for a future Microsoft Graph / SharePoint provider.

![Concept mockup](./assets/introduction.png)

_Inline (left) + full-screen (right)._

For repository development and artifact-specific guidance, see [AGENTS.md](./AGENTS.md).

## Screenshots & demo

- [3-minute business and vision demo](./My-Day-3-Minute-Demo.md)
- [5-minute developer and architecture demo](./My-Day-5-Minute-Technical-Demo.md)

### Inline

![Inline screenshot](./assets/screenshot-inline.png)

### Full screen

![Full-screen screenshot](./assets/screenshot-fullscreen.png)

### Settings (session-persisted)

![Settings panel](./assets/screenshot-settings.png)

### Dark mode

![Dark mode](./assets/screenshot-dark.png)

### Focused starter experiences

![Next-meeting starter opens the focused agenda](./assets/screenshot-meetings.png)

![Due-today starter opens local task review](./assets/screenshot-tasks.png)

![Plan starter opens a read-only local focus briefing](./assets/screenshot-plan.png)

### SharePoint web part

![My Day compact web part in a narrow SharePoint column simulation](./ux-review/evidence/sharepoint-compact-light.png)

![My Day dashboard in the simulated SharePoint dialog](./ux-review/evidence/sharepoint-dialog-light.png)

### Teams personal app

![Teams dashboard chat in dark mode with simulated Foundry activity](./ux-review/evidence/teams-foundry-chat-dark-summary.png)

## Used SharePoint Framework Version

![version](https://img.shields.io/badge/version-1.24.2-green.svg)

## Applies to

- [SharePoint Framework](https://aka.ms/spfx) 1.24.2 (modern SharePoint web part and Copilot UX component)
- [Microsoft Copilot](https://www.microsoft.com/microsoft-365/copilot)
- [Microsoft 365 tenant](https://docs.microsoft.com/sharepoint/dev/spfx/set-up-your-developer-tenant) with the SharePoint App Catalog

> Get your own free development tenant by subscribing to the [Microsoft 365 developer program](http://aka.ms/o365devprogram)

## Prerequisites

- Node.js 22 (22.14 or later), 24, or 26
- A Microsoft 365 tenant supporting SPFx 1.24 Copilot Components
- SharePoint App Catalog site
- The project-local [Heft](https://heft.rushstack.io/) toolchain restored by npm
- Yeoman + `@microsoft/generator-sharepoint` (only needed to scaffold additional components)

> This solution uses **SPFx 1.24.2**, **React/ReactDOM 18.3.1**, React types **18.3.31 / 18.3.7**,
> and **Heft 1.3.2**. The build verifies the registry hosts in the npm lockfile.

## Solution

- **Solution:** my-day
- **Author:** Vesa Juvonen (Microsoft) | [GitHub](https://github.com/vesajuvonen) |
  [LinkedIn](https://www.linkedin.com/in/vesajuvonen/)

## Version history

| Version | Date     | Comments        |
| ------- | -------- | --------------- |
| Unreleased | December 2, 2026 | Teams personal app and streaming Foundry chat for the SharePoint web part and Teams in solution package 1.0.0.18. |
| 1.1     | October 20, 2026 | SPFx 1.24 RC0, React 18 roots/types, visible starter focus, retained state, fresh visuals and package audits |
| 1.0     | 7.2.2026 | Initial version |

## Disclaimer

**THIS CODE IS PROVIDED _AS IS_ WITHOUT WARRANTY OF ANY KIND, EITHER EXPRESS OR IMPLIED, INCLUDING ANY IMPLIED WARRANTIES OF FITNESS FOR A PARTICULAR PURPOSE, MERCHANTABILITY, OR NON-INFRINGEMENT.**

---

## Minimal Path to Awesome

> **Ready-made package included.** The dashboard loads mock data and invokes Work IQ or Foundry from the corresponding panel. Download the [built solution package](./sharepoint/solution/my-day.sppkg).
>
> To use it, upload and enable `my-day.sppkg` in your tenant **App Catalog**. Add the web part to a modern page, or follow the Copilot agent setup for the Copilot experience.

- Clone this repository
- Ensure that you are at the solution folder (`samples/my-day`)
- In the command-line run:
  - `npm ci`
  - `npm start` - local dev server at `https://localhost:4321`
- Invoke the agent in Copilot and confirm the inline render, expand-to-full-screen, dark/light theming, the **Plan my day** briefing, and the **settings** drawer (toggle temperature units and panel visibility to see the layout re-flow).

Production build, test, and package:

```bash
npm run build
```

Other build commands can be listed using `heft --help`.

### Use My Day on a modern SharePoint page

1. Edit the page, open the web part picker and add **My Day**.
2. Select **Edit web part** and set **Title** in the property pane. Save or publish the page to keep the title.
3. Use the compact cards to open the corresponding details. At a window size of at least **960 × 720 CSS px**, select **Open full view** in the heading to open the dashboard in a dialog that fills 95% of the window in each direction.
4. Close the dialog to return to the same compact view. If the window becomes smaller than the threshold on either axis, the dialog closes and the expansion button is hidden until the window grows again.

Task checks remain local to the mounted web part. Dashboard preferences are isolated per web part instance and survive reloads in the same browser session when session storage is available.

### Use My Day as a Teams personal app

1. Deploy the solution tenant-wide to the SharePoint App Catalog and approve the API permissions for the actions you want to demo.
2. Use **Add to Teams** in the App Catalog to sync the combined package embedded in the solution. The app package contains the personal tab and the Copilot agent.
3. Install **My Day** from your organization's Teams app catalog. Its personal tab opens the dashboard directly and follows the Teams theme.
4. Choose **Plan my day** for the Work IQ plan or **Ask my day** for Foundry. Closing chat interrupts the active stream. The transcript and draft remain available until the web part unmounts.

## Validation and Copilot starter ownership

The single generated **MyDayTool** owns one composed daily cockpit. Its optional `focus` is a visible
facet, not an independently registered business operation. The obsolete, unused `message` input has
been removed. All four starters map to this same component with distinct supported focus values:

| Starter | Tool | Visible focus |
| --- | --- | --- |
| What does my day look like? | `MyDayTool` | `summary` |
| What's my next meeting? | `MyDayTool` | `meetings` |
| What tasks are due today? | `MyDayTool` | `tasks` |
| Help me plan my day and tell me what to focus on first. | `MyDayTool` | `plan` |

News and important-mail questions also support `news` and `mail` focus. Canonical targets are in
[conversation-starters.json](config/conversation-starters.json). A focused prompt never changes host
display mode or performs an external action.

- The test suites cover root reuse and teardown, iframe-owned styles, all six Copilot focuses,
  deterministic planning, SharePoint title configuration, and instance-scoped settings.
- **30 browser states pass** at 340/760/1440 px, light/dark, all six inline focuses, full workspaces,
  focus briefing and settings. [Visual evidence](assets/rc0-visual-evidence.json) is regenerated with
  `npm run capture:visual`. Its `path` fields are relative to the repository root. Published screenshots
  under `assets/` are shared by the README, the PnP gallery, and the evidence report.
- The [SharePoint browser evidence](assets/sharepoint-visual-evidence.json) covers the compact view,
  dialog sizing, keyboard focus, both dimension thresholds and independent instances in light and dark.
- Production build audits GA dynamic MCP discovery, canonical and packaged starters/instructions,
  current hashed JavaScript and the exact embedded/Teams agent ZIP.
- Task checks are local demo state; settings remain browser-session-only. Neither writes to Graph.
- Authenticated Copilot routing, CSP, focus restoration and host accessibility remain separate checks.
  The SharePoint page editing, property pane persistence and section theme also need a tenant smoke test.

## 60-second demo script

A tight, repeatable flow for a live demo. All data is mock, so it works the same every time.

1. **Invoke it** - in Microsoft Copilot, select the **My Day** agent and send: _"What does my day look like?"_ The compact **inline card** renders.
2. **Land the personal hook** (~10s) - call out the greeting using the **real signed-in user's name and photo**, the time-aware sub-line, and the dynamic summary ("You have 3 meetings and 2 high-priority tasks ahead."). Tap a tile (Next meeting / Tasks) to show the inline drill-down, then back.
3. **Expand** (~10s) - click the **expand** control on the greeting card. The **full-screen dashboard** animates in - agenda timeline, tasks completion ring, important mail with face avatars, a news wall with real thumbnails, and the weather card.
4. **The "wow" moment** (~15s) - click **Plan my day**. Watch the assistant "think" and then **stream in** a prioritized, deterministic focus briefing that opens with the user's name and reads as one connected story (prep the Design Review → review the inline-view PR → polish the demo script → reply to Megan).
5. **Show settings shaping the UX** (~15s) - open the **gear** ⚙️. Toggle **°C / °F** and point out the hero weather updating live; uncheck a panel (e.g. **News**) and watch the layout **re-flow**. Note the footnote: settings are stored in this browser **session only**.
6. **Theming** (~10s) - flip the Copilot host to **dark mode** to show the whole experience re-theme instantly.

> Tip: the day is always "today" and time-of-day aware, so the agenda, greeting and Plan my day stay believable whenever you demo.

## Features

My Day demonstrates how to build a rich, theme-aware UX inside the Microsoft Copilot canvas using an SPFx Copilot Component.

This sample illustrates the following concepts:

- **Copilot Component UX** - a `CopilotComponent` (`copilotType: "Ux"`) surfaced as a tool a declarative agent can call, rendering its own React UI inside the Copilot host.
- **Display-mode-aware rendering** - a single root React component selects a dedicated **inline** or **full-screen** view from the host-advertised display mode; inline can request expansion via `requestDisplayModeAsync('fullscreen')`.
- **Shared data service** - the mock `IMyDayDataService` maps Graph-shaped fixtures to the view models used by both hosts. A live provider can reuse these mappers.
- **Theme awareness** - light/dark theme driven by the Copilot host context, using Fluent UI v9 theme tokens (no hardcoded colors).
- **"Plan my day" focus assistant** - a read-only briefing. The Copilot UI component generates it locally. The expanded SharePoint web part asks Work IQ to prioritize the loaded dashboard data.
- **Session-persisted settings** - a settings drawer whose values are **intentionally** stored in the browser session (`sessionStorage`) to show how configuration can shape the dashboard, without any server-side persistence.
- **Dynamic, visibility-driven layout** - the full-screen grid re-flows to the number of visible panels and the available width (3 → 2 → 1) with no fixed breakpoints.

### UX components

Cards · agenda timeline · tasks ring · news wall · quick-action tiles · weather card · Plan my day panel · settings drawer

### Inline experience

Time-aware greeting + next-meeting card + _tasks due today_ summary + top news headline, with drill-down views and an expand-to-full-screen affordance.

### Full-screen experience

Responsive card grid - Agenda (today's timeline), Tasks (checklist + completion ring), Important mail (with sender face avatars), News wall (image cards), a quick-actions row, and a weather card in the hero. A **"Plan my day"** banner opens a prioritized focus briefing, and a **settings** drawer lets the user switch temperature units, edit location, and show/hide panels - all persisted for the browser session and reflected live in the dashboard.

### Settings & session persistence

The settings drawer is **controlled by session-scoped state** (`sessionStorage`), intentionally chosen for the demo so changes survive reloads within the session but are forgotten when it ends:

- **Temperature unit** (°C / °F) - applied live to the hero weather card.
- **Location** (city / country) - illustrative inputs, persisted for the session.
- **Visible panels** - toggles each dashboard panel; the layout re-flows dynamically and at least one panel always stays visible.

### Wireframe

```text
INLINE  ☀ Good morning, Vesa   ▸ Next: Sync 10:00 (12m)   ✓ 3 tasks due   📰 "SPFx Copilot Components ships"

FULL    ┌ Agenda timeline ┐┌ Tasks ◔ ┐┌ News wall ┐
        │  (dynamic grid) ││  Mail   ││ Quick a.  │   + "Plan my day" briefing · settings drawer
        └─────────────────┘└─────────┘└───────────┘
```

## Data source

All business data is **mocked** and served synchronously through `IMyDayDataService`. The demo resolves relative fixture dates into Graph v1.0 payloads before mapping them to the shared view models. Bundled photos, editorial categories, and simulated publish dates are applied as display metadata. A future live provider can reuse the mappers and will require asynchronous loading in the hosts.

The fixture resources correspond to these Microsoft Graph sources:

- user → `/me` + `/me/photo/$value`
- calendar → `/me/events` (or `/me/calendarView`)
- tasks → `/me/todo/lists/{id}/tasks`, with `checklistItems` and `linkedResources` as related resources. [To Do task resource](https://learn.microsoft.com/en-us/graph/api/resources/todotask?view=graph-rest-1.0)
- mail → `/me/messages`. Request `uniqueBody` explicitly with `$select`. [Message resource](https://learn.microsoft.com/en-us/graph/api/resources/message?view=graph-rest-1.0)
- news → `/sites/{site-id}/pages/microsoft.graph.sitePage`. [List site pages](https://learn.microsoft.com/en-us/graph/api/sitepage-list?view=graph-rest-1.0)

The Copilot UI component uses the deterministic `planMyDay(data, now)` function. In the expanded
SharePoint web part, **Plan my day** sends one message directly to Work IQ REST with labeled JSON
blocks for the reference time, agenda, tasks, email, news, and weather.
The web part reads the streamed reply, shows each priority when its reference can be verified,
and fills its rationale as updates arrive.
The panel validates structured references and proposed times against the snapshot and can show an
optional Markdown explanation. It asks Work IQ to use only the snapshot and disables web search.
Work IQ REST does not document a control for disabling enterprise search, and the explanatory
text is model-generated. [Work IQ REST overview](https://learn.microsoft.com/en-us/microsoft-365/copilot/extensibility/work-iq/rest/overview)

To try the SharePoint panel, enable Work IQ and usage-based billing in your tenant, then approve
the delegated `WorkIQAgent.Ask` request for **Work IQ** under **API access** in the SharePoint admin
center after adding the package to the App Catalog. Open the dashboard on a SharePoint page signed
in as an eligible user and select **Plan my day**. The web part calls the API from the browser.
The local visual harness uses a simulated response. [Work IQ tenant setup](https://learn.microsoft.com/en-us/microsoft-365/copilot/extensibility/work-iq/enable-work-iq) · [SPFx API access](https://learn.microsoft.com/en-us/sharepoint/dev/spfx/use-aadhttpclient)

### Foundry chat

The sample uses the `plan-my-day` Responses endpoint in [foundryChatConfig.ts](./src/webparts/myDay/foundry/foundryChatConfig.ts). Approve `user_impersonation` for **Azure Machine Learning Services** in SharePoint **API access** and grant the signed-in user **Foundry Agent Consumer** on the configured agent. The browser sends the current mock dashboard and completed turns to Foundry with `store: false`. Chat shows a waiting indicator until the answer starts streaming, along with agent activity when Foundry emits it. Responses render as Markdown and the chat supports stop and explicit retry.

The **Agent activity** accordion appears only when the endpoint sends a supported summary or tool event. The configured agent uses zero tools. A development probe with the same model router completed three turns without emitting a reasoning summary. The production agent keeps its current settings.

For browser-only scenarios, run `npm run build:visual` and serve the generated `temp/ux-review` directory. Add `?host=teams&chat=summary` to the preview URL. The available `chat` values are `text`, `summary`, `tool`, and `interrupted`. These scenarios pass fixture SSE through the production parser. [Chat browser evidence](./assets/foundry-chat-visual-evidence.json)

## Solution structure

```text
samples/my-day/
  README.md
  todo.md                       # build log / reference checklist for similar samples
  assets/                       # concept mockup, screenshots, demo GIF, face avatars
  config/                       # Heft / SPFx + Copilot agent configuration
  copilot/                      # declarative agent + plugin manifests
  src/
    copilotComponents/
      myDay/
        MyDayCopilotComponent.ts             # entry point (mounts React)
        MyDayCopilotComponent.manifest.json  # component + tools manifest
        MyDayCopilotComponentProperties.ts   # Zod tool-input schema
        components/MyDayApp.tsx # Copilot presentation and context updates
    webparts/
      myDay/                    # SharePoint adapter, title, dialog and property pane
    shared/
      myDay/
        components/             # compact view, dashboard and building blocks
        models/                 # Graph-shaped + UI view models
        services/               # IMyDayDataService, mock service, planMyDay, mappers
        mockData/               # static mock data (meetings, tasks, news, mail, weather…)
        utils/                  # datetime, greeting, session-persisted settings
        useMyDayExperience.ts   # data and view state for one mounted instance
```

## References

- [Getting started with SharePoint Framework](https://docs.microsoft.com/sharepoint/dev/spfx/set-up-your-developer-tenant)
- [Use Microsoft Graph in your solution](https://docs.microsoft.com/sharepoint/dev/spfx/web-parts/get-started/using-microsoft-graph-apis)
- [Heft Documentation](https://heft.rushstack.io/)
- [PnPjs](https://pnp.github.io/pnpjs/)
- [PnP React controls](https://pnp.github.io/sp-dev-fx-controls-react/)
- [Microsoft 365 & Power Platform Community](https://aka.ms/community/home) - Guidance, tooling, samples and open-source controls for your Copilot, Microsoft 365 & Power Platform development

---

> Notice that better pictures and documentation will increase the sample usage and the value you are providing for others. Thanks for your submissions in advance.

<!-- Separate PnP template callouts. -->

> Share your solution with others through the Microsoft 365 Patterns and Practices program to get visibility and exposure. Learn more from the [Microsoft 365 & Power Platform Community](https://aka.ms/community/home).

_Part of the **Copilot UX components** sample gallery - complex UX in the Copilot canvas, powered by SPFx. See [aka.ms/spfx](https://aka.ms/spfx)._

<img src="https://m365-visitor-stats.azurewebsites.net/spfx-copilot-components/samples/my-day" />
