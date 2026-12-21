const SENSITIVE_KEY_PATTERN =
  /authorization|cookie|token|secret|password|apikey|api_key|x-api-key|credential/i;

export function redactSensitiveFields(value: unknown): unknown {
  if (value === null || typeof value !== 'object') {
    return value;
  }
  if (Array.isArray(value)) {
    return value.map((item) => redactSensitiveFields(item));
  }

  const output: Record<string, unknown> = {};
  for (const [key, entry] of Object.entries(value as Record<string, unknown>)) {
    if (SENSITIVE_KEY_PATTERN.test(key)) {
      output[key] = '[REDACTED]';
    } else {
      output[key] = redactSensitiveFields(entry);
    }
  }
  return output;
}

export function logEvent(
  level: 'info' | 'warn' | 'error',
  event: string,
  metadata?: Record<string, unknown>,
): void {
  const payload = {
    level,
    service: 'orbit-api',
    event,
    timestamp: new Date().toISOString(),
    ...(metadata ? { metadata: redactSensitiveFields(metadata) } : {}),
  };
  const line = JSON.stringify(payload);
  if (level === 'error') {
    console.error(line);
  } else if (level === 'warn') {
    console.warn(line);
  } else {
    console.log(line);
  }
}
