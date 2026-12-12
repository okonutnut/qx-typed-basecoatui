# Getting started

## Preview the checked-in app

Install Node.js with npm, then run the following from the repository root.

```sh
npm ci
npm run serve -- -a 127.0.0.1 -p 8080 -c-1
```

Open <http://127.0.0.1:8080/>. The server reads the checked-in `lib/application.js` bundle and resolves qooxdoo, Basecoat, and icon assets relative to the site. The `-c-1` option disables HTTP caching during development. Stop the server with Ctrl+C.

## Build after editing TypeScript

The `build` and `watch` scripts invoke `npx tsc`, while [`package.json`](../package.json) declares only the static server. Use an explicit compiler package and version. The command below uses TypeScript 5.9.3 for the single-file `outFile` build and overrides the checked-in `ignoreDeprecations` value for that compiler. The first run requires access to the npm registry or a populated npm cache.

```sh
npx --yes --package=typescript@5.9.3 tsc --ignoreDeprecations 5.0
```

To rebuild as files change, run this in a second terminal while the server is running.

```sh
npx --yes --package=typescript@5.9.3 tsc --ignoreDeprecations 5.0 --watch --preserveWatchOutput
```

The compiler reads `src/**/*.ts` via [`tsconfig.json`](../tsconfig.json) and writes `lib/application.js`. Refresh the browser after a successful build. Add `--noEmit` to the one-time command to check types without changing the bundle.

## Check a change in the browser

1. Reload and check that the Welcome tab and sidebar appear.
2. Open **Files → General → Campuses**. Check that the page opens in a tab and selecting it again focuses the existing tab. Close and reopen it.
3. Use sidebar search to find the page, then resize the browser below 768 CSS pixels and verify that the navigation button opens the sidebar drawer.

If the browser still shows the old UI, check that the compiler updated `lib/application.js` and that the server is running from the repository root. For missing styles or icons, inspect failed requests in the browser's Network panel.

## Serve on a static host

Build the TypeScript, then publish `index.html`, `theme.css`, `lib/application.js`, `manifest.webmanifest`, and `resource/` with their relative paths intact. The application navigates between in-page tabs and needs no server-side route rewrites. The HTML links the web app manifest. [`sw.js`](../sw.js) is present, but the app does not register it, so offline caching is inactive.
