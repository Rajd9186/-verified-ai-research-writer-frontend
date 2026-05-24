import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '@/services/api'
import type { ContentGeneratePayload, ProjectCreatePayload, QuickProjectPayload } from '@/types'

export const queryKeys = {
  projects: ['projects'] as const,
  project: (id: string) => ['projects', id] as const,
  content: (id: string) => ['content', id] as const,
  contentLatest: (id: string) => ['content', id, 'latest'] as const,
  claims: (id: string) => ['verification', id, 'claims'] as const,
  sources: (id: string) => ['verification', id, 'sources'] as const,
  verificationDashboard: (id: string) => ['verification', id, 'dashboard'] as const,
  evidence: (id: string) => ['evidence', id] as const,
  workflow: (id: string) => ['workflow', id] as const,
  telemetry: (id: string) => ['telemetry', id] as const,
  contradictions: (id: string) => ['contradictions', id] as const,
  hyperlinks: (id: string) => ['hyperlinks', id] as const,
  hyperlinksSummary: (id: string) => ['hyperlinks', id, 'summary'] as const,
  health: ['health'] as const,
}

export function useProjects() {
  return useQuery({
    queryKey: queryKeys.projects,
    queryFn: () => api.projects.list(),
    retry: 2,
  })
}

export function useProject(id: string | undefined) {
  return useQuery({
    queryKey: queryKeys.project(id ?? ''),
    queryFn: () => api.projects.get(id!),
    enabled: !!id,
  })
}

export function useCreateProject() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: ProjectCreatePayload) => api.projects.create(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.projects }),
  })
}

export function useQuickProject() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: QuickProjectPayload) => api.projects.quick(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.projects }),
  })
}

export function useDeleteProject() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => api.projects.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.projects }),
  })
}

export function useGenerateContent(projectId: string | undefined) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: ContentGeneratePayload) => api.content.generate(projectId!, data),
    onSuccess: () => {
      if (projectId) {
        qc.invalidateQueries({ queryKey: queryKeys.content(projectId) })
        qc.invalidateQueries({ queryKey: queryKeys.contentLatest(projectId) })
      }
    },
  })
}

export function useLatestContent(projectId: string | undefined, mode = 'v2') {
  return useQuery({
    queryKey: [...queryKeys.contentLatest(projectId ?? ''), mode],
    queryFn: () => api.content.latest(projectId!, mode),
    enabled: !!projectId,
    retry: 1,
  })
}

export function useWorkflow(projectId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.workflow(projectId ?? ''),
    queryFn: () => api.workflow.get(projectId!),
    enabled: !!projectId,
    refetchInterval: 3000,
  })
}

export function useTelemetry(projectId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.telemetry(projectId ?? ''),
    queryFn: () => api.workflow.telemetry(projectId!),
    enabled: !!projectId,
    refetchInterval: 5000,
  })
}

export function useContradictions(projectId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.contradictions(projectId ?? ''),
    queryFn: () => api.workflow.contradictions(projectId!),
    enabled: !!projectId,
  })
}

export function useEvidence(projectId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.evidence(projectId ?? ''),
    queryFn: () => api.evidence.list(projectId!),
    enabled: !!projectId,
  })
}

export function useVerificationDashboard(projectId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.verificationDashboard(projectId ?? ''),
    queryFn: () => api.verification.dashboard(projectId!),
    enabled: !!projectId,
  })
}

export function useClaims(projectId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.claims(projectId ?? ''),
    queryFn: () => api.verification.claims(projectId!),
    enabled: !!projectId,
  })
}

export function useSources(projectId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.sources(projectId ?? ''),
    queryFn: () => api.verification.sources(projectId!),
    enabled: !!projectId,
  })
}

export function useHyperlinks(projectId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.hyperlinks(projectId ?? ''),
    queryFn: () => api.workflow.hyperlinks(projectId!),
    enabled: !!projectId,
  })
}

export function useHyperlinksSummary(projectId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.hyperlinksSummary(projectId ?? ''),
    queryFn: () => api.workflow.hyperlinksSummary(projectId!),
    enabled: !!projectId,
  })
}

export function useHealth() {
  return useQuery({
    queryKey: queryKeys.health,
    queryFn: () => api.health(),
    refetchInterval: 30000,
  })
}

export function useResolveContradiction(projectId: string | undefined) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (contradictionId: string) =>
      api.workflow.resolveContradiction(projectId!, contradictionId),
    onSuccess: () => {
      if (projectId) qc.invalidateQueries({ queryKey: queryKeys.contradictions(projectId) })
    },
  })
}
