import { useEffect, useState } from 'react';
import { APP_NAME, type Profile } from '@glt/shared';
import { fetchProfile } from './api';
import { GrammarDrill } from './GrammarDrill';
import { ProfilePicker } from './ProfilePicker';
import { PronunciationPractice } from './PronunciationPractice';
import { loadSelectedProfileId, saveSelectedProfileId } from './selectedProfile';
import { VocabReview } from './VocabReview';

type Screen = 'home' | 'vocab' | 'grammar' | 'speak';

export function App() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [restoring, setRestoring] = useState(() => loadSelectedProfileId() !== null);
  const [screen, setScreen] = useState<Screen>('home');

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
    setScreen('home');
    saveSelectedProfileId(p?.id ?? null);
  }

  let content;
  if (restoring) content = <p>Loading…</p>;
  else if (!profile) content = <ProfilePicker onSelect={select} />;
  else if (screen === 'vocab') content = <VocabReview profile={profile} onDone={() => setScreen('home')} />;
  else if (screen === 'grammar') content = <GrammarDrill profile={profile} onDone={() => setScreen('home')} />;
  else if (screen === 'speak') content = <PronunciationPractice profile={profile} onDone={() => setScreen('home')} />;
  else
    content = (
      <section className="card">
        <p className="prompt">¡Hola, {profile.name}! 👋</p>
        <p className="muted">What would you like to practice?</p>
        <div className="actions">
          <button type="button" className="primary" onClick={() => setScreen('vocab')}>
            Vocabulario
          </button>
          <button type="button" className="primary" onClick={() => setScreen('grammar')}>
            Verbos
          </button>
          <button type="button" className="primary" onClick={() => setScreen('speak')}>
            Pronunciación
          </button>
          <button type="button" onClick={() => select(null)}>
            Switch learner
          </button>
        </div>
      </section>
    );

  return (
    <main>
      <h1>{APP_NAME}</h1>
      {content}
    </main>
  );
}
