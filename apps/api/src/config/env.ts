export interface OrbitBindings {
  /** Única variável a configurar, e só em publicação: libera as ações do dono. */
  ORBIT_PASSWORD?: string;
  /** Opcionais: os padrões abaixo atendem o uso normal. */
  ORBIT_ENV?: string;
  ORBIT_ALLOWED_ORIGINS?: string;
}

export type OrbitEnvironment = 'development' | 'staging' | 'production';

export const DEFAULT_ALLOWED_ORIGINS = [
  'http://127.0.0.1:5173',
  'http://localhost:5173',
];

export function resolveEnvironment(env: OrbitBindings): OrbitEnvironment {
  if (env.ORBIT_ENV === 'production' || env.ORBIT_ENV === 'staging') {
    return env.ORBIT_ENV;
  }
  return 'development';
}

export function resolveAllowedOrigins(env: OrbitBindings): string[] {
  const raw = env.ORBIT_ALLOWED_ORIGINS?.trim();
  if (!raw) {
    return DEFAULT_ALLOWED_ORIGINS;
  }
  return raw
    .split(',')
    .map((item) => item.trim())
    .filter((item) => item.length > 0);
}

export function getEnvFromProcess(): OrbitBindings {
  return {
    ORBIT_PASSWORD: process.env.ORBIT_PASSWORD,
    ORBIT_ENV: process.env.ORBIT_ENV,
    ORBIT_ALLOWED_ORIGINS: process.env.ORBIT_ALLOWED_ORIGINS,
  };
}
