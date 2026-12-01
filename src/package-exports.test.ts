import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// Each subpath export must point at a module the build emits, so a host can import it alone.
describe("package exports", () => {
  const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8")) as { exports: Record<string, { import: string; types: string }> };
  const source = (dist: string) => new URL(`../${dist.replace(/^\.\/dist\//, "src/").replace(/\.js$/, ".ts")}`, import.meta.url);

  it.each(Object.entries(pkg.exports))("%s has a source module", (_, e) => {
    expect(existsSync(source(e.import))).toBe(true);
    expect(e.types).toBe(e.import.replace(/\.js$/, ".d.ts"));
  });

  it("offers the sniff alone", async () => {
    expect(pkg.exports["./sniff"]?.import).toBe("./dist/formats/sniff.js");
    const sniff = await import("./formats/sniff");
    expect(sniff.isScorePdf(new TextEncoder().encode("%PDF-1.7\n/BaseFont /Leland"))).toBe(true);
  });
});
