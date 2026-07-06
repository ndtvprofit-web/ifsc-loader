/**
 * Mock file for core.ts just to satisfy imports.
 * In the actual NDTV Profit app, this file already exists and manages Next.js server actions / fetches.
 */
export async function serverFetch<T>(url: string, options?: RequestInit & { tags?: string[], revalidate?: number }): Promise<T> {
  const res = await fetch(url, {
    next: {
      tags: options?.tags,
      revalidate: options?.revalidate,
    },
    ...options,
  });

  if (!res.ok) {
    throw new Error(`Failed to fetch: ${res.statusText}`);
  }

  return res.json() as Promise<T>;
}

export const swrFetcher = async (url: string) => {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Failed to fetch: ${res.status}`);
  }
  return res.json();
};
