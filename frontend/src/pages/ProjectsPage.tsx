import { useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import { Plus, Search, Trash2, FolderOpen, ArrowUpDown } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle, Badge, Skeleton } from '@/components/ui/card'
import { useProjects, useCreateProject, useQuickProject, useDeleteProject } from '@/hooks/use-api'
import { useProjectStore } from '@/store'
import { formatRelativeTime, confidenceColor } from '@/lib/utils'
import type { ProjectCreatePayload } from '@/types'

export function ProjectsPage() {
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState<'updated' | 'name' | 'confidence'>('updated')
  const [showCreate, setShowCreate] = useState(false)
  const [quickTopic, setQuickTopic] = useState('')
  const { data: projects, isLoading } = useProjects()
  const createProject = useCreateProject()
  const quickProject = useQuickProject()
  const deleteProject = useDeleteProject()
  const { setCurrentProject, currentProject } = useProjectStore()

  const filtered = useMemo(() => {
    let list = projects ?? []
    if (search) list = list.filter((p) => p.name.toLowerCase().includes(search.toLowerCase()) || p.topic?.toLowerCase().includes(search.toLowerCase()))
    return [...list].sort((a, b) => {
      if (sort === 'name') return a.name.localeCompare(b.name)
      if (sort === 'confidence') return (b.confidence_score ?? 0) - (a.confidence_score ?? 0)
      return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
    })
  }, [projects, search, sort])

  const handleCreate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    const payload: ProjectCreatePayload = {
      name: fd.get('name') as string,
      topic: fd.get('topic') as string,
      title: fd.get('title') as string || undefined,
      tone: fd.get('tone') as string || undefined,
      content_type: fd.get('content_type') as string || undefined,
      target_audience: fd.get('target_audience') as string || undefined,
      points_to_cover: (fd.get('points') as string)?.split('\n').filter(Boolean),
      seo_keywords: (fd.get('keywords') as string)?.split(',').map((s) => s.trim()).filter(Boolean),
    }
    const p = await createProject.mutateAsync(payload)
    setCurrentProject(p)
    setShowCreate(false)
  }

  const handleQuick = async () => {
    if (!quickTopic.trim()) return
    const p = await quickProject.mutateAsync({ topic: quickTopic })
    setCurrentProject(p)
    setQuickTopic('')
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Research Projects</h1>
          <p className="text-sm text-muted mt-1">Manage and monitor AI research missions</p>
        </div>
        <Button onClick={() => setShowCreate(true)}><Plus className="w-4 h-4" /> New Project</Button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
          <Input placeholder="Search projects..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
        </div>
        <Button variant="secondary" onClick={() => setSort(sort === 'updated' ? 'confidence' : sort === 'confidence' ? 'name' : 'updated')}>
          <ArrowUpDown className="w-4 h-4" /> Sort
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Quick Topic Mode</CardTitle>
          <CardDescription>Enter a topic — AI generates title, keywords, and outline</CardDescription>
        </CardHeader>
        <CardContent className="flex gap-2">
          <Input placeholder="Future of AI in Healthcare" value={quickTopic} onChange={(e) => setQuickTopic(e.target.value)} />
          <Button onClick={handleQuick} disabled={quickProject.isPending}>Create</Button>
        </CardContent>
      </Card>

      {showCreate && (
        <Card glow>
          <CardHeader><CardTitle>Create Structured Project</CardTitle></CardHeader>
          <CardContent>
            <form onSubmit={handleCreate} className="grid md:grid-cols-2 gap-4">
              <Input name="name" placeholder="Project name" required />
              <Input name="topic" placeholder="Topic" required />
              <Input name="title" placeholder="Title" />
              <Input name="tone" placeholder="Tone (professional, academic...)" />
              <Input name="content_type" placeholder="Content type (article, report...)" />
              <Input name="target_audience" placeholder="Target audience" />
              <textarea name="points" placeholder="Points to cover (one per line)" className="md:col-span-2 min-h-[80px] rounded-lg border border-border bg-surface px-3 py-2 text-sm" />
              <Input name="keywords" placeholder="SEO keywords (comma-separated)" className="md:col-span-2" />
              <motion.div className="md:col-span-2 flex gap-2">
                <Button type="submit" disabled={createProject.isPending}>Create Project</Button>
                <Button type="button" variant="ghost" onClick={() => setShowCreate(false)}>Cancel</Button>
              </motion.div>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
        {isLoading ? Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-40" />) : filtered.map((p) => (
          <motion.div key={p.id} whileHover={{ y: -2 }} transition={{ duration: 0.2 }}>
            <Card className={currentProject?.id === p.id ? 'border-accent/40 glow-active' : ''}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <CardTitle className="truncate">{p.name}</CardTitle>
                  <Badge variant={p.status === 'running' ? 'info' : p.status === 'completed' ? 'success' : 'default'}>{p.status}</Badge>
                </div>
                <CardDescription className="truncate">{p.topic ?? p.title}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between text-xs text-muted mb-3">
                  <span className={confidenceColor(p.confidence_score ?? 0.85)}>
                    {Math.round((p.confidence_score ?? 0.85) * 100)}% confidence
                  </span>
                  <span>{formatRelativeTime(p.updated_at)}</span>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="secondary" className="flex-1" onClick={() => setCurrentProject(p)}>
                    <FolderOpen className="w-3 h-3" /> Select
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => deleteProject.mutate(p.id)}>
                    <Trash2 className="w-3 h-3 text-danger" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
