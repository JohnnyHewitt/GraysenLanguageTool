import { useRef } from 'react';
import { SPANISH_CHARS, insertAt } from './accents';

interface Props {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  showAccents: boolean;
  placeholder?: string;
}

export function AnswerInput({ value, onChange, disabled, showAccents, placeholder }: Props) {
  const ref = useRef<HTMLInputElement>(null);

  function insert(char: string) {
    const input = ref.current;
    const start = input?.selectionStart ?? value.length;
    const end = input?.selectionEnd ?? value.length;
    const next = insertAt(value, start, end, char);
    onChange(next.value);
    requestAnimationFrame(() => {
      input?.focus();
      input?.setSelectionRange(next.caret, next.caret);
    });
  }

  return (
    <div>
      <input
        ref={ref}
        className="answer"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        placeholder={placeholder}
        autoFocus
        autoComplete="off"
        autoCapitalize="off"
        spellCheck={false}
      />
      {showAccents && (
        <div className="accent-bar" aria-label="Insert Spanish characters">
          {SPANISH_CHARS.map((c) => (
            <button key={c} type="button" onClick={() => insert(c)} disabled={disabled} tabIndex={-1}>
              {c}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
