// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

const NO_EFFECTS_MESSAGE =
  'useEffect and useLayoutEffect are banned in this repo. Use derived state, event handlers, ' +
  "useSyncExternalStore, useMemo, a lazy useState initializer, or (for navigation focus only) expo-router's useFocusEffect.";

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ['dist/*'],
  },
  {
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            { name: 'react', importNames: ['useEffect', 'useLayoutEffect'], message: NO_EFFECTS_MESSAGE },
          ],
        },
      ],
      'no-restricted-syntax': [
        'error',
        {
          selector: "MemberExpression[object.name='React'][property.name=/^use(Layout)?Effect$/]",
          message: NO_EFFECTS_MESSAGE,
        },
      ],
    },
  },
]);
