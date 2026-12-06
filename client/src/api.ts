import type {
  CefrLevel,
  Conversation,
  DrillAnswerRequest,
  DrillAnswerResponse,
  DrillSet,
  HealthResponse,
  PlacementAnswerResponse,
  PlacementQuestion,
  Profile,
  PronunciationItem,
  ReviewQueue,
  SubmitAnswerResponse,
} from '@glt/shared';

async function parse<T>(res: Response, path: string): Promise<T> {
  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as { error?: string } | null;
    throw new Error(body?.error ?? `${path} failed: ${res.status}`);
  }
  return (await res.json()) as T;
}

export async function getJson<T>(path: string): Promise<T> {
  return parse<T>(await fetch(path), path);
}

async function sendJson<T>(method: 'POST' | 'PUT', path: string, body: unknown): Promise<T> {
  const res = await fetch(path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  return parse<T>(res, path);
}

export const postJson = <T>(path: string, body: unknown) => sendJson<T>('POST', path, body);
export const putJson = <T>(path: string, body: unknown) => sendJson<T>('PUT', path, body);

export const fetchHealth = () => getJson<HealthResponse>('/api/health');

// Profiles & placement
export const fetchProfiles = () => getJson<Profile[]>('/api/profiles');
export const fetchProfile = (id: number) => getJson<Profile>(`/api/profiles/${id}`);
export const createProfile = (name: string) => postJson<Profile>('/api/profiles', { name });
export const setLevel = (profileId: number, level: CefrLevel) =>
  putJson<Profile>(`/api/profiles/${profileId}/level`, { level });
export const fetchPlacementQuestion = (profileId: number, level: CefrLevel, exclude: string[]) =>
  getJson<PlacementQuestion>(
    `/api/profiles/${profileId}/placement/question?level=${level}&exclude=${encodeURIComponent(exclude.join(','))}`,
  );
export const answerPlacement = (profileId: number, questionId: string, choice: string) =>
  postJson<PlacementAnswerResponse>(`/api/profiles/${profileId}/placement/answer`, { questionId, choice });

// Practice
export const fetchReviewQueue = (profileId: number) => getJson<ReviewQueue>(`/api/profiles/${profileId}/review`);
export const submitReview = (profileId: number, cardId: number, answer: string) =>
  postJson<SubmitAnswerResponse>(`/api/profiles/${profileId}/review/${cardId}`, { answer });
export const fetchDrills = (profileId: number) => getJson<DrillSet>(`/api/profiles/${profileId}/drills`);
export const submitDrill = (profileId: number, body: DrillAnswerRequest) =>
  postJson<DrillAnswerResponse>(`/api/profiles/${profileId}/drills/answer`, body);
export const fetchPronunciationItems = (profileId: number) =>
  getJson<{ items: PronunciationItem[] }>(`/api/profiles/${profileId}/pronunciation`);
export const startConversation = (profileId: number, topic?: string) =>
  postJson<Conversation>(`/api/profiles/${profileId}/conversations`, { topic });
export const sendChatMessage = (profileId: number, conversationId: number, text: string) =>
  postJson<Conversation>(`/api/profiles/${profileId}/conversations/${conversationId}/messages`, { text });

export function describeHealth(health: HealthResponse | null, error: string | null): string {
  if (error) return `Server unreachable: ${error}`;
  if (!health) return 'Connecting…';
  return `${health.greeting} (server ${health.status})`;
}
