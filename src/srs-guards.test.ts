import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * SRS golden rules that a code review can miss, checked over the whole source tree:
 * spelling "installment" (rule 4), never name Ticket Tribe to families (WEB-11), colors only
 * through tokens, and never white text on yellow (UX-02).
 */
const ROOT = join(process.cwd(), "src");

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return files(path);
    return /\.(tsx?|css)$/.test(name) && !name.endsWith(".test.ts") ? [path] : [];
  });
}

const sources = files(ROOT).map((path) => ({ path: relative(process.cwd(), path), text: readFileSync(path, "utf8") }));

function offenders(test: (text: string, path: string) => boolean): string[] {
  return sources.filter(({ text, path }) => test(text, path)).map(({ path }) => path);
}

describe("SRS golden rules", () => {
  it('always spells "installment"', () => {
    expect(offenders((text) => /instalment/i.test(text))).toEqual([]);
  });

  it("never names the payment partner brand in UI code", () => {
    // The production domain is the only allowed mention, and it is never shown as text.
    expect(offenders((text, path) => /ticket\s*tribe/i.test(text) && !path.endsWith("config/site.ts"))).toEqual([]);
  });

  it("never puts white text on yellow", () => {
    expect(offenders((text) => /bg-yellow[^"'`]*text-white|text-white[^"'`]*bg-yellow/.test(text))).toEqual([]);
  });

  it("uses color tokens, not raw hex, in components", () => {
    const allowed = ["src/app/globals.css", "src/app/layout.tsx", "src/features/site/seo/og.tsx"];
    expect(
      offenders((text, path) => !allowed.includes(path.replaceAll("\\", "/")) && /#[0-9a-fA-F]{6}\b/.test(text)),
    ).toEqual([]);
  });
});
