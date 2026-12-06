import { useEffect, useState, type FormEvent } from 'react';
import type { Profile } from '@glt/shared';
import { createProfile, fetchProfiles } from './api';

interface Props {
  onSelect: (profile: Profile) => void;
}

export function ProfilePicker({ onSelect }: Props) {
  const [profiles, setProfiles] = useState<Profile[] | null>(null);
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchProfiles()
      .then(setProfiles)
      .catch((e: unknown) => setError(e instanceof Error ? e.message : String(e)));
  }, []);

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      onSelect(await createProfile(name));
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
  }

  return (
    <section>
      <h2>¿Quién está aprendiendo hoy?</h2>
      <p>Who's learning today?</p>

      {profiles === null && !error && <p>Loading…</p>}

      {profiles && profiles.length > 0 && (
        <ul style={{ listStyle: 'none', padding: 0, display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          {profiles.map((p) => (
            <li key={p.id}>
              <button type="button" onClick={() => onSelect(p)}>
                {p.name}
                {p.level ? ` · ${p.level}` : ''}
              </button>
            </li>
          ))}
        </ul>
      )}

      <form onSubmit={handleCreate} style={{ marginTop: '1rem' }}>
        <label>
          New learner:{' '}
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Name" maxLength={40} />
        </label>{' '}
        <button type="submit" disabled={name.trim().length === 0}>
          Add
        </button>
      </form>

      {error && <p role="alert">{error}</p>}
    </section>
  );
}
