import vincle from "@vincle/eslint-plugin";

export default [
  {
    files: ["**/*.ts", "**/*.tsx"],
    languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } },
    plugins: {
      "@vincle": vincle,
    },
    rules: {
      ...vincle.configs.recommended.rules,
    },
  },
];
