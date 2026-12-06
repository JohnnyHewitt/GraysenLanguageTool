import { useEffect, useState } from 'react';
import { APP_NAME, CEFR_LEVELS, type CefrLevel, type Profile } from '@glt/shared';
import { fetchProfile, setLevel } from './api';
import { ConversationTutor } from './ConversationTutor';
import { GrammarDrill } from './GrammarDrill';
import { Placement } from './Placement';
import { ProfilePicker } from './ProfilePicker';
import { PronunciationPractice } from './PronunciationPractice';
import { loadSelectedProfileId, saveSelectedProfileId } from './selectedProfile';
import { VocabReview } from './VocabReview';

type Screen = 'home' | 'vocab' | 'grammar' | 'speak' | 'chat' | 'placement';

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
    setScreen(p && p.level === null ? 'placement' : 'home');
    saveSelectedProfileId(p?.id ?? null);
  }

  async function changeLevel(level: CefrLevel) {
    if (profile) setProfile(await setLevel(profile.id, level));
  }

  const home = () => setScreen('home');

  let content;
  if (restoring) content = <p>Loading…</p>;
  else if (!profile) content = <ProfilePicker onSelect={select} />;
  else if (screen === 'placement')
    content = (
      <Placement
        profile={profile}
        onDone={(p) => {
          setProfile(p);
          home();
        }}
        onCancel={home}
      />
    );
  else if (screen === 'vocab') content = <VocabReview profile={profile} onDone={home} />;
  else if (screen === 'grammar') content = <GrammarDrill profile={profile} onDone={home} />;
  else if (screen === 'speak') content = <PronunciationPractice profile={profile} onDone={home} />;
  else if (screen === 'chat') content = <ConversationTutor profile={profile} onDone={home} />;
  else
    content = (
      <section className="card">
        <p className="prompt">¡Hola, {profile.name}! 👋</p>

        {profile.level === null ? (
          <div className="banner">
            <p style={{ margin: '0 0 0.5rem' }}>Let’s find your starting level — it takes about 3 minutes.</p>
            <button type="button" className="primary" onClick={() => setScreen('placement')}>
              Find my level
            </button>
          </div>
        ) : (
          <p className="muted">
            Level{' '}
            <select value={profile.level} onChange={(e) => changeLevel(e.target.value as CefrLevel)} aria-label="Level">
              {CEFR_LEVELS.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </select>{' '}
            <button type="button" onClick={() => setScreen('placement')}>
              Retake placement
            </button>
          </p>
        )}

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
          <button type="button" className="primary" onClick={() => setScreen('chat')}>
            Conversación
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
