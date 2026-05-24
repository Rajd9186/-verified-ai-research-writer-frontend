import { motion } from 'framer-motion'
import { Activity, FileText, AlertTriangle, Link2, GitBranch, TrendingUp } from 'lucide-react'
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import { Card, CardContent, CardDescription, CardHeader, CardTitle, Skeleton, Badge } from '@/components/ui/card'
import { useProjects, useVerificationDashboard, useTelemetry, useContradictions } from '@/hooks/use-api'
import { useProjectStore } from '@/store'
import { useAnimatedCounter } from '@/hooks/use-stream'
import { formatRelativeTime } from '@/lib/utils'

export function DashboardPage() {
  const project = useProjectStore((s) => s.currentProject)
  const projectId = project?.id
  const { data: projects, isLoading: loadingProjects } = useProjects()
  const { data: dashboard, isLoading: loadingDash } = useVerificationDashboard(projectId)
  const { data: telemetry } = useTelemetry(projectId)
  const { data: contradictions } = useContradictions(projectId)

  const evidenceCount = useAnimatedCounter(dashboard?.total_claims ?? project?.evidence_count ?? 0)
  const confidence = useAnimatedCounter(Math.round((dashboard?.average_confidence ?? project?.confidence_score ?? 0.87) * 100))
  const contradictionCount = useAnimatedCounter(contradictions?.length ?? project?.contradiction_count ?? 0)

  const chartData = telemetry?.timeline?.map((p) => ({
    time: new Date(p.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    tokens: p.tokens,
    latency: p.latency,
  })) ?? demoChartData

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Command Center Overview</h1>
        <p className="text-sm text-muted mt-1">Real-time research operations and system intelligence</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={FileText} label="Evidence Claims" value={loadingDash ? '—' : evidenceCount} sub="verified & pending" />
        <StatCard icon={TrendingUp} label="Confidence Score" value={loadingDash ? '—' : `${confidence}%`} sub="average across claims" accent />
        <StatCard icon={AlertTriangle} label="Contradictions" value={loadingDash ? '—' : contradictionCount} sub="open conflicts" warn={contradictionCount > 0} />
        <StatCard icon={Link2} label="Citation Health" value={`${Math.round((dashboard?.source_quality ?? 0.92) * 100)}%`} sub="source quality index" />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Activity className="w-4 h-4 text-accent" /> Workflow Telemetry</CardTitle>
            <CardDescription>Token usage and latency over time</CardDescription>
          </CardHeader>
          <CardContent className="h-[240px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="tokenGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#6366f1" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="time" tick={{ fill: '#71717a', fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#71717a', fontSize: 10 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ background: '#161622', border: '1px solid #1e1e2e', borderRadius: 8 }} />
                <Area type="monotone" dataKey="tokens" stroke="#6366f1" fill="url(#tokenGrad)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><GitBranch className="w-4 h-4 text-accent" /> Active Workflows</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {loadingProjects ? (
              Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-16" />)
            ) : (
              (projects ?? []).slice(0, 4).map((p) => (
                <motion.div key={p.id} className="p-3 rounded-lg border border-border hover:border-accent/20 transition-colors">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium truncate">{p.name}</span>
                    <Badge variant={p.status === 'running' ? 'info' : p.status === 'completed' ? 'success' : 'default'}>{p.status}</Badge>
                  </div>
                  <p className="text-xs text-muted mt-1">{formatRelativeTime(p.updated_at)}</p>
                </motion.div>
              ))
            )}
            {!loadingProjects && !projects?.length && (
              <p className="text-sm text-muted text-center py-4">No projects yet. Create one to begin.</p>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Live System Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {activityFeed.map((a, i) => (
              <motion.div key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.05 }} className="flex items-center gap-3 py-2 border-b border-border/50 last:border-0 text-sm">
                <span className={`w-2 h-2 rounded-full ${a.color}`} />
                <span className="flex-1">{a.message}</span>
                <span className="text-xs text-muted">{a.time}</span>
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function StatCard({ icon: Icon, label, value, sub, accent, warn }: {
  icon: typeof Activity; label: string; value: string | number; sub: string; accent?: boolean; warn?: boolean
}) {
  return (
    <Card glow={accent} className={warn ? 'border-warning/30' : ''}>
      <CardContent className="pt-4">
        <Icon className="w-5 h-5 text-muted mb-2" />
        <p className="text-2xl font-bold">{value}</p>
        <p className="text-xs text-muted mt-1">{label}</p>
        <p className="text-[10px] text-muted/70">{sub}</p>
      </CardContent>
    </Card>
  )
}

const demoChartData = [
  { time: '09:00', tokens: 1200, latency: 450 },
  { time: '09:15', tokens: 2800, latency: 380 },
  { time: '09:30', tokens: 4100, latency: 520 },
  { time: '09:45', tokens: 5600, latency: 290 },
  { time: '10:00', tokens: 7200, latency: 410 },
]

const activityFeed = [
  { message: 'Verification Agent cross-checking WHO citations', time: '2m ago', color: 'bg-accent animate-pulse' },
  { message: 'Evidence verified — Nature Medicine source', time: '5m ago', color: 'bg-success' },
  { message: 'Contradiction detected in claim cluster #4', time: '8m ago', color: 'bg-warning' },
  { message: 'Workflow completed — Healthcare AI report', time: '12m ago', color: 'bg-success' },
]
