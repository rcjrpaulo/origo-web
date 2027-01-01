import { expect, vi } from 'vitest';

export const currentPath = () => useRouter().currentRoute.value.path;

/** Waits for the navigation to end at `path` (the pages load on demand) */
export async function waitForRoute(path: string) {
  await vi.waitFor(() => expect(currentPath()).toBe(path), {
    timeout: 15_000,
  });
}
