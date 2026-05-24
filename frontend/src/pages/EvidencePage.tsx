import { motion } from 'framer-motion'
import { FileSearch, Shield, ExternalLink, Clock } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle, Badge, Skeleton } from '@/components/ui/card'
import { useEvidence, useClaims, useSources } from '@/hooks/use-api'
import { useProjectStore } from '@/store'
import { safeExternalUrl, confidenceColor, formatRelativeTime } from '@/lib/utils'

export function EvidencePage() {
  const projectId = useProjectStore((s) => s.currentProject?.id)
  const { data: evidence, isLoading } = useEvidence(projectId)
  const { data: claims } = useClaims(projectId)
  const { data: sources } = useSources(projectId)

  if (!projectId) return <EmptyState message="Select a project to explore evidence" />

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Evidence Explorer</h1>
        <p className="text-sm text-muted mt-1">Inspect sources, trust scores, and claim mappings</p>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <Stat label="Evidence Items" value={evidence?.length ?? 0} />
        <Stat label="Verified Claims" value={claims?.filter((c) => c.verified).length ?? 0} />
        <Stat label="Sources" value={sources?.length ?? 0} />
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        {isLoading
          ? Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-36" />)
          : (evidence ?? []).map((e, i) => (
              <motion.div key={e.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                <Card className="hover:border-accent/20">
                  <CardHeader>
                    <div className="flex items-start justify-between gap-2">
                      <CardTitle className="text-sm flex items-center gap-2">
                        <FileSearch className="w-4 h-4 text-accent shrink-0" />
                        {e.title ?? 'Evidence Item'}
                      </CardTitle>
                      <Badge variant="info">{Math.round(e.trust_score * 100)}% trust</Badge>
                    </div>
                    <CardDescription className="flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {formatRelativeTime(e.discovered_at)}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted line-clamp-3">{e.excerpt}</p>
                    <div className="flex items-center justify-between mt-3 text-xs">
                      <span className={confidenceColor(e.relevance_score)}>Relevance {Math.round(e.relevance_score * 100)}%</span>
                      {e.url && (
                        <a href={safeExternalUrl(e.url)} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-accent-glow hover:underline">
                          View source <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
      </div>

      {!isLoading && !evidence?.length && (
        <Card>
          <CardContent className="py-12 text-center text-muted text-sm">
            No evidence retrieved yet. Run a research workflow to discover sources.
          </CardContent>
        </Card>
      )}
    </div>
  )
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <Card>
      <CardContent className="pt-4 text-center">
        <p className="text-2xl font-bold">{value}</p>
        <p className="text-xs text-muted mt-1">{label}</p>
      </CardContent>
    </Card>
  )
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] gap-3">
      <Shield className="w-10 h-10 text-muted" />
      <p className="text-sm text-muted">{message}</p>
    </div>
  )
}
