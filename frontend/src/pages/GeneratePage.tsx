import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import {
  Play,
  Loader2,
  Bot,
  FileText,
  AlertTriangle,
  CheckCircle2,
  Zap,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input, Textarea } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle, Badge, ProgressBar } from '@/components/ui/card'
import { WorkflowGraph } from '@/flows/WorkflowGraph'
import {
  useGenerateContent,
  useLatestContent,
  useWorkflow,
  useEvidence,
  useClaims,
  useContradictions,
} from '@/hooks/use-api'
import { useProjectStore, useWorkflowStore } from '@/store'
import { cn, confidenceColor, safeExternalUrl } from '@/lib/utils'
import type { ContentGeneratePayload } from '@/types'

export function GeneratePage() {
  const project = useProjectStore((s) => s.currentProject)
  const projectId = project?.id
  const [mode, setMode] = useState<'quick' | 'structured'>('quick')
  const [topic, setTopic] = useState('')
  const [form, setForm] = useState({
    title: '',
    tone: 'professional',
    content_type: 'research article',
    target_audience: 'enterprise leaders',
    points: '',
    keywords: '',
  })

  const generate = useGenerateContent(projectId)
  const { data: content, refetch: refetchContent } = useLatestContent(projectId, 'v2')
  const { data: workflow } = useWorkflow(projectId)
  const { data: evidence } = useEvidence(projectId)
  const { data: claims } = useClaims(projectId)
  const { data: contradictions } = useContradictions(projectId)

  const {
    activeAgent,
    currentTask,
    streamingContent,
    setWorkflow,
    setActiveAgent,
    clearStreamingContent,
  } = useWorkflowStore()

  useEffect(() => {
    if (workflow) setWorkflow(workflow)
  }, [workflow, setWorkflow])

  useEffect(() => {
    if (workflow?.current_agent) {
      setActiveAgent(workflow.current_agent, workflow.nodes?.find((n) => n.status === 'active')?.task)
    }
  }, [workflow, setActiveAgent])

  const handleGenerate = async () => {
    if (!projectId || !topic.trim()) return
    clearStreamingContent()
    const payload: ContentGeneratePayload = {
      topic: topic.trim(),
      mode: 'v2',
      ...(mode === 'structured' && {
        title: form.title || undefined,
        tone: form.tone,
        content_type: form.content_type,
        target_audience: form.target_audience,
        points_to_cover: form.points.split('\n').filter(Boolean),
        seo_keywords: form.keywords.split(',').map((s) => s.trim()).filter(Boolean),
      }),
    }
    await generate.mutateAsync(payload)
    refetchContent()
  }

  const articleText = streamingContent || content?.markdown || content?.content || ''
  const progress = workflow?.progress ?? (generate.isPending ? 35 : content ? 100 : 0)

  if (!projectId) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
        <Bot className="w-12 h-12 text-muted" />
        <h2 className="text-lg font-semibold">No project selected</h2>
        <p className="text-sm text-muted">Select or create a project from the Projects page.</p>
      </div>
    )
  }

  return (
    <motion.div className="space-y-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <motion.div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Research Mission Control</h1>
          <p className="text-sm text-muted mt-1">{project?.name} — live agent supervision</p>
        </div>
        <div className="flex gap-2">
          <Button variant={mode === 'quick' ? 'default' : 'secondary'} size="sm" onClick={() => setMode('quick')}>Quick Topic</Button>
          <Button variant={mode === 'structured' ? 'default' : 'secondary'} size="sm" onClick={() => setMode('structured')}>Structured</Button>
        </div>
      </motion.div>

      <Card glow={generate.isPending}>
        <CardContent className="pt-4 space-y-3">
          <div className="flex gap-3">
            <Input
              placeholder={mode === 'quick' ? 'Future of AI in Healthcare' : 'Research topic'}
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="flex-1"
            />
            <Button onClick={handleGenerate} disabled={generate.isPending || !topic.trim()}>
              {generate.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
              Launch Workflow
            </Button>
          </div>
          {mode === 'structured' && (
            <div className="grid md:grid-cols-2 gap-3">
              <Input placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
              <Input placeholder="Tone" value={form.tone} onChange={(e) => setForm({ ...form, tone: e.target.value })} />
              <Input placeholder="Content type" value={form.content_type} onChange={(e) => setForm({ ...form, content_type: e.target.value })} />
              <Input placeholder="Target audience" value={form.target_audience} onChange={(e) => setForm({ ...form, target_audience: e.target.value })} />
              <Textarea placeholder="Points to cover (one per line)" value={form.points} onChange={(e) => setForm({ ...form, points: e.target.value })} className="md:col-span-2" />
              <Input placeholder="SEO keywords (comma-separated)" value={form.keywords} onChange={(e) => setForm({ ...form, keywords: e.target.value })} className="md:col-span-2" />
            </div>
          )}
          <ProgressBar value={progress} />
        </CardContent>
      </Card>

      <div className="grid lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Zap className="w-4 h-4 text-accent" /> Workflow Graph</CardTitle>
          </CardHeader>
          <CardContent>
            <WorkflowGraph workflow={workflow} />
          </CardContent>
        </Card>

        <Card glow={!!activeAgent}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Bot className="w-4 h-4 text-accent" /> Active Agent Feed</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <AgentStatus label="Current Agent" value={activeAgent ?? workflow?.current_agent ?? 'Standby'} />
            <AgentStatus label="Current Task" value={currentTask ?? workflow?.current_task ?? 'Awaiting workflow start'} />
            <div className="grid grid-cols-2 gap-2 text-xs">
              <MetricPill icon={FileText} label="Evidence" value={evidence?.length ?? 0} />
              <MetricPill icon={CheckCircle2} label="Claims" value={claims?.length ?? 0} />
              <MetricPill icon={AlertTriangle} label="Contradictions" value={contradictions?.length ?? 0} warn={(contradictions?.length ?? 0) > 0} />
              <MetricPill icon={Zap} label="Confidence" value={`${Math.round((content?.confidence_score ?? 0) * 100)}%`} />
            </div>
            <LiveFeed items={buildFeed(evidence, claims, contradictions)} />
          </CardContent>
        </Card>
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle>Evidence Feed</CardTitle>
            <CardDescription>Live discoveries from research agents</CardDescription>
          </CardHeader>
          <CardContent className="max-h-[320px] overflow-y-auto space-y-2">
            {(evidence ?? []).length === 0 ? (
              <p className="text-sm text-muted text-center py-8">Evidence will appear as agents discover sources</p>
            ) : (
              evidence!.slice(0, 8).map((e) => (
                <motion.div key={e.id} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} className="p-3 rounded-lg border border-border hover:border-accent/20 text-sm">
                  <p className="line-clamp-2">{e.excerpt}</p>
                  <div className="flex items-center justify-between mt-2 text-xs text-muted">
                    <span>{e.title ?? 'Source'}</span>
                    <Badge variant="info">{Math.round(e.trust_score * 100)}% trust</Badge>
                  </div>
                </motion.div>
              ))
            )}
          </CardContent>
        </Card>

        <Card glow={generate.isPending}>
          <CardHeader>
            <CardTitle>Generated Article</CardTitle>
            {content?.confidence_score != null && (
              <Badge className={cn('w-fit', confidenceColor(content.confidence_score))}>
                {Math.round(content.confidence_score * 100)}% confidence
              </Badge>
            )}
          </CardHeader>
          <CardContent className="max-h-[320px] overflow-y-auto">
            {articleText ? (
              <div className="markdown-body prose-invert text-sm">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{articleText}</ReactMarkdown>
              </div>
            ) : (
              <p className="text-sm text-muted text-center py-8">
                {generate.isPending ? 'Streaming article content...' : 'Launch a workflow to generate verified research content'}
              </p>
            )}
            {content?.citations?.map((c) => (
              <a key={c.id} href={safeExternalUrl(c.url)} target="_blank" rel="noopener noreferrer" className="citation-badge mt-2 mr-2">
                [{c.source_title ?? 'source'}]
              </a>
            ))}
          </CardContent>
        </Card>
      </div>
    </motion.div>
  )
}

function AgentStatus({ label, value }: { label: string; value: string }) {
  return (
    <div className="p-3 rounded-lg bg-surface-elevated border border-border">
      <p className="text-[10px] text-muted uppercase tracking-wider">{label}</p>
      <p className="text-sm font-medium text-accent-glow mt-1">{value}</p>
    </div>
  )
}

function MetricPill({ icon: Icon, label, value, warn }: { icon: typeof FileText; label: string; value: string | number; warn?: boolean }) {
  return (
    <div className={cn('p-2 rounded-lg border border-border flex items-center gap-2', warn && 'border-warning/30')}>
      <Icon className="w-3 h-3 text-muted" />
      <span className="text-muted">{label}</span>
      <span className="ml-auto font-medium">{value}</span>
    </div>
  )
}

function LiveFeed({ items }: { items: { text: string; type: string }[] }) {
  return (
    <div className="space-y-1 max-h-[120px] overflow-y-auto">
      {items.map((item, i) => (
        <div key={i} className="text-xs py-1 border-b border-border/50 last:border-0 flex gap-2">
          <span className="text-accent">→</span>
          <span className="text-muted">{item.text}</span>
        </div>
      ))}
    </div>
  )
}

function buildFeed(
  evidence?: { excerpt: string }[],
  claims?: { text: string }[],
  contradictions?: { claim_a: string }[],
) {
  const items: { text: string; type: string }[] = []
  evidence?.slice(0, 2).forEach((e) => items.push({ text: `Evidence: ${e.excerpt.slice(0, 60)}...`, type: 'evidence' }))
  claims?.slice(0, 2).forEach((c) => items.push({ text: `Claim extracted: ${c.text.slice(0, 60)}`, type: 'claim' }))
  contradictions?.slice(0, 1).forEach((c) => items.push({ text: `Contradiction: ${c.claim_a.slice(0, 60)}`, type: 'contradiction' }))
  if (!items.length) items.push({ text: 'Agents standing by for workflow execution', type: 'idle' })
  return items
}
