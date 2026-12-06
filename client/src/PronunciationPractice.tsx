import { useEffect, useRef, useState } from 'react';
import {
  GREAT_AT,
  PRONUNCIATION_FEEDBACK,
  scorePronunciation,
  type Profile,
  type PronunciationItem,
  type PronunciationScore,
} from '@glt/shared';
import { fetchPronunciationItems } from './api';
import { listenOnce, speak, speechSupport } from './speech';

interface Props {
  profile: Profile;
  onDone: () => void;
}

const TIER_CLASS = { great: 'correct', good: 'accent', 'keep-trying': 'wrong' } as const;

export function PronunciationPractice({ profile, onDone }: Props) {
  const support = speechSupport();
  const [items, setItems] = useState<PronunciationItem[] | null>(null);
  const [index, setIndex] = useState(0);
  const [listening, setListening] = useState(false);
  const [score, setScore] = useState<PronunciationScore | null>(null);
  const [best, setBest] = useState<number[]>([]);
  const [error, setError] = useState<string | null>(null);
  const cancelRef = useRef<() => void>(() => {});

  useEffect(() => {
    fetchPronunciationItems(profile.id)
      .then((r) => setItems(r.items))
      .catch((e: unknown) => setError(e instanceof Error ? e.message : String(e)));
    return () => cancelRef.current();
  }, [profile.id]);

  if (!support.canSpeak && !support.canListen) {
    return (
      <section className="card">
        <p>
          Pronunciation practice needs the browser’s speech features. Please open the app in <strong>Chrome</strong> or{' '}
          <strong>Edge</strong> to use it. ¡Hasta pronto!
        </p>
        <button type="button" onClick={onDone}>
          Back
        </button>
      </section>
    );
  }
  if (error && !items) return <p role="alert">{error}</p>;
  if (!items) return <p>Loading…</p>;

  if (index >= items.length) {
    const great = best.filter((s) => s >= GREAT_AT).length;
    return (
      <section className="card">
        <h2>¡Muy bien hablado!</h2>
        <p>
          You practiced {items.length} words{support.canListen ? ` — ${great} sounded great` : ''}. Speaking out loud is
          the fastest way to build confidence. ¡Sigue así!
        </p>
        <button type="button" onClick={onDone}>
          Back
        </button>
      </section>
    );
  }

  const item = items[index];

  async function handleListen() {
    setError(null);
    setScore(null);
    setListening(true);
    const { result, cancel } = listenOnce();
    cancelRef.current = cancel;
    try {
      const heard = await result;
      const s = scorePronunciation(item.es, heard);
      setScore(s);
      setBest((b) => {
        const next = [...b];
        next[index] = Math.max(next[index] ?? 0, s.score);
        return next;
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setListening(false);
    }
  }

  function next() {
    cancelRef.current();
    setScore(null);
    setError(null);
    setIndex((i) => i + 1);
  }

  return (
    <section className="card">
      <p className="muted">
        {index + 1} / {items.length} · Listen, then say it out loud
      </p>
      <p className="prompt">{item.es}</p>
      <p className="muted">{item.en}</p>

      <div className="actions">
        {support.canSpeak && (
          <>
            <button type="button" onClick={() => speak(item.es)}>
              🔊 Listen
            </button>
            <button type="button" onClick={() => speak(item.es, 0.6)}>
              🐢 Slowly
            </button>
          </>
        )}
        {support.canListen && (
          <button type="button" className="primary" onClick={handleListen} disabled={listening}>
            {listening ? '🎙️ Listening…' : score ? '🎙️ Try again' : '🎙️ Speak'}
          </button>
        )}
      </div>

      {!support.canListen && (
        <p className="muted">
          Your browser can’t listen to you, so just repeat after the voice. (Chrome or Edge can score you.)
        </p>
      )}

      {score && (
        <div className={`feedback ${TIER_CLASS[score.tier]}`} role="status">
          <strong>{PRONUNCIATION_FEEDBACK[score.tier]}</strong>
          <p>{score.heard ? `I heard: “${score.heard}”` : 'I didn’t catch that — try speaking a little louder.'}</p>
        </div>
      )}
      {error && <p role="alert">{error}</p>}

      <div className="actions" style={{ marginTop: '0.75rem' }}>
        <button type="button" onClick={next}>
          {score ? 'Next →' : 'Skip'}
        </button>
      </div>
    </section>
  );
}
