# SPFx Adaptive Card Extensions

## Scope

Use this guide for Adaptive Card Extensions (ACEs) hosted on Viva Connections dashboards and
other surfaces supported by the selected ACE and card profile.

## Mandatory rules

- Use the supported ACE template and preserve the generated manifest/component ID. Use the
  card layout and Adaptive Card schema supported by the declared host rather than assuming
  browser DOM or web part rendering behavior.
- Keep the Card View focused and use a registered Quick View for drill-down where applicable.
  Keep visible values, actions and Quick View state tied to the same typed service data.
- Validate action inputs and permissions. Keep repeated action delivery safe and show the
  real result. For consequential actions, use an explicit confirmation where the workflow requires it.

## Workflow

1. Choose a Card View template and confirm the available actions, card sizes and host support.
2. Define state and registration for each Card View and Quick View. Wire actions, loading,
   empty and failure states, and use the specific host's accessibility affordances.
3. Develop on a supported test page and verify the installed component on the intended
   Viva Connections dashboard. Run [validation](validation.md) for the package and host.

## Verification

Test Card View content and actions for each supported size, open and close Quick Views,
and verify selected state and refresh behavior. Cover failures, repeated actions, keyboard
interaction and supported desktop/mobile surfaces. Validate cached fallback behavior if
the ACE uses card caching.

## References

- [Build an Adaptive Card Extension](https://learn.microsoft.com/en-us/sharepoint/dev/spfx/viva/get-started/build-first-sharepoint-adaptive-card-extension)
- [Advanced Card View functionality](https://learn.microsoft.com/en-us/sharepoint/dev/spfx/viva/get-started/advanced-card-view-functionality)
- [Supported extensibility platforms](https://learn.microsoft.com/en-us/sharepoint/dev/spfx/supported-extensibility-platforms-overview)
