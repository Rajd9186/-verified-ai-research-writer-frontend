import { Outlet, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Sidebar } from './Sidebar'
import { TopNavbar } from './TopNavbar'
import { CopilotPanel } from './CopilotPanel'
import { useAppStore, useProjectStore } from '@/store'
import { useProjectStream } from '@/hooks/use-stream'
import { cn } from '@/lib/utils'

export function AppShell() {
  const location = useLocation()
  const copilotOpen = useAppStore((s) => s.copilotOpen)
  const projectId = useProjectStore((s) => s.currentProject?.id)
  useProjectStream(projectId)

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <div className="flex flex-col flex-1 min-w-0">
        <TopNavbar />
        <div className="flex flex-1 min-h-0">
          <main className="flex-1 overflow-y-auto p-4 md:p-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={location.pathname}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="h-full"
              >
                <Outlet />
              </motion.div>
            </AnimatePresence>
          </main>
          <div className={cn('transition-all duration-300', copilotOpen ? 'w-[360px]' : 'w-0 overflow-hidden')}>
            {copilotOpen && <CopilotPanel />}
          </div>
        </div>
      </div>
    </div>
  )
}

export function PublicLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen">{children}</div>
}
