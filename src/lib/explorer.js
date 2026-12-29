// The public address of the block explorer CypherScan.
//
// This is the ONE value to set when the public testnet opens. It is empty until
// then. The status page, the CSP meta tag (src/layouts/Base.astro) and the file
// dist/_headers (astro.config.mjs) all come from it.
//
// Write the origin only, for example "https://explorer.example.org".
// No path and no slash at the end.
export const EXPLORER_ORIGIN = "";

// A wrong value must stop the build. It must not reach the CSP.
// Plain http is for a test on this computer only.
if (
  EXPLORER_ORIGIN !== "" &&
  !/^(https:\/\/[a-z0-9-]+(\.[a-z0-9-]+)+|http:\/\/(localhost|127\.0\.0\.1))(:\d{1,5})?$/.test(EXPLORER_ORIGIN)
) {
  throw new Error("EXPLORER_ORIGIN must be an https origin, with no path and no slash at the end");
}
