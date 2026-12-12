// Astro config for coding4conservation.org (static output). Mirrors what the Jekyll build produced:
//  - output goes to _site, so wrangler.jsonc (assets.directory) and the CI dry run don't change;
//  - format "file" emits mentors.html (served at /mentors by Workers' html_handling), like Jekyll did;
//  - outbound links get ?ref=<hostname> after the build (src/integrations/outbound-ref.mjs).
import { defineConfig } from "astro/config";
import outboundRef from "./src/integrations/outbound-ref.mjs";

export default defineConfig({
  site: "https://coding4conservation.org",
  output: "static",
  outDir: "_site",
  trailingSlash: "ignore",
  build: { format: "file" },
  integrations: [outboundRef()],
});
