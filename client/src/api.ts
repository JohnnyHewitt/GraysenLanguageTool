import type { HealthResponse } from '@glt/shared';

export async function getJson<T>(path: string): Promise<T> {
  const res = await fetch(path);
  if (!res.ok) throw new Error(`${path} failed: ${res.status}`);
  return (await res.json()) as T;
}

export const fetchHealth = () => getJson<HealthResponse>('/api/health');

export function describeHealth(health: HealthResponse | null, error: string | null): string {
  if (error) return `Server unreachable: ${error}`;
  if (!health) return 'Connecting…';
  return `${health.greeting} (server ${health.status})`;
}
