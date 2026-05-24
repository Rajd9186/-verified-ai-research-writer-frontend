export type WorkflowStatus = 'idle' | 'queued' | 'running' | 'completed' | 'failed' | 'paused'
export type AgentStatus = 'idle' | 'active' | 'completed' | 'failed' | 'retrying'
export type Severity = 'low' | 'medium' | 'high' | 'critical'
export type HyperlinkStatus = 'valid' | 'broken' | 'redirect' | 'unknown'

export interface Project {
  id: string
  name: string
  topic?: string
  title?: string
  status: WorkflowStatus
  confidence_score?: number
  evidence_count?: number
  contradiction_count?: number
  citation_health?: number
  active_agent?: string
  created_at: string
  updated_at: string
  metadata?: Record<string, unknown>
}

export interface ProjectCreatePayload {
  name: string
  topic: string
  title?: string
  points_to_cover?: string[]
  tone?: string
  content_type?: string
  target_audience?: string
  seo_keywords?: string[]
}

export interface QuickProjectPayload {
  topic: string
}

export interface ContentGeneratePayload {
  topic: string
  title?: string
  points_to_cover?: string[]
  tone?: string
  content_type?: string
  target_audience?: string
  seo_keywords?: string[]
  mode?: 'v1' | 'v2'
}

export interface GeneratedContent {
  id: string
  project_id: string
  title: string
  content: string
  markdown?: string
  confidence_score: number
  citations: Citation[]
  created_at: string
  metadata?: Record<string, unknown>
}

export interface Citation {
  id: string
  text: string
  url: string
  source_title?: string
  trust_score: number
  status: HyperlinkStatus
  claim_ids?: string[]
}

export interface Claim {
  id: string
  text: string
  confidence: number
  evidence_ids: string[]
  source_ids: string[]
  verified: boolean
  contradictions?: string[]
}

export interface Evidence {
  id: string
  claim_id?: string
  source_id: string
  excerpt: string
  relevance_score: number
  trust_score: number
  url?: string
  title?: string
  discovered_at: string
}

export interface Source {
  id: string
  title: string
  url: string
  authority_score: number
  domain?: string
  snippet?: string
  last_checked?: string
  status: HyperlinkStatus
}

export interface VerificationDashboard {
  total_claims: number
  verified_claims: number
  pending_claims: number
  average_confidence: number
  evidence_coverage: number
  source_quality: number
  contradiction_count: number
}

export interface WorkflowNode {
  id: string
  label: string
  agent: string
  status: AgentStatus
  task?: string
  started_at?: string
  completed_at?: string
  retry_count?: number
  error?: string
}

export interface WorkflowEdge {
  id: string
  source: string
  target: string
  animated?: boolean
}

export interface WorkflowState {
  status: WorkflowStatus
  current_agent?: string
  current_task?: string
  progress: number
  nodes: WorkflowNode[]
  edges: WorkflowEdge[]
  started_at?: string
  completed_at?: string
}

export interface Contradiction {
  id: string
  claim_a: string
  claim_b: string
  claim_a_id: string
  claim_b_id: string
  severity: Severity
  confidence_impact: number
  source_a?: Source
  source_b?: Source
  status: 'open' | 'resolved' | 'dismissed'
  detected_at: string
  resolved_at?: string
}

export interface TelemetryMetrics {
  token_usage: number
  workflow_duration_ms: number
  latency_ms: number
  retry_count: number
  hallucination_risk: number
  evidence_coverage: number
  citation_density: number
  source_quality: number
  agent_metrics?: AgentMetric[]
  timeline?: TelemetryPoint[]
}

export interface AgentMetric {
  agent: string
  duration_ms: number
  tokens: number
  status: AgentStatus
}

export interface TelemetryPoint {
  timestamp: string
  tokens: number
  latency: number
  active_agents: number
}

export interface HyperlinkSummary {
  total: number
  valid: number
  broken: number
  redirect: number
  average_trust: number
}

export interface HyperlinkEntry {
  id: string
  url: string
  status: HyperlinkStatus
  trust_score: number
  citation_count: number
  last_checked: string
}

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant' | 'system'
  content: string
  citations?: Citation[]
  evidence?: Evidence[]
  timestamp: string
  streaming?: boolean
}

export interface ChatPayload {
  message: string
  context?: Record<string, unknown>
}

export interface StreamEvent {
  type:
    | 'agent_update'
    | 'workflow_event'
    | 'evidence'
    | 'contradiction'
    | 'citation'
    | 'telemetry'
    | 'content_chunk'
    | 'notification'
    | 'chat_token'
    | 'error'
  payload: Record<string, unknown>
  timestamp: string
}

export interface Notification {
  id: string
  type: 'success' | 'warning' | 'error' | 'info'
  title: string
  message: string
  timestamp: string
  read: boolean
}

export interface SystemHealth {
  status: string
  version?: string
  auth_required?: boolean
}

export interface QuickTopicSuggestion {
  title: string
  points_to_cover: string[]
  tone: string
  content_type: string
  target_audience: string
  seo_keywords: string[]
}
