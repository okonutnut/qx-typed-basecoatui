# Architecture and extension guide

## Startup and code map

[`index.html`](../index.html) loads the vendored qooxdoo runtime, followed by `lib/application.js` as a classic script after qooxdoo. The TypeScript source uses shared script scope, and [`qooxdoo.d.ts`](../src/qooxdoo.d.ts) supplies ambient `qx` types. `qx.registry.registerMainMethod(qooxdooMain)` registers the startup function with qooxdoo, which calls it with the standalone application when the runtime is ready.

| Location | Responsibility |
| --- | --- |
| [application.ts](../src/application.ts) | Passes the qooxdoo root, demo configuration, callbacks, and route definitions to `AppManager` and starts the app. |
| [AppConfig.ts](../src/components/AppConfig.ts) and [AppManager.ts](../src/components/AppManager.ts) | Define and merge defaults, choose the logo, build the page factory map, and switch between the main shell and fullscreen login layout. |
| [AppPages.ts](../src/components/AppPages.ts) and [Layout.ts](../src/components/Layout.ts) | Build the sidebar from a nested route tree. The shell includes searchable navigation, a compact desktop sidebar, a modal navigation window below 768 CSS pixels, and a tab view. |
| [BasePage.ts](../src/components/BasePage.ts) and [pages/](../src/pages/) | Provide page widgets and a base class with debounced viewport measurements. The qooxdoo examples include the native theming showcase under Tools. |
| [dialogs/](../src/dialogs/) | Provides the confirmation, help, and account dialogs using native qooxdoo windows. |

## Add a sidebar page

1. Create a page class under `src/pages/` that extends `BasePage`. Use [CampusPage](../src/pages/campus-page.ts) as a starting point for a simple qooxdoo layout. For responsive layout changes, override `_onResize()` and call `super._onResize()` before reading the updated measurements.
2. In `AppPages.ROUTE_DEFINITIONS`, add a leaf under the appropriate group or replace an existing `PlaceholderPage` factory. For example, after defining `RoomDirectoryPage`, use `{ label: "Room Directory", iconName: "door-open", element: () => new RoomDirectoryPage() }`.
3. Rebuild, refresh, and select the page from the sidebar. `AppManager` collects factories from `element`. `AppPages` filters hidden entries and keeps leaves that supply a page or action. `MainLayout` creates a widget when its tab opens and reuses the tab while it is open.

Use a unique label for each page across the entire tree. The factory map and tab lookup all use the display label as the key, so duplicate labels in different groups can resolve to the same factory or tab. For an optional `iconName`, use the filename stem of an SVG in [`resource/app/icons/`](../resource/app/icons/). Qooxdoo loads the SVG as an image from the configured icons directory.

## Work with controls and theme tokens

Use qooxdoo widgets for controls and layout. The sidebar uses native buttons, images, a text field, and an account menu. Its hover, focus, and selected styles are defined in the [qooxdoo theme](../src/pages/qooxdoo/showcase-theme.ts).

The theme extends the active qooxdoo theme with application colors, decorations, and appearances. Open **Tools → Qooxdoo Theming** to preview the themed buttons and text field.
