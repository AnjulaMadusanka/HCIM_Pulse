const fabric = require('@umijs/fabric');

module.exports = {
  ...fabric.prettier,
  trailingComma: "es5",
  tabWidth: 2,
  semi: true,
  singleQuote: true,
  jsxBracketSameLine: true,
  bracketSpacing: true,
  printWidth: 90,
};
