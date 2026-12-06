import { useEffect, useRef, useState, type FormEvent } from 'react';
import { CONVERSATION_TOPICS, MESSAGE_MAX_LENGTH, type Conversation, type Profile } from '@glt/shared';
import { sendChatMessage, startConversation } from './api';
import { AnswerInput } from './AnswerInput';

interface Props {
  profile: Profile;
  onDone: () => void;
}

export function ConversationTutor({ profile, onDone }: Props) {
  const [convo, setConvo] = useState<Conversation | null>(null);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [convo?.messages.length, busy]);

  async function begin(topic?: string) {
    setBusy(true);
    setError(null);
    try {
      setConvo(await startConversation(profile.id, topic));
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  }

  async function send(e: FormEvent) {
    e.preventDefault();
    if (!convo || !text.trim()) return;
    const outgoing = text.trim();
    setBusy(true);
    setError(null);
    // Show the learner's message right away while the tutor thinks.
    setConvo({ ...convo, messages: [...convo.messages, { role: 'user', content: outgoing }] });
    setText('');
    try {
      setConvo(await sendChatMessage(profile.id, convo.conversationId, outgoing));
    } catch (err) {
      setConvo(convo);
      setText(outgoing);
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  }

  if (!convo) {
    const topics = CONVERSATION_TOPICS[profile.level ?? 'A1'];
    return (
      <section className="card">
        <h2>¡Vamos a conversar!</h2>
        <p className="muted">Pick a topic and chat with your Spanish tutor. Mistakes are welcome — that’s how we learn.</p>
        <div className="actions">
          {topics.map((t) => (
            <button key={t} type="button" onClick={() => begin(t)} disabled={busy}>
              {t}
            </button>
          ))}
          <button type="button" className="primary" onClick={() => begin()} disabled={busy}>
            🎲 Sorpréndeme
          </button>
        </div>
        {busy && <p className="muted">Starting…</p>}
        {error && <p role="alert">{error}</p>}
        <div className="actions" style={{ marginTop: '0.75rem' }}>
          <button type="button" onClick={onDone}>
            Back
          </button>
        </div>
      </section>
    );
  }

  const budgetLeft = Math.max(0, 1 - convo.tokensUsed / convo.tokenCap);

  return (
    <section className="card">
      <p className="muted">
        Tema: <strong>{convo.topic}</strong>
      </p>
      <div className="chat">
        {convo.messages.map((m, i) => (
          <div key={i} className={`bubble ${m.role}`}>
            {m.correction && <div className="correction">✏️ {m.correction}</div>}
            {m.content}
          </div>
        ))}
        {busy && <div className="bubble assistant muted">…</div>}
        <div ref={endRef} />
      </div>

      {convo.done ? (
        <p className="muted">This conversation is finished — start a new one any time.</p>
      ) : (
        <form onSubmit={send}>
          <AnswerInput value={text} onChange={setText} disabled={busy} showAccents placeholder="Escribe en español…" />
          <div className="actions">
            <button type="submit" disabled={busy || !text.trim() || text.length > MESSAGE_MAX_LENGTH}>
              Enviar
            </button>
            <span className="muted">Chat time left: {Math.round(budgetLeft * 100)}%</span>
          </div>
        </form>
      )}
      {error && <p role="alert">{error}</p>}

      <div className="actions" style={{ marginTop: '0.75rem' }}>
        <button type="button" onClick={() => setConvo(null)}>
          New topic
        </button>
        <button type="button" onClick={onDone}>
          Back
        </button>
      </div>
    </section>
  );
}
