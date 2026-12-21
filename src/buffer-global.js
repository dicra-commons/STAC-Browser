// @apidevtools/json-schema-ref-parser probes every resource it loads with
// `Buffer.isBuffer(data)` - unguarded, so a missing Buffer throws a
// ReferenceError instead of returning false, and dereferencing queryable
// schemas in the search filter fails.
//
// vite-plugin-node-polyfills used to inject this global. It was dropped
// because it drags node-stdlib-browser -> crypto-browserify -> elliptic into
// the tree (6 advisories) while shipping none of it. The `buffer` package is
// the same browser implementation without that baggage.
//
// This lives in its own module, imported before ./init in main.js: ES imports
// are hoisted, so a plain assignment in main.js would run *after* the whole
// ./init graph had already been evaluated.
//
// No `process` shim is needed - every process reference in the bundle is
// typeof-guarded. See the `path` alias note in vite.config.js for the rest.
import { Buffer } from "buffer";

globalThis.Buffer = globalThis.Buffer ?? Buffer;
