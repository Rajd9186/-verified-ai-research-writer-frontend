import { NavLink } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LayoutDashboard,
  FolderKanban,
  Sparkles,
  GitBranch,
  FileSearch,
  AlertTriangle,
  Link2,
  Activity,
  Bot,
  Settings,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useAppStore, useNotificationStore } from '@/store'

const navItems = [
  { to: '/app/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/app/projects', icon: FolderKanban, label: 'Projects' },
  { to: '/app/generate', icon: Sparkles, label: 'Generate Research', highlight: true },
  { to: '/app/workflow', icon: GitBranch, label: 'Workflow Monitor' },
  { to: '/app/evidence', icon: FileSearch, label: 'Evidence Explorer' },
  { to: '/app/contradictions', icon: AlertTriangle, label: 'Contradictions', badge: 'contradictions' as const },
  { to: '/app/citations', icon: Link2, label: 'Citation Intelligence' },
  { to: '/app/telemetry', icon: Activity, label: 'Telemetry' },
  { to: '/app/copilot', icon: Bot, label: 'AI Copilot' },
  { to: '/app/settings', icon: Settings, label: 'Settings' },
]

export function Sidebar() {
  const collapsed = useAppStore((s) => s.sidebarCollapsed)
  const toggle = useAppStore((s) => s.toggleSidebar)
  const unread = useNotificationStore((s) => s.unreadCount)

  return (
    <motion.aside
      animate={{ width: collapsed ? 64 : 240 }}
      className="relative flex flex-col border-r border-border bg-surface/90 backdrop-blur-xl h-full shrink-0"
    >
      <motion.div className="flex items-center gap-2 px-4 h-14 border-b border-border">
        <div className="w-8 h-8 rounded-lg bg-accent/20 flex items-center justify-center shrink-0">
          <Sparkles className="w-4 h-4 text-accent-glow" />
        </div>
        <AnimatePresence>
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="overflow-hidden"
            >
              <p className="text-sm font-semibold truncate">Research OS</p>
              <p className="text-[10px] text-muted">Verified AI Writer</p>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      <nav className="flex-1 py-3 px-2 space-y-0.5 overflow-y-auto">
        {navItems.map(({ to, icon: Icon, label, highlight, badge }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              cn(
                'group flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all relative',
                isActive
                  ? 'bg-accent/15 text-accent-glow border border-accent/20'
                  : 'text-muted hover:text-foreground hover:bg-surface-elevated',
                highlight && !collapsed && 'ring-1 ring-accent/10',
              )
            }
          >
            <Icon className="w-4 h-4 shrink-0" />
            {!collapsed && <span className="truncate">{label}</span>}
            {badge === 'contradictions' && unread > 0 && (
              <span className="absolute top-1.5 right-2 w-2 h-2 rounded-full bg-warning animate-pulse" />
            )}
          </NavLink>
        ))}
      </nav>

      <button
        onClick={toggle}
        className="flex items-center justify-center h-10 border-t border-border text-muted hover:text-foreground hover:bg-surface-elevated transition-colors"
      >
        {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
      </button>
    </motion.aside>
  )
}
