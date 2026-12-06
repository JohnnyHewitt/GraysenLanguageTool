import { useEffect, useState } from 'react';
import { APP_NAME, type HealthResponse } from '@glt/shared';
import { describeHealth, fetchHealth } from './api';

export function App() {
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchHealth()
      .then(setHealth)
      .catch((e: unknown) => setError(e instanceof Error ? e.message : String(e)));
  }, []);

  return (
    <main style={{ fontFamily: 'system-ui, sans-serif', padding: '2rem' }}>
      <h1>{APP_NAME}</h1>
      <p>{describeHealth(health, error)}</p>
    </main>
  );
}
