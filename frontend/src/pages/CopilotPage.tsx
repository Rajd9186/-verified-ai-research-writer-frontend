import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Send, Bot, Sparkles, GitBranch, FileSearch, Loader2, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/input'
import { Card, CardContent, Badge } from '@/components/ui/card'
import { useChatStore, useProjectStore, useWorkflowStore } from '@/store'
import { api } from '@/services/api'
import { cn, safeExternalUrl } from '@/lib/utils'
import { useNavigate } from 'react-router-dom'
import type { Citation } from '@/types'

const SUGGESTIONS = [
  'Summarize the latest generated report',
  'Explain the top contradictions',
  'Which sources have the highest trust scores?',
  'Start a new research workflow on this topic',
  'Navigate to the evidence explorer',
]

export function CopilotPage() {
  const [input, setInput] = useState('')
  const navigate = useNavigate()
  const project = useProjectStore((s) => s.currentProject)
  const activeAgent = useWorkflowStore((s) => s.activeAgent)
  const { messages, isStreaming, addMessage, appendToLastAssistant, setStreaming, clearMessages } = useChatStore()

  const send = async (text: string) => {
    if (!text.trim()) return

    if (text.toLowerCase().includes('evidence explorer') || text.toLowerCase().includes('navigate to evidence')) {
      navigate('/app/evidence')
      return
    }
    if (text.toLowerCase().includes('workflow') && text.toLowerCase().includes('monitor')) {
      navigate('/app/workflow')
      return
    }
    if (!project) {
      addMessage({
        id: crypto.randomUUID(),
        role: 'assistant',
        content: 'Please select a project first to enable context-aware assistance.',
        timestamp: new Date().toISOString(),
      })
      return
    }

    addMessage({ id: crypto.randomUUID(), role: 'user', content: text.trim(), timestamp: new Date().toISOString() })
    setInput('')
    setStreaming(true)
    addMessage({ id: crypto.randomUUID(), role: 'assistant', content: '', timestamp: new Date().toISOString(), streaming: true })

    try {
      const res = await api.chat.send(project.id, { message: text })
      appendToLastAssistant(res.response)
    } catch {
      appendToLastAssistant('Unable to reach Research Copilot. Ensure the backend is running at localhost:8000.')
    } finally {
      setStreaming(false)
    }
  }

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-2xl font-bold">Research Copilot</h1>
          <p className="text-sm text-muted mt-1">
            {project ? `Context: ${project.name}` : 'No project selected'}
            {activeAgent && ` · Active: ${activeAgent}`}
          </p>
        </div>
        <Button variant="ghost" size="sm" onClick={clearMessages}>
          <Trash2 className="w-4 h-4" /> Clear
        </Button>
      </div>

      {messages.length === 0 && (
        <div className="grid sm:grid-cols-2 gap-2 mb-4">
          {SUGGESTIONS.map((s) => (
            <button
              key={s}
              onClick={() => send(s)}
              className="text-left text-sm p-3 rounded-lg border border-border hover:border-accent/30 hover:bg-surface-elevated transition-all"
            >
              <Sparkles className="w-3 h-3 inline mr-2 text-accent" />
              {s}
            </button>
          ))}
        </div>
      )}

      <Card className="flex-1 flex flex-col min-h-0">
        <CardContent className="flex-1 overflow-y-auto p-4 space-y-4">
          <AnimatePresence>
            {messages.map((m) => (
              <motion.div
                key={m.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className={cn('flex gap-3', m.role === 'user' ? 'justify-end' : 'justify-start')}
              >
                {m.role === 'assistant' && (
                  <div className="w-8 h-8 rounded-lg bg-accent/20 flex items-center justify-center shrink-0">
                    <Bot className="w-4 h-4 text-accent-glow" />
                  </div>
                )}
                <motion.div className={cn('max-w-[80%] rounded-xl px-4 py-3 text-sm', m.role === 'user' ? 'bg-accent/15 border border-accent/20' : 'bg-surface-elevated border border-border')}>
                  {m.content || (m.streaming && <Loader2 className="w-4 h-4 animate-spin" />)}
                  {m.citations?.map((c: Citation) => (
                    <a key={c.id} href={safeExternalUrl(c.url)} target="_blank" rel="noopener noreferrer" className="block mt-2 p-2 rounded border border-border text-xs hover:border-accent/30">
                      {c.source_title ?? c.url}
                      <Badge variant="info" className="ml-2">{Math.round(c.trust_score * 100)}%</Badge>
                    </a>
                  ))}
                </motion.div>
              </motion.div>
            ))}
          </AnimatePresence>
        </CardContent>

        <div className="p-4 border-t border-border space-y-2">
          <div className="flex gap-2">
            <Button variant="ghost" size="sm" onClick={() => navigate('/app/workflow')}><GitBranch className="w-3 h-3" /> Workflow</Button>
            <Button variant="ghost" size="sm" onClick={() => navigate('/app/evidence')}><FileSearch className="w-3 h-3" /> Evidence</Button>
          </div>
          <div className="flex gap-2">
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about reports, evidence, contradictions, or control workflows..."
              className="min-h-[60px]"
              disabled={isStreaming}
              onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(input) } }}
            />
            <Button size="icon" onClick={() => send(input)} disabled={isStreaming || !input.trim()}>
              {isStreaming ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            </Button>
          </div>
        </div>
      </Card>
    </div>
  )
}
