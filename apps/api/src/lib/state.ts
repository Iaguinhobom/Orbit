import type { AuditEventRecord, StorageMode } from '@orbit/shared';

const MAX_AUDIT_EVENTS = 100;

export interface RuntimeState {
  emergencyPause: boolean;
  pauseReason: string | null;
  pauseUpdatedAt: string | null;
  auditEvents: AuditEventRecord[];
  storageMode: StorageMode;
}

let eventCounter = 0;

function nextEventId(): string {
  eventCounter += 1;
  return `evt-${Date.now().toString(36)}-${eventCounter}`;
}

export function createRuntimeState(storageMode: StorageMode = 'memory-dev'): RuntimeState {
  const now = new Date().toISOString();
  return {
    emergencyPause: false,
    pauseReason: null,
    pauseUpdatedAt: null,
    storageMode,
    auditEvents: [
      {
        id: nextEventId(),
        timestamp: now,
        actor: 'system',
        action: 'api.initialized',
        resource: 'orbit-api',
        outcome: 'ok',
        detail:
          storageMode === 'memory-dev'
            ? 'API iniciada em modo local (memória). D1 remoto ainda não conectado.'
            : 'API iniciada com persistência Cloudflare D1.',
        storageMode,
      },
    ],
  };
}

export function recordAuditEvent(
  state: RuntimeState,
  input: Omit<AuditEventRecord, 'id' | 'timestamp' | 'storageMode'>,
): AuditEventRecord {
  const record: AuditEventRecord = {
    id: nextEventId(),
    timestamp: new Date().toISOString(),
    actor: input.actor,
    action: input.action,
    resource: input.resource,
    outcome: input.outcome,
    detail: input.detail,
    storageMode: state.storageMode,
  };
  state.auditEvents.unshift(record);
  if (state.auditEvents.length > MAX_AUDIT_EVENTS) {
    state.auditEvents.length = MAX_AUDIT_EVENTS;
  }
  return record;
}
