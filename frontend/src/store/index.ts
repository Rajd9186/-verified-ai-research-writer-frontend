import { create } from 'zustand'
import type {
  AgentStatus,
  ChatMessage,
  Notification,
  Project,
  StreamEvent,
  TelemetryMetrics,
  WorkflowState,
} from '@/types'

interface AppState {
  sidebarCollapsed: boolean
  copilotOpen: boolean
  darkMode: boolean
  toggleSidebar: () => void
  toggleCopilot: () => void
  setDarkMode: (v: boolean) => void
}

interface ProjectState {
  currentProject: Project | null
  projects: Project[]
  setCurrentProject: (p: Project | null) => void
  setProjects: (p: Project[]) => void
}

interface WorkflowStore {
  workflow: WorkflowState | null
  activeAgent: string | null
  currentTask: string | null
  streamingContent: string
  setWorkflow: (w: WorkflowState | null) => void
  setActiveAgent: (a: string | null, task?: string | null) => void
  appendStreamingContent: (chunk: string) => void
  clearStreamingContent: () => void
  handleStreamEvent: (event: StreamEvent) => void
}

interface ChatStore {
  messages: ChatMessage[]
  isStreaming: boolean
  addMessage: (m: ChatMessage) => void
  appendToLastAssistant: (token: string) => void
  setStreaming: (v: boolean) => void
  clearMessages: () => void
}

interface NotificationStore {
  notifications: Notification[]
  unreadCount: number
  addNotification: (n: Omit<Notification, 'id' | 'read'>) => void
  markRead: (id: string) => void
  markAllRead: () => void
}

interface TelemetryStore {
  metrics: TelemetryMetrics | null
  setMetrics: (m: TelemetryMetrics | null) => void
}

export const useAppStore = create<AppState>((set) => ({
  sidebarCollapsed: false,
  copilotOpen: true,
  darkMode: true,
  toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
  toggleCopilot: () => set((s) => ({ copilotOpen: !s.copilotOpen })),
  setDarkMode: (darkMode) => set({ darkMode }),
}))

export const useProjectStore = create<ProjectState>((set) => ({
  currentProject: null,
  projects: [],
  setCurrentProject: (currentProject) => set({ currentProject }),
  setProjects: (projects) => set({ projects }),
}))

export const useWorkflowStore = create<WorkflowStore>((set, get) => ({
  workflow: null,
  activeAgent: null,
  currentTask: null,
  streamingContent: '',
  setWorkflow: (workflow) => set({ workflow }),
  setActiveAgent: (activeAgent, currentTask = null) => set({ activeAgent, currentTask }),
  appendStreamingContent: (chunk) =>
    set((s) => ({ streamingContent: s.streamingContent + chunk })),
  clearStreamingContent: () => set({ streamingContent: '' }),
  handleStreamEvent: (event) => {
    const { type, payload } = event
    switch (type) {
      case 'agent_update':
        set({
          activeAgent: payload.agent as string,
          currentTask: payload.task as string,
        })
        break
      case 'workflow_event':
        if (payload.workflow) set({ workflow: payload.workflow as WorkflowState })
        break
      case 'content_chunk':
        get().appendStreamingContent(payload.chunk as string)
        break
      case 'telemetry':
        useTelemetryStore.getState().setMetrics(payload as unknown as TelemetryMetrics)
        break
      default:
        break
    }
  },
}))

export const useChatStore = create<ChatStore>((set) => ({
  messages: [],
  isStreaming: false,
  addMessage: (m) => set((s) => ({ messages: [...s.messages, m] })),
  appendToLastAssistant: (token) =>
    set((s) => {
      const msgs = [...s.messages]
      const last = msgs[msgs.length - 1]
      if (last?.role === 'assistant') {
        msgs[msgs.length - 1] = { ...last, content: last.content + token }
      }
      return { messages: msgs }
    }),
  setStreaming: (isStreaming) => set({ isStreaming }),
  clearMessages: () => set({ messages: [] }),
}))

export const useNotificationStore = create<NotificationStore>((set) => ({
  notifications: [],
  unreadCount: 0,
  addNotification: (n) =>
    set((s) => {
      const notification: Notification = {
        ...n,
        id: crypto.randomUUID(),
        read: false,
      }
      return {
        notifications: [notification, ...s.notifications].slice(0, 50),
        unreadCount: s.unreadCount + 1,
      }
    }),
  markRead: (id) =>
    set((s) => ({
      notifications: s.notifications.map((n) =>
        n.id === id ? { ...n, read: true } : n,
      ),
      unreadCount: Math.max(0, s.unreadCount - (s.notifications.find((n) => n.id === id && !n.read) ? 1 : 0)),
    })),
  markAllRead: () =>
    set((s) => ({
      notifications: s.notifications.map((n) => ({ ...n, read: true })),
      unreadCount: 0,
    })),
}))

export const useTelemetryStore = create<TelemetryStore>((set) => ({
  metrics: null,
  setMetrics: (metrics) => set({ metrics }),
}))

export function agentStatusColor(status: AgentStatus): string {
  switch (status) {
    case 'active':
      return 'text-accent-glow'
    case 'completed':
      return 'text-success'
    case 'failed':
      return 'text-danger'
    case 'retrying':
      return 'text-warning'
    default:
      return 'text-muted'
  }
}
