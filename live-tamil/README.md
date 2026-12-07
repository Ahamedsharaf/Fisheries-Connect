# BlueNet Tamil translations

The files in this folder are the Tamil interface overlay deployed to the current
BlueNet Cloudflare Worker on 7 December 2026. The overlay translates known
interface strings and published FAQ text locally in the browser when Tamil is
selected. It does not send customer input to a translation service. Form option
values remain in their original language so that existing flows continue to use
the same values.

The live Worker was created from the existing deployed version, retaining its
assets, bindings, scheduled handler and backend. The overlay was appended to the
existing JavaScript asset response; the HTML script URL also has a new cache
revision. `translations.json` is substituted for the placeholder in `overlay.js`
when deploying the Worker update.

The main branch of this repository predates the current live site. Do not deploy
that branch as a replacement for production without first recovering and
reconciling the newer production changes. New or changed content requires new
dictionary entries; names and arbitrary customer-entered content may remain in
their original language.
