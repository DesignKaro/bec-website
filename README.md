# The Black Lantern Clinic

## Automatic WordPress publication

Run `npm ci` and `npm run package` once for a code release. This produces two matching archives in `downloads/`. Each release generates a new signing pair. Install the two archives together. Keep the plugin ZIP private and outside the public website directory.

1. Extract `website.zip` into the main site's web root, including `.htaccess`, `bec-publish.php`, and all service subdirectories. The main host needs PHP with OpenSSL and write access for PHP to the website root and service folders. Keep HTTPS enabled. Exclude HTML and the publishing endpoint from any forced CDN caching.
2. Update the existing BEC Site Manager plugin at the WordPress subdomain with `bec-site-manager.zip`. Keep one copy active. Do not use the defaults reset button. The WordPress host needs OpenSSL and outbound HTTPS to the main site.
3. Open BEC Site Manager as an administrator and wait for “The website HTML is up to date.” The first load publishes the current settings. For later edits, simply save the form. Verify an edit in the public page source as well as on the page.

After a save, the admin browser renders all public sitemap routes with React. WordPress verifies the administrator, nonce and current revision, signs the batch and posts it to the main site. The receiver verifies the signature, stages the files, then replaces each HTML file by rename. It writes the homepage last as a revision marker. The HTML carries the same data React uses on startup. Existing browser tabs still check the public API for changes.

If the save page closes early, the next administrator dashboard page resumes pending work. Delivery retries twice on transient errors. For persistent failures check that both packages are from the same release, the server clocks agree, the endpoint accepts POST, PHP can write the directories and the hosts permit the request size. An unsigned POST should return 403. The endpoint accepts batches up to 4 MiB.

Use `npm run build` and `npm run preview` for a local static preview. A plain build excludes the publishing endpoint. Use the paired archives for deployment. Reinstall both packages when changing routes, templates or code. Content edits require no rebuild.

---

# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend enabling type-aware lint rules by installing `oxlint-tsgolint` and editing `.oxlintrc.json`:

```json
{
  "$schema": "./node_modules/oxlint/configuration_schema.json",
  "plugins": ["react", "typescript", "oxc"],
  "options": {
    "typeAware": true
  },
  "rules": {
    "react/rules-of-hooks": "error",
    "react/only-export-components": ["warn", { "allowConstantExport": true }]
  }
}
```

See the [Oxlint rules documentation](https://oxc.rs/docs/guide/usage/linter/rules) for the full list of rules and categories.
