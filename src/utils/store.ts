type Update<T> = (change: (prev: T) => T) => void;

type StoreOptions<T> = {
  /** Runs once, on first subscribe. Apply what was loaded through `update`. */
  load: (update: Update<T>) => Promise<void>;
  /** Runs when `load` succeeds, then after every change. Never before, so defaults can't overwrite saved data. */
  save?: (state: T) => void;
};

/**
 * A minimal external store for `useSyncExternalStore`, for state that is loaded asynchronously.
 * Create one per component instance with `useState(() => createStore(...))`.
 */
export function createStore<T>(initialState: T, { load, save }: StoreOptions<T>) {
  let state = initialState;
  let loadStarted = false;
  let loaded = false;
  const listeners = new Set<() => void>();

  const update: Update<T> = (change) => {
    const next = change(state);
    if (Object.is(next, state)) return;
    state = next;
    listeners.forEach((listener) => listener());
    if (loaded) save?.(state);
  };

  return {
    update,
    getSnapshot: () => state,
    // React subscribes after mount and never during a static render, so this is a safe place to start I/O.
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      if (!loadStarted) {
        loadStarted = true;
        // A rejected load leaves `loaded` false, so nothing is saved over data that couldn't be read.
        void load(update).then(() => {
          loaded = true;
          save?.(state);
        });
      }
      return () => {
        listeners.delete(listener);
      };
    },
  };
}
