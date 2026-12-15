// Works from file:// in Chrome: classic scripts only (no modules), no inline script/eval/network.
export const CONTENT_SECURITY_POLICY =
  "default-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'; connect-src 'none'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self'; media-src 'none'; object-src 'none'";