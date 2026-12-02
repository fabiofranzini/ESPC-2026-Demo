# SPFx library components

## Scope

Use this guide for an independently deployed SPFx library shared by multiple consuming
components. For code shared within a single solution, use the project's normal module and
bundle boundaries unless independent deployment is required.

## Mandatory rules

- Preserve the generated library identity and use the versioned public exports as the
  consumer contract. Keep host adapters and host-specific lifecycles with the consumers.
- Declare the library dependency in the consumer's package configuration and verify the
  built consumer manifest resolves the intended component. SPFx can load only one version of a given
  library in a tenant at a time. Coordinate library and consumer changes with that constraint.
- Check the public API and behavior against existing callers before changing types or exports.
  Keep dependency and bundle costs measurable and avoid recreating host runtimes in the library.

## Workflow

1. Define the shared API, the consuming solutions and the deployment order.
2. Scaffold or inspect the library and publish its typed exports. Build and package the
   library and the consumers with the supported toolchain.
3. Audit the manifests and test in the target app catalog scope. Rehearse upgrades with
   the currently deployed consumers before changing the library version available in the tenant.

## Verification

Verify both newly built and already deployed consumers where supported by the change.
Check exported behavior, load order, package identity and the failure when a required
library is absent. Record the deployment dependency and any coordinated rollout requirement.

## References

- [SPFx library component model](https://learn.microsoft.com/en-us/sharepoint/dev/spfx/library-component-overview)
- [Validation and packaging](validation.md)
