'use client';

import { useCallback, useEffect, useState } from 'react';

const EVENT = 'lab:params';

/**
 * One setting for the prototypes, kept in the address (?type=serif, ?fx=halo) so a link or a
 * reload shows the same thing. It reads and writes the URL directly, which Next keeps in sync.
 */
export function useLabParam<T extends string>(name: string, fallback: T, allowed: readonly T[]): [T, (value: T) => void] {
  const [value, setValue] = useState<T>(fallback);

  useEffect(() => {
    const read = () => {
      const raw = new URLSearchParams(window.location.search).get(name) as T | null;
      setValue(raw && allowed.includes(raw) ? raw : fallback);
    };
    read();
    window.addEventListener(EVENT, read);
    window.addEventListener('popstate', read);
    return () => {
      window.removeEventListener(EVENT, read);
      window.removeEventListener('popstate', read);
    };
    // `allowed` is a constant list at every call site
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [name, fallback]);

  const set = useCallback(
    (next: T) => {
      const url = new URL(window.location.href);
      if (next === fallback) url.searchParams.delete(name);
      else url.searchParams.set(name, next);
      window.history.replaceState(window.history.state, '', url);
      window.dispatchEvent(new Event(EVENT));
    },
    [name, fallback],
  );

  return [value, set];
}

/** the current query string, kept current, for links that should carry the settings along */
export function useLabSearch(): string {
  const [search, setSearch] = useState('');
  useEffect(() => {
    const read = () => setSearch(window.location.search);
    read();
    window.addEventListener(EVENT, read);
    window.addEventListener('popstate', read);
    return () => {
      window.removeEventListener(EVENT, read);
      window.removeEventListener('popstate', read);
    };
  }, []);
  return search;
}

export const TYPES = ['grotesk', 'serif'] as const;
export type TypeChoice = (typeof TYPES)[number];
