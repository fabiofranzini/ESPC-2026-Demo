# SPFx engineering

## Scope

Read this guide for every SPFx code or configuration change. Use the guide for each artifact and
declared host alongside it. The product brief and tracker own scope. The actual manifests,
package files and lockfile own the project target.

## Mandatory rules

<a name="rule-section-1"></a>

- **G1 - Use the adapter for the declared host.** Use the generated Copilot Component adapter for Copilot
UX. Web parts use their own lifecycle and property pane. In a mixed solution preserve all approved
generated hosts and share UI or business logic behind their respective adapters.
- **G2 - Use the target's supported toolchain.** SPFx 1.24 uses Heft and its rig. Preserve supported legacy
Gulp on older targets unless migrating the toolchain is in scope. Use the project's own scripts.
- **G11 - Generate approved artifacts with a supported target-specific scaffold.** The user approves the
final catalog. Generate each artifact with its final name at the owning phase. For this project's
Copilot target, use the pinned SharePoint Yeoman generator. Never imitate a scaffold through file copies.
- **G12 - Component names and generated identities are immutable.** Generate each component with its
  final folder/class name. Never rename it, repurpose another scaffold, transfer a GUID, or evolve a
  placeholder into a differently named intent.

- Keep release-coupled generator, runtime, rig, build and lint packages aligned with the target.
  Check the supported Node.js version, React baseline where used, TypeScript and the lockfile.
  Generator metadata alone does not establish a successful upgrade.
- Use supported APIs and context for each host. Separate adapters, reusable services and views.
  Validate configuration and external inputs. For live services, request only the permissions
  required, respect the user's access and expose loading, empty and error states. The mock-first
  and offline defaults in [samples](samples.md) apply to demo scopes.
- Use supported SharePoint and Microsoft Graph clients for the host. A PnPjs dependency is a
  project choice. In Copilot use the documented brokered clients, and only adopt wrappers after
  verifying that they work with the declared host and authentication flow.

## Workflow

1. Inspect `package.json`, its lockfile, `.yo-rc.json`, the rig or Gulp config, the component manifests
   and registration. Check the deployment environment and the intended change against the target's
   version and supported hosts.
2. For a new artifact, use an official scaffold verified for that target and artifact. Use the
   pinned Yeoman generator for Copilot UX in this repository. Where the Microsoft SPFx CLI has a
   supported template for the chosen target, compare its documented template and pin before use.
   For an upgrade, scaffold a comparison project of the target version before reconciling coupled
   packages and settings. Preserve existing solution and component IDs and supported hosts.
3. Implement logic behind the host adapter. Keep render and host changes idempotent. Scope any
   new dependencies and permissions to the intended behavior. For an existing solution preserve
   compatible choices and build scripts.
4. Follow [validation and packaging](validation.md) and the target host's guide.

## Verification

Verify resolved versions and dependency integrity in a clean restore where relevant. Check that the
manifest, bundles, solution registration and package describe the intended artifacts, and that
existing callers and hosts remain supported. Run the documented checks and record any host checks
that require access or consent.

## References

- [Development environment and toolchain](https://learn.microsoft.com/en-us/sharepoint/dev/spfx/set-up-your-development-environment)
- [SharePoint Framework CLI and templates](https://learn.microsoft.com/en-us/sharepoint/dev/spfx/toolchain/sharepoint-framework-cli)
- [Supported extensibility platforms](https://learn.microsoft.com/en-us/sharepoint/dev/spfx/supported-extensibility-platforms-overview)
- [SPFx skill references](../../.agents/skills/spfx/SKILL.md)
