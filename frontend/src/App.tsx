import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { AppShell } from '@/layouts/AppShell'
import { ErrorBoundary } from '@/components/ErrorBoundary'
import { LandingPage } from '@/pages/LandingPage'
import { DashboardPage } from '@/pages/DashboardPage'
import { ProjectsPage } from '@/pages/ProjectsPage'
import { GeneratePage } from '@/pages/GeneratePage'
import { EvidencePage } from '@/pages/EvidencePage'
import { ContradictionsPage } from '@/pages/ContradictionsPage'
import { WorkflowMonitorPage } from '@/pages/WorkflowMonitorPage'
import { TelemetryPage } from '@/pages/TelemetryPage'
import { CitationsPage } from '@/pages/CitationsPage'
import { CopilotPage } from '@/pages/CopilotPage'
import { SettingsPage } from '@/pages/SettingsPage'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 30_000, retry: 2, refetchOnWindowFocus: false },
  },
})

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ErrorBoundary>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/app" element={<AppShell />}>
              <Route index element={<Navigate to="dashboard" replace />} />
              <Route path="dashboard" element={<DashboardPage />} />
              <Route path="projects" element={<ProjectsPage />} />
              <Route path="generate" element={<GeneratePage />} />
              <Route path="workflow" element={<WorkflowMonitorPage />} />
              <Route path="evidence" element={<EvidencePage />} />
              <Route path="contradictions" element={<ContradictionsPage />} />
              <Route path="citations" element={<CitationsPage />} />
              <Route path="telemetry" element={<TelemetryPage />} />
              <Route path="copilot" element={<CopilotPage />} />
              <Route path="settings" element={<SettingsPage />} />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </ErrorBoundary>
    </QueryClientProvider>
  )
}
