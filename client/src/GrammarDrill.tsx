import { useEffect, useState, type FormEvent } from 'react';
import {
  PRONOUNS,
  TENSE_LABELS,
  sessionMessage,
  type DrillAnswerResponse,
  type DrillPrompt,
  type Profile,
} from '@glt/shared';
import { fetchDrills, submitDrill } from './api';
import { AnswerInput } from './AnswerInput';

interface Props {
  profile: Profile;
  onDone: () => void;
}

export function GrammarDrill({ profile, onDone }: Props) {
  const [items, setItems] = useState<DrillPrompt[] | null>(null);
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [graded, setGraded] = useState<DrillAnswerResponse | null>(null);
  const [score, setScore] = useState({ good: 0, total: 0 });
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchDrills(profile.id)
      .then((s) => setItems(s.items))
      .catch((e: unknown) => setError(e instanceof Error ? e.message : String(e)));
  }, [profile.id]);

  if (error) return <p role="alert">{error}</p>;
  if (!items) return <p>Loading…</p>;

  if (index >= items.length) {
    return (
      <section className="card">
        <h2>¡Ejercicios terminados!</h2>
        <p className="big">
          {score.good} / {score.total}
        </p>
        <p>{sessionMessage(score.total ? score.good / score.total : 1)}</p>
        <button type="button" onClick={onDone}>
          Back
        </button>
      </section>
    );
  }

  const item = items[index];

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (graded) {
      setGraded(null);
      setAnswer('');
      setIndex((i) => i + 1);
      return;
    }
    try {
      const res = await submitDrill(profile.id, {
        infinitive: item.infinitive,
        tense: item.tense,
        person: item.person,
        answer,
      });
      setGraded(res);
      setScore((s) => ({ good: s.good + (res.result === 'wrong' ? 0 : 1), total: s.total + 1 }));
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
  }

  return (
    <section className="card">
      <p className="muted">
        {index + 1} / {items.length} · {TENSE_LABELS[item.tense]}
      </p>
      <p className="prompt">
        {item.pronoun} · <em>{item.infinitive}</em>
      </p>
      <p className="muted">{item.en}</p>

      <form onSubmit={handleSubmit}>
        <AnswerInput
          key={`${index}`}
          value={answer}
          onChange={setAnswer}
          disabled={graded !== null}
          showAccents
          placeholder="conjugate the verb…"
        />
        {graded && (
          <div className={`feedback ${graded.result}`} role="status">
            <strong>{graded.feedback}</strong>
            {graded.result !== 'correct' && (
              <p>
                Answer: <strong>{graded.expected}</strong>
              </p>
            )}
            {graded.explanation && <p>{graded.explanation}</p>}
            {graded.aiTip && <p>💡 {graded.aiTip}</p>}
            {graded.table && (
              <table className="conjugation">
                <tbody>
                  {graded.table.map((form, p) => (
                    <tr key={p} className={p === item.person ? 'highlight' : undefined}>
                      <td>{PRONOUNS[p]}</td>
                      <td>{form}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
        <button type="submit" disabled={!graded && answer.trim() === ''}>
          {graded ? 'Next →' : 'Check'}
        </button>
      </form>
    </section>
  );
}
