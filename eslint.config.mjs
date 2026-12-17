import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import jsxA11y from "eslint-plugin-jsx-a11y";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // eslint-config-next only wires up 5 narrow ARIA-attribute rules (all as
  // "warn"). The full recommended ruleset below (errors) is what actually
  // catches missing alt text, unlabeled form controls, and keyboard-access
  // issues — the things Section 508 / WCAG 2.1 AA compliance cares about.
  // (Only the rules are spread in, not `plugins` — eslint-config-next
  // already registers its own "jsx-a11y" plugin instance under that name.)
  { rules: jsxA11y.flatConfigs.recommended.rules },
  {
    // shadcn's generated Label primitive takes its association (htmlFor /
    // nested control) entirely from the call site, which this rule can't
    // see from the primitive's own definition. Verify associations by hand
    // at each call site instead of here.
    files: ["src/components/ui/**"],
    rules: { "jsx-a11y/label-has-associated-control": "off" },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
