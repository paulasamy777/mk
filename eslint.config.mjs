import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

/**
 * SRS golden rules enforced by lint (see PROJECT_RULES.md):
 *  - Spelling is "installment", never "instalment".
 *  - "Ticket Tribe" is never shown to families.
 *  - No white text on yellow.
 */
const WRONG_SPELLING = "/instalment/i";
const HIDDEN_BRAND = "/ticket\\s*tribe/i";
const WHITE_ON_YELLOW = "/(bg-yellow[^\"'`]*text-white|text-white[^\"'`]*bg-yellow)/";

const goldenRules = {
  files: ["src/**/*.{ts,tsx}"],
  rules: {
    "no-restricted-syntax": [
      "error",
      ...["Literal", "JSXText"].flatMap((node) => [
        { selector: `${node}[value=${WRONG_SPELLING}]`, message: 'Spell it "installment" (SRS golden rule 4).' },
        { selector: `${node}[value=${HIDDEN_BRAND}]`, message: "Never show Ticket Tribe to families (WEB-11, 1.4)." },
        { selector: `${node}[value=${WHITE_ON_YELLOW}]`, message: "Yellow always uses dark text: text-on-yellow (UX-02)." },
      ]),
      { selector: `TemplateElement[value.raw=${WRONG_SPELLING}]`, message: 'Spell it "installment".' },
      { selector: `TemplateElement[value.raw=${HIDDEN_BRAND}]`, message: "Never show Ticket Tribe to families." },
      { selector: `Identifier[name=${WRONG_SPELLING}]`, message: 'Spell it "installment" in identifiers too.' },
    ],
  },
};

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  goldenRules,
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts"]),
]);

export default eslintConfig;
