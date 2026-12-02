# SharePoint Framework extensions

## Scope

Use this guide for extensions to modern SharePoint pages, lists, libraries and search. Confirm
that the target release and environment support the extension type before scaffolding.

## Mandatory rules

- Use the supported extension base class, registration and host context. Preserve the
  extension ID and scope registration to the intended sites, lists, fields or content types.
- Use documented host APIs and placeholders. SharePoint's internal DOM and CSS are not
  integration APIs. Dispose views, handlers, placeholders and subscriptions through the owning
  lifecycle.
- Keep list, form and search actions consistent with effective user permissions. Validate
  data before writes and follow the host's supported completion and error paths.

## Workflow

| Extension | Implement and register at the appropriate boundary |
| --- | --- |
| Application Customizer | Use supported page placeholders. Handle placeholders becoming available or being disposed during navigation. |
| Field Customizer | Associate it with the field. Render and clean up each cell through the field lifecycle. |
| List View Command Set | Associate commands with the intended list or library configuration. Derive command availability from the current selection and permissions. |
| Form Customizer | Associate the relevant content type and form modes. Use the supported new, edit and display lifecycles and honor save or cancel. |
| Search Query Modifier | Enable it at site or site-collection scope and configure a custom SharePoint search results page for the site collection. Apply the smallest intended query change and preserve required filters and security trimming. |

Use the extension-specific host to debug first, then validate the deployed registration and
scope with [the production package checks](validation.md).

## Verification

Verify that the extension appears and runs where installed, including navigation between
eligible and ineligible surfaces. Test placeholder disappearance, recycled cells, empty and
multi-row selections, save/cancel or changed/unchanged queries as applicable. Include the
permission and cleanup paths for the selected extension.

## References

- [SPFx extensions and supported extension types](https://learn.microsoft.com/en-us/sharepoint/dev/spfx/extensions/overview-extensions)
- [Search Query Modifier registration and deployment](https://learn.microsoft.com/en-us/sharepoint/dev/spfx/building-search-extensions)
- [SPFx templates and target selection](https://learn.microsoft.com/en-us/sharepoint/dev/spfx/toolchain/sharepoint-framework-cli)
