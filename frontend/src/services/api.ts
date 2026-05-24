const API_BASE = '/api/v1'

class ApiError extends Error {
  status: number
  body?: unknown

  constructor(message: string, status: number, body?: unknown) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.body = body
  }
}

async function request<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const res = await fetch(path, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  })

  if (!res.ok) {
    let body: unknown
    try {
      body = await res.json()
    } catch {
      body = await res.text()
    }
    throw new ApiError(`API ${res.status}: ${res.statusText}`, res.status, body)
  }

  if (res.status === 204) return undefined as T
  return res.json() as Promise<T>
}

export const api = {
  health: () => request<{ status: string }>('/health'),
  root: () => request<Record<string, unknown>>('/'),

  projects: {
    list: () => request<import('@/types').Project[]>(`${API_BASE}/projects`),
    get: (id: string) => request<import('@/types').Project>(`${API_BASE}/projects/${id}`),
    create: (data: import('@/types').ProjectCreatePayload) =>
      request<import('@/types').Project>(`${API_BASE}/projects`, {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    quick: (data: import('@/types').QuickProjectPayload) =>
      request<import('@/types').Project>(`${API_BASE}/projects/quick`, {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    delete: (id: string) =>
      request<void>(`${API_BASE}/projects/${id}`, { method: 'DELETE' }),
  },

  content: {
    generate: (projectId: string, data: import('@/types').ContentGeneratePayload) =>
      request<import('@/types').GeneratedContent>(
        `${API_BASE}/projects/${projectId}/content/generate`,
        { method: 'POST', body: JSON.stringify(data) },
      ),
    list: (projectId: string, mode?: string) =>
      request<import('@/types').GeneratedContent[]>(
        `${API_BASE}/projects/${projectId}/content${mode ? `?mode=${mode}` : ''}`,
      ),
    latest: (projectId: string, mode?: string) =>
      request<import('@/types').GeneratedContent>(
        `${API_BASE}/projects/${projectId}/content/latest${mode ? `?mode=${mode}` : ''}`,
      ),
  },

  verification: {
    claims: (projectId: string) =>
      request<import('@/types').Claim[]>(`${API_BASE}/projects/${projectId}/verification/claims`),
    sources: (projectId: string) =>
      request<import('@/types').Source[]>(`${API_BASE}/projects/${projectId}/verification/sources`),
    dashboard: (projectId: string) =>
      request<import('@/types').VerificationDashboard>(
        `${API_BASE}/projects/${projectId}/verification/dashboard`,
      ),
  },

  evidence: {
    list: (projectId: string) =>
      request<import('@/types').Evidence[]>(`${API_BASE}/projects/${projectId}/evidence`),
    byClaim: (projectId: string, claimId: string) =>
      request<import('@/types').Evidence[]>(
        `${API_BASE}/projects/${projectId}/evidence/claims/${claimId}`,
      ),
  },

  workflow: {
    get: (projectId: string) =>
      request<import('@/types').WorkflowState>(`${API_BASE}/projects/${projectId}/workflow`),
    telemetry: (projectId: string) =>
      request<import('@/types').TelemetryMetrics>(
        `${API_BASE}/projects/${projectId}/workflow/telemetry`,
      ),
    contradictions: (projectId: string) =>
      request<import('@/types').Contradiction[]>(
        `${API_BASE}/projects/${projectId}/workflow/contradictions`,
      ),
    resolveContradiction: (projectId: string, contradictionId: string) =>
      request<import('@/types').Contradiction>(
        `${API_BASE}/projects/${projectId}/workflow/contradictions/${contradictionId}/resolve`,
        { method: 'POST' },
      ),
    hyperlinks: (projectId: string) =>
      request<import('@/types').HyperlinkEntry[]>(
        `${API_BASE}/projects/${projectId}/workflow/hyperlinks`,
      ),
    hyperlinksSummary: (projectId: string) =>
      request<import('@/types').HyperlinkSummary>(
        `${API_BASE}/projects/${projectId}/workflow/hyperlinks/summary`,
      ),
  },

  chat: {
    send: (projectId: string, data: import('@/types').ChatPayload) =>
      request<{ response: string; citations?: import('@/types').Citation[] }>(
        `${API_BASE}/projects/${projectId}/chat`,
        { method: 'POST', body: JSON.stringify(data) },
      ),
    eventsUrl: (projectId: string) => `${API_BASE}/projects/${projectId}/chat/events`,
  },
}

export { ApiError }
