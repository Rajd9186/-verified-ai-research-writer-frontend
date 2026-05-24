import { useEffect, useState } from 'react'
import { api } from '@/services/api'
import { streamManager } from '@/websocket/stream-manager'
import {
  useNotificationStore,
  useWorkflowStore,
  useChatStore,
} from '@/store'
import type { StreamEvent } from '@/types'

export function useProjectStream(projectId: string | undefined) {
  const handleStreamEvent = useWorkflowStore((s) => s.handleStreamEvent)
  const addNotification = useNotificationStore((s) => s.addNotification)
  const appendToLastAssistant = useChatStore((s) => s.appendToLastAssistant)

  useEffect(() => {
    if (!projectId) return

    const url = api.chat.eventsUrl(projectId)
    streamManager.connect(projectId, url)

    const unsub = streamManager.subscribe((event: StreamEvent) => {
      handleStreamEvent(event)

      if (event.type === 'chat_token') {
        appendToLastAssistant(event.payload.token as string)
      }

      if (event.type === 'notification') {
        addNotification({
          type: (event.payload.type as 'success' | 'warning' | 'error' | 'info') ?? 'info',
          title: event.payload.title as string,
          message: event.payload.message as string,
          timestamp: event.timestamp,
        })
      }

      if (event.type === 'contradiction') {
        addNotification({
          type: 'warning',
          title: 'Contradiction detected',
          message: (event.payload.message as string) ?? 'Conflicting evidence found',
          timestamp: event.timestamp,
        })
      }

      if (event.type === 'evidence') {
        addNotification({
          type: 'success',
          title: 'Evidence verified',
          message: (event.payload.message as string) ?? 'New evidence discovered',
          timestamp: event.timestamp,
        })
      }
    })

    return () => {
      unsub()
      streamManager.disconnect(projectId)
    }
  }, [projectId, handleStreamEvent, addNotification, appendToLastAssistant])
}

export function useAnimatedCounter(target: number, duration = 800) {
  const [value, setValue] = useState(0)

  useEffect(() => {
    const start = 0
    const startTime = performance.now()
    const tick = (now: number) => {
      const elapsed = now - startTime
      const progress = Math.min(elapsed / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      setValue(Math.round(start + (target - start) * eased))
      if (progress < 1) requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  }, [target, duration])

  return value
}
