import { motion } from 'framer-motion'
import { Activity, Cpu, Clock, RefreshCw, Shield, FileText } from 'lucide-react'
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, Radar,
} from 'recharts'
import { Card, CardContent, CardDescription, CardHeader, CardTitle, Skeleton } from '@/components/ui/card'
import { useTelemetry } from '@/hooks/use-api'
import { useProjectStore } from '@/store'
import { useAnimatedCounter } from '@/hooks/use-stream'
import { formatNumber } from '@/lib/utils'

export function TelemetryPage() {
  const projectId = useProjectStore((s) => s.currentProject?.id)
  const { data: telemetry, isLoading } = useTelemetry(projectId)

  const tokens = useAnimatedCounter(telemetry?.token_usage ?? 0)
  const latency = useAnimatedCounter(telemetry?.latency_ms ?? 0)
  const retries = useAnimatedCounter(telemetry?.retry_count ?? 0)

  const timeline = telemetry?.timeline?.map((p) => ({
    time: new Date(p.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    tokens: p.tokens,
    latency: p.latency,
    agents: p.active_agents,
  })) ?? demoTimeline

  const radarData = [
    { metric: 'Evidence', value: (telemetry?.evidence_coverage ?? 0.85) * 100 },
    { metric: 'Citations', value: (telemetry?.citation_density ?? 0.72) * 100 },
    { metric: 'Sources', value: (telemetry?.source_quality ?? 0.91) * 100 },
    { metric: 'Safety', value: (1 - (telemetry?.hallucination_risk ?? 0.12)) * 100 },
  ]

  if (!projectId) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-3">
        <Activity className="w-10 h-10 text-muted" />
        <p className="text-sm text-muted">Select a project to view telemetry</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <motion.div>
        <h1 className="text-2xl font-bold">Telemetry & Observability</h1>
        <p className="text-sm text-muted mt-1">Token usage, latency, risk metrics, and coverage analytics</p>
      </motion.div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard icon={Cpu} label="Token Usage" value={isLoading ? '—' : formatNumber(tokens)} />
        <MetricCard icon={Clock} label="Latency" value={isLoading ? '—' : `${latency}ms`} />
        <MetricCard icon={RefreshCw} label="Retries" value={isLoading ? '—' : retries} warn={retries > 0} />
        <MetricCard icon={Shield} label="Hallucination Risk" value={isLoading ? '—' : `${Math.round((telemetry?.hallucination_risk ?? 0.12) * 100)}%`} />
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Token & Latency Timeline</CardTitle>
          </CardHeader>
          <CardContent className="h-[260px]">
            {isLoading ? <Skeleton className="h-full" /> : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={timeline}>
                  <defs>
                    <linearGradient id="telGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#6366f1" stopOpacity={0.4} />
                      <stop offset="100%" stopColor="#6366f1" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="time" tick={{ fill: '#71717a', fontSize: 10 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#71717a', fontSize: 10 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ background: '#161622', border: '1px solid #1e1e2e', borderRadius: 8 }} />
                  <Area type="monotone" dataKey="tokens" stroke="#6366f1" fill="url(#telGrad)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Quality Radar</CardTitle>
            <CardDescription>Evidence, citation, and source quality indices</CardDescription>
          </CardHeader>
          <CardContent className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData}>
                <PolarGrid stroke="#1e1e2e" />
                <PolarAngleAxis dataKey="metric" tick={{ fill: '#71717a', fontSize: 10 }} />
                <Radar dataKey="value" stroke="#6366f1" fill="#6366f1" fillOpacity={0.3} />
              </RadarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm flex items-center gap-2"><FileText className="w-4 h-4" /> Agent Performance</CardTitle>
        </CardHeader>
        <CardContent className="h-[200px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={telemetry?.agent_metrics ?? demoAgents}>
              <XAxis dataKey="agent" tick={{ fill: '#71717a', fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#71717a', fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: '#161622', border: '1px solid #1e1e2e', borderRadius: 8 }} />
              <Bar dataKey="tokens" fill="#6366f1" radius={[4, 4, 0, 0]} />
              <Bar dataKey="duration_ms" fill="#06b6d4" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  )
}

function MetricCard({ icon: Icon, label, value, warn }: { icon: typeof Activity; label: string; value: string | number; warn?: boolean }) {
  return (
    <Card className={warn ? 'border-warning/30' : ''}>
      <CardContent className="pt-4">
        <Icon className="w-4 h-4 text-muted mb-2" />
        <p className="text-xl font-bold">{value}</p>
        <p className="text-xs text-muted mt-1">{label}</p>
      </CardContent>
    </Card>
  )
}

const demoTimeline = [
  { time: '09:00', tokens: 800, latency: 320, agents: 2 },
  { time: '09:15', tokens: 2100, latency: 280, agents: 4 },
  { time: '09:30', tokens: 4500, latency: 410, agents: 3 },
  { time: '09:45', tokens: 6200, latency: 250, agents: 2 },
]

const demoAgents = [
  { agent: 'Research', tokens: 2400, duration_ms: 1200 },
  { agent: 'Claims', tokens: 800, duration_ms: 450 },
  { agent: 'Verify', tokens: 1600, duration_ms: 2100 },
  { agent: 'Writer', tokens: 3200, duration_ms: 1800 },
]
