import { motion } from 'framer-motion'
import { Settings, Moon, Sun, Server, Bell, User } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle, Badge } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { useAppStore, useNotificationStore, useProjectStore } from '@/store'
import { useHealth } from '@/hooks/use-api'

export function SettingsPage() {
  const darkMode = useAppStore((s) => s.darkMode)
  const setDarkMode = useAppStore((s) => s.setDarkMode)
  const copilotOpen = useAppStore((s) => s.copilotOpen)
  const toggleCopilot = useAppStore((s) => s.toggleCopilot)
  const sidebarCollapsed = useAppStore((s) => s.sidebarCollapsed)
  const toggleSidebar = useAppStore((s) => s.toggleSidebar)
  const project = useProjectStore((s) => s.currentProject)
  const { notifications, markAllRead, unreadCount } = useNotificationStore()
  const { data: health } = useHealth()

  return (
    <motion.div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Settings className="w-6 h-6" /> Settings
        </h1>
        <p className="text-sm text-muted mt-1">Application preferences and system configuration</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm flex items-center gap-2">
            {darkMode ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />} Appearance
          </CardTitle>
        </CardHeader>
        <CardContent className="flex items-center justify-between">
          <CardDescription>Dark mode (enterprise theme)</CardDescription>
          <Button variant="secondary" size="sm" onClick={() => setDarkMode(!darkMode)}>
            {darkMode ? 'Dark' : 'Light'}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm flex items-center gap-2"><Server className="w-4 h-4" /> System</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted">API Health</span>
            <Badge variant={health?.status === 'healthy' ? 'success' : 'warning'}>{health?.status ?? 'checking'}</Badge>
          </div>
          <motion.div className="flex items-center justify-between text-sm">
            <span className="text-muted">API Base URL</span>
            <code className="text-xs bg-surface-elevated px-2 py-1 rounded">/api/v1</code>
          </motion.div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted">Backend Proxy</span>
            <code className="text-xs bg-surface-elevated px-2 py-1 rounded">localhost:8000</code>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm flex items-center gap-2"><User className="w-4 h-4" /> Current Project</CardTitle>
        </CardHeader>
        <CardContent>
          {project ? (
            <div className="text-sm space-y-1">
              <p className="font-medium">{project.name}</p>
              <p className="text-muted text-xs">ID: {project.id}</p>
              <p className="text-muted text-xs">Status: {project.status}</p>
            </div>
          ) : (
            <p className="text-sm text-muted">No project selected</p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm flex items-center gap-2"><Bell className="w-4 h-4" /> Notifications</CardTitle>
            {unreadCount > 0 && (
              <Button variant="ghost" size="sm" onClick={markAllRead}>Mark all read</Button>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-2 max-h-[200px] overflow-y-auto">
          {notifications.length ? notifications.slice(0, 10).map((n) => (
            <div key={n.id} className={`text-xs p-2 rounded border ${n.read ? 'border-border opacity-60' : 'border-accent/20'}`}>
              <p className="font-medium">{n.title}</p>
              <p className="text-muted">{n.message}</p>
            </div>
          )) : (
            <p className="text-sm text-muted">No notifications yet</p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-sm">Layout</CardTitle></CardHeader>
        <CardContent className="flex gap-2">
          <Button variant="secondary" size="sm" onClick={toggleCopilot}>
            Copilot panel: {copilotOpen ? 'Open' : 'Closed'}
          </Button>
          <Button variant="secondary" size="sm" onClick={toggleSidebar}>
            Sidebar: {sidebarCollapsed ? 'Collapsed' : 'Expanded'}
          </Button>
        </CardContent>
      </Card>
    </motion.div>
  )
}
