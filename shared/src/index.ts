export * from './curriculum';
export * from './profile';

export const APP_NAME = 'Graysen Language Tool';

export interface HealthResponse {
  status: 'ok';
  app: string;
  greeting: string;
}

export function buildHealth(): HealthResponse {
  return { status: 'ok', app: APP_NAME, greeting: '¡Hola! Vamos a aprender.' };
}
