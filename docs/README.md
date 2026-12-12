# qx-typed-basecoatui

This static TypeScript web app combines a SIAS Online demo shell with reusable Basecoat UI controls. It builds on jbaron's qx-typed demo, which shows how to use the qooxdoo browser runtime from TypeScript. This project keeps that startup pattern and adds a searchable sidebar, tabbed pages, account and help dialogs, and a responsive layout. [Upstream qx-typed repository](https://github.com/jbaron/qx-typed)

- [Getting started](getting-started.md) covers previewing the checked-in bundle, rebuilding it, and serving the app.
- [Architecture and extension guide](architecture.md) covers startup, navigation, pages, UI components, and theming.
- [SIAS navigation outline](../SIAS_NAV.md) lists the original menu structure. The route definitions in [AppPages.ts](../src/components/AppPages.ts) describe what the sidebar uses at runtime.

The app opens on the Welcome tab. **Files → General → Campuses** opens a dedicated sample page with a heading. Most other entries open placeholders. The account and login screens are UI demos with hard-coded user details and no backend or session handling. Confirming logout shows the fullscreen login form, which currently has no working sign-in action. Reload the app to return to the main layout.
