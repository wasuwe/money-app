import { useSyncExternalStore } from 'react';

const subscribe = () => () => {};

// During server rendering useSyncExternalStore uses the server snapshot,
// and on the client it uses the client snapshot — no setState in an effect needed.
export function useClientOnlyValue<S, C>(server: S, client: C): S | C {
  return useSyncExternalStore<S | C>(
    subscribe,
    () => client,
    () => server
  );
}
