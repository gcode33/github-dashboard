import NodeCache from 'node-cache';

// Data is cached for 2 minutes by default
export const cache = new NodeCache({ stdTTL: 120 });

export function cached<T>(
  key: string,
  fetcher: () => Promise<T>,
  ttl?: number
): Promise<T> {
  const hit = cache.get<T>(key);
  if (hit !== undefined) return Promise.resolve(hit);
  return fetcher().then(data => {
    cache.set(key, data, ttl ?? 120);
    return data;
  });
}
