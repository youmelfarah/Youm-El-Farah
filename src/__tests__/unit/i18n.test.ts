import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import ts from "typescript";
import { describe, expect, it } from "vitest";
import { localizeHref, stripLocale } from "@/i18n/config";
import { en } from "@/i18n/en";
import { createT } from "@/i18n/translate";

const ARABIC = /[\u0600-\u06FF]/;

function sources(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) return /__tests__|styleguide|i18n$/.test(file) ? [] : sources(file);
    return /\.tsx?$/.test(file) && !/site-header|language-switcher/.test(file) ? [file] : [];
  });
}

/** Every literal key passed to t(), plus every string in the content files. */
function usedKeys(): string[] {
  const keys: string[] = [];
  for (const file of sources("src")) {
    const content = file.split(path.sep).join("/").startsWith("src/content/");
    const tree = ts.createSourceFile(file, fs.readFileSync(file, "utf8"), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
    const visit = (node: ts.Node) => {
      if (content && (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node))) keys.push(node.text);
      if (ts.isCallExpression(node) && node.expression.getText() === "t") {
        const first = node.arguments[0];
        if (first && ts.isStringLiteral(first)) keys.push(first.text);
      }
      ts.forEachChild(node, visit);
    };
    visit(tree);
  }
  return keys.map((key) => key.replace(/&quot;/g, '"').replace(/\s+/g, " ").trim()).filter((key) => ARABIC.test(key));
}

describe("translations", () => {
  it("has English for every string the site translates", () => {
    expect([...new Set(usedKeys().filter((key) => en[key] === undefined))]).toEqual([]);
  });

  it("leaves no Arabic in English values", () => {
    expect(Object.values(en).filter((value) => ARABIC.test(value))).toEqual([]);
  });

  it("keeps the same placeholders", () => {
    const holes = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort().join();
    const bad = Object.entries(en).filter(([ar, value]) => holes(ar) !== holes(value) && ar !== "{0} {1}");
    expect(bad).toEqual([]);
  });

  it("fills placeholders and translates messages built at runtime", () => {
    const t = createT("en");
    expect(t("{0} من 5 نجوم", 4)).toBe("4 out of 5 stars");
    expect(t("وصلتِ للحد الأقصى للتقييمات (3 تقييمات خلال 24 ساعة)")).toBe("You've reached the review limit (3 reviews in 24 hours)");
    expect(createT("ar")("الرئيسية")).toBe("الرئيسية");
    expect(t("Studio Nora")).toBe("Studio Nora");
  });
});

describe("localized links", () => {
  it("prefixes Arabic only and never twice", () => {
    expect(localizeHref("/services?q=1", "ar")).toBe("/ar/services?q=1");
    expect(localizeHref("/ar/services", "ar")).toBe("/ar/services");
    expect(localizeHref("/ar/services", "en")).toBe("/services");
    expect(localizeHref("/", "ar")).toBe("/ar");
    expect(localizeHref("https://wa.me/1", "ar")).toBe("https://wa.me/1");
    expect(stripLocale("/en/account")).toBe("/account");
    expect(stripLocale("/arabic")).toBe("/arabic");
  });
});

describe("text direction", () => {
  // Two copies mean two React contexts: menus would ignore the provider and stay left-to-right.
  it("shares one @radix-ui/react-direction with the Radix components", () => {
    const root = createRequire(path.resolve("package.json"));
    const ours = root.resolve("@radix-ui/react-direction");
    for (const name of ["@radix-ui/react-select", "@radix-ui/react-dropdown-menu", "@radix-ui/react-tabs"]) {
      expect(createRequire(root.resolve(name)).resolve("@radix-ui/react-direction")).toBe(ours);
    }
  });
});
