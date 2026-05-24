import { motion } from 'framer-motion'
import { GitBranch, Bot, Clock, RefreshCw, CheckCircle2, XCircle } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle, Badge } from '@/components/ui/card'
import { WorkflowGraph } from '@/flows/WorkflowGraph'
import { useWorkflow, useTelemetry } from '@/hooks/use-api'
import { useProjectStore, agentStatusColor } from '@/store'
import { formatRelativeTime } from '@/lib/utils'

export function WorkflowMonitorPage() {
  const projectId = useProjectStore((s) => s.currentProject?.id)
  const { data: workflow, isLoading } = useWorkflow(projectId)
  const { data: telemetry } = useTelemetry(projectId)

  if (!projectId) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-3">
        <GitBranch className="w-10 h-10 text-muted" />
        <p className="text-sm text-muted">Select a project to monitor workflows</p>
      </div>
    )
  }

  const nodes = workflow?.nodes ?? []
  const active = nodes.filter((n) => n.status === 'active')
  const completed = nodes.filter((n) => n.status === 'completed')
  const failed = nodes.filter((n) => n.status === 'failed' || n.status === 'retrying')

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Workflow Monitor</h1>
        <p className="text-sm text-muted mt-1">Live orchestration, agent timelines, and event streams</p>
      </div>

      <div className="grid grid-cols-4 gap-4">
        <MiniStat label="Status" value={workflow?.status ?? 'idle'} />
        <MiniStat label="Active" value={active.length} accent />
        <MiniStat label="Completed" value={completed.length} success />
        <MiniStat label="Retries/Failures" value={failed.length} warn={failed.length > 0} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><GitBranch className="w-4 h-4" /> Execution Graph</CardTitle>
          <CardDescription>Progress: {workflow?.progress ?? 0}%</CardDescription>
        </CardHeader>
        <CardContent>
          <WorkflowGraph workflow={workflow} />
        </CardContent>
      </Card>

      <div className="grid lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader><CardTitle className="text-sm">Agent Timeline</CardTitle></CardHeader>
          <CardContent className="space-y-2 max-h-[300px] overflow-y-auto">
            {isLoading ? (
              <p className="text-sm text-muted">Loading...</p>
            ) : nodes.length ? (
              nodes.map((n) => (
                <div key={n.id} className="flex items-center gap-3 p-2 rounded-lg border border-border text-sm">
                  <StatusIcon status={n.status} />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{n.agent}</p>
                    <p className="text-xs text-muted truncate">{n.task ?? n.label}</p>
                  </div>
                  <span className={`text-xs capitalize ${agentStatusColor(n.status)}`}>{n.status}</span>
                  {n.retry_count ? <Badge variant="warning">{n.retry_count} retries</Badge> : null}
                </div>
              ))
            ) : (
              <p className="text-sm text-muted text-center py-4">No workflow data yet</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-sm">Event Stream</CardTitle></CardHeader>
          <CardContent className="space-y-2 max-h-[300px] overflow-y-auto">
            {(telemetry?.agent_metrics ?? []).map((m, i) => (
              <div key={i} className="flex items-center gap-2 text-xs py-2 border-b border-border/50">
                <Bot className="w-3 h-3 text-accent shrink-0" />
                <span className="flex-1">{m.agent} — {m.duration_ms}ms, {m.tokens} tokens</span>
                <Badge variant={m.status === 'completed' ? 'success' : m.status === 'failed' ? 'danger' : 'info'}>{m.status}</Badge>
              </div>
            ))}
            {workflow?.started_at && (
              <motion.div className="flex items-center gap-2 text-xs text-muted">
                <Clock className="w-3 h-3" /> Started {formatRelativeTime(workflow.started_at)}
              </motion.div>
            )}
            {!telemetry?.agent_metrics?.length && !workflow?.started_at && (
              <p className="text-sm text-muted text-center py-4">Events will stream during workflow execution</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

function MiniStat({ label, value, accent, success, warn }: { label: string; value: string | number; accent?: boolean; success?: boolean; warn?: boolean }) {
  return (
    <Card className={warn ? 'border-warning/30' : accent ? 'border-accent/30' : ''}>
      <CardContent className="pt-4">
        <p className="text-xs text-muted">{label}</p>
        <p className={`text-xl font-bold mt-1 ${success ? 'text-success' : warn ? 'text-warning' : accent ? 'text-accent-glow' : ''}`}>{value}</p>
      </CardContent>
    </Card>
  )
}

function StatusIcon({ status }: { status: string }) {
  if (status === 'completed') return <CheckCircle2 className="w-4 h-4 text-success" />
  if (status === 'failed') return <XCircle className="w-4 h-4 text-danger" />
  if (status === 'retrying') return <RefreshCw className="w-4 h-4 text-warning animate-spin" />
  if (status === 'active') return <Bot className="w-4 h-4 text-accent animate-pulse" />
  return <Clock className="w-4 h-4 text-muted" />
}
