import { Search, Bell, Circle, PanelRightClose, PanelRightOpen } from 'lucide-react'
import { motion } from 'framer-motion'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/card'
import { useAppStore, useProjectStore, useWorkflowStore, useNotificationStore } from '@/store'
import { useHealth } from '@/hooks/use-api'
import { cn } from '@/lib/utils'

export function TopNavbar() {
  const { data: health } = useHealth()
  const project = useProjectStore((s) => s.currentProject)
  const activeAgent = useWorkflowStore((s) => s.activeAgent)
  const currentTask = useWorkflowStore((s) => s.currentTask)
  const workflow = useWorkflowStore((s) => s.workflow)
  const copilotOpen = useAppStore((s) => s.copilotOpen)
  const toggleCopilot = useAppStore((s) => s.toggleCopilot)
  const unread = useNotificationStore((s) => s.unreadCount)
  const isRunning = workflow?.status === 'running'

  return (
    <header className="h-14 border-b border-border glass flex items-center gap-4 px-4 shrink-0">
      <motion.div className="flex items-center gap-2 min-w-0">
        <span className="text-xs text-muted uppercase tracking-wider shrink-0">Project</span>
        <span className="text-sm font-medium truncate max-w-[180px]">
          {project?.name ?? 'No project selected'}
        </span>
      </motion.div>

      <div className="hidden md:flex items-center gap-3 px-3 py-1.5 rounded-lg bg-surface-elevated border border-border">
        <div className="flex items-center gap-1.5">
          <Circle
            className={cn('w-2 h-2 fill-current', isRunning ? 'text-success animate-pulse' : 'text-muted')}
          />
          <span className="text-xs capitalize">{workflow?.status ?? project?.status ?? 'idle'}</span>
        </div>
        {activeAgent && (
          <>
            <span className="text-border">|</span>
            <span className="text-xs text-accent-glow font-medium truncate max-w-[120px]">
              {activeAgent}
            </span>
          </>
        )}
        {currentTask && (
          <>
            <span className="text-border hidden lg:inline">|</span>
            <span className="text-xs text-muted truncate max-w-[200px] hidden lg:inline">
              {currentTask}
            </span>
          </>
        )}
      </div>

      <div className="flex-1 max-w-md hidden sm:block">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
          <Input placeholder="Search projects, evidence, citations..." className="pl-9 h-8 bg-surface" />
        </div>
      </div>

      <div className="flex items-center gap-2 ml-auto">
        <Badge variant={health?.status === 'healthy' ? 'success' : 'warning'} className="hidden sm:inline-flex gap-1">
          <Circle className="w-1.5 h-1.5 fill-current" />
          {health?.status ?? 'checking'}
        </Badge>

        <Button variant="ghost" size="icon" className="relative">
          <Bell className="w-4 h-4" />
          {unread > 0 && (
            <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-accent text-[10px] flex items-center justify-center">
              {unread > 9 ? '9+' : unread}
            </span>
          )}
        </Button>

        <Button variant="ghost" size="icon" onClick={toggleCopilot}>
          {copilotOpen ? <PanelRightClose className="w-4 h-4" /> : <PanelRightOpen className="w-4 h-4" />}
        </Button>

        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-accent to-info flex items-center justify-center text-xs font-semibold">
          RP
        </div>
      </div>
    </header>
  )
}
