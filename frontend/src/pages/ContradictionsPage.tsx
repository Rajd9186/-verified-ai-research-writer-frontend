import { motion } from 'framer-motion'
import { AlertTriangle, CheckCircle2, ArrowRight, Scale } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle, Badge, Skeleton } from '@/components/ui/card'
import { useContradictions, useResolveContradiction } from '@/hooks/use-api'
import { useProjectStore } from '@/store'
import { formatRelativeTime, safeExternalUrl } from '@/lib/utils'
import type { Severity } from '@/types'

const severityVariant: Record<Severity, 'default' | 'warning' | 'danger' | 'info'> = {
  low: 'info',
  medium: 'warning',
  high: 'danger',
  critical: 'danger',
}

export function ContradictionsPage() {
  const projectId = useProjectStore((s) => s.currentProject?.id)
  const { data: contradictions, isLoading } = useContradictions(projectId)
  const resolve = useResolveContradiction(projectId)

  const open = contradictions?.filter((c) => c.status === 'open') ?? []
  const resolved = contradictions?.filter((c) => c.status !== 'open') ?? []

  if (!projectId) {
    return (
      <motion.div className="flex flex-col items-center justify-center min-h-[400px] gap-3">
        <AlertTriangle className="w-10 h-10 text-muted" />
        <p className="text-sm text-muted">Select a project to view contradictions</p>
      </motion.div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Contradiction Intelligence</h1>
        <p className="text-sm text-muted mt-1">Conflicting claims, severity analysis, and resolution workflows</p>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <Card className={open.length > 0 ? 'border-warning/30' : ''}>
          <CardContent className="pt-4 text-center">
            <p className="text-2xl font-bold text-warning">{open.length}</p>
            <p className="text-xs text-muted">Open Conflicts</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 text-center">
            <p className="text-2xl font-bold text-success">{resolved.length}</p>
            <p className="text-xs text-muted">Resolved</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 text-center">
            <p className="text-2xl font-bold">{contradictions?.length ?? 0}</p>
            <p className="text-xs text-muted">Total Detected</p>
          </CardContent>
        </Card>
      </div>

      {isLoading ? (
        <div className="space-y-4">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-32" />)}</div>
      ) : (
        <div className="space-y-4">
          {open.map((c, i) => (
            <motion.div key={c.id} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}>
              <Card className="border-warning/20">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2 text-sm">
                      <AlertTriangle className="w-4 h-4 text-warning" />
                      Conflicting Claims
                    </CardTitle>
                    <Badge variant={severityVariant[c.severity]}>{c.severity}</Badge>
                  </div>
                  <CardDescription>Detected {formatRelativeTime(c.detected_at)} · Impact −{Math.round(c.confidence_impact * 100)}%</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-2 gap-4">
                    <ClaimBlock label="Claim A" text={c.claim_a} source={c.source_a} />
                    <ClaimBlock label="Claim B" text={c.claim_b} source={c.source_b} />
                  </div>
                  <div className="flex justify-end mt-4">
                    <Button size="sm" onClick={() => resolve.mutate(c.id)} disabled={resolve.isPending}>
                      <CheckCircle2 className="w-3 h-3" /> Resolve
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
          {!open.length && (
            <Card>
              <CardContent className="py-12 text-center">
                <Scale className="w-8 h-8 text-success mx-auto mb-2" />
                <p className="text-sm text-muted">No open contradictions — evidence is consistent</p>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  )
}

function ClaimBlock({ label, text, source }: { label: string; text: string; source?: { title: string; url: string } }) {
  return (
    <div className="p-3 rounded-lg bg-surface-elevated border border-border">
      <p className="text-[10px] text-muted uppercase tracking-wider mb-1">{label}</p>
      <p className="text-sm">{text}</p>
      {source && (
        <a href={safeExternalUrl(source.url)} target="_blank" rel="noopener noreferrer" className="text-xs text-accent-glow mt-2 flex items-center gap-1 hover:underline">
          {source.title} <ArrowRight className="w-3 h-3" />
        </a>
      )}
    </div>
  )
}
