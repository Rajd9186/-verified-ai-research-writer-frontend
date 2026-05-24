import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Send, Bot, Sparkles, GitBranch, FileSearch, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/input'
import { Badge } from '@/components/ui/card'
import { useChatStore, useProjectStore, useWorkflowStore } from '@/store'
import { api } from '@/services/api'
import { cn, safeExternalUrl } from '@/lib/utils'
import type { Citation } from '@/types'

const SUGGESTIONS = [
  'Summarize the latest evidence findings',
  'Explain detected contradictions',
  'Show citation trust scores',
  'What is the verification agent doing?',
]

export function CopilotPanel() {
  const [input, setInput] = useState('')
  const project = useProjectStore((s) => s.currentProject)
  const { messages, isStreaming, addMessage, setStreaming, appendToLastAssistant } = useChatStore()
  const activeAgent = useWorkflowStore((s) => s.activeAgent)

  const send = async (text: string) => {
    if (!text.trim() || !project) return
    const userMsg = {
      id: crypto.randomUUID(),
      role: 'user' as const,
      content: text.trim(),
      timestamp: new Date().toISOString(),
    }
    addMessage(userMsg)
    setInput('')
    setStreaming(true)

    const assistantMsg = {
      id: crypto.randomUUID(),
      role: 'assistant' as const,
      content: '',
      timestamp: new Date().toISOString(),
      streaming: true,
    }
    addMessage(assistantMsg)

    try {
      const res = await api.chat.send(project.id, { message: text })
      appendToLastAssistant(res.response)
    } catch {
      appendToLastAssistant('Unable to reach Research Copilot. Ensure the backend is running.')
    } finally {
      setStreaming(false)
    }
  }

  return (
    <motion.aside
      initial={false}
      className="flex flex-col border-l border-border bg-surface/90 backdrop-blur-xl h-full w-[360px] shrink-0"
    >
      <div className="flex items-center gap-2 px-4 h-14 border-b border-border">
        <div className="w-8 h-8 rounded-lg bg-accent/20 flex items-center justify-center">
          <Bot className="w-4 h-4 text-accent-glow" />
        </div>
        <div>
          <p className="text-sm font-semibold">Research Copilot</p>
          <p className="text-[10px] text-muted">Context-aware AI assistant</p>
        </div>
      </div>

      {activeAgent && (
        <div className="px-4 py-2 border-b border-border bg-accent/5">
          <p className="text-[10px] text-muted uppercase tracking-wider">Active Agent</p>
          <p className="text-xs text-accent-glow font-medium">{activeAgent}</p>
        </div>
      )}

      <motion.div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && (
          <motion.div className="space-y-3">
            <p className="text-xs text-muted">Suggested prompts</p>
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                onClick={() => send(s)}
                className="w-full text-left text-xs p-3 rounded-lg border border-border hover:border-accent/30 hover:bg-surface-elevated transition-all"
              >
                <Sparkles className="w-3 h-3 inline mr-2 text-accent" />
                {s}
              </button>
            ))}
          </motion.div>
        )}
        <AnimatePresence>
          {messages.map((m) => (
            <motion.div
              key={m.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className={cn('flex gap-2', m.role === 'user' ? 'justify-end' : 'justify-start')}
            >
              {m.role === 'assistant' && (
                <div className="w-6 h-6 rounded-md bg-accent/20 flex items-center justify-center shrink-0 mt-1">
                  <Bot className="w-3 h-3 text-accent-glow" />
                </div>
              )}
              <div
                className={cn(
                  'max-w-[85%] rounded-lg px-3 py-2 text-sm',
                  m.role === 'user'
                    ? 'bg-accent/20 text-foreground border border-accent/20'
                    : 'bg-surface-elevated border border-border',
                )}
              >
                {m.content || (m.streaming && <Loader2 className="w-4 h-4 animate-spin text-muted" />)}
                {m.citations?.map((c: Citation) => (
                  <a
                    key={c.id}
                    href={safeExternalUrl(c.url)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block mt-2 p-2 rounded border border-border text-xs hover:border-accent/30"
                  >
                    <span className="text-accent-glow">{c.source_title ?? c.url}</span>
                    <Badge variant="info" className="ml-2">{Math.round(c.trust_score * 100)}%</Badge>
                  </a>
                ))}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>

      <div className="p-4 border-t border-border space-y-2">
        <div className="flex gap-1">
          <Button variant="ghost" size="sm" className="text-xs h-7">
            <GitBranch className="w-3 h-3 mr-1" /> Workflow
          </Button>
          <Button variant="ghost" size="sm" className="text-xs h-7">
            <FileSearch className="w-3 h-3 mr-1" /> Evidence
          </Button>
        </div>
        <div className="flex gap-2">
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={project ? 'Ask about research, evidence, workflows...' : 'Select a project first'}
            className="min-h-[60px] text-sm"
            disabled={!project || isStreaming}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                send(input)
              }
            }}
          />
          <Button size="icon" onClick={() => send(input)} disabled={!project || isStreaming || !input.trim()}>
            {isStreaming ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          </Button>
        </div>
      </div>
    </motion.aside>
  )
}
