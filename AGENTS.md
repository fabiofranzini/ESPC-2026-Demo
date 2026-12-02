# Repository instructions

My Day is a read-only SPFx sample. Preserve the generated component identity, the single
`MyDayTool` tool, and its supported `focus` values. Keep starter prompts, tool properties and
packaged agent definitions aligned. Read [the My Day profile](docs/engineering/my-day.md) before
changing this sample.

## Select the applicable guides

Open [SPFx engineering](docs/engineering/spfx.md) before changing any SPFx code or configuration.
Read every relevant guide before editing a solution that combines artifact types or hosts.

| Work | Read before editing |
| --- | --- |
| Rendered UI or shared UI primitives | [UI engineering](docs/engineering/ui.md) |
| SharePoint web part or SPFx web part hosted in Teams | [Web parts](docs/engineering/web-parts.md) |
| SharePoint extension or list/search customization | [Extensions](docs/engineering/extensions.md) |
| Adaptive Card Extension or Viva Connections dashboard card | [Adaptive Card Extensions](docs/engineering/adaptive-card-extensions.md) |
| Shared SPFx library component and its consumers | [Library components](docs/engineering/libraries.md) |
| Copilot component, tool, starter, bridge or declarative agent | [Copilot UX](docs/engineering/copilot-ux.md) |
| Demo, mock data, screenshots or public sample | [Samples and showcases](docs/engineering/samples.md) |
| Testing, packaging, deployment or release evidence | [Validation](docs/engineering/validation.md) |

For other SPFx topics, consult the [repository's SPFx skill](.agents/skills/spfx/SKILL.md) and
open the references relevant to the task. Use the project's pinned versions when applying
the skill's guidance.

## Project contracts

- See [todo.md](todo.md) for product scope, decisions and acceptance gates. Its current SPFx
  1.24.2 entry takes precedence over historical entries. Use `package.json`, its lockfile and the
  manifests for actual versions, commands and host capabilities.
- Keep artifact identities and use the supported scaffold and lifecycle for each host. Preserve
  state on passive host updates. Use the documented Copilot bridge and respect available display
  modes. Keep My Day mock data behind its service interface and keep settings session-only.
- Use `npm ci` to restore dependencies, `npm start` for local development and `npm run build` for
  the clean production tests and package audits. For visual changes use `npm run capture:visual`
  as documented in [My Day verification](docs/engineering/my-day.md#verification).
- Verify changes in the applicable host and report checks that require tenant access separately.
  Keep intentional evidence and deployment packages according to the project policy.

The files under `copilot/` configure the deployed agent. They are part of the application.
