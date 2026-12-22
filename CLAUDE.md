@AGENTS.md

## No `useEffect`

`useEffect` and `useLayoutEffect` are banned and ESLint enforces it. Use derived state, event handlers, `useSyncExternalStore` (see `src/utils/store.ts` for async load and save), `useMemo`, or a lazy `useState` initializer. expo-router's `useFocusEffect` is allowed only when something truly depends on navigation focus; comment why at the call site.
