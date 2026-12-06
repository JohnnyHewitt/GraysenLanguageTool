import { useEffect, useState } from 'react';
import { APP_NAME, type Profile } from '@glt/shared';
import { fetchProfile } from './api';
import { ProfilePicker } from './ProfilePicker';
import { loadSelectedProfileId, saveSelectedProfileId } from './selectedProfile';

export function App() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [restoring, setRestoring] = useState(() => loadSelectedProfileId() !== null);

  useEffect(() => {
    const id = loadSelectedProfileId();
    if (id === null) return;
    fetchProfile(id)
      .then(setProfile)
      .catch(() => saveSelectedProfileId(null))
      .finally(() => setRestoring(false));
  }, []);

  function select(p: Profile | null) {
    setProfile(p);
    saveSelectedProfileId(p?.id ?? null);
  }

  return (
    <main style={{ fontFamily: 'system-ui, sans-serif', padding: '2rem', maxWidth: 640, margin: '0 auto' }}>
      <h1>{APP_NAME}</h1>
      {restoring ? (
        <p>Loading…</p>
      ) : profile ? (
        <section>
          <p>¡Hola, {profile.name}! 👋</p>
          <button type="button" onClick={() => select(null)}>
            Switch learner
          </button>
        </section>
      ) : (
        <ProfilePicker onSelect={select} />
      )}
    </main>
  );
}
