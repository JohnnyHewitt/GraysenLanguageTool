import { useEffect, useState, type FormEvent } from 'react';
import { sessionMessage, type Profile, type ReviewCard, type SubmitAnswerResponse } from '@glt/shared';
import { fetchReviewQueue, submitReview } from './api';
import { AnswerInput } from './AnswerInput';

interface Props {
  profile: Profile;
  onDone: () => void;
}

const POS_LABEL: Record<string, string> = {
  noun: 'noun',
  verb: 'verb',
  adj: 'adjective',
  adv: 'adverb',
  connector: 'connector',
  phrase: 'phrase',
};

export function VocabReview({ profile, onDone }: Props) {
  const [cards, setCards] = useState<ReviewCard[] | null>(null);
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [graded, setGraded] = useState<SubmitAnswerResponse | null>(null);
  const [score, setScore] = useState({ good: 0, total: 0 });
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchReviewQueue(profile.id)
      .then((q) => setCards(q.cards))
      .catch((e: unknown) => setError(e instanceof Error ? e.message : String(e)));
  }, [profile.id]);

  if (error) return <p role="alert">{error}</p>;
  if (!cards) return <p>Loading…</p>;

  if (index >= cards.length) {
    const accuracy = score.total ? score.good / score.total : 1;
    return (
      <section className="card">
        {cards.length === 0 ? (
          <p>¡Todo listo! No words are due right now — come back tomorrow for more.</p>
        ) : (
          <>
            <h2>¡Sesión terminada!</h2>
            <p className="big">
              {score.good} / {score.total}
            </p>
            <p>{sessionMessage(accuracy)}</p>
          </>
        )}
        <button type="button" onClick={onDone}>
          Back
        </button>
      </section>
    );
  }

  const card = cards[index];
  const toSpanish = card.direction === 'en-es';

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (graded) {
      setGraded(null);
      setAnswer('');
      setIndex((i) => i + 1);
      return;
    }
    try {
      const res = await submitReview(profile.id, card.cardId, answer);
      setGraded(res);
      setScore((s) => ({ good: s.good + (res.result === 'wrong' ? 0 : 1), total: s.total + 1 }));
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
  }

  return (
    <section className="card">
      <p className="muted">
        {index + 1} / {cards.length} · {card.level}
        {card.isNew && <span className="badge">new</span>}
      </p>
      <p className="muted">{toSpanish ? 'Write it in Spanish:' : 'What does this mean in English?'}</p>
      <p className="prompt">{card.prompt}</p>
      <p className="muted">
        {POS_LABEL[card.pos]}
        {card.gender && ` · ${card.gender === 'm' ? 'masculine' : 'feminine'}`}
      </p>

      <form onSubmit={handleSubmit}>
        <AnswerInput
          key={card.cardId}
          value={answer}
          onChange={setAnswer}
          disabled={graded !== null}
          showAccents={toSpanish}
          placeholder={toSpanish ? 'en español…' : 'in English…'}
        />
        {graded && (
          <div className={`feedback ${graded.result}`} role="status">
            <strong>{graded.feedback}</strong>
            {graded.result !== 'correct' && (
              <p>
                Answer: <strong>{graded.expected}</strong>
              </p>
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
