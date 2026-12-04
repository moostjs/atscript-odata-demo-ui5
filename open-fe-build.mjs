// The build's second step. @sap/open.fe ships its Fiori elements libraries already built, and some of their modules
// come only in their bundles, so `ui5 build` leaves them out (package.json) and they are copied into dist as they are.
// Then resources/sap-ui-version.json, which Fiori elements reads when it starts, lists every library in dist:
// `ui5 build` writes that file only when it builds every library itself.
import { cpSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";

const openFe = dirname(createRequire(import.meta.url).resolve("@sap/open.fe/package.json"));
for (const library of ["core", "macros", "navigation", "placeholder", "templates"]) {
  const from = join(openFe, "packages", `sap.fe.${library}`, "src");
  cpSync(from, "dist/resources", { recursive: true, filter: (path) => !/\.tsx?$/.test(path) });
}

const read = (path) => JSON.parse(readFileSync(path, "utf8"));
const libraries = readdirSync("dist/resources", { recursive: true })
  .filter((path) => path.endsWith("manifest.json"))
  .map((path) => read(join("dist/resources", path)))
  .filter((manifest) => manifest["sap.app"]?.type === "library")
  .map((manifest) => ({
    name: manifest["sap.app"].id,
    version: manifest["sap.app"].applicationVersion.version,
    manifestHints: { dependencies: { libs: manifest["sap.ui5"]?.dependencies?.libs ?? {} } },
  }));
const app = read("dist/manifest.json")["sap.app"];
writeFileSync(
  "dist/resources/sap-ui-version.json",
  JSON.stringify({ name: app.id, version: app.applicationVersion.version, libraries }, null, 2),
);
