import { motion } from 'framer-motion'
import { Link2, ExternalLink, Shield, AlertCircle, CheckCircle2 } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle, Badge, Skeleton } from '@/components/ui/card'
import { useHyperlinks, useHyperlinksSummary, useSources } from '@/hooks/use-api'
import { useProjectStore } from '@/store'
import { safeExternalUrl, formatRelativeTime } from '@/lib/utils'
import type { HyperlinkStatus } from '@/types'

const statusIcon: Record<HyperlinkStatus, typeof CheckCircle2> = {
  valid: CheckCircle2,
  broken: AlertCircle,
  redirect: Link2,
  unknown: Shield,
}

const statusVariant: Record<HyperlinkStatus, 'success' | 'danger' | 'warning' | 'default'> = {
  valid: 'success',
  broken: 'danger',
  redirect: 'warning',
  unknown: 'default',
}

export function CitationsPage() {
  const projectId = useProjectStore((s) => s.currentProject?.id)
  const { data: hyperlinks, isLoading } = useHyperlinks(projectId)
  const { data: summary } = useHyperlinksSummary(projectId)
  const { data: sources } = useSources(projectId)

  if (!projectId) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-3">
        <Link2 className="w-10 h-10 text-muted" />
        <p className="text-sm text-muted">Select a project for citation intelligence</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Citation Intelligence</h1>
        <p className="text-sm text-muted mt-1">Source authority, link health, and trust rankings</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <SummaryCard label="Total Links" value={summary?.total ?? hyperlinks?.length ?? 0} />
        <SummaryCard label="Valid" value={summary?.valid ?? 0} success />
        <SummaryCard label="Broken" value={summary?.broken ?? 0} danger={(summary?.broken ?? 0) > 0} />
        <SummaryCard label="Avg Trust" value={`${Math.round((summary?.average_trust ?? 0.88) * 100)}%`} />
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Citation Graph</CardTitle>
            <CardDescription>Evidence relationships and source connections</CardDescription>
          </CardHeader>
          <CardContent>
            <CitationGraph sources={sources ?? []} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Link Health Monitor</CardTitle>
          </CardHeader>
          <CardContent className="max-h-[320px] overflow-y-auto space-y-2">
            {isLoading ? (
              Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-14" />)
            ) : (
              (hyperlinks ?? sources?.map((s) => ({
                id: s.id,
                url: s.url,
                status: s.status,
                trust_score: s.authority_score,
                citation_count: 1,
                last_checked: s.last_checked ?? new Date().toISOString(),
              })) ?? []).map((link) => {
                const Icon = statusIcon[link.status] ?? Shield
                return (
                  <motion.div key={link.id} className="flex items-center gap-3 p-3 rounded-lg border border-border hover:border-accent/20 text-sm">
                    <Icon className={`w-4 h-4 shrink-0 ${link.status === 'valid' ? 'text-success' : link.status === 'broken' ? 'text-danger' : 'text-warning'}`} />
                    <div className="flex-1 min-w-0">
                      <a href={safeExternalUrl(link.url)} target="_blank" rel="noopener noreferrer" className="truncate block hover:text-accent-glow">
                        {link.url}
                      </a>
                      <p className="text-xs text-muted">{formatRelativeTime(link.last_checked)}</p>
                    </div>
                    <Badge variant={statusVariant[link.status]}>{link.status}</Badge>
                    <span className="text-xs font-mono">{Math.round(link.trust_score * 100)}%</span>
                  </motion.div>
                )
              })
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

function SummaryCard({ label, value, success, danger }: { label: string; value: string | number; success?: boolean; danger?: boolean }) {
  return (
    <Card className={danger ? 'border-danger/30' : success ? 'border-success/30' : ''}>
      <CardContent className="pt-4 text-center">
        <p className={`text-2xl font-bold ${success ? 'text-success' : danger ? 'text-danger' : ''}`}>{value}</p>
        <p className="text-xs text-muted mt-1">{label}</p>
      </CardContent>
    </Card>
  )
}

function CitationGraph({ sources }: { sources: { id: string; title: string; authority_score: number }[] }) {
  const items = sources.length ? sources.slice(0, 8) : demoSources
  return (
    <div className="relative h-[280px] flex items-center justify-center">
      <div className="absolute w-16 h-16 rounded-full bg-accent/20 border-2 border-accent flex items-center justify-center z-10">
        <span className="text-[10px] font-medium text-accent-glow">Article</span>
      </div>
      {items.map((s, i) => {
        const angle = (i / items.length) * 2 * Math.PI - Math.PI / 2
        const x = Math.cos(angle) * 110
        const y = Math.sin(angle) * 90
        return (
          <motion.div
            key={s.id}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.08 }}
            className="absolute w-20 h-20 rounded-xl bg-surface-elevated border border-border flex flex-col items-center justify-center p-2 text-center"
            style={{ transform: `translate(${x}px, ${y}px)` }}
          >
            <ExternalLink className="w-3 h-3 text-muted mb-1" />
            <span className="text-[9px] line-clamp-2">{s.title}</span>
            <span className="text-[9px] text-accent-glow mt-0.5">{Math.round(s.authority_score * 100)}%</span>
          </motion.div>
        )
      })}
    </div>
  )
}

const demoSources = [
  { id: '1', title: 'WHO Guidelines', authority_score: 0.95 },
  { id: '2', title: 'Nature Medicine', authority_score: 0.92 },
  { id: '3', title: 'PubMed Central', authority_score: 0.88 },
  { id: '4', title: 'NIH Research', authority_score: 0.91 },
]
