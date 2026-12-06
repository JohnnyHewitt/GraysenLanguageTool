/** Thin wrapper over the browser Web Speech API (best supported in Chrome and Edge). */

// The DOM lib doesn't ship SpeechRecognition types, so declare the small part we use.
interface RecognitionAlternative {
  transcript: string;
}
interface RecognitionResultEvent {
  results: ArrayLike<ArrayLike<RecognitionAlternative>>;
}
interface Recognition {
  lang: string;
  maxAlternatives: number;
  interimResults: boolean;
  onresult: ((e: RecognitionResultEvent) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  abort(): void;
}
type RecognitionCtor = new () => Recognition;

const SPEECH_LANG = 'es-ES';

function recognitionCtor(): RecognitionCtor | null {
  const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function speechSupport() {
  return {
    canSpeak: typeof window !== 'undefined' && 'speechSynthesis' in window,
    canListen: typeof window !== 'undefined' && recognitionCtor() !== null,
  };
}

function spanishVoice(): SpeechSynthesisVoice | undefined {
  const voices = window.speechSynthesis.getVoices();
  return voices.find((v) => v.lang === SPEECH_LANG) ?? voices.find((v) => v.lang.toLowerCase().startsWith('es'));
}

export function speak(text: string, rate = 0.85): void {
  if (!speechSupport().canSpeak) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = SPEECH_LANG;
  utterance.rate = rate;
  const voice = spanishVoice();
  if (voice) utterance.voice = voice;
  window.speechSynthesis.speak(utterance);
}

/** Listens once and resolves with the recognizer's alternatives (empty if nothing was heard). */
export function listenOnce(): { result: Promise<string[]>; cancel: () => void } {
  const Ctor = recognitionCtor();
  if (!Ctor) return { result: Promise.reject(new Error('Speech recognition is not supported')), cancel: () => {} };

  const rec = new Ctor();
  rec.lang = SPEECH_LANG;
  rec.maxAlternatives = 5;
  rec.interimResults = false;

  const result = new Promise<string[]>((resolve, reject) => {
    let heard: string[] = [];
    rec.onresult = (e) => {
      const first = e.results[0];
      heard = Array.from({ length: first?.length ?? 0 }, (_, i) => first[i].transcript);
    };
    rec.onerror = (e) => {
      if (e.error === 'no-speech' || e.error === 'aborted') resolve([]);
      else reject(new Error(e.error === 'not-allowed' ? 'Microphone permission was denied' : e.error));
    };
    rec.onend = () => resolve(heard);
  });

  rec.start();
  return { result, cancel: () => rec.abort() };
}
