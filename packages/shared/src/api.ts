import type { AgentProfile } from './agents.js';
import type { IntegrationStatus } from './integrations.js';
import type { AutonomyPolicyRule } from './policies.js';

export type StorageMode = 'd1' | 'memory-dev';

export interface HealthResponse {
  status: 'ok' | 'degraded';
  service: 'orbit-api';
  version: string;
  phase: 'phase-1-foundation';
  environment: 'development' | 'staging' | 'production';
  timestamp: string;
  storageMode: StorageMode;
  emergencyPause: boolean;
}

export interface ReadinessResponse {
  ready: boolean;
  checks: {
    api: 'ok';
    database: 'connected' | 'not-bound-memory-mode';
    emergencyPause: 'active' | 'inactive';
  };
  timestamp: string;
}

export interface AuditEventRecord {
  id: string;
  timestamp: string;
  actor: 'system' | 'owner';
  action: string;
  resource: string;
  outcome: 'ok' | 'blocked' | 'info';
  detail: string;
  storageMode: StorageMode;
}

export interface ProjectSummary {
  id: string;
  name: string;
  fullName: string;
  defaultBranch: string;
  visibility: 'private' | 'public' | 'internal';
  archived: boolean;
  health: 'healthy' | 'warning' | 'failing' | 'unknown';
  detectedStack: string[];
  lastSyncedAt: string | null;
  url: string;
}

export interface SystemStatusResponse {
  service: 'orbit-api';
  version: string;
  environment: 'development' | 'staging' | 'production';
  storageMode: StorageMode;
  emergencyPause: boolean;
  pauseReason: string | null;
  pauseUpdatedAt: string | null;
  metrics: {
    connectedRepositories: number;
    healthyProjects: number;
    warningProjects: number;
    failingProjects: number;
    activeTasks: number;
    completedTasks: number;
    activeAgents: number;
    openAlerts: number;
  };
  integrationsSummary: {
    total: number;
    connected: number;
    configured: number;
    disconnected: number;
    blocked: number;
  };
  agents: AgentProfile[];
  policies: AutonomyPolicyRule[];
  recentAudit: AuditEventRecord[];
  timestamp: string;
}

export interface IntegrationsResponse {
  items: IntegrationStatus[];
  timestamp: string;
}

export interface ProjectsResponse {
  items: ProjectSummary[];
  storageMode: StorageMode;
  githubConnected: boolean;
  message: string;
  timestamp: string;
}

export interface AuditResponse {
  items: AuditEventRecord[];
  storageMode: StorageMode;
  timestamp: string;
}

export interface EmergencyPauseRequest {
  paused: boolean;
  reason?: string;
}

export interface EmergencyPauseResponse {
  emergencyPause: boolean;
  pauseReason: string | null;
  pauseUpdatedAt: string;
  storageMode: StorageMode;
  auditEvent: AuditEventRecord;
}

export interface ApiErrorResponse {
  error: {
    code: string;
    message: string;
  };
  timestamp: string;
}
