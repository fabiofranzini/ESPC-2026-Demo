# SPFx web parts

## Scope

Use this guide for client-side web parts on SharePoint pages and for SPFx web parts exposed
through supported Microsoft Teams tab or personal-app hosts.

## Mandatory rules

- Use the generated web part adapter and preserve its manifest ID, defaults and declared
  `supportedHosts`. Change host exposure deliberately and verify each declared host.
- Keep instance configuration in typed web part properties. When authors need configuration,
  use `getPropertyPaneConfiguration()` and preserve meaningful defaults and stored properties
  from earlier versions. Validate user input and test reactive or non-reactive behavior as configured.
- Mount views under the web part's own element. On React 18 reuse its root across renders and
  unmount it in `onDispose()`. Clean up local observers and listeners. Adapt the current theme and
  honor the web part's actual container width.

## Workflow

1. Select the supported host and scaffold or inspect the existing adapter and manifest.
2. Add or update properties, defaults, localized labels and property migrations where needed.
   Keep configuration separate from internal UI selection and data-service contracts.
3. Use a SharePoint test page and the SPFx developer toolbar for local debugging. If the manifest
   also declares Teams hosts, use their documented tab or personal-app deployment path.
4. Follow [UI engineering](ui.md) and [validation](validation.md).

## Verification

On a real SharePoint page, exercise add, edit, save, reopen and remove. Verify existing page
instances, multiple instances, property-pane updates, varying column widths, theme changes and
teardown. If Teams hosts are declared, verify registration and launch from each declared Teams
surface with the intended permissions and app package.

## References

- [Client-side web parts](https://learn.microsoft.com/en-us/sharepoint/dev/spfx/web-parts/overview-client-side-web-parts)
- [Property pane configuration](https://learn.microsoft.com/en-us/sharepoint/dev/spfx/web-parts/basics/integrate-with-property-pane)
- [Expose web parts in Teams](https://learn.microsoft.com/en-us/sharepoint/dev/spfx/build-for-teams-expose-webparts-teams)
