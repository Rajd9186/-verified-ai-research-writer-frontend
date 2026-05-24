import type { StreamEvent } from '@/types'

type EventHandler = (event: StreamEvent) => void

class StreamManager {
  private sources = new Map<string, EventSource>()
  private handlers = new Set<EventHandler>()

  subscribe(handler: EventHandler) {
    this.handlers.add(handler)
    return () => this.handlers.delete(handler)
  }

  connect(projectId: string, url: string) {
    this.disconnect(projectId)

    const source = new EventSource(url)
    source.onmessage = (e) => {
      try {
        const event = JSON.parse(e.data) as StreamEvent
        this.handlers.forEach((h) => h(event))
      } catch {
        /* ignore malformed */
      }
    }
    source.onerror = () => {
      this.handlers.forEach((h) =>
        h({
          type: 'error',
          payload: { message: 'Stream connection lost' },
          timestamp: new Date().toISOString(),
        }),
      )
    }
    this.sources.set(projectId, source)
  }

  disconnect(projectId?: string) {
    if (projectId) {
      this.sources.get(projectId)?.close()
      this.sources.delete(projectId)
    } else {
      this.sources.forEach((s) => s.close())
      this.sources.clear()
    }
  }

  emit(event: StreamEvent) {
    this.handlers.forEach((h) => h(event))
  }
}

export const streamManager = new StreamManager()
