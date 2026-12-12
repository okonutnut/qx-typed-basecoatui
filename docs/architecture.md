# Architecture and extension guide

## Startup and code map

[`index.html`](../index.html) loads the vendored Basecoat CSS and JavaScript, the Tailwind browser script, the app theme, and the qooxdoo runtime. It loads `lib/application.js` as a classic script after qooxdoo. The TypeScript source uses shared script scope, and [`qooxdoo.d.ts`](../src/qooxdoo.d.ts) supplies ambient `qx` types. `qx.registry.registerMainMethod(qooxdooMain)` registers the startup function with qooxdoo, which calls it with the standalone application when the runtime is ready.

| Location | Responsibility |
| --- | --- |
| [application.ts](../src/application.ts) | Passes the qooxdoo root, demo configuration, callbacks, and route definitions to `AppManager` and starts the app. |
| [AppConfig.ts](../src/components/AppConfig.ts) and [AppManager.ts](../src/components/AppManager.ts) | Define and merge defaults, choose the logo, build the page factory map, and switch between the main shell and fullscreen login layout. |
| [AppPages.ts](../src/components/AppPages.ts) and [Layout.ts](../src/components/Layout.ts) | Build the sidebar from a nested route tree. `MainLayout` handles sidebar search and selection, the navbar, a compact sidebar on desktop, a drawer below 768 CSS pixels, and the tab view. |
| [BasePage.ts](../src/components/BasePage.ts) and [pages/](../src/pages/) | Provide page widgets and a base class with debounced viewport measurements. `pages/basecoat/` and `pages/qooxdoo/` contain component examples that the current sidebar does not register. |
| [components/ui/](../src/components/ui/) and [dialogs/](../src/dialogs/) | Provide reusable `Bs*` controls and the app's confirmation, help, and account dialogs. |

## Add a sidebar page

1. Create a page class under `src/pages/` that extends `BasePage`. Use [CampusPage](../src/pages/campus-page.ts) as a starting point for a simple qooxdoo layout. For responsive layout changes, override `_onResize()` and call `super._onResize()` before reading the updated measurements.
2. In `AppPages.ROUTE_DEFINITIONS`, add a leaf under the appropriate group or replace an existing `PlaceholderPage` factory. For example, after defining `RoomDirectoryPage`, use `{ label: "Room Directory", iconName: "door-open", element: () => new RoomDirectoryPage() }`.
3. Rebuild, refresh, and select the page from the sidebar. `AppManager` collects factories from `element`. `AppPages` filters hidden entries and drops leaves without a matching factory. `MainLayout` creates the widget on first selection, reuses the open tab, and drops the cached widget reference when the tab closes.

Use a unique label for each page across the entire tree. The factory map, page cache, and tab lookup all use the display label as the key, so duplicate labels in different groups can resolve to the same factory or tab. For an optional `iconName`, use the filename stem of an SVG in [`resource/app/icons/`](../resource/app/icons/). [`InlineSvgIcon`](../src/components/InlineSvgIcon.ts) fetches the SVG from the configured icons directory and embeds it inline.

## Work with controls and theme tokens

Qooxdoo widgets handle layout and application events. Many `Bs*` wrappers render Basecoat-styled markup through `qx.ui.embed.Html` and expose qooxdoo events or methods for page code. For example, [`BsButton`](../src/components/ui/Button.ts) exposes `onClick()` and the `execute` event. Its [example page](../src/pages/basecoat/button-page.ts) shows button variants and sizes. Use [`HtmlUtils`](../src/utils/HtmlUtils.ts) when interpolating text or attribute values into HTML templates.

Edit [`theme.css`](../theme.css) to update light and dark tokens. It maps the project tokens to Tailwind `--color-*` variables. [`AppColors`](../src/app-colors.ts) reads those variables with fallbacks so widgets in the qooxdoo shell use the same palette.
