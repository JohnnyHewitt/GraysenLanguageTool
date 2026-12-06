export * from './answers';
export * from './conjugate';
export * from './conversation';
export * from './curriculum';
export * from './drills';
export * from './feedback';
export * from './placement';
export * from './profile';
export * from './pronunciation';
export * from './review';
export * from './srs';

export const APP_NAME = 'Graysen Language Tool';

export interface HealthResponse {
  status: 'ok';
  app: string;
  greeting: string;
}

export function buildHealth(): HealthResponse {
  return { status: 'ok', app: APP_NAME, greeting: '¡Hola! Vamos a aprender.' };
}
