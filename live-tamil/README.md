# BlueNet Tamil translations

The files in this folder are the Tamil interface overlay deployed to the current
BlueNet Cloudflare Worker on 7 December 2026. The overlay translates known
interface strings, published FAQs and current public page content locally in the
browser when Tamil is selected. It does not send customer input to a translation
service. Form option values remain in their original language so that existing
flows continue to use the same values. The HTML prevents automatic browser
translation from re-translating the site's own Tamil version.

The live Worker was created from the existing deployed version, retaining its
assets, bindings, scheduled handler and backend. The overlay was appended to the
existing JavaScript asset response; the HTML script URL also has a new cache
revision. `translations.json` is substituted for the placeholder in `overlay.js`
when deploying the Worker update. `patch-worker.mjs` documents the guarded
changes applied to the version that was live before the checkout update;
`add-price-version-guard.mjs` documents the final incremental price guard.

Checkout offers pickup and delivery, with seller confirmation. The existing
seller delivery fee remains in use. Whole fish has no preparation surcharge;
cleaning is LKR 100 per kg and cutting is LKR 200 per kg. The browser and server
use the same rates, and a stale checkout page must refresh before submitting an
order containing cleaned or cut items. A green confirmation appears only after
the app receives a successful checkout response. Market cards display the
listing's seller name.

The main branch of this repository predates the current live site. Do not deploy
that branch as a replacement for production without first recovering and
reconciling the newer production changes. New or changed content requires new
dictionary entries; names and arbitrary customer-entered content may remain in
their original language.
