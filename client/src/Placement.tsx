import { useEffect, useState } from 'react';
import {
  PLACEMENT_LENGTH,
  PLACEMENT_MESSAGES,
  isPlacementDone,
  nextPlacementLevel,
  placementResult,
  type CefrLevel,
  type PlacementAnswer,
  type PlacementAnswerResponse,
  type PlacementQuestion,
  type Profile,
} from '@glt/shared';
import { answerPlacement, fetchPlacementQuestion, setLevel } from './api';

interface Props {
  profile: Profile;
  onDone: (profile: Profile) => void;
  onCancel: () => void;
}

export function Placement({ profile, onDone, onCancel }: Props) {
  const [level, setCurrentLevel] = useState<CefrLevel>('A1');
  const [answers, setAnswers] = useState<PlacementAnswer[]>([]);
  const [seen, setSeen] = useState<string[]>([]);
  const [question, setQuestion] = useState<PlacementQuestion | null>(null);
  const [graded, setGraded] = useState<(PlacementAnswerResponse & { choice: string }) | null>(null);
  const [placed, setPlaced] = useState<Profile | null>(null);
  const [error, setError] = useState<string | null>(null);

  const done = isPlacementDone(answers);

  useEffect(() => {
    if (done || graded) return;
    let cancelled = false;
    fetchPlacementQuestion(profile.id, level, seen)
      .then((q) => !cancelled && setQuestion(q))
      .catch((e: unknown) => !cancelled && setError(e instanceof Error ? e.message : String(e)));
    return () => {
      cancelled = true;
    };
    // Fetch a new question whenever the learner moves on (answers grows) or the level changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [answers.length, level, done]);

  useEffect(() => {
    if (!done || placed) return;
    setLevel(profile.id, placementResult(answers))
      .then(setPlaced)
      .catch((e: unknown) => setError(e instanceof Error ? e.message : String(e)));
  }, [done, placed, profile.id, answers]);

  if (error) return <p role="alert">{error}</p>;

  if (done) {
    if (!placed) return <p>Calculating your level…</p>;
    return (
      <section className="card">
        <p className="muted">Your level</p>
        <p className="big">{placed.level}</p>
        <p>{PLACEMENT_MESSAGES[placed.level ?? 'A1']}</p>
        <p className="muted">You can change your level any time from the home screen.</p>
        <button type="button" className="primary" onClick={() => onDone(placed)}>
          ¡Vamos!
        </button>
      </section>
    );
  }

  if (!question) return <p>Loading…</p>;

  async function choose(choice: string) {
    if (!question || graded) return;
    try {
      const res = await answerPlacement(profile.id, question.id, choice);
      setGraded({ ...res, choice });
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
  }

  function next() {
    if (!question || !graded) return;
    setAnswers((a) => [...a, { level: question.level, correct: graded.correct }]);
    setSeen((s) => [...s, question.id]);
    setCurrentLevel(nextPlacementLevel(question.level, graded.correct));
    setGraded(null);
    setQuestion(null);
  }

  return (
    <section className="card">
      <p className="muted">
        Question {answers.length + 1} / {PLACEMENT_LENGTH} · no pressure — this just finds your starting point
      </p>
      <p className="prompt">{question.prompt}</p>
      <p className="muted">{question.hint}</p>

      <div className="options">
        {question.options.map((opt) => {
          const state = !graded ? '' : opt === graded.answer ? 'correct' : opt === graded.choice ? 'wrong' : '';
          return (
            <button key={opt} type="button" className={`option ${state}`} onClick={() => choose(opt)} disabled={!!graded}>
              {opt}
            </button>
          );
        })}
      </div>

      {graded && (
        <div className="actions" style={{ marginTop: '0.75rem' }}>
          <span>{graded.correct ? '¡Correcto!' : 'No pasa nada — keep going!'}</span>
          <button type="button" className="primary" onClick={next}>
            Next →
          </button>
        </div>
      )}

      <div className="actions" style={{ marginTop: '0.75rem' }}>
        <button type="button" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </section>
  );
}
